// The keyboard over a draw. A draw puts new elements in place of the ones that
// stand, and Chromium sends the keys to the page once the element that had
// them is gone, so where nothing gave the keyboard back, a person's next Enter
// or F10 did not reach the control they had chosen (#1538, #1855).
// `keepKeyboard` runs a draw and gives the keyboard back to the same control
// of the new drawing, which it finds by the address the drawer wrote on each
// control as `data-keyboard`. An address names what the control does and,
// where it acts on one of several things, which one, by what the daemon, git
// or GitHub names that by, such as a work item's or a repository's id, a tag,
// a path, an address of GitHub's, or the name of a check or of a test's case.
// It holds nothing else the window shows, such as a position in a list, an age
// or the label of a button, and two controls of a place hold the same one at a
// draw only where their presses do the same thing, as for a place a finding
// names twice. A control with none gets no keyboard back.

/** The options of a focus as Chromium takes them, `focusVisible` among them, which TypeScript's own type of them leaves out. */
type Focus = FocusOptions & { focusVisible: boolean };

/** Whether `element` stands in the page and can hold the keyboard: neither disabled nor hidden. */
function stands(element: Element): boolean {
  return element.isConnected && !element.matches(":disabled") && element.checkVisibility({ visibilityProperty: true });
}

/** Where the selection of a text field stands, or null for an element that holds none. */
function selectionOf(element: Element): Parameters<HTMLInputElement["setSelectionRange"]> | null {
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) return null;
  const { selectionStart, selectionEnd, selectionDirection } = element;
  return selectionStart === null || selectionEnd === null ? null : [selectionStart, selectionEnd, selectionDirection ?? undefined];
}

/**
 * Runs `draw`, once, and gives the keyboard back where the draw took it away.
 * Where the keyboard was on an element of `place` that carries an address, or
 * inside one that does, and that element is gone, disabled or hidden after
 * the draw, the keyboard goes to the element of `place` with the same
 * address, with the selection of a text field. Where none takes it, it goes
 * to what `gone` returns, and to nothing where `gone` is absent or returns
 * null. No give-back scrolls, and none shows a focus ring that did not stand
 * before the draw. Where the old element still holds its place, or the draw
 * itself put the keyboard on another element, nothing more happens.
 */
export function keepKeyboard(place: HTMLElement, draw: () => void, gone?: () => HTMLElement | null): void {
  const on = document.activeElement;
  const addressed = on !== null && place.contains(on) ? on.closest<HTMLElement>("[data-keyboard]") : null;
  if (on === null || addressed === null || !place.contains(addressed)) {
    draw();
    return;
  }
  const address = addressed.dataset.keyboard ?? "";
  const ringed = on.matches(":focus-visible");
  const selection = selectionOf(on);
  draw();
  if (stands(on)) return;
  const after = document.activeElement;
  // An element the draw disabled or hid can still be the active one here, and loses the keyboard at the next frame.
  if (after !== null && after !== document.body && after !== on) return;
  const give = (element: HTMLElement | null | undefined): boolean => {
    if (!element) return false;
    const options: Focus = { preventScroll: true, focusVisible: ringed };
    element.focus(options);
    return document.activeElement === element && stands(element);
  };
  const again = place.querySelector<HTMLElement>(`[data-keyboard="${CSS.escape(address)}"]`);
  if (!give(again)) {
    give(gone?.());
    return;
  }
  if (selection !== null && again !== null && selectionOf(again) !== null) (again as HTMLInputElement | HTMLTextAreaElement).setSelectionRange(...selection);
}
