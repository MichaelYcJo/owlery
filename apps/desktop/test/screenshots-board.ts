// The view of the screenshot run that shows the board of a milestone (#1004):
// `board`, the lanes of the milestone the stand-in for `gh` lists
// (fixtures/sample-gh/gh), whose issues are those of the shown work item, of
// the work item at review, of the request's two work items and of two that no
// work item was made from, one open and one closed. The work item at review
// holds the records of a long work for it (./screenshots-path.ts) and the
// record of its issue, and its branch goes back where the scene had it once
// the shot is taken. Owlery opened no release for the milestone, so the last
// lane says so.
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { commitAll, write } from "./chain-work-item";
import { git } from "./repositories";
import { app, listed } from "./screenshots-app";
import { withRecords } from "./screenshots-path";
import { AT_REVIEW, SHOWN_ISSUE } from "./screenshots-scene";
import { until } from "./waits";

/** The view this file draws. */
export type BoardView = "board";

/** The issue the stand-in lists for the work item at review. */
const ISSUE = { ...SHOWN_ISSUE, number: 45, title: "Keep the last day's rows in the export", url: "https://github.com/owner/project/issues/45" };
/** The lanes, by what they stand for, in the order of their issues. */
const LANES = ["issue", "work", "issue", "work", "work", "work", "release"];
const lanes = `[...document.querySelectorAll("#board-lanes > .lane")]`;

/** Waits until the daemon's lists name the head of the work item at review. */
async function listsName(head: string): Promise<void> {
  await until(async () => ((await listed()).workItems.find(({ title }) => title === AT_REVIEW)?.branchHead === head ? true : undefined), `the lists with the head of ${AT_REVIEW}`, { poll: 100 });
}

/** The way to the front of the view, and back. */
export const boardViews: { show: Record<BoardView, () => Promise<void>>; leave: Partial<Record<BoardView, () => Promise<void>>> } = {
  show: {
    board: async () => {
      const { worktree, records } = await withRecords();
      write(worktree, `${records}/${ISSUE_FILE}`, issueRecordText({ ...ISSUE, author: "dana", createdAt: "2026-11-20T09:00:00Z", body: "", comments: [] }, 0));
      commitAll(worktree, "docs: record the issue of the work item");
      await listsName(git(worktree, "rev-parse", "HEAD").trim());
      await app.click("#nav-board");
      await app.until(`!document.getElementById("board-screen").hidden && document.querySelectorAll("#board-milestone optgroup option").length === 1`, "the board with its one milestone");
      await app.evaluate(`(() => { const menu = document.getElementById("board-milestone"); menu.value = "1/3"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      await app.until(`JSON.stringify(${lanes}.map((lane) => lane.dataset.lane.split(" ")[0])) === ${JSON.stringify(JSON.stringify(LANES))} && ${lanes}[3].querySelectorAll(".path-node").length > 8 && !document.getElementById("board-lanes").textContent.includes("Reading its steps")`, "the lanes of the milestone, each with its path");
    },
  },
  leave: {
    board: async () => {
      const { worktree, before } = await withRecords();
      git(worktree, "reset", "--quiet", "--hard", before);
      await app.click("#nav-inbox");
      await listsName(before);
    },
  },
};
