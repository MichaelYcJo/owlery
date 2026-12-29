// layer: daemon
// What the inbox says of a work item's branch (`src/daemon/daemon-reads.ts`):
// its new commits and changes, how far it is ahead of its base and behind
// it, and the branch the read makes for a work item that has none yet.
// Each creation names no kind of pane, so no case starts one: the commit
// read beside the agent state of the work item's shell pane stands in
// `daemon-reads-branches-pane.test.ts`. Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent. The other
// cases of the group "the inbox" stand in `daemon-inbox.test.ts` and
// `daemon-panes-agent-state.test.ts`, and the 20 newest commits a branch
// lists, by a call, in `branch-since-base.test.ts`.
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { PULL_REQUEST_URL, ghStandIn } from "./chain-run";
import { branchedWorktree, branchOf, commitFile, git } from "./repositories";
import { type Client, cleanups, daemon, client, watchedGit, heldGit, READ_OF_THE_BRANCHES, clone, runFolderWithWorkItem, daemonWithoutBranch, daemonAtBase, branchedByRename, logged, noBranchWorld, listsRead } from "./daemon-run";
import { world } from "./worlds";
import { type Inbox, repository, commit, inboxes } from "./daemon-inbox-cases";
import { pause } from "./waits";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());
/** The world of `daemonWithoutBranch` for the case whose work item's name holds no letter. */
const oddTitle = world(() => noBranchWorld("?!"));

describe("the inbox", () => {
  it("asks git for a branch's log and diff only where its head moved since it last read them, and tells every client of a head that moved though the count stayed", async () => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Amended", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so each read is of the branch.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    const watched = watchedGit(base);
    /** Waits until the daemon has read the counts three more times. A read of a repository's branches runs one `for-each-ref` with an `ahead-behind` atom (`branch-since-base.ts#readBranches`), and nothing but a read of a branch runs one, as `daemon-run.ts#READ_OF_THE_BRANCHES` says. */
    const reads = (): number => watched.noted().filter((line) => line.startsWith("for-each-ref ") && line.includes("%(ahead-behind:")).length;
    const threeReads = async (): Promise<void> => {
      const before = reads();
      await c.until(() => (reads() >= before + 3 ? true : undefined));
    };
    // The branch was just made, and its head is where the creation left the worktree.
    await threeReads();
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([0, 0]);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.commits?.[0]?.subject === "add one.txt");
    await threeReads();
    // Three logs at a head: the branch's commits (`branch-since-base.ts#branchCommits`), the work it took from another work item's branch (`commit-reads.ts#takenWork`) and the build's commits (`branch-since-base.ts#buildCommits`).
    // Two diffs at a head: the files the branch changed (`branch-since-base.ts#branchChanges`) and whether it holds a build (`chain/standing.ts#buildAt`).
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([3, 2]);
    git(workItem.worktree, "commit", "--quiet", "--amend", "-m", "add one, said better");
    const amended = await c.message("inbox", (m) => m.workItems[0]?.commits?.[0]?.subject === "add one, said better");
    expect(amended.workItems[0]).toMatchObject({ newCommits: 1, commits: [{ subject: "add one, said better", added: 1, removed: 0 }] });
    await threeReads();
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([6, 4]);
    // One for the creation, one for the rename, one for the commit and one for the amended one.
    expect(inboxes(c).map((m) => m.workItems[0]?.commits?.[0]?.subject)).toEqual([undefined, undefined, "add one.txt", "add one, said better"]);
  });

  it("sends the head of its reading of a work item's branch whole, with the inspection read there, and the head it sends moves with the branch (S8, #1474)", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Headed", cols: 80, rows: 24 });
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    commit(workItem.worktree, "one.txt");
    const first = git(workItem.worktree, "rev-parse", "HEAD").trim();
    expect(first).toHaveLength(40);
    expect((await c.message("inbox", (m) => m.workItems[0]?.branchHead === first)).workItems[0]).toMatchObject({ branchHead: first, inspection: null });
    commit(workItem.worktree, "two.txt");
    const second = git(workItem.worktree, "rev-parse", "HEAD").trim();
    expect((await c.message("inbox", (m) => m.workItems[0]?.branchHead === second)).workItems[0]?.branchHead).toBe(second);
  });

  it("reads the branches of a repository's two work items with one git process at each read where nothing moved, and every client keeps the counts it holds", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const one = await branchedWorktree({ folder: repo, title: "One", root });
    const two = await branchedWorktree({ folder: repo, title: "Two", root });
    commit(one.worktree, "one.txt");
    writeFileSync(join(runDir, "work-items.json"), JSON.stringify([{ id: 1, title: "One", createdAt: 1, ...one }, { id: 2, title: "Two", createdAt: 2, ...two }]));
    // No interval passes in the case, so each read of the commits is a `readLists`'s.
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 5000 });
    const c = await client(url);
    const other = await client(url);
    const counts = (m: { workItems: WorkItem[] }) => m.workItems.map((w) => [w.newCommits, w.aheadOfBase, w.behindBase]);
    const held = [
      [1, 1, 0],
      [0, 0, 0],
    ];
    expect([counts(await c.message("ready")), counts(await other.message("ready"))]).toEqual([held, held]);
    const watched = watchedGit(base);
    const otherFrom = other.messages.length;
    for (let requestId = 1; requestId <= 3; requestId++) {
      const from = watched.noted().length;
      c.send({ type: "readLists", requestId });
      await c.message("done", (m) => m.requestId === requestId);
      expect(watched.noted().slice(from)).toEqual([expect.stringMatching(/^for-each-ref --format=.*%\(ahead-behind:/)]);
      expect(counts(c.messages.at(-2) as Inbox)).toEqual(held);
    }
    expect(other.messages.slice(otherFrom)).toEqual([]);
  });

  it("tells every client how far a work item's branch is ahead of its base branch and how far behind it: behind by a commit the base gained while the branch's head stayed, not ahead by the commits the base gained and the branch merged in, and by none either way once the base holds the branch", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Ahead", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the base later merges.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    expect([workItem.baseBranch, workItem.aheadOfBase, workItem.behindBase]).toEqual(["main", 0, 0]);
    const counts = (m: Inbox) => [m.workItems[0]?.aheadOfBase, m.workItems[0]?.behindBase, m.workItems[0]?.newCommits];
    commit(workItem.worktree, "own.txt");
    await c.message("inbox", (m) => counts(m).join() === "1,0,1");
    const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
    commit(repo, "on-main.txt");
    // The branch's head and its counts since the base commit stay, and the inbox is for the base that moved.
    const behind = await c.message("inbox", (m) => counts(m).join() === "1,1,1");
    expect(git(workItem.worktree, "rev-parse", "HEAD").trim()).toBe(head);
    expect(behind.workItems[0]?.commits?.map((each) => each.subject)).toEqual(["add own.txt"]);
    git(workItem.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    // Three commits since the base commit: the branch's own, the base's and the merge. The base holds its own.
    await c.message("inbox", (m) => counts(m).join() === "2,0,3");
    git(repo, "merge", "--quiet", "--ff-only", branchOf(workItem));
    // The branch's head and its count stay, and the inbox is for the base that moved.
    await c.message("inbox", (m) => counts(m).join() === "0,0,3");
  });

  it("tells every client how far a work item's branch is ahead of a remote's branch: by its own commit, by none once a fetch brought that commit to the remote's branch, and by no count once a fetch pruned it", async () => {
    const { repo, origin, root } = clone();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Ahead of the remote", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the remote later pulls.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    expect([workItem.baseBranch, workItem.aheadOfBase, workItem.behindBase]).toEqual(["origin/main", 0, 0]);
    const counts = (m: Inbox) => [m.workItems[0]?.baseBranch, m.workItems[0]?.aheadOfBase, m.workItems[0]?.behindBase, m.workItems[0]?.newCommits].join();
    commit(workItem.worktree, "own.txt");
    await c.message("inbox", (m) => counts(m) === "origin/main,1,0,1");
    git(origin, "pull", "--quiet", "--ff-only", repo, branchOf(workItem));
    git(repo, "fetch", "--quiet", "origin");
    await c.message("inbox", (m) => counts(m) === "origin/main,0,0,1");
    git(origin, "checkout", "--quiet", "-b", "renamed");
    git(origin, "branch", "--quiet", "-D", "main");
    git(repo, "fetch", "--quiet", "--prune", "origin");
    await c.message("inbox", (m) => counts(m) === "origin/main,,,1");
  });

  it("gives a work item cut from no branch, and one whose base branch is gone, no count of commits ahead and none behind", async () => {
    const { repo, root } = repository();
    git(repo, "checkout", "--quiet", "--detach");
    // No local branch and no remote: the repository has no default base.
    git(repo, "branch", "--quiet", "-D", "main");
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "From a commit", cols: 80, rows: 24 });
    const detached = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect([detached.baseBranch, detached.aheadOfBase, detached.behindBase]).toEqual([null, null, null]);
    git(repo, "checkout", "--quiet", "-b", "feature");
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "From a feature", cols: 80, rows: 24 });
    const cut = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    expect([cut.baseBranch, cut.aheadOfBase, cut.behindBase]).toEqual(["feature", 0, 0]);
    commit(detached.worktree, "one.txt");
    git(repo, "checkout", "--quiet", "--detach");
    git(repo, "branch", "--quiet", "-D", "feature");
    const inbox = await c.message("inbox", (m) => m.workItems[1]?.aheadOfBase === null && m.workItems[0]?.newCommits === 1);
    expect(inbox.workItems.map((w) => [w.baseBranch, w.aheadOfBase, w.behindBase, w.newCommits])).toEqual([[null, null, null, 1], ["feature", null, null, 0]]);
  });

  it("gives a work item whose branch is gone no count, no commits and no changes", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Removed", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the case then removes.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1);
    git(repo, "worktree", "remove", "--force", workItem.worktree);
    git(repo, "branch", "--quiet", "-D", branchOf(workItem));
    const gone = await c.message("inbox", (m) => m.workItems[0]?.newCommits === null);
    // Nor an inspection, nor the head it was read at, nor what came back on a way back, nor the work it took, nor who plans and who builds, nor its workflow's skeleton and names, nor the build's commits or whether the base took one, nor whether a build stands or is owed, nor that it holds no records root, nor its hotfix reading: what was read of the branch went with it, so the work item carries no `inspection`, no `cameBack`, no `took`, no `roles`, no `skeleton`, no `workflow`, no `buildCommits`, no `buildTaken`, no `built`, no `buildOwed`, no `noRecords` and no `hotfix`.
    const { inspection: _inspection, branchHead: _branchHead, cameBack: _cameBack, took: _took, roles: _roles, skeleton: _skeleton, workflow: _workflow, buildCommits: _buildCommits, buildTaken: _buildTaken, built: _built, buildOwed: _buildOwed, noRecords: _noRecords, hotfix: _hotfix, ...read } = workItem;
    // Its folder went with the worktree, so nothing runs in it and a hand act is held for that reason.
    expect(gone.workItems).toEqual([{ ...read, aheadOfBase: null, behindBase: null, newCommits: null, commits: null, changes: null, handHeld: `The folder of work item ${String(workItem.id)} is gone: ${workItem.worktree}.` }]);
    expect("inspection" in gone.workItems[0]!).toBe(false);
    // The count went with the reading, in the same message, and no message held the count of the gone head beside no reading.
    expect(inboxes(c).flatMap((m) => m.workItems).filter((item) => item.commits === null && item.newCommits !== null)).toEqual([]);
  });

  it("tells every client, within a read, that a work item's folder went and that it came back, though nothing else of the work item changed (#1225)", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Moved", cols: 80, rows: 24 });
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    await c.message("inbox", (m) => m.workItems[0]?.branch === workItem.branch && m.workItems[0]?.handHeld === null);
    // The folder moves away and back as a person's move in the Finder would, and no commit, record or pane changes meanwhile.
    renameSync(workItem.worktree, `${workItem.worktree}.away`);
    await c.message("inbox", (m) => m.workItems[0]?.handHeld === `The folder of work item ${String(workItem.id)} is gone: ${workItem.worktree}.`);
    renameSync(`${workItem.worktree}.away`, workItem.worktree);
    expect((await c.message("inbox", (m) => m.workItems[0]?.handHeld !== `The folder of work item ${String(workItem.id)} is gone: ${workItem.worktree}.`)).workItems[0]?.handHeld).toBeNull();
  });

  it("tells every client that a work item's folder is back where a list sent while it was away said it was gone, though no read saw it away (#1225)", async () => {
    const { repo, root } = repository();
    // No read runs by itself in the case: each is the one a `readLists` asks for, so the folder's absence falls between two reads, as a short one does.
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 600_000 });
    const c = await client(url);
    const watching = await client(url);
    await c.message("ready");
    await watching.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Moved", cols: 80, rows: 24 });
    const workItem = (await c.message("workItemCreated")).workItem;
    const gone = `The folder of work item ${String(workItem.id)} is gone: ${workItem.worktree}.`;
    await watching.message("inbox", (m) => m.workItems[0]?.id === workItem.id && m.workItems[0]?.handHeld === null);
    renameSync(workItem.worktree, `${workItem.worktree}.away`);
    // A change of something else sends the list while the folder is away.
    c.send({ type: "setWorkItem", requestId: 2, id: workItem.id, pinned: true });
    await watching.message("inbox", (m) => m.workItems[0]?.pinned === true && m.workItems[0]?.handHeld === gone);
    renameSync(`${workItem.worktree}.away`, workItem.worktree);
    c.send({ type: "readLists", requestId: 3 });
    // The read finds the hand no longer held, and tells the client that asked nothing, too.
    await watching.message("inbox", (m) => m.workItems[0]?.pinned === true && m.workItems[0]?.handHeld === null);
  });

  /** Why a hand act is held in the one work item, as the newest lists a client was sent say it. */
  const heldAs = (c: Client): string | null | undefined => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).at(-1)?.handHeld;

  it.each(["came back", "went"])("tells every client that a work item's folder %s before the daemon's next read, though a client sent its last look in between (#1225)", async (moved) => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 600_000 });
    const c = await client(url);
    const watching = await client(url);
    await c.message("ready");
    await watching.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Moved", cols: 80, rows: 24 });
    const { id, worktree } = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 4);
    const gone = `The folder of work item ${String(id)} is gone: ${worktree}.`;
    c.send({ type: "readLists", requestId: 5 });
    await c.message("done", (m) => m.requestId === 5);
    await watching.until(() => (heldAs(watching) === null ? true : undefined));
    if (moved === "came back") {
      renameSync(worktree, `${worktree}.away`);
      c.send({ type: "setWorkItem", requestId: 2, id, pinned: true });
      await watching.until(() => (heldAs(watching) === gone ? true : undefined));
      renameSync(`${worktree}.away`, worktree);
    } else renameSync(worktree, `${worktree}.away`);
    c.send({ type: "looked" });
    c.send({ type: "readLists", requestId: 3 });
    await watching.until(() => (heldAs(watching) === (moved === "came back" ? null : gone) ? true : undefined));
  });

  /**
   * Has the client `c` alone told that the work item's folder went, or that it
   * came back where `away`: the answer to its `readLists` waits for a held read
   * of the pull request, after the read of the counts, and the folder moves
   * meanwhile. `watching` holds what it was told before the move.
   */
  async function oneTold(away: boolean) {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { repo: _repo, ...place } = await branchedWorktree({ folder: repo, title: "Moved", root });
    const { worktree } = place;
    const head = git(worktree, "rev-parse", "HEAD").trim();
    const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head, pushed: head, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    const item = { id: 1, title: "Moved", createdAt: 1, ...place, pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest };
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify([{ id: 1, folder: repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [item] }]));
    const gh = ghStandIn(cleanups, base);
    const view = { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: head, baseRefName: "main", mergedAt: null, statusCheckRollup: [], updatedAt: "2026-12-16T09:00:00Z" }) };
    gh.answer("view", view);
    // Only a hello and a `readLists` read in the case, and each answer waits for what it reads.
    const { url } = await daemon({ runDir, worktreesRoot: root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, commitPollMs: 600_000, prPollMs: 600_000, prRestPollMs: 600_000, readyWaitMs: 600_000, listsWaitMs: 600_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    const gone = `The folder of work item 1 is gone: ${worktree}.`;
    const move = (back: boolean): void => (back ? renameSync(`${worktree}.away`, worktree) : renameSync(worktree, `${worktree}.away`));
    if (away) move(false);
    gh.answer("view", { ...view, held: true });
    c.send({ type: "readLists", requestId: 2 });
    await c.until(() => (gh.calls().some((_, index) => gh.heldBy(index + 1) !== null) ? true : undefined));
    // A hello's `ready` waits for the read of the counts, so that read has ended before the folder moves.
    const watching = await client(url);
    await watching.message("ready");
    expect([heldAs(c), heldAs(watching)]).toEqual(away ? [gone, gone] : [null, null]);
    move(away);
    gh.release("view");
    await c.message("done", (m) => m.requestId === 2);
    expect([heldAs(c), heldAs(watching)]).toEqual(away ? [null, gone] : [gone, null]);
    return { c, watching, back: () => move(true) };
  }

  it("tells a client that a work item's folder is back where it alone was told that the folder was gone (#1225)", async () => {
    const { c, watching, back } = await oneTold(false);
    back();
    watching.send({ type: "readLists", requestId: 3 });
    await c.until(() => (heldAs(c) === null ? true : undefined));
  });

  it.each(["came back", "stayed away"])("tells every client of a work item's folder that %s, where one client's `ready` alone said that the folder was gone (#1225)", async (moved) => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 600_000, readyWaitMs: 0 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Moved", cols: 80, rows: 24 });
    const { id, worktree } = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    await listsRead(c);
    const gone = `The folder of work item ${String(id)} is gone: ${worktree}.`;
    // The hello's read is held at git until its `ready` has come, so the `ready` goes out before that read compares what was told.
    const held = heldGit(base, READ_OF_THE_BRANCHES);
    renameSync(worktree, `${worktree}.away`);
    const late = await client(url);
    await late.message("ready");
    expect([heldAs(late), heldAs(c)]).toEqual([gone, null]);
    if (moved === "came back") renameSync(`${worktree}.away`, worktree);
    held.release();
    const now = moved === "came back" ? null : gone;
    await late.until(() => (heldAs(late) === now && heldAs(c) === now ? true : undefined));
  });

  it("tells every client that a work item's folder is back where one client alone was told so (#1225)", async () => {
    const { c, watching } = await oneTold(true);
    c.send({ type: "readLists", requestId: 3 });
    await watching.until(() => (heldAs(watching) === null ? true : undefined));
  });

  it("tells every client of a branch that is gone where the work item was cut from no branch, though its count ahead of a base and behind it read none before and none after", async () => {
    const { repo, root } = repository();
    git(repo, "checkout", "--quiet", "--detach");
    // No local branch and no remote: the work item has no base branch, so no read counts how far it stands from one.
    git(repo, "branch", "--quiet", "-D", "main");
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Removed from a commit", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the case then removes.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    expect([workItem.baseBranch, workItem.aheadOfBase, workItem.behindBase]).toEqual([null, null, null]);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1);
    git(repo, "worktree", "remove", "--force", workItem.worktree);
    git(repo, "branch", "--quiet", "-D", branchOf(workItem));
    const gone = await c.message("inbox", (m) => m.workItems[0]?.newCommits === null);
    expect(gone.workItems[0]).toMatchObject({ aheadOfBase: null, behindBase: null, newCommits: null, commits: null, changes: null });
  });

  it("reads a work item with no branch yet at its worktree's HEAD: its commit there, which a tag holds, is one new commit, ahead of the base by one, with the file it changed and no inspection, and no branch is made", async () => {
    const { c, worktree, lone, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const before = branches();
    const read = await c.until(() => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).find((item) => item.newCommits === 1 && item.inspection !== undefined));
    expect(read).toMatchObject({
      branch: null,
      ownsBranch: false,
      aheadOfBase: 1,
      behindBase: 0,
      newCommits: 1,
      commits: [{ hash: git(worktree, "rev-parse", "--short", lone).trim(), subject: "add lone.txt" }],
      changes: { files: 1, added: 1, removed: 0, list: [{ path: "lone.txt", added: 1, removed: 0 }] },
      inspection: null,
      // No routing names the directory of a work item with no branch, so every commit counts as the build's.
      buildCommits: 1,
    });
    expect(branches()).toBe(before);
  });

  /** The first list that carries the work item number 1 with a branch. */
  const branched = (c: Awaited<ReturnType<typeof client>>) => c.message("inbox", (m) => typeof m.workItems.find((w) => w.id === 1)?.branch === "string").then((m) => m.workItems.find((w) => w.id === 1));

  it("makes the branch owlery/<slug of the title> at a commit made in the worktree of a work item with no branch yet, at the next read, puts the worktree on it, and keeps that Owlery made it", async () => {
    const { c, made, runDir, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const first = commitFile(worktree, "first.txt");
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/no-branch-yet");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(first);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ branch: "owlery/no-branch-yet", ownsBranch: true }]);
  });

  it("names the branch it makes after the worktree's folder where the work item's title leaves no slug", async () => {
    const { c, worktree } = await daemonWithoutBranch(oddTitle, { commitPollMs: 20 });
    commitFile(worktree, "first.txt");
    expect((await branched(c))?.branch).toBe(`owlery/${basename(worktree)}`);
  });

  it("numbers the branch it makes -2 where a local branch bears the name the title gives, and leaves that branch as it was", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    git(made.repo, "branch", "--quiet", "owlery/no-branch-yet", "main");
    const first = commitFile(worktree, "first.txt");
    expect((await branched(c))?.branch).toBe("owlery/no-branch-yet-2");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet-2").trim()).toBe(first);
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(git(made.repo, "rev-parse", "main").trim());
  });

  it("takes up the branch its worktree's HEAD names, as one Owlery did not make, and makes no branch of its own", async () => {
    const { c, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await branched(c)).toMatchObject({ branch: "fix/x", ownsBranch: false });
    expect(branches()).toBe("fix/x\nmain\n");
  });

  it("takes up the branch its worktree's HEAD names at the base commit, before any commit is made there", async () => {
    const { c, worktree, branches } = await daemonAtBase(false);
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await branched(c)).toMatchObject({ branch: "fix/x", ownsBranch: false });
    expect(branches()).toBe("feature\nfix/x\nmain\n");
  });

  it("reads the base's hotfix prefix at the creation of a work item with no branch, so a hotfix branch its worktree's HEAD takes up at the base commit carries its hotfix reading, though the head did not move (H3 of #64)", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Urgent", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect([workItem.branch, workItem.hotfix]).toEqual([null, null]);
    git(workItem.worktree, "switch", "--quiet", "-c", "hotfix/x");
    expect(await branched(c)).toMatchObject({ branch: "hotfix/x", aheadOfBase: 0, hotfix: { prefix: "hotfix/" } });
  });

  it("makes no branch at the base commit of a work item whose base branch was deleted, though no ref holds that commit then, and makes it at a commit made in the worktree after", async () => {
    const { c, made, worktree, branches } = await daemonAtBase(true);
    expect(branches()).toBe("main\n");
    // A wait that measures time on purpose: a read comes every 20 ms, so it holds a dozen of them.
    await pause(300, "a dozen reads at the base commit");
    expect(branches()).toBe("main\n");
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.map((w) => w.branch) : []))).not.toContainEqual(expect.any(String));
    const first = commitFile(worktree, "first.txt");
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(first);
  });

  it("makes no branch while a rebase is under way in the worktree and says why in the log, and makes it at a read after the rebase has ended", async () => {
    const said = logged();
    const { c, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const before = branches();
    const marker = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "rebase-merge").trim();
    mkdirSync(marker);
    commitFile(worktree, "first.txt");
    await c.until(() => (said.some((line) => line.startsWith("the branch of work item 1 was not made:") && line.includes("cannot switch branch while rebasing")) ? true : undefined));
    expect(branches()).toBe(before);
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.map((w) => w.branch) : []))).not.toContainEqual(expect.any(String));
    rmSync(marker, { recursive: true });
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
  });

  it("sends no inbox while the counts stay as they were", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Quiet", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so the commit's read makes none and sends no inbox for one.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    c.messages.length = 0;
    // A wait that measures time on purpose: ten intervals and more pass within it while the counts stay as they were.
    await pause(200, "ten intervals with the counts unchanged");
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    // One for the commit alone, over ten intervals and more.
    expect(inboxes(c).map((m) => m.workItems[0]?.newCommits)).toEqual([1]);
  });

  it("gives a work item from before the base commit was recorded no count and no `inspection`, beside one that has them", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const before = await branchedWorktree({ folder: repo, title: "Before", root });
    const after = await branchedWorktree({ folder: repo, title: "After", root });
    commit(before.worktree, "before.txt");
    commit(after.worktree, "after.txt");
    const { baseCommit: _none, ...old } = before;
    writeFileSync(join(runDir, "work-items.json"), JSON.stringify([{ id: 1, title: "Before", createdAt: 1, ...old }, { id: 2, title: "After", createdAt: 2, ...after }]));
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    const lists = await listsRead(c);
    expect(lists.workItems.map((w) => [w.baseCommit, w.newCommits, w.commits?.length ?? null, w.changes?.files ?? null])).toEqual([[null, null, null, null], [after.baseCommit, 1, 1, 1]]);
    expect(lists.workItems.map((w) => ("inspection" in w ? w.inspection : "none"))).toEqual(["none", null]);
    expect(lists.workItems.map((w) => ("branchHead" in w ? "head" : "none"))).toEqual(["none", "head"]);
    commit(after.worktree, "again.txt");
    const inbox = await c.message("inbox", (m) => m.workItems[1]?.newCommits === 2);
    expect(inbox.workItems[0]).toMatchObject({ id: 1, baseCommit: null, newCommits: null, commits: null, changes: null });
    expect("inspection" in inbox.workItems[0]!).toBe(false);
    expect("branchHead" in inbox.workItems[0]!).toBe(false);
  });
});
