// The view of the screenshot run that shows the dialog a person reads where
// Owlery's background process does not answer a complete quit (#2173), apart
// from ./screenshots-views.ts, which stands near its limit of lines. It is
// opened from the menu's "Quit Owlery Completely…" and its button pressed. The
// main process's answer to that press is stood in for, with a process id that
// is an invented example, so the run's daemon is asked nothing and ends
// nothing, and the app quits not.
import { Channel } from "../src/shared/ipc";
import { app } from "./screenshots-app";

/** The view this file draws. */
export type DaemonView = "daemon-silent";

/** The ways to the front and back of the view. `summary` is the view that puts the summary in front, which ./screenshots.test.ts passes in. */
export function daemonViews(summary: () => Promise<void>): { show: Record<DaemonView, () => Promise<void>>; leave: Record<DaemonView, () => Promise<void>> } {
  return {
    show: {
      "daemon-silent": async () => {
        await summary();
        await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.endDaemon)}), electron.ipcMain.handle(${JSON.stringify(Channel.endDaemon)}, () => ({ held: 48213 })), true)`);
        await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("quit-completely").click()`);
        await app.until(`document.getElementById("daemon-dialog").open`, "the dialog before a complete quit");
        await app.click("#daemon-submit");
        await app.until(`document.getElementById("daemon-head").textContent === "Owlery's background process does not answer"`, "the dialog's words on a daemon that does not answer");
      },
    },
    leave: {
      "daemon-silent": async () => {
        await app.click("#daemon-cancel");
        await app.until(`!document.getElementById("daemon-dialog").open`, "the dialog closed");
      },
    },
  };
}
