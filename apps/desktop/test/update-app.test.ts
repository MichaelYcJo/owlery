// layer: app
// The update's part of the window in the built app (#266): the menu's "Check
// for Updates…" in an app started in the background, which cannot update
// itself, the status line's notice of a newer release with the dialog it
// opens, told on the channel the main process tells it on, and the dialog's
// download, whose press reaches the main process and whose states the dialog
// and the status line say as they are told, and the dialog's restart, which
// names the sessions the daemon holds as kept, whose press reaches the main
// process, and which says why the app keeps running where it answers so. The
// course that decides what is told stands in ./update.test.ts. The program
// `OWLERY_OPENER` names notes each address the window opens, as the system's
// browser would open it. Each pane's process is the receiver of ./fixtures,
// so no shell of the person's starts.
import { mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Channel } from "../src/shared/ipc";
import { RELEASES_PAGE } from "../src/shared/releases";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { openReceiverPane, RECEIVER } from "./korean-pane";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("the update in the built app", () => {
  let app: BuiltApp;
  let folder: string;
  let openedFile: string;
  let repository: ReturnType<typeof temporaryRepository>;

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
  /** The dialog's foot: the download it offers, by its label, or null where it is hidden, and which of its buttons is the main one. */
  const foot = (): Promise<{ download: string | null; main: string[] }> =>
    app.evaluate(`(() => { const download = document.getElementById("update-download"); return { download: download.hidden ? null : download.textContent, main: [...document.querySelectorAll("#update-dialog .row.end button.primary:not([hidden])")].map((button) => button.textContent) }; })()`);
  /** The restart the dialog's foot offers, by its label, or null where it is hidden, and the sections of sessions it names under its sentence, each its heading and its lines, or none where they are hidden. */
  const restart = (): Promise<{ restart: string | null; sessions: string[][] }> =>
    app.evaluate(`(() => { const restart = document.getElementById("update-restart"); const sessions = document.getElementById("update-sessions"); return { restart: restart.hidden ? null : restart.textContent, sessions: sessions.hidden ? [] : [...sessions.querySelectorAll("section")].map((section) => [section.querySelector("h3").textContent, ...[...section.querySelectorAll("li")].map((line) => line.textContent)]) }; })()`);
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
    repository = temporaryRepository();
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: join(repository.base, "received"), OWLERY_OPENER: opener }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    if (folder) removeFolder(folder);
    repository?.remove();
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
    // A state told while the dialog says the answer to the ask leaves the answer standing, and reaches the status line alone.
    await tell({ kind: "available", version: "9.9.6" });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.6 is available."`, "the notice of 9.9.6 in the status line");
    expect((await dialog()).head).toBe("This build does not update itself");
    await tell({ kind: "none" });
    await app.until(`document.querySelector("#status #update-notice") === null`, "the notice of 9.9.6 taken back");
    await done();
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agent");
  });

  it("ends the status line in the notice of a newer release the main process tells, opens the dialog on that version at its press, and takes the notice back when told so (S1)", async () => {
    await tell({ kind: "available", version: "9.9.9" });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.9 is available."`, "the notice of 9.9.9 in the status line");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agentOwlery 9.9.9 is available.");
    // What a pointer that rests on the notice is told its press opens.
    expect(await app.evaluate(`document.querySelector("#status #update-notice").title`)).toBe("Show the newer release");
    await app.click("#update-notice");
    await app.until(`document.getElementById("update-dialog").open`, "the update's dialog open");
    expect(await dialog()).toEqual({ open: true, head: "Owlery 9.9.9 is available", says: "It is the newest published release. The releases page says what it changes. Nothing is downloaded until it is asked for.", page: "github.com/MichaelYcJo/owlery/releases/latest" });
    await done();
    await tell({ kind: "none" });
    await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).toBe("Daemon running, no agent");
  });

  // It puts a handler of its own on the main process's channel of the download, which the app keeps until it stops and no later case asks.
  it("offers the download of the version the notice names, takes its press to the main process, says each state the main process then tells while the dialog stays open, and offers the download again after a failure (S6, S7)", async () => {
    // The main process's own handler first: in an app that cannot update itself the course offers no version, so the word downloads nothing and answers nothing.
    expect(await app.evaluate<string>(`window.owlery.downloadUpdate().then((answer) => JSON.stringify(answer ?? null), (error) => String(error))`)).toBe("null");
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.downloadUpdate)}), electron.ipcMain.handle(${JSON.stringify(Channel.downloadUpdate)}, (event) => { globalThis.updateDownloads = (globalThis.updateDownloads ?? 0) + 1; event.sender.send(${JSON.stringify(Channel.updateChanged)}, { kind: "downloading", version: "9.9.7", percent: 37 }); }), true)`);
    await tell({ kind: "available", version: "9.9.7" });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.7 is available."`, "the notice of 9.9.7 in the status line");
    await app.click("#update-notice");
    await app.until(`document.getElementById("update-dialog").open`, "the update's dialog open");
    expect(await foot()).toEqual({ download: "Download", main: ["Download"] });
    await app.click("#update-download");
    await app.until(`document.getElementById("update-head").textContent === "Downloading Owlery 9.9.7"`, "the dialog's sentence of the download told");
    expect(await app.evaluateMain<number>(`globalThis.updateDownloads`)).toBe(1);
    expect(await dialog()).toEqual({ open: true, head: "Downloading Owlery 9.9.7", says: "37% of it has arrived. Nothing is installed while it downloads, and a quit stops the download.", page: "github.com/MichaelYcJo/owlery/releases/latest" });
    expect(await foot()).toEqual({ download: null, main: ["Done"] });
    expect(await notice()).toBe("Owlery 9.9.7 is downloading, 37% so far.");
    await tell({ kind: "downloadFailed", version: "9.9.7", reason: "macOS does not accept the downloaded app as notarized" });
    await app.until(`document.getElementById("update-head").textContent === "The update to Owlery 9.9.7 failed"`, "the dialog's sentence of the failure told");
    expect((await dialog()).says).toBe("macOS does not accept the downloaded app as notarized. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.");
    expect(await foot()).toEqual({ download: "Download again", main: ["Download again"] });
    expect(await notice()).toBe("The update to Owlery 9.9.7 failed.");
    await done();
    // Opened again from the notice, the dialog says the download the main process holds and each change of it, and keeps its words where the line names nothing.
    await tell({ kind: "downloading", version: "9.9.7", percent: 52 });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.7 is downloading, 52% so far."`, "the notice of the second download");
    await app.click("#update-notice");
    await app.until(`document.getElementById("update-dialog").open`, "the update's dialog open again");
    expect((await dialog()).head).toBe("Downloading Owlery 9.9.7");
    await tell({ kind: "downloaded", version: "9.9.7" });
    await app.until(`document.getElementById("update-head").textContent === "Owlery 9.9.7 is downloaded"`, "the dialog's sentence of the check passed");
    await tell({ kind: "none" });
    await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
    expect((await dialog()).head).toBe("Owlery 9.9.7 is downloaded");
    await done();
  });

  // It puts handlers of its own on the main process's channels of the restart and of the ask, which the app keeps until it stops and no later case asks. The handler of the restart tells the restart and answers once the case hands it the answer.
  it('offers the restart into the downloaded version, names the live pane as a session that keeps running, takes its press to the main process, says the restart while the main process holds it, says why the app keeps running where the main process answers that the daemon at work started from inside the app\'s folder, and draws no answer over a later opening or where nothing was offered (S8, S9)', async () => {
    // The main process's own handler first: in an app that cannot update itself the course holds no downloaded version, so the word installs nothing and answers null.
    expect(await app.evaluate<string>(`window.owlery.restartUpdate().then((answer) => JSON.stringify(answer), (error) => String(error))`)).toBe("null");
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await openReceiverPane(app, repository.repo, join(repository.base, "received"));
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.restartUpdate)}), electron.ipcMain.handle(${JSON.stringify(Channel.restartUpdate)}, (event) => { globalThis.updateRestarts = (globalThis.updateRestarts ?? 0) + 1; event.sender.send(${JSON.stringify(Channel.updateChanged)}, { kind: "installing", version: "9.9.5" }); return new Promise((answer) => { globalThis.answerRestart = answer; }); }), true)`);
    /** Opens the dialog from the notice of 9.9.5 downloaded. */
    const openDownloaded = async (): Promise<void> => {
      await tell({ kind: "downloaded", version: "9.9.5" });
      await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.5 is downloaded and checked."`, "the notice of 9.9.5 downloaded");
      await app.click("#update-notice");
      await app.until(`document.getElementById("update-dialog").open && document.getElementById("update-head").textContent === "Owlery 9.9.5 is downloaded"`, "the update's dialog open on 9.9.5 downloaded");
    };
    /** Hands the restart under way `answer`, and waits until the window has taken it: a request of the window's own asked after the answer is answered after it. */
    const answerRestart = async (answer: object | null): Promise<void> => {
      await app.evaluateMain(`(globalThis.answerRestart(${JSON.stringify(answer)}), true)`);
      await app.evaluate(`window.owlery.updateState().then(() => true)`);
    };
    /** Presses the restart, and waits for the dialog to say the restart the handler told. */
    const pressRestart = async (presses: number): Promise<void> => {
      await app.click("#update-restart");
      await app.until(`document.getElementById("update-head").textContent === "Restarting into Owlery 9.9.5"`, "the dialog's sentence of the restart told");
      expect(await app.evaluateMain<number>(`globalThis.updateRestarts`)).toBe(presses);
    };
    await openDownloaded();
    expect(await foot()).toEqual({ download: null, main: ["Restart"] });
    expect(await restart()).toEqual({ restart: "Restart", sessions: [["Running sessions that keep running", "Shell in Korean input"]] });
    await pressRestart(1);
    expect(await notice()).toBe("Owlery restarts into 9.9.5.");
    expect(await restart()).toEqual({ restart: null, sessions: [] });
    // Closed and opened again before the answer came: the answer draws nothing over that opening.
    await done();
    await openDownloaded();
    await answerRestart({ kind: "daemonAtWork", version: "9.9.5" });
    expect((await dialog()).head).toBe("Owlery 9.9.5 is downloaded");
    // An answer that nothing was offered leaves the dialog saying what the main process holds.
    await pressRestart(2);
    await answerRestart(null);
    expect((await dialog()).head).toBe("Restarting into Owlery 9.9.5");
    await tell({ kind: "downloaded", version: "9.9.5" });
    await app.until(`document.getElementById("update-head").textContent === "Owlery 9.9.5 is downloaded"`, "the dialog's sentence of the state told after the answer null");
    await pressRestart(3);
    await answerRestart({ kind: "daemonAtWork", version: "9.9.5" });
    expect((await dialog()).head).toBe("Owlery 9.9.5 waits for the running sessions");
    expect((await dialog()).says).toBe('The daemon was started from inside this version\'s folder, which the install replaces, so its running sessions could open no new pane after it. Wait until they end, or choose "Restart Daemon…" in the Owlery menu, which ends them, and then choose Restart again.');
    expect(await foot()).toEqual({ download: null, main: ["Done"] });
    expect(await restart()).toEqual({ restart: null, sessions: [] });
    // A state told after the answer reaches the status line, and leaves the answer standing in the dialog.
    await tell({ kind: "downloaded", version: "9.9.5" });
    await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.5 is downloaded and checked."`, "the notice of 9.9.5 downloaded after the answer");
    expect((await dialog()).head).toBe("Owlery 9.9.5 waits for the running sessions");
    await done();
    // Opened from the menu on the answer that the version is downloaded, the dialog says what the main process tells from the press on too.
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.checkForUpdates)}), electron.ipcMain.handle(${JSON.stringify(Channel.checkForUpdates)}, () => ({ kind: "downloaded", version: "9.9.5" })), true)`);
    expect(await app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById("check-for-updates"); if (!entry) return false; entry.click(); return true; })()`)).toBe(true);
    await app.until(`document.getElementById("update-dialog").open && document.getElementById("update-head").textContent === "Owlery 9.9.5 is downloaded"`, "the dialog's answer at the menu that 9.9.5 is downloaded");
    await pressRestart(4);
    await answerRestart({ kind: "daemonAtWork", version: "9.9.5" });
    await done();
    await tell({ kind: "none" });
    await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
  });

  // The last case of the file: it puts a handler of its own on the main process's channel, which the app keeps until it stops.
  it("asks the main process at a load of the page what it holds, and ends the status line in the notice of the version it answers", async () => {
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.updateState)}), electron.ipcMain.handle(${JSON.stringify(Channel.updateState)}, () => ({ kind: "available", version: "9.9.8" })), true)`);
    await app.reload(`document.querySelector("#status #update-notice")?.textContent === "Owlery 9.9.8 is available."`, "the notice of 9.9.8 the reloaded page asked for");
    expect(await notice()).toBe("Owlery 9.9.8 is available.");
  });
});
