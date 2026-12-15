// layer: daemon
// A ready worktree through a running daemon (`src/daemon/ready-worktree.ts`
// as the root wires it): the switch a client's `setRepository` turns, the
// repository the lists carry with its ready worktree, the Machine dialog's
// count of the worktrees that stand, a creation's block of ports apart from
// the ready worktree's, and the turn-off. Each repository holds a
// `.worktreeinclude` and no `.worktreesetup`, so no setup command runs and no
// case starts a pane or a pty: the command's run, its turn and every other
// arm of the keeper stand in `ready-worktree.test.ts`.
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { MachineReader } from "../src/daemon/machine";
import { READY_REASON, noSetupSays } from "../src/daemon/ready-worktree";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { READING } from "./daemon-machine-cases";
import { answerTo, archivePlanOf, restorePlanOf } from "./daemon-archive-cases";
import { FIRST_BLOCK, NONE_RUNNING, SECOND_BLOCK, cleanups, client, daemon } from "./daemon-run";
import { withWorkItem } from "./daemon-work-items-cases";
import { commitFile, git, temporaryClone, temporaryRepository } from "./repositories";

/** A repository whose `.gitignore` ignores `.env`, holding the ignored `.env` and a `.worktreeinclude` that names it, and a run folder beside it; a clone of a remote's `main` where `cloned` says so. */
function includeOnly(cloned = false) {
  const made = cloned ? temporaryClone() : temporaryRepository();
  cleanups.push(made.remove);
  writeFileSync(join(made.repo, ".gitignore"), ".env\n");
  git(made.repo, "add", ".gitignore");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  writeFileSync(join(made.repo, ".env"), "KEY=main\n");
  writeFileSync(join(made.repo, ".worktreeinclude"), ".env\n");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { ...made, runDir };
}

/** The linked worktrees git lists, each with the reason of its lock, or null where it holds none. */
const linked = (repo: string): [string, string | null][] =>
  git(repo, "worktree", "list", "--porcelain")
    .trim()
    .split("\n\n")
    .slice(1)
    .map((block) => [block.split("\n")[0]!.slice("worktree ".length), block.split("\n").find((line) => line.startsWith("locked "))?.slice("locked ".length) ?? null]);

/** A daemon on the repository with keeping turned on, and its client, once the ready worktree is ready. */
async function keptReady(made: ReturnType<typeof includeOnly>) {
  const { daemon: d, url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  c.send({ type: "setRepository", requestId: 2, id: 1, keepReady: { setupCommand: null } });
  await c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.state === "ready");
  return Object.assign(c, { d });
}

/** Waits for the lists that carry the repository's ready worktree ready at `commit`. */
const readyAt = (c: Awaited<ReturnType<typeof keptReady>>, commit: string) => c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.state === "ready" && m.repositories[0].readyWorktree.commit === commit);

describe("a ready worktree through the daemon", () => {
  it("is kept once a client turns keeping on, carried with its repository in the lists, counted among the worktrees that stand with its size, held apart from a creation's block, and removed once keeping is turned off", async () => {
    const made = includeOnly();
    const machine: MachineReader = { read: () => READING, memoryOf: () => Promise.resolve(new Map()), sizeOf: () => Promise.resolve(2_048) };
    const { url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root, machine, now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, keepReady: { setupCommand: null } });
    await c.message("done", (m) => m.requestId === 2);
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const listed = await c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.state === "ready");
    expect(listed.repositories[0]?.readyWorktree).toEqual({ command: null, state: "ready", commit: head, why: null, since: 1234 });
    const [[ready, lock] = []] = linked(made.repo);
    expect(lock).toBe(READY_REASON);
    const counted = await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes !== null);
    expect([counted.machine.worktrees.standing, counted.machine.worktrees.perWorktreeBytes]).toEqual([1, 2_048 * 1024]);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", cols: 80, rows: 24 });
    const created = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 3));
    // The ready worktree took the first block when it was made, so the work item takes the next.
    expect([created.workItem.ports, FIRST_BLOCK]).toEqual([SECOND_BLOCK, FIRST_BLOCK]);
    // The work item's measure has landed once the machine counts both, so the count after the removal is the keeper's own.
    await c.message("machine", (m) => m.machine.worktrees.standing === 2);
    c.messages.length = 0;
    c.send({ type: "setRepository", requestId: 4, id: 1, keepReady: null });
    await c.message("done", (m) => m.requestId === 4);
    await c.message("inbox", (m) => m.repositories[0]?.readyWorktree === null);
    await c.message("machine", (m) => m.machine.worktrees.standing === 1);
    await c.until(() => (linked(made.repo).every(([folder]) => folder !== ready) ? true : undefined));
    expect(linked(made.repo)).toEqual([[created.workItem.worktree, null]]);
  });

  it("makes the ready worktree again at a plan and after a creation once the base moved, and removes it with the repository", async () => {
    const made = includeOnly();
    const c = await keptReady(made);
    const planned = commitFile(made.repo, "planned.txt");
    c.send({ type: "planWorkItem", requestId: 3, repo: made.repo, title: "Probe" });
    await readyAt(c, planned);
    const created = commitFile(made.repo, "created.txt");
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Fix the login bug", cols: 80, rows: 24 });
    const answer = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 4));
    await readyAt(c, created);
    expect(linked(made.repo).map(([, lock]) => String(lock)).sort()).toEqual(["null", READY_REASON]);
    c.send({ type: "removeRepository", requestId: 5, id: 1, workItems: [answer.workItem.id], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 5);
    await c.until(() => (linked(made.repo).length === 1 ? true : undefined));
    expect(linked(made.repo)).toEqual([[answer.workItem.worktree, null]]);
  });

  it("makes the ready worktree again after a fetch moved the remote's default branch", async () => {
    const made = includeOnly(true);
    const c = await keptReady(made);
    const origin = join(made.base, "origin");
    const moved = commitFile(origin, "moved.txt");
    c.send({ type: "fetchBase", requestId: 3, repo: made.repo, base: "origin/main" });
    expect(await c.message("baseFetched", (m) => m.requestId === 3)).toMatchObject({ commit: moved, fetch: "fetched" });
    await readyAt(c, moved);
  });

  it("gives a restored work item a block apart from the ready worktree's", async () => {
    const made = includeOnly();
    const { c, workItem } = await withWorkItem({ ...made, base: made.base }, { runDir: made.runDir }, null);
    expect(workItem.ports).toEqual(FIRST_BLOCK);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, keepReady: { setupCommand: null } });
    await c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.state === "ready");
    const restore = await restorePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: null })).toMatchObject({ type: "done" });
    const listed = await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.ports !== null));
    expect(listed.workItems.find((item) => item.id === workItem.id)?.ports).toEqual(SECOND_BLOCK);
  });

  it("removes at its start a ready worktree that no file of the keeper names, as after the file was lost", async () => {
    const made = includeOnly();
    const first = await keptReady(made);
    const [[ready] = []] = linked(made.repo);
    // The first daemon closes before the next starts on the same run folder, whose keeper's file is then lost.
    await first.d.close();
    rmSync(join(made.runDir, READY_FILE));
    const { url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root });
    const c = await client(url);
    expect((await c.message("ready")).repositories[0]?.readyWorktree).toBeNull();
    await c.until(() => (linked(made.repo).length === 0 ? true : undefined));
    expect(existsSync(ready!)).toBe(false);
  });

  it("refuses keeping for a repository that holds neither setup file, and sets nothing else of the message", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, name: "Renamed", keepReady: { setupCommand: null } });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(noSetupSays(made.repo));
    // A setting after the refusal sends the lists, which carry the name the refusal left.
    c.send({ type: "setRepository", requestId: 3, id: 1, icon: "P" });
    const lists = await c.message("inbox", (m) => m.repositories[0]?.icon === "P");
    expect([lists.repositories[0]?.name, lists.repositories[0]?.readyWorktree]).toEqual(["project", null]);
  });
});
