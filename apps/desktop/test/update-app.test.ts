// layer: app
// The update's part of the window in the built app (#266): the menu's "Check
// for Updates…" in an app started in the background, which cannot update
// itself, and the status line's notice of a newer release with the dialog it
// opens, told on the channel the main process tells it on. The course that
// decides what is told stands in ./update.test.ts. The program `OWLERY_OPENER`
// names notes each address the window opens, as the system's browser would
// open it.
import { mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Channel } from "../src/shared/ipc";
import { RELEASES_PAGE } from "../src/shared/releases";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("the update in the built app", () => {
  let app: BuiltApp;
  let folder: string;
  let openedFile: string;

  /** The addresses the opener was handed, in the order it was. */
  const opened = (): string[] => {
    try {
      return readFileSync(openedFile, "utf8").split("\n").filter((line) => line !== "");
    } catch {
      return [];
    }
  };
  /** What the update's dialog shows: whether it is open, its heading, its sentence and the releases page's link. */
  const dialog = (): Promise<{ open: boolean; head: string; says: string; page: string }> =>
    app.evaluate(`(() => ({ open: document.getElementById("update-dialog").open, head: document.getElementById("update-head").textContent, says: document.getElementById("update-says").textContent, page: document.getElementById("update-page").textContent }))()`);
  /** The status line's notice of a newer release, or null where the line holds none. */
  const notice = (): Promise<string | null> => app.evaluate(`document.querySelector("#status #update-notice")?.textContent ?? null`);
  /** Tells the window a state on the main process's channel, as the course tells it. */
  const tell = (state: object): Promise<unknown> => app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.send(${JSON.stringify(Channel.updateChanged)}, ${JSON.stringify(state)}), true)`);
  const done = async (): Promise<void> => {
    await app.click("#update-close");
    await app.until(`!document.getElementById("update-dialog").open`, "the update's dialog closed");
  };

  beforeAll(async () => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-update-")));
    openedFile = join(folder, "opened");
    const opener = standIn(join(folder, "opener.sh"), `printf '%s\\n' "$@" >> '${openedFile}'`);
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(folder, "shell"), "exit 0");
    app = await BuiltApp.start({ SHELL: shell, OWLERY_OPENER: opener }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterEach(atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    if (folder) removeFolder(folder);
  }, STOP_MS);

  it('says at "Check for Updates…" that an app started in the background does not update itself, names the releases page, whose press opens it, and ends its status line in no notice (S2, S5)', async () => {
    expect(await notice()).toBeNull();
    expect(await app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById("check-for-updates"); if (!entry) return false; entry.click(); return true; })()`)).toBe(true);
    await app.until(`document.getElementById("update-head").textContent === "This build does not update itself"`, "the dialog's answer that the build does not update itself");
    expect(await dialog()).toEqual({
      open: true,
      head: "This build does not update itself",
      says: "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page.",
      page: "github.com/MichaelYcJo/owlery/releases/latest",
    });
    await app.click("#update-page");
    await until(() => (opened().length > 0 ? true : undefined), "the opener's note of the releases page");
    expect(opened()).toEqual([RELEASES_PAGE]);
    await done();
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agent");
  });

  it("ends the status line in the notice of a newer release the main process tells, opens the dialog on that version at its press, and takes the notice back when told so (S1)", async () => {
    await tell({ kind: "available", version: "9.9.9" });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.9 is available."`, "the notice of 9.9.9 in the status line");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agentOwlery 9.9.9 is available.");
    await app.click("#update-notice");
    await app.until(`document.getElementById("update-dialog").open`, "the update's dialog open");
    expect(await dialog()).toEqual({ open: true, head: "Owlery 9.9.9 is available", says: "It is the newest published release. The releases page says what it changes.", page: "github.com/MichaelYcJo/owlery/releases/latest" });
    await done();
    await tell({ kind: "none" });
    await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agent");
  });

  // The last case of the file: it puts a handler of its own on the main process's channel, which the app keeps until it stops.
  it("asks the main process at a load of the page what it holds, and ends the status line in the notice of the version it answers", async () => {
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.updateState)}), electron.ipcMain.handle(${JSON.stringify(Channel.updateState)}, () => ({ kind: "available", version: "9.9.8" })), true)`);
    await app.reload(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.8 is available."`, "the notice of 9.9.8 the reloaded page asked for");
    expect(await notice()).toBe("Owlery 9.9.8 is available.");
  });
});
