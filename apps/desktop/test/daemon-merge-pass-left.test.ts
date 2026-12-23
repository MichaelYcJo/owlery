// layer: daemon
// A merge of the base that still stands under way once the crafter's pass on
// it ended at a usage limit, in the daemon's chain (#1738). Where git refuses
// to take it back over what the worktree holds, the chain stops at once and
// the merge is the person's: no press and no read of the watch takes back
// what the person resolved in it since. Where the take-back failed on a lock
// that another git held, the chain rests on the limit, no read of the watch
// takes the merge back meanwhile, and the start after the rest does. Every
// daemon runs on the fake adapter with the suite's stand-in for `gh`, on a
// copy of the world of `merge-pass-world.ts`. The states of the branch once a
// pass ended, on git alone, stand in `merge-pass-stages.test.ts`.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays, limitHoldsSays } from "../src/daemon/base-bring-up";
import { BASE, STORED_BASE, baseMoved } from "./bring-up-world";
import type { client } from "./chain-run";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { conflictingWork, handedCleared, machine, mergeUnderWay, mergesPrompt, resolves } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const handedWork = world(handedCleared);

type Client = Awaited<ReturnType<typeof client>>;
/** Asks the watch for a read, and waits until the pull request carries `held`. */
const reads = async (c: Client, id: number, requestId: number, held: string): Promise<void> => {
  c.send({ type: "readLists", requestId });
  await c.until(() => (c.workItem(id)?.pullRequest?.held === held ? true : undefined));
};
/** What a start is refused with while the merge stands under way, with what the person is told of it. */
const refusal = (then: string): string => `A merge of ${STORED_BASE} that Owlery began stands under way in the worktree, so nothing starts. ${then}`;
const YOURS = refusal("Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again. Where git refuses to take it back over a file, run `git add` on each file it names first.");
const WAITS = refusal("Owlery takes it back once the usage limit the chain waits for lets the chain go on.");

/** The world's work item in conflict with its base, whose first merge pass does `ends` and is then ended by a limit, and whose later ones make the merge; `clock` is the daemon's. */
async function ended(ends: (cwd: string) => void, clock: { at: number } = { at: NOW }) {
  let limits = 1;
  return conflictingWork(
    cleanups,
    handedWork,
    (cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      if (limits === 0) return resolves(cwd);
      ends(cwd);
      return undefined;
    },
    { daemon: { machine, now: () => clock.at }, fake: { limitEnd: (prompt) => (mergesPrompt(prompt) && limits-- > 0 ? { status: "reached", used: 1, resetsAt: clock.at + 2 * 3_600_000, window: "five_hour" } : null) } },
  );
}

/** The path of the lock git takes on the worktree's index. */
const lockOf = (worktree: string): string => resolve(worktree, git(worktree, "rev-parse", "--git-path", "index.lock").trim());
/** Edits a resolution that was staged. */
const editsStaged = (cwd: string): void => {
  writeFileSync(join(cwd, "feature.txt"), "Half a resolution\n");
  git(cwd, "add", "--", "feature.txt");
  writeFileSync(join(cwd, "feature.txt"), "More of it\n");
};

describe("a merge of the base that stands under way once a usage limit ended the pass on it (#1738)", () => {
  it.each([
    { state: "an edit of a resolution it staged", path: "feature.txt", edits: editsStaged },
    { state: "an unstaged edit of a merged file", path: "shared.txt", edits: (cwd: string) => writeFileSync(join(cwd, "shared.txt"), "The base's line\nThe crafter's line\n") },
  ])("stops the chain at once with git's words, and says on the pull request that the merge is the person's, where the limit ended the pass on $state, so git refuses to take the merge back", async ({ path, edits }) => {
    const w = await ended(edits);
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect([stopped.stages.map(({ kind, state }) => `${kind} ${state}`), stopped.says.includes(`the merge was still under way, and Owlery could not take it back: error: Entry '${path}' not uptodate. Cannot merge.`)]).toEqual([["fix-pass failed"], true]);
    await reads(c, w.a.id, 1, conflictSays(BASE, ["feature.txt"]));
    expect([w.crafted.length, mergeUnderWay(w.a.worktree), head(w.a.worktree), c.workItem(w.a.id)?.chain]).toEqual([1, true, w.at, stopped]);
  });

  it("keeps what the person resolved and staged in a merge git refused to take back: a press of a start and a read of the watch after the base moved are both refused with why, and the merge stands", async () => {
    const w = await ended(editsStaged);
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    const file = join(w.a.worktree, "feature.txt");
    const stands = (): unknown[] => [readFileSync(file, "utf8"), mergeUnderWay(w.a.worktree), c.workItem(w.a.id)?.chain];
    writeFileSync(file, "The person's resolution\n");
    git(w.a.worktree, "add", "--", "feature.txt");
    expect(await c.startChain(w.a.id)).toBe(YOURS);
    expect(stands()).toEqual(["The person's resolution\n", true, stopped]);
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    await reads(c, w.a.id, 1, YOURS);
    expect(stands()).toEqual(["The person's resolution\n", true, stopped]);
  });

  it("rests the chain where the take-back failed on a lock another git held, and the start after the rest takes the merge back, so the crafter makes it at a later read", async () => {
    const clock = { at: NOW };
    const w = await ended((cwd) => writeFileSync(lockOf(cwd), ""), clock);
    const c = await w.start();
    const rested = await c.chain(w.a.id, "rested");
    expect([rested.waits, mergeUnderWay(w.a.worktree)]).toEqual(["usage", true]);
    await reads(c, w.a.id, 1, limitHoldsSays(BASE, ["feature.txt"]));
    rmSync(lockOf(w.a.worktree));
    // The clock passes the reset, and a change of the share has the daemon read the hold again before its timer would.
    clock.at += 3 * 3_600_000;
    expect(await c.asked({ type: "setCaps", requestId: 2, usageHold: 80 })).toMatchObject({ type: "done" });
    await c.until(() => (c.workItem(w.a.id)?.chain?.atEnd === true ? true : undefined));
    expect([w.crafted.length, mergeUnderWay(w.a.worktree)]).toEqual([1, false]);
    c.send({ type: "readLists", requestId: 3 });
    await c.until(() => (c.workItem(w.a.id)?.chain?.stages.at(-1)?.kind === "pull-request" && c.workItem(w.a.id)?.chain?.state === "rested" ? true : undefined));
    expect([w.crafted.length, git(w.a.worktree, "merge-base", "--is-ancestor", w.moved, "HEAD"), w.pushed()]).toEqual([2, "", head(w.a.worktree)]);
  });

  it("takes back at no read of the watch a merge a lock left under way while the chain rests, and says that the start after the rest does, where the base moved to a commit git can merge", async () => {
    const w = await ended((cwd) => writeFileSync(lockOf(cwd), ""));
    const c = await w.start();
    const rested = await c.chain(w.a.id, "rested");
    rmSync(lockOf(w.a.worktree));
    baseMoved(w.made, w.remote, { "feature.txt": git(w.a.worktree, "show", "HEAD:feature.txt") });
    await reads(c, w.a.id, 1, WAITS);
    expect([mergeUnderWay(w.a.worktree), c.workItem(w.a.id)?.chain]).toEqual([true, rested]);
  });
});
