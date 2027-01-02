// The view of the screenshot run that shows the board of a milestone (#1004):
// `board`, the lanes of the milestone the stand-in for `gh` lists
// (fixtures/sample-gh/gh), whose issues are those of the shown work item, of
// the work item at review, of the request's two work items and of two that no
// work item was made from, one open and one closed. The work item at review
// holds the records of a long work for it (./screenshots-path.ts) and the
// record of its issue. Its plan has the request's first work item merge before
// it, and the plan written for the request's second has its build wait for the
// first, so the board holds an arrow of each kind (#1004, S29). Both branches
// go back where the scene had them once the shot is taken. Owlery opened no release for the milestone, so the last
// lane says so.
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { commitAll, write } from "./chain-work-item";
import { planOf } from "./part-records";
import { git } from "./repositories";
import { app, listed } from "./screenshots-app";
import { withRecords } from "./screenshots-path";
import { AT_REVIEW, HANDED_OVER, SHOWN_ISSUE } from "./screenshots-scene";
import { until } from "./waits";

/** The view this file draws. */
export type BoardView = "board";

/** The issue the stand-in lists for the work item at review. */
const ISSUE = { ...SHOWN_ISSUE, number: 45, title: "Keep the last day's rows in the export", url: "https://github.com/owner/project/issues/45" };
/** The lanes, by what they stand for, in the order of their issues. */
const LANES = ["issue", "work", "issue", "work", "work", "work", "release"];
const lanes = `[...document.querySelectorAll("#board-lanes > .lane")]`;

/** The request's two work items: the one whose merge the two others wait for, and the one whose build does. */
const [FIRST, BUILT_AFTER] = HANDED_OVER.map(({ issue, records }) => ({ title: issue.title, number: issue.number, records })) as [{ title: string; number: number; records: string }, { title: string; number: number; records: string }];
/** Where the branch of the request's second work item stood before this view wrote its plan. */
let builtAfter: { worktree: string; before: string } | undefined;

/** Waits until the daemon's lists name the head of a work item. */
async function listsName(of: string, head: string): Promise<void> {
  await until(async () => ((await listed()).workItems.find(({ title }) => title === of)?.branchHead === head ? true : undefined), `the lists with the head of ${of}`, { poll: 100 });
}

const headOf = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();

/** Writes the plan of the request's second work item, whose build waits for the first. */
async function planAfter(): Promise<void> {
  const worktree = (await listed()).workItems.find(({ title }) => title === BUILT_AFTER.title)?.worktree;
  if (worktree === undefined) throw new Error(`the daemon lists no work item ${BUILT_AFTER.title}`);
  builtAfter = { worktree, before: headOf(worktree) };
  write(worktree, `agentory/threads/${BUILT_AFTER.records}/frame/plan.md`, [planOf(""), "```aicd", `build-after: #${String(FIRST.number)}`, "```", ""].join("\n"));
  commitAll(worktree, "docs: plan the work after the one it stands on");
  await listsName(BUILT_AFTER.title, headOf(worktree));
}

/** The way to the front of the view, and back. */
export const boardViews: { show: Record<BoardView, () => Promise<void>>; leave: Partial<Record<BoardView, () => Promise<void>>> } = {
  show: {
    board: async () => {
      const { worktree, records } = await withRecords();
      write(worktree, `${records}/${ISSUE_FILE}`, issueRecordText({ ...ISSUE, author: "dana", createdAt: "2026-11-20T09:00:00Z", body: "", comments: [] }, 0));
      const plan = `${records}/frame/plan.md`;
      write(worktree, plan, [readFileSync(join(worktree, plan), "utf8"), "## Overlap with the release", "", "| Work item | Where both change | Merges first | Grounds |", "|---|---|---|---|", `| #${String(FIRST.number)} | the dates of the export | #${String(FIRST.number)} | The export prints them. |`, ""].join("\n"));
      commitAll(worktree, "docs: record the issue of the work item and the order of its merge");
      await planAfter();
      await listsName(AT_REVIEW, headOf(worktree));
      await app.click("#nav-board");
      await app.until(`!document.getElementById("board-screen").hidden && document.querySelectorAll("#board-milestone optgroup option").length === 1`, "the board with its one milestone");
      await app.evaluate(`(() => { const menu = document.getElementById("board-milestone"); menu.value = "1/3"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      await app.until(`JSON.stringify(${lanes}.map((lane) => lane.dataset.lane.split(" ")[0])) === ${JSON.stringify(JSON.stringify(LANES))} && ${lanes}[3].querySelectorAll(".path-node").length > 8 && !document.getElementById("board-lanes").textContent.includes("Reading its steps") && ["build", "merge"].every((of) => document.querySelectorAll(\`#board-arrows .\${of}.line\`).length === 1)`, "the lanes of the milestone, each with its path, and an arrow of each kind");
    },
  },
  leave: {
    board: async () => {
      const { worktree, before } = await withRecords();
      git(worktree, "reset", "--quiet", "--hard", before);
      await app.click("#nav-inbox");
      await listsName(AT_REVIEW, before);
      if (builtAfter === undefined) return;
      git(builtAfter.worktree, "reset", "--quiet", "--hard", builtAfter.before);
      await listsName(BUILT_AFTER.title, builtAfter.before);
    },
  },
};
