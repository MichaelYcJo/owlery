// The place of what a person reads, or is about to press, in a column that
// scrolls, over a change of one part of it that comes on its own: the strip
// of a work item's path (./path-strip), which the daemon's answer brings in
// late or makes longer. The engine holds the first line in sight, so where
// that stands above the part, everything under the part moves, a button the
// person is about to press among it.

/** What stays where it is over a change of `part`: what the pointer rests on, then the control that has the keyboard and stands in sight, and otherwise, in a column the person scrolled, what follows the part. Null where the column stands at its top and neither is in it, and where what follows the part begins under the column's foot. */
function stays(scroller: HTMLElement, part: HTMLElement): { element: Element; pointer: boolean } | null {
  // A box that holds the part changes with it, so it tells no place. The part's own elements are made anew, and the part stands for them.
  const placed = (element: Element | null | undefined): Element | null => (element == null || element.contains(part) ? null : part.contains(element) ? part : element);
  const pointed = placed([...scroller.querySelectorAll(":hover")].at(-1));
  if (pointed !== null) return { element: pointed, pointer: true };
  const box = scroller.getBoundingClientRect();
  const on = scroller.contains(document.activeElement) ? placed(document.activeElement) : null;
  if (on !== null && on.getBoundingClientRect().bottom > box.top && on.getBoundingClientRect().top < box.bottom) return { element: on, pointer: false };
  const next = part.parentElement?.nextElementSibling ?? null;
  return scroller.scrollTop === 0 || next === null || next.getBoundingClientRect().top >= box.bottom ? null : { element: next, pointer: false };
}

/** Makes a change of `part`, a child of one of the column's sections, and scrolls the column so what the person reads or points at stands where it stood. It answers whether that is what the pointer rests on. */
export function keepColumn(scroller: HTMLElement, part: HTMLElement, change: () => void): boolean {
  const held = scroller.contains(part) ? stays(scroller, part) : null;
  const top = held?.element.getBoundingClientRect().top ?? 0;
  change();
  if (held === null) return false;
  scroller.scrollTop += held.element.getBoundingClientRect().top - top;
  return held.pointer;
}
