// layer: daemon
// The archive that keeps the folder, the restore of such a work item
// (`src/daemon/daemon-archive.ts`) and the delete of a work item
// (`src/daemon/daemon-work-items.ts`): the headless sessions each ends, what
// a delete would lose, and the refusals that keep a delete from losing work.
// Each work item is created with no kind of pane, so no case starts one: the
// cases whose archive or delete meets a running pane stand in
// `daemon-work-items-archive-panes.test.ts`. The archive that removes the
// folder stands in `daemon-archive.test.ts`, and the refusals the archive,
// the restore and the delete decide from what they read
// (`src/daemon/archive-delete.ts`) are called in `archive-delete.test.ts`.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent. The other cases of the group "what a person sets on a
// work item" stand in `daemon-work-items.test.ts`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { LOSS_CHANGED_SAYS } from "../src/daemon/archive-delete";
import { createWorktree } from "../src/daemon/worktrees";
import { readLoss } from "../src/daemon/worktree-loss";
import { branchOf, commitFile, git, writeStore } from "./repositories";
import { FIRST_BLOCK, SECOND_BLOCK, daemon, client, heldGit, logged, READ_OF_THE_BRANCHES, NONE_RUNNING, PROOFER, sentBehind, startedWith } from "./daemon-run";
import { heldHook, repository, withWorkItem, settled, lossOf } from "./daemon-work-items-cases";
import { pause, until } from "./waits";

describe("what a person sets on a work item", () => {
  it("stops a working headless session of a work item it archives, where the archive names it: the session failed, says that it ended when the work item was archived, and stays listed with the answers of the others after a restore", async () => {
    const made = repository();
    let stopped = 0;
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    // The prompt "Quick?" is answered at once, and any other after a minute.
    const roleAdapter: RoleAdapter = { name: slow.name, features: slow.features, notice: slow.notice, start: async (options, listener) => { const run = await (startedWith(options) === "Quick?" ? quick : slow).start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter }, null);
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const finished = (await c.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A session started since you looked. Read it again." });
    expect(stopped).toBe(0);
    c.send({ type: "archiveWorkItem", requestId: 4, id: workItem.id, running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (stopped === 1 ? true : undefined));
    const failed = { ...headless, state: "failed", error: "ended when the work item was archived", stopped: "request" };
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toEqual(failed);
    c.send({ type: "restoreWorkItem", requestId: 5, id: workItem.id });
    await c.message("done", (m) => m.requestId === 5);
    const after = await (await client(url)).message("ready");
    expect([after.workItems.map((w) => w.id), after.archived, after.headless]).toEqual([[workItem.id], [], [finished, failed]]);
  });

  it("archives a work item with no running session at once, answers a second archive and a restore of a work item that is not archived with no inbox, and keeps the archive after the daemon starts again", async () => {
    const made = repository();
    const { c, runDir, workItem } = await withWorkItem(made, { now: () => 77 }, null);
    await settled(c);
    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 1, id: workItem.id });
    expect(await c.message("done")).toEqual({ type: "done", requestId: 1 });
    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: NONE_RUNNING });
    await c.message("inbox", (m) => m.archived.length === 1);
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    // An inbox for either request that changed nothing would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["done", "done", "inbox", "done", "error"]);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    const ready = await (await client(later.url)).message("ready");
    expect([ready.workItems, ready.archived.map((w) => [w.id, w.archivedAt])]).toEqual([[], [[workItem.id, 77]]]);
  });

  it("waits at its close for the read of the branch a restore asks for", async () => {
    const made = repository();
    // The reads of the counts come once, at the hello, so the read of the branches the case holds is the restore's.
    const { daemon: d, c, workItem } = await withWorkItem(made, { commitPollMs: 600_000 }, null);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    c.send({ type: "restoreWorkItem", requestId: 2, id: workItem.id });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that did not wait for the read would resolve within it.
    await pause(300, "a close that did not wait for the read");
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("reads git for no archived work item, at a hello among them, and reads a restored work item's branch at once", async () => {
    const made = repository();
    // The reads follow one another a minute apart, so a count that moves here moved at a hello or at the restore.
    const { c, url, workItem } = await withWorkItem(made, { commitPollMs: 60_000 }, null);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    commitFile(workItem.worktree, "work.txt");
    const ready = await (await client(url)).message("ready");
    expect(ready.archived.map((w) => [w.id, w.newCommits])).toEqual([[workItem.id, 0]]);
    c.send({ type: "restoreWorkItem", requestId: 2, id: workItem.id });
    const read = await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    expect(read.workItems[0]?.commits?.map((commit) => commit.subject)).toEqual(["add work.txt"]);
  });

  const CHANGED = "What the delete would remove has changed. Read it again.";
  /** Every file under a folder, by its path from the folder, without the worktree's own `.git`. */
  const pathsIn = (folder: string): string[] =>
    (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
      .filter((path) => path !== ".git")
      .sort();

  it("answers a `readLoss` with what a delete of the work item would lose, as git reads it then, and one that names no work item it holds with an error", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    c.send({ type: "readLoss", requestId: 1, id: workItem.id });
    const answer = await c.message("workItemLoss", (m) => m.requestId === 1);
    expect(answer).toEqual({ type: "workItemLoss", requestId: 1, id: workItem.id, loss: await readLoss(made.repo, workItem.branch, workItem.worktree) });
    expect(answer.loss).toMatchObject({ branch: workItem.branch, worktree: workItem.worktree, untracked: ["untracked.txt"] });
    c.send({ type: "readLoss", requestId: 2, id: 9 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no work item 9" });
    // The read changed nothing, and told no other client anything.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["workItemLoss", "error", "error"]);
  });

  it("deletes a work item with no branch yet and one on a branch Owlery did not make, and removes no branch: the first's loss names the commit only its worktree holds, which a forced delete loses, and the second's names none, since the branch that stays holds its commit", async () => {
    const made = repository();
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const { repo: _none, ...none } = await createWorktree({ folder: made.repo, title: "No branch yet", root: made.root });
    git(made.repo, "branch", "--quiet", "picked");
    const { repo: _picked, ...picked } = await createWorktree({ folder: made.repo, title: "Picked", root: made.root, branch: "picked" });
    commitFile(picked.worktree, "picked.txt");
    writeStore(runDir, made.repo, [
      { id: 1, title: "No branch yet", createdAt: 1, ...none },
      { id: 2, title: "Picked", createdAt: 1, ...picked },
    ]);
    // The `ready` waits for the first read, and the next is a minute away.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, readyWaitMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    // The commit is made after that read, so no read makes the work item's branch at it before the delete: the state a commit made in the worktree is in until the next read.
    const lone = commitFile(none.worktree, "lone.txt");
    const loss = await lossOf(c, 1);
    expect(loss).toMatchObject({ branch: null, worktree: none.worktree, commits: [{ hash: git(made.repo, "rev-parse", "--short", lone).trim(), subject: "add lone.txt" }], commitCount: 1 });
    c.send({ type: "deleteWorkItem", requestId: 1, id: 1, stamp: loss.stamp, force: true, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    const kept = await lossOf(c, 2);
    expect(kept).toMatchObject({ branch: null, worktree: picked.worktree, commits: [], commitCount: 0 });
    c.send({ type: "deleteWorkItem", requestId: 2, id: 2, stamp: kept.stamp, force: false, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 2);
    expect([existsSync(none.worktree), existsSync(picked.worktree), git(made.repo, "branch", "--format=%(refname:short)").trim().split("\n").sort()]).toEqual([false, false, ["main", picked.branch]]);
  });

  it("frees the block of a work item a delete takes out of the store, which the next creation takes, and leaves the block of the work item that stays where it was (S6)", async () => {
    const made = repository();
    const { c } = await withWorkItem(made, {}, null);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Second", cols: 80, rows: 24 });
    const second = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect(second.ports).toEqual(SECOND_BLOCK);
    const loss = await lossOf(c, 1);
    c.send({ type: "deleteWorkItem", requestId: 2, id: 1, stamp: loss.stamp, force: true, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Third", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem.ports).toEqual(FIRST_BLOCK);
    const ready = await c.message("inbox", (m) => m.workItems.some((w) => w.title === "Third"));
    expect(ready.workItems.map((w) => [w.title, w.ports])).toEqual([["Second", SECOND_BLOCK], ["Third", FIRST_BLOCK]]);
  });

  it("keeps the block of an archived work item, which no creation takes, and frees the blocks of a removed repository's work items, the archived among them, for the next creation (Scope item 2)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    expect(workItem.ports).toEqual(FIRST_BLOCK);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Second", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.ports).toEqual(SECOND_BLOCK);
    // A removal that deletes nothing: the worktrees and their branches stay on disk, and the store holds neither work item after.
    c.send({ type: "removeRepository", requestId: 3, id: second.workItem.repoId, workItems: [workItem.id, second.workItem.id], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Third", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 4)).workItem.ports).toEqual(FIRST_BLOCK);
  });

  it("reads the loss once more only after the headless runs the delete stopped have ended, so a file a run wrote as it ended refuses the delete", async () => {
    const made = repository();
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The run writes a file into the work item's folder as it ends, a moment after its stop.
    const roleAdapter: RoleAdapter = {
      name: inner.name,
      features: inner.features, notice: inner.notice,
      start: async (options, listener) => {
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: async () => {
            await run.stop();
            // A wait that measures time on purpose: the stopped run writes into its folder a moment after its stop, as a process that ends late does.
            await pause(300, "a stopped run's late write");
            if (existsSync(options.cwd)) writeFileSync(join(options.cwd, "late.txt"), "late\n");
          },
        };
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem(made, { roleAdapter }, null);
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and a delete waits only for the end of a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [], headless: [headless.id] } });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect(readFileSync(join(workItem.worktree, "late.txt"), "utf8")).toBe("late\n");
  });

  it("goes on with a delete past a headless run whose end it waited for in vain: only a pane that outlives the wait refuses it", async () => {
    const made = repository();
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The run never says it has ended.
    const roleAdapter: RoleAdapter = { name: inner.name, features: inner.features, notice: inner.notice, start: async (options, listener) => { await inner.start(options, listener); return { stop: () => new Promise<void>(() => {}), answer: () => {} }; } };
    const { daemon: d, c, workItem } = await withWorkItem(made, { roleAdapter, endWaitMs: 300 }, null);
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and a delete waits only for the end of a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 2);
    expect(existsSync(workItem.worktree)).toBe(false);
  });

  it("leaves the removal of a changed worktree to git where the delete is not forced: git refuses to remove a file that arrived after the daemon's last read, its sentence is the answer, and the work item stays listed with its folder and its branch", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made, {}, null);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.until(() => (held.waiting() ? true : undefined));
    writeFileSync(join(workItem.worktree, "arrived.txt"), "after the last read\n");
    held.release();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toContain("contains modified or untracked files, use --force to delete it");
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), readFileSync(join(workItem.worktree, "arrived.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], "after the last read\n", `+ ${workItem.branch}`]);
  });

  it("deletes an archived work item, and takes a work item whose repository's folder is gone off the lists with nothing removed on disk", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made, {}, null);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.archived, after.sessions, existsSync(workItem.worktree), git(made.repo, "branch", "--list", "owlery/*")]).toEqual([[], [], [], false, ""]);

    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Its repository goes", cols: 80, rows: 24 });
    const left = await c.message("workItemCreated", (m) => m.requestId === 3);
    writeFileSync(join(left.workItem.worktree, "untracked.txt"), "kept\n");
    rmSync(made.repo, { recursive: true });
    const unreachable = await lossOf(c, left.workItem.id);
    expect(unreachable).toMatchObject({ branch: null, worktree: null, untracked: [], unreachable: true });
    // Nothing is named as lost, so the delete needs no force, and removes no file.
    c.send({ type: "deleteWorkItem", requestId: 4, id: left.workItem.id, stamp: unreachable.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
    expect(pathsIn(left.workItem.worktree)).toEqual(["README.md", "untracked.txt"]);
  });

  /** A work item with a file staged by hand and its person's commit under way, which a hook of the repository holds: the hook then lets it be made, or refuses it. */
  async function committing(options: Parameters<typeof withWorkItem>[1] = {}) {
    const made = repository();
    const stood = await withWorkItem(made, options, null);
    const { c, workItem } = stood;
    writeFileSync(join(workItem.worktree, "by-hand.txt"), "By hand\n");
    git(workItem.worktree, "add", "by-hand.txt");
    const hook = heldHook(made, "pre-commit");
    c.send({ type: "commitStaged", requestId: 1, workItemId: workItem.id, message: "By hand" });
    await hook.reached();
    return { ...stood, made, ends: hook.ends };
  }
  const deletes = (requestId: number, id: number, stamp: string) => ({ type: "deleteWorkItem", requestId, id, stamp, force: true, running: NONE_RUNNING });

  it.each([
    ["committed, and removes nothing until the person read that commit", 0],
    ["left as it stood, and removes what the person read", 1],
  ] as const)("waits for the person's commit under way before a delete reads again what is lost, finds the work %s (#2198 S9)", async (_what, code) => {
    const { c, daemon: d, made, workItem, ends } = await committing();
    expect(await sentBehind(d, c, workItem.worktree, deletes(2, workItem.id, (await lossOf(c, workItem.id)).stamp))).toBe("waits");
    expect(existsSync(workItem.worktree)).toBe(true);
    ends(code);
    const answer = await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 2));
    expect(c.messages.some((m) => "requestId" in m && m.requestId === 1)).toBe(true);
    if (code === 0) {
      expect(answer).toEqual({ type: "error", requestId: 2, message: LOSS_CHANGED_SAYS });
      expect([git(made.repo, "log", "-1", "--format=%s", branchOf(workItem)).trim(), existsSync(workItem.worktree), d["parts"].store.workItem(workItem.id)?.item.id]).toEqual(["By hand", true, workItem.id]);
      c.send(deletes(3, workItem.id, (await lossOf(c, workItem.id)).stamp));
      await c.message("done", (m) => m.requestId === 3);
    } else expect(answer).toEqual({ type: "done", requestId: 2 });
    expect([existsSync(workItem.worktree), git(made.repo, "branch", "--list", "owlery/*").trim(), d["parts"].store.workItem(workItem.id)]).toEqual([false, "", undefined]);
  });

  describe("what the person was answered while an act on the work item waited (#2198, round 7)", () => {
    const answer = (c: Awaited<ReturnType<typeof committing>>["c"], requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const ARCHIVE = { type: "archiveWorkItem", running: NONE_RUNNING };
    const RESTORE = { type: "restoreWorkItem" };
    const removes = (id: number, stamp: string) => ({ type: "removeRepository", id: 1, workItems: [id], running: NONE_RUNNING, delete: { stamps: { [id]: stamp }, force: true } });
    const DELETE = { act: "a delete", sends: (id: number, stamp: string) => deletes(0, id, stamp), says: (what: string) => `The work item was ${what} since you asked for its delete, so nothing was deleted.` };
    const REMOVAL = { act: "a removal of the repository that deletes it", sends: removes, says: (what: string) => `First name: The work item was ${what} since you asked for the removal of its repository, so it was kept, and so was the repository.` };
    it.each([
      { ...DELETE, after: "an archive that keeps the folder", before: [], meanwhile: [ARCHIVE], what: "archived" },
      { ...DELETE, after: "an archive and its restore", before: [], meanwhile: [ARCHIVE, RESTORE], what: "restored" },
      { ...DELETE, after: "the restore of a work item archived before", before: [ARCHIVE], meanwhile: [RESTORE], what: "restored" },
      { ...REMOVAL, after: "an archive that keeps the folder", before: [], meanwhile: [ARCHIVE], what: "archived" },
      { ...REMOVAL, after: "the restore of a work item archived before", before: [ARCHIVE], meanwhile: [RESTORE], what: "restored" },
    ])("is not undone by $act: it is refused after $after, with the folder, the branch and the repository kept", async ({ sends, says, before, meanwhile, what }) => {
      const { c, daemon: d, made, workItem, ends } = await committing();
      for (const [index, act] of before.entries()) {
        c.send({ ...act, requestId: 10 + index, id: workItem.id });
        expect(await answer(c, 10 + index)).toEqual({ type: "done", requestId: 10 + index });
      }
      const { stamp } = await lossOf(c, workItem.id);
      expect(await sentBehind(d, c, workItem.worktree, { ...sends(workItem.id, stamp), requestId: 2 })).toBe("waits");
      for (const [index, act] of meanwhile.entries()) {
        c.send({ ...act, requestId: 20 + index, id: workItem.id });
        expect(await answer(c, 20 + index)).toEqual({ type: "done", requestId: 20 + index });
      }
      ends(1);
      expect(await answer(c, 2)).toEqual({ type: "error", requestId: 2, message: says(what) });
      expect([existsSync(workItem.worktree), git(made.repo, "branch", "--list", "--format=%(refname:short)", "owlery/*").trim(), d["parts"].store.repository(1)?.id, d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, branchOf(workItem), 1, what === "archived" ? expect.any(Number) : null]);
    });

    it("is not undone by a removal of the repository that keeps the work items on disk and waited behind another change", async () => {
      const { c, daemon: d, workItem, ends } = await committing();
      expect(await sentBehind(d, c, workItem.worktree, deletes(2, workItem.id, (await lossOf(c, workItem.id)).stamp))).toBe("waits");
      c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: NONE_RUNNING });
      c.send({ ...ARCHIVE, requestId: 20, id: workItem.id });
      expect(await answer(c, 20)).toEqual({ type: "done", requestId: 20 });
      ends(1);
      expect([await answer(c, 2), await answer(c, 3)]).toEqual([{ type: "error", requestId: 2, message: DELETE.says("archived") }, { type: "error", requestId: 3, message: REMOVAL.says("archived") }]);
      expect(d["parts"].store.repository(1)?.workItems.map(({ id }) => id)).toEqual([workItem.id]);
    });

    it("lets a delete of a work item archived before the press go on", async () => {
      const { c, daemon: d, workItem, ends } = await committing();
      c.send({ ...ARCHIVE, requestId: 10, id: workItem.id });
      await answer(c, 10);
      expect(await sentBehind(d, c, workItem.worktree, deletes(2, workItem.id, (await lossOf(c, workItem.id)).stamp))).toBe("waits");
      ends(1);
      expect(await answer(c, 2)).toEqual({ type: "done", requestId: 2 });
      expect(existsSync(workItem.worktree)).toBe(false);
    });

    it("is no restore that a delete which already holds the work item would undo: that restore is refused", async () => {
      const { c, daemon: d, workItem, ends } = await committing();
      ends(1);
      await answer(c, 1);
      c.send({ ...ARCHIVE, requestId: 10, id: workItem.id });
      await answer(c, 10);
      const { stamp } = await lossOf(c, workItem.id);
      // What the delete waits for once it holds the work item: its last turn of the worktree.
      const { word } = d["parts"];
      const onWorkItem = word.onWorkItem.bind(word);
      let goes = (): void => {};
      const last = new Promise<void>((resolve) => { goes = resolve; });
      word.onWorkItem = async (worktree, late, holdsWords, act) => {
        if (holdsWords) await last;
        return onWorkItem(worktree, late, holdsWords, act);
      };
      c.send(deletes(2, workItem.id, stamp));
      await until(() => (d["deleting"].has(workItem.id) ? true : undefined), "the delete, which holds the work item");
      c.send({ ...RESTORE, requestId: 20, id: workItem.id });
      expect(await answer(c, 20)).toEqual({ type: "error", requestId: 20, message: `work item ${String(workItem.id)} is being deleted` });
      goes();
      expect(await answer(c, 2)).toEqual({ type: "done", requestId: 2 });
    });
  });

  it("deletes nothing where the daemon closes while the delete waits for the person's commit, and the log says so (#2198 S10)", async () => {
    const said = logged();
    const { c, daemon: d, made, workItem } = await committing({ commitCloseWaitMs: 100 });
    expect(await sentBehind(d, c, workItem.worktree, deletes(2, workItem.id, (await lossOf(c, workItem.id)).stamp))).toBe("waits");
    await d.close();
    expect([existsSync(join(workItem.worktree, "by-hand.txt")), git(made.repo, "branch", "--list", "--format=%(refname:short)", "owlery/*").trim(), d["parts"].store.workItem(workItem.id)?.item.id]).toEqual([true, branchOf(workItem), workItem.id]);
    expect(said).toContainEqual(`work item ${String(workItem.id)}, at the daemon's close: Nothing was deleted: the daemon closed before the delete's turn came.`);
  });

  it("runs a delete after a creation that is under way", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base);
    c.messages.length = 0;
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Under way", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    // A wait that measures time on purpose: a delete that did not wait would have removed the folder well within it: it reads git and runs two git commands.
    await pause(1000, "a delete that did not wait");
    expect([c.messages.flatMap((m) => (m.type === "done" || m.type === "error" ? [m.requestId] : [])), existsSync(join(workItem.worktree, "README.md"))]).toEqual([[], true]);
    held.release();
    await c.message("workItemCreated", (m) => m.requestId === 1);
    await c.message("done", (m) => m.requestId === 2);
    // The delete removed the branch a rename gave the first, and the creation, which picked none, made none.
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("");
  });
});
