// Where the person stands in the Changes tab's list over a draw of it: the
// file at the top of the view, which is the edge under the tab's bar, and how
// far the file's own top is from that edge, or, where that file's own lines
// are drawn again, the line there. A draw that puts a file in or
// takes one out above the view, or changes the height of one there or of the
// bar, moves what the person was reading, so such a draw runs in `keepPlace`
// (./diff-view). A tab that is not scrolled stays at the list's start, with
// whatever the draw put there.

/** The files that stand in the list, in their order. */
function filesIn(tab: HTMLElement): HTMLElement[] {
  return [...tab.querySelectorAll<HTMLElement>(".diff-file")];
}

/** How far a file's top is from the top of the view, less than nothing for a file that begins above it. */
function fromTheTop(tab: HTMLElement, file: HTMLElement): number {
  return file.getBoundingClientRect().top - topOf(tab);
}

/** The top of the view: the edge under the tab's bar, or the tab's own where no bar stands. */
function topOf(tab: HTMLElement): number {
  return tab.querySelector(".changes-bar")?.getBoundingClientRect().bottom ?? tab.getBoundingClientRect().top;
}

/** Scrolls `tab` so `file` begins at the top of the view, or as near it as the list's end lets it. */
export function standAt(tab: HTMLElement, file: HTMLElement): void {
  tab.scrollTop += fromTheTop(tab, file);
}

/** A file whose lines a draw draws again: its element, and the line that stands at the height `top` of the page before the draw, by the height of its own top and what gives that height after the draw. Null where no line stands there. */
export interface FileDrawn {
  file: HTMLElement;
  lineAt(top: number): { top: number; now(): number | null } | null;
}

/** How often at most a scroll to a line is set right: the editor guesses the heights of the lines it has not drawn, and measures those near the screen once the scroll brought them there. */
const SCROLLS = 5;

/** Scrolls `tab` until the line stands at the height it had, or as near it as the list's ends let it. */
function keepLine(tab: HTMLElement, line: { top: number; now(): number | null }): void {
  for (let time = 0; time < SCROLLS; time += 1) {
    const [from, now] = [tab.scrollTop, line.now()];
    if (now === null || Math.abs(now - line.top) < 1) return;
    tab.scrollTop += now - line.top;
    if (tab.scrollTop === from) return;
  }
}

/**
 * Runs `draw`, once, and scrolls `tab` so the person stands where they stood:
 * the file that was at the top of the view has the same distance to it, or,
 * where that file is the one `drawn` names and a line of it stood there, the
 * line has. Where
 * the draw took that file out of the list, the first file after it that still
 * stands is put at the top, or the list's last file where none is. A tab that
 * is not scrolled, or holds no file, is scrolled by nothing.
 */
export function keepPlace(tab: HTMLElement, draw: () => void, drawn: FileDrawn | null = null): void {
  const files = tab.scrollTop === 0 ? [] : filesIn(tab);
  const top = files.length === 0 ? 0 : topOf(tab);
  const first = files.findIndex((file) => file.getBoundingClientRect().bottom > top);
  const from = first === -1 ? files.length - 1 : first;
  const read = files[from];
  const distance = read === undefined ? 0 : fromTheTop(tab, read);
  const line = drawn !== null && drawn.file === read ? drawn.lineAt(top) : null;
  draw();
  if (read === undefined) return;
  if (line !== null && line.now() !== null) return keepLine(tab, line);
  const stands = files.slice(from).find((file) => tab.contains(file)) ?? filesIn(tab).at(-1);
  if (stands !== undefined) tab.scrollTop += fromTheTop(tab, stands) - (stands === read ? distance : 0);
}
