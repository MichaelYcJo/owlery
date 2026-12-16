// The view of the screenshot run that shows a work item's line on its way
// back from a failed check (#72, `frame/design.md` *Scope* item 8 and W6),
// apart from ./screenshots-views.ts, which stands near its limit of lines.
// The view commits, in the worktree of the work item cleared with no pull
// request, a batch that hands the failed check `records` after its cleared
// inspection, as the person's hand writes one (`src/daemon/comment-batch.ts`),
// so the daemon reads the inspection lapsed and what came back at the new
// head, and the inbox draws the line in the group of a lapsed inspection with
// what came back before the lapse's words. No chain runs the batch's pass,
// since the scene starts none. Its leave takes the commit back, so the line
// reads cleared again as every other view draws it.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { batchRecordText } from "../src/daemon/comment-batch";
import { BATCH_WAITS, wayBackLine } from "../src/renderer/view/came-back";
import { app, listed } from "./screenshots-app";
import { OFFERED, OFFERED_RECORDS, WORK_ITEMS } from "./screenshots-scene";
import { git } from "./repositories";

/** The view this file draws. */
type WayBackView = "way-back";

const OFFERED_ID = WORK_ITEMS.findIndex(({ title }) => title === OFFERED) + 1;
/** The batch the view commits, from the worktree's top. */
const BATCH = `agentory/threads/${OFFERED_RECORDS}/trail/comments/batch-1.md`;
/** The line's second row once the daemon read what came back. */
const SAYS = wayBackLine({ events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null }, BATCH_WAITS);
/** The line's second row at the cleared head. */
const CLEARED = "Cleared";
/** The second row of the work item's line in the inbox. */
const LINE = `#inbox-lines button[data-work-item="${String(OFFERED_ID)}"]`;

/** The work item's worktree and its cleared head, while the view holds the batch's commit after it. */
let held: { worktree: string; head: string } | null = null;

/** The ways to the front and back of the view. */
export const wayBackViews: { show: Record<WayBackView, () => Promise<void>>; leave: Partial<Record<WayBackView, () => Promise<void>>> } = {
  show: {
    "way-back": async () => {
      // The inbox once the work item's batch that hands the failed check `records` lapsed its cleared inspection: its line stands among the lapsed ones and names what came back before the lapse's words.
      const offered = (await listed()).workItems.find((item) => item.title === OFFERED);
      if (!offered) throw new Error(`the daemon lists no work item ${OFFERED}`);
      const head = git(offered.worktree, "rev-parse", "HEAD").trim();
      held = { worktree: offered.worktree, head };
      const file = join(offered.worktree, BATCH);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, batchRecordText({ workItem: OFFERED_RECORDS, batch: 1, sent: "2026-12-16", head, comments: [{ check: { name: "records", head, link: "https://github.com/owner/project/actions/runs/7/job/21" } }] }));
      git(offered.worktree, "add", BATCH);
      git(offered.worktree, "commit", "--quiet", "-m", "chore: hand what came back from the pull request, batch 1");
      await app.click("#nav-inbox");
      await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(SAYS)} && document.querySelector('${LINE} .mark[data-inspection="lapsed"]')`, `the line of ${OFFERED} on its way back, naming the failed check before the lapse`);
      // The line is scrolled into the list's middle and not pressed, since a press opens the work item's view.
      await app.evaluate(`document.querySelector('${LINE}').scrollIntoView({ block: "center" })`);
    },
  },
  leave: {
    "way-back": async () => {
      // The batch's commit is taken back, and the line reads the cleared inspection again, as every other view draws it.
      if (held === null) return;
      git(held.worktree, "reset", "--quiet", "--hard", held.head);
      held = null;
      await app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`);
      await app.until(`document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(CLEARED)}`, `the line of ${OFFERED} cleared again`);
    },
  },
};
