// The view of the screenshot run that shows what other people wrote on a
// work item's pull request in its view (#71, `frame/design.md` *Scope* item 9
// and C6), apart from ./screenshots-views.ts, which stands near its limit of
// lines. While the file `sample-gh.comments` stands in the daemon's run
// folder, the stand-in for `gh` (fixtures/sample-gh/gh) answers the comments
// read of the finished work item's stored pull request with a review that
// requests changes, a comment on two lines of a file, a conversation comment
// and a bot's comment, and gives the pull request an `updatedAt` that moved,
// so no call reaches GitHub. The view puts the file there and presses the
// sidebar's refresh, so the daemon reads the pull request again, reads its
// comments and stores their events, and the view's pull request section asks
// for their texts and draws them, with the buttons that hand the picked
// rows to the crafter and set them aside. Its leave takes the file back and presses
// the refresh again, so the next comments read gives nothing written and
// every other view draws the pull request as the scene stores it.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { app } from "./screenshots-app";
import { FINISHED, WORK_ITEMS } from "./screenshots-scene";

/** The view this file draws. */
type CommentsView = "pull-request-comments";

/** The file whose presence has the stand-in for gh answer the comments read with what four other logins wrote. */
const COMMENTS_FILE = (): string => join(app.userData, "run", "sample-gh.comments");
const FINISHED_ID = WORK_ITEMS.findIndex(({ title }) => title === FINISHED) + 1;
/** The part of the view's pull request section that lists what others wrote. */
const PART = "#pull-request-comments";

/** The authors of the rows, the people's oldest first and then the bot's, as the stand-in's answer gives them. */
const AUTHORS = ["lee", "kim", "ana", "coverage-report"];

/** The ways to the front and back of the view. */
export const commentViews: { show: Record<CommentsView, () => Promise<void>>; leave: Partial<Record<CommentsView, () => Promise<void>>> } = {
  show: {
    "pull-request-comments": async () => {
      // The finished work item's view once the daemon read what others wrote on its pull request: the people's rows, the bot's under its label, each with its text.
      writeFileSync(COMMENTS_FILE(), "");
      await app.click(`#repositories button[data-work-item="${String(FINISHED_ID)}"]`);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${FINISHED} with its inspection sheet drawn`);
      await app.click("#refresh-lists");
      await app.until(`[...document.querySelectorAll("${PART} li.comment .author")].map((author) => author.textContent).join() === ${JSON.stringify(AUTHORS.join())} && [...document.querySelectorAll("${PART} li.comment .comment-text")].length === ${String(AUTHORS.length)} && !document.querySelector("${PART} .comments-says")`, "the rows of what others wrote, each with its text");
      // The part is scrolled to its end, so the shot holds the last rows, the bot's under its label, and the buttons "Hand to the crafter" and "Set aside" under them.
      await app.evaluate(`document.querySelector("${PART} .comments-acts").scrollIntoView({ block: "end" })`);
    },
  },
  leave: {
    "pull-request-comments": async () => {
      // GitHub reads nothing written again, so the events go and the view draws the pull request as every other view draws it.
      rmSync(COMMENTS_FILE());
      await app.click("#refresh-lists");
      await app.until(`document.querySelector("${PART}")?.hidden === true`, "the pull request with nothing written on it again");
    },
  },
};
