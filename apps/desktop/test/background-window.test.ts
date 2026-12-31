// layer: app
// Where the window of a start in the background stands in the built app: past
// every display of the machine, so no screen shows it and the pointer of the
// person at the machine does not reach it (issue #2060, S12). The case reads
// the window's place and the displays from the main process, at the start,
// once displays came over the window's place or left, and once the window was
// moved back onto a display. It moves no pointer and changes no display: the
// displays that come are made ones, which the main process is told of as
// Electron tells of a real one. The place itself is chosen in
// `background.test.ts`, and a person's window, which stays where it is, stands in
// `start-window.test.ts`. That the page works there is what every built-app file shows.
import { describe, expect, it } from "vitest";
import { WINDOW_SIZE } from "../src/main/window-size";
import { BuiltApp, START_STOP_MS } from "./built-app";
import { type Area, shows } from "./display-places";
import { CASE_MS, STATE_MS } from "./waits";

const WINDOW = "electron.BrowserWindow.getAllWindows()[0]";

// The start opens the main process's inspector, whose wait is one more than a start and a stop have.
describe("the window of the built app started in the background", { timeout: CASE_MS + START_STOP_MS + STATE_MS }, () => {
  it("stands past every display with its page drawn, and stands there again once a display came over its place or left and once it was moved onto one (#2060, S12)", async () => {
    const app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    try {
      /** The machine's displays, or the made ones the main process reads in their place, and the window among them. */
      const read = (): Promise<{ displays: Area[]; win: Area }> => app.evaluateMain(`({ displays: electron.screen.getAllDisplays().map(({ bounds }) => bounds), win: ${WINDOW}.getBounds() })`);
      const past = async (when: string): Promise<{ displays: Area[]; win: Area }> => {
        const now = await read();
        expect([when, now.displays.length > 0, now.displays.filter((display) => shows(display, now.win))]).toEqual([when, true, []]);
        expect([when, now.win.width, now.win.height]).toEqual([when, WINDOW_SIZE.width, WINDOW_SIZE.height]);
        return now;
      };
      const start = await past("at the start");
      // The page draws there: its frames come, and it counts itself visible.
      expect(await app.evaluate(`new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(() => drawn(document.visibilityState))))`)).toBe("visible");

      /** Has the main process read `displays` in place of the machine's, or the machine's own again, and tells it of the change as Electron does. The listener answers within the call. */
      const change = (event: string, displays: Area[] | null): Promise<unknown> =>
        app.evaluateMain(`(() => { const { screen } = electron; globalThis.machineDisplays ??= screen.getAllDisplays; screen.getAllDisplays = ${displays === null ? "globalThis.machineDisplays" : `() => ${JSON.stringify(displays.map((bounds) => ({ bounds })))}`}; screen.emit(${JSON.stringify(event)}, {}, screen.getPrimaryDisplay(), ["bounds"]); return true; })()`);
      // Each stands beside the machine's own displays, so the window never comes back onto one of these: one over the window's place, then one more over the place chosen next.
      let displays = start.displays;
      for (const which of ["a display added over the window", "a second one added over its next place"]) {
        const { win } = await read();
        displays = [...displays, { x: win.x - 200, y: win.y - 200, width: 3840, height: 2160 }];
        await change("display-added", displays);
        const { win: next } = await past(which);
        expect([which, next.x === win.x && next.y === win.y]).toEqual([which, false]);
      }
      await change("display-metrics-changed", displays.map((display) => ({ ...display, height: display.height + 600 })));
      await past("displays that grew");
      await change("display-removed", null);
      expect((await past("the machine's displays again")).win).toEqual(start.win);

      // The system moves a window itself where the displays change. Here a corner point of the window is put on a display, and by the call's end the window stands past them again.
      const [display] = start.displays;
      if (display === undefined) throw new Error("the machine names no display");
      await app.evaluateMain(`(${WINDOW}.setPosition(${String(display.x + display.width - 1)}, ${String(display.y + display.height - 1)}), true)`);
      await app.until(`screenX === ${String(start.win.x)} && screenY === ${String(start.win.y)}`, "the window at its place past the displays again, as its page reads it");
      expect((await past("a window moved onto a display")).win).toEqual(start.win);
    } finally {
      await app.stop();
    }
  });
});
