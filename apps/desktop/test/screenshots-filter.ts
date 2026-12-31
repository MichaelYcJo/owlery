// The view of the screenshot run that shows a list where a filter of git's
// configuration failed (#314), apart from ./screenshots-views.ts, which
// stands near its limit of lines. The view `filter-failed` changes one file of
// the work item whose inspection lapsed, names a filter for it whose program
// no machine holds, and draws the work item's Changes tab on the changes not
// staged: the file is listed, and the bar says that the filter failed and what
// to do. Its leave takes the filter and the change away, so every other view
// and the next appearance draw the worktree as the scene made it.
import { rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { git } from "./repositories";
import { app, listed, openLine } from "./screenshots-app";
import { AFTER_THE_INSPECTION, BY_HAND, LAPSED, WORK_ITEMS } from "./screenshots-scene";
import { put } from "./submodule-worktrees";

/** The view this file draws. */
export type FilterView = "filter-failed";

const LAPSED_ID = WORK_ITEMS.findIndex(({ title }) => title === LAPSED) + 1;
/** The filter and its program, an invented example. */
const [DRIVER, PROGRAM] = ["secrets", "hide-secrets"];

/** The folder of the work item's worktree, and the file of the repository's git folder that names the filter for the changed file. */
async function places(): Promise<{ worktree: string; attributes: string }> {
  const lapsed = (await listed()).workItems.find(({ id }) => id === LAPSED_ID);
  if (lapsed === undefined) throw new Error(`the daemon lists no work item ${LAPSED}`);
  return { worktree: lapsed.worktree, attributes: join(git(lapsed.worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim(), "info", "attributes") };
}

/** Has the open tab show one source, picked as a person picks it. */
async function shows(source: "branch" | "unstaged"): Promise<void> {
  await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = ${JSON.stringify(source)}; chooser.dispatchEvent(new Event("change")); })()`);
}

/** The way to the front and back of the view. */
export const filterViews: { show: Record<FilterView, () => Promise<void>>; leave: Record<FilterView, () => Promise<void>> } = {
  show: {
    "filter-failed": async () => {
      const { worktree, attributes } = await places();
      writeFileSync(join(worktree, AFTER_THE_INSPECTION), BY_HAND[AFTER_THE_INSPECTION] ?? "");
      put(dirname(attributes), basename(attributes), `${AFTER_THE_INSPECTION} filter=${DRIVER}\n`);
      git(worktree, "config", `filter.${DRIVER}.clean`, PROGRAM);
      await openLine(LAPSED_ID);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(LAPSED)}`, `the view of ${LAPSED}`);
      await app.click("#place-tabs .tab.changes .label");
      await app.until(`document.querySelector("#changes .changes-bar select")`, "the lapsed work item's Changes tab");
      await shows("unstaged");
      await app.until(`document.querySelector("#changes .changes-says")?.textContent.includes("clean filter '${DRIVER}' failed") && document.querySelector('#changes [data-path="${AFTER_THE_INSPECTION}"] .cm-line.diff-added')`, "the changed file with its lines, under the bar's sentence on the filter that failed");
    },
  },
  leave: {
    "filter-failed": async () => {
      const { worktree, attributes } = await places();
      rmSync(attributes);
      git(worktree, "config", "--remove-section", `filter.${DRIVER}`);
      git(worktree, "checkout", "--quiet", "--", AFTER_THE_INSPECTION);
      await shows("branch");
      await app.until(`document.querySelector("#changes .changes-bar select")?.value === "branch"`, "the lapsed work item's Changes tab back on its branch");
      // The view `lapsed` finds the sheet in front, as a view opened for the first time shows it.
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the lapsed work item's sheet in front again");
    },
  },
};
