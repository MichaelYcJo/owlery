// The view of the screenshot run that shows the rename dialog while it
// waits (#2198), apart from ./screenshots-views.ts, which stands near its
// limit of lines. `rename-waits` opens the dialog of the work item at
// review, types a new name, chooses the branch too and presses "Rename".
// The page keeps that request from the daemon, so no answer comes, nothing
// of the scene is renamed, and the dialog says after a second that it
// waits. Its leave has the page send again.
import { app } from "./screenshots-app";
import { AT_REVIEW, WORK_ITEMS } from "./screenshots-scene";
import { WAITING_ACTS, waitSays } from "../src/renderer/dialog-wait";

/** The view this file draws. */
export type RenameWaitsView = "rename-waits";

const AT_REVIEW_ID = WORK_ITEMS.findIndex(({ title }) => title === AT_REVIEW) + 1;
/** The name typed, which gives the branch another name than it has. */
const NAME = "Sort the history by its day";

/** The view's ways to the front and back. `pick` takes an entry of a work item's menu in the sidebar, which ./screenshots.test.ts passes in. */
export function renameWaitsViews(pick: (id: number, label: string) => Promise<void>): { show: Record<RenameWaitsView, () => Promise<void>>; leave: Record<RenameWaitsView, () => Promise<void>> } {
  return {
    show: {
      "rename-waits": async () => {
        await pick(AT_REVIEW_ID, "Rename");
        await app.until(`document.getElementById("rename-dialog").open && !document.getElementById("rename-branch").disabled`, "the rename dialog, with the choice of its branch");
        await app.evaluate(`document.getElementById("rename-title").select()`);
        await app.type("#rename-title", NAME);
        await app.until(`!document.getElementById("rename-branch").disabled && document.getElementById("rename-plan").textContent.endsWith("sort-the-history-by-its-day.")`, "the branch of the name typed");
        await app.click("#rename-branch");
        await app.evaluate(`(() => {
          const send = WebSocket.prototype.send;
          window.__sendsAgain = () => { WebSocket.prototype.send = send; };
          WebSocket.prototype.send = function (data) { if (JSON.parse(data).type !== "renameWorkItem") send.call(this, data); };
        })()`);
        await app.click("#rename-submit");
        await app.until(`document.getElementById("rename-submit").disabled && document.getElementById("rename-waits").textContent === ${JSON.stringify(waitSays(WAITING_ACTS.rename))}`, "the words that the rename waits");
      },
    },
    leave: {
      "rename-waits": async () => {
        await app.evaluate(`window.__sendsAgain()`);
        await app.click("#rename-cancel");
        await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
      },
    },
  };
}
