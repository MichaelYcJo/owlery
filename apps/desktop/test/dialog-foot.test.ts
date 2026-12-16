// layer: app
// The foot of every dialog of the window's page, in the built app (issue
// #1377; docs/design.md, the row "A dialog"). Each `<dialog>` the page holds
// is listed from the page itself, so a dialog added later is held here with
// no edit. Each is opened from the page, with none of its daemon's data, in a
// window of the least width and shorter than the dialog, so the dialog
// scrolls: it ends in its foot, a row of the classes `row end` that is its
// last part or the last part of the form that is its last part, and at the
// top of its scroll and at its end each button of the foot that shows stands
// whole inside the dialog's box and inside the window, on the dialog's own
// ground with room of it above the buttons, and the dialog's last part above
// the foot stands whole above the buttons at the end of the scroll.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";

/** What one dialog showed: whether it scrolled, whether it ends in a foot, and, where it does, whether the foot held at each end of the scroll. */
type Held = { id: string; scrolls: boolean; foot: boolean; wholeAtTop: boolean; roomAbove: boolean; wholeAtEnd: boolean; ground: boolean; lastAbove: boolean };

/** The page's foot of a dialog, as the row "A dialog" of docs/design.md and the dialogs' markup place it, or `null`. */
const FOOT = `((dialog) => {
  const last = dialog.lastElementChild;
  const row = last?.matches("form") ? last.lastElementChild : last;
  return row?.matches(".row.end") ? row : null;
})`;

/** The window's main process: its one window. */
const WINDOW = "electron.BrowserWindow.getAllWindows()[0]";

describe.skipIf(process.platform !== "darwin")("the foot of every dialog in the built app", () => {
  let app: BuiltApp;

  /** The window at the least width and `height` points high, once the page has that size. */
  const windowOf = async (height: number): Promise<void> => {
    await app.evaluateMain(`${WINDOW}.setContentSize(${String(LEAST_WIDTH)}, ${String(height)})`);
    await app.until(`innerWidth === ${String(LEAST_WIDTH)} && innerHeight === ${String(height)}`, `the window ${String(LEAST_WIDTH)} by ${String(height)}`);
  };

  beforeAll(async () => {
    // `SHELL` is a program that prints nothing, so the daemon's lookup at its start finds no `claude`.
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterAll(async () => {
    expect(await app.stop()).toEqual([]);
  }, STOP_MS);

  // A failed case can leave a dialog open, which Escape closes.
  afterEach(atRestAfterFailure(() => app));

  it("keeps each shown button of every dialog's foot whole in the dialog and the window, on the dialog's ground with room of it above them, at the top of the dialog's scroll and at its end, with the dialog's last part above them at the end (scenario S2)", async () => {
    const held: Held[] = [];
    try {
      // Each dialog's height with nothing cut, in a window of the least width at the app's own height.
      await windowOf(WINDOW_SIZE.height);
      const dialogs = await app.evaluate<{ id: string; height: number; least: number }[]>(`[...document.querySelectorAll("dialog")].map((dialog) => {
        dialog.showModal();
        const foot = ${FOOT}(dialog);
        const above = foot?.previousElementSibling;
        const height = dialog.scrollHeight;
        // The least box that holds the foot and the part above it, with a little of the scroll left above them.
        const least = (foot?.offsetHeight ?? 0) + (above?.offsetHeight ?? 0) + 16;
        dialog.close();
        return { id: dialog.id, height, least };
      })`);
      expect(dialogs.map(({ id }) => id)).toContain("machine-dialog");
      for (const { id, height, least } of dialogs) {
        // The least box that holds the foot and the part above it, so all the rest of the dialog scrolls behind the foot, the parts above a form that holds the foot among it, in a window 32 points taller, the room the engine leaves around a modal dialog.
        expect(least, `the least box of ${id} against the dialog's height`).toBeLessThan(height);
        await windowOf(least + 32);
        held.push(
          await app.evaluate<Held>(`(async () => {
            const dialog = document.getElementById(${JSON.stringify(id)});
            const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            dialog.showModal();
            dialog.scrollTop = 0;
            await frames();
            const foot = ${FOOT}(dialog);
            const scrolls = dialog.scrollHeight > dialog.clientHeight;
            if (!foot) {
              dialog.close();
              return { id: dialog.id, scrolls, foot: false, wholeAtTop: false, roomAbove: false, wholeAtEnd: false, ground: false, lastAbove: false };
            }
            const buttons = [...foot.querySelectorAll("button")].filter((button) => button.getClientRects().length > 0);
            const whole = () => {
              const view = dialog.getBoundingClientRect();
              return buttons.length > 0 && buttons.every((button) => {
                const box = button.getBoundingClientRect();
                return box.top >= view.top && box.bottom <= view.bottom && box.left >= view.left && box.right <= view.right && box.top >= 0 && box.bottom <= innerHeight;
              });
            };
            const wholeAtTop = whole();
            // What scrolls behind the foot shows above the row and not under it: a point a little above the first button is the foot's own ground.
            const first = buttons[0]?.getBoundingClientRect();
            const roomAbove = first !== undefined && foot.contains(document.elementFromPoint(first.left + first.width / 2, first.top - 4));
            const ground =getComputedStyle(foot).backgroundColor === getComputedStyle(dialog).backgroundColor;
            dialog.scrollTop = dialog.scrollHeight;
            await frames();
            const wholeAtEnd = whole();
            let above = foot.previousElementSibling;
            while (above && above.getClientRects().length === 0) above = above.previousElementSibling;
            const top = Math.min(...buttons.map((button) => button.getBoundingClientRect().top));
            const lastAbove = above !== null && above.getBoundingClientRect().top >= dialog.getBoundingClientRect().top && above.getBoundingClientRect().bottom <= top;
            dialog.close();
            return { id: dialog.id, scrolls, foot: true, wholeAtTop, roomAbove, wholeAtEnd, ground, lastAbove };
          })()`),
        );
      }
    } finally {
      await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
    expect(held).toEqual(held.map(({ id }) => ({ id, scrolls: true, foot: true, wholeAtTop: true, roomAbove: true, wholeAtEnd: true, ground: true, lastAbove: true })));
  });
});
