// The views of the screenshot run that show a work item's way back from a
// failed check (#72, `frame/design.md` *Scope* item 8, W6 and W9), apart from
// ./screenshots-views.ts, which stands near its limit of lines. Both views
// commit in the worktree of the work item cleared with no pull request.
//
// The view `way-back` commits a batch that hands the failed check `records`
// after its cleared inspection, as the person's hand writes one
// (`src/daemon/comment-batch.ts`), so the daemon reads the inspection lapsed
// and what came back at the new head, and the inbox draws the line in the
// group of a lapsed inspection with what came back before the lapse's words.
// No chain runs the batch's pass, since the scene starts none.
//
// The view `came-back-sheet` commits the same batch with the hand's subject
// and trailer, a fix, the pass's close of the batch that names the fix,
// round 2 on the pass's commit, the broad gate's run on round 2's commit and
// a second run of the inspection that clears round 2's commit, as a pane's
// chain commits a way back, and opens the work item's view to its sheet,
// which lists the check under the earlier inspection with the commit that
// fixed it. No ledger entry names the way back's stages, so the sheet says
// that they ran outside the daemon.
//
// Each view's leave takes its commits back, so the line reads cleared again
// as every other view draws it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROUTING_TRAILER, commentsPassSubject, commentsSubject } from "../src/daemon/chain/record-names";
import { batchRecordText } from "../src/daemon/comment-batch";
import { gateText } from "../src/daemon/inspection-records";
import { BATCH_WAITS, wayBackLine } from "../src/renderer/view/came-back";
import { withCloses } from "./batch-closes";
import { inspectionWith, roundRecord } from "./chain-roles";
import { pressRefresh } from "./refresh-press";
import { app, listed } from "./screenshots-app";
import { OFFERED, OFFERED_RECORDS, WORK_ITEMS } from "./screenshots-scene";
import { git } from "./repositories";

/** The views this file draws. */
type WayBackView = "way-back" | "came-back-sheet";

const OFFERED_ID = WORK_ITEMS.findIndex(({ title }) => title === OFFERED) + 1;
/** The work item's directory, and the batch the views commit, from the worktree's top. */
const DIRECTORY = `agentory/threads/${OFFERED_RECORDS}`;
const BATCH = `${DIRECTORY}/trail/comments/batch-1.md`;
/** The line's second row once the daemon read what came back. */
const SAYS = wayBackLine({ events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null }, BATCH_WAITS);
/** The line's second row at the cleared head. */
const CLEARED = "Cleared";
/** The second row of the work item's line in the inbox. */
const LINE = `#inbox-lines button[data-work-item="${String(OFFERED_ID)}"]`;
/** The file the way back's fix changes, from the worktree's top: the one the scene committed before the work item's records. */
const FIXED_FILE = "filter.ts";

/** The work item's worktree and its cleared head, while a view holds its commits after it. */
let held: { worktree: string; head: string } | null = null;

/** Holds the worktree of the work item cleared with no pull request with its head, and writes there, uncommitted, the batch that hands the failed check `records`. Gives the worktree and the work item's base commit. */
async function writeBatch(): Promise<{ worktree: string; base: string }> {
  const offered = (await listed()).workItems.find((item) => item.title === OFFERED);
  if (!offered?.baseCommit) throw new Error(`the daemon lists no work item ${OFFERED} with its base commit`);
  const head = git(offered.worktree, "rev-parse", "HEAD").trim();
  held = { worktree: offered.worktree, head };
  const file = join(offered.worktree, BATCH);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, batchRecordText({ workItem: OFFERED_RECORDS, batch: 1, sent: "2026-12-16", head, comments: [{ check: { name: "records", head, link: "https://github.com/owner/project/actions/runs/7/job/21" } }] }));
  return { worktree: offered.worktree, base: offered.baseCommit };
}

/** Commits the path given with the subject given and, where the trailer is given, the work item's routing trailer, as the daemon's hand and a pane's chain commit a record. Gives the commit. */
function commitPath(worktree: string, path: string, subject: string, trailer = true): string {
  git(worktree, "add", path);
  git(worktree, "commit", "--quiet", "-m", subject, ...(trailer ? ["-m", `${ROUTING_TRAILER}: ${OFFERED_RECORDS}`] : []));
  return git(worktree, "rev-parse", "HEAD").trim();
}

/** Takes the view's commits back, has the daemon read git again, and waits until the inbox's line reads the cleared inspection again. */
async function takeBack(): Promise<void> {
  if (held === null) return;
  git(held.worktree, "reset", "--quiet", "--hard", held.head);
  held = null;
  await pressRefresh(app);
  await app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`);
  await app.until(`document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(CLEARED)}`, `the line of ${OFFERED} cleared again`);
}

/** The ways to the front and back of the views. */
export const wayBackViews: { show: Record<WayBackView, () => Promise<void>>; leave: Partial<Record<WayBackView, () => Promise<void>>> } = {
  show: {
    "way-back": async () => {
      // The inbox once the work item's batch that hands the failed check `records` lapsed its cleared inspection: its line stands among the lapsed ones and names what came back before the lapse's words.
      const { worktree } = await writeBatch();
      commitPath(worktree, BATCH, "chore: hand what came back from the pull request, batch 1", false);
      await app.click("#nav-inbox");
      await pressRefresh(app);
      await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(SAYS)} && document.querySelector('${LINE} .mark[data-inspection="lapsed"]')`, `the line of ${OFFERED} on its way back, naming the failed check before the lapse`);
      // The line is scrolled into the list's middle and not pressed, since a press opens the work item's view.
      await app.evaluate(`document.querySelector('${LINE}').scrollIntoView({ block: "center" })`);
    },
    "came-back-sheet": async () => {
      // The work item's sheet once its way back from the failed check `records` cleared again: the earlier inspection lists the check with the commit that fixed it.
      const { worktree, base } = await writeBatch();
      const handed = commitPath(worktree, BATCH, commentsSubject(1));
      writeFileSync(join(worktree, FIXED_FILE), "// The records check reads the filter's week.\n");
      const fix = commitPath(worktree, FIXED_FILE, "fix: read the filter's week in the records check");
      writeFileSync(join(worktree, BATCH), withCloses(readFileSync(join(worktree, BATCH), "utf8"), [`verdict: fixed ${fix}`]));
      const passed = commitPath(worktree, BATCH, commentsPassSubject(1));
      // The order owes a round over the pass, the broad gate and the inspection after it (`chain/step.ts#stepOwed`), so the way back commits each before the inspection reads cleared.
      const round = `${DIRECTORY}/trail/rounds/round-2.md`;
      writeFileSync(join(worktree, round), roundRecord(`# Review round 2: ${OFFERED_RECORDS}`, `${passed} against main`));
      const reviewed = commitPath(worktree, round, "chore: record review round 2");
      const gate = `${DIRECTORY}/trail/gate.md`;
      writeFileSync(join(worktree, gate), gateText(readFileSync(join(worktree, gate), "utf8"), OFFERED_RECORDS, { head: reviewed, base }));
      commitPath(worktree, gate, "chore: record the broad gate's run");
      const inspection = `${DIRECTORY}/inspection.md`;
      writeFileSync(join(worktree, inspection), inspectionWith(readFileSync(join(worktree, inspection), "utf8"), OFFERED_RECORDS, 2, `${reviewed} against main`));
      commitPath(worktree, inspection, "chore: record the inspector's verdict");
      await pressRefresh(app);
      const earlier = `document.querySelector("#back .earlier-run")`;
      const says = `The check records came back in batch 1 and was fixed in ${fix.slice(0, 7)}.`;
      // The scene's work items run the sidebar's list past the status line, and this line stands under it until the list scrolls it into sight.
      await app.evaluate(`document.querySelector('#repositories button[data-work-item="${String(OFFERED_ID)}"]').scrollIntoView({ block: "nearest" })`);
      await app.click(`#repositories button[data-work-item="${String(OFFERED_ID)}"]`);
      // The sheet's records and the work item's own inspection come in two answers of the daemon, so the view waits for the inspection to name the commit the second run cleared, in the column and in the sheet's head, as the sheet's record does.
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(OFFERED)} && document.getElementById("view-inspection-head").textContent === ${JSON.stringify(`Cleared at ${reviewed.slice(0, 7)}`)} && document.querySelector("#back .back-head .head")?.textContent === ${JSON.stringify(`Cleared at ${reviewed.slice(0, 7)}`)} && document.querySelector("#place-tabs .tab.back.active") && ${earlier}?.querySelector(".lapse")?.textContent.startsWith(${JSON.stringify(`Lapsed by ${handed.slice(0, 7)}`)}) && ${earlier}.querySelector(".came-back .event-says")?.textContent === ${JSON.stringify(says)} && document.querySelector("#back .back-record")`, `the view of ${OFFERED} with its sheet in front, the earlier inspection listing the failed check that came back with the commit that fixed it`);
    },
  },
  leave: {
    "way-back": takeBack,
    "came-back-sheet": async () => {
      // The inbox is in front again before the line is read, as after the view `way-back`.
      await app.click("#nav-inbox");
      await takeBack();
    },
  },
};
