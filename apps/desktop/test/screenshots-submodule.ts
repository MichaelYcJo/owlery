// The views of the screenshot run that show a submodule whose files changed
// (#2066, #2019), apart from ./screenshots-views.ts, which stands near its
// limit of lines. The view `submodule` puts a repository of its own into the
// worktree of the work item whose inspection lapsed, as a submodule the index
// names, changes two files inside it, and draws the work item's Changes tab
// on the changes not staged. A tag holds its one commit, so the commit is
// none a delete would lose. The view `submodule-delete` draws the same work
// item's delete dialog, which names the submodule and its files, and its
// leave takes the submodule away again, so every other view and the next
// appearance draw the worktree as the scene made it.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { git } from "./repositories";
import { app, lineInSight, listed, openLine } from "./screenshots-app";
import { LAPSED, WORK_ITEMS } from "./screenshots-scene";
import { commits, put } from "./submodule-worktrees";

/** The views this file draws. */
export type SubmoduleView = "submodule" | "submodule-delete";

const LAPSED_ID = WORK_ITEMS.findIndex(({ title }) => title === LAPSED) + 1;
/** The submodule's path, its files as its commit holds them, and as the view changes them. They are invented examples. */
const PATH = "vendor/icons";
const COMMITTED = { "avatar.svg": '<svg viewBox="0 0 64 64"/>\n', "README.md": "# Icons\n" };
const CHANGED = { "avatar.svg": '<svg viewBox="0 0 32 32"/>\n', "sizes/small.svg": '<svg viewBox="0 0 16 16"/>\n' };
const PLACE = `#changes .diff-file[data-path="${PATH}"]`;

/** The folder of the work item's worktree. */
async function worktree(): Promise<string> {
  const lapsed = (await listed()).workItems.find(({ id }) => id === LAPSED_ID);
  if (lapsed === undefined) throw new Error(`the daemon lists no work item ${LAPSED}`);
  return lapsed.worktree;
}

/** The ways to the front and back of the views. */
export const submoduleViews: { show: Record<SubmoduleView, () => Promise<void>>; leave: Partial<Record<SubmoduleView, () => Promise<void>>> } = {
  show: {
    submodule: async () => {
      const at = await worktree();
      const folder = join(at, PATH);
      for (const [path, text] of Object.entries(COMMITTED)) put(folder, path, text);
      git(folder, "init", "--quiet", "--initial-branch=main");
      commits(folder, "feat: draw the icons");
      git(folder, "tag", "v1.0.0");
      git(at, "-c", "advice.addEmbeddedRepo=false", "add", PATH);
      for (const [path, text] of Object.entries(CHANGED)) put(folder, path, text);
      await openLine(LAPSED_ID);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(LAPSED)}`, `the view of ${LAPSED}`);
      await app.click("#place-tabs .tab.changes .label");
      await app.until(`document.querySelector("#changes .changes-bar select")`, "the lapsed work item's Changes tab");
      await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); })()`);
      await app.until(`document.querySelector('${PLACE} .inside-lead') && [...document.querySelectorAll('${PLACE} .inside li')].map((row) => row.textContent).join() === "Modifiedavatar.svg,Addedsizes/small.svg"`, "the submodule's place with its two changed files");
    },
    "submodule-delete": async () => {
      await app.click(await lineInSight(LAPSED_ID), { button: "right" });
      await app.until(`document.querySelector('[role="menu"]')`, "the work item's menu");
      await app.evaluate(`(() => { for (const item of document.querySelectorAll('[role="menu"] [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Delete"); })()`);
      await app.click(`[role="menu"] [role="menuitem"][data-pressed-here]`);
      await app.until(`document.getElementById("delete-dialog").open && [...document.querySelectorAll("#delete-loss section")].some((section) => section.querySelector("h3").textContent === "1 submodule, which goes with the folder" && section.querySelector("li").textContent === ${JSON.stringify(PATH)})`, `the delete dialog of ${LAPSED}, which names the submodule`);
    },
  },
  leave: {
    "submodule-delete": async () => {
      await app.click("#delete-cancel");
      await app.until(`!document.getElementById("delete-dialog").open`, "the delete dialog closed");
      const at = await worktree();
      git(at, "reset", "--quiet");
      rmSync(join(at, PATH, ".."), { recursive: true });
      await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "branch"; chooser.dispatchEvent(new Event("change")); })()`);
      await app.until(`document.querySelector("#changes .changes-bar select")?.value === "branch"`, "the lapsed work item's Changes tab back on its branch");
      // The view `lapsed` finds the sheet in front, as a view opened for the first time shows it.
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the lapsed work item's sheet in front again");
    },
  },
};
