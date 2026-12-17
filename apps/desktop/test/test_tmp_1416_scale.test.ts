// layer: app
// Probe of issue #1416, for one draft pull request into `main` and never for a merge: on the hosted runner, the page's
// pixels to the point, the dialog's scroll bar, and what stands at each of the three points the case of
// dialog-foot.test.ts read for `edge` before the fix (half a point inside the card at its left and right at the foot's
// middle height, and under the foot), with the points a quarter and three quarters of a point inside the card's left.
// It prints one line that opens `PROBE-1416 ` and fails nothing.
import { afterAll, beforeAll, describe, it } from "vitest";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";

const FOOT = `((dialog) => {
  const last = dialog.lastElementChild;
  const row = last?.matches("form") ? last.lastElementChild : last;
  return row?.matches(".row.end") ? row : null;
})`;
const WINDOW = "electron.BrowserWindow.getAllWindows()[0]";

describe.skipIf(process.platform !== "darwin")("probe of #1416", () => {
  let app: BuiltApp;
  const windowOf = async (height: number): Promise<void> => {
    await app.evaluateMain(`${WINDOW}.setContentSize(${String(LEAST_WIDTH)}, ${String(height)})`);
    await app.until(`innerWidth === ${String(LEAST_WIDTH)} && innerHeight === ${String(height)}`, `the window ${String(LEAST_WIDTH)} by ${String(height)}`);
  };
  beforeAll(async () => {
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);
  afterAll(async () => {
    await app.stop();
  }, STOP_MS);

  it("prints what stands at the old reading's points", async () => {
    const out: unknown[] = [];
    try {
      await windowOf(WINDOW_SIZE.height);
      const dialogs = await app.evaluate<{ id: string; least: number; padding: number }[]>(`[...document.querySelectorAll("dialog")].map((dialog) => {
        dialog.showModal();
        const foot = ${FOOT}(dialog);
        const above = foot?.previousElementSibling;
        const room = foot ? dialog.getBoundingClientRect().bottom - foot.getBoundingClientRect().top : 0;
        const least = Math.ceil(room) + (above?.offsetHeight ?? 0) + 16;
        const padding = parseFloat(getComputedStyle(dialog).paddingTop);
        dialog.close();
        return { id: dialog.id, least, padding };
      })`);
      for (const { id, least, padding } of dialogs) {
        await windowOf(least + padding + 32);
        out.push(await app.evaluate(`(async () => {
          const dialog = document.getElementById(${JSON.stringify(id)});
          dialog.showModal();
          dialog.scrollTop = 0;
          await ${FRAMES_PAST};
          const foot = ${FOOT}(dialog);
          const card = dialog.getBoundingClientRect();
          const row = foot?.getBoundingClientRect();
          const name = (el) => el === null ? "null" : el === foot ? "foot" : foot && foot.contains(el) ? "in foot" : el.tagName.toLowerCase();
          const at = (x, y) => name(document.elementFromPoint(x, y));
          const mid = row ? row.top + row.height / 2 : 0;
          const result = row === undefined ? { id: dialog.id, foot: false } : {
            id: dialog.id,
            card: [card.left, card.right, card.bottom],
            foot: [row.left, row.right, row.bottom],
            bar: dialog.offsetWidth - dialog.clientWidth,
            left: at(card.left + 0.5, mid),
            right: at(card.right - 0.5, mid),
            under: at(row.left + row.width / 2, card.bottom - 0.5),
            quarter: at(card.left + 0.25, mid),
            threeQuarters: at(card.left + 0.75, mid),
          };
          dialog.close();
          return result;
        })()`));
      }
      const page = await app.evaluate<unknown>("({ devicePixelRatio, screen: [screen.width, screen.height] })");
      const display = await app.evaluateMain<unknown>("electron.screen.getAllDisplays().map((d) => ({ scaleFactor: d.scaleFactor, size: [d.size.width, d.size.height] }))");
      console.log(`PROBE-1416 ${JSON.stringify({ page, display, dialogs: out })}`);
    } finally {
      await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
  }, 120_000);
});
