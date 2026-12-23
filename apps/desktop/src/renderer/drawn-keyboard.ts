// The keyboard on a control the editor draws in a file's diff: a line's
// control in the comment gutter, or a hunk's staging control. The editor
// draws only the lines near the screen, so a scroll, a new drawing or a
// drawing let go takes the control out of the page, and the keyboard is then
// with the page itself. The control's place is owed the keyboard from then
// on: once a control is drawn there again it takes the keyboard back, unless
// the person pressed the pointer or another element took the keyboard
// meanwhile. ./diff-editor keeps one keeper for each drawing, and ./diff-view
// carries what a drawing is owed into the file's next one.

/** The person's acts since the window opened that end what is owed: the presses of the pointer, and each time an element takes the keyboard. They are counted, so a drawing listens to nothing of the page and leaves nothing behind. */
let acts = 0;
for (const event of ["pointerdown", "focusin"]) window.addEventListener(event, () => (acts += 1), { capture: true });

/** A control's place in a drawing: a line's by its place among the drawing's rows, and a hunk's by its place among the hunks, each from 0. */
export interface Spot {
  kind: "line" | "hunk";
  at: number;
}

/** Whether the keyboard is with the page itself, and no element's. */
const onPage = (): boolean => document.activeElement === null || document.activeElement === document.body;

/** Whether what was owed at the count `since` of the person's acts still is. */
const owedSince = (since: number): boolean => since === acts && onPage();

/** What a drawing owes the keyboard to: the place, and the count of the person's acts then. */
export interface Owed {
  spot: Spot;
  since: number;
}

/** Whether the person did nothing since that ends what is owed. */
export function stillOwed(owed: Owed): boolean {
  return owedSince(owed.since);
}

/** The keyboard of one drawing's controls. */
export interface KeyboardKeeper {
  /** Has `control`, drawn at `spot`, keep the keyboard for its place, and calls `took` where it takes it. */
  keep(control: HTMLElement, spot: Spot, took?: () => void): void;
  /** Gives the keyboard back where the editor's update left it with the page, called at the end of each update. */
  updated(): void;
  /** The place that holds the keyboard now or is owed it, or null. */
  owed(): Owed | null;
  /** Gives the keyboard to the control at `spot`, or owes it to the place until the editor draws one there. */
  give(spot: Spot): void;
}

/** The keeper of a drawing whose control at a place, where one is drawn, `controlAt` finds. */
export function keyboardKeeper(controlAt: (spot: Spot) => HTMLElement | null): KeyboardKeeper {
  // The place whose control last took the keyboard, or that a new drawing was given, and the count of the person's acts at which the editor took the control away, null while the control holds the keyboard.
  let holds: Spot | null = null;
  let lostAt: number | null = null;
  const giveBack = (): void => {
    if (holds !== null && lostAt !== null && owedSince(lostAt)) controlAt(holds)?.focus({ preventScroll: true });
  };
  return {
    keep(control, spot, took) {
      control.addEventListener("focus", () => {
        [holds, lostAt] = [spot, null];
        took?.();
      });
      control.addEventListener("focusout", (event) => {
        if (event.relatedTarget !== null) {
          holds = null;
          return;
        }
        // The keyboard went to no element: by a press on the page, which leaves the control where it stands, by the window's leaving the front, after which the control still is the page's active element, or by the editor, which takes the control out of the page. The editor may put the same element back in the same update, and `updated` has then noted the loss before this turn's work ends.
        const since = acts;
        queueMicrotask(() => {
          if (holds !== spot || lostAt !== null || document.activeElement === control) return;
          if (control.isConnected) holds = null;
          else lostAt = since;
        });
      });
    },
    updated() {
      if (holds === null) return;
      if (lostAt === null && onPage()) lostAt = acts;
      // The editor has drawn its controls once the update has ended.
      if (lostAt !== null) queueMicrotask(giveBack);
    },
    owed() {
      if (holds === null) return null;
      if (lostAt === null) return controlAt(holds) === document.activeElement ? { spot: holds, since: acts } : null;
      return owedSince(lostAt) ? { spot: holds, since: lostAt } : null;
    },
    give(spot) {
      [holds, lostAt] = [spot, acts];
      giveBack();
    },
  };
}
