// The place of what a person reads, or is about to press, in a column that
// scrolls, over a change that comes on its own: of the strip of a work item's
// path, which the daemon's answer brings in late and an answer or a list
// makes longer or shorter, and of the approval line over it (./path-strip).
// The engine holds the first line in sight, so where that stands above the
// part, everything under the part moves, a button the person is about to press
// among it. The column keeps its scroll from one work item to the next, so what
// is held as each opens adds up over the openings: there only what the person
// points at or has the keyboard on is held.

/** Whether the pointer moved since a work item was last put into a column. One that lay there before points at nothing of it. */
let points = false;
window.addEventListener("pointermove", () => (points = true), true);

/** Takes the opening of another work item in a column. */
export function columnOpened(): void {
  points = false;
}

/** What stays where it is over a change of `part`: what the person points at, then the control that has the keyboard and stands in sight, and otherwise, in a scrolled column whose work item is not just opening, what follows the part. Null where neither is in the column and it opens or stands at its top, and where what follows the part begins under the column's foot. */
function stays(scroller: HTMLElement, part: HTMLElement, opening: boolean): { element: Element; pointer: boolean } | null {
  // A box that holds the part changes with it, so it tells no place. The part's own elements are made anew, and the part stands for them.
  const placed = (element: Element | null | undefined): Element | null => (element == null || element.contains(part) ? null : part.contains(element) ? part : element);
  // What stands above the part in its section can be made anew with it too, as the approval line is (./path-strip, `drawApproval`). The section stays and tells the place of all that stands there.
  const section = part.parentElement;
  const told = (element: Element): Element => (section !== null && element !== part && section.contains(element) ? section : element);
  const pointed = points ? placed([...scroller.querySelectorAll(":hover")].at(-1)) : null;
  if (pointed !== null) return { element: told(pointed), pointer: true };
  const box = scroller.getBoundingClientRect();
  const on = scroller.contains(document.activeElement) ? placed(document.activeElement) : null;
  if (on !== null && on.getBoundingClientRect().bottom > box.top && on.getBoundingClientRect().top < box.bottom) return { element: told(on), pointer: false };
  const next = section?.nextElementSibling ?? null;
  return opening || scroller.scrollTop === 0 || next === null || next.getBoundingClientRect().top >= box.bottom ? null : { element: next, pointer: false };
}

/** Makes a change of `part`, a child of one of the column's sections, and scrolls the column so what the person reads or points at stands where it stood. A column that shows all it holds cannot scroll, so there what follows the part moves. `opening` says that the opening of the work item waited for the change. It answers whether what is held is what the pointer rests on. */
export function keepColumn(scroller: HTMLElement, part: HTMLElement, opening: boolean, change: () => void): boolean {
  const held = scroller.contains(part) ? stays(scroller, part, opening) : null;
  const top = held?.element.getBoundingClientRect().top ?? 0;
  change();
  if (held === null) return false;
  scroller.scrollTop += held.element.getBoundingClientRect().top - top;
  return held.pointer;
}
