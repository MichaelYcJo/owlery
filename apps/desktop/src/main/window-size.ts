// The size the app makes its window at, which is the size the screens are
// drawn for, and the least width the window narrows to. The suite's built
// app checks that its window's page has this size (test/built-app.ts,
// `BuiltApp.start`), and a case of the strip of tabs reads the window at
// its least width (test/pane-tabs.test.ts).

/** The window's width and height, in the points of the screen. */
export const WINDOW_SIZE = { width: 1440, height: 900 } as const;

/**
 * The narrowest window, in the points of the screen, at which a work item's
 * strip of tabs holds every place's tab whole with "More tabs", and the
 * view's head holds its buttons whole on a line of their own. The head's
 * buttons set it: beside the sidebar and the right column they need more
 * room than the strip does.
 */
export const LEAST_WIDTH = 1230;

/**
 * The window's least width on the display it stands on, whose work area is
 * `workArea` points wide: `LEAST_WIDTH`, or the work area's width where that
 * is narrower, so a person's window may narrow to their screen. The window
 * reads it at its opening and again when it moves or a display changes
 * (./main.ts, `createWindow`). A start in the background keeps
 * `LEAST_WIDTH` on any screen, as it keeps its size on a smaller screen
 * (./main.ts, `enableLargerThanScreen`).
 */
export function leastWidth(workArea: number, background: boolean): number {
  return background ? LEAST_WIDTH : Math.min(LEAST_WIDTH, workArea);
}
