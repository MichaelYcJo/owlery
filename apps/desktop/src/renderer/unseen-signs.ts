// The signs that stand in the Changes tab and the Files tab in the place of
// what a person cannot see (#2075), in the lines of code ./diff-editor draws
// and in the words of the tabs, a file's name among them. The characters, the
// ones an emoji and a word keep, and a sign's text are
// ../shared/unseen-text's. A sign changes no text: a drawing's document holds
// the file's own, and a sign's element holds its run, drawn at no size, so a
// copy gives the run and never the sign, which the page's style draws
// (`.unseen` in ./index.html).
//
// The sign's element is a block inside the line, whose text the page orders
// by itself. So a character of the run that turns the order of a text turns
// nothing outside the element, and the line reads in the order it runs.
import type { EditorState, Range } from "@codemirror/state";
import { type Command, Decoration, type DecorationSet, EditorView, keymap, ViewPlugin, WidgetType } from "@codemirror/view";
import { signOf, unseenRuns } from "../shared/unseen-text";

/** The class of a sign's element, and of the part of it that holds the run. */
const SIGN = "unseen";
const RUN = "unseen-run";

/** The element of the sign of a run, which a screen reader hears as the sign. */
function signElement(run: string): HTMLElement {
  const sign = document.createElement("span");
  sign.className = SIGN;
  sign.dataset.sign = signOf(run);
  sign.setAttribute("role", "img");
  sign.setAttribute("aria-label", signOf(run));
  const held = document.createElement("span");
  held.className = RUN;
  held.textContent = run;
  sign.append(held);
  return sign;
}

/** The element given, with a sign in the place of each run of its words that a person cannot see. Its text content stays what it was. */
export function withSigns<Shown extends HTMLElement>(element: Shown): Shown {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode() !== null) texts.push(walker.currentNode as Text);
  for (const text of texts) {
    const runs = text.parentElement?.className === RUN ? [] : unseenRuns(text.data);
    if (runs.length === 0) continue;
    const parts: (string | HTMLElement)[] = [];
    let at = 0;
    for (const { from, to } of runs) {
      parts.push(text.data.slice(at, from), signElement(text.data.slice(from, to)));
      at = to;
    }
    text.replaceWith(...parts, text.data.slice(at));
  }
  return element;
}

/** The sign of a run of a drawing's line. A press on it is the drawing's, as a press on the line's text is. */
class SignWidget extends WidgetType {
  constructor(private readonly run: string) {
    super();
  }
  override eq(other: WidgetType): boolean {
    return other instanceof SignWidget && other.run === this.run;
  }
  override toDOM(): HTMLElement {
    return signElement(this.run);
  }
  override ignoreEvent(): boolean {
    return false;
  }
}

/** The signs of what the drawing has on the screen, each in the place of its run, and whether the caret parts one. A carriage return that ends a line is the line's end and has none. Of a long line the part drawn is read alone. */
function signsDrawn(view: EditorView): { signs: DecorationSet; parted: boolean } {
  const { doc, selection } = view.state;
  const caret = selection.main.head;
  // By where each starts, since two drawn parts of a line can both touch one run.
  const signs = new Map<number, Range<Decoration>>();
  const put = (from: number, to: number): unknown => signs.set(from, Decoration.replace({ widget: new SignWidget(view.state.sliceDoc(from, to)) }).range(from, to));
  let parted = false;
  for (const { from, to } of view.visibleRanges) {
    for (let at = from; at <= to; ) {
      const line = doc.lineAt(at);
      const text = line.text.endsWith("\r") ? line.text.slice(0, -1) : line.text;
      for (const run of unseenRuns(text, at - line.from, Math.min(to - line.from, text.length))) {
        const [start, end] = [line.from + run.from, line.from + run.to];
        // Two runs that a deletion brought together stay two signs while the caret stands between them, so what is typed or composed next goes in at the caret.
        if (start < caret && caret < end) {
          parted = true;
          put(start, caret);
          put(caret, end);
        } else put(start, end);
      }
      at = line.to + 1;
    }
  }
  return { signs: Decoration.set([...signs.values()]), parted };
}

/** What draws the signs in a drawing of code, and has the editor take each run as one character. */
export const unseenSigns = ViewPlugin.define(
  (view) => ({
    ...signsDrawn(view),
    update(update) {
      if (update.docChanged || update.viewportChanged || (update.selectionSet && this.parted)) Object.assign(this, signsDrawn(update.view));
    },
  }),
  {
    decorations: (plugin) => plugin.signs,
    provide: (plugin) => EditorView.atomicRanges.of((view) => view.plugin(plugin)?.signs ?? Decoration.none),
  },
);

/** The runs that a span of the text holds or touches, by where they stand in the document. */
function runsAt(state: EditorState, from: number, to: number): { from: number; to: number }[] {
  const runs: { from: number; to: number }[] = [];
  for (let at = from; at <= to; ) {
    const line = state.doc.lineAt(at);
    for (const run of unseenRuns(line.text, at - line.from, Math.min(to, line.to) - line.from)) runs.push({ from: line.from + run.from, to: line.from + run.to });
    at = line.to + 1;
  }
  return runs;
}

/** The far side of the sign that stands next to `at` on the side a step goes to, or null where none does. */
function pastSign(state: EditorState, at: number, forward: boolean): number | null {
  const run = runsAt(state, at, at).find(({ from, to }) => (forward ? from <= at && at < to : from < at && at <= to));
  return run === undefined ? null : forward ? run.to : run.from;
}

/** Where a deletion from the caret ends that holds or touches a sign, or null where it meets none and is the page's. A character or a word at a sign is the sign, whole and alone. A word of the page is a mark of punctuation alone too, and what the page and the editor take for one character goes over a joiner or a variation selector with the letter beside it. */
function deletedTo(state: EditorState, unit: string, forward: boolean): number | null {
  const at = state.selection.main.head;
  const line = state.doc.lineAt(at);
  const edge = forward ? line.to : line.from;
  const past = pastSign(state, at, forward);
  if (past !== null && !unit.endsWith("Line")) return past;
  // At a line's end each deletion takes the line break there.
  const end = at !== edge ? (unit.endsWith("Line") ? edge : at) : Math.min(Math.max(at + (forward ? 1 : -1), 0), state.doc.length);
  return end !== at && runsAt(state, Math.min(at, end), Math.max(at, end)).length > 0 ? end : null;
}

/** What the page's event types into the text, or null where it types nothing. The drawing takes plain text, in which Enter is a line break with Shift and without. */
function typedBy(event: InputEvent, state: EditorState): string | null {
  if (event.inputType === "insertText") return event.data;
  return event.inputType === "insertLineBreak" ? state.lineBreak : null;
}

/**
 * The edits that meet a sign, which are the editor's and not the page's: the
 * page cannot delete past some signs, takes a letter with others, and after
 * it replaced a selection its caret can stand past the sign that follows. The
 * page names each edit by what it does (`inputType`) before it makes it,
 * whichever key or menu asked for it, so one place decides them all. An edit
 * that meets no sign stays the page's.
 */
const edits = EditorView.domEventHandlers({
  beforeinput(event, view) {
    const { state } = view;
    const { main } = state.selection;
    const typed = typedBy(event, state);
    const [, unit = null, way] = /^delete(Content|Word|SoftLine|HardLine)(Backward|Forward)$/u.exec(event.inputType) ?? [];
    if (!main.empty) {
      if ((typed === null && unit === null) || runsAt(state, main.from, main.to).length === 0) return false;
      view.dispatch(state.replaceSelection(typed ?? ""), { userEvent: typed === null ? "delete.selection" : "input.type", scrollIntoView: true });
      return true;
    }
    const forward = way === "Forward";
    const end = unit === null ? null : deletedTo(state, unit, forward);
    if (end === null) return false;
    view.dispatch({ changes: { from: Math.min(main.head, end), to: Math.max(main.head, end) }, userEvent: forward ? "delete.forward" : "delete.backward", scrollIntoView: true });
    return true;
  },
});

/**
 * Forgets at each key and press what the page typed before it. Where a
 * selection over a line break ends in a line with a sign, the editor takes any
 * change that comes within 50 ms of a typed letter for a typing of that letter
 * over the selection (`insertingTextAt`), so a selection made while the window
 * was behind would be replaced by the letter. The letter's own event, which
 * comes after its key, sets it again. The editor's types do not name the field,
 * and `unseen-edits.test.ts` holds that it still stands.
 */
const forgetTyped = (_event: Event, view: EditorView): void => void Object.assign((view as unknown as { inputState: object }).inputState, { insertingTextAt: 0 });
const forgetsTyped = EditorView.domEventObservers({ keydown: forgetTyped, mousedown: forgetTyped });

/** A step of the caret, or with `extend` of the selection's end, over the sign that stands next to it on the side the step goes to, whole and alone as `deletedTo` has it. Any other step is the page's. */
const steps = (forward: boolean, extend: boolean): Command => (view) => {
  const { main } = view.state.selection;
  if (!extend && !main.empty) return false;
  const past = pastSign(view.state, main.head, forward);
  if (past === null) return false;
  view.dispatch({ selection: { anchor: extend ? main.anchor : past, head: past }, userEvent: "select", scrollIntoView: true });
  return true;
};

/** The keys of the steps the page does not take past a sign: those over a character, and over a word to the left. By a word to the right the page passes a sign itself. In a line that runs from left to right, the page's own steps go in the order of the text through a part that runs the other way too. */
const STEP_KEYS = [
  ...["ArrowLeft", "Ctrl-b", "Alt-ArrowLeft", "Ctrl-Alt-b"].map((key) => ({ key, forward: false })),
  ...["ArrowRight", "Ctrl-f"].map((key) => ({ key, forward: true })),
];

/**
 * What a person's edits and steps do at a sign in a drawing that takes
 * typing. The page's own caret stops on each side of a sign in the same place
 * of the text, so it does not get past one, and it says nothing before it
 * moves, so the steps are taken by their keys.
 */
export const editsAtSigns = [edits, forgetsTyped, keymap.of(STEP_KEYS.map(({ key, forward }) => ({ key, run: steps(forward, false), shift: steps(forward, true) })))];
