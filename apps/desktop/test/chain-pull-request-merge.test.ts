// layer: daemon
// The watch's merge of a pull request whose work item delegated it: the
// adoption of one a pane's session opened, what holds the merge, and a change
// of the route beside it. Every session runs on the fake adapter, on a
// temporary repository, with a bare remote and a stand-in for `gh`, and no
// case starts an agent or a pane. The chain's stage that opens a pull request
// stands in `chain-pull-request.test.ts`, the order of the merges into one
// base in `watch-merge.test.ts`, and the watch's decisions from what it read,
// what of the record holds a merge, a hold's sentence and a merge asked again
// among them, in `pull-request-watch.test.ts`: a case here holds the order of
// the watch's reads, their calls of `gh` and their store.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reviewedSays } from "../src/daemon/chain/says";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import type { Chain } from "../src/shared/protocol-chain";
import { reviewsArgs } from "../src/daemon/merge-reviews";
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
import { clean, judges, noted, roles } from "./chain-roles";
import { delegated, onOwlChain, repoView, viewAt } from "./chain-delegated";
import { PULL_REQUEST_URL, client, heldGit, isReviewsRead, stageWorld } from "./chain-run";
import { type Cleanups, TODAY, commitAll, head, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { signsThrough } from "./signing-program";
import { ARCHIVE, answerTo } from "./taken-away";
import { world } from "./worlds";
import { pause, until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Merged work` as `standing` builds it, which `chain-delegated.ts#delegated` starts its daemon on. */
const mergedWork = world(() => stageWorld("built", ["Merged work"]));

describe("the watch's merge of a pull request the person delegated", () => {
  const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  /** The branches a bare remote holds, each as `<name> <commit>`. */
  const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

  /** The calls of `gh pr merge` the stand-in noted. */
  const merges = (gh: { calls: () => string[][] }): string[][] => gh.calls().filter(([group, call]) => group === "pr" && call === "merge");

  it("merges, with no client connected, the cleared pull request a pane's session opened into a base the person does not merge: it finds it through gh pr list, reads the pull request's reviews, the rules on the base, the runs of the head and the base's tip, then the merge's message and the pull request's base again, merges it once with the person's default method where no rule names one and --match-head-commit at the head it read the inspection at, and keeps it as merged (scenario 9)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    first.socket.close();
    // A pane's session pushed the branch and opened the pull request, the person's default method is merge commits, and no rule on the base names a method.
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    await until(() => (merges(stood.gh).length > 0 ? true : undefined), "the watch's merge", { read: () => stood.gh.calls() });
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-29T10:00:00Z" }));
    // The reviews, the rules, the runs (`GhStandIn#runReads`) and the base's tip are read at once, so their calls come in any order.
    // The adoption writes the inspection into the body, as the branch's list and the edit, before the merge's reads (#1463). The base is read again last, before the merge (#918).
    const asked = stood.gh.calls().slice(0, 11).map((call) => call.slice(0, 2).join(" "));
    expect([asked.slice(0, 5), asked.slice(5, 8).sort(), asked.slice(8)]).toEqual([["pr list", "pr view", "pr list", "pr edit", "repo view"], ["api graphql", "api repos/{owner}/{repo}/rules/branches/release/x", `api repos/{owner}/{repo}/compare/release/x...${at}`].sort(), ["api graphql", "pr view", "pr merge"]]);
    // The merge's read of the runs says what the checks are as well, so the adoption that made it asked for them once (#2128).
    const everyCall = stood.gh.everyCall();
    expect(everyCall.slice(0, everyCall.findIndex(([group, call]) => group === "pr" && call === "merge")).filter((call) => call[1]?.includes("/actions/runs?"))).toEqual([["api", `repos/{owner}/{repo}/actions/runs?head_sha=${at}&per_page=100`]]);
    expect(stood.gh.calls().filter(isReviewsRead)).toEqual([["api", "graphql", ...reviewsArgs(PULL_REQUEST_URL, 1, null)]]);
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", at]]);
    const late = await client({ url, d }, cleanups);
    await late.message("ready");
    await late.until(() => (late.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(late.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "merged", head: at, pushed: at, base: "release/x" });
    // Whether the inspection succeeded is the merge's to read, and the store does not keep it.
    expect(late.workItem(a.id)?.pullRequest).not.toHaveProperty("inspected");
    const calls = stood.gh.calls().length;
    // A wait that measures time on purpose: a merged pull request is read no more, and merged no more.
    await pause(500, "no read of a merged pull request");
    expect(stood.gh.calls()).toHaveLength(calls);
    expect(merges(stood.gh)).toHaveLength(1);
    // A pull request that merged leaves no step of the route to run, so the work item's view changes none (#393 scenario 32).
    onOwlChain(stood.made.repo);
    expect(await late.asked({ type: "changeRoute", requestId: 9, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "Too late." })).toEqual({ type: "error", requestId: 9, message: "The work item's pull request #1 merged, so no step of its route is left to run." });
    // The adoption that merged holds the work item no longer (#2218, S24).
    expect(await answerTo(late, await ARCHIVE.message(late, a.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
  });

  it("merges nothing of the pull request a pane's session opened where the rewrite of its body is refused, stores it with no commit sent, and holds the merge with the sentence that the body does not carry the inspection, asking GitHub for none of the merge's reads (#1463, H2)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    stood.gh.answer("edit", { exit: 1, err: "GraphQL: something went wrong" });
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    const late = await client({ url, d }, cleanups);
    await late.message("ready");
    const says = "The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there.";
    await late.until(() => (late.workItem(a.id)?.pullRequest?.held === says ? true : undefined));
    expect(late.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", head: at, pushed: "" });
    expect(merges(stood.gh)).toEqual([]);
    // The hold is judged before the merge's reads, so the reviews' read, the rules, the runs and the base's tip are asked of GitHub by no read.
    expect(stood.gh.calls().filter(isReviewsRead)).toEqual([]);
    expect(stood.gh.calls().some((call) => call[1] === "edit")).toBe(true);
  });

  /**
   * A daemon whose last window read the branch at the commit before the
   * inspector's verdict and closed, so the daemon keeps that reading; with no
   * window connected, a pane's session then takes the branch to the cleared
   * commit, pushes it and opens the pull request, and, where `moved`, commits
   * again after the push. It answers the look's list with that pull request
   * last, and gives the cleared commit and the count of gh's calls before the
   * list's answer.
   */
  async function adoptedAfterTheWindowLeft(moved: boolean) {
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    // The branch stands at the commit before the inspector's verdict while a window reads it, and the daemon reads git once, at the window's hello.
    git(a.worktree, "reset", "--quiet", "--keep", "HEAD~1");
    const earlier = head(a.worktree);
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200, commitPollMs: 600_000 });
    const window = await client({ url, d }, cleanups);
    await window.message("ready");
    await window.until(() => (earlier.startsWith(window.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    window.socket.close();
    // With no window connected, a pane's session takes the branch to the cleared commit, pushes it and opens the pull request.
    git(a.worktree, "reset", "--quiet", "--keep", at);
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    if (moved) {
      write(a.worktree, "feature.txt", "A greeting, edited after the push\n");
      commitAll(a.worktree, "feat: edit the greeting after the push");
    }
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    const calls = stood.gh.calls().length;
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    return { stood, at, calls };
  }

  it("writes the inspection into the body of the cleared pull request a pane's session opened, before the merge's reads, and merges it, with no client connected, where the last window read the branch at an earlier head and closed: the daemon keeps that reading, and git is asked for the branch's head (#1463, round 1 finding 1)", async () => {
    const { stood, at, calls } = await adoptedAfterTheWindowLeft(false);
    await until(() => (merges(stood.gh).length > 0 ? true : undefined), "the watch's merge", { read: () => stood.gh.calls() });
    // The look may have listed no pull request once before the list's answer, so the calls are read from the adoption's view on: the view, then the branch's list and the edit, before the merge's reads.
    const asked = stood.gh.calls().slice(calls).map((call) => call.slice(0, 2).join(" "));
    expect(asked.slice(asked.indexOf("pr view"), asked.indexOf("repo view"))).toEqual(["pr view", "pr list", "pr edit"]);
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", at]]);
  });

  it("writes no body and merges nothing of the cleared pull request a pane's session opened, with no client connected, where the daemon kept a reading at an earlier head and the branch has left the pull request's head: git names a head that is not GitHub's (#1463, round 1 finding 1)", async () => {
    const { stood, calls } = await adoptedAfterTheWindowLeft(true);
    const views = (): number => stood.gh.calls().slice(calls).filter(([group, call]) => group === "pr" && call === "view").length;
    // The adoption's view, then the watch's next read, which starts once the adoption has stored.
    await until(() => (views() >= 2 ? true : undefined), "the watch's read after the adoption", { read: () => stood.gh.calls() });
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "edit")).toEqual([]);
    expect(merges(stood.gh)).toEqual([]);
  });

  it("merges nothing the person delegated while the commit of a step the person marked taken is held, runs the inspection and the pull request stage again once that commit lands, since it holds a decision and a step no commit held beside the mark, and merges at the head they pushed once the person's look holds the heavy decision (#55, Scope item 10, scenarios 9 and 10)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    const record = join(a.worktree, dirname(routing), "decisions.md");
    // A stage left a heavy decision and a step after the pull request was opened, which the record holds uncommitted.
    const heavy = withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", { kind: "chosen", decided: "Keep the key optional.", grounds: "The choice easiest to undo.", heavy: "A record format.", by: "orchestrator" });
    writeFileSync(record, withStep(heavy, { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" }));
    await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? true : undefined));
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    // Before the person's read, the heavy decision unread and the step left, which the daemon reads in the worktree's record, hold the merge across the watch's reads of a cleared head with every check passed.
    const unread = views();
    await c.until(() => (views() >= unread + 2 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    // The person reads the decision. What of the record holds the merge, the heavy decision unread, the step left and the step marked taken that no commit holds, is counted by `pull-request-watch.ts#unreadBeforeMerge`, whose cases read each.
    c.send({ type: "decisionsRead", workItemId: a.id, decisions: (c.workItem(a.id)?.decisions ?? []).map(({ id, says, heavy }) => ({ id, says, heavy })) });
    await c.until(() => (c.workItem(a.id)?.decisions?.some(({ read }) => read === true) ? true : undefined));
    // The commit of the mark is held open, as a slow program that signs it holds it: until it lands, the branch's head is the one the pull request carries and the inspection cleared, and the mark no commit holds yet still holds the merge, which no read of the open pull request makes at that head.
    const committing = heldGit(cleanups, stood.made.base, `[ "$1" = commit ] && case "$3" in *"took step"*) true ;; *) false ;; esac`);
    const ran = c.workItem(a.id)?.chain?.stages.length ?? 0;
    const step = c.workItem(a.id)?.steps?.[0]?.id ?? 0;
    const placed = vi.spyOn(d["changes"] as unknown as { inOrder: (order: string | null) => Promise<void> }, "inOrder");
    expect(await c.asked({ type: "markStepTaken", requestId: 3, workItemId: a.id, stepId: step })).toMatchObject({ type: "done" });
    await c.until(() => (committing.waiting() ? true : undefined));
    // A read that began before the mark has ended once two more have begun.
    const marked = views();
    await c.until(() => (views() >= marked + 2 ? true : undefined));
    expect([head(a.worktree), merges(stood.gh)]).toEqual([at, []]);
    committing.release();
    // The mark's commit carries the decision and the step too, which no inspector read, so the chain that rested at the end of its route runs it and the pull request stage, whose push carries the mark.
    const again = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.length > ran ? chain : undefined;
    });
    expect(again.stages.slice(ran).map(({ kind, state }) => [kind, state]).slice(-2)).toEqual([
      ["inspection", "finished"],
      ["pull-request", "finished"],
    ]);
    // Each step waited in the order of the work item's repository, the start after the mark's commit among them (#1981).
    expect(new Set(placed.mock.calls.map(([order]) => order))).toEqual(new Set(["PROJECT"]));
    const cleared = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${cleared}`).split("\n").filter((line) => line !== "")).toContain(`chore: record that the person took step ${String(step)}`);
    expect([branchesOf(stood.remote).some((line) => line.endsWith(` ${cleared}`)), merges(stood.gh)]).toEqual([true, []]);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("makes no merge where git cannot name the base the person chose as GitHub names it, as in a clone of two remotes neither named origin, and holds the pull request it found for the person, saying so (scenario 9, and H1 of #2016)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    // A pane's session pushed the branch and opened the pull request. With two remotes, neither named origin, and the base on neither, github.ts#pushTarget names none, and every other arm of the merge passes: a cleared head into release/x, every check passed.
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    git(stood.made.repo, "remote", "rename", "origin", "fork");
    git(stood.made.repo, "remote", "add", "mirror", join(stood.made.base, "mirror.git"));
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("SQUASH"));
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    await c.until(() => (views() >= 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", base: "release/x", personHold: "local", heldForPerson: true });
    expect(c.workItem(a.id)?.pullRequest?.held).toMatch(/^Owlery cannot tell how GitHub names the base the person chose the merge into, as the clone has the remotes fork and mirror, none of them named origin/u);
  });

  it("keeps on the pull request the hold of a merge GitHub refused across the watch's reads, asks that merge once with --match-head-commit at the head, asks it again once the checks changed, and clears the hold once it went through (scenario 9)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const create = stood.gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
    // The stand-in's own view says the pull request goes into main, whose hold is `mergeOwed`'s, until the case answers with a view into release/x, the base the person chose. The words of the hold of a refused merge are `merge-end.ts#openAfter`'s, and that a merge is asked again only once the head or the checks change is `pull-request-watch.ts#mergeTurn`'s, whose cases read them.
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    const at = head(a.worktree);
    stood.gh.answer("merge", { err: "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)\n", exit: 1 });
    stood.gh.answer("view", viewAt(at));
    const refused = `Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest). ${WATCH_ASKS_AGAIN}`;
    expect(await c.until(() => (held() === refused ? held() : undefined))).toBe(refused);
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
    expect(held()).toBe(refused);
    // One more check listed on the head changes the checks, so the merge is asked again, and the read after it says GitHub merged it.
    stood.gh.answer("merge", {});
    stood.gh.answer("view", viewAt(at, {}, ["build", "inspection"]));
    await c.until(() => (merges(stood.gh).length === 2 ? true : undefined));
    stood.gh.answer("view", viewAt(at, { state: "MERGED" }, ["build", "inspection"]));
    await c.until(() => (held() === undefined ? true : undefined));
  });

  it("merges nothing from the person's change away from the merge on, while its commit waits and the routing at the head still answers Merge Owlery, commits the person's next change, which nothing refuses, and closes no pull request the change leaves open (#393 scenario 32)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    // The stand-in's own view goes into main, so the watch holds the merge for the base until the case answers otherwise.
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    // A signing program that refuses every commit but the second change's keeps the first change stored, and the routing at the head as it stood. It stands to the case's end, so no try of the first change, one under way when the second is made among them, can be committed (issue #705).
    signsThrough(stood.made.repo, `grep -qF '| Destination | stop before the pull request |' '${routing}' || exit 1`);
    onOwlChain(stood.made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The person merges this one." })).toEqual({ type: "done", requestId: 7 });
    // GitHub's view now holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed. That the stored route and not the routing at the head says whether the person chose the merge, and the hold `mergeOwed` gives where the person did not, are calls in `pull-request-watch.test.ts` and `pull-request-owed.test.ts`.
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(head(a.worktree)).toBe(at);
    // A change to stop at the branch, which the program lets through, is committed, and the pull request it leaves open is read on and not closed.
    expect(await c.asked({ type: "changeRoute", requestId: 8, workItemId: a.id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch for now." })).toEqual({ type: "done", requestId: 8 });
    const moved = await c.until(() => (head(a.worktree) !== at ? head(a.worktree) : undefined));
    const text = git(a.worktree, "show", `${moved}:${routing}`);
    expect([text.includes("| Destination | stop before the pull request |"), text.includes("| Merge |")]).toEqual([true, false]);
    // The watch reads an open pull request whatever the route (`pull-request-watch.ts#watches`), and across its reads it calls gh to close nothing and merge nothing.
    stood.gh.answer("view", viewAt(moved));
    const later = views();
    await c.until(() => (views() >= later + 3 ? true : undefined));
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && (call === "close" || call === "merge"))).toEqual([]);
  });

  it("starts no chain again where the watch stores the merge while the change's commit runs: the commit stands, and the chain that rested at the end of its route rests on with no role started (#393 round 2, finding 1)", async () => {
    const noting = noted(roles({ proofer: clean }));
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: noting.adapter }, "pull-request");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect([rests.says, rests.atEnd]).toEqual(["Pull request #1 is open.", true]);
    const at = head(a.worktree);
    // The signing program holds the change's commit, past `routeCommitted`'s read of the pull request, until the case lets it go.
    const [started, go] = [join(stood.made.base, "signer-started"), join(stood.made.base, "signer-go")];
    signsThrough(stood.made.repo, `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    const before = noting.started.length;
    c.send({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.until(() => (existsSync(started) ? true : undefined));
    // The person merges the pull request on GitHub while the commit runs.
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    writeFileSync(go, "");
    await c.until(() => (head(a.worktree) !== at ? true : undefined));
    // A wait that measures time on purpose: the chain the commit would start again would run within it.
    await pause(1500, "no chain started again after the merge");
    expect([git(a.worktree, "log", "--format=%s", `${at}..HEAD`).trim(), c.workItem(a.id)?.chain, noting.started.slice(before).map(({ role }) => role?.role)]).toEqual(["chore: record the person's change of the work item's route", rests, []]);
  });

  it("commits at once the person's change in the work item's view to the merge, of a work item whose routing a commit on the branch, as a pane's session can make one, wrote Merge Owlery into: the chain that rested starts again and runs the inspection again on the head the commit made, the watch merges nothing while it runs, and merges it once that inspection clears (scenario 9; #393 scenarios 4 and 12)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer, so the case reads the watch between the commit and the inspection.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const inspector = (): Promise<void> | undefined => {
      inspections += 1;
      return inspections === 2 ? inspecting : undefined;
    };
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    expect(git(a.worktree, "show", `${at}:agentory/threads/${name}/routing.md`)).toContain("| Merge | Owlery |");
    // GitHub's view holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed. The hold of the routing's Merge Owlery where the person chose to open the pull request is a call in `pull-request-watch.test.ts` and `pull-request-owed.test.ts`, and the merge it holds across the watch's reads stands end to end in the first reads of the case that sends no merge while the person's change of the route to the merge is stored.
    stood.gh.answer("view", viewAt(at));
    // The person's own answer in the window grants the merge, though the routing's rows already answer Merge Owlery: nothing runs in the worktree, so the change is committed at the message. The view reads the base against the clone's default branch, as the form's plan does, which the remote's HEAD names.
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    // The routing's commit after the cleared commit owes the inspection on it, so the chain starts again and its inspector waits. The watch reads no pull request of a running chain, and merges nothing meanwhile, though GitHub's view now names the head the change made.
    await c.until(() => (inspections === 2 ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s%n%n%b", `${at}..${moved}`).trim()).toBe(`chore: record the person's change of the work item's route\n\nAICD-Routing: ${name}`);
    expect(git(a.worktree, "show", "--name-only", "--format=", moved).trim()).toBe(`agentory/threads/${name}/routing.md`);
    expect(c.workItem(a.id)?.chain?.state).toBe("running");
    stood.gh.answer("view", viewAt(moved));
    // A `readLists` makes every watched pull request due, and its `done` comes once the watch's turn that reads them has ended: none merges while the chain runs.
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The inspection the chain ran again clears the head the change moved to, and the watch merges.
    release();
    const rested = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? chain : undefined;
    });
    expect(rested.stages.slice(-2).map(({ kind, state }) => [kind, state])).toEqual([["inspection", "finished"], ["pull-request", "finished"]]);
    const cleared = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${moved}..${cleared}`).trim()).toBe("chore: record the inspector's verdict");
    expect(git(a.worktree, "show", `${cleared}:agentory/threads/${name}/inspection.md`)).toContain(`${moved} against`);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
    // GitHub then says it merged, and the watch keeps it so and reads it no more.
    stood.gh.answer("view", viewAt(cleared, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("sends no merge while the person's change of the route to the merge is stored and its commit is owed, nor where the chain that commit starts again runs by the time a read of the watch would merge, and merges once the inspection that chain runs clears the head the commit made (#705, Scope item 10)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer, so the chain runs while the case reads the watch.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const inspector = (): Promise<void> | undefined => {
      inspections += 1;
      return inspections === 2 ? inspecting : undefined;
    };
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    // GitHub's view holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed.
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    // The signing program holds the commit of the person's change until the case lets it go, so the change stays stored with its commit owed.
    const [started, go] = [join(stood.made.base, "signer-started"), join(stood.made.base, "signer-go")];
    signsThrough(stood.made.repo, `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (existsSync(started) ? true : undefined));
    // The stored change grants the merge at the head the inspection cleared, and the watch reads the pull request at each turn: it merges nothing before the change's commit lands.
    const owed = views();
    await c.until(() => (views() >= owed + 3 ? true : undefined));
    expect([merges(stood.gh), head(a.worktree)]).toEqual([[], at]);
    // The watch's next read is held at its call for the repository's facts, after it read the head, the routing and the inspection there; the change's commit then lands, and the chain it starts again runs its inspection.
    stood.gh.answer("repo", { held: true });
    await c.until(() => (stood.gh.calls().some((_, index) => stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    writeFileSync(go, "");
    await c.until(() => (inspections === 2 ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${moved}`).trim()).toBe("chore: record the person's change of the work item's route");
    stood.gh.release("repo");
    // A `readLists` makes every watched pull request due, and its `done` comes once the turn under way and the one after it have ended; neither merges while the chain runs.
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The inspection the chain ran again clears the head the change moved to, and the watch merges at the head the chain cleared.
    release();
    await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? true : undefined;
    });
    const cleared = head(a.worktree);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("sends no merge from a read of the watch that took the head before the person's change of the route was committed, where its reads end after the commit cleared the change and before the chain that commit starts again runs (#705, Scope item 10)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" && ++inspections === 2 ? inspecting : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    // The signing program holds the commit of the person's change, so the change stays stored with its commit owed while a read of the watch starts.
    const [started, go] = [join(stood.made.base, "signer-started"), join(stood.made.base, "signer-go")];
    signsThrough(stood.made.repo, `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (existsSync(started) ? true : undefined));
    // A read of the watch is held at its call for the repository's facts, after it read the head before the commit, the routing and the inspection there.
    stood.gh.answer("repo", { held: true });
    await c.until(() => (stood.gh.calls().some((_, index) => stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    // The chain the commit starts again is held at the count of its branch's commits, which only the start's check reads, so the change is cleared and no chain runs.
    const restart = heldGit(cleanups, stood.made.base, 'case "$*" in "rev-list --encoding=UTF-8 --count "*..refs/heads/*) true ;; *) false ;; esac');
    writeFileSync(go, "");
    await c.until(() => (restart.waiting() ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${moved}`).trim()).toBe("chore: record the person's change of the work item's route");
    // The held read ends in that span; the head it took is no longer the branch's, and it sends no merge, nor does the turn after it.
    stood.gh.release("repo");
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The chain then starts, its inspection clears the head the change moved to, and the watch merges at the head the chain cleared.
    restart.release();
    await c.until(() => (inspections === 2 ? true : undefined));
    release();
    await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? true : undefined;
    });
    const cleared = head(a.worktree);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("holds the merge the person chose in the form of a pull request a pane's session opened from a branch the orchestrator judged direct: the judgment keeps Merge Owlery, the route takes no inspection, and Owlery leaves the merge to the person, says so on the pull request and merges nothing (#2097, S18)", async () => {
    const looks = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```aicd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting.\n```\n" : judges(prompt));
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean, orchestrator: looks }) }, "merge", "left");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.says).toBe(reviewedSays(0));
    expect(kinds(chain)).toEqual([["route", "finished"]]);
    const at = head(a.worktree);
    const directory = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md"))?.replace(/\/routing\.md$/u, "") ?? "";
    expect(routeRows(git(a.worktree, "show", `HEAD:${directory}/routing.md`))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", merge: "Owlery", left: { judged: { grounds: "Done is the person's eye." } } });
    expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${directory}/decisions.md`)).steps.map(({ how, state }) => [how, state])).toEqual([["Read the greeting.", "left"]]);
    // A pane's session pushed the branch and opened the pull request, whose every check passed into release/x, the base the person chose.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("SQUASH"));
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    expect(await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined)).toBe("The work item's route takes no inspection, so Owlery leaves the merge of its pull request to you.");
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ personHold: "route", heldForPerson: true });
    expect(merges(stood.gh)).toEqual([]);
  });
});
