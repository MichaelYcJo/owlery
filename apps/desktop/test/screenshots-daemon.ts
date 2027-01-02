// The views of the screenshot run that show the dialog of a complete quit
// after its press (#2173): while Owlery waits for its background process, once
// that process did not answer, and once a press that ends it by force ended
// nothing, since the Mac gave no list of what it had started (#2227). They
// stand apart from ./screenshots-views.ts, which stands near its limit of
// lines. Each opens the dialog from the menu's "Quit Owlery Completely…" and
// presses its button. The main process's answer to each press is stood in for,
// by one that never comes, by a process id that is an invented example, and by
// the main process's own sentence over that id, so the run's daemon is asked
// nothing and ends nothing, and the app quits not.
import { unlistedSays } from "../src/main/held-daemon";
import { Channel } from "../src/shared/ipc";
import { app } from "./screenshots-app";

/** The views this file draws. */
export type DaemonView = "daemon-waits" | "daemon-silent" | "daemon-unlisted";

/** The process the answers name. */
const PID = 48213;

/** The ways to the front and back of the views. `summary` is the view that puts the summary in front, which ./screenshots.test.ts passes in. */
export function daemonViews(summary: () => Promise<void>): { show: Record<DaemonView, () => Promise<void>>; leave: Record<DaemonView, () => Promise<void>> } {
  /** Presses the button of the dialog before a complete quit, whose answer is what `answer` gives, an expression of the main process that can read `held`, the process a press ends by force, and waits until `drawn` holds in the page. */
  const pressed = async (answer: string, drawn: string, what: string): Promise<void> => {
    await summary();
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.endDaemon)}), electron.ipcMain.handle(${JSON.stringify(Channel.endDaemon)}, (_event, _then, held) => ${answer}), true)`);
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("quit-completely").click()`);
    await app.until(`document.getElementById("daemon-dialog").open`, "the dialog before a complete quit");
    await app.click("#daemon-submit");
    await app.until(drawn, what);
  };
  const SILENT = `document.getElementById("daemon-head").textContent === "Owlery's background process does not answer"`;
  const closed = async (): Promise<void> => {
    await app.click("#daemon-cancel");
    await app.until(`!document.getElementById("daemon-dialog").open`, "the dialog closed");
  };
  return {
    show: {
      "daemon-waits": () => pressed("new Promise(() => {})", `document.getElementById("daemon-waits").textContent !== ""`, "the dialog's words on its wait"),
      "daemon-silent": () => pressed(`({ held: ${String(PID)} })`, SILENT, "the dialog's words on a daemon that does not answer"),
      "daemon-unlisted": async () => {
        const says = JSON.stringify(unlistedSays(PID));
        await pressed(`held === undefined ? { held: ${String(PID)} } : ${says}`, SILENT, "the dialog's words on a daemon that does not answer");
        await app.click("#daemon-submit");
        await app.until(`document.getElementById("daemon-error").textContent === ${says} && !document.getElementById("daemon-submit").disabled`, "why the press that ends it by force ended nothing");
      },
    },
    leave: { "daemon-waits": closed, "daemon-silent": closed, "daemon-unlisted": closed },
  };
}
