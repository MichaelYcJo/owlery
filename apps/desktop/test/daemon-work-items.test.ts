// layer: pty
// What a person sets on a work item (`src/daemon/daemon-work-items.ts`): its
// pin, its mute and its group, and its rename, with its branch's or
// without it. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent. The archive, the restore and
// the delete of a work item stand in `daemon-work-items-archive.test.ts`,
// the stage a pane's session runs in it in
// `daemon-work-items-pane-stage.test.ts`, and its creation in
// `daemon-creation.test.ts` and `daemon-creation-issues.test.ts`.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createWorktree } from "../src/daemon/worktrees";
import { branchOf, commitFile, git, temporaryClone, writeStore } from "./repositories";
import { cleanups, daemon, client, heldGit, READ_OF_THE_BRANCHES, clone, daemonWithoutBranch, NONE_RUNNING, noBranchWorld } from "./daemon-run";
import { world } from "./worlds";
import { repository, withWorkItem, settled } from "./daemon-work-items-cases";
import { pause } from "./waits";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());

describe("what a person sets on a work item", () => {
  it("pins and mutes a work item at a `setWorkItem`, answers before the inbox that carries it, and keeps both after the daemon starts again", async () => {
    const made = repository();
    const { c, url, runDir, workItem } = await withWorkItem(made);
    const other = await client(url);
    await other.message("ready");
    c.send({ type: "setWorkItem", requestId: 1, id: workItem.id, pinned: true });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.workItems).toEqual([{ ...workItem, pinned: true }]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).workItems).toEqual([{ ...workItem, pinned: true }]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    c.send({ type: "setWorkItem", requestId: 2, id: workItem.id, muted: true });
    expect((await c.message("inbox", (m) => m.workItems[0]?.muted === true)).workItems).toEqual([{ ...workItem, pinned: true, muted: true }]);
    c.send({ type: "setWorkItem", requestId: 3, id: workItem.id, pinned: false });
    expect((await c.message("inbox", (m) => m.workItems[0]?.pinned === false)).workItems).toEqual([{ ...workItem, muted: true }]);
    c.send({ type: "setWorkItem", requestId: 4, id: workItem.id, pinned: true });
    await c.message("done", (m) => m.requestId === 4);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: true, muted: true }]);
  });

  it("answers a `setWorkItem` that changes nothing, and sends no inbox for it", async () => {
    const { c, workItem } = await withWorkItem(repository());
    c.send({ type: "setWorkItem", requestId: 1, id: workItem.id, pinned: false, muted: false });
    expect(await c.message("done")).toEqual({ type: "done", requestId: 1 });
    // An inbox for it would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["done", "error"]);
  });

  it("answers a `setWorkItem` that names no work item it holds, and one whose pin or mute is no boolean, with an error, and sets nothing", async () => {
    const { c, url, workItem } = await withWorkItem(repository());
    c.send({ type: "setWorkItem", requestId: 1, id: 9, pinned: true });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "no work item 9" });
    for (const [requestId, fields] of [[2, { pinned: "yes" }], [3, { muted: 1 }], [4, { pinned: true, muted: null }]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a work item's pin and its mute are each true or false" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: false, muted: false }]);
  });

  it("adds a group to a repository at an `addGroup`, under the name without the white space at its ends and after the groups it has, answers before the inbox that carries it, and keeps it after the daemon starts again", async () => {
    const made = repository();
    const { c, url, runDir } = await withWorkItem(made);
    const other = await client(url);
    await other.message("ready");
    c.send({ type: "addGroup", requestId: 1, repoId: 1, name: "  Later " });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.repositories.map((r) => r.groups)).toEqual([[{ id: 1, name: "Later" }]]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    c.send({ type: "addGroup", requestId: 2, repoId: 1, name: "Drafts" });
    expect((await c.message("inbox", (m) => m.repositories[0]?.groups.length === 2)).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }, { id: 2, name: "Drafts" }]);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }, { id: 2, name: "Drafts" }]);
  });

  it("answers an `addGroup` with an empty name, with a name that is no text, and one that names no repository it holds, with an error, and adds no group", async () => {
    const { c, url } = await withWorkItem(repository());
    for (const [requestId, name] of [[1, ""], [2, "   "]] as const) {
      c.send({ type: "addGroup", requestId, repoId: 1, name });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "Give the group a name." });
    }
    c.send({ type: "addGroup", requestId: 3, repoId: 1, name: 7 });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "a group is added to a repository under a name" });
    c.send({ type: "addGroup", requestId: 4, repoId: 9, name: "Later" });
    expect(await c.message("error", (m) => m.requestId === 4)).toEqual({ type: "error", requestId: 4, message: "no repository 9" });
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.groups)).toEqual([[]]);
  });

  it("moves a work item into a group of its repository at a `setWorkItem` with the group's id, and out of it with null, answers before the inbox that carries each, leaves the group at a set that names none, and keeps it after the daemon starts again", async () => {
    const made = repository();
    const { c, runDir, workItem } = await withWorkItem(made);
    c.send({ type: "addGroup", requestId: 1, repoId: workItem.repoId, name: "Later" });
    await c.message("inbox", (m) => m.repositories[0]?.groups.length === 1);
    c.messages.length = 0;
    c.send({ type: "setWorkItem", requestId: 2, id: workItem.id, groupId: 1 });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(inbox.workItems).toEqual([{ ...workItem, groupId: 1 }]);
    // A pin leaves the group, and the group leaves the pin.
    c.send({ type: "setWorkItem", requestId: 3, id: workItem.id, pinned: true });
    expect((await c.message("inbox", (m) => m.workItems[0]?.pinned === true)).workItems).toEqual([{ ...workItem, groupId: 1, pinned: true }]);
    c.send({ type: "setWorkItem", requestId: 4, id: workItem.id, groupId: null });
    expect((await c.message("inbox", (m) => m.workItems[0]?.groupId === null)).workItems).toEqual([{ ...workItem, pinned: true }]);
    c.send({ type: "setWorkItem", requestId: 5, id: workItem.id, groupId: 1 });
    await c.message("done", (m) => m.requestId === 5);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: true, groupId: 1 }]);
  });

  it("answers a `setWorkItem` whose group is a group of another repository, one no repository holds, or no id, with an error, and sets nothing of that message, its pin neither", async () => {
    const made = repository();
    const elsewhere = repository();
    const { c, url, workItem } = await withWorkItem(made);
    c.send({ type: "addRepository", requestId: 1, folder: elsewhere.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "addGroup", requestId: 2, repoId: 2, name: "Theirs" });
    await c.message("done", (m) => m.requestId === 2);
    await c.message("inbox", (m) => m.repositories[1]?.groups.length === 1);
    c.messages.length = 0;
    for (const [requestId, groupId] of [[3, 1], [4, 9]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, groupId, pinned: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: `Group ${groupId} is no group of the work item's repository.` });
    }
    for (const [requestId, groupId] of [[5, "1"], [6, true]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, groupId, pinned: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a work item's group is a group's id, or null for none" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: false, groupId: null }]);
  });

  it("renames a work item without its branch: the title is the name without the white space at its ends, and the branch and the folder are the ones they were", async () => {
    const made = repository();
    const { c, runDir, workItem } = await withWorkItem(made);
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "  Second name ", branch: false });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.workItems).toEqual([{ ...workItem, title: "Second name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
    // The name outlives the daemon.
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "Second name", branch: "owlery/first-name" }]);
  });

  it("refuses an empty name, a name of white space, a name that is no string, a branch choice that is neither true nor false and a work item it does not hold, and renames nothing", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made);
    for (const [requestId, title] of [[1, ""], [2, "  \t "]] as const) {
      c.send({ type: "renameWorkItem", requestId, id: workItem.id, title, branch: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "Give the work item a name." });
    }
    c.send({ type: "renameWorkItem", requestId: 3, id: workItem.id, title: 7, branch: false });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe("a rename needs the work item's new name, and whether its branch is renamed too");
    c.send({ type: "renameWorkItem", requestId: 4, id: workItem.id, title: "Second name" });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("a rename needs the work item's new name, and whether its branch is renamed too");
    c.send({ type: "renameWorkItem", requestId: 5, id: 9, title: "Second name", branch: false });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("no work item 9");
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "First name", branch: "owlery/first-name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
  });

  it("renames the branch too where the rename says so, on a branch with no upstream that no remote holds: the worktree's HEAD names owlery/<slug>, the folder is the one it was, and the branch's commits are still listed", async () => {
    const made = clone();
    const { c, runDir, workItem } = await withWorkItem(made, { commitPollMs: 50 });
    const commit = commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(inbox.workItems).toMatchObject([{ id: workItem.id, title: "Second name", branch: "owlery/second-name", worktree: workItem.worktree, newCommits: 1, commits: [{ subject: "add work.txt" }] }]);
    expect(git(workItem.worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/second-name");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/second-name").trim()).toBe(commit);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/second-name");
    expect(existsSync(join(workItem.worktree, "work.txt"))).toBe(true);
    // A later read counts the commits of the branch under its new name.
    commitFile(workItem.worktree, "more.txt");
    expect((await c.message("inbox", (m) => m.workItems[0]?.newCommits === 2)).workItems[0]?.branch).toBe("owlery/second-name");
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ title: "Second name", branch: "owlery/second-name", newCommits: 2 }]);
  });

  it("answers a rename of the branch with the reason, on a branch with an upstream and on one a remote holds under its name with no upstream, and the title and the branch are the ones they were", async () => {
    const made = clone();
    const { c, url, workItem } = await withWorkItem(made);
    git(made.repo, "push", "--quiet", "origin", branchOf(workItem));
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "The remote origin holds a branch owlery/first-name, so the branch keeps its name." });
    git(made.repo, "branch", "--quiet", `--set-upstream-to=origin/${workItem.branch}`, branchOf(workItem));
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "Second name", branch: true });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "The branch owlery/first-name has an upstream, origin/owlery/first-name, so it keeps its name." });
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "First name", branch: "owlery/first-name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
  });

  it("answers a `planRename` with the branch a rename would give, -2 where another branch bears the name, and the reason where the branch keeps its name, and renames nothing", async () => {
    const made = clone();
    const { c, url, workItem } = await withWorkItem(made);
    c.send({ type: "planRename", requestId: 1, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 1)).toEqual({ type: "renamePlan", requestId: 1, branch: "owlery/second-name", blocked: null });
    git(made.repo, "branch", "--quiet", "owlery/second-name");
    c.send({ type: "planRename", requestId: 2, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 2)).toEqual({ type: "renamePlan", requestId: 2, branch: "owlery/second-name-2", blocked: null });
    c.send({ type: "planRename", requestId: 3, id: workItem.id, title: "First name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 3)).toEqual({ type: "renamePlan", requestId: 3, branch: "owlery/first-name", blocked: "The branch is already owlery/first-name." });
    git(made.repo, "push", "--quiet", "origin", branchOf(workItem));
    c.send({ type: "planRename", requestId: 4, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 4)).toEqual({ type: "renamePlan", requestId: 4, branch: "owlery/second-name-2", blocked: "The remote origin holds a branch owlery/first-name, so the branch keeps its name." });
    c.send({ type: "planRename", requestId: 5, id: 9, title: "Second name" });
    expect(await c.message("error", (m) => m.requestId === 5)).toEqual({ type: "error", requestId: 5, message: "no work item 9" });
    c.send({ type: "planRename", requestId: 6, id: workItem.id, title: 7 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("a rename's plan needs the work item's new name");
    expect(c.messages.map((m) => m.type)).toEqual(["renamePlan", "renamePlan", "renamePlan", "renamePlan", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ title: "First name", branch: "owlery/first-name" }]);
  });

  it("answers a `planRename` of a work item with no branch yet with the branch a rename makes, and the reason where its worktree's HEAD names a branch; a rename of its name alone makes none, and a rename of its branch makes it at the worktree's HEAD, puts the worktree on it, and keeps that Owlery made it", async () => {
    // A read a minute away, so the branch the worktree's HEAD names meanwhile is not taken up before the rename.
    const { c, made, runDir, worktree, lone, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 60_000 });
    const before = branches();
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "Fix the login bug", branch: false });
    await c.message("done", (m) => m.requestId === 1);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Fix the login bug")).workItems[0]).toMatchObject({ title: "Fix the login bug", branch: null });
    expect(branches()).toBe(before);
    c.send({ type: "planRename", requestId: 2, id: 1, title: "Fix the login bug" });
    expect(await c.message("renamePlan", (m) => m.requestId === 2)).toEqual({ type: "renamePlan", requestId: 2, branch: "owlery/fix-the-login-bug", blocked: null });
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    const taken = "The worktree is on the branch fix/x, which becomes the work item's at Owlery's next read.";
    c.send({ type: "planRename", requestId: 3, id: 1, title: "Fix the login bug" });
    expect(await c.message("renamePlan", (m) => m.requestId === 3)).toEqual({ type: "renamePlan", requestId: 3, branch: "owlery/fix-the-login-bug", blocked: taken });
    c.send({ type: "renameWorkItem", requestId: 4, id: 1, title: "Fix the login bug", branch: true });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe(taken);
    git(worktree, "switch", "--quiet", "--detach");
    git(made.repo, "branch", "--quiet", "-D", "fix/x");
    expect(branches()).toBe(before);
    c.send({ type: "renameWorkItem", requestId: 5, id: 1, title: "Fix the login bug", branch: true });
    await c.message("done", (m) => m.requestId === 5);
    expect((await c.message("inbox", (m) => m.workItems[0]?.branch !== null)).workItems[0]).toMatchObject({ title: "Fix the login bug", branch: "owlery/fix-the-login-bug", ownsBranch: true });
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/fix-the-login-bug");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/fix-the-login-bug").trim()).toBe(lone);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ branch: "owlery/fix-the-login-bug", ownsBranch: true }]);
  });

  it("gives a work item with no branch yet one branch where a rename makes it while a read finds a commit in its worktree: the read's turn waits behind the rename's and then finds the branch made, as Owlery's", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const held = heldGit(made.base, '[ "$1" = switch ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "Fix the login bug", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    // The rename waits in git's switch. A commit made now is one the reads find, and their turn to give the work item a branch waits behind the rename's.
    commitFile(worktree, "first.txt");
    // A wait that measures time on purpose: the reads of several intervals find the commit within it, while the rename still waits.
    await pause(300, "reads of several intervals while the rename waits");
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    // A wait that measures time on purpose: the reads' turns that waited behind the rename end within it.
    await pause(300, "the reads' turns behind the rename");
    const listed = c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((w) => w.branch !== null).map((w) => [w.branch, w.ownsBranch]) : []));
    expect(listed.length).toBeGreaterThan(0);
    expect(new Set(listed.map((pair) => JSON.stringify(pair)))).toEqual(new Set([JSON.stringify(["owlery/fix-the-login-bug", true])]));
    expect(branches()).toBe("main\nowlery/fix-the-login-bug\n");
  });

  it("makes no branch for a work item archived while a read's turn to give it one waited behind a creation", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const held = heldGit(made.base);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Beside it", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    // The creation waits in `git worktree add`, and the reads' turns to give work item 1 a branch at this commit wait behind it.
    commitFile(worktree, "first.txt");
    // A wait that measures time on purpose: the reads of several intervals find the commit within it, while the creation still waits.
    await pause(300, "reads of several intervals while the creation waits");
    c.send({ type: "archiveWorkItem", requestId: 2, id: 1, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    held.release();
    await c.message("workItemCreated", (m) => m.requestId === 1);
    // A wait that measures time on purpose: a branch made by a read's turn that waited behind the creation would stand within it.
    await pause(300, "a branch made by a read's turn behind the creation");
    // The creation picked no branch, so it made none either.
    expect(branches()).toBe("main\n");
    expect(git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("HEAD");
    expect((await c.message("inbox", (m) => m.archived.length > 0)).archived).toMatchObject([{ id: 1, branch: null }]);
  });

  it("answers a `planRename` and a rename of the branch of a work item on a branch Owlery did not make with the reason, renames nothing, and renames its name alone", async () => {
    const made = repository();
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    git(made.repo, "branch", "--quiet", "picked");
    const { repo: _repo, ...picked } = await createWorktree({ folder: made.repo, title: "Picked", root: made.root, branch: "picked" });
    writeStore(runDir, made.repo, [{ id: 1, title: "Picked", createdAt: 1, ...picked }]);
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const kept = "The branch picked is not one Owlery made, so it keeps its name.";
    c.send({ type: "planRename", requestId: 1, id: 1, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 1)).toEqual({ type: "renamePlan", requestId: 1, branch: "owlery/second-name", blocked: kept });
    c.send({ type: "renameWorkItem", requestId: 2, id: 1, title: "Second name", branch: true });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(kept);
    c.send({ type: "renameWorkItem", requestId: 3, id: 1, title: "Second name", branch: false });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Second name")).workItems[0]).toMatchObject({ branch: "picked", ownsBranch: false });
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["main", "picked"]);
  });

  it("sends no list read from a branch's old name while the branch is being renamed", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 20 });
    commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    const held = heldGit(made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    // A rename of the name alone, of the same work item, is answered meanwhile. It changes nothing here, and it does not end the other rename's hold on the reads.
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "First name", branch: false });
    await c.message("done", (m) => m.requestId === 2);
    // Git's own rename takes the old name away a moment before the daemon hears that it ended. The case stretches that moment: the branch leaves its old name here, and the reads of several intervals pass.
    git(made.repo, "branch", "-M", branchOf(workItem), "owlery/elsewhere");
    // A wait that measures time on purpose: the reads of several intervals pass within it while the branch has left its old name.
    await pause(300, "reads of several intervals with the branch renamed");
    expect(c.messages).toEqual([{ type: "done", requestId: 2 }]);
    c.messages.length = 0;
    git(made.repo, "branch", "-M", "owlery/elsewhere", branchOf(workItem));
    held.release();
    expect((await c.message("inbox")).workItems).toMatchObject([{ title: "Second name", branch: "owlery/second-name", newCommits: 1, commits: [{ subject: "add work.txt" }] }]);
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
  });

  it("drops a read of a branch's old name that began before the rename and ends after it", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 20 });
    commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    // A read of the commits asks git for the branch's head and its counts with this one process, which no rename runs.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    expect((await c.message("inbox")).workItems).toMatchObject([{ branch: "owlery/second-name", newCommits: 1 }]);
    // The read that waited now asks git for the old name, which is gone.
    held.release();
    // A wait that measures time on purpose: a list read from the old name would have been sent within it.
    await pause(300, "a list read from the old name");
    expect(c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.map((w) => [w.branch, w.newCommits, w.commits?.length]) : []))).toEqual([["owlery/second-name", 1, 1]]);
  });

  it("runs a rename of a branch after a creation that is under way, so the two never take one branch", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    git(made.origin, "branch", "--quiet", "owlery/taken-name");
    git(made.repo, "fetch", "--quiet", "origin");
    const { c, workItem } = await withWorkItem(made);
    const held = heldGit(made.base);
    // The creation checks out the remote's branch as a local branch of its name, the one the rename's name gives.
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Picked", branch: "origin/owlery/taken-name", kind: "shell", cols: 80, rows: 24 });
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "Taken name", branch: true });
    // The creation made its branch and waits in `git worktree add`. A plan is a read, and does not wait behind it.
    c.send({ type: "planRename", requestId: 3, id: workItem.id, title: "Meanwhile" });
    await c.message("renamePlan", (m) => m.requestId === 3);
    expect(c.messages.map((m) => m.type)).toEqual(["renamePlan"]);
    held.release();
    expect((await c.message("workItemCreated", (m) => m.requestId === 1)).workItem.branch).toBe("owlery/taken-name");
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id && w.title === "Taken name"))).workItems.map((w) => w.branch).sort()).toEqual(["owlery/taken-name", "owlery/taken-name-2"]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim().split("\n").map((line) => line.trim())).toEqual(["+ owlery/taken-name", "+ owlery/taken-name-2"]);
    expect(git(made.repo, "for-each-ref", "--format=%(upstream:short)", "refs/heads/owlery/taken-name").trim()).toBe("origin/owlery/taken-name");
  });
});
