// The drawing of one file's diff and of one file's text. This module and
// ./unseen-signs, which draws a sign in every drawing in the place of what a
// person cannot see, are the two of the window that import CodeMirror 6
// (`@codemirror/*`), so a choice of another component replaces them alone. A
// file's diff is git's hunks drawn as one read-only document: each hunk's head,
// a row that holds git's `@@` line, then the hunk's lines, with the old and the
// new line numbers in two gutters and the added and removed lines marked. A
// file's text is drawn whole with its line numbers, its marked lines set apart,
// read-only, or in a drawing that takes typing, undo and redo where the Files
// tab edits the file and that turns read-only and back in place, neither taking
// the keyboard from it, and keeps its text and its history while its place is
// away. Either drawing of a text marks one more line after it was drawn, as the
// line of a key the loaders refuse (./workflow-edit), and that mark moves with
// its line, and a drawing that takes typing writes over a span of its text as
// one step of its history, as a choice of that head's menus asks. CodeMirror
// draws only the lines near the screen, so a drawing holds no element for most
// of a long file. In the page, a hunk's head carries `data-hunk`, its four
// numbers joined by commas, and a drawn line carries `data-old` and `data-new`
// where it has that side's number, the places where later controls of a hunk
// and a line stand. A drawing given a hunk's control draws it at the end of
// each hunk's head, as the stage controls give it (./stage-controls). A drawing
// given a line's hook draws a third gutter of a control for each line, which
// Tab reaches once and the arrows move within, and puts elements under its
// lines and sets a span of them apart, where the line comments
// (./line-comments) ask.
import { history, historyKeymap, isolateHistory } from "@codemirror/commands";
import { type ChangeDesc, Compartment, EditorState, type Range, RangeSetBuilder, StateEffect, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView, gutter, GutterMarker, keymap, lineNumbers, runScopeHandlers, WidgetType } from "@codemirror/view";
import type { DiffHunk } from "../shared/protocol-diff";
import { keyboardKeeper, type KeyboardKeeper, type Owed, type Spot, stillOwed } from "./drawn-keyboard";
import { editsAtSigns, unseenSigns } from "./unseen-signs";
import type { MarkedLines } from "./view/diff";
import { fileTextOf, fileTextParts } from "./view/file-edit";
import { type DiffRow, foundRow, nearestRow } from "./view/found-row";

/** A drawing the page lets go of when its place leaves the screen. */
export interface Drawing {
  /** Scrolls the drawing's line `line`, from 1, into the middle of the screen. */
  scrollToLine(line: number): void;
  destroy(): void;
}

/** A drawn line of a file's diff: its place among the drawing's rows, from 0, its number on each side, null on the side it does not stand on, and its text. */
export interface DrawnLine {
  at: number;
  old: number | null;
  new: number | null;
  text: string;
}

/** What the controls of a drawing's lines are given: the words of a line's control, and the act of its press, `extend` where the Shift key was held, and `byArrow` where Shift and an arrow pressed it from the gutter, which keeps the keyboard there. */
export interface LineHook {
  says(line: DrawnLine): string;
  press(line: DrawnLine, extend: boolean, byArrow: boolean): void;
}

/** A row of one drawing, which a later drawing of the same file finds among its own. */
export interface RowOfDrawing {
  rows: readonly DiffRow[];
  at: number;
}

/** The row of a drawing whose control holds the keyboard or is owed it (./drawn-keyboard), for the file's next drawing: a line's, or, where `hunk` is not null, the hunk's at that place among the hunks. */
export interface KeyboardOfDrawing extends RowOfDrawing {
  hunk: number | null;
  owed: Owed;
}

/** A drawing of a file's hunks with the places of the controls of its lines. */
export interface HunksDrawing extends Drawing {
  /** The drawn line a node of the page stands in, or the drawn line with the numbers `where` names, or null for a hunk's head, for a node outside the drawing's lines and for numbers no drawn line has. */
  lineAt(where: Node | { old: number | null; new: number | null }): DrawnLine | null;
  /** Puts each element under the drawn line whose numbers it names, and an element whose numbers no drawn line has under the drawing's last line, and sets apart the lines whose places run from `span.from` to `span.to`, in place of what the last call put there. */
  place(under: readonly { line: { old: number | null; new: number | null }; element: HTMLElement }[], span: { from: number; to: number } | null): void;
  /** Gives the drawing the height of its lines at once, which the editor otherwise guesses until it measures them at its next frame. */
  measure(): void;
  /** The row that stands at the height `y` of the page, with the height of its own top, or null where the drawing begins under `y`. */
  rowAt(y: number): (RowOfDrawing & { top: number }) | null;
  /** The height in the page of the top of the row that stands where a row of an earlier drawing did, the same line where this drawing holds it (./view/found-row), measured as the page is scrolled now. */
  topOf(row: RowOfDrawing): number;
  /** The control of the drawing that holds the keyboard or is owed it, or null. */
  keyboard(): KeyboardOfDrawing | null;
  /** Gives the keyboard an earlier drawing held to the control of the same line, or of the hunk now at the hunk's place, the last hunk's where there are fewer, at once or when the editor draws it. Answers whether this drawing has such a control. */
  takeKeyboard(kept: KeyboardOfDrawing): boolean;
}

/** One row of a diff's document: a hunk's head, or one of its lines with its numbers on each side. */
type Row = { kind: "hunk"; text: string; hunk: string; at: number } | { kind: "context" | "added" | "removed"; text: string; old: number | null; new: number | null; noNewline: boolean };

/** The rows of a file's hunks, in their order. */
function rowsOf(hunks: readonly DiffHunk[]): Row[] {
  return hunks.flatMap((hunk, at): Row[] => [
    { kind: "hunk", text: hunk.header, hunk: [hunk.oldStart, hunk.oldLines, hunk.newStart, hunk.newLines].join(","), at },
    ...hunk.lines.map((line): Row => ({ kind: line.kind, text: line.text, old: line.old, new: line.new, noNewline: line.noNewline === true })),
  ]);
}

/** A line number in a gutter. */
class NumberMarker extends GutterMarker {
  constructor(private readonly number: string) {
    super();
  }
  override eq(other: GutterMarker): boolean {
    return other instanceof NumberMarker && other.number === this.number;
  }
  override toDOM(): Node {
    return document.createTextNode(this.number);
  }
}

/** A control drawn at the end of a hunk's head, made by the page when its row is drawn. The drawing takes none of its presses or keys, as it takes none of a widget's by default. */
class HunkControl extends WidgetType {
  constructor(private readonly make: () => HTMLElement) {
    super();
  }
  override toDOM(): HTMLElement {
    return this.make();
  }
}

/** Whether a row is one of the lines `marked` names on its side, none where `marked` is null. */
function inMarked(row: Row, marked: MarkedLines | null): boolean {
  if (marked === null || row.kind === "hunk") return false;
  const number = row[marked.side];
  return number !== null && number >= marked.first && number <= marked.last;
}

/** The place, from 0 among the rows a drawing of `hunks` draws, of the first drawn line of the lines `marked` names on its side, or null where the hunks draw none of them. */
export function markedRow(hunks: readonly DiffHunk[], marked: MarkedLines): number | null {
  const at = rowsOf(hunks).findIndex((row) => inMarked(row, marked));
  return at === -1 ? null : at;
}

/** The marks of each row: its class, with `diff-marked` for a line `marked` names, the attributes the page reads it by, and a hunk's control at the end of its head where `control` makes one for the hunk at that place in the file's hunks. */
function rowMarks(rows: readonly Row[], state: EditorState, control?: (at: number) => HTMLElement, marked: MarkedLines | null = null): DecorationSet {
  const marks = new RangeSetBuilder<Decoration>();
  rows.forEach((row, at) => {
    const line = state.doc.line(at + 1);
    if (row.kind === "hunk") {
      marks.add(line.from, line.from, Decoration.line({ class: "diff-hunk", attributes: { "data-hunk": row.hunk } }));
      if (control !== undefined) marks.add(line.to, line.to, Decoration.widget({ widget: new HunkControl(() => control(row.at)), side: 1 }));
      return;
    }
    const attributes: Record<string, string> = {};
    if (row.old !== null) attributes["data-old"] = String(row.old);
    if (row.new !== null) attributes["data-new"] = String(row.new);
    if (row.noNewline) attributes["data-no-newline"] = "";
    marks.add(line.from, line.from, Decoration.line({ class: inMarked(row, marked) ? `diff-${row.kind} diff-marked` : `diff-${row.kind}`, attributes }));
  });
  return marks.finish();
}

/**
 * The keyboard of a drawing's comment gutter, which Tab reaches once: the
 * place of the line whose control holds the gutter's one stop, the control
 * that takes the keyboard taking the stop, and the move of the keyboard to the
 * control of the next or the previous drawn line, which gives that line, or
 * null where no drawn line stands that way; and what keeps the keyboard for a
 * control's line (./drawn-keyboard).
 */
interface GutterKeys {
  stop(): number;
  took(at: number): void;
  move(from: number, step: 1 | -1): DrawnLine | null;
  keep: KeyboardKeeper["keep"];
}

/** A line's control in the comment gutter: a button that says its line and acts on its press. Only the control of the gutter's stop is a stop of Tab; ArrowDown and ArrowUp move the keyboard to the next and the previous line's control, and with Shift held press it as a press with Shift does. */
class CommentMarker extends GutterMarker {
  constructor(
    private readonly line: DrawnLine,
    private readonly hook: LineHook | null,
    private readonly keys: GutterKeys | null,
  ) {
    super();
  }
  override eq(other: GutterMarker): boolean {
    return other instanceof CommentMarker && other.line.at === this.line.at && other.hook === this.hook && other.keys === this.keys;
  }
  override toDOM(): Node {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "line-comment-add";
    button.textContent = "+";
    const { hook, keys, line } = this;
    if (hook === null || keys === null) return button;
    button.dataset.at = String(line.at);
    if (line.old !== null) button.dataset.old = String(line.old);
    if (line.new !== null) button.dataset.new = String(line.new);
    button.setAttribute("aria-label", hook.says(line));
    button.title = hook.says(line);
    button.tabIndex = keys.stop() === line.at ? 0 : -1;
    button.addEventListener("click", (event) => hook.press(line, event.shiftKey, false));
    keys.keep(button, { kind: "line", at: line.at }, () => keys.took(line.at));
    button.addEventListener("keydown", (event) => {
      if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      const next = keys.move(line.at, event.key === "ArrowDown" ? 1 : -1);
      if (next !== null && event.shiftKey) hook.press(next, true, true);
    });
    return button;
  }
}

/**
 * An element the line comments put under a line, which takes its own events.
 * It stands in a block of its own, `comment-place`, which the page spaces with
 * padding: the editor counts a block's height without its margins, so a margin
 * of the element would move every line of the gutter after it off its line.
 */
class ElementWidget extends WidgetType {
  constructor(private readonly element: HTMLElement) {
    super();
  }
  override eq(other: WidgetType): boolean {
    return other instanceof ElementWidget && other.element === this.element;
  }
  override toDOM(): HTMLElement {
    const place = document.createElement("div");
    place.className = "comment-place";
    place.append(this.element);
    return place;
  }
  override ignoreEvent(): boolean {
    return true;
  }
}

/** The marks the line comments put in a drawing: the elements under its lines and the span set apart. */
const setPlaced = StateEffect.define<DecorationSet>();
const placed = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    for (const effect of transaction.effects) if (effect.is(setPlaced)) return effect.value;
    return value;
  },
  provide: (field) => EditorView.decorations.from(field),
});

/** What every drawing but the editable one (`drawEditable`) shares: its lines are split at "\n" alone, as git and the daemon split them, so a carriage return a line holds stays in its text and the document holds one line for each row; it is read-only, and the person can select its text but not change it; and its lines hold the signs of what a person cannot see. Its colours are the page's, in ./index.html. */
const READ_ONLY = [unseenSigns, EditorState.lineSeparator.of("\n"), EditorState.readOnly.of(true), EditorView.editable.of(false)];

/** A drawing of the view, which scrolls its lines through the page's scroll. */
function drawingOf(view: EditorView): Drawing {
  return {
    scrollToLine(line) {
      const at = view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines)).from;
      view.dispatch({ effects: EditorView.scrollIntoView(at, { y: "center" }) });
    },
    destroy() {
      view.destroy();
    },
  };
}

/** Draws a file's hunks in `parent`, as one read-only document with the old and the new numbers of each line in two gutters; where `control` is given, the control it makes for each hunk at the end of the hunk's head; where `hook` is given, a control for each line in a third gutter; and where `marked` is given, the lines it names on its side marked. */
export function drawHunks(parent: HTMLElement, hunks: readonly DiffHunk[], { hook = null, control, marked = null }: { hook?: LineHook | null; control?: (hunk: DiffHunk) => HTMLElement; marked?: MarkedLines | null } = {}): HunksDrawing {
  const rows = rowsOf(hunks);
  const state = EditorState.create({ doc: rows.map((row) => row.text).join("\n"), extensions: READ_ONLY });
  const numberOn = (side: "old" | "new") =>
    gutter({
      class: `diff-${side}`,
      lineMarker(view, block) {
        const row = rows[view.state.doc.lineAt(block.from).number - 1];
        return row === undefined || row.kind === "hunk" || row[side] === null ? null : new NumberMarker(String(row[side]));
      },
      initialSpacer: () => new NumberMarker(String(Math.max(0, ...rows.map((row) => (row.kind === "hunk" ? 0 : (row[side] ?? 0)))))),
    });
  const drawnAt = (at: number): DrawnLine | null => {
    const row = rows[at];
    return row === undefined || row.kind === "hunk" ? null : { at, old: row.old, new: row.new, text: row.text };
  };
  // The gutter is one stop of Tab, as a toolbar is: its stop starts on the first drawn line's control and follows the control that last took the keyboard, so Tab passes a file's lines in one press on its way to the hunks' controls.
  let stop = rows.findIndex((row) => row.kind !== "hunk");
  const controlAt = (at: number): HTMLElement | null => view.dom.querySelector(`.cm-gutter.diff-comment .line-comment-add[data-at="${String(at)}"]`);
  const stopAt = (at: number): void => {
    stop = at;
    for (const each of view.dom.querySelectorAll<HTMLElement>(".cm-gutter.diff-comment .line-comment-add[data-at]")) each.tabIndex = each.dataset.at === String(at) ? 0 : -1;
  };
  // The control the editor last drew for each hunk, which it makes again each time the hunk's head comes among the lines it draws.
  const hunkControls = new Map<number, HTMLElement>();
  const hunkControl = (at: number): HTMLElement => {
    const made = control!(hunks[at]!);
    hunkControls.set(at, made);
    keeper.keep(made, { kind: "hunk", at });
    return made;
  };
  const drawnControl = ({ kind, at }: Spot): HTMLElement | null => (kind === "line" ? controlAt(at) : (hunkControls.get(at) ?? null));
  // The editor takes a control out of the page as it draws its lines again: a gutter's by its element's place among the lines it draws, or by the whole gutters while it syncs a viewport that moved far (`@codemirror/view` 6.44.2, `GutterElement.setMarkers` and `gutterView.syncGutters`), and a hunk's with its row.
  const keeper = keyboardKeeper(drawnControl);
  const keys: GutterKeys = {
    stop: () => stop,
    took: stopAt,
    move(from, step) {
      let at = from + step;
      while (rows[at]?.kind === "hunk") at += step;
      const line = drawnAt(at);
      if (line === null) return null;
      // The editor draws the lines near the screen and a margin past its edges, and the control that holds the keyboard stands on the screen, so the next drawn line's control is drawn.
      controlAt(at)?.focus();
      return line;
    },
    keep: (each, spot, took) => keeper.keep(each, spot, took),
  };
  const giveBack = EditorView.updateListener.of(() => keeper.updated());
  const comments = hook === null ? [] : [gutter({ class: "diff-comment", lineMarker: (view, block) => {
    const line = drawnAt(view.state.doc.lineAt(block.from).number - 1);
    return line === null ? null : new CommentMarker(line, hook, keys);
  }, initialSpacer: () => new CommentMarker({ at: -1, old: null, new: null, text: "" }, null, null) })];
  const rowsMarked = rowMarks(rows, state, control === undefined ? undefined : hunkControl, marked);
  const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [...READ_ONLY, numberOn("old"), numberOn("new"), ...comments, giveBack, EditorView.decorations.of(rowsMarked), placed] }) });
  const measure = (): void => {
    // A read of a place on the screen runs the measure that waits (`@codemirror/view` 6.44.2, `EditorView.readMeasured`), and one is asked for, since the editor asks for none in the turn that scrolled the page.
    view.requestMeasure();
    view.coordsAtPos(0);
  };
  if (hook !== null) {
    // The editor hides its gutters from a screen reader, and the line controls stand in one, so a drawing with controls shows the gutters and hides the numbers' two alone, which a control's words already say. The editor sets its gutters' `aria-hidden` once, as it builds them (`@codemirror/view` 6.44.2), and builds them once for a drawing whose gutters do not change.
    view.dom.querySelector(".cm-gutters")?.removeAttribute("aria-hidden");
    for (const numbers of view.dom.querySelectorAll(".cm-gutter.diff-old, .cm-gutter.diff-new")) numbers.setAttribute("aria-hidden", "true");
  }
  return {
    ...drawingOf(view),
    lineAt(where) {
      if (!(where instanceof Node)) return drawnAt(rows.findIndex((row) => row.kind !== "hunk" && row.old === where.old && row.new === where.new));
      if (!view.contentDOM.contains(where)) return null;
      return drawnAt(view.state.doc.lineAt(view.posAtDOM(where)).number - 1);
    },
    rowAt(y) {
      if (y < view.documentTop) return null;
      const line = view.lineBlockAtHeight(y - view.documentTop);
      return { rows, at: view.state.doc.lineAt(line.from).number - 1, top: view.documentTop + line.top };
    },
    topOf(row) {
      measure();
      return view.documentTop + view.lineBlockAt(view.state.doc.line(nearestRow(row.rows, row.at, rows) + 1).from).top;
    },
    keyboard() {
      const owed = keeper.owed();
      if (owed === null) return null;
      const { kind, at } = owed.spot;
      return kind === "line" ? { rows, at, hunk: null, owed } : { rows, at: rows.findIndex((row) => row.kind === "hunk" && row.at === at), hunk: at, owed };
    },
    takeKeyboard(kept) {
      const at = kept.hunk === null ? foundRow(kept.rows, kept.at, rows) : hunks.length === 0 || control === undefined ? null : Math.min(kept.hunk, hunks.length - 1);
      if (at === null) return false;
      if (!stillOwed(kept.owed)) return true;
      keeper.give({ kind: kept.hunk === null ? "line" : "hunk", at });
      return true;
    },
    place(under, span) {
      const marks: Range<Decoration>[] = [];
      const unplaced = new Set(under);
      rows.forEach((row, at) => {
        const line = view.state.doc.line(at + 1);
        if (span !== null && at >= span.from && at <= span.to && row.kind !== "hunk") marks.push(Decoration.line({ class: "comment-span" }).range(line.from));
        for (const each of under) {
          if (row.kind !== "hunk" && row.old === each.line.old && row.new === each.line.new) {
            unplaced.delete(each);
            marks.push(Decoration.widget({ widget: new ElementWidget(each.element), block: true, side: 1 }).range(line.to));
          }
        }
      });
      // An element is never lost from the page: one whose line the drawing no longer holds stands under its last line.
      for (const { element } of unplaced) marks.push(Decoration.widget({ widget: new ElementWidget(element), block: true, side: 1 }).range(view.state.doc.length));
      view.dispatch({ effects: setPlaced.of(Decoration.set(marks, true)) });
    },
    measure,
  };
}

/** A drawing of a file's text, which reads and sets the line at the top of what is in sight where its editor scrolls its own lines, as an editor given a height does. */
export interface TextDrawing extends Drawing {
  /** The number, from 1, of the line at the top of what the editor's scroller shows. */
  lineInSight(): number;
  /** Scrolls line `line`, from 1, to the top of what the editor's scroller shows. */
  scrollLineToTop(line: number): void;
  /** Marks line `line`, from 1, in place of the line the last call marked, or no line where it is null, beside the lines the drawing was drawn with marked. The mark moves with its line as the text changes, and goes where the line's text goes. While a composition is open in the drawing the mark waits for its end, and is let go where the text changed until then. */
  markLine(line: number | null): void;
  /** The number, from 1, of the line the cursor is on where the keyboard is in the text, and null where it is not. */
  cursorLine(): number | null;
  /** Gives the text the keyboard, with the cursor at the start of line `line`, from 1, or of the last line of a shorter text, and scrolls nothing. It does nothing in a drawing `drawText` made, whose text holds no keyboard. */
  focusLine(line: number): void;
  /** The file's whole text now, as a save would send it. */
  text(): string;
  /** Whether the drawing takes typing now. */
  takesTyping(): boolean;
  /** Writes `insert`, which holds no line break, over the span `at` finds in the text the drawing holds, its lines joined by `\n`, as one step the history undoes alone. The caret and the selection stay where they stand in the text, and what is in sight stays. Nothing is written where `at` finds none and where the drawing takes no typing. A composition open in the drawing ends first, its syllable in the text, as `EditableDrawing#afterComposition` ends one. */
  rewrite(at: (text: string) => { from: number; to: number } | null, insert: string): void;
  /** Runs what the drawing's keyboard does at a key pressed outside its text, as ⌘Z, and answers whether it does anything there. */
  key(event: KeyboardEvent): boolean;
}

/** Where the text of the line `markLine` marks starts and ends, or null where it marks none. */
type LineMarked = { from: number; to: number } | null;
const setMarkedLine = StateEffect.define<LineMarked>();

/** The place of the marked line after a change: a line break typed at its start moves it down with its text, and one whose whole text a change took is marked no longer. */
function markedAfter(marked: LineMarked, changes: ChangeDesc): LineMarked {
  if (marked === null) return null;
  const from = changes.mapPos(marked.from, 1);
  const to = changes.mapPos(marked.to, -1);
  return from >= to ? null : { from, to };
}

/** The line `markLine` marks in a drawing of a text, in the form of its other marked lines. */
const markedLine = StateField.define<LineMarked>({
  create: () => null,
  update(value, transaction) {
    for (const effect of transaction.effects) if (effect.is(setMarkedLine)) return effect.value;
    return transaction.docChanged ? markedAfter(value, transaction.changes) : value;
  },
  provide: (field) =>
    EditorView.decorations.compute([field, "doc"], (state) => {
      const marked = state.field(field);
      return marked === null ? Decoration.none : Decoration.set([Decoration.line({ class: "diff-marked" }).range(state.doc.lineAt(marked.from).from)]);
    }),
});

/** The marks of the lines from `marked.first` to `marked.last` of a document, none where `marked` is null. */
function linesMarked(state: EditorState, marked: { first: number; last: number } | null): DecorationSet {
  const marks = new RangeSetBuilder<Decoration>();
  if (marked !== null) {
    for (let number = marked.first; number <= Math.min(marked.last, state.doc.lines); number += 1) {
      const line = state.doc.line(number);
      marks.add(line.from, line.from, Decoration.line({ class: "diff-marked" }));
    }
  }
  return marks.finish();
}

/** Draws a file's text in `parent`, whole and read-only, with its line numbers, and the lines from `marked.first` to `marked.last` marked where they are given. */
export function drawText(parent: HTMLElement, text: string, marked: { first: number; last: number } | null): TextDrawing {
  // The newline that ends a file's last line starts no line of its own.
  const state = EditorState.create({ doc: text.endsWith("\n") ? text.slice(0, -1) : text, extensions: READ_ONLY });
  const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [...READ_ONLY, lineNumbers(), EditorView.decorations.of(linesMarked(state, marked)), markedLine] }) });
  return { ...textDrawingOf(view), text: () => text, takesTyping: () => false, rewrite: () => undefined, key: () => false };
}

/** The text drawing of a view whose editor scrolls its own lines. */
function textDrawingOf(view: EditorView): Omit<TextDrawing, "text" | "takesTyping" | "rewrite" | "key"> {
  const lineAt = (line: number) => view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines));
  return {
    ...drawingOf(view),
    lineInSight() {
      // The height into the document at the scroller's top edge, where the editor's own scroller shows its lines. A line the edge cuts with less than half of it in sight gives way to the line after it.
      const height = Math.max(0, view.scrollDOM.getBoundingClientRect().top - view.documentTop);
      const block = view.lineBlockAtHeight(height);
      const shown = block.bottom - height < block.height / 2 && block.to < view.state.doc.length ? view.lineBlockAt(block.to + 1) : block;
      return view.state.doc.lineAt(shown.from).number;
    },
    // The page's own keyboard and not the editor's `hasFocus`, which is false while another app is in front, as while a person commits there.
    cursorLine: () => (document.activeElement === view.contentDOM ? view.state.doc.lineAt(view.state.selection.main.head).number : null),
    focusLine(line) {
      if (view.contentDOM.tabIndex < 0) return;
      view.dispatch({ selection: { anchor: lineAt(line).from } });
      view.focus();
    },
    scrollLineToTop(line) {
      // No margin, so the line's top stands at the scroller's top and is the line `lineInSight` reads there.
      view.dispatch({ effects: EditorView.scrollIntoView(lineAt(line).from, { y: "start", yMargin: 0 }) });
    },
    markLine(line) {
      const put = (): void => {
        const at = line === null ? null : lineAt(line);
        view.dispatch({ effects: setMarkedLine.of(at === null ? null : { from: at.from, to: at.to }) });
      };
      if (!view.compositionStarted) return put();
      const doc = view.state.doc;
      // The editor takes the composition's last change in a microtask after its end, as `afterComposition` below states, so the text is compared in a task after it.
      view.contentDOM.addEventListener("compositionend", () => void setTimeout(() => {
        if (view.dom.isConnected && view.state.doc.eq(doc)) put();
      }), { once: true });
    },
  };
}

/** What an editable drawing is given: what it calls where its text changed and at ⌘S. */
export interface TextEdit {
  changed(): void;
  saveKey(): void;
}

/** A drawing of a file's text that can take typing, read-only until its first `editable(true)`. */
export interface EditableDrawing extends TextDrawing {
  /** Takes typing where `on`, and draws the text read-only otherwise, in place, at the lines in sight. Neither takes the keyboard from the text, nor moves its cursor. A composition open as the text turns read-only ends there, its syllable in the text. */
  editable(on: boolean): void;
  /** Whether the text differs from the text it was drawn with, or last settled at; always, until a text is settled, where it was drawn from no text the edit started from. */
  edited(): boolean;
  /** Replaces the whole text with a file's whole text, as one change the history undoes, keeping the text `edited` compares against. */
  retype(text: string): void;
  /** The file's whole text now, and what makes that text the one `edited` compares against. */
  taken(): { text: string; settle(): void };
  /** Gives the drawing the keyboard. */
  focus(): void;
  /** Draws the text again in `parent` as it stood when the drawing was let go (`destroy`), with its history of undo, its selection and its marks. */
  drawAgain(parent: HTMLElement): void;
  /** Calls `then` once no composition is open in the drawing: at once where none is, and otherwise once the composition that the keyboard's leaving the drawing's text ends has ended and left its text in the document, the keyboard then back in the drawing where nothing else took it. */
  afterComposition(then: () => void): void;
}

/**
 * Draws a file's whole text in `parent`, which can take typing, with its line
 * numbers and the lines from `marked.first` to `marked.last` marked where
 * they are given; `text`'s line breaks are all of one kind. The drawing holds
 * the lines between the byte order mark and the last line's ending
 * (./view/file-edit, `fileTextParts`), splits text pasted or typed at any line
 * break, and gives the file's whole text back with the file's own line break
 * on each line. It undoes and redoes, and gives ⌘S to `edit.saveKey`;
 * every other key is the page's own, as in a field, so Tab leaves it, but for
 * an edit and a move of the caret that meet a sign of what a person cannot see
 * (./unseen-signs, `editsAtSigns`). Let go
 * (`destroy`), it keeps its text and its history, and draws them again where
 * `drawAgain` puts it. Where `startedFrom` is false, `text` is no text the
 * edit started from, as a kept edit's whose file changed on disk is not, so
 * the drawing reads as edited until a text is settled.
 */
export function drawEditable(parent: HTMLElement, text: string, marked: { first: number; last: number } | null, edit: TextEdit, startedFrom = true): EditableDrawing {
  const cut = fileTextParts(text);
  const start = EditorState.create({ doc: cut.body });
  // The marks follow their lines through each change: each marked line is held by where it starts, which a change maps past what it inserts there, so a line break typed at a marked line's start moves the mark down with the line.
  const lineMark = Decoration.line({ class: "diff-marked" });
  const marksAt = (state: EditorState, starts: readonly number[]): DecorationSet => Decoration.set([...new Set(starts.map((at) => state.doc.lineAt(at).from))].map((from) => lineMark.range(from)), true);
  const marks = StateField.define<{ starts: readonly number[]; set: DecorationSet }>({
    create(state) {
      const starts: number[] = [];
      linesMarked(state, marked).between(0, state.doc.length, (from) => void starts.push(from));
      return { starts, set: marksAt(state, starts) };
    },
    update(value, transaction) {
      if (!transaction.docChanged) return value;
      const starts = value.starts.map((at) => transaction.changes.mapPos(at, 1));
      return { starts, set: marksAt(transaction.state, starts) };
    },
    provide: (field) => EditorView.decorations.from(field, (value) => value.set),
  });
  const editability = new Compartment();
  // An element that is not editable and has no `tabindex` cannot hold the keyboard, and Chromium takes the keyboard from one that turns so at the page's next frame. With it, the text holds the keyboard while it takes no typing.
  const takes = (on: boolean) => [EditorState.readOnly.of(!on), EditorView.editable.of(on), EditorView.contentAttributes.of({ tabindex: "0" })];
  // It takes no typing until `editable` says it does.
  let editable = false;
  let base: typeof start.doc | null = startedFrom ? start.doc : null;
  // The view the text stands in now; one let go keeps the state it last held, which a view drawn again takes.
  let view = new EditorView({
    parent,
    state: EditorState.create({
      doc: start.doc,
      extensions: [
        editability.of(takes(editable)),
        lineNumbers(),
        marks,
        markedLine,
        unseenSigns,
        history(),
        keymap.of([{ key: "Mod-s", preventDefault: true, run: () => (edit.saveKey(), true) }, ...historyKeymap]),
        editsAtSigns,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) edit.changed();
        }),
      ],
    }),
  });
  const whole = (doc: typeof start.doc): string => fileTextOf(cut, doc.toJSON());
  const afterComposition = (then: () => void): void => {
    if (!view.compositionStarted) {
      then();
      return;
    }
    const content = view.contentDOM;
    content.addEventListener(
      "compositionend",
      () => {
        // The editor takes the composition's last change from the page in a microtask that its own handler of the event queues, which runs once the code that ended the composition has returned, so the text is read in a task after it.
        setTimeout(() => {
          if (document.activeElement === null || document.activeElement === document.body) view.focus();
          then();
        });
      },
      { once: true },
    );
    // The keyboard leaving the text ends the composition open there, the syllable left in the document (#1082's replay, `docs/architecture.md` *The editor component*).
    content.blur();
  };
  const writeOver = ({ from, to }: { from: number; to: number }, insert: string): void => {
    // A place inside the span keeps its distance from the span's start, as far as before the last character written, the quote that ends a string.
    const kept = (place: number): number => (place >= to ? place + from + insert.length - to : Math.min(place, from + insert.length - 1));
    const { anchor, head } = view.state.selection.main;
    view.dispatch({ changes: { from, to, insert }, selection: { anchor: kept(anchor), head: kept(head) }, annotations: isolateHistory.of("full") });
  };
  return {
    scrollToLine: (line) => drawingOf(view).scrollToLine(line),
    destroy: () => view.destroy(),
    lineInSight: () => textDrawingOf(view).lineInSight(),
    scrollLineToTop: (line) => textDrawingOf(view).scrollLineToTop(line),
    cursorLine: () => textDrawingOf(view).cursorLine(),
    focusLine: (line) => textDrawingOf(view).focusLine(line),
    markLine: (line) => textDrawingOf(view).markLine(line),
    drawAgain(into) {
      view = new EditorView({ parent: into, state: view.state });
    },
    afterComposition,
    takesTyping: () => editable,
    rewrite(at, insert) {
      afterComposition(() => {
        const span = editable ? at(view.state.doc.toString()) : null;
        if (span !== null) writeOver(span, insert);
      });
    },
    key: (event) => runScopeHandlers(view, event, "editor"),
    editable(on) {
      if (on === editable) return;
      editable = on;
      const composing = view.compositionStarted;
      view.dispatch({ effects: editability.reconfigure(takes(on)) });
      if (on || !composing || document.activeElement !== view.contentDOM) return;
      // The text keeps the keyboard, so its turn to read-only ends no composition open in it: the keyboard leaves the text, which ends it, and comes back at once.
      view.contentDOM.blur();
      view.focus();
    },
    edited: () => base === null || !view.state.doc.eq(base),
    retype(text) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: fileTextParts(text).body } });
    },
    taken() {
      const doc = view.state.doc;
      return { text: whole(doc), settle: () => void (base = doc) };
    },
    text: () => whole(view.state.doc),
    focus: () => view.focus(),
  };
}
