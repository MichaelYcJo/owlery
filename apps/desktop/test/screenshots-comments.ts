// The view of the screenshot run that shows what other people wrote on a
// work item's pull request in its view (#71, `frame/design.md` *Scope* item 9
// and C6), beside a check that failed on it (#72, `frame/design.md` *Scope*
// item 8), apart from ./screenshots-views.ts, which stands near its limit of
// lines. While the file `sample-gh.comments` stands in the daemon's run
// folder, the stand-in for `gh` (fixtures/sample-gh/gh) answers the comments
// read of the finished work item's stored pull request with a review that
// requests changes and holds words in characters a person cannot see, in whose
// place the view draws a sign (#2044), a comment on two lines of a file, a
// conversation comment and a bot's comment, and gives the pull request an
// `updatedAt` that moved, and while the file `sample-gh.check-failed` stands there it reads the
// check `records` failed at the pull request's head (./screenshots-check.ts),
// so no call reaches GitHub. The view puts both files there and presses the
// sidebar's refresh, so the daemon reads the pull request again, stores the
// failed check's event, reads its comments and stores their events, and the
// view's pull request section draws the failed check's row with the box that
// picks it, asks for the comments' texts and draws them, with the buttons
// that hand the picked rows to the crafter and set them aside. The view
// `pull-request-merges-over` draws the same work item with the section
// scrolled to its foot, where the button's sentence ends with the request for
// changes lee made, which the press merges over. Its leave takes
// both files back and presses the refresh again, so the next read gives no
// failed check and nothing written, and every other view draws the pull
// request as the scene stores it.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CHECK_OUTPUT_SHOWS } from "../src/renderer/view/facts";
import { pressRefresh } from "./refresh-press";
import { app, openLine } from "./screenshots-app";
import { FAILED_FILE } from "./screenshots-check";
import { FINISHED, WORK_ITEMS } from "./screenshots-scene";

/** The view this file draws. */
type CommentsView = "pull-request-comments" | "pull-request-merges-over";

/** The file whose presence has the stand-in for gh answer the comments read with what four other logins wrote. */
const COMMENTS_FILE = (): string => join(app.userData, "run", "sample-gh.comments");
const FINISHED_ID = WORK_ITEMS.findIndex(({ title }) => title === FINISHED) + 1;
/** The part of the view's pull request section that lists what others wrote. */
const PART = "#pull-request-comments";
/** The button's offer, and the end of its sentence once lee's review is among the stored events. */
const OFFER = "#pull-request-offer";
const MERGES_OVER = "It merges over the changes lee requested.";
/** The row of the failed check in the view's pull request section. */
const CHECK_ROW = "#pull-request-list li.failed-check";

/** The authors of the rows, the people's oldest first and then the bot's, as the stand-in's answer gives them. */
const AUTHORS = ["lee", "kim", "ana", "coverage-report"];

/** Whether a call the stand-in noted is one of the reads the finished work item's delegated merge makes besides the repository's default branch (`repo view`): the reviews of the pull request, the rules on its base, the runs at its head and its head's comparison with the base; or the read of the message of the merge the stand-in refuses. */
export function readsForTheMerge(call: string): boolean {
  return call.startsWith("api graphql ") && (call.includes("query MergeReviews(") || call.includes("query MergeMessage(")) || call.startsWith("api repos/{owner}/{repo}/rules/branches/") || call.startsWith("api repos/{owner}/{repo}/actions/runs?head_sha=") || call.startsWith("api repos/{owner}/{repo}/compare/");
}

/** The finished work item's view with what others wrote on its pull request and its failed check drawn, and both picks ticked: the front of both views. */
async function showComments(): Promise<void> {
  // The finished work item's view once the daemon read what others wrote on its pull request and its check `records` failed: the failed check's row with its box, the people's rows, the bot's under its label, each with its text.
  writeFileSync(COMMENTS_FILE(), "");
  writeFileSync(FAILED_FILE(), "");
  await openLine(FINISHED_ID);
  await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${FINISHED} with its inspection sheet drawn`);
  await pressRefresh(app);
  await app.until(`[...document.querySelectorAll("${PART} li.comment .author")].map((author) => author.textContent).join() === ${JSON.stringify(AUTHORS.join())} && [...document.querySelectorAll("${PART} li.comment .comment-text")].length === ${String(AUTHORS.length)} && !document.querySelector("${PART} .comments-says") && document.querySelector("${CHECK_ROW} .check-pick") !== null`, "the failed check's row with its box, and the rows of what others wrote, each with its text");
  // The check failed again at the head the view `check-failed` left a refusal of a press at, so the row ends with "Show output" and holds no sentence and no text of that earlier failure (#1350).
  await app.until(`[...document.querySelectorAll("${CHECK_ROW} button")].some((button) => button.textContent === ${JSON.stringify(CHECK_OUTPUT_SHOWS)}) && !document.querySelector("${CHECK_ROW} .check-says") && !document.querySelector("${CHECK_ROW} .check-output")`, "the failed check's row with Show output and nothing read of the earlier failure under it");
  // A pick of the failed check and of the review, so the shot holds both boxes ticked and the buttons pressable.
  await app.evaluate(`document.querySelector("${CHECK_ROW} .check-pick").click(); document.querySelector("${PART} li.comment input").click()`);
}

/** The view's way back: GitHub reads nothing written and the check passed again. */
async function leaveComments(): Promise<void> {
  // GitHub reads nothing written and the check passed again, so the events go and the view draws the pull request as every other view draws it.
  rmSync(COMMENTS_FILE());
  rmSync(FAILED_FILE());
  await pressRefresh(app);
  await app.until(`document.querySelector("${PART}")?.hidden === true && !document.querySelector("${CHECK_ROW}")`, "the pull request with nothing written on it and no failed check again");
}

/** The ways to the front and back of the views. */
export const commentViews: { show: Record<CommentsView, () => Promise<void>>; leave: Partial<Record<CommentsView, () => Promise<void>>> } = {
  show: {
    "pull-request-comments": async () => {
      await showComments();
      // The section is scrolled to the failed check's row, so the shot holds that row with its box over the people's rows.
      await app.evaluate(`document.querySelector("${CHECK_ROW}").scrollIntoView({ block: "start" })`);
    },
    "pull-request-merges-over": async () => {
      await showComments();
      // The button's sentence ends with the request the stored review events give, which the press merges over, while the daemon's delegated merge waits for it (the line's row `changes`).
      await app.until(`document.querySelector("${OFFER} [data-pull-request-says]")?.textContent.endsWith(${JSON.stringify(MERGES_OVER)})`, "the button's sentence ending with the request for changes the press merges over");
      // The section is scrolled to its foot, so the shot holds the button's sentence under the rows of what others wrote.
      await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
    },
  },
  leave: { "pull-request-comments": leaveComments, "pull-request-merges-over": leaveComments },
};
