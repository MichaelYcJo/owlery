// layer: pty
// The removal of a repository whose work items run a pane
// (`src/daemon/daemon-repositories.ts`): what a removal ends, waits for and
// refuses while a pane of a work item runs, and the delete of its work items
// from disk beside a running pane. Each case starts a pane and reads that it
// runs or ends, which the daemon keeps only while the pane runs, so it needs
// this layer; the other cases of the daemon's repositories stand in
// `daemon-repositories.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { END_WAIT_MS } from "../src/daemon/daemon-panes";
import { readLoss } from "../src/daemon/worktree-loss";
import { recordReading } from "./recorded-times";
import { commitFile, git, temporaryRepository } from "./repositories";
import { NOTHING_NEW, cleanups, daemon, client, branchedByRename, onDisk, NONE_RUNNING, sentBehind } from "./daemon-run";
import { deaf, paneSaid } from "./daemon-work-items-cases";
import { STATE_MS, until } from "./waits";

describe("repositories", () => {
  function repository(name?: string) {
    const made = temporaryRepository(name);
    cleanups.push(made.remove);
    return made;
  }

  it("removes a repository whose work item has a running pane only where the removal names the work item and the pane: it ends the pane, takes both out of the lists, leaves the folder, the branch and the repository as they were, and gives the next work item an id, a count and a pane the removed one did not bear", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 50 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Runs a pane", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    commitFile(workItem.worktree, "work.txt");
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    // A read of the commit gives the work item its branch in a turn of its own, which can end after the read's inbox (issue #292): the case reads the disk once the branch is made, so nothing the daemon does by itself changes it after.
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1 && m.workItems[0]?.branch === "owlery/runs-a-pane");
    const before = onDisk(repo, workItem.worktree);
    const refusals = [
      [2, { workItems: [], running: NONE_RUNNING }, "A work item was added since you looked. Read it again."],
      [3, { workItems: [workItem.id], running: NONE_RUNNING }, "A session started since you looked. Read it again."],
      [4, { workItems: [workItem.id], running: { panes: [session.id + 1], headless: [session.id] } }, "A session started since you looked. Read it again."],
    ] as const;
    for (const [requestId, told, message] of refusals) {
      c.send({ type: "removeRepository", requestId, id: 1, ...told });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    // The refusals ended nothing and removed nothing.
    const still = await (await client(url)).message("ready");
    expect([still.repositories.map((r) => r.id), still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[1], [1], [[session.id, true]]]);
    const sent = Date.now();
    c.send({ type: "removeRepository", requestId: 5, id: 1, workItems: [workItem.id], running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 5);
    // The answer comes when the pane's process has exited, and does not wait out the time a process is given.
    const took = Date.now() - sent;
    recordReading("the milliseconds the removal took to be answered once the pane's process exited", took);
    expect(took).toBeLessThan(END_WAIT_MS);
    const removed = await c.message("inbox", (m) => m.repositories.length === 0);
    expect([removed.workItems, removed.archived, removed.sessions]).toEqual([[], [], []]);
    expect((await c.message("exit")).id).toBe(session.id);
    expect(onDisk(repo, workItem.worktree)).toEqual(before);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toEqual({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 1, repositories: [] });
    // The repository is added again by a creation in it, and nothing of the removed work item is the new one's.
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    const next = await c.message("workItemCreated", (m) => m.requestId === 6);
    expect(next.workItem).toMatchObject({ id: 2, repoId: 2, ...NOTHING_NEW });
    const after = await (await client(url)).message("ready");
    expect([after.repositories.map((r) => r.id), after.workItems.map((w) => [w.id, w.repoId, w.newCommits, w.commits]), after.sessions.map((s) => [s.id, s.workItemId])]).toEqual([[2], [[2, 2, 0, []]], [[next.session.id, 2]]]);
    expect(next.session.id).not.toBe(session.id);
  });

  it("refuses a removal where a pane's process has not exited within the wait, and removes nothing; and starts no pane in a work item it holds while it waits for another to end, and is then carried out (#1952)", async () => {
    const { repo, root } = repository();
    // The pane's process ignores the signal that ends it, says so, and exits at a line it is handed, so it outlives the wait for its end however late that wait begins.
    const deaf = (c: Awaited<ReturnType<typeof client>>, id: number) => c.until(() => (c.messages.some((m) => m.type === "output" && m.id === id && m.data.includes("deaf")) ? true : undefined));
    const { url } = await daemon({ worktreesRoot: root, endWaitMs: 200, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow to end", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const told = { workItems: [workItem.id], running: { panes: [session.id], headless: [] } };
    await deaf(c, session.id);
    c.send({ type: "removeRepository", requestId: 2, id: 1, ...told });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "A session did not end in time, so nothing was removed. Try again." });
    const still = await (await client(url)).message("ready");
    expect([still.repositories.map((r) => r.id), still.workItems.map((w) => w.id)]).toEqual([[1], [1]]);
    c.send({ type: "input", id: session.id, data: "go\n" });
    await c.message("exit", (m) => m.id === session.id);
    // The removal holds the work item while it waits, so a pane the person was not told of starts in it at no request. No pane outlives this wait: the case lets the held one end.
    const later = await daemon({ worktreesRoot: root, endWaitMs: STATE_MS, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    const l = await client(later.url);
    await l.message("ready");
    l.send({ type: "createWorkItem", requestId: 1, repo, title: "Gains a pane", kind: "shell", cols: 80, rows: 24 });
    const made = await l.message("workItemCreated");
    await deaf(l, made.session.id);
    l.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [made.workItem.id], running: { panes: [made.session.id], headless: [] } });
    // The removal has read the sessions once it ends the pane, so a start it took would be one it was not told of.
    await until(() => (later.daemon["sessions"].get(made.session.id)?.ended === true ? true : undefined), "the removal to end the pane");
    expect(l.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 2)).toBe(false);
    l.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: made.workItem.id });
    expect(await l.until(() => l.messages.find((m) => (m.type === "started" || m.type === "error") && m.requestId === 3))).toEqual({ type: "error", requestId: 3, message: `the repository of work item ${String(made.workItem.id)} is being removed` });
    l.send({ type: "input", id: made.session.id, data: "go\n" });
    expect(await l.until(() => l.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 2))).toEqual({ type: "done", requestId: 2 });
    const after = await (await client(later.url)).message("ready");
    expect([after.repositories, after.sessions, existsSync(made.workItem.worktree)]).toEqual([[], [], true]);
  });

  it("removes a repository with its work items deleted from disk, one after another: without the force it deletes the one that loses nothing, stops at the one that holds an untracked file, whose pane it leaves running, and keeps the repository; with the force both worktrees and both branches are gone, the repository leaves the lists, and its folder stands", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root, commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    // Each work item is given its branch by a rename, so the removal has a branch to delete.
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Nothing to lose", kind: "shell", cols: 80, rows: 24 });
    const createdClean = await c.message("workItemCreated", (m) => m.requestId === 1);
    const clean = { ...createdClean, workItem: await branchedByRename(c, createdClean.workItem, 21) };
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Holds a file", kind: "shell", cols: 80, rows: 24 });
    const createdHeld = await c.message("workItemCreated", (m) => m.requestId === 2);
    const held = { ...createdHeld, workItem: await branchedByRename(c, createdHeld.workItem, 22) };
    writeFileSync(join(held.workItem.worktree, "untracked.txt"), "kept\n");
    const stamps = { [clean.workItem.id]: (await readLoss(repo, clean.workItem.branch, clean.workItem.worktree)).stamp, [held.workItem.id]: (await readLoss(repo, held.workItem.branch, held.workItem.worktree)).stamp };
    const told = { workItems: [clean.workItem.id, held.workItem.id], running: { panes: [clean.session.id, held.session.id], headless: [] } };
    // A removal that deletes names the stamp of every work item's loss, and one that does not ends and removes nothing.
    const refusals = [
      [3, { stamps: { [clean.workItem.id]: stamps[clean.workItem.id] }, force: false }],
      [4, { stamps, force: "yes" }],
      [5, { stamps: [], force: false }],
      [6, true],
      [10, { stamps: null, force: false }],
      [11, { stamps: "stamps", force: false }],
    ] as const;
    for (const [requestId, chosen] of refusals) {
      c.send({ type: "removeRepository", requestId, id: 1, ...told, delete: chosen });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a removal that deletes names the stamp of each work item's loss, and whether it is forced" });
    }
    // A removal that deletes ends no session where one runs that it does not name, the first work item's neither.
    c.send({ type: "removeRepository", requestId: 9, id: 1, workItems: told.workItems, running: { panes: [clean.session.id], headless: [] }, delete: { stamps, force: true } });
    expect(await c.message("error", (m) => m.requestId === 9)).toEqual({ type: "error", requestId: 9, message: "A session started since you looked. Read it again." });
    const before = onDisk(repo, clean.workItem.worktree, held.workItem.worktree);
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => s.alive)]).toEqual([[1, 2], [true, true]]);
    expect(onDisk(repo, clean.workItem.worktree, held.workItem.worktree)).toEqual(before);

    c.messages.length = 0;
    c.send({ type: "removeRepository", requestId: 7, id: 1, ...told, delete: { stamps, force: false } });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "Holds a file: The work item holds work a delete would lose. Check Force delete to delete it anyway." });
    // The first work item is gone, from the lists and from disk, and the second and the repository are as they were.
    const partly = await c.message("inbox", (m) => m.workItems.length === 1);
    expect([partly.repositories.map((r) => r.id), partly.workItems.map((w) => w.id), partly.sessions.map((s) => [s.id, s.alive])]).toEqual([[1], [held.workItem.id], [[held.session.id, true]]]);
    expect([existsSync(clean.workItem.worktree), git(repo, "branch", "--list", "owlery/*").trim()]).toEqual([false, `+ ${held.workItem.branch}`]);
    expect(readFileSync(join(held.workItem.worktree, "untracked.txt"), "utf8")).toBe("kept\n");

    c.send({ type: "removeRepository", requestId: 8, id: 1, workItems: [held.workItem.id], running: { panes: [held.session.id], headless: [] }, delete: { stamps: { [held.workItem.id]: stamps[held.workItem.id] }, force: true } });
    await c.message("done", (m) => m.requestId === 8);
    const removed = await c.message("inbox", (m) => m.repositories.length === 0);
    expect([removed.workItems, removed.archived, removed.sessions]).toEqual([[], [], []]);
    expect([existsSync(held.workItem.worktree), git(repo, "branch", "--list", "owlery/*").trim(), git(repo, "worktree", "list", "--porcelain").split("\n\n").filter((block) => block.trim() !== "").length]).toEqual([false, "", 1]);
    // The repository's own folder is no worktree a delete removes.
    expect([readFileSync(join(repo, "README.md"), "utf8"), git(repo, "status", "--porcelain")]).toEqual(["a repository\n", ""]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toEqual({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 1, repositories: [] });
  });

  /** A repository with two work items, "First" and "Second", each with a pane that outlives a hangup, and the message of a removal that deletes both, as they stand once `before` ran. */
  async function two(force: boolean, before: (second: string) => void = () => {}) {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root, endWaitMs: STATE_MS, commandFor: deaf });
    const c = await client(url);
    await c.message("ready");
    const made: { id: number; worktree: string; pane: number; stamp: string }[] = [];
    for (const [index, title] of ["First", "Second"].entries()) {
      c.send({ type: "createWorkItem", requestId: index + 1, repo, title, kind: "shell", cols: 80, rows: 24 });
      const { workItem, session } = await c.message("workItemCreated", (m) => m.requestId === index + 1);
      await paneSaid(c, session.id, "deaf");
      if (index === 1) before(workItem.worktree);
      made.push({ id: workItem.id, worktree: workItem.worktree, pane: session.id, stamp: (await readLoss(repo, workItem.branch, workItem.worktree)).stamp });
    }
    const [first, second] = [made[0]!, made[1]!];
    const removal = { type: "removeRepository", requestId: 7, id: 1, workItems: made.map(({ id }) => id), running: { panes: made.map(({ pane }) => pane), headless: [] }, delete: { stamps: Object.fromEntries(made.map(({ id, stamp }) => [id, stamp])), force } };
    /** Asks for a shell in the second work item and gives the daemon's answer. */
    const startsIn = async (): Promise<string> => {
      c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 8, workItemId: second.id });
      return (await c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "error") && m.requestId === 8))).type;
    };
    return { d, c, first, second, removal, startsIn };
  }

  it("holds no work item its removal is refused at while the delete of the one before it is under way (#2198, round 4)", async () => {
    const { c, first, second, removal, startsIn } = await two(false, (worktree) => writeFileSync(join(worktree, "untracked.txt"), "kept\n"));
    c.send(removal);
    await paneSaid(c, first.pane, "hung up");
    expect(await startsIn()).toBe("started");
    c.send({ type: "input", id: first.pane, data: "go\ngo\n" });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "Second: The work item holds work a delete would lose. Check Force delete to delete it anyway." });
    expect([existsSync(first.worktree), existsSync(second.worktree)]).toEqual([false, true]);
  });

  it("keeps the repository where a removal that keeps the work items on disk waited for a pane, and the person archived another work item meanwhile (#2198, round 5)", async () => {
    const { d, c, first, second, removal } = await two(true);
    c.send({ ...removal, delete: undefined });
    await paneSaid(c, first.pane, "hung up");
    c.send({ type: "archiveWorkItem", requestId: 9, id: second.id, running: { panes: [second.pane], headless: [] } });
    c.send({ type: "input", id: second.pane, data: "go\ngo\n" });
    expect(await c.message("done", (m) => m.requestId === 9)).toEqual({ type: "done", requestId: 9 });
    c.send({ type: "input", id: first.pane, data: "go\ngo\n" });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "Second: The work item was archived since you asked for the removal of its repository, so it was kept, and so was the repository." });
    expect(d["parts"].store.repository(1)?.workItems.map(({ id }) => id)).toEqual([first.id, second.id]);
  });

  it("ends no session where the person archived a work item while the removal waited behind another change of the repository (#2198, round 5)", async () => {
    const { d, c, first, second, removal } = await two(true);
    let ends = (): void => {};
    void d["parts"].word.inWorktree(first.worktree, () => new Promise<void>((resolve) => { ends = resolve; }));
    expect(await sentBehind(d, c, first.worktree, { type: "deleteWorkItem", requestId: 6, id: first.id, stamp: first.stamp, force: true, running: { panes: [first.pane], headless: [] } })).toBe("waits");
    c.send({ ...removal, delete: undefined });
    c.send({ type: "archiveWorkItem", requestId: 9, id: second.id, running: { panes: [second.pane], headless: [] } });
    c.send({ type: "input", id: second.pane, data: "go\ngo\n" });
    expect(await c.message("done", (m) => m.requestId === 9)).toEqual({ type: "done", requestId: 9 });
    // The delete before the removal is refused for this file, so both work items stand at the removal's turn.
    writeFileSync(join(first.worktree, "meanwhile.txt"), "kept\n");
    ends();
    await c.message("error", (m) => m.requestId === 6);
    expect(await c.message("error", (m) => m.requestId === 7)).toMatchObject({ message: expect.stringMatching(/^Second: The work item was archived since /u) });
    expect(d["sessions"].get(first.pane)?.ended ?? false).toBe(false);
  });

  it("deletes none of the work items where a session the person was not told of started in one of them while the removal waited (#2198, round 4)", async () => {
    const { d, c, first, second, removal, startsIn } = await two(true);
    let ends = (): void => {};
    void d["parts"].word.inWorktree(second.worktree, () => new Promise<void>((resolve) => { ends = resolve; }));
    expect(await sentBehind(d, c, second.worktree, removal)).toBe("waits");
    expect(await startsIn()).toBe("started");
    ends();
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "A session started since you looked. Read it again." });
    expect([existsSync(first.worktree), existsSync(second.worktree)]).toEqual([true, true]);
  });

  it("starts no pane in a work item of a repository whose removal is deleting its work items, names the work item whose delete it was refused at, and starts one again after the refusal", async () => {
    const { repo, root } = repository();
    // The pane's process ignores the signal that ends it, says so, and exits at a line it is handed, so it outlives the wait for its end however late that wait begins.
    const { daemon: d, url } = await daemon({ worktreesRoot: root, endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow to end", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const { stamp } = await readLoss(repo, workItem.branch, workItem.worktree);
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [workItem.id], running: { panes: [session.id], headless: [] }, delete: { stamps: { [workItem.id]: stamp }, force: false } });
    await until(() => (d["deleting"].has(workItem.id) ? true : undefined), "the removal's delete of the work item");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 2)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    expect(await answer(3)).toEqual({ type: "error", requestId: 3, message: `work item ${workItem.id} is being deleted` });
    expect(await answer(2)).toEqual({ type: "error", requestId: 2, message: "Slow to end: A session did not end in time, so nothing was deleted. Try again." });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    expect((await answer(4))?.type).toBe("started");
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.id)).toEqual([1]);
  });
});
