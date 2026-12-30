// layer: daemon
// A merge of the base that still stands under way once the crafter's pass on
// it ended, in the daemon's chain (#1738, #1875). The merge is taken back
// whatever the pass wrote in it, with a copy kept: the chain stops with the
// copy named where the pass made no merge, and rests on the limit where one
// that names its reset ended it. Where the take-back failed on a lock that
// another git held, the merge stands: where the chain stopped, it is the
// person's, and no press and no read of the watch takes back what the person
// resolved in it since, and where the chain rests on the limit, no read of
// the watch takes the merge back meanwhile, and the start after the rest
// does. Every
// daemon runs on the fake adapter with the suite's stand-in for `gh`, on a
// copy of the world of `merge-pass-world.ts`. The states of the branch once a
// pass ended, on git alone, stand in `merge-pass-stages.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LOSS_CHANGED_SAYS, UNFORCED_SAYS } from "../src/daemon/archive-delete";
import { limitHoldsSays } from "../src/daemon/base-bring-up";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { whyNoGit } from "../src/daemon/planted-gitlinks-kept";
import { mergeBase } from "../src/daemon/take-base";
import { BASE, STORED_BASE, TIP, baseMoved } from "./bring-up-world";
import type { client } from "./chain-run";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { conflictingWork, handedCleared, machine, mergeUnderWay, mergesPrompt, resolves } from "./merge-pass-world";
import { ready } from "./planted-repositories";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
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
const YOURS = refusal("Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again. The abort drops what the merge's files hold now, so first copy what you want to keep. Where git refuses to take it back over a file, run `git add` on each file it names first.");
const WAITS = refusal("Owlery takes it back once the usage limit the chain waits for lets the chain go on.");

/** The world's work item in conflict with its base, whose first merge pass does `ends` and is then ended by a limit, and whose later ones make the merge; `clock` is the daemon's. Where `resets` is false the limit names no reset, so the chain stops. */
async function ended(ends: (cwd: string) => void, clock: { at: number } = { at: NOW }, resets = true) {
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
    { daemon: { machine, now: () => clock.at }, fake: { limitEnd: (prompt) => (mergesPrompt(prompt) && limits-- > 0 ? { status: "reached", used: 1, resetsAt: resets ? clock.at + 2 * 3_600_000 : null, window: "five_hour" } : null) } },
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

/** Passes the reset of the limit the chain rests on, and sees no merge stand under way once the start after the rest ends, and the crafter make the merge at a read of the watch after it. */
async function handsOverAfterReset(w: Awaited<ReturnType<typeof ended>>, c: Client, clock: { at: number }): Promise<void> {
  // The clock passes the reset, and a change of the share has the daemon read the hold again before its timer would.
  clock.at += 3 * 3_600_000;
  expect(await c.asked({ type: "setCaps", requestId: 2, usageHold: 80 })).toMatchObject({ type: "done" });
  await c.until(() => (c.workItem(w.a.id)?.chain?.atEnd === true ? true : undefined));
  expect([w.crafted.length, mergeUnderWay(w.a.worktree)]).toEqual([1, false]);
  c.send({ type: "readLists", requestId: 3 });
  await c.until(() => (c.workItem(w.a.id)?.chain?.stages.at(-1)?.kind === "pull-request" && c.workItem(w.a.id)?.chain?.state === "rested" ? true : undefined));
  expect([w.crafted.length, git(w.a.worktree, "merge-base", "--is-ancestor", w.moved, "HEAD"), w.pushed()]).toEqual([2, "", head(w.a.worktree)]);
}

/** The clause that names the first copy kept of a work item on a stage stored as failed, for the path `feature.txt` or the one given. */
const named = (runDir: string, id: number, path = "feature.txt"): string => `; Owlery took back its merge of ${STORED_BASE} and keeps for the person a copy of what was written in it, at \`${path}\`, in \`${join(runDir, "taken-back", String(id), "1")}\``;

/** Each file under the folder a work item's one copy holds, `files` or `staged`, by its path, with its text. */
const copied = (runDir: string, id: number, folder: string): Record<string, string> => {
  const at = join(runDir, "taken-back", String(id), "1", folder);
  return existsSync(at) ? Object.fromEntries(readdirSync(at).map((name) => [name, readFileSync(join(at, name), "utf8")])) : {};
};

describe("a merge of the base that stands under way once the pass on it ended (#1738, #1875)", () => {
  it("takes back a merge whose staged resolution the pass edited again and made no merge of, and stops the chain with the copy of both texts named (A1)", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      if (w.crafted.length > 1) return resolves(cwd);
      editsStaged(cwd);
      return ["```aicd", "no-merge: the greetings disagree.", "```", ""].join("\n");
    });
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    const folder = join(w.runDir, "taken-back", String(w.a.id), "1");
    expect(stopped.says).toBe(`The fix pass of round 1 failed: the crafter's pass on the merge of \`${STORED_BASE}\` at ${w.moved.slice(0, 7)}, which stopped in conflict at \`feature.txt\`, ended so: the merge was still under way, and Owlery took it back and keeps for the person a copy of what was written in it, at \`feature.txt\`, in \`${folder}\`; the crafter's answer gives as its reason: the greetings disagree.`);
    expect([copied(w.runDir, w.a.id, "files"), copied(w.runDir, w.a.id, "staged")]).toEqual([{ "feature.txt": "More of it\n" }, { "feature.txt": "Half a resolution\n" }]);
    expect([mergeUnderWay(w.a.worktree), git(w.a.worktree, "status", "--porcelain"), head(w.a.worktree)]).toEqual([false, "", w.at]);
    // The next pass is told why the last one stopped, and no folder its commands cannot read.
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    c.send({ type: "readLists", requestId: 1 });
    await c.until(() => (w.crafted.length === 2 ? true : undefined));
    expect(w.crafted[1]).toContain("ended so: the merge was still under way, and Owlery took it back; the crafter's answer gives as its reason: the greetings disagree. Read why");
    expect(w.crafted[1]).not.toContain("taken-back");
  });

  it("leaves the merge, and the record of a repository the pass planted, as they stood where a person continues the chain while the merge stands under way (#314, S12)", async () => {
    const made = ready(cleanups);
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      made.plants(cwd, "vendor/x");
      return ["```aicd", "no-merge: the greetings disagree.", "```", ""].join("\n");
    });
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect([stopped.says.includes("ended with `vendor/x` in the worktree"), mergeUnderWay(w.a.worktree)]).toEqual([true, true]);
    expect(await c.startChain(w.a.id)).toBe(YOURS);
    expect([c.workItem(w.a.id)?.chain, mergeUnderWay(w.a.worktree), await whyNoGit(w.a.worktree), made.ran()]).toEqual([stopped, true, expect.stringContaining("`vendor/x` did not stand in the worktree"), false]);
    rmSync(join(w.a.worktree, "vendor"), { recursive: true });
    git(w.a.worktree, "merge", "--abort");
    expect([await c.startChain(w.a.id), existsSync(join(w.runDir, "inner-repositories", `${String(w.a.id)}.json`))]).toEqual(["done", false]);
  });

  it.each([
    { state: "an edit of a resolution it staged", files: { "feature.txt": "More of it\n" }, edits: editsStaged },
    { state: "an unstaged edit of a merged file", files: { "shared.txt": "The base's line\nThe crafter's line\n" }, edits: (cwd: string) => writeFileSync(join(cwd, "shared.txt"), "The base's line\nThe crafter's line\n") },
  ])("takes the merge back at once and rests the chain on the limit where the limit ended the pass on $state, and hands the merge over again at a read after the reset (A7)", async ({ files, edits }) => {
    const clock = { at: NOW };
    const w = await ended(edits, clock);
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    const c = await w.start();
    const rested = await c.chain(w.a.id, "rested");
    expect([rested.waits, rested.stages.map(({ kind, state }) => `${kind} ${state}`), mergeUnderWay(w.a.worktree), git(w.a.worktree, "status", "--porcelain"), head(w.a.worktree)]).toEqual(["usage", ["fix-pass failed"], false, "", w.at]);
    expect(copied(w.runDir, w.a.id, "files")).toEqual(files);
    const failure = rested.stages[0]?.failure ?? "";
    const clause = named(w.runDir, w.a.id, Object.keys(files)[0]);
    expect([failure.startsWith("the usage limit of System default was reached, and it resets "), failure.endsWith(clause), rested.says.includes("taken-back")]).toEqual([true, true, false]);
    await reads(c, w.a.id, 1, limitHoldsSays(BASE, ["feature.txt"]));
    await handsOverAfterReset(w, c, clock);
    // The stage names the copy after the rest too, and the next pass is told why the last one stopped without it.
    expect(c.workItem(w.a.id)?.chain?.stages[0]).toEqual(rested.stages[0]);
    expect([w.crafted[1]?.includes(`The chain's last pass stopped: ${failure.slice(0, -clause.length)}. Read why`), w.crafted[1]?.includes("taken-back")]).toEqual([true, false]);
  });

  it("takes the merge back at the next daemon's start where the daemon ended during the pass, with a copy of what the pass and the person wrote in it named on the stage the end cut, and goes on over a file the pass left outside the merge (A8)", async () => {
    let ends: Promise<void> | undefined;
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      if (ends !== undefined) return resolves(cwd);
      editsStaged(cwd);
      writeFileSync(join(cwd, "draft.txt"), "A draft\n");
      ends = w.close();
      return undefined;
    });
    await w.start();
    await until(() => (ends === undefined ? undefined : true), "the pass that closes the daemon");
    await ends;
    expect([mergeUnderWay(w.a.worktree), existsSync(join(w.runDir, "taken-back"))]).toEqual([true, false]);
    writeFileSync(join(w.a.worktree, "feature.txt"), "The person's own\n");
    const c = await w.start();
    // The chain goes on. The read of the pull request the daemon makes as it starts stores nothing where it ends while the chain runs, and the next is minutes away, so one is asked for once the chain rests.
    await c.until(() => (c.workItem(w.a.id)?.chain?.atEnd === true || w.crafted.length === 2 ? true : undefined));
    c.send({ type: "readLists", requestId: 1 });
    // It stops after the merge on the draft, which the crafter left. The chain the end cut reads as stopped too, with one stage, until the start takes it up.
    const stages = await c.until(() => {
      const chain = c.workItem(w.a.id)?.chain;
      return w.crafted.length === 2 && chain?.state === "stopped" && chain.stages.length > 1 ? chain.stages : undefined;
    });
    const cut = stages[0];
    expect(cut).toMatchObject({ kind: "fix-pass", state: "failed", failure: `${DAEMON_ENDED}${named(w.runDir, w.a.id)}`, endedAt: null });
    expect([copied(w.runDir, w.a.id, "files"), copied(w.runDir, w.a.id, "staged")]).toEqual([{ "feature.txt": "The person's own\n" }, { "feature.txt": "Half a resolution\n" }]);
    expect([w.crafted[1]?.includes(`The chain's last pass stopped: ${DAEMON_ENDED}. Read why`), w.crafted[1]?.includes("- `draft.txt`"), w.crafted[1]?.includes("taken-back")]).toEqual([true, true, false]);
  });

  it("refuses the start that took a merge back with a copy no stage of the chain can name, with the sentence that names it, and the next start goes on (#1875's H2)", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { stored: (item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }) });
    git(w.made.repo, "fetch", "--quiet", "origin");
    await mergeBase(w.a.worktree, w.a.branch, { name: STORED_BASE, commit: w.moved }, [w.trailer], {}, "leaves");
    writeFileSync(join(w.a.worktree, "feature.txt"), "The person's own\n");
    const c = await w.start();
    // The daemon reads the chain stored running as stopped until its start takes the chain up, so the wait is for what that start says.
    const stopped = await c.until(() => {
      const chain = c.workItem(w.a.id)?.chain;
      return chain?.state === "stopped" && chain.says !== "The daemon ended while the chain ran." ? chain : undefined;
    });
    expect([stopped.says, stopped.stages, mergeUnderWay(w.a.worktree)]).toEqual([`The chain did not start again after the daemon's end. Owlery took back its merge of \`${STORED_BASE}\` left under way in the worktree and keeps for the person a copy of what was written in it, at \`feature.txt\`, in \`${join(w.runDir, "taken-back", String(w.a.id), "1")}\`, and the chain can start again.`, [], false]);
    expect(await c.startChain(w.a.id)).toBe("done");
  });

  it("keeps the copies through an archive and a restore, names each in the loss of a delete, which then asks for the force, and removes them with the deleted work item alone (A11)", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (mergesPrompt(prompt)) editsStaged(cwd);
      return undefined;
    });
    const other = join(w.runDir, "taken-back", String(w.a.id + 100), "1");
    mkdirSync(other, { recursive: true });
    const c = await w.start();
    await c.chain(w.a.id, "stopped");
    const running = { panes: [], headless: [] };
    expect(await c.asked({ type: "archiveWorkItem", requestId: 2, id: w.a.id, running })).toMatchObject({ type: "done" });
    expect(await c.asked({ type: "restoreWorkItem", requestId: 3, id: w.a.id })).toMatchObject({ type: "done" });
    expect(copied(w.runDir, w.a.id, "files")).toEqual({ "feature.txt": "More of it\n" });
    c.send({ type: "readLoss", requestId: 4, id: w.a.id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === 4);
    const under = `taken-back/${String(w.a.id)}`;
    expect([loss.uncommitted, loss.untracked]).toEqual([[], [`${under}/1/files/feature.txt`, `${under}/1/staged/feature.txt`]]);
    const deletes = (requestId: number, stamp: string, force: boolean) => c.asked({ type: "deleteWorkItem", requestId, id: w.a.id, stamp, force, running });
    expect(await deletes(5, loss.stamp, false)).toMatchObject({ type: "error", message: UNFORCED_SAYS });
    // A copy made after the person read the loss is one they did not read.
    mkdirSync(join(w.runDir, under, "2", "files"), { recursive: true });
    writeFileSync(join(w.runDir, under, "2", "files", "later.txt"), "Later\n");
    expect(await deletes(6, loss.stamp, true)).toMatchObject({ type: "error", message: LOSS_CHANGED_SAYS });
    c.send({ type: "readLoss", requestId: 7, id: w.a.id });
    const { loss: read } = await c.message("workItemLoss", (m) => m.requestId === 7);
    expect(await deletes(8, read.stamp, true)).toMatchObject({ type: "done" });
    expect(readdirSync(join(w.runDir, "taken-back"))).toEqual([String(w.a.id + 100)]);
  });

  it("leaves no copy of a work item deleted while a merge of its pass is taken back, also one made once the delete was answered", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      editsStaged(cwd);
      // The text stands staged alone, so the copy of it needs no file of the worktree the delete removes.
      rmSync(join(cwd, "feature.txt"));
      return undefined;
    }, { fake: { delayMs: 20_000 } });
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    const c = await w.start();
    await c.until(() => (w.crafted.length === 1 ? true : undefined));
    // Git has read the staged text for the copy and is held until the delete is answered, and the delete removes no worktree before that read, so the take-back spans the delete's own removal of the copies.
    const bin = join(w.runDir, "..", "holding-bin");
    const [holds, goes] = [join(bin, "holds"), join(bin, "goes")];
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `PATH='${path}'\ncase "$1 $2 $3" in "worktree remove "*) while [ ! -e '${holds}' ] && [ -e "$0" ]; do sleep 0.02; done ;; "cat-file blob "*:*) ;; "cat-file blob "*) text=$(git "$@"; echo .); : > '${holds}'; while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done; printf %s "\${text%.}"; exit 0 ;; esac\nexec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => (writeFileSync(goes, ""), void (process.env.PATH = path)));
    c.send({ type: "readLoss", requestId: 4, id: w.a.id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === 4);
    const headless = [await c.until(() => c.workItem(w.a.id)?.chain?.stages[0]?.headlessId ?? undefined)];
    expect(await c.asked({ type: "deleteWorkItem", requestId: 5, id: w.a.id, stamp: loss.stamp, force: true, running: { panes: [], headless } })).toMatchObject({ type: "done" });
    const kept = join(w.runDir, "taken-back", String(w.a.id));
    expect([existsSync(w.a.worktree), existsSync(kept)]).toEqual([false, false]);
    writeFileSync(goes, "");
    await until(() => (logged.mock.calls.some(([line]) => String(line).includes(`in \`${join(kept, "1")}\``)) ? true : undefined), "the log that names the copy made after the delete");
    await until(() => (existsSync(kept) ? undefined : true), "the removal of the copy made after the delete");
  });

  it("leaves the copies where their repository is removed from Owlery and nothing on disk is", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => {
      if (mergesPrompt(prompt)) editsStaged(cwd);
      return undefined;
    });
    const c = await w.start();
    await c.chain(w.a.id, "stopped");
    expect(await c.asked({ type: "removeRepository", requestId: 2, id: c.workItem(w.a.id)?.repoId ?? 0, workItems: [w.a.id], running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect(copied(w.runDir, w.a.id, "files")).toEqual({ "feature.txt": "More of it\n" });
  });

  it("keeps what the person resolved and staged in a merge a lock left under way: a press of a start and a read of the watch after the base moved are both refused with why, and the merge stands (A10)", async () => {
    const w = await ended((cwd) => (editsStaged(cwd), writeFileSync(lockOf(cwd), "")), { at: NOW }, false);
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    rmSync(lockOf(w.a.worktree));
    const file = join(w.a.worktree, "feature.txt");
    const stands = (): unknown[] => [readFileSync(file, "utf8"), mergeUnderWay(w.a.worktree), c.workItem(w.a.id)?.chain];
    writeFileSync(file, "The person's resolution\n");
    git(w.a.worktree, "add", "--", "feature.txt");
    expect(await c.startChain(w.a.id)).toBe(YOURS);
    expect(stands()).toEqual(["The person's resolution\n", true, stopped]);
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    await reads(c, w.a.id, 1, `${TIP} ${YOURS}`);
    expect(c.workItem(w.a.id)?.pullRequest?.heldForPerson).toBe(true);
    expect(stands()).toEqual(["The person's resolution\n", true, stopped]);
  });

  it("rests the chain where the take-back failed on a lock another git held, and the start after the rest takes the merge back with a copy of what the pass wrote, so the crafter makes it at a later read", async () => {
    const clock = { at: NOW };
    const w = await ended((cwd) => (writeFileSync(join(cwd, "feature.txt"), "Half a resolution\n"), writeFileSync(lockOf(cwd), "")), clock);
    const c = await w.start();
    const rested = await c.chain(w.a.id, "rested");
    expect([rested.waits, mergeUnderWay(w.a.worktree)]).toEqual(["usage", true]);
    await reads(c, w.a.id, 1, limitHoldsSays(BASE, ["feature.txt"]));
    rmSync(lockOf(w.a.worktree));
    expect(copied(w.runDir, w.a.id, "files")).toEqual({});
    await handsOverAfterReset(w, c, clock);
    expect(copied(w.runDir, w.a.id, "files")).toEqual({ "feature.txt": "Half a resolution\n" });
  });

  it("takes back at no read of the watch a merge a lock left under way while the chain rests, and says that the start after the rest does, where the base moved to a commit git can merge", async () => {
    const w = await ended((cwd) => writeFileSync(lockOf(cwd), ""));
    const c = await w.start();
    const rested = await c.chain(w.a.id, "rested");
    rmSync(lockOf(w.a.worktree));
    baseMoved(w.made, w.remote, { "feature.txt": git(w.a.worktree, "show", "HEAD:feature.txt") });
    await reads(c, w.a.id, 1, `${TIP} ${WAITS}`);
    expect(c.workItem(w.a.id)?.pullRequest?.heldForPerson).toBeUndefined();
    expect([mergeUnderWay(w.a.worktree), c.workItem(w.a.id)?.chain]).toEqual([true, rested]);
  });
});
