// layer: daemon
// The delete of a work item whose worktree holds a submodule, through the
// daemon (`src/daemon/daemon-work-items.ts#WorkItemsSubject.deleteOne`): git
// removes such a worktree only by force, which the daemon gives it where the
// loss it read names nothing lost, and what changed inside the submodule since
// the person read the loss refuses the delete. What the loss names is
// `submodule-loss.test.ts`'s. No case starts a pane or an agent.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { NONE_RUNNING, cleanups } from "./daemon-run";
import { lossOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { git } from "./repositories";
import { SUB, adds, addsUnreached, gitDirectory, initializes, library } from "./submodule-worktrees";

/** A daemon with a work item whose worktree holds the submodule `sub`, made ready and clean. */
async function world(add: (repo: string, from: string) => void = adds) {
  const made = repository();
  add(made.repo, library(cleanups));
  const on = await withWorkItem(made, {}, null);
  const { worktree } = on.workItem;
  initializes(worktree);
  return { ...made, ...on, worktree, at: gitDirectory(worktree), sub: join(worktree, SUB) };
}

describe("the delete of a work item whose worktree holds a submodule", () => {
  it("runs without the person's force where nothing would be lost, names the submodule in the loss, and leaves no folder, no git directory and no branch (D5)", async () => {
    const { c, repo, worktree, at, workItem } = await world();
    expect(readdirSync(join(at, "modules"))).toEqual([SUB]);
    expect(() => git(repo, "worktree", "remove", worktree)).toThrow("submodules cannot be moved or removed");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ submodules: [SUB], submoduleCount: 1, commitCount: 0, uncommittedCount: 0, untrackedCount: 0 });
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    expect([existsSync(worktree), existsSync(at), readdirSync(dirname(worktree)), git(repo, "branch", "--list", "owlery/*")]).toEqual([false, false, [], ""]);
  });

  it("runs so too where the submodule stands at the commit the work item started with and no branch of the clone holds it", async () => {
    const { c, worktree, workItem } = await world((repo, from) => { addsUnreached(repo, from, "a clone git made shallow"); });
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ submodules: [SUB], commits: [] });
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    expect(existsSync(worktree)).toBe(false);
  });

  it("is refused where a file inside the submodule changed since the person read the loss, and again unforced where the loss names that file, and removes nothing (D6)", async () => {
    const { c, repo, worktree, sub, workItem } = await world();
    const loss = await lossOf(c, workItem.id);
    writeFileSync(join(sub, "a.txt"), "changed since\n");
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("What the delete would remove has changed. Read it again.");
    const read = await lossOf(c, workItem.id);
    expect(read.uncommitted).toEqual(["sub/a.txt"]);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: read.stamp, force: false, running: NONE_RUNNING });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("The work item holds work a delete would lose. Check Force delete to delete it anyway.");
    expect([git(sub, "status", "--porcelain"), git(repo, "branch", "--list", workItem.branch ?? "").trim()]).toEqual([" M a.txt\n", `+ ${workItem.branch}`]);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: read.stamp, force: true, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    expect(existsSync(worktree)).toBe(false);
  });
});
