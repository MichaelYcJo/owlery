// layer: daemon
// A ready worktree through a running daemon (`src/daemon/ready-worktree.ts`
// as the root wires it): the switch a client's `setRepository` turns, the
// repository the lists carry with its ready worktree, the Machine dialog's
// count of the worktrees that stand, a creation's block of ports apart from
// the ready worktree's, the take of a creation from the form and a creation
// that takes none, and the turn-off. Each repository holds a
// `.worktreeinclude` and no `.worktreesetup`, so no setup command runs and no
// case starts a pane or a pty: the command's run, its turn and every other
// arm of the keeper stand in `ready-worktree.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { MachineReader } from "../src/daemon/machine";
import { READY_REASON, noSetupSays } from "../src/daemon/ready-worktree";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { COMMAND_CHANGED } from "../src/daemon/worktree-setup";
import { READING } from "./daemon-machine-cases";
import { answerTo, archivePlanOf, restorePlanOf } from "./daemon-archive-cases";
import { FIRST_BLOCK, NONE_RUNNING, SECOND_BLOCK, cleanups, client, daemon } from "./daemon-run";
import { withWorkItem } from "./daemon-work-items-cases";
import { readKeepings } from "./ready-file";
import { commitFile, git, temporaryClone, temporaryRepository } from "./repositories";
import { untilWorktreesHold, worktreesListed } from "./worktrees-listed";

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
const linked = (repo: string): [string, string | null][] => linkedIn(git(repo, "worktree", "list", "--porcelain"));

/** The same, for a poll that reads them while the daemon's git makes or removes one: nothing where that git changed the list as it was read (`worktrees-listed.ts`), so the poll reads again. */
const linkedMeanwhile = (repo: string): [string, string | null][] | undefined => {
  const listed = worktreesListed(repo);
  return listed === undefined ? undefined : linkedIn(listed);
};

/** The linked worktrees of what `git worktree list --porcelain` printed, each with the reason of its lock. */
const linkedIn = (listed: string): [string, string | null][] =>
  listed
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
    // A creation of a branch the person picked takes no ready worktree.
    git(made.repo, "branch", "picked");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", branch: "picked", cols: 80, rows: 24 });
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
    await untilWorktreesHold(made.repo, `worktree ${ready!}\n`, false, "the ready worktree's removal");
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
    // The base moved since the ready worktree was made, so the creation took none.
    expect([answer.workItem.setup?.takenReady, git(answer.workItem.worktree, "rev-parse", "HEAD").trim()]).toEqual([undefined, created]);
    await readyAt(c, created);
    expect(linked(made.repo).map(([, lock]) => String(lock)).sort()).toEqual(["null", READY_REASON]);
    c.send({ type: "removeRepository", requestId: 5, id: 1, workItems: [answer.workItem.id], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 5);
    await c.until(() => (linkedMeanwhile(made.repo)?.length === 1 ? true : undefined));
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
    await c.until(() => (linkedMeanwhile(made.repo)?.length === 0 ? true : undefined));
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

  it("gives a creation from the form the ready worktree, moved to the creation's folder with its setup and its block, starts no pane, and keeps a new ready one; the setup reads taken ready at the next daemon's start", async () => {
    const made = includeOnly();
    const c = await keptReady(made);
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const [[ready] = []] = linked(made.repo);
    c.messages.length = 0;
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", cols: 80, rows: 24 });
    const created = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 3));
    const worktree = join(made.root, "project", "fix-the-login-bug");
    expect(created.workItem).toMatchObject({ worktree, baseCommit: head, baseBranch: "main", branch: null, ports: FIRST_BLOCK });
    expect(created.workItem.setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: null, paneId: null, state: "succeeded", exitCode: null, failure: null, startedAt: expect.any(Number), endedAt: expect.any(Number), takenReady: true });
    expect([created.session, existsSync(ready!), readFileSync(join(worktree, ".env"), "utf8")]).toEqual([null, false, "KEY=main\n"]);
    // The creation said the take was done before it answered, so the keeper's file names none.
    expect(readKeepings(made.runDir).keepings.get(made.repo)?.taking).toBeNull();
    // After the take the keeper keeps a new ready worktree beside the work item's.
    await readyAt(c, head);
    expect(linked(made.repo).map(([folder, lock]) => `${String(folder === worktree)} ${String(lock)}`).sort()).toEqual([`false ${READY_REASON}`, "true null"]);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).sessions).toEqual([]);
    await c.d.close();
    const { url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root });
    const later = await client(url);
    expect((await later.message("ready")).workItems[0]?.setup?.takenReady).toBe(true);
  });

  it("gives the ready worktree to the first of two creations sent together, and the second makes its worktree as before with the next block", async () => {
    const made = includeOnly();
    const c = await keptReady(made);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "First", cols: 80, rows: 24 });
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Second", cols: 80, rows: 24 });
    const answers = await c.until(() => {
      const found = c.messages.filter((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated");
      return found.length === 2 ? found.sort((a, b) => a.requestId - b.requestId) : undefined;
    });
    expect(answers.map(({ workItem }) => [workItem.title, workItem.setup?.takenReady, workItem.ports])).toEqual([
      ["First", true, FIRST_BLOCK],
      ["Second", undefined, SECOND_BLOCK],
    ]);
  });

  it("makes the creation's worktree as before where git refuses the take's move, as of a ready worktree whose folder was removed by hand, and keeps a new ready one", async () => {
    const made = includeOnly();
    const c = await keptReady(made);
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const [[ready] = []] = linked(made.repo);
    rmSync(ready!, { recursive: true, force: true });
    c.messages.length = 0;
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", cols: 80, rows: 24 });
    const created = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 3));
    const worktree = join(made.root, "project", "fix-the-login-bug");
    expect([created.workItem.worktree, created.workItem.setup?.takenReady, created.workItem.setup?.copied, git(worktree, "rev-parse", "HEAD").trim()]).toEqual([worktree, undefined, [".env"], head]);
    await readyAt(c, head);
    await untilWorktreesHold(made.repo, `worktree ${ready!}\n`, false, "the ready worktree's removal");
    expect(linked(made.repo).map(([folder, lock]) => `${String(folder === worktree)} ${String(lock)}`).sort()).toEqual([`false ${READY_REASON}`, "true null"]);
  });

  it("takes none for a creation shown another command than the ready setup ran, which makes its worktree as before", async () => {
    const made = includeOnly();
    const c = await keptReady(made);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", setupCommand: "pnpm install\n", cols: 80, rows: 24 });
    const created = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 3));
    expect([created.workItem.setup?.takenReady, created.workItem.setup?.failure, linked(made.repo).filter(([, lock]) => lock === READY_REASON).length]).toEqual([undefined, COMMAND_CHANGED, 1]);
  });
});
