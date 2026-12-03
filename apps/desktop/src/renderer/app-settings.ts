// The app's Settings dialog, which the application menu's "Settings…"
// opens, and the first click on a file a pane printed where no editor was
// chosen. It holds the editor the files a pane printed open in, under it
// what the "New work item" form's Create does with one issue picked, and
// under that a row for each stage with the person's default model of the
// stage and the lowest and the highest model it may take. The editor and
// that choice are this client's own: the main process keeps them
// (src/main/editor.ts, src/main/create-choice.ts). The window
// holds what the main process last said of the editor, so a link's card and
// its click read it at once, and reads the choice at each opening, since the
// form's pick reads the file as well. The models are the daemon's state and not the
// window's, so the rows draw what the daemon last said, a Save sends what the
// person changed, and the daemon's `stageModels` is what the rows then draw.
import type { EditorState } from "../shared/ipc";
import { type ModelChoice, type StageName, type StageRow, chosenOf, settingsRows } from "../shared/stage-models";
import { RANGE_OPTIONS, type StageRange, endOf, rangeRefusal } from "../shared/stage-ranges";
import { byId, held, request, send } from "./shared";
import { SETTINGS_KEEP_FAILED, settingsChoice, settingsOptions, settingsValue } from "./view/create-choice";
import { fileOpener, type FileOpener } from "./view/pane";

const dialog = byId<HTMLDialogElement>("app-settings-dialog");
const field = byId<HTMLSelectElement>("app-settings-editor");
const createField = byId<HTMLSelectElement>("app-settings-create");
const stagesPlace = byId("app-settings-stages");
const stagesSays = byId("app-settings-stages-says");
const refusal = byId("app-settings-error");
const submit = byId<HTMLButtonElement>("app-settings-submit");

// What the main process last said: no choice and no editor, until it answers.
let editor: EditorState = { chosen: null, installed: [] };
// Whether the person chose in the field of what Create does since the dialog opened, which is what makes a Save keep that field.
let createChanged = false;
// What a Save that names an editor does next, for the file whose click opened the dialog.
let thenOpen: (() => void) | undefined;
// The rows as the dialog last drew them, and what the person did to each menu since the dialog opened: chose in it, or pressed "Use the default" after it, and chose in a menu of its range.
let drawn: StageRow[] = [];
const chosen = new Set<StageName>();
const toDefault = new Set<StageName>();
const rangeChosen = new Set<StageName>();
// The requests of the Save under way that the daemon has not answered, and whether one of them was refused.
const asked = new Set<number>();
let refused = false;

/** Who opens a file a pane printed, as the main process last said the choice and the editors the Mac holds (./view/pane, `fileOpener`). */
export function editorOpener(): FileOpener {
  return fileOpener(editor);
}

/** Asks the main process again for the choice and the editors the Mac holds. */
export async function readEditorState(): Promise<void> {
  editor = await window.owlery.editor();
}

/** The menu of a stage's row. */
function menuOf(stage: StageName): HTMLSelectElement | null {
  return stagesPlace.querySelector<HTMLSelectElement>(`[data-stage="${stage}"] select`);
}

/** The menu of one end of a stage's range, where the row draws one. */
function endMenuOf(stage: StageName, end: keyof StageRange): HTMLSelectElement | null {
  return stagesPlace.querySelector<HTMLSelectElement>(`#app-settings-${stage}-${end}`);
}

/** Makes the menu of one end of a stage's range with its label, which a choice in it marks as the person's. */
function endPart(stage: StageName, end: keyof StageRange): HTMLElement[] {
  const label = document.createElement("label");
  label.htmlFor = `app-settings-${stage}-${end}`;
  label.textContent = end === "lowest" ? "Lowest" : "Highest";
  const menu = document.createElement("select");
  menu.id = `app-settings-${stage}-${end}`;
  menu.addEventListener("change", () => rangeChosen.add(stage));
  return [label, menu];
}

/** Makes a stage's row, empty: its name, its menu with "Use the default" beside it, and, where the daemon keeps a range, the menus of its lowest and its highest after them. The row's values are `showStageModels`'s to fill. */
function stagePart(stage: StageName, ranged: boolean): HTMLElement {
  const part = document.createElement("div");
  part.className = "stage";
  part.dataset.stage = stage;
  const label = document.createElement("label");
  label.htmlFor = `app-settings-${stage}`;
  const line = document.createElement("span");
  line.className = "row";
  const menu = document.createElement("select");
  menu.id = `app-settings-${stage}`;
  const use = document.createElement("button");
  use.type = "button";
  use.className = "quiet";
  use.textContent = "Use the default";
  use.addEventListener("click", () => {
    chosen.delete(stage);
    toDefault.add(stage);
    menu.value = drawn.find((row) => row.stage === stage)?.defaultValue ?? menu.value;
    use.disabled = true;
  });
  menu.addEventListener("change", () => {
    chosen.add(stage);
    toDefault.delete(stage);
    use.disabled = false;
  });
  line.append(menu, use);
  if (ranged) line.append(...endPart(stage, "lowest"), ...endPart(stage, "highest"));
  part.append(label, line);
  return part;
}

/**
 * Draws the rows of the stages from what the daemon last said: for each its
 * name, its menu standing on the model in force, and "Use the default", and
 * the sentence under them. The rows are made once for each opening and
 * filled in place afterwards, so a `stageModels` that arrives while a person
 * chooses takes no menu from under them: a menu the person chose in keeps
 * their choice, and one they returned to the default shows the workflow's
 * model. "Use the default" is offered where the stage would not follow its
 * workflow's model after a Save. The menus of a range stand on its ends, and
 * on "No limit" for an open side, and a daemon that keeps no range draws
 * none. Against a daemon that sends no `stageModels`, neither the rows nor
 * the sentence stand.
 */
export function showStageModels(): void {
  const models = held.stageModels;
  stagesPlace.hidden = models === null;
  stagesSays.hidden = models === null;
  if (models === null) {
    stagesPlace.replaceChildren();
    drawn = [];
    return;
  }
  const { rows, says } = settingsRows(models);
  drawn = rows;
  for (const row of rows) {
    const part = stagesPlace.querySelector<HTMLElement>(`[data-stage="${row.stage}"]`) ?? stagesPlace.appendChild(stagePart(row.stage, row.range !== undefined));
    const label = part.querySelector("label");
    if (label) label.textContent = row.label;
    const menu = menuOf(row.stage);
    if (menu && !chosen.has(row.stage)) {
      menu.replaceChildren(...row.options.map(({ value, label: words }) => new Option(words, value)));
      menu.value = toDefault.has(row.stage) ? row.defaultValue : row.value;
    }
    const use = part.querySelector("button");
    if (use) use.disabled = toDefault.has(row.stage) || (row.followsDefault && !chosen.has(row.stage));
    for (const end of ["lowest", "highest"] as const) {
      const endMenu = endMenuOf(row.stage, end);
      if (endMenu === null || row.range === undefined || rangeChosen.has(row.stage)) continue;
      endMenu.replaceChildren(...RANGE_OPTIONS.map(({ value, label: words }) => new Option(words, value)));
      endMenu.value = row.range[end] ?? "";
    }
  }
  stagesSays.textContent = says;
}

/**
 * Opens the dialog, where no other dialog or menu is open, with "Open files
 * in" offering each editor the Mac holds and "Show in Finder" last, on the
 * choice kept, or on the first editor where none was kept, "Open, with one
 * issue picked" on the choice kept, or on "Ask each time" where none is kept
 * or the kept one is no option, and the rows of the stages with no menu
 * touched. Where `then` is given, a Save that names
 * an editor calls it, and a Save of "Show in Finder" and a Cancel do not.
 */
export async function openSettings(then?: () => void): Promise<void> {
  if (document.querySelector('dialog[open], [role="menu"]') !== null) return;
  const [, remembered] = await Promise.all([readEditorState(), window.owlery.createChoice()]);
  // Another dialog may have opened while the main process answered.
  if (document.querySelector('dialog[open], [role="menu"]') !== null) return;
  field.replaceChildren(...editor.installed.map((name) => new Option(name, name)), new Option("Show in Finder", "finder"));
  field.value = editor.chosen !== null && [...field.options].some((option) => option.value === editor.chosen) ? editor.chosen : field.options[0]?.value ?? "finder";
  createField.replaceChildren(...settingsOptions(held.paneKinds).map(({ value, label }) => new Option(label, value)));
  createField.value = settingsValue(remembered, held.paneKinds);
  createChanged = false;
  chosen.clear();
  toDefault.clear();
  rangeChosen.clear();
  asked.clear();
  stagesPlace.replaceChildren();
  showStageModels();
  refusal.textContent = "";
  submit.disabled = false;
  thenOpen = then;
  dialog.showModal();
  field.focus();
}

/** One request of a Save: a stage's default, and its range where the row draws one. */
interface StageRequest {
  stage: StageName;
  model: ModelChoice | null;
  range?: StageRange;
}

/** The requests a Save sends the daemon: one for each row whose menus the person chose in or returned to the default, where the stage's default or range would then stand otherwise than the daemon last said, with the default and the range the row then shows. */
function stageRequests(): StageRequest[] {
  return drawn.flatMap((row) => {
    if (!chosen.has(row.stage) && !toDefault.has(row.stage) && !rangeChosen.has(row.stage)) return [];
    const now = row.followsDefault ? null : chosenOf(row.value);
    const model = toDefault.has(row.stage) ? null : chosen.has(row.stage) ? chosenOf(menuOf(row.stage)?.value ?? "") : now;
    const range = row.range === undefined ? undefined : { lowest: endOf(endMenuOf(row.stage, "lowest")?.value ?? ""), highest: endOf(endMenuOf(row.stage, "highest")?.value ?? "") };
    const same = model === now && (range === undefined || row.range === undefined || (range.lowest === row.range.lowest && range.highest === row.range.highest));
    return same ? [] : [{ stage: row.stage, model, ...(range === undefined ? {} : { range }) }];
  });
}

/** The dialog's refusal of the first request whose range cannot hold the stage's model after the Save, its default or else its workflow's, in the daemon's words (`shared/stage-ranges.ts#rangeRefusal`), or null where every one holds. */
function rangeRefused(requests: readonly StageRequest[]): string | null {
  for (const { stage, model, range } of requests) {
    const row = drawn.find((each) => each.stage === stage);
    const refused = range === undefined || row === undefined ? null : rangeRefusal(stage, model ?? row.workflow, range);
    if (refused !== null) return refused;
  }
  return null;
}

/** Closes the dialog once every request of the Save is answered and none was refused, and, where the dialog opened at a file's click and the choice names an editor, opens that file. */
function closeOnceAnswered(): void {
  if (asked.size > 0 || refused) return;
  const then = thenOpen;
  dialog.close();
  if (then && typeof editorOpener() === "object") then();
}

/** Takes the daemon's answer to a request of the Save, `done` as no refusal and an `error` as its sentence, and answers whether the request was the dialog's. A refusal stands in the dialog's refusal line, and the dialog stays open. */
export function takeStageModelAnswer(requestId: number, said: string | null): boolean {
  if (!asked.delete(requestId)) return false;
  if (!dialog.open) return true;
  if (said !== null) {
    refused = true;
    refusal.textContent = said;
    submit.disabled = false;
    return true;
  }
  closeOnceAnswered();
  return true;
}

/** Has the dialog's buttons act: Cancel closes it, and Save keeps the editor and, where the person changed it, the choice of "Open, with one issue picked", sends the daemon each stage the person changed, and closes the dialog once every request is answered. A range that cannot hold its stage's model is refused before anything is kept or sent, and the dialog stays open on its sentence. */
export function initSettings(): void {
  byId("app-settings-cancel").addEventListener("click", () => dialog.close());
  createField.addEventListener("change", () => {
    createChanged = true;
  });
  // A close by Escape forgets the file as Cancel does, and the answers of a Save are no longer the dialog's. The event of a close can arrive after the dialog opened again and its Save sent its requests, and that opening's file and answers are not this close's to forget (issue #672).
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    thenOpen = undefined;
    asked.clear();
  });
  byId<HTMLFormElement>("app-settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const named = field.value;
    const create = settingsChoice(createChanged, createField.value);
    const requests = stageRequests();
    const rangeSays = rangeRefused(requests);
    if (rangeSays !== null) {
      refusal.textContent = rangeSays;
      return;
    }
    submit.disabled = true;
    refusal.textContent = "";
    refused = false;
    void window.owlery.saveEditor(named).then(async (kept) => {
      if (!kept) {
        submit.disabled = false;
        refusal.textContent = "Owlery opens files in an editor of its list, or shows them in Finder.";
        return;
      }
      if (create !== undefined && !(await window.owlery.saveCreateChoice(create))) {
        submit.disabled = false;
        refusal.textContent = SETTINGS_KEEP_FAILED;
        return;
      }
      await readEditorState();
      for (const { stage, model, range } of requests) {
        const requestId = request();
        asked.add(requestId);
        send({ type: "setStageModel", requestId, stage, model, ...(range === undefined ? {} : { lowest: range.lowest, highest: range.highest }) });
      }
      closeOnceAnswered();
    });
  });
  window.owlery.onSettingsMenu(() => void openSettings());
}
