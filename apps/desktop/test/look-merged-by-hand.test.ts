// layer: daemon
// A pull request of a work item's branch that a person opened and merged on
// GitHub between two of the daemon's looks for a repository's pull requests
// (#1943), so no look listed it open: the look then lists the repository's
// newest merged ones, and stores the one that is the branch's own merged work,
// with no press and no chain. Each case starts a daemon on a copy of a world
// of real git, with a bare remote the person's push and merge land on and a
// stand-in for `gh`, so nothing reaches GitHub. The daemon starts once the
// person's acts stand, so its first look is the one that meets them. Which
// work items are asked for stands in `pull-request-find.test.ts`, which merged
// pull request is the branch's own in `merged-of-branch.test.ts`, and the read
// before a pull request opens in `chain-merged-by-hand.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VIEW_FIELDS } from "../src/daemon/github";
import { MERGED_FIELDS } from "../src/daemon/merged-of-branch";
import { LIST_ARGS } from "../src/daemon/pull-request-find";
import type { PullRequest } from "../src/shared/protocol-github";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { BY_HAND_URL, merged, mergedByHand, viewed } from "./merged-by-hand";
import { branchOf, commitFile, git } from "./repositories";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work`, which stores no pull request and whose branch never left the Mac. */
const work = world(() => stageWorld("cleared"));

/** The calls of a look that asks for merged ones: the list of the open ones and the list of the merged ones. */
const LISTS = [["pr", "list", ...LIST_ARGS], ["pr", "list", "--state", "merged", "--limit", "100", "--json", "url,headRefName,isCrossRepository,baseRefName,mergedAt"]];
/** The read of pull request #7 with its commits, and the one that is stored. */
const COMMITS = ["pr", "view", BY_HAND_URL, "--json", MERGED_FIELDS];
const VIEW = ["pr", "view", BY_HAND_URL, "--json", VIEW_FIELDS];

/** The work item's folder with no daemon on it, for the acts of a person that stand before the daemon's next look. */
async function resting() {
  const stood = await standing(cleanups, ["Cleared work"], { world: work, prPollMs: 60_000, prRestPollMs: 60_000 });
  await stood.d.close();
  const a = stood.workItems[0]!;
  const file = join(stood.runDir, "repositories.json");
  const read = () => JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  /** Has the store hold the fields given of the work item. */
  const holds = (fields: Record<string, unknown>): void => {
    const store = read();
    Object.assign(store.repositories[0]!.workItems[0]!, fields);
    writeFileSync(file, JSON.stringify(store));
  };
  const stored = (): PullRequest | null => read().repositories[0]!.workItems[0]!.pullRequest as PullRequest | null;
  /** What `gh` gives of merged pull requests: each in the look's list with its head branch, and the one of the address asked for, which is one here. */
  const gives = (pull: object, headRefName: string): void => {
    stood.gh.answer("merged", { out: JSON.stringify([{ ...pull, headRefName }]) });
    const { mergeCommit, headRefOid } = pull as { mergeCommit: { oid: string }; headRefOid: string };
    stood.gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed(7, "MERGED", headRefOid, mergeCommit.oid).out ?? "") as object), ...pull }) });
  };
  return { ...stood, a, holds, stored, gives };
}

/** The person's push of the branch under another name, with it as the upstream, whose pull request merged into `main` and whose branch GitHub deleted and a fetch pruned. */
function prunedByHand(worktree: string, remote: string, branch: string) {
  const by = mergedByHand(worktree, remote, "person-named");
  git(worktree, "config", `branch.${branch}.remote`, "origin");
  git(worktree, "config", `branch.${branch}.merge`, "refs/heads/person-named");
  git(remote, "update-ref", "-d", "refs/heads/person-named");
  git(worktree, "fetch", "--quiet", "--prune", "origin");
  expect(git(worktree, "for-each-ref", "refs/remotes/origin/person-named")).toBe("");
  return by;
}

describe("a pull request a person opened and merged between two looks", () => {
  it.each(["none", "a closed one"] as const)("is stored as merged at the next look with its merge commit, with no press and no chain, of a work item that stores %s and whose branch was pushed; the lists show it, and the daemon asks for it no more (S1, S8)", async (before) => {
    const on = await resting();
    const { at, merge, pull } = mergedByHand(on.a.worktree, on.remote, branchOf(on.a));
    if (before !== "none") on.holds({ pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "closed", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false } });
    on.gives(pull, branchOf(on.a));
    const c = await client(await on.start({ prRestPollMs: 200 }), cleanups);
    const found = await c.until(() => (c.workItem(on.a.id)?.pullRequest?.state === "merged" ? c.workItem(on.a.id)?.pullRequest : undefined));
    expect(found).toMatchObject({ number: 7, url: BY_HAND_URL, state: "merged", head: at, base: "main", mergeCommit: merge, pushed: "" });
    expect(on.stored()).toMatchObject({ number: 7, state: "merged" });
    expect(c.workItem(on.a.id)?.chain ?? null).toBeNull();
    // A wait that measures time on purpose: a look after the rest wait would have called gh within it.
    await pause(600, "no look once the merge is stored");
    expect(on.gh.calls()).toEqual([...LISTS, COMMITS, VIEW]);
    expect(on.gh.commentReads()).toEqual([]);
  });

  it("is stored where the branch was pushed under its own name or another, GitHub deleted it and a fetch pruned it, by the name the upstream still gives; the other name's by the work item's `routing.md` in its commits (S1, S6)", async () => {
    for (const other of [false, true]) {
      const on = await resting();
      const branch = branchOf(on.a);
      let by: ReturnType<typeof mergedByHand>;
      if (other) by = prunedByHand(on.a.worktree, on.remote, branch);
      else {
        by = mergedByHand(on.a.worktree, on.remote, branch);
        git(on.a.worktree, "branch", "--quiet", "--set-upstream-to", `origin/${branch}`);
        git(on.remote, "update-ref", "-d", `refs/heads/${branch}`);
        git(on.a.worktree, "fetch", "--quiet", "--prune", "origin");
      }
      on.gives(by.pull, other ? "person-named" : branch);
      await on.start();
      await until(() => (on.stored()?.state === "merged" ? true : undefined), "the merge the look found");
      expect([on.stored()?.mergeCommit, on.gh.calls()], String(other)).toEqual([by.merge, [...LISTS, COMMITS, VIEW]]);
    }
  });

  it("is not stored where it merged into another branch than the base, though it is the branch's work, with no read of it, and the look follows an open one of the branch's next part at the look that lists it (S2, S5, S8)", async () => {
    const on = await resting();
    const { at, pull } = mergedByHand(on.a.worktree, on.remote, branchOf(on.a));
    on.gives({ ...pull, baseRefName: "develop" }, branchOf(on.a));
    await on.start({ prRestPollMs: 200 });
    await until(() => (on.gh.calls().length >= 4 ? true : undefined), "two looks");
    expect([on.stored(), on.gh.calls().slice(0, 4)]).toEqual([null, [...LISTS, ...LISTS]]);
    on.gh.answer("view", viewed(1, "OPEN", at));
    on.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(on.a), isCrossRepository: false }]) });
    await until(() => (on.stored() !== null ? true : undefined), "the open pull request of the next part");
    expect(on.stored()).toMatchObject({ number: 1, state: "open" });
  });

  it("is not stored where the branch holds its merge, as the next part of a work merged in parts, though the look reads its commits (S2)", async () => {
    const on = await resting();
    const { pull } = mergedByHand(on.a.worktree, on.remote, branchOf(on.a));
    git(on.a.worktree, "fetch", "--quiet", "origin");
    git(on.a.worktree, "merge", "--quiet", "--no-ff", "-m", "take the merge in", "origin/main");
    commitFile(on.a.worktree, "next-part.txt");
    on.gives(pull, branchOf(on.a));
    await on.start({ prRestPollMs: 200 });
    await until(() => (on.gh.calls().length >= 4 ? true : undefined), "a second look");
    expect([on.stored(), on.gh.calls().slice(0, 4)]).toEqual([null, [...LISTS, COMMITS, LISTS[0]]]);
  });

  it("is stored by the look after one whose list of merged ones or whose read failed, which the log says and which stores nothing (S10)", async () => {
    const on = await resting();
    const { pull } = mergedByHand(on.a.worktree, on.remote, branchOf(on.a));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const said = (words: string) => until(() => (error.mock.calls.some(([line]) => String(line).includes(words)) ? true : undefined), words);
    on.gh.answer("merged", { err: "HTTP 502\n", exit: 1 });
    await on.start({ prRestPollMs: 200 });
    await said(`the merged pull requests of ${on.made.repo} were not looked for: gh pr list exited with code 1: HTTP 502`);
    on.gives(pull, branchOf(on.a));
    on.gh.answer("view", { out: "{}" });
    await said(`the merged pull request of work item ${String(on.a.id)} was not looked for: gh pr view printed no merged pull request Owlery reads`);
    expect(on.stored()).toBeNull();
    on.gives(pull, branchOf(on.a));
    await until(() => (on.stored()?.state === "merged" ? true : undefined), "the merge a later look found");
  });

  it("is not stored for a work item archived while gh read it, nor where the daemon closed by then, which logs nothing of it (S9)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const act of ["archived", "closed"] as const) {
      const on = await resting();
      const { pull } = mergedByHand(on.a.worktree, on.remote, branchOf(on.a));
      on.gives(pull, branchOf(on.a));
      on.gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed(7, "MERGED", head(on.a.worktree), "b".repeat(40)).out ?? "") as object), ...pull }), held: true });
      const started = await on.start();
      await until(() => (on.gh.calls().length === 3 ? true : undefined), "the read of the merged pull request's commits");
      if (act === "archived") {
        const c = await client(started, cleanups);
        await c.message("ready");
        c.send({ type: "archiveWorkItem", requestId: 1, id: on.a.id, running: { panes: [], headless: [] } });
        await c.message("done", (m) => m.requestId === 1);
        on.gh.release("view");
        // A wait that measures time on purpose: the read let go would store the merge within it.
        await pause(300, "no store once the read is let go");
      } else await started.d.close();
      expect([on.stored(), on.gh.calls().length], act).toEqual([null, 3]);
    }
    expect(error.mock.calls.filter(([line]) => String(line).includes("merged pull request"))).toEqual([]);
  });
});
