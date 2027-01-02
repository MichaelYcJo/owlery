// The views of the screenshot run that show the path of a work item under
// its approval line (#724): `path`, the short form of a long path, and
// `path-every`, every step of it with one step's record open in the sheet,
// and `path-waits`, a short path with a question, its answer on the joint
// after it, and what the build waits for now. The last is of the work item
// whose build waits (./screenshots-wait.ts), whose records the scene holds.
// The work item at review holds no records in the scene. The first of
// those two views puts a branch with the records of a long work on it
// (./path-scene.ts, `longPath`), and `path-every` takes it back, so the views
// drawn after them find the work item as the scene made it. The commits are
// made once a run.
import { longPath, pathScene } from "./path-scene";
import { branchOf, git } from "./repositories";
import { app, listed, openLine, place, WAITS_ID } from "./screenshots-app";
import { AT_REVIEW, WAITED_ISSUES, WAITS, WAITS_ASKED, WORK_ITEMS } from "./screenshots-scene";

/** The views this file draws. */
export type PathView = "path" | "path-every" | "path-waits";

const ID = WORK_ITEMS.findIndex(({ title }) => title === AT_REVIEW) + 1;
const STRIP = "#view-detail .approval .path-strip";
const nodes = (count: number): string => `document.querySelectorAll("${STRIP} > .path-nodes > .path-node").length === ${String(count)}`;

/** Whether the lists the page holds say of the work item what the head with the records does, or, for none, what the scene's own does. The path is read at the branch's head as it stands, which the lists name a moment later. */
const listsSay = (rounds: "4 rounds" | "Not started"): string => `document.querySelector('${place("proofer")} .note')?.textContent === "${rounds}"`;

/** The worktree of the work item, the head the scene gave its branch, and the head with the records. */
let made: { worktree: string; records: string; before: string; after: string } | undefined;

/** Puts the records of the long work on the work item's branch, and answers its worktree, the directory of the records and both heads. */
export async function withRecords(): Promise<NonNullable<typeof made>> {
  if (made === undefined) {
    const item = (await listed()).workItems.find(({ title }) => title === AT_REVIEW);
    if (!item?.baseCommit) throw new Error(`the daemon lists no work item ${AT_REVIEW} with its base commit`);
    const head = (): string => git(item.worktree, "rev-parse", "HEAD").trim();
    const before = head();
    const workItem = "1795396372-sort-the-history-by-date";
    longPath(pathScene(item.worktree, { workItem, branch: branchOf(item), base: item.baseCommit }), "Sort by the day it began or ended?", "The day it ended");
    made = { worktree: item.worktree, records: `agentory/threads/${workItem}`, before, after: head() };
  }
  git(made.worktree, "reset", "--quiet", "--hard", made.after);
  return made;
}

/** The way to the front of each of these views, and back. */
export const pathViews: { show: Record<PathView, () => Promise<void>>; leave: Partial<Record<PathView, () => Promise<void>>> } = {
  show: {
    path: async () => {
      await withRecords();
      await openLine(ID);
      await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(AT_REVIEW)} && ${nodes(9)} && ${listsSay("4 rounds")}`, `the short form of the path of ${AT_REVIEW}`);
      await app.evaluate(`document.querySelector("#view-detail .approval").scrollIntoView({ block: "start" })`);
    },
    "path-every": async () => {
      await app.click(`${STRIP} > .path-every`);
      await app.until(nodes(16), `every step of the path of ${AT_REVIEW}`);
      await app.click(`${STRIP} > .path-nodes > .path-node:nth-child(12) > .press`);
      await app.until(`!document.getElementById("back").hidden && document.querySelector("#back .stage .record-text")`, "the record of the third review in the sheet");
      await app.evaluate(`document.querySelector("#view-detail .approval").scrollIntoView({ block: "start" })`);
    },
    "path-waits": async () => {
      await openLine(WAITS_ID);
      const drawn = ["Plan 1 phase", `${WAITS_ASKED.asks} ${String(WAITS_ASKED.answer)}`, `Waits for #${String(WAITED_ISSUES[0])} and 1 more`];
      await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(WAITS)} && JSON.stringify([...document.querySelectorAll("${STRIP} > .path-nodes > .path-node")].map((node) => node.querySelector(".path-says").textContent)) === ${JSON.stringify(JSON.stringify(drawn))}`, `the path of ${WAITS}, which ends in its wait`);
      await app.evaluate(`document.querySelector("#view-detail .approval").scrollIntoView({ block: "start" })`);
    },
  },
  leave: {
    "path-every": async () => {
      if (made === undefined) return;
      // The view keeps what a person opened in the path, and the next drawing of `path` is of the short form.
      await app.click(`${STRIP} > .path-every`);
      await app.until(nodes(9), `the short form of the path of ${AT_REVIEW} again`);
      git(made.worktree, "reset", "--quiet", "--hard", made.before);
      await app.until(`document.querySelector("${STRIP} .path-node") === null && ${listsSay("Not started")}`, `${AT_REVIEW} with no records again`);
    },
  },
};
