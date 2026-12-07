// layer: pty
// The archive that keeps the folder, the restore of such a work item
// (`src/daemon/daemon-archive.ts`) and the delete of a work item
// (`src/daemon/daemon-work-items.ts`): the sessions each ends, what a delete
// would lose, and the refusals that keep a delete from losing work. The
// archive that removes the folder stands in `daemon-archive.test.ts`. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent. The other cases of the group "what a person sets on a
// work item" stand in `daemon-work-items.test.ts`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { createWorktree } from "../src/daemon/worktrees";
import { readLoss } from "../src/daemon/worktree-loss";
import { type ServerMessage } from "../src/shared/protocol";
import { branchOf, commitFile, git, temporaryRepository, writeStore } from "./repositories";
import { FIRST_BLOCK, NOTHING_NEW, SECOND_BLOCK, cleanups, daemon, client, heldGit, READ_OF_THE_BRANCHES, onDisk, NONE_RUNNING, PROOFER, startedWith } from "./daemon-run";
import { repository, withWorkItem, settled, lossOf } from "./daemon-work-items-cases";
import { pause, until } from "./waits";

describe("what a person sets on a work item", () => {
  const ARCHIVED = "work item 1 is archived, restore it first";
  /** Waits until the daemon lists no pane whose process runs. */
  async function allExited(url: string): Promise<void> {
    await until(async () => ((await (await client(url)).message("ready")).sessions.every((s) => !s.alive) ? true : undefined), "a `ready` that lists no pane whose process runs");
  }
  /** The first of a client's messages that is an inbox listing an archived work item, and where it stands among the messages. */
  const archivedInbox = (c: Awaited<ReturnType<typeof client>>) => c.until(() => { const at = c.messages.findIndex((m) => m.type === "inbox" && m.archived.length > 0); return at === -1 ? undefined : { at, inbox: c.messages[at] as Extract<ServerMessage, { type: "inbox" }> }; });

  it("archives a work item whose pane runs only where the archive names the pane: it ends the pane, lists the work item in `archived` and not in `workItems`, and leaves the folder's files, the branch and its commit as they were; it refuses a pane and an ask in it; and after a restore lists it in `workItems`, with its pane exited and the output the pane printed before the archive", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { now: () => 77, commandFor: () => ({ command: "/bin/sh", args: ["-c", "echo printed before the archive; sleep 30"], env: {} }) });
    commitFile(workItem.worktree, "work.txt");
    writeFileSync(join(workItem.worktree, "README.md"), "changed and not committed\n");
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    const before = onDisk(made.repo, workItem.worktree);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "A session started since you looked. Read it again." });
    // The refusal ended nothing and archived nothing.
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [], [[session.id, true]]]);

    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes: [session.id], headless: [] } });
    const { at, inbox } = await archivedInbox(c);
    // The answer first, then the inbox that carries the archive.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBeLessThan(at);
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).not.toBe(-1);
    expect(inbox.workItems).toEqual([]);
    expect(inbox.archived).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, worktree: workItem.worktree, archivedAt: 77 }]);
    expect(inbox.sessions.map((s) => [s.id, s.alive])).toEqual([[session.id, false]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems[0].archivedAt).toBe(77);

    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: ARCHIVED });
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(ARCHIVED);
    const archived = await (await client(url)).message("ready");
    expect([archived.workItems, archived.archived.map((w) => w.id), archived.sessions.map((s) => s.id), archived.headless]).toEqual([[], [workItem.id], [session.id], []]);

    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 5, id: workItem.id });
    const restored = await c.message("inbox", (m) => m.workItems.length === 1);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 5 });
    expect(restored.archived).toEqual([]);
    expect(restored.workItems).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, archivedAt: null }]);
    expect(restored.sessions.map((s) => [s.id, s.workItemId, s.alive])).toEqual([[session.id, workItem.id, false]]);
    c.send({ type: "attach", id: session.id });
    expect((await c.message("replay", (m) => m.id === session.id)).data).toContain("printed before the archive");
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    // A pane starts in it again.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId: workItem.id });
    expect((await c.message("started", (m) => m.requestId === 6)).session.workItemId).toBe(workItem.id);
  });

  it("stops a working headless session of a work item it archives, where the archive names it: the session failed, says that it ended when the work item was archived, and stays listed with the answers of the others after a restore", async () => {
    const made = repository();
    let stopped = 0;
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    // The prompt "Quick?" is answered at once, and any other after a minute.
    const roleAdapter: RoleAdapter = { name: slow.name, features: slow.features, notice: slow.notice, start: async (options, listener) => { const run = await (startedWith(options) === "Quick?" ? quick : slow).start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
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
    const { c, url, runDir, workItem } = await withWorkItem(made, { now: () => 77, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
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
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { commitPollMs: 600_000, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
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

  it("answers an archive and a restore that name no work item it holds, and an archive that names no running sessions, with an error, and archives nothing", async () => {
    const { c, url, workItem } = await withWorkItem(repository());
    c.send({ type: "archiveWorkItem", requestId: 1, id: 9, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "no work item 9" });
    c.send({ type: "restoreWorkItem", requestId: 2, id: 9 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no work item 9" });
    for (const [requestId, running] of [[3, undefined], [4, null], [5, { panes: [1] }], [6, { panes: "all", headless: [] }]] as const) {
      c.send({ type: "archiveWorkItem", requestId, id: workItem.id, running });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "an archive names the work item's running sessions" });
    }
    const ready = await (await client(url)).message("ready");
    expect([ready.workItems.map((w) => w.id), ready.archived, ready.sessions.map((s) => s.alive)]).toEqual([[workItem.id], [], [true]]);
  });

  it("reads git for no archived work item, at a hello among them, and reads a restored work item's branch at once", async () => {
    const made = repository();
    // The reads follow one another a minute apart, so a count that moves here moved at a hello or at the restore.
    const { c, url, workItem, session } = await withWorkItem(made, { commitPollMs: 60_000 });
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    commitFile(workItem.worktree, "work.txt");
    const ready = await (await client(url)).message("ready");
    expect(ready.archived.map((w) => [w.id, w.newCommits])).toEqual([[workItem.id, 0]]);
    c.send({ type: "restoreWorkItem", requestId: 2, id: workItem.id });
    const read = await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    expect(read.workItems[0]?.commits?.map((commit) => commit.subject)).toEqual(["add work.txt"]);
  });

  it("archives a work item though a pane of it outlives the wait for its end, and starts no pane in it meanwhile", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const { c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    // A wait that measures time on purpose: within it the archive comes to wait, so the start arrives during that wait: two messages sent together are read in one turn, the start before the archive.
    await pause(100, "the archive coming to wait");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    // Whichever way each request is answered, so a pane that started and an archive that was refused are each read as what they are.
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    expect(await answer(2)).toEqual({ type: "error", requestId: 2, message: ARCHIVED });
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.workItems, inbox.archived.map((w) => w.id), inbox.sessions.map((s) => [s.id, s.alive])]).toEqual([[], [workItem.id], [[session.id, true]]]);
    // The pane is listed as exited once its process ends.
    expect((await c.message("inbox", (m) => m.sessions.every((s) => !s.alive))).archived.map((w) => w.id)).toEqual([workItem.id]);
  });

  const CHANGED = "What the delete would remove has changed. Read it again.";
  const UNFORCED = "The work item holds work a delete would lose. Check Force delete to delete it anyway.";
  /** Every file under a folder, by its path from the folder, without the worktree's own `.git`. */
  const pathsIn = (folder: string): string[] =>
    (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
      .filter((path) => path !== ".git")
      .sort();

  it("answers a `readLoss` with what a delete of the work item would lose, as git reads it then, and one that names no work item it holds with an error", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made);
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

  it("deletes a work item that would lose nothing but an ignored file, with the loss's stamp and no force: it ends the pane the delete names, removes the folder and the branch, takes the work item, its pane and its headless sessions off the lists, answers before the inbox, and gives its id to no work item made after", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { roleAdapter: fakeAdapter() });
    writeFileSync(join(workItem.worktree, ".gitignore"), ".env\n");
    git(workItem.worktree, "add", ".gitignore");
    git(workItem.worktree, "commit", "--quiet", "-m", "ignore the environment");
    git(made.repo, "branch", "keeps", branchOf(workItem));
    writeFileSync(join(workItem.worktree, ".env"), "SECRET=1\n");
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ commitCount: 0, uncommittedCount: 0, untrackedCount: 0, ignored: [".env"] });
    const own = [readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")];
    c.messages.length = 0;
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    const gone = await c.message("inbox", (m) => m.workItems.length === 0);
    // The answer first, then the inbox that carries the delete.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBe(c.messages.indexOf(gone) - 1);
    expect([gone.repositories.map((r) => r.id), gone.archived, gone.sessions]).toEqual([[1], [], []]);
    expect([existsSync(workItem.worktree), git(made.repo, "branch", "--format=%(refname:short)").trim().split("\n").sort()]).toEqual([false, ["keeps", "main"]]);
    expect([readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")]).toEqual(own);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.sessions, after.headless]).toEqual([[], [], []]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextWorkItemId: 2, repositories: [{ id: 1, workItems: [] }] });
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem).toMatchObject({ id: 2, repoId: 1, ...NOTHING_NEW });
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
    const { c, session } = await withWorkItem(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Second", kind: "shell", cols: 80, rows: 24 });
    const second = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect(second.ports).toEqual(SECOND_BLOCK);
    const loss = await lossOf(c, 1);
    c.send({ type: "deleteWorkItem", requestId: 2, id: 1, stamp: loss.stamp, force: true, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 2);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Third", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem.ports).toEqual(FIRST_BLOCK);
    const ready = await c.message("inbox", (m) => m.workItems.some((w) => w.title === "Third"));
    expect(ready.workItems.map((w) => [w.title, w.ports])).toEqual([["Second", SECOND_BLOCK], ["Third", FIRST_BLOCK]]);
  });

  it("keeps the block of an archived work item, which no creation takes, and frees the blocks of a removed repository's work items, the archived among them, for the next creation (Scope item 2)", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made);
    expect(workItem.ports).toEqual(FIRST_BLOCK);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Second", kind: "shell", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.ports).toEqual(SECOND_BLOCK);
    // A removal that deletes nothing: the worktrees and their branches stay on disk, and the store holds neither work item after.
    c.send({ type: "removeRepository", requestId: 3, id: second.workItem.repoId, workItems: [workItem.id, second.workItem.id], running: { panes: [second.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Third", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 4)).workItem.ports).toEqual(FIRST_BLOCK);
  });

  it("refuses a delete of a work item that holds work without the force and leaves everything as it was, the pane running; and with the force removes the folder and the branch and nothing else: no ref of the remote, no remote's branch or tag of the clone, no other branch, no file of another work item or of the repository's own checkout, no path the loss did not name and no commit the loss did not name", async () => {
    const seed = temporaryRepository("seed");
    cleanups.push(seed.remove);
    // A clone of a bare remote, in the seed's temporary folder.
    const remote = join(seed.base, "remote.git");
    const repo = join(seed.base, "project");
    git(seed.base, "clone", "--quiet", "--bare", seed.repo, remote);
    git(seed.base, "clone", "--quiet", remote, repo);
    git(repo, "config", "user.name", "Owlery Test");
    git(repo, "config", "user.email", "test@owlery.invalid");
    git(repo, "config", "commit.gpgsign", "false");
    const { c, url, workItem, session } = await withWorkItem({ repo, root: seed.root, base: seed.base });
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Beside it", kind: "shell", cols: 80, rows: 24 });
    const beside = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    writeFileSync(join(beside.worktree, "beside.txt"), "another work item's\n");
    const { worktree, branch } = workItem;
    writeFileSync(join(worktree, ".gitignore"), ".env\nnode_modules/\n");
    git(worktree, "add", ".gitignore");
    git(worktree, "commit", "--quiet", "-m", "ignore the environment");
    const shared = commitFile(worktree, "shared.txt");
    git(repo, "branch", "keeps", shared);
    git(repo, "tag", "marked", "main");
    git(repo, "push", "--quiet", "origin", "keeps", "marked");
    const lost = commitFile(worktree, "lost.txt");
    writeFileSync(join(worktree, "README.md"), "changed and not committed\n");
    mkdirSync(join(worktree, "newdir", "deep"), { recursive: true });
    writeFileSync(join(worktree, "newdir", "deep", "u.txt"), "untracked\n");
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    mkdirSync(join(worktree, "node_modules", "left-pad"), { recursive: true });
    writeFileSync(join(worktree, "node_modules", "left-pad", "index.js"), "\n");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ branch, worktree, commits: [{ hash: git(repo, "rev-parse", "--short", lost).trim(), subject: "add lost.txt" }], uncommitted: ["README.md"], untracked: ["newdir/deep/u.txt"], ignored: [".env", "node_modules/"], blocked: null, unreachable: false });
    const everything = onDisk(repo, worktree, beside.worktree);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: UNFORCED });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id, beside.id], [[session.id, true], [session.id + 1, true]]]);
    expect(onDisk(repo, worktree, beside.worktree)).toEqual(everything);

    // What stands before the delete that it may not touch, and what it may only touch as the loss named it.
    const refs = (...patterns: string[]): string => git(repo, "for-each-ref", "--format=%(refname) %(objectname)", ...patterns);
    const others = (): string => refs("refs/heads").split("\n").filter((line) => !line.startsWith(`refs/heads/${branch} `)).join("\n");
    const bytesIn = (folder: string) => pathsIn(folder).filter((path) => !path.startsWith(".git/")).map((path) => [path, readFileSync(join(folder, path), "base64")]);
    const kept = () => [git(repo, "ls-remote", "origin"), refs("refs/remotes", "refs/tags"), others(), bytesIn(beside.worktree), bytesIn(repo), git(repo, "status", "--porcelain")];
    const before = kept();
    const stood = pathsIn(worktree);
    const committed = new Set(git(repo, "ls-tree", "-r", "--name-only", `refs/heads/${branch}`).split("\n"));
    const reachable = (): Set<string> => new Set(git(repo, "rev-list", "--all").split("\n").filter((commit) => commit !== ""));
    const commitsBefore = reachable();
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    await c.message("done", (m) => m.requestId === 3);
    expect([existsSync(worktree), refs(`refs/heads/${branch}`)]).toEqual([false, ""]);
    expect(kept()).toEqual(before);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).workItems.map((w) => w.id)).toEqual([beside.id]);
    // Every path that stood in the folder is one a commit of the branch holds, or one the loss named, by itself or by the folder it is under.
    const named = [...loss.uncommitted, ...loss.untracked, ...loss.ignored];
    expect(stood.filter((path) => !committed.has(path) && !named.some((name) => (name.endsWith("/") ? path.startsWith(name) : path === name)))).toEqual([]);
    expect(stood).toEqual(expect.arrayContaining(["newdir/deep/u.txt", ".env", "node_modules/left-pad/index.js", "lost.txt"]));
    // Every commit no ref holds any more is one the loss named.
    const after = reachable();
    expect([...commitsBefore].filter((commit) => !after.has(commit)).map((commit) => git(repo, "rev-parse", "--short", commit).trim())).toEqual(loss.commits.map(({ hash }) => hash));
  });

  it("refuses a delete whose stamp is of an earlier loss, one that does not name a running pane, one of a work item whose loss says it is blocked, and one whose fields are not the protocol's or that names no work item, and ends and removes nothing", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    const told = { panes: [session.id], headless: [] };
    const earlier = await lossOf(c, workItem.id);
    git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", "made since the dialog was drawn");
    const everything = onDisk(made.repo, workItem.worktree);
    // The force does not stand in for the reading: the person read another loss.
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: earlier.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: CHANGED });
    const loss = await lossOf(c, workItem.id);
    expect(loss.commitCount).toBe(1);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: true, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "A session started since you looked. Read it again." });
    git(made.repo, "worktree", "lock", workItem.worktree);
    const locked = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: locked.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: `The worktree ${workItem.worktree} is locked, so git does not remove it.` });
    git(made.repo, "worktree", "unlock", workItem.worktree);
    for (const [requestId, fields] of [[4, { stamp: 7, force: true, running: told }], [5, { stamp: loss.stamp, force: "yes", running: told }], [6, { stamp: loss.stamp, running: told }], [7, { stamp: loss.stamp, force: true }]] as const) {
      c.send({ type: "deleteWorkItem", requestId, id: workItem.id, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions" });
    }
    c.send({ type: "deleteWorkItem", requestId: 8, id: 9, stamp: loss.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 8)).toEqual({ type: "error", requestId: 8, message: "no work item 9" });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [[session.id, true]]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(everything);
  });

  it("reads the loss once more after the sessions ended, and refuses a delete where a pane's end left a file the person was not told of: the folder, the branch and the work item stay, and a headless session the delete stopped says that a delete of its work item began", async () => {
    const made = repository();
    const slow = fakeAdapter({ delayMs: 60_000 });
    // The pane's process writes a file into its folder as it ends.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { roleAdapter: slow, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap 'echo late > late.txt; exit 0' HUP; echo ready; sleep 30 & wait"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("ready")) ? true : undefined));
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    const loss = await lossOf(c, workItem.id);
    expect([loss.untrackedCount, loss.commitCount]).toEqual([0, 0]);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [headless.id] } });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect([readFileSync(join(workItem.worktree, "late.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual(["late\n", `+ ${workItem.branch}`]);
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive]), still.headless]).toEqual([[workItem.id], [[session.id, false]], [{ ...headless, state: "failed", error: "ended when a delete of its work item began", stopped: "request" }]]);
    // The loss the person reads next names the file, and a delete with its stamp needs the force.
    const next = await lossOf(c, workItem.id);
    expect(next.untracked).toEqual(["late.txt"]);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: next.stamp, force: false, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: UNFORCED });
    c.send({ type: "deleteWorkItem", requestId: 4, id: workItem.id, stamp: next.stamp, force: true, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    expect([existsSync(workItem.worktree), (await (await client(url)).message("ready")).headless]).toEqual([false, []]);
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
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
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
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, endWaitMs: 300, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and a delete waits only for the end of a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 2);
    expect(existsSync(workItem.worktree)).toBe(false);
  });

  it("refuses a delete where a pane's process has not exited within the wait, and removes nothing; starts no pane and no headless session in the work item, and archives it at no request, while the delete is under way; and starts one again after", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    // A wait that measures time on purpose: within it the delete comes to wait, so the requests arrive during that wait: messages sent together are read in one turn, before the delete's first read.
    await pause(150, "the delete coming to wait");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    c.send({ type: "archiveWorkItem", requestId: 4, id: workItem.id, running: told });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    const DELETING = `work item ${workItem.id} is being deleted`;
    expect([await answer(2), await answer(4)]).toEqual([2, 4].map((requestId) => ({ type: "error", requestId, message: DELETING })));
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(DELETING);
    expect(await answer(1)).toEqual({ type: "error", requestId: 1, message: "A session did not end in time, so nothing was deleted. Try again." });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], [], true, `+ ${workItem.branch}`]);
    // The refused delete holds the work item no longer.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 5, workItemId: workItem.id });
    expect((await answer(5))?.type).toBe("started");
  });

  it("refuses a delete of a work item while an archive of it is ending its sessions, so the two never end one work item's sessions at once, and the archive goes on", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: told });
    // A wait that measures time on purpose: within it the archive comes to wait for the pane, so the delete and the removal arrive during that wait.
    await pause(100, "the archive coming to wait for the pane");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: told, delete: { stamps: { [workItem.id]: loss.stamp }, force: true } });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const ARCHIVING = `An archive of work item ${workItem.id} is ending its sessions. Try again.`;
    expect([await answer(2), await answer(3)]).toEqual([{ type: "error", requestId: 2, message: ARCHIVING }, { type: "error", requestId: 3, message: ARCHIVING }]);
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.archived.map((w) => w.id), existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], true, `+ ${workItem.branch}`]);
  });

  it("leaves the removal of a changed worktree to git where the delete is not forced: git refuses to remove a file that arrived after the daemon's last read, its sentence is the answer, and the work item stays listed with its folder and its branch", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    await c.until(() => (held.waiting() ? true : undefined));
    writeFileSync(join(workItem.worktree, "arrived.txt"), "after the last read\n");
    held.release();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toContain("contains modified or untracked files, use --force to delete it");
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), readFileSync(join(workItem.worktree, "arrived.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], "after the last read\n", `+ ${workItem.branch}`]);
  });

  it("deletes an archived work item, and takes a work item whose repository's folder is gone off the lists with nothing removed on disk", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.archived, after.sessions, existsSync(workItem.worktree), git(made.repo, "branch", "--list", "owlery/*")]).toEqual([[], [], [], false, ""]);

    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Its repository goes", kind: "shell", cols: 80, rows: 24 });
    const left = await c.message("workItemCreated", (m) => m.requestId === 3);
    writeFileSync(join(left.workItem.worktree, "untracked.txt"), "kept\n");
    rmSync(made.repo, { recursive: true });
    const unreachable = await lossOf(c, left.workItem.id);
    expect(unreachable).toMatchObject({ branch: null, worktree: null, untracked: [], unreachable: true });
    // Nothing is named as lost, so the delete needs no force, and removes no file.
    c.send({ type: "deleteWorkItem", requestId: 4, id: left.workItem.id, stamp: unreachable.stamp, force: false, running: { panes: [left.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 4);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
    expect(pathsIn(left.workItem.worktree)).toEqual(["README.md", "untracked.txt"]);
  });

  it("runs a delete after a creation that is under way", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base);
    c.messages.length = 0;
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Under way", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    // A wait that measures time on purpose: a delete that did not wait would have ended the pane and removed the folder well within it: it reads git, ends a `sleep` and runs two git commands.
    await pause(1000, "a delete that did not wait");
    expect([c.messages.flatMap((m) => (m.type === "done" || m.type === "error" ? [m.requestId] : [])), existsSync(join(workItem.worktree, "README.md"))]).toEqual([[], true]);
    held.release();
    await c.message("workItemCreated", (m) => m.requestId === 1);
    await c.message("done", (m) => m.requestId === 2);
    // The delete removed the branch a rename gave the first, and the creation, which picked none, made none.
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("");
  });
});
