// layer: daemon
// The commits past the merge as the lists carry them (`WorkItem.sinceMerge`,
// issue #2013): beside which facts a list gives the count, what a read of the
// branches costs a merged work item, and where a list carries none. Each
// daemon runs on a copy of one world, a work item whose stored pull request
// merged by a squash its base holds, with a real git and a `gh` that answers
// no call. Which commits count is `since-merge.test.ts`'s, and the words are
// `view-line.test.ts`'s and `view-merge-pull-request.test.ts`'s.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { answerTo } from "./daemon-archive-cases";
import { type Client, NONE_RUNNING, cleanups, client, daemon, itemOf, listsRead, silent, storedWorkItemsWorld, watchedGit, withDirectory } from "./daemon-run";
import { commitFile, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const storeFile = (runDir: string): string => join(runDir, "repositories.json");
const storedIn = (runDir: string) => JSON.parse(readFileSync(storeFile(runDir), "utf8")) as { repositories: { workItems: { worktree: string; branch: string; pullRequest: PullRequest | null }[] }[] };

const made = world(async () => {
  const { base, repo, root, runDir } = await storedWorkItemsWorld(["Merged"]);
  const store = storedIn(runDir);
  const item = store.repositories[0]!.workItems[0]!;
  const head = commitFile(item.worktree, "one.txt");
  git(repo, "merge", "--quiet", "--squash", item.branch);
  git(repo, "commit", "--quiet", "-m", "feat: the work (#7)");
  item.pullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "merged", head, pushed: head, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, mergeCommit: git(repo, "rev-parse", "main").trim() };
  writeFileSync(storeFile(runDir), JSON.stringify(store));
  return { base, repo, root, runDir, worktree: item.worktree, branch: item.branch, head };
});

/** A daemon on the run folder that reads only where it is asked to, and a client that was sent the lists of its first read. */
async function started({ runDir, root }: { runDir: string; root: string }, options: Partial<DaemonOptions> = {}) {
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: root, commandFor: silent, commitPollMs: 600_000, readyWaitMs: 60_000, listsWaitMs: 60_000, ...options });
  const c = await client(url);
  await c.message("ready");
  return { d, c };
}

/** Has the daemon read the branches now, and gives work item 1 as its newest lists then carry it. */
async function readNow(c: Client): Promise<WorkItem> {
  await listsRead(c);
  return itemOf(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? [m] : [])).at(-1)!, 1)!;
}

describe("the commits past the merge in the lists", () => {
  it("come beside the facts of the head they were read at, stand in no store, and are read again by a daemon that starts (S8, S16)", async () => {
    const copy = await made.copy(cleanups);
    const { d, c } = await started(copy);
    expect(await readNow(c)).not.toHaveProperty("sinceMerge");
    commitFile(copy.worktree, "two.txt");
    const head = commitFile(copy.worktree, "three.txt");
    expect(await readNow(c)).toMatchObject({ branchHead: head, sinceMerge: { commits: 2 }, pullRequest: { state: "merged" } });
    // Each list carries the count with the head it was read at.
    for (const list of c.messages.filter((m) => m.type === "inbox")) expect([undefined, copy.head, head]).toContain(itemOf(list, 1)?.branchHead);
    expect(c.messages.filter((m) => m.type === "inbox").map((list) => itemOf(list, 1)!).filter(({ branchHead }) => branchHead === head).every(({ sinceMerge }) => sinceMerge?.commits === 2)).toBe(true);
    expect(readFileSync(storeFile(copy.runDir), "utf8")).not.toContain("sinceMerge");
    await d.close();
    expect(await readNow((await started(copy)).c)).toMatchObject({ sinceMerge: { commits: 2 } });
  });

  it("leave out the commits of the records alone, also once the branch holds the records' directory no more, and in a daemon that starts then (S10)", async () => {
    const copy = await made.copy(cleanups);
    const directory = withDirectory(copy);
    git(copy.worktree, "add", directory);
    git(copy.worktree, "commit", "--quiet", "-m", "chore: record the person's reversal");
    const { d, c } = await started(copy);
    expect(await readNow(c)).not.toHaveProperty("sinceMerge");
    commitFile(copy.worktree, "two.txt");
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 1 } });
    // Beside its own directory, another work item's records are none of its own.
    git(copy.worktree, "add", withDirectory({ worktree: copy.worktree, branch: "another-branch" }, "2-another"));
    git(copy.worktree, "commit", "--quiet", "-m", "docs: route another work item");
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 2 } });
    // A settle takes the directory off the base, and the branch with it. Nothing tells its records from another's then.
    git(copy.worktree, "rm", "-r", "--quiet", directory);
    git(copy.worktree, "commit", "--quiet", "-m", "chore: settle");
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 1 } });
    // The next pass reads the head that stayed, whose facts hold no directory now.
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 1 } });
    await d.close();
    expect(await readNow((await started(copy)).c)).toMatchObject({ sinceMerge: { commits: 1 } });
  });

  it("are read once the store holds the merge, though the head stayed, and then cost no process of git until something moves", async () => {
    const copy = await made.copy(cleanups);
    commitFile(copy.worktree, "two.txt");
    const store = storedIn(copy.runDir);
    const merged = store.repositories[0]!.workItems[0]!.pullRequest!;
    store.repositories[0]!.workItems[0]!.pullRequest = { ...merged, state: "closed" };
    writeFileSync(storeFile(copy.runDir), JSON.stringify(store));
    const watched = watchedGit(copy.base);
    const { d, c } = await started(copy);
    // The daemon looks once, in its own time, for the pull request of a work item that stores a closed one, and this is the last git of that look. A pass that ends after it leaves none under way of those the start began.
    await until(() => (watched.noted().some((line) => line.includes("%(upstream:remoteref)")) ? true : undefined), "the last git of the look for a pull request");
    await readNow(c);
    /** Work item 1 once a pass read, and the names of the git commands that pass ran, in order of the alphabet. */
    const passed = async (): Promise<[WorkItem["sinceMerge"], string[]]> => {
      const from = watched.noted().length;
      const { sinceMerge } = await readNow(c);
      return [sinceMerge, watched.noted().slice(from).map((line) => line.split(" ")[0]!).sort()];
    };
    expect(await passed()).toEqual([undefined, ["for-each-ref"]]);
    d["parts"].store.setWorkItem(1, { pullRequest: merged });
    // The read of a pass calls the count a change once, which is what sends the lists nobody asked for.
    const read = (): Promise<boolean> => d["parts"].reads.readBranch(d["parts"].store.workItem(1)!);
    expect([await read(), await read()]).toEqual([true, false]);
    d["parts"].store.setWorkItem(1, { pullRequest: { ...merged, state: "closed" } });
    expect([await read(), await read()]).toEqual([true, false]);
    d["parts"].store.setWorkItem(1, { pullRequest: merged });
    expect(await passed()).toEqual([{ commits: 1 }, ["cat-file", "config", "for-each-ref", "for-each-ref", "log"]]);
    expect(await passed()).toEqual([{ commits: 1 }, ["for-each-ref"]]);
    // The merged head is the branch's own again: the count is none, with no process beyond the read of the head.
    git(copy.worktree, "reset", "--quiet", "--hard", copy.head);
    const back = watched.noted().length;
    expect(await readNow(c)).not.toHaveProperty("sinceMerge");
    expect(watched.noted().slice(back).filter((line) => line.startsWith("cat-file --batch-check") || line.startsWith("config --get-regexp") || line.includes("refs/remotes/*/"))).toEqual([]);
  });

  it("go with the branch where it is gone, and with an archive, whose branch no read asks for (S15)", async () => {
    const copy = await made.copy(cleanups);
    commitFile(copy.worktree, "two.txt");
    const { c } = await started(copy);
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 1 } });
    git(copy.worktree, "checkout", "--quiet", "--detach");
    git(copy.repo, "branch", "--quiet", "-D", copy.branch);
    expect(await readNow(c)).not.toHaveProperty("sinceMerge");
    git(copy.worktree, "checkout", "--quiet", "-b", copy.branch);
    expect(await readNow(c)).toMatchObject({ sinceMerge: { commits: 1 } });
    expect(await answerTo(c, { type: "archiveWorkItem", id: 1, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    const archived = await readNow(c);
    expect(archived.archivedAt).not.toBeNull();
    expect(archived).not.toHaveProperty("sinceMerge");
  });
});
