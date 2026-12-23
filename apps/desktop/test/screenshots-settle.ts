// The view of the screenshot run that shows the dialog of the scene
// repository's settle (issue #139, `frame/design.md` *Scope* item 7), with a
// directory the commit removes and one it keeps, apart from
// ./screenshots-views.ts, which stands near its limit of lines. The view
// commits the two directories to the scene repository's `main`, opens the
// dialog from the repository's menu and waits until it has read the plan.
// Nothing is pressed that makes the commit, so nothing is removed, and the
// leave closes the dialog and takes the view's commit back, so every other
// view draws the branch as the scene made it.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { app, made } from "./screenshots-app";
import { pressRefresh } from "./refresh-press";
import { git } from "./repositories";

/** The view this file draws. */
type SettleView = "settle";

const F = "```";
/** The directory of a released work item no row keeps, which the commit removes, and the one whose question is open, which it keeps. */
const SETTLED = "agentory/threads/1781000000-export-the-ledger";
const KEPT = "agentory/threads/1781000100-group-the-history-by-week";
const SUBJECT = "chore: the records of the released work items";
const FILES: Record<string, string> = {
  [`${SETTLED}/routing.md`]: ["# Routing: 1781000000-export-the-ledger", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Branch | feat/export-the-ledger |", ""].join("\n"),
  [`${SETTLED}/${RECORD_FILE}`]: ["# Decisions and questions", "", `${F}aicd`, "decision: 1 scope", "decided: The ledger exports as CSV alone.", "grounds: No reader asked for another format.", "state: decided", F, ""].join("\n"),
  [`${KEPT}/${RECORD_FILE}`]: ["# Decisions and questions", "", `${F}aicd`, "question: 1", "asks: Does a week start on Monday or on Sunday?", "grounds: The issue names neither.", "state: open", F, ""].join("\n"),
};

/** The ways to the front and back of the view. `inbox` is the view that puts the inbox in front, which ./screenshots-views.ts passes in. */
export function settleViews(inbox: () => Promise<void>): { show: Record<SettleView, () => Promise<void>>; leave: Partial<Record<SettleView, () => Promise<void>>> } {
  return {
    show: {
      settle: async () => {
        for (const [path, text] of Object.entries(FILES)) {
          mkdirSync(dirname(join(made.repo, path)), { recursive: true });
          writeFileSync(join(made.repo, path), text);
        }
        git(made.repo, "add", ...Object.keys(FILES));
        git(made.repo, "commit", "--quiet", "-m", SUBJECT);
        await inbox();
        // The inbox behind the dialog counts the commit, once the daemon read git again.
        await pressRefresh(app);
        // The list of work items is scrolled to its top, since a row that stands under the repository's menu takes its press.
        await app.evaluate(`document.getElementById("repositories").scrollTop = 0`);
        await app.click(`#repositories section[data-repository="1"] .repository-menu`);
        await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
        await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
        await app.until(`document.getElementById("settle-dialog").open && !document.getElementById("settle-submit").disabled && [...document.querySelectorAll("#settle-parts .path")].map((path) => path.textContent).join() === ${JSON.stringify(`${SETTLED},${KEPT}`)}`, "the dialog of the settle with the directory it removes and the one it keeps");
      },
    },
    leave: {
      settle: async () => {
        // The dialog closes, and the view's commit is taken back, which no other view draws.
        await app.click("#settle-close");
        await app.until(`!document.getElementById("settle-dialog").open`, "the dialog of the settle closed");
        if (git(made.repo, "log", "-1", "--format=%s").trim() === SUBJECT) git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
        // The inbox behind the next view's dialog counts the branch without the commit.
        await pressRefresh(app);
      },
    },
  };
}
