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
import { cursorCharLeft, cursorCharRight, deleteCharBackward, deleteCharForward, selectCharLeft, selectCharRight, standardKeymap } from "@codemirror/commands";
import { RangeSetBuilder } from "@codemirror/state";
import { type Command, Decoration, type DecorationSet, EditorView, type KeyBinding, ViewPlugin, WidgetType } from "@codemirror/view";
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

/** The signs of the lines the drawing has on the screen, each in the place of its run. A carriage return that ends a line is the line's end and has none. */
function signsDrawn(view: EditorView): DecorationSet {
  const signs = new RangeSetBuilder<Decoration>();
  // A line with a long text can hold more than one of the ranges, and is read once, whole.
  let read = 0;
  for (const { from, to } of view.visibleRanges) {
    for (let number = Math.max(view.state.doc.lineAt(from).number, read + 1); number <= view.state.doc.lineAt(to).number; number += 1) {
      const line = view.state.doc.line(number);
      for (const run of unseenRuns(line.text.replace(/\r$/u, ""))) signs.add(line.from + run.from, line.from + run.to, Decoration.replace({ widget: new SignWidget(line.text.slice(run.from, run.to)) }));
      read = number;
    }
  }
  return signs.finish();
}

/** What draws the signs in a drawing of code, and has the editor take each run as one character. */
export const unseenSigns = ViewPlugin.define(
  (view) => ({
    signs: signsDrawn(view),
    update(update) {
      if (update.docChanged || update.viewportChanged) this.signs = signsDrawn(update.view);
    },
  }),
  {
    decorations: (plugin) => plugin.signs,
    provide: (plugin) => EditorView.atomicRanges.of((view) => view.plugin(plugin)?.signs ?? Decoration.none),
  },
);

/** Whether a sign ends, or starts, where the caret stands. */
function signAtCaret(view: EditorView, side: "ends" | "starts"): boolean {
  const { head } = view.state.selection.main;
  let stands = false;
  view.plugin(unseenSigns)?.signs.between(head, head, (from, to) => {
    stands ||= (side === "ends" ? to : from) === head;
  });
  return stands;
}

/** Where each command of the editor that goes one character takes a key: a move where a sign stands on either side of the caret, since the text beside it can run either way, and a deletion where the sign stands on the side it deletes. */
const ONE_CHARACTER = new Map<Command | undefined, (view: EditorView) => boolean>([
  ...[cursorCharLeft, cursorCharRight, selectCharLeft, selectCharRight].map((move) => [move, (view: EditorView) => signAtCaret(view, "ends") || signAtCaret(view, "starts")] as const),
  [deleteCharBackward, (view) => signAtCaret(view, "ends")],
  [deleteCharForward, (view) => signAtCaret(view, "starts")],
]);

/** The command where it goes one character and `ONE_CHARACTER` has it take the key, which otherwise goes on to the page. */
const atSign = (command: Command | undefined): Command | undefined => {
  const takes = ONE_CHARACTER.get(command);
  return command === undefined || takes === undefined ? undefined : (view) => takes(view) && command(view);
};

/** The keys that go one character at a sign in a drawing that takes typing, as the editor does them. The page's own caret stops on each side of a sign in the same place of the text, so it does not get past one. */
export const keysAtSigns: KeyBinding[] = standardKeymap.filter(({ run }) => ONE_CHARACTER.has(run)).map(({ key, mac, run, shift }) => ({ key, mac, run: atSign(run), shift: atSign(shift) }));
