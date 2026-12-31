// What a case reads of a window's place among the displays.

/** A rectangle in the points of the screen. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Whether a display shows a part of the window. */
export function shows(display: Area, win: Area): boolean {
  return win.x < display.x + display.width && display.x < win.x + win.width && win.y < display.y + display.height && display.y < win.y + win.height;
}
