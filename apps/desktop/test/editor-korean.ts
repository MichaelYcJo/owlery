// Korean input into each candidate of `editor-candidates.ts` (#1082): each
// line of `fixtures/korean-input.json` and each ending of a composition,
// replayed into the component in the built app with the steps' calls of
// `korean-pane.ts`, and what the typed run a person makes at a Korean input
// source reads and prints. The replay runs with the editors' measurement,
// under `OWLERY_MEASURE_EDITORS`, and the typed run under
// `OWLERY_EDITOR_TYPED`. The order of the events at each ending is assumed,
// as each line of the fixture is. `editor-korean.test.ts` holds the cases of
// the functions, `editor-measurement.test.ts` the replay and
// `editor-typed.test.ts` the typed run.
import { type BuiltApp, FRAMES_PAST } from "./built-app";
import { type BundledFile, bundleName, CANDIDATES, type Candidate, type CandidateName } from "./editor-candidates";
import { loadOf, measuring, PLACE, planOf } from "./editor-measurement";
import { ENTER, type Line, readFixture, replaySteps, type Step, withEnter } from "./korean-pane";
import { saidLine } from "./korean-said";
import { launch, type Step as Scene, type Start, STEPS } from "./memory";

/** The document's second line. Each line and ending is typed into its empty first line, and the press of the pointer at an ending lands just after this line's end. */
export const OTHER = "the other line of the document the Korean is typed into";

/** The document an item leaves where its first line, or lines, read `first`. */
export const documentOf = (first: string): string => `${first}\n${OTHER}`;

/** An act of a replay: a step of `korean-pane.ts`; a press of the pointer just after the end of the document's other line; the save shortcut, Command-S; or the keyboard moved by the window's code to another control of the window. */
export type Act = Step | { type: "pointer" } | { type: "save" } | { type: "leave" };

/** What the typed run waits for before it reads the document: a key pressed, by its place on the keyboard, with Command held where `meta` says so, or a press of the pointer in the editor. */
export type EndsAt = { type: "keydown"; code: string; meta: boolean } | { type: "mousedown" };

/** A line of the fixture, or an ending of a composition, as each component is given it. */
export interface KoreanItem {
  /** The item as the tables name it: the line's text, or `ended by <the ending>`. */
  name: string;
  kind: "line" | "ending";
  /** What the typed run's bar asks the person to do. */
  does: string;
  /** The steps up to a whole syllable left composing, none where the item composes none, and the acts after them. */
  composing: Step[];
  rest: Act[];
  /** The document's first line while that syllable is composed, null where the item composes none, and the first line or lines once the item is typed. */
  whileComposing: string | null;
  expected: string;
  endsAt: EndsAt;
}

/** A whole syllable, as against a lone consonant or vowel. */
const SYLLABLE = /^[가-힣]$/u;

/** The text steps leave committed: each commit's and each plain key's, Enter as `\n`, as an editor takes it. */
export function committedBy(steps: readonly Step[]): string {
  return steps.map((step) => (step.type === "commit" ? step.text : step.type === "key" ? (step.text === "\r" ? "\n" : (step.text ?? "")) : "")).join("");
}

const keyDown = (code: string, meta = false): EndsAt => ({ type: "keydown", code, meta });

/** A plain key's press and release. */
const pressed = (code: string, key: string, keyCode: number, text?: string): Step[] => [
  { type: "key", code, key, keyCode, ...(text === undefined ? {} : { text }) },
  { type: "keyUp", code, key, keyCode },
];

/** A line as an editor is given it: typed with its Enter, as the pane is given it, the syllable read while composed being the first whole one. */
function lineItem(line: Line): KoreanItem {
  const steps = withEnter(line);
  const at = steps.findIndex((step) => step.type === "compose" && SYLLABLE.test(step.text));
  const composing = at === -1 ? [] : steps.slice(0, at + 1);
  return {
    name: line.text,
    kind: "line",
    does: `type ${saidLine(line)}, then press Return`,
    composing,
    rest: steps.slice(composing.length),
    whileComposing: at === -1 ? null : committedBy(composing.slice(0, -1)) + (steps[at] as { text: string }).text,
    expected: `${line.text}\n`,
    endsAt: keyDown("Enter"),
  };
}

/**
 * The endings of a composition: the syllable the first line composes before
 * its first commit, left composing, then ended by each act H4 of #1082 names.
 * Where a key, a press of the pointer or the shortcut ends it, the replay
 * commits the syllable first and then sends the act, the order the fixture's
 * lines assume for a space and a digit. Where the keyboard leaves the editor,
 * the replay commits nothing: the browser ends a composition whose element
 * loses the keyboard.
 */
function endingItems(first: Line): KoreanItem[] {
  // The steps through the last key released before the first commit: a key pressed after it is the one whose press commits.
  const commitAt = first.steps.findIndex((step) => step.type === "commit");
  const before = commitAt === -1 ? [] : first.steps.slice(0, commitAt);
  const composing = before.slice(0, before.findLastIndex((step) => step.type === "keyUp") + 1);
  const composed = composing.filter((step): step is Extract<Step, { type: "compose" }> => step.type === "compose").at(-1);
  if (composed === undefined || !SYLLABLE.test(composed.text)) throw new Error(`The fixture's first line, ${first.text}, leaves no whole syllable composing before its first commit, so no ending can be replayed.`);
  const syllable = composed.text;
  const imeKeys = composing.filter((step): step is Extract<Step, { type: "imeKey" }> => step.type === "imeKey");
  const keys = first.keys.split(" ").slice(0, imeKeys.length).join(" ");
  const commit: Step = { type: "commit", text: syllable };
  const endings: { by: string; acts: Act[]; after: string; then: string; endsAt: EndsAt }[] = [
    { by: "a space", acts: [commit, ...pressed("Space", " ", 32, " ")], after: " ", then: "press Space", endsAt: keyDown("Space") },
    { by: "a digit", acts: [commit, ...pressed("Digit1", "1", 49, "1")], after: "1", then: "press 1", endsAt: keyDown("Digit1") },
    { by: "Enter", acts: [commit, ...ENTER], after: "\n", then: "press Return", endsAt: keyDown("Enter") },
    { by: "an arrow key", acts: [commit, ...pressed("ArrowLeft", "ArrowLeft", 37)], after: "", then: "press the left arrow", endsAt: keyDown("ArrowLeft") },
    { by: "a press of the pointer", acts: [commit, { type: "pointer" }], after: "", then: `click just after the end of the line that reads "${OTHER}"`, endsAt: { type: "mousedown" } },
    { by: "the save shortcut", acts: [commit, { type: "save" }], after: "", then: "press Command-S", endsAt: keyDown("KeyS", true) },
    { by: "Escape", acts: [commit, ...pressed("Escape", "Escape", 27)], after: "", then: "press Escape", endsAt: keyDown("Escape") },
    { by: "the keyboard leaving the editor", acts: [{ type: "leave" }], after: "", then: "press nothing else: the run moves the keyboard out of the editor", endsAt: keyDown(imeKeys.at(-1)?.code ?? "") },
  ];
  return endings.map(({ by, acts, after, then, endsAt }) => ({
    name: `ended by ${by}`,
    kind: "ending",
    does: `type ${syllable} (keys: ${keys}), then ${then}`,
    composing,
    rest: acts,
    whileComposing: committedBy(composing) + syllable,
    expected: syllable + after,
    endsAt,
  }));
}

/** What each component is given: each line of the fixture, then each ending. */
export function koreanItems(lines: readonly Line[]): KoreanItem[] {
  const first = lines[0];
  if (first === undefined) throw new Error("The fixture holds no line.");
  return [...lines.map(lineItem), ...endingItems(first)];
}

/** The components the editors' measurement replays Korean into: both where it measures and `OWLERY_EDITOR_SCENARIOS` is absent or names `korean`, and none otherwise. */
export function replaysOf(env: NodeJS.ProcessEnv): Candidate[] {
  return measuring(env) && planOf(env).korean ? [...CANDIDATES] : [];
}

/** Whether the run is the typed run: `pnpm run editors:typed` sets the variable. Without it the typed run's file starts no app and fetches no package. */
export function typedRunning(env: NodeJS.ProcessEnv): boolean {
  return env.OWLERY_EDITOR_TYPED === "1";
}

/** The page's expression that answers the drawn component's text. */
export const TEXT = "window.owleryCandidate.text()";

/** Gives the drawn component a document of an empty first line and `OTHER`, the caret at its start, and the keyboard. The keyboard leaves whatever held it first, which ends a composition still open there. */
export const FRESH = `(() => {
  document.activeElement?.blur();
  window.owleryCandidate.swap({ text: ${JSON.stringify(documentOf(""))}, line: 1, mark: false });
  window.owleryCandidate.focus();
  return true;
})()`;

/** Moves the keyboard to the sidebar's "New work item" button, as the window's own code moves it, and answers whether the button took it. */
export const LEAVE = `(() => { const control = document.getElementById("new-work-item"); control.focus(); return document.activeElement === control; })()`;

/** Whether the drawn component's caret stands at the end of its document, the end of the line that reads `OTHER`. */
const CARET_AT_END = "window.owleryCandidate.caret() === window.owleryCandidate.text().length";

/** The page's expression that answers the point just after the end of the line that reads `OTHER`, read from the text's own boxes, since a line's element of Monaco is far wider than its text. */
function pointAfterOther(lines: string): string {
  return `(() => {
  const line = [...document.getElementById("editor-candidate").querySelectorAll(${JSON.stringify(lines)})].find((each) => each.textContent.replace(/\\u00a0/g, " ") === ${JSON.stringify(OTHER)});
  if (!line) return null;
  const range = document.createRange();
  range.selectNodeContents(line);
  const boxes = range.getClientRects();
  const last = boxes[boxes.length - 1];
  return last ? { x: last.right + 4, y: last.top + last.height / 2 } : null;
})()`;
}

/** An act that is no step of `korean-pane.ts`, sent as the page stands. */
async function ownAct(app: BuiltApp, candidate: Candidate, act: Exclude<Act, Step>): Promise<void> {
  if (act.type === "pointer") {
    const point = await app.evaluate<{ x: number; y: number } | null>(pointAfterOther(candidate.lines));
    if (point === null) throw new Error(`${candidate.title} drew no line that reads "${OTHER}"`);
    // A press during a composition is a press of the page as it stands (docs/testing.md *Waits*).
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...point, button: "left", buttons: 1, clickCount: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...point, button: "left", buttons: 0, clickCount: 1 });
    // A press that missed would leave the syllable as it stood, and the ending would read as arrived with no press made.
    await app.evaluate(FRAMES_PAST);
    if (!(await app.evaluate<boolean>(CARET_AT_END))) throw new Error(`the press of the pointer at ${point.x}, ${point.y} did not put the caret of ${candidate.title} at the end of the line that reads "${OTHER}"`);
  } else if (act.type === "save") {
    // Command is the modifier 4 of the debugging port.
    const key = { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 };
    await app.rawInput("Input.dispatchKeyEvent", { type: "rawKeyDown", ...key });
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  } else if (!(await app.evaluate<boolean>(LEAVE))) {
    throw new Error('the "New work item" button did not take the keyboard');
  }
}

/** Replays acts in order: each run of steps through `replaySteps`, which waits between keys as a person's typing does, and each other act as the page stands. */
async function replayActs(app: BuiltApp, candidate: Candidate, acts: readonly Act[]): Promise<void> {
  let steps: Step[] = [];
  for (const act of acts) {
    if (act.type === "pointer" || act.type === "save" || act.type === "leave") {
      await replaySteps(app, steps);
      steps = [];
      await ownAct(app, candidate, act);
    } else {
      steps.push(act);
    }
  }
  await replaySteps(app, steps);
}

/** What the replay read of one item in one component: the document after it, and while its syllable was composed, each against what was expected. */
export interface KoreanRead {
  candidate: CandidateName;
  item: string;
  expected: string;
  read: string;
  whileComposing: string | null;
  composed: string | null;
}

/**
 * Replays each item into the component the page has drawn, each into a fresh
 * document, and reads the document while the item's syllable is composed and
 * once the item is typed. It throws where the page's policy refused a load
 * or the page did not catch an error.
 */
export async function replayed(app: BuiltApp, candidate: Candidate, items: readonly KoreanItem[]): Promise<KoreanRead[]> {
  const reads: KoreanRead[] = [];
  for (const item of items) {
    await app.evaluate(FRESH);
    await app.evaluate(FRAMES_PAST);
    await replaySteps(app, item.composing);
    const composed = item.whileComposing === null ? null : await app.evaluate<string>(TEXT);
    await replayActs(app, candidate, item.rest);
    await app.evaluate(FRAMES_PAST);
    const read = await app.evaluate<string>(TEXT);
    reads.push({ candidate: candidate.name, item: item.name, expected: documentOf(item.expected), read, whileComposing: item.whileComposing === null ? null : documentOf(item.whileComposing), composed });
  }
  const failed = await app.evaluate<string[]>("window.owleryFailed");
  if (failed.length > 0) throw new Error(`${candidate.title} in the Korean replay: ${failed.join("; ")}`);
  return reads;
}

/** Loads a component's editable bundle into the place `PLACE` gave the harness and draws a fresh document with it. */
export async function drawEditable(app: BuiltApp, candidate: Candidate, files: readonly BundledFile[]): Promise<void> {
  const bundle = bundleName(candidate.name, "editable");
  await app.evaluate(loadOf(bundle, files.some((file) => file.bundle === bundle && file.kind === "style")));
  await app.evaluate(`(window.owleryCandidate.open(document.getElementById("editor-candidate"), { text: ${JSON.stringify(documentOf(""))}, line: 1, mark: false }), true)`);
}

/** The steps that give the page to the harness: one work item with one shell pane, then the place of the Changes tab given to the harness, as the measurement's scenarios take them. */
export const placed: Scene = async (app, repository, started) => {
  const panes = await STEPS.one(app, repository, started);
  await app.evaluate(PLACE);
  return panes;
};

/** One launch of the built app that replays every item into one component, and takes no sample of the memory. */
export async function replayKorean(candidate: Candidate, start: Start, files: readonly BundledFile[]): Promise<{ reads: KoreanRead[]; left: number[] }> {
  const items = koreanItems(readFixture().lines);
  const steps: Scene = async (app, repository, started) => {
    const panes = await placed(app, repository, started);
    await drawEditable(app, candidate, files);
    return panes;
  };
  const { read, left } = await launch(steps, start, (app) => replayed(app, candidate, items), []);
  return { reads: read ?? [], left };
}

/** A document as the tables show it: its first line or lines, quoted, where its last line is `OTHER`, and the whole of it otherwise. */
export function shown(document: string): string {
  const tail = `\n${OTHER}`;
  return JSON.stringify(document.endsWith(tail) ? document.slice(0, -tail.length) : document);
}

/** The component of a read as the tables name it. */
const titleOf = (candidate: CandidateName): string => CANDIDATES.find((each) => each.name === candidate)?.title ?? candidate;

/** The replay's table: for each component and item, whether the document read the expected text, and whether the composing syllable stood in it while composed, with what the document read where either did not. */
export function koreanTable(reads: readonly KoreanRead[]): string {
  const row = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
  return [
    row(["Component", "Typed", "Arrived", "The document read", "The composing syllable in the document while composed"]),
    "|---|---|---|---|---|",
    ...reads.map((read) =>
      row([
        titleOf(read.candidate),
        read.item,
        read.read === read.expected ? "yes" : `no: ${shown(read.expected)} expected`,
        shown(read.read),
        read.whileComposing === null ? "not read: the line composes no whole syllable" : read.composed === read.whileComposing ? "yes" : `no: the document read ${shown(read.composed ?? "")}, and ${shown(read.whileComposing)} was expected`,
      ]),
    ),
    "",
    `Each line and ending is typed into a fresh document, at the start of its empty first line, which the line "${OTHER}" follows; a line ends with Enter. An ending leaves a syllable composing and ends it. The order of the events at each ending is assumed, as each line of the fixture is: the syllable is committed before the ending's key, press of the pointer or shortcut, and where the keyboard leaves the editor the replay commits nothing. The replay sends the debugging port's calls to the page, with no input source between.`,
  ].join("\n");
}

/** One event the typed run noted in the page. */
export interface EditorNoted {
  type: string;
  code?: string;
  key?: string;
  meta?: boolean;
  data?: string | null;
  inputType?: string;
  text?: string | null;
  inEditor: boolean;
}

/**
 * Notes, in the document's capture phase, each key, composition, input,
 * pointer and focus event of the page in the order they arrive, in
 * `window.owleryNoted`, and gives `window.owleryNoteContext`, which adds the
 * events of the `EditContext` the element holding the keyboard holds, where
 * it holds one, since such an element's page sees no composition event (G8
 * of #1082). The listeners are added from here, once, and neither the app's
 * code nor a candidate's holds any. `host` is the page's expression of the
 * element that is the editor, read at each event, since the window draws its
 * editor again.
 */
export const noteIn = (host: string): string => `(() => {
  if (window.owleryNoted) return true;
  const noted = [];
  const host = () => ${host};
  const note = (event) => noted.push({ type: event.type, code: event.code, key: event.key, meta: event.metaKey, data: event.data ?? null, inputType: event.inputType, inEditor: event.target instanceof Node && (host()?.contains(event.target) ?? false) });
  for (const type of ["keydown", "keyup", "compositionstart", "compositionupdate", "compositionend", "beforeinput", "input", "mousedown", "focusin", "focusout"]) document.addEventListener(type, note, true);
  window.owleryNoted = noted;
  window.owleryNoteContext = () => {
    const context = document.activeElement?.editContext;
    if (!context || context.owleryNoted) return;
    context.owleryNoted = true;
    for (const type of ["textupdate", "compositionstart", "compositionend"]) context.addEventListener(type, (event) => noted.push({ type: "EditContext " + type, text: event.text ?? null, inEditor: true }));
  };
  return true;
})()`;

/** The expression of the candidates' replay and typed run: the element that holds the candidate. */
export const NOTE = noteIn(`document.getElementById("editor-candidate")`);

/** Whether the noted events hold the act that ends an item: its key pressed, Command held or not as it names, or a press of the pointer in the editor. */
export function endedBy(endsAt: EndsAt, noted: readonly EditorNoted[]): boolean {
  return noted.some((event) => (endsAt.type === "mousedown" ? event.type === "mousedown" && event.inEditor : event.type === "keydown" && event.code === endsAt.code && Boolean(event.meta) === endsAt.meta));
}

/** The typed run's last step in each component: a Hanja conversion, for two of the three readings only eyes take. Its document is printed and compared with nothing. */
export const HANJA: Pick<KoreanItem, "name" | "does" | "endsAt"> = {
  name: "a Hanja conversion",
  does: "type 한 (keys: g k s), press Option-Return, choose a Hanja in the window that opens and press Return, then press the right arrow",
  endsAt: keyDown("ArrowRight"),
};

/** What the bar tells the person for an item: the component, the item's place, and what to do. */
export function barOf(title: string, does: string, index: number, count: number, again: boolean): string {
  return `${title}, ${index + 1} of ${count}${again ? ", once more: the document read otherwise" : ""}. ${does[0]?.toUpperCase() ?? ""}${does.slice(1)}.`;
}

/** The scene's pane as the typed run read it once an item ended: the count of the scene's printers the launch's daemon runs, as `memory.ts#printers` counts them; whether the daemon's process still runs; and whether the window's strip of tabs still holds the tab of the pane the scene opened. */
export interface PaneRead {
  printers: number;
  daemon: boolean;
  tab: boolean;
}

/**
 * What the typed run took of one item in one component: the document it
 * expected, none for the Hanja conversion, what it read, whether it was the
 * second typing, and the scene's pane read once the item ended. Its events
 * are every event noted from the run's take after the item before it to the
 * read of its last typing, in three parts in the order noted: `notedBefore`,
 * up to its first typing, the wait for the click that gives a component's
 * editor the keyboard among them; `notedFirst`, its first typing and the
 * fresh document before the second, where it typed the item again, and none
 * otherwise; and `noted`, the typing it read.
 */
export interface TypedResult {
  candidate: CandidateName;
  item: string;
  expected: string | null;
  read: string;
  again: boolean;
  notedBefore: EditorNoted[];
  notedFirst: EditorNoted[];
  noted: EditorNoted[];
  pane: PaneRead;
}

/** What the record of the editors' typed run keeps as its typing ends, after the closing bar or at an error thrown inside the typing: the events noted after the run took the last result's, the events of an item that did not end among them, and the scene's pane read then. */
export interface TypingEnd {
  noted: EditorNoted[];
  pane: PaneRead;
}

/** The three readings only eyes take, which the typed run prints as questions. */
export const QUESTIONS = [
  "Answer for each component, from what you saw:",
  "1. Was the syllable being composed drawn at the caret?",
  "2. Did the candidate window of the Hanja conversion open at the caret?",
  "3. Did the Hanja you chose there replace the syllable?",
];

/** The typed run's printed lines: for each component typed into, the lines and endings whose document read otherwise than expected, or that none did, and what the document read after the Hanja conversion, or how many items it took where the run ended before that conversion; then the questions. A component the run ended before has no line. */
export function typedVerdicts(results: readonly TypedResult[]): string[] {
  const verdicts = CANDIDATES.flatMap(({ name, title }) => {
    const own = results.filter((result) => result.candidate === name);
    if (own.length === 0) return [];
    const failed = own.filter((result) => result.expected !== null && result.read !== result.expected);
    const hanja = own.find((result) => result.expected === null);
    return [
      failed.length === 0 ? `${title}: every line and ending arrived as typed.` : `${title}: FAILED ${failed.map((result) => `${result.item}, which read ${shown(result.read)} where ${shown(result.expected as string)} was expected`).join("; ")}.`,
      hanja === undefined ? `${title}: the run ended after ${own.length} of its items, before the Hanja conversion.` : `${title}: after the Hanja conversion the document read ${shown(hanja.read)}.`,
    ];
  });
  return [...verdicts, "", ...QUESTIONS];
}

/** An item's reading as the pane's line names it: its component, its place in that component, and its name. */
function itemOf(results: readonly TypedResult[], result: TypedResult): string {
  return `${titleOf(result.candidate)}'s item ${results.filter((each) => each.candidate === result.candidate).indexOf(result) + 1}, ${result.item}`;
}

/** A reading of the pane as the line gives it: the printers against the scene's count, the tab and the daemon. */
const readingOf = (pane: PaneRead, count: number): string =>
  `the scene's printers read ${pane.printers} of ${count}, the strip of tabs ${pane.tab ? "still held" : "no longer held"} the pane's tab, and the daemon ${pane.daemon ? "still ran" : "had ended"}`;

/**
 * The typed run's line of its scene's pane. Its readings, in the order
 * taken, are each result's `pane` and then the reading as the typing ended,
 * where it stands. The line says the pane was not read where it has none,
 * that the pane's process ran through where every reading equals `count`,
 * and otherwise names the first reading other than `count`, with its tab and
 * daemon, and where the keys pressed up to it stand in the record.
 */
export function paneLine(results: readonly TypedResult[], typingEnd: TypingEnd | null, count: number): string {
  if (results.length === 0 && typingEnd === null) return "The pane was not read: no item ended, and the typing's end was not read.";
  const ended = results.find((result) => result.pane.printers !== count);
  const last = results.at(-1);
  if (ended !== undefined) {
    const before = results[results.indexOf(ended) - 1];
    return `The pane's process did not run through the typing: after ${itemOf(results, ended)}, ${readingOf(ended.pane, count)}. The keys pressed up to that reading stand in that item's notedBefore, notedFirst and noted in the record${before === undefined ? "" : `, and in those of ${itemOf(results, before)}`}.`;
  }
  if (typingEnd === null) return `The pane's process ran through every item: the scene's printers read ${count} of ${count} after each. The typing's end was not read.`;
  if (typingEnd.pane.printers === count) return `The pane's process ran through every item and to the typing's end: the scene's printers read ${count} of ${count} at each reading.`;
  return `The pane's process did not run through the typing: as the typing ended, ${last === undefined ? "before the run's first item" : `after ${itemOf(results, last)}`}, ${readingOf(typingEnd.pane, count)}. The keys pressed up to that reading stand in the record's typingEnd${last === undefined ? "" : `, and in the notedBefore, notedFirst and noted of ${itemOf(results, last)}`}.`;
}

/** The typed run's last lines, whatever ended its case: the verdicts where an item ended, the line of the scene's pane, and the record's path. */
export function typedLines(results: readonly TypedResult[], typingEnd: TypingEnd | null, count: number, record: string): string[] {
  return [...(results.length > 0 ? [...typedVerdicts(results), ""] : []), paneLine(results, typingEnd, count), "", `Every event the typing produced is in ${record}.`];
}
