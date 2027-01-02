// The view of the screenshot run that shows the signs in the place of what a
// person cannot see (#2075), apart from ./screenshots-views.ts, which stands
// near its limit of lines. The view `unseen-signs` puts one untracked file
// into the worktree of the work item whose inspection lapsed and draws that
// work item's Changes tab on the changes not staged: the file's name and three
// of its lines hold such a character, and a fourth holds an emoji that is
// written with one. Its leave takes the file away, so every other view and the
// next appearance draw the worktree as the scene made it.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { app, listed, openLine } from "./screenshots-app";
import { LAPSED, WORK_ITEMS } from "./screenshots-scene";

/** The view this file draws. */
export type UnseenView = "unseen-signs";

const LAPSED_ID = WORK_ITEMS.findIndex(({ title }) => title === LAPSED) + 1;
/** The file's name and its lines, invented examples, with each character a person could not see as an escape. */
const NAME = "access\u200B.ts";
const LINES = ['const role = "user\u202E";', `if (role === "admin") allow(); // ${[..."approve"].map((letter) => String.fromCodePoint(0xe0000 + letter.codePointAt(0)!)).join("")}checked`, 'const name\u200B = "👩\u200D💻";', "export { role, name };"];
/** How many signs the file's place shows: one in its name and one in each of three lines. */
const SIGNS = 4;

/** The path of the file in the work item's worktree. */
async function file(): Promise<string> {
  const lapsed = (await listed()).workItems.find(({ id }) => id === LAPSED_ID);
  if (lapsed === undefined) throw new Error(`the daemon lists no work item ${LAPSED}`);
  return join(lapsed.worktree, NAME);
}

/** Has the open tab show one source, picked as a person picks it. */
async function shows(source: "branch" | "unstaged"): Promise<void> {
  await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = ${JSON.stringify(source)}; chooser.dispatchEvent(new Event("change")); })()`);
}

/** The way to the front and back of the view. */
export const unseenViews: { show: Record<UnseenView, () => Promise<void>>; leave: Record<UnseenView, () => Promise<void>> } = {
  show: {
    "unseen-signs": async () => {
      writeFileSync(await file(), `${LINES.join("\n")}\n`);
      await openLine(LAPSED_ID);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(LAPSED)}`, `the view of ${LAPSED}`);
      await app.click("#place-tabs .tab.changes .label");
      await app.until(`document.querySelector("#changes .changes-bar select")`, "the lapsed work item's Changes tab");
      await shows("unstaged");
      await app.until(`document.querySelectorAll('#changes .diff-file[data-path="${NAME}"] .unseen').length === ${SIGNS}`, "the file with a sign in its name and in three of its lines");
    },
  },
  leave: {
    "unseen-signs": async () => {
      rmSync(await file());
      await shows("branch");
      await app.until(`document.querySelector("#changes .changes-bar select")?.value === "branch"`, "the lapsed work item's Changes tab back on its branch");
      // The view `lapsed` finds the sheet in front, as a view opened for the first time shows it.
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the lapsed work item's sheet in front again");
    },
  },
};
