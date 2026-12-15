// The views of the screenshot run that show the update's part of the window
// (#266, `frame/design.md` *Scope* item 7), apart from ./screenshots-views.ts,
// which stands near its limit of lines: the summary with the status line
// ending in the notice of a newer release, which the main process is made to
// tell on its channel as the update's course tells it, the update's dialog
// at the menu's "Check for Updates…", which says that the run's app, started
// in the background, does not update itself, the update's dialog opened from
// the notice of a newer release, which offers its download, the summary with
// the status line ending in how far that download is, and the update's
// dialog opened from the notice of the update's failure, which says what
// failed and offers the download again, the update's dialog opened from the
// notice of a downloaded release, which names the running sessions that keep
// running and offers the restart, and that dialog after the restart's press,
// which says that the running sessions of a daemon started from inside the
// app's folder hold the install. Each state is told on the main process's
// channel, and the main process's answer to the restart is stood in for, so
// the app asks GitHub nothing, downloads nothing and quits not.
import { Channel } from "../src/shared/ipc";
import { app } from "./screenshots-app";

/** The views this file draws. */
export type UpdateView = "update-notice" | "update" | "update-download" | "update-downloading" | "update-failed" | "update-restart" | "update-waits";

/** The version the notice names. */
const NEWER = "0.9.0";

/** Tells the window a state on the main process's channel, as the update's course tells it. */
const tell = (state: object): Promise<unknown> => app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.send(${JSON.stringify(Channel.updateChanged)}, ${JSON.stringify(state)}), true)`);

/** Tells the window `state`, waits for the status line to end in `notice`, and where `open`, opens the update's dialog from that notice. */
async function told(state: object, notice: string, open: boolean): Promise<void> {
  await tell(state);
  await app.until(`document.querySelector("#status #update-notice")?.textContent === ${JSON.stringify(notice)}`, `the notice "${notice}" in the status line`);
  if (!open) return;
  await app.click("#update-notice");
  await app.until(`document.getElementById("update-dialog").open`, "the update's dialog open from the notice");
}

/** Takes the notice back: the run's app cannot update itself, which the main process holds, so the window is told so again. */
async function untold(): Promise<void> {
  await tell({ kind: "cannot" });
  await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
}

/** Closes the update's dialog and takes the notice back. */
async function closed(): Promise<void> {
  await app.click("#update-close");
  await app.until(`!document.getElementById("update-dialog").open`, "the update's dialog closed");
  await untold();
}

/** The ways to the front and back of the views. `summary` is the view that puts the summary in front, which ./screenshots.test.ts passes in. */
export function updateViews(summary: () => Promise<void>): { show: Record<UpdateView, () => Promise<void>>; leave: Partial<Record<UpdateView, () => Promise<void>>> } {
  return {
    show: {
      "update-notice": async () => {
        await summary();
        await told({ kind: "available", version: NEWER }, `Owlery ${NEWER} is available.`, false);
      },
      update: async () => {
        await summary();
        await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("check-for-updates").click()`);
        await app.until(`document.getElementById("update-dialog").open && document.getElementById("update-head").textContent === "This build does not update itself"`, "the update's dialog with its answer");
      },
      "update-download": async () => {
        await summary();
        await told({ kind: "available", version: NEWER }, `Owlery ${NEWER} is available.`, true);
      },
      "update-downloading": async () => {
        await summary();
        await told({ kind: "downloading", version: NEWER, percent: 37 }, `Owlery ${NEWER} is downloading, 37% so far.`, false);
      },
      "update-failed": async () => {
        await summary();
        await told({ kind: "downloadFailed", version: NEWER, reason: "macOS does not accept the downloaded app as notarized" }, `The update to Owlery ${NEWER} failed.`, true);
      },
      "update-restart": async () => {
        await summary();
        await told({ kind: "downloaded", version: NEWER }, `Owlery ${NEWER} is downloaded and checked.`, true);
      },
      "update-waits": async () => {
        await summary();
        // The main process's answer to the restart, stood in for: the daemon at work was started from inside the app's folder.
        await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.restartUpdate)}), electron.ipcMain.handle(${JSON.stringify(Channel.restartUpdate)}, () => ({ kind: "daemonAtWork", version: ${JSON.stringify(NEWER)} })), true)`);
        await told({ kind: "downloaded", version: NEWER }, `Owlery ${NEWER} is downloaded and checked.`, true);
        await app.click("#update-restart");
        await app.until(`document.getElementById("update-head").textContent === "Owlery ${NEWER} waits for the running sessions"`, "the dialog's answer that the running sessions hold the install");
      },
    },
    leave: {
      "update-notice": untold,
      update: async () => {
        await app.click("#update-close");
        await app.until(`!document.getElementById("update-dialog").open`, "the update's dialog closed");
      },
      "update-download": closed,
      "update-downloading": untold,
      "update-failed": closed,
      "update-restart": closed,
      "update-waits": closed,
    },
  };
}
