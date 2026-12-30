// Korean input into the window's editor of a file in the Files tab (#1083):
// each line of `fixtures/korean-input.json` and each ending of a composition
// that `editor-korean.ts` names, typed into a file open for editing, saved,
// and read from the file's bytes on disk. The replay sends the debugging
// port's calls to the page; the typed run a person makes at a Korean input
// source reads and prints the same. The replay stands in
// `korean-file-edit.test.ts` with the typed run, and the functions' own cases
// in `korean-file-edit-run.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BuiltApp, FRAMES_PAST } from "./built-app";
import { type Act, documentOf, type EditorNoted, endedBy, type KoreanItem, koreanItems, LEAVE, noteIn, OTHER } from "./editor-korean";
import { type Line, openReceiverPane, RECEIVER, replaySteps, showBar, type Step } from "./korean-pane";
import { type temporaryRepository } from "./repositories";
import { pause, until } from "./waits";

/** The element of the Files tab that holds the file's drawing, which the typed run's notes look into. */
export const WINDOW_EDITOR = "#files .file-text";

/** The file the Korean is typed into, in the work item's worktree. The case writes it, so git holds no copy of it and a save commits nothing. */
export const FILE = "korean.txt";

/** The drawing's text and "Save", in the Files tab. */
export const CONTENT = "#files .file-text .cm-content";
export const SAVE = "#files .file-head button.save";
/** The Files tab's button that reads the tree and the open file again. */
export const REFRESH = "#files .files-bar button";

/** The file's bytes as a document leaves them: its first line or lines, the line `OTHER`, and the last line's ending a file keeps. */
export const fileOf = (first: string): string => `${documentOf(first)}\n`;

/** The bytes of the file as the replay or the typed run leaves it before an item, and the bytes an item should leave. */
export const expectedFile = (item: Pick<KoreanItem, "expected">): string => fileOf(item.expected);

/** The name of the item that presses "Save" while the first line's syllable is still composing. */
export const SAVING = "a save pressed while the syllable is composing";

/**
 * What each item of the window's editor is: the lines and endings of
 * `editor-korean.ts`, and then the save asked while the first line's
 * syllable is still composing, which E14 holds: the item leaves the syllable
 * composing and no act follows, so the save that follows every item meets it.
 */
export function fileItems(lines: readonly Line[]): KoreanItem[] {
  const items = koreanItems(lines);
  // The ending that leaves the syllable composing and sends nothing after it: the last key of the syllable is the act that ends the item.
  const ended = items.find((item) => item.rest.some((act) => act.type === "leave"));
  if (ended === undefined || ended.whileComposing === null) throw new Error("The fixture's first line gives no ending by the keyboard leaving the editor.");
  return [...items, { ...ended, name: SAVING, does: ended.does.replace(/, then .*$/u, ", then press nothing: the run presses \"Save\" while the syllable is composing"), rest: [], expected: ended.whileComposing }];
}

/** Whether an act of an item is the save shortcut, which saves by itself. */
export const savesItself = (item: Pick<KoreanItem, "rest">): boolean => item.rest.some((act) => act.type === "save");

/** The page's expression that answers the point just after the end of the drawing's line that reads `OTHER`, from the text's own boxes. */
export const POINT_AFTER_OTHER = `(() => {
  const line = [...document.querySelectorAll(${JSON.stringify(`${CONTENT} .cm-line`)})].find((each) => each.textContent.replace(/\\u00a0/g, " ") === ${JSON.stringify(OTHER)});
  if (!line) return null;
  const range = document.createRange();
  range.selectNodeContents(line);
  const boxes = range.getClientRects();
  const last = boxes[boxes.length - 1];
  return last ? { x: last.right + 4, y: last.top + last.height / 2 } : null;
})()`;

/** The drawing's text, its lines joined by a line break. */
export const TEXT = `[...document.querySelectorAll(${JSON.stringify(`${CONTENT} .cm-line`)})].map((each) => each.textContent.replace(/\\u00a0/g, " ")).join("\\n")`;

/** Whether the drawing's caret stands at the end of its text. */
const CARET_AT_END = `(() => { const selection = getSelection(); if (selection.rangeCount === 0 || !document.querySelector(${JSON.stringify(CONTENT)}).contains(selection.anchorNode)) return false; const range = document.createRange(); range.selectNodeContents(document.querySelector(${JSON.stringify(CONTENT)})); range.setStart(selection.anchorNode, selection.anchorOffset); return range.toString() === ""; })()`;

/** An act that is no step of `korean-pane.ts`, sent as the page stands. */
async function ownAct(app: BuiltApp, act: Exclude<Act, Step>): Promise<void> {
  if (act.type === "pointer") {
    const point = await app.evaluate<{ x: number; y: number } | null>(POINT_AFTER_OTHER);
    if (point === null) throw new Error(`the window's editor drew no line that reads "${OTHER}"`);
    // A press during a composition is a press of the page as it stands (docs/testing.md *Waits*).
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...point, button: "left", buttons: 1, clickCount: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...point, button: "left", buttons: 0, clickCount: 1 });
    await app.evaluate(FRAMES_PAST);
    if (!(await app.evaluate<boolean>(CARET_AT_END))) throw new Error(`the press of the pointer at ${point.x}, ${point.y} did not put the caret at the end of the line that reads "${OTHER}"`);
  } else if (act.type === "save") {
    // Command is the modifier 4 of the debugging port.
    const key = { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 };
    await app.rawInput("Input.dispatchKeyEvent", { type: "rawKeyDown", ...key });
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  } else if (act.type === "leave") {
    if (!(await app.evaluate<boolean>(LEAVE))) throw new Error('the "New work item" button did not take the keyboard');
  }
}

/** Replays acts in order: each run of steps through `replaySteps`, and each other act as the page stands. */
export async function replayActs(app: BuiltApp, acts: readonly Act[]): Promise<void> {
  let steps: Step[] = [];
  for (const act of acts) {
    if (act.type === "pointer" || act.type === "save" || act.type === "leave") {
      await replaySteps(app, steps);
      steps = [];
      await ownAct(app, act);
    } else {
      steps.push(act);
    }
  }
  await replaySteps(app, steps);
}

/** Presses "Save" by the page's code, which leaves the keyboard where it stands, and waits until the file is saved: the head's mark gone. */
export async function pressSave(app: BuiltApp): Promise<void> {
  await app.until(`document.querySelector(${JSON.stringify(SAVE)}) !== null && !document.querySelector(${JSON.stringify(SAVE)}).hidden && !document.querySelector(${JSON.stringify(SAVE)}).hasAttribute("aria-disabled")`, '"Save" standing');
  await app.evaluate(`document.querySelector(${JSON.stringify(SAVE)}).click()`);
}

/** Waits until the head's unsaved mark and the tab's are gone, which only the answer of a save and the file read after it bring. */
export async function untilSaved(app: BuiltApp): Promise<void> {
  await app.until(`!document.querySelector("#files .file-head .unsaved-mark:not([hidden])") && !document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the file saved");
}

/** The file's bytes on disk, as a string. */
export const bytesOf = (path: string): string => readFileSync(path, "utf8");

/** Where the first work item's worktree stands, read from the store the daemon wrote. */
export function worktreeOf(userData: string): string {
  const store = JSON.parse(readFileSync(join(userData, "run", "repositories.json"), "utf8")) as { repositories: { workItems: { worktree: string }[] }[] };
  const item = store.repositories[0]?.workItems[0];
  if (item === undefined) throw new Error("the daemon's store holds no work item");
  return item.worktree;
}

/** The page's expression that notes, in the document's capture phase, each event of the window's editor and of the page, in `window.owleryNoted`. */
export const NOTE = noteIn(`document.querySelector(${JSON.stringify(WINDOW_EDITOR)})`);

/** What the typed run took of one item: the bytes it expected, the bytes the file held, whether it was the second typing, and the events noted. */
export interface FileTyped {
  item: string;
  expected: string;
  read: string;
  again: boolean;
  noted: EditorNoted[];
}

/** A text as the printed lines show it: quoted, with its line breaks written. */
const shownFile = (bytes: string): string => JSON.stringify(bytes);

/** The typed run's printed lines: the lines and endings whose file read otherwise than expected, or that none did. */
export function fileVerdicts(results: readonly FileTyped[]): string[] {
  const failed = results.filter((result) => result.read !== result.expected);
  return failed.length === 0
    ? ["The window's editor: every line and ending arrived in the file as typed."]
    : [`The window's editor: FAILED ${failed.map((result) => `${result.item}, which left the file ${shownFile(result.read)} where ${shownFile(result.expected)} was expected`).join("; ")}.`];
}

/** What the bar tells the person for an item of the window's editor: its place, and what to do. */
export function barFor(item: Pick<KoreanItem, "does">, index: number, count: number, again: boolean): string {
  return `The window's editor, ${index + 1} of ${count}${again ? ", once more: the file read otherwise" : ""}. ${item.does[0]?.toUpperCase() ?? ""}${item.does.slice(1)}.`;
}

/** The open file the case or the run types into: the app's page, and the file's absolute path in the work item's worktree. */
export interface Place {
  app: BuiltApp;
  file: string;
}

/** Opens `FILE` for editing from the Files tab of the work item's view, which it puts in front: at the start, and after a failed case, whose hook leaves a page loaded anew. */
export async function openFile({ app }: Pick<Place, "app">): Promise<void> {
  await app.click("#repositories button[data-work-item]");
  await app.until(`!document.getElementById("work-item-view").hidden`, "the work item's view in front");
  await app.click("#place-tabs .tab.files .label");
  await app.until(`document.querySelector('#files .tree-row[data-path="${FILE}"]')`, `${FILE} listed in the Files tab`);
  await app.click(`#files .tree-row[data-path="${FILE}"]`);
  await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(FILE)} && document.querySelector(${JSON.stringify(`${CONTENT} .cm-line`)})`, `${FILE} drawn`);
}

/**
 * Starts the built app on a temporary repository, makes a work item with a
 * shell pane through the form, writes `FILE` into its worktree with an empty
 * first line, and opens it for editing from the Files tab. Nothing runs in
 * the work item, so nothing holds a save, and git holds no copy of the file,
 * so a save commits nothing and asks for no message. A typed run keeps the
 * window's own start, with the keyboard, and gives the page the focus only for
 * the form it fills.
 */
export async function startEditor(repository: ReturnType<typeof temporaryRepository>, typed: boolean): Promise<Place> {
  const receivedFile = join(repository.base, "received");
  const app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: receivedFile }, typed ? { keepBackground: true } : {});
  // The form is filled through the debugging port, which needs the page to report the focus. A person's own typing needs none emulated.
  await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  await openReceiverPane(app, repository.repo, receivedFile);
  const file = join(worktreeOf(app.userData), FILE);
  writeFileSync(file, fileOf(""));
  await openFile({ app });
  if (typed) await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: false });
  return { app, file };
}

/**
 * Gives the file its empty first line on disk and has the Files tab read it
 * again, so the next item starts in a fresh document. It returns once the
 * read's answer drew the head again, since a read's answer that comes while
 * an item is typed would draw the text over the composition. The keyboard
 * leaves the text before the read, since the Files tab keeps the cursor's
 * line over a read while the text has the keyboard (#1855), and an item
 * starts on the first line, not on the one the item before it ended on.
 */
export async function freshFile({ app, file }: Place): Promise<void> {
  await app.evaluate(`void document.activeElement?.blur()`);
  writeFileSync(file, fileOf(""));
  await app.evaluate(`document.querySelector("#files .file-head").dataset.before = ""`);
  await app.evaluate(`document.querySelector(${JSON.stringify(REFRESH)}).click()`);
  await app.until(`document.querySelector("#files .file-head") && !document.querySelector("#files .file-head[data-before]") && ${TEXT} === ${JSON.stringify(documentOf(""))}`, "the file read again with an empty first line");
}

/** What the replay read of one item: the document while its syllable was composed, and the file once it was saved. */
export interface FileRead {
  item: string;
  composed: string | null;
  file: string;
}

/**
 * Replays one item into the window's editor in a fresh document and saves
 * it, as a person's save would: the item's own save shortcut where it has
 * one, and otherwise "Save" pressed by the page's code, which for the endings
 * that leave a syllable composing is the save asked while it composes. It
 * reads the document while the syllable is composed, and the file's bytes
 * once the save is answered and the file read after it is drawn.
 */
export async function replayedItem(place: Place, item: KoreanItem): Promise<FileRead> {
  const { app, file } = place;
  await freshFile(place);
  // The press gives the first line the keyboard, as a person's click does.
  await app.click(`${CONTENT} .cm-line`);
  await replaySteps(app, item.composing);
  const composed = item.whileComposing === null ? null : await app.evaluate<string>(TEXT);
  await replayActs(app, item.rest);
  if (!savesItself(item)) await pressSave(app);
  await untilSaved(app);
  return { item: item.name, composed, file: bytesOf(file) };
}

/** How long the run waits for a person's act: a person reads the bar, finds the keys and may step away, so the bound is the one the pane's typed run takes for a line (`korean-input.test.ts`), and no agent's run times it. */
export const PERSON_MS = 600_000;

/** Waits until the noted events hold `ended`, as a person's act brings them. */
async function untilNoted(app: BuiltApp, ended: (noted: readonly EditorNoted[]) => boolean, what: string): Promise<void> {
  await until(async () => (ended(await app.evaluate<EditorNoted[]>("window.owleryNoted")) ? true : undefined), what, { ms: PERSON_MS, poll: 100 });
}

/**
 * The typing of one item into the window's editor, typed once more where the
 * file read otherwise than expected, since a slip of the hand is no failure of
 * the editor. The bar names the item. The run waits for the act that ends the
 * item, moves the keyboard out of the editor itself where the item asks it to,
 * presses "Save" by the page's code once a syllable has had the moment an
 * input source takes to compose it, where the item's own act is no save, and
 * reads the file's bytes once the save is answered. `again` is the second
 * typing.
 */
export async function typedItem(place: Place, item: KoreanItem, at: [number, number]): Promise<FileTyped> {
  const { app, file } = place;
  const expected = expectedFile(item);
  let result: FileTyped | undefined;
  for (const again of [false, true]) {
    await freshFile(place);
    // The event notes and the keyboard are the fresh document's.
    await app.evaluate(`(window.owleryNoteContext(), window.owleryNoted.splice(0), document.querySelector(${JSON.stringify(CONTENT)}).focus(), true)`);
    await showBar(app, barFor(item, at[0], at[1], again));
    await untilNoted(app, (noted) => endedBy(item.endsAt, noted), `the act that ends ${item.name} in the window's editor`);
    if (item.rest.some((act) => act.type === "leave") || item.name === SAVING) {
      // A wait that measures time on purpose, though the syllable it gives time to come is a state: the input source composes it after the press of its last key, and the keyboard leaves, or the save is asked, while it is composed. The page's text would tell of it. The wait stands until the person's run of #1230, since no other run sees a change of it hold.
      await pause(500, "the syllable composed before the keyboard leaves or the save is asked");
      if (item.rest.some((act) => act.type === "leave") && !(await app.evaluate<boolean>(LEAVE))) throw new Error('the "New work item" button did not take the keyboard');
    }
    if (!savesItself(item)) await pressSave(app);
    await untilSaved(app);
    const noted = await app.evaluate<EditorNoted[]>("window.owleryNoted.splice(0)");
    result = { item: item.name, expected, read: bytesOf(file), again, noted };
    if (result.read === expected) break;
  }
  return result as FileTyped;
}
