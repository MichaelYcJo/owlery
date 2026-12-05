// The drawing of one file's diff and of one file's text, and the one module
// of the window that imports CodeMirror 6 (`@codemirror/*`), so a choice of
// another component replaces this module alone. A file's diff is git's hunks
// drawn as one read-only document: each hunk's head, a row that holds git's
// `@@` line, then the hunk's lines, with the old and the new line numbers in
// two gutters and the added and removed lines marked. A file's text is drawn
// whole with its line numbers, its marked lines set apart. CodeMirror draws
// only the lines near the screen, so a drawing holds no element for most of a
// long file. In the page, a hunk's head carries `data-hunk`, its four numbers
// joined by commas, and a drawn line carries `data-old` and `data-new` where
// it has that side's number, the places where later controls of a hunk and a
// line stand. A drawing given a hunk's control draws it at the end of each
// hunk's head, as the stage controls give it (./stage-controls).
import { EditorState, RangeSetBuilder } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView, gutter, GutterMarker, lineNumbers, WidgetType } from "@codemirror/view";
import type { DiffHunk } from "../shared/protocol-diff";

/** A drawing the page lets go of when its place leaves the screen. */
export interface Drawing {
  /** Scrolls the drawing's line `line`, from 1, into the middle of the screen. */
  scrollToLine(line: number): void;
  destroy(): void;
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

/** A control drawn at the end of a hunk's head, made by the page when its row is drawn. Two are one where they stand for the same hunk, so a row drawn again as the screen scrolls keeps its button and the focus on it. */
class HunkControl extends WidgetType {
  constructor(
    private readonly key: string,
    private readonly make: () => HTMLElement,
  ) {
    super();
  }
  override eq(other: WidgetType): boolean {
    return other instanceof HunkControl && other.key === this.key;
  }
  override toDOM(): HTMLElement {
    return this.make();
  }
  // The control's own presses and keys are its own, and the drawing does not take them.
  override ignoreEvent(): boolean {
    return true;
  }
}

/** The marks of each row: its class, the attributes the page reads it by, and a hunk's control at the end of its head where `control` makes one for the hunk at that place in the file's hunks. */
function rowMarks(rows: readonly Row[], state: EditorState, control?: (at: number) => HTMLElement): DecorationSet {
  const marks = new RangeSetBuilder<Decoration>();
  rows.forEach((row, at) => {
    const line = state.doc.line(at + 1);
    if (row.kind === "hunk") {
      marks.add(line.from, line.from, Decoration.line({ class: "diff-hunk", attributes: { "data-hunk": row.hunk } }));
      if (control !== undefined) marks.add(line.to, line.to, Decoration.widget({ widget: new HunkControl(`${String(row.at)} ${row.hunk}`, () => control(row.at)), side: 1 }));
      return;
    }
    const attributes: Record<string, string> = {};
    if (row.old !== null) attributes["data-old"] = String(row.old);
    if (row.new !== null) attributes["data-new"] = String(row.new);
    if (row.noNewline) attributes["data-no-newline"] = "";
    marks.add(line.from, line.from, Decoration.line({ class: `diff-${row.kind}`, attributes }));
  });
  return marks.finish();
}

/** What every drawing shares: its lines are split at "\n" alone, as git and the daemon split them, so a carriage return a line holds stays in its text and the document holds one line for each row; and it is read-only, and the person can select its text but not change it. Its colours are the page's, in ./index.html. */
const READ_ONLY = [EditorState.lineSeparator.of("\n"), EditorState.readOnly.of(true), EditorView.editable.of(false)];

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

/** Draws a file's hunks in `parent`, as one read-only document with the old and the new numbers of each line in two gutters, and where `control` is given, the control it makes for each hunk at the end of the hunk's head. */
export function drawHunks(parent: HTMLElement, hunks: readonly DiffHunk[], control?: (hunk: DiffHunk) => HTMLElement): Drawing {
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
  const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [...READ_ONLY, numberOn("old"), numberOn("new"), EditorView.decorations.of(rowMarks(rows, state, control === undefined ? undefined : (at) => control(hunks[at]!)))] }) });
  return drawingOf(view);
}

/** Draws a file's text in `parent`, whole and read-only, with its line numbers, and the lines from `marked.first` to `marked.last` marked where they are given. */
export function drawText(parent: HTMLElement, text: string, marked: { first: number; last: number } | null): Drawing {
  // The newline that ends a file's last line starts no line of its own.
  const state = EditorState.create({ doc: text.endsWith("\n") ? text.slice(0, -1) : text, extensions: READ_ONLY });
  const marks = new RangeSetBuilder<Decoration>();
  if (marked !== null) {
    for (let number = marked.first; number <= Math.min(marked.last, state.doc.lines); number += 1) {
      const line = state.doc.line(number);
      marks.add(line.from, line.from, Decoration.line({ class: "diff-marked" }));
    }
  }
  const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [...READ_ONLY, lineNumbers(), EditorView.decorations.of(marks.finish())] }) });
  return drawingOf(view);
}
