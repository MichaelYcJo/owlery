// The views of the screenshot run that show the update's part of the window
// (#266, `frame/design.md` *Scope* item 7), apart from ./screenshots-views.ts,
// which stands near its limit of lines: the summary with the status line
// ending in the notice of a newer release, which the main process is made to
// tell on its channel as the update's course tells it, and the update's dialog
// at the menu's "Check for Updates…", which says that the run's app, started
// in the background, does not update itself. The app asks GitHub nothing.
import { Channel } from "../src/shared/ipc";
import { app } from "./screenshots-app";

/** The views this file draws. */
export type UpdateView = "update-notice" | "update";

/** The version the notice names. */
const NEWER = "0.9.0";

/** Tells the window a state on the main process's channel, as the update's course tells it. */
const tell = (state: object): Promise<unknown> => app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.send(${JSON.stringify(Channel.updateChanged)}, ${JSON.stringify(state)}), true)`);

/** The ways to the front and back of the views. `summary` is the view that puts the summary in front, which ./screenshots.test.ts passes in. */
export function updateViews(summary: () => Promise<void>): { show: Record<UpdateView, () => Promise<void>>; leave: Partial<Record<UpdateView, () => Promise<void>>> } {
  return {
    show: {
      "update-notice": async () => {
        await summary();
        await tell({ kind: "available", version: NEWER });
        await app.until(`document.querySelector("#status #update-notice")?.textContent === "Owlery ${NEWER} is available."`, `the notice of ${NEWER} in the status line`);
      },
      update: async () => {
        await summary();
        await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("check-for-updates").click()`);
        await app.until(`document.getElementById("update-dialog").open && document.getElementById("update-head").textContent === "This build does not update itself"`, "the update's dialog with its answer");
      },
    },
    leave: {
      // The run's app cannot update itself, which the main process holds, so the window is told so again and the notice goes.
      "update-notice": async () => {
        await tell({ kind: "cannot" });
        await app.until(`document.querySelector("#status #update-notice") === null`, "the notice taken back");
      },
      update: async () => {
        await app.click("#update-close");
        await app.until(`!document.getElementById("update-dialog").open`, "the update's dialog closed");
      },
    },
  };
}
