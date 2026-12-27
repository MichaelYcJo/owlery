// layer: pty
// What the inbox says of a work item's branch (`src/daemon/daemon-reads.ts`)
// beside the work item's shell pane: a commit read as one new commit, on the
// branch the read makes at it, while the pane the creation opened is listed
// with no agent state. The case reads what the daemon lists of the pane, which
// it keeps only while the pane runs, so it needs this layer; the other cases
// of the branch's read stand in `daemon-reads-branches.test.ts`. The daemon
// runs on the fake adapter, on a temporary repository, and no case starts an
// agent.
import { describe, expect, it } from "vitest";
import { git } from "./repositories";
import { ASLEEP, NOTHING_NEW, daemon, client } from "./daemon-run";
import { repository, commit } from "./daemon-inbox-cases";

describe("the inbox", () => {
  it("shows a commit made in a work item's worktree as one new commit, with its hash, its subject, its time, its lines and the file it changed, on the branch the read makes at it, and no agent state for its shell pane", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 40 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Committed to", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    expect(workItem).toMatchObject(NOTHING_NEW);
    /** The newest commit of the worktree's branch, as the daemon lists one that adds a file of one line. */
    const newest = (subject: string) => ({ hash: git(workItem.worktree, "rev-parse", "--short", "HEAD").trim(), subject, at: Number(git(workItem.worktree, "log", "-1", "--format=%ct").trim()) * 1000, added: 1, removed: 0 });
    commit(workItem.worktree, "one.txt");
    const one = newest("add one.txt");
    // The work item has no branch until a read finds the commit, and the read makes it there. The branch's making and the read's counts each send an inbox, in either order.
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1 && m.workItems[0].aheadOfBase === 1 && m.workItems[0].branch !== null);
    expect(inbox.workItems).toEqual([{ ...workItem, branch: "owlery/committed-to", ownsBranch: true, aheadOfBase: 1, newCommits: 1, buildCommits: 1, built: true, branchHead: git(workItem.worktree, "rev-parse", "HEAD").trim(), commits: [one], changes: { files: 1, added: 1, removed: 0, list: [{ path: "one.txt", added: 1, removed: 0 }] }, state: ASLEEP }]);
    expect(inbox.sessions).toEqual([{ ...session, state: null }]);
    commit(workItem.worktree, "two.txt");
    const two = newest("add two.txt");
    const later = await c.message("inbox", (m) => m.workItems[0]?.newCommits === 2);
    // Newest first.
    expect(later.workItems[0]?.commits).toEqual([two, one]);
    expect(later.workItems[0]?.changes).toEqual({ files: 2, added: 2, removed: 0, list: [{ path: "one.txt", added: 1, removed: 0 }, { path: "two.txt", added: 1, removed: 0 }] });
  });
});
