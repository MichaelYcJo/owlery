// The reading of a workflow file or an inspector module file open in a work
// item's Files tab (./files-view, which hosts it in the head of the file it
// draws): the ask of the daemon's reading of the text the drawing holds,
// saved or not, by the loaders a stage's start reads the committed file with
// (../shared/protocol-workflow-draft), its answer as one sentence under the
// head's other lines, and the mark on the line of the key the loaders refuse. It asks
// where the file is drawn, after each pause in the typing (./file-edit tells
// it of each change) and after each read of the file, which follows a save, a
// move of the branch's head and "Refresh", and where an ask was refused and what
// holds the work item has changed since that ask, as where the worktree's
// folder came back, with one ask on its way at a time.
// An answer for a text the drawing no longer holds changes nothing. The text
// is the one thing the tab keeps: the reading goes with the page and is asked
// again from the text. A file drawn again as it stood, as when its tab comes
// back, shows the reading of that text at once while the next is asked.
// Under the sentence stand the menus of a stage's provider and model and of a
// workflow's inspector module, drawn from the text and from the values the
// last answer gives. A choice writes the value over the one in the text as
// one edit of the drawing, and the menus are drawn again from the text, so
// the text stays the one state. Under the menus the head says which work items
// a save of the file changes, from the daemon's lists. What an answer or a pause changes in the head
// waits while the mouse's button is down or a menu stands open (./draws), and
// a menu whose values did not change is left as it stands, with the keyboard
// in it. The words and the rows are ./view/workflow-edit.
import type { ServerMessage } from "../shared/protocol";
import type { DraftNamed } from "../shared/protocol-workflow-draft";
import type { TextDrawing } from "./diff-editor";
import { fileDraws } from "./draws";
import { codeNodes, handHeldNow, held, part, request, send, withCode } from "./shared";
import { valueSpan } from "./view/json-places";
import { answersText, type ChoiceMenu, type ChoicesShown, choicesShown, DRAFT_PAUSE_MS, type DraftAnswer, type DraftRead, draftSays, refusedAsk, refusedLine, savesSays } from "./view/workflow-edit";

/** The reading of one file: its work item, path and kind, its sentence's element with the words it holds, the place of its menus with what they last drew and whether they were drawn disabled, the place of what a save changes with what it last drew and whether a save of the file commits, whether its next answer brings the marked line in sight, the drawing whose text it is of, null while the file is drawn nowhere, the last answer with its text, the ask on its way with what held the work item then and whether that has changed since, the same two of the last ask where it was refused, whether another is to follow it, and the timer of the pause in the typing. */
interface Reading {
  workItemId: number;
  path: string;
  named: DraftNamed;
  element: HTMLElement;
  words: string | null;
  choices: HTMLElement;
  chosen: string | null;
  disabled: boolean;
  saves: HTMLElement;
  saved: string | null;
  commits: boolean;
  reveal: boolean;
  drawing: TextDrawing | null;
  read: DraftRead | null;
  asked: { requestId: number; text: string; handHeld: string | null | undefined; moved: boolean } | null;
  refused: { handHeld: string | null | undefined; moved: boolean } | null;
  again: boolean;
  pause: ReturnType<typeof setTimeout> | null;
}

// The reading of the file the tab draws, or of the last one it drew.
let reading: Reading | null = null;
// The reading each ask on its way is for, that of a file let go since among them.
const asks = new Map<number, Reading>();

/** Runs `draw`, which changes what the head holds. Where the keyboard is in the drawing, the lines in sight stay where they stand on the screen as the head takes more room or less. */
function keepingLines(current: Reading, draw: () => void): void {
  const scroller = current.element.closest(".file-shown")?.querySelector(".cm-scroller");
  const typing = scroller?.contains(document.activeElement) === true ? scroller : null;
  const top = typing?.getBoundingClientRect().top ?? 0;
  draw();
  if (typing !== null) typing.scrollTop += typing.getBoundingClientRect().top - top;
}

/** Puts the reading's sentence in the page, and only where its words changed, so a selection in it stands through a reading that says the same. */
function putWords(current: Reading, says: string | null): void {
  if (current.words === says) return;
  current.words = says;
  keepingLines(current, () => {
    current.element.hidden = says === null;
    current.element.replaceChildren(...(says === null ? [] : codeNodes(says)));
  });
}

/** Draws the reading's sentence as it stands to the text the drawing holds now. */
function drawSays(current: Reading): void {
  if (current.drawing === null) return;
  const { says, refused, waits } = draftSays(current.named, current.read, current.drawing.text());
  putWords(current, says);
  current.element.classList.toggle("refused", refused);
  current.element.setAttribute("aria-busy", String(waits));
}

/** Marks the line of the refused key where the last answer is of the text the drawing holds, and leaves the mark, which moves with its line, where it is not. */
function drawMark(current: Reading): void {
  const { drawing, read } = current;
  if (drawing === null || (read !== null && read.text !== drawing.text())) return;
  drawing.markLine(read === null ? null : refusedLine(current.path, read.text, read.answer.refusal));
}

/** Writes the value a person chose in a menu over the one the text holds there now, and nothing where the text no longer holds one there or takes no typing: the draw that follows each change of either puts the menu back to what the text says, since what the menus last drew is what they show no more. */
function choose(names: readonly string[], value: string): void {
  if (reading !== null) reading.chosen = null;
  reading?.drawing?.rewrite((text) => valueSpan(text, names), JSON.stringify(value));
}

/** Makes the menu of a value of the text, in the form of a field. ⌘ and Ctrl with a key do in it what they do in the drawing, as ⌘Z after a choice and ⌘S. */
function madeMenu(names: readonly string[]): HTMLSelectElement {
  const menu = document.createElement("select");
  menu.dataset.names = JSON.stringify(names);
  menu.addEventListener("change", () => choose(names, menu.value));
  menu.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && reading?.drawing?.key(event) === true) event.preventDefault();
  });
  return menu;
}

/** Fills a menu with what the text and the daemon's answer give it, its options only where they changed. */
function fillMenu(menu: HTMLSelectElement, { label, options, value, notOffered }: ChoiceMenu, disabled: boolean): void {
  menu.setAttribute("aria-label", label);
  menu.title = label;
  const drawn = JSON.stringify([options, notOffered]);
  if (menu.dataset.drawn !== drawn) {
    menu.dataset.drawn = drawn;
    const made = options.map((name) => new Option(name, name));
    if (notOffered !== null) {
      const own = new Option(notOffered, "");
      own.disabled = true;
      made.unshift(own);
    }
    menu.replaceChildren(...made);
  }
  menu.value = value ?? "";
  menu.disabled = disabled;
}

/** Puts `children` in `parent` in their order, moving only what does not stand in its place, so an element that stays keeps the keyboard. */
function putChildren(parent: HTMLElement, children: readonly HTMLElement[]): void {
  for (const child of [...parent.children]) if (!children.includes(child as HTMLElement)) child.remove();
  children.forEach((child, at) => {
    if (parent.children[at] !== child) parent.insertBefore(child, parent.children[at] ?? null);
  });
}

/** Puts the rows of the choices in the page, each row and each menu the one drawn before for the same place of the text. */
function putChoices(current: Reading, shown: ChoicesShown | null, disabled: boolean): void {
  const { choices } = current;
  choices.hidden = shown === null;
  const rows = new Map([...choices.querySelectorAll<HTMLElement>(".draft-row")].map((row) => [row.dataset.row, row]));
  const menus = new Map([...choices.querySelectorAll("select")].map((menu) => [menu.dataset.names, menu]));
  const drawn = (shown?.rows ?? []).map(({ names, name, menus: offered, says }) => {
    const place = JSON.stringify(names);
    let row = rows.get(place);
    if (row === undefined) {
      row = document.createElement("div");
      row.className = "draft-row";
      row.dataset.row = place;
      row.append(part("draft-row-name", name));
    }
    const filled = offered.map((each) => {
      const menu = menus.get(JSON.stringify(each.names)) ?? madeMenu(each.names);
      fillMenu(menu, each, disabled);
      return menu;
    });
    putChildren(row, [row.firstElementChild as HTMLElement, ...filled, ...(says === null ? [] : [withCode("draft-row-says", says)])]);
    return row;
  });
  putChildren(choices, [...drawn, ...(shown?.says == null ? [] : [part("draft-row-says", shown.says)])]);
}

/** Draws the menus from the text the drawing holds now and the values the last answer gives, only where either changed or the drawing turned read-only or back. */
function drawChoices(current: Reading): void {
  const { drawing, read, named } = current;
  if (drawing === null) return;
  const shown = choicesShown(named, read?.answer.choices, drawing.text());
  const disabled = !drawing.takesTyping();
  const chosen = JSON.stringify([shown, disabled]);
  if (current.chosen === chosen) return;
  current.chosen = chosen;
  current.disabled = disabled;
  keepingLines(current, () => putChoices(current, shown, disabled));
}

/** Draws which work items a save changes, from the lists the daemon last sent, only where the words changed, so a selection in them stands. */
function drawSaves(current: Reading): void {
  const workItem = held.workItems.find((item) => item.id === current.workItemId);
  if (workItem === undefined) return;
  const said = savesSays(current.named, workItem, held.workItems, current.commits);
  const saved = JSON.stringify(said);
  if (current.saved === saved) return;
  current.saved = saved;
  keepingLines(current, () => {
    current.saves.hidden = said === null;
    if (said === null) return current.saves.replaceChildren();
    // The titles stand as text, so a mark of code in one is shown as it was written.
    const says = withCode("draft-saves-says", said.own, "p");
    if (said.others !== null) says.append(` ${said.others}`);
    current.saves.replaceChildren(says, ...(said.stops === null ? [] : [withCode("draft-saves-stops", said.stops, "p")]));
  });
}

/** Brings the marked line in sight at the first reading of a file opened with no line asked, where the person has not gone down in the text meanwhile (S28). */
function revealMark(current: Reading): void {
  const { drawing, read } = current;
  if (!current.reveal || drawing === null || read === null || read.text !== drawing.text()) return;
  current.reveal = false;
  const line = refusedLine(current.path, read.text, read.answer.refusal);
  if (line !== null && drawing.lineInSight() === 1) drawing.scrollToLine(line);
}

/** Asks for the reading of the text the drawing holds now, once the ask on its way is answered where there is one. */
function ask(current: Reading): void {
  if (current.pause !== null) clearTimeout(current.pause);
  current.pause = null;
  if (current.drawing === null) return;
  current.again = current.asked !== null;
  if (current.again) return;
  const text = current.drawing.text();
  current.asked = { requestId: request(), text, handHeld: handHeldNow(current.workItemId), moved: false };
  current.refused = null;
  asks.set(current.asked.requestId, current);
  send({ type: "readWorkflowDraft", requestId: current.asked.requestId, workItemId: current.workItemId, path: current.path, text });
}

/** Asks again where the last ask was refused and what holds the work item has changed since it, a change seen while the ask was on its way among them. */
function askRefusedAgain(current: Reading): void {
  const last = current.asked ?? current.refused;
  if (last === null) return;
  if (last.handHeld !== handHeldNow(current.workItemId)) last.moved = true;
  if (current.asked === null && last.moved) ask(current);
}

/** Hosts the reading of the file `drawing` draws at the end of its head, with its menus and what a save changes under it, and asks for it: the reading of the same file goes on, and another file's is let go. `commits` is whether a save of the file commits, as its read says, and `reveal` whether the first answer brings the marked line in sight, left as it stands where it is not given. */
export function hostReading(head: HTMLElement, workItemId: number, path: string, named: DraftNamed, drawing: TextDrawing, commits: boolean, reveal?: boolean): void {
  if (reading?.workItemId !== workItemId || reading.path !== path) {
    releaseReading();
    const element = document.createElement("p");
    element.className = "draft-reading";
    const choices = document.createElement("div");
    choices.className = "draft-choices";
    const saves = document.createElement("div");
    saves.className = "draft-saves";
    reading = { workItemId, path, named, element, words: null, choices, chosen: null, disabled: false, saves, saved: null, commits, reveal: false, drawing, read: null, asked: null, refused: null, again: false, pause: null };
  }
  reading.drawing = drawing;
  reading.commits = commits;
  if (reveal !== undefined) reading.reveal = reveal;
  head.append(reading.element, reading.choices, reading.saves);
  drawSays(reading);
  drawMark(reading);
  drawChoices(reading);
  drawSaves(reading);
  ask(reading);
}

/** Draws again, with the daemon's lists as they stand, what of the head follows them: the menus where the drawing turned read-only or back since they were drawn, a text being typed left to the pause in the typing, and which work items a save changes; and asks for a refused reading again where what holds the work item changed since. `commits` is whether a save of the file commits, as its last read says. */
export function holdDraft(commits: boolean): void {
  const current = reading;
  if (current === null) return;
  current.commits = commits;
  askRefusedAgain(current);
  fileDraws.draw(() => {
    if (current.drawing === null) return;
    if (current.drawing.takesTyping() === current.disabled) drawChoices(current);
    drawSaves(current);
  });
}

/** Lets go of the drawing the reading is of, as the tab lets its file go: no pause runs out and no answer is drawn until the file is drawn again. */
export function releaseReading(): void {
  if (reading === null) return;
  if (reading.pause !== null) clearTimeout(reading.pause);
  reading.pause = null;
  reading.drawing = null;
}

/** Asks for the reading again, as after a read of the file that left its drawing and its head as they stood. */
export function readDraftAgain(): void {
  if (reading !== null) ask(reading);
}

/** Notes a change of the text the drawing holds, whose reading is asked once the typing pauses. It runs within the drawing's update, so the mark is left as it stands. */
export function draftChanged(): void {
  const current = reading;
  if (current === null || current.drawing === null) return;
  current.reveal = false;
  drawSays(current);
  if (current.pause !== null) clearTimeout(current.pause);
  current.pause = setTimeout(() => {
    drawMark(current);
    ask(current);
    fileDraws.draw(() => drawChoices(current));
  }, DRAFT_PAUSE_MS);
}

/** Takes what the daemon said of an ask, and answers whether the request was one. An answer for a text the drawing no longer holds is let go (S11), and the ask that waited goes out. `refused` is whether the daemon refused the ask. */
function takeAnswer(requestId: number, answer: DraftAnswer, refused: boolean): boolean {
  const current = asks.get(requestId);
  if (current === undefined) return false;
  asks.delete(requestId);
  const { asked, drawing } = current;
  if (asked !== null && answersText(asked, requestId, drawing?.text() ?? asked.text)) {
    current.read = { text: asked.text, answer };
    fileDraws.draw(() => {
      drawSays(current);
      drawMark(current);
      drawChoices(current);
      revealMark(current);
    });
  }
  current.asked = null;
  if (refused && asked !== null) current.refused = { handHeld: asked.handHeld, moved: asked.moved };
  if (current.again) ask(current);
  else askRefusedAgain(current);
  return true;
}

/** Takes the daemon's `workflowDraft`, and answers whether it answered an ask of this window. */
export function takeWorkflowDraft(message: Extract<ServerMessage, { type: "workflowDraft" }>): boolean {
  return takeAnswer(message.requestId, message, false);
}

/** Takes the daemon's refusal of a request, which the head says as the reason no reading was made, and answers whether it was an ask. A daemon that does not know the ask leaves the head with nothing to say. */
export function takeReadingRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  return takeAnswer(requestId, refusedAsk(refusal), true);
}
