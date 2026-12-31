// layer: daemon
// The press of "Merge" in a work item's view
// (`src/daemon/daemon-merge-pull-request.ts`): the person's own merge of the
// work item's open pull request, asked of a `Daemon` over its socket. Every
// daemon runs on the fake adapter, on a world of real git whose work item's
// chain was cleared, with a stand-in for `gh` the case gives, so no case
// reaches GitHub and no case starts an agent or a pane. The press refused
// while a pane's stage stands is `daemon-merge-pull-request-pane.test.ts`'s.
import { readFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedInView } from "../src/daemon/chain/routing";
import { DRAFT_SAYS, STAGE_STOPPED_SAYS, UNINSPECTED_SAYS, bodyStaleSays } from "../src/shared/merge-offer";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import { repoView } from "./chain-delegated";
import { COMMENTS_CALL, PULL_REQUEST_URL, callKind, ranTwice } from "./chain-run";
import { DIRECTORY, NOW, commitAll, head, write } from "./chain-work-item";
import { messageArgs } from "./merge-message-answer";
import { pressing } from "./merge-pull-request-cases";
import { git } from "./repositories";
import { pause } from "./waits";

/** What `gh pr view` answers for the pull request at the head given, open into `main` and no draft, with the fields given. */
const viewed = (at: string, more: Record<string, unknown> = {}) => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], ...more }) });

/** The check `build`, failed at the head `viewed` gives, as `gh pr view` lists it. */
const FAILED_BUILD = { __typename: "CheckRun", name: "build", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: "https://github.com/owner/project/runs/build", workflowName: "inspection" };

/** What `gh api` answers for the check runs of the check `build`, which the read of its failure's output asks: one GitHub's Actions ran, whose log the read then asks. */
const BUILD_RUNS = JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: "https://github.com/owner/project/runs/build", html_url: null, app: { slug: "github-actions" }, output: { title: "Tests failed", summary: null, text: null, annotations_count: 0 } }] });

/** What the comments read answers: lee's review that requests changes and dana's comment of the conversation, neither written by the viewer `me`. */
const WRITING = JSON.stringify({
  data: {
    viewer: { login: "me" },
    repository: {
      pullRequest: {
        updatedAt: "2026-12-16T10:00:00Z",
        comments: { nodes: [{ databaseId: 302, url: `${PULL_REQUEST_URL}#issuecomment-302`, body: "Could you split this?", createdAt: "2026-12-16T09:03:00Z", author: { __typename: "User", login: "dana" } }] },
        reviews: { nodes: [{ databaseId: 401, url: `${PULL_REQUEST_URL}#pullrequestreview-401`, body: "Please rename it.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-16T09:01:00Z", author: { __typename: "User", login: "lee" } }] },
        reviewThreads: { nodes: [] },
      },
    },
  },
});

/** A branch the base's `config.json`, which names no `Hotfix prefix`, makes a hotfix branch under the default prefix `hotfix/`. */
const HOTFIX = "hotfix/login";

/** The repository's lists of pull requests merged and opened under the hotfix exception, as the store holds them. */
const hotfixKept = (file: string): { hotfixMerges?: unknown; hotfixPullRequests?: unknown } => {
  const { hotfixMerges, hotfixPullRequests } = (JSON.parse(readFileSync(file, "utf8")) as { repositories: { hotfixMerges?: unknown; hotfixPullRequests?: unknown }[] }).repositories[0]!;
  return { ...(hotfixMerges === undefined ? {} : { hotfixMerges }), ...(hotfixPullRequests === undefined ? {} : { hotfixPullRequests }) };
};

/** The calls of `gh pr merge` the stand-in noted. */
const merges = (calls: string[][]): string[][] => calls.filter(([group, call]) => group === "pr" && call === "merge");

/** The calls of the read of a failed check's output the stand-in noted: the check runs of a commit. */
const outputReads = (calls: string[][]): string[][] => calls.filter((call) => callKind(call) === "checks");

/**
 * A press's world in which the check `build` failed at the head, the watch
 * stored its event `unread` and its read of the event's output stands held at
 * `gh api` of the check runs, until `release` lets it store the output `kept`.
 * `gh pr view` answers the failed check, so the press's own reads list it.
 */
async function failing(more: Parameters<typeof pressing>[1] = {}) {
  const p = await pressing(() => ({}), more);
  p.gh.answer("view", viewed(p.at, { statusCheckRollup: [FAILED_BUILD] }));
  p.gh.answer("checks", { held: true, out: BUILD_RUNS });
  p.gh.answer("log", { out: "FAIL test/a.test.ts\n" });
  p.c.send({ type: "readLists", requestId: 10 });
  await p.c.until(() => (outputReads(p.gh.calls()).length === 1 ? true : undefined));
  const event = (): unknown => p.c.workItem(p.a.id)?.pullRequest?.failedChecks?.[0]?.output;
  await p.c.until(() => (event() === "unread" ? true : undefined));
  return { ...p, event, release: () => p.gh.release("checks") };
}

describe("the press of Merge", () => {
  it("merges at a cleared head into the default branch: it reads the branch's head, the inspection there and the pull request again, reads the rules on the base, reads the merge's message and then the pull request's base again in its turn, merges through gh with the person's default method where no rule names one and --match-head-commit at that head, stores the merged pull request before the lists that carry it, and the line says Merged (scenario 2)", async () => {
    const p = await pressing();
    p.gh.answer("view", viewed(p.at));
    p.gh.answer("repo", repoView("MERGE"));
    p.gh.answer("merge", { held: true });
    const from = p.gh.calls().length;
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // GitHub merged it, and the read after the merge says so.
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toEqual({ type: "pullRequestMerged", requestId: 1, workItemId: p.a.id, number: 1, url: PULL_REQUEST_URL, under: "cleared" });
    const calls = p.gh.calls().slice(from);
    expect(calls.map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view", "repo view", "api repos/{owner}/{repo}/rules/branches/main", "api graphql", "pr view", "pr merge", "pr view"]);
    expect(merges(calls)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", p.at]]);
    const answered = p.c.messages.findIndex((m) => m.type === "pullRequestMerged");
    const listed = p.c.messages.findIndex((m) => m.type === "inbox" && m.workItems.some((item) => item.id === p.a.id && item.pullRequest?.state === "merged"));
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(answered).toBeGreaterThanOrEqual(0);
    expect(listed === -1 || listed > answered).toBe(true);
    expect(p.c.workItem(p.a.id)?.state).toMatchObject({ is: "finished", why: "merged" });
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ state: "merged", head: p.at, base: "main" });
    // A merge under the cleared inspection is no hotfix merge.
    expect(hotfixKept(p.file).hotfixMerges).toBeUndefined();
  });

  it("merges at a cleared head where the read of the press finds the check inspection failed there, though the button had not said so yet (#1542 S14)", async () => {
    const p = await pressing();
    const failed = { __typename: "StatusContext", context: "inspection", state: "FAILURE", targetUrl: null, startedAt: "2026-12-06T09:00:00Z" };
    p.gh.answer("view", viewed(p.at, { statusCheckRollup: [failed] }));
    expect(p.c.workItem(p.a.id)?.pullRequest?.inspectionCheck).toBeUndefined();
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z", statusCheckRollup: [failed] }));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "cleared" });
    // The read after the merge stores what GitHub lists, so the check had failed for the press as well.
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest?.inspectionCheck?.state).toBe("failed");
  });

  it("merges on a hotfix branch whose head holds no cleared inspection, under a base whose config.json names no prefix, at the head with --match-head-commit, answers hotfix, and keeps the merge with the repository before it answers, which the lists count apart from the pull requests opened that way; a merge GitHub refused keeps none (scenario 6, acceptance rows 6 and 14, H5)", async () => {
    const p = await pressing(() => ({}), {}, { branch: HOTFIX }, (worktree) => git(worktree, "branch", "-m", HOTFIX));
    expect(await p.c.until(() => p.c.workItem(p.a.id)?.hotfix ?? undefined)).toEqual({ prefix: "hotfix/" });
    expect(p.c.workItem(p.a.id)?.inspection?.state).not.toBe("cleared");
    p.gh.answer("view", viewed(p.at));
    p.gh.answer("repo", repoView("SQUASH"));
    p.gh.answer("merge", { err: "GraphQL: Required status check \"inspection\" is expected. (mergePullRequest)", exit: 1 });
    expect(await p.press(1)).toMatchObject({ type: "error", requestId: 1 });
    expect(hotfixKept(p.file).hotfixMerges).toBeUndefined();
    p.gh.answer("merge", { held: true });
    const answer = p.press(2);
    await p.c.until(() => (merges(p.gh.calls()).length === 2 ? true : undefined));
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toEqual({ type: "pullRequestMerged", requestId: 2, workItemId: p.a.id, number: 1, url: PULL_REQUEST_URL, under: "hotfix" });
    // The entry is written before the answer is sent.
    expect(hotfixKept(p.file)).toEqual({ hotfixMerges: [{ workItemId: p.a.id, branch: HOTFIX, number: 1, url: PULL_REQUEST_URL, at: NOW }] });
    expect(merges(p.gh.calls()).at(-1)).toEqual(["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", p.at]);
    const lists = await p.c.until(() => {
      const newest = p.c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
      return newest?.repositories[0]?.hotfixMerges === 1 ? newest : undefined;
    });
    expect(lists.repositories[0]?.hotfixPullRequests ?? 0).toBe(0);
    expect(lists.workItems.find((item) => item.id === p.a.id)?.pullRequest?.state).toBe("merged");
  });

  it("merges with the method the base's rules allow, against the person's default, after it read the rules on the pull request's base (A1)", async () => {
    const p = await pressing();
    p.gh.answer("repo", repoView("MERGE"));
    p.gh.answer("rules", { out: JSON.stringify([{ type: "pull_request", parameters: { allowed_merge_methods: ["squash"] } }]) });
    const from = p.gh.calls().length;
    expect(await p.press(1)).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "cleared" });
    expect(p.gh.calls().slice(from).filter(([group, call]) => group === "api" || (group === "pr" && call === "merge"))).toEqual([
      ["api", "repos/{owner}/{repo}/rules/branches/main"],
      messageArgs(1, "SQUASH"),
      ["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", p.at],
    ]);
  });

  it("stores the pull request merged where the read after the merge fails, over what the daemon stored while gh pr merge was asked (S4 of #1342)", async () => {
    // The clock moves while the merge is asked, so a time the failed read set would show.
    const clock = { at: NOW };
    const p = await failing({ now: () => clock.at });
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The press's first write stored the event unread, and the read of its output stores while the merge is asked.
    expect(p.event()).toBe("unread");
    p.release();
    await p.c.until(() => (p.event() === "kept" ? true : undefined));
    // What the store holds at the second write, which the failed read after the merge leaves as it is but for the state.
    const before = p.c.workItem(p.a.id)?.pullRequest;
    p.gh.answer("view", { err: "HTTP 502", exit: 1 });
    clock.at = NOW + 5;
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "cleared" });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest).toEqual({ ...before, state: "merged" });
  });

  it("stores the pull request merged with no hold where the read after the merge fails, though the watch's merge read stored a hold while gh pr merge was asked (S4 of #1342)", async () => {
    // A hotfix branch whose routing delegates the merge, so the watch's merge read holds it, as the head holds no cleared inspection.
    const delegate = (worktree: string): void => {
      git(worktree, "branch", "-m", HOTFIX);
      const path = git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((name) => name.endsWith("/routing.md")) ?? "";
      write(worktree, path, readFileSync(join(worktree, path), "utf8").replace("| Destination | open the pull request |\n", "| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | Owlery |\n").replace("| Branch | owlery/cleared-work |", `| Branch | ${HOTFIX} |`));
      commitAll(worktree, "chore: delegate the merge");
    };
    const p = await pressing(() => ({}), {}, { branch: HOTFIX, route: { route: "inspection", destination: "merge", answeredAt: NOW } }, delegate);
    const now = head(p.a.worktree);
    p.gh.answer("view", viewed(now));
    p.gh.answer("repo", repoView("MERGE"));
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The watch reads while the merge is asked, and its merge read stores why the merge is held.
    p.c.send({ type: "readLists", requestId: 10 });
    await p.c.message("done", (m) => m.requestId === 10);
    const before = p.c.workItem(p.a.id)?.pullRequest;
    expect(before).toMatchObject({ held: expect.any(String), heldForPerson: true });
    p.gh.answer("view", { err: "HTTP 502", exit: 1 });
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "hotfix" });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    const { held: _, heldForPerson: __, ...kept } = before!;
    expect(p.c.workItem(p.a.id)?.pullRequest).toEqual({ ...kept, state: "merged" });
  });

  it("keeps the text of a failed check that the daemon read while the press's gh pr view was held, in what it stores, and reads that text no second time (S1 of #1342)", async () => {
    const p = await failing();
    // The press's read of the pull request is held until the output is stored.
    p.gh.answer("view", { held: true, ...viewed(p.at, { statusCheckRollup: [FAILED_BUILD] }) });
    const answer = p.press(11);
    await p.c.until(() => (p.gh.heldBy(p.gh.calls().length) !== null ? true : undefined));
    p.release();
    await p.c.until(() => (p.event() === "kept" ? true : undefined));
    p.gh.release("view");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 11 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(p.event()).toBe("kept");
    expect(outputReads(p.gh.calls())).toHaveLength(1);
  });

  it("keeps what the daemon stores while gh pr merge is asked in the pull request it stores as merged, a failed check's output among it (S2 of #1342)", async () => {
    const p = await failing();
    p.gh.answer("merge", { held: true });
    const answer = p.press(11);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The press stored its read with the event unread, and the read of the output ends while the merge is asked.
    expect(p.event()).toBe("unread");
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z", statusCheckRollup: [FAILED_BUILD] }));
    p.release();
    await p.c.until(() => (p.event() === "kept" ? true : undefined));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 11 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ state: "merged", failedChecks: [{ name: "build", output: "kept" }] });
    expect(outputReads(p.gh.calls())).toHaveLength(1);
  });

  it("stores nothing, refuses, and calls no gh pr merge where the work item stores another pull request than the one the press read when its read answers (S6 of #1342)", async () => {
    const p = await pressing();
    p.gh.answer("view", { held: true, ...viewed(p.at) });
    const answer = p.press(11);
    await p.c.until(() => (p.gh.heldBy(p.gh.calls().length) !== null ? true : undefined));
    // The watch's read, which GitHub answers with another pull request, stores it while the press waits.
    const other = "https://github.com/owner/project/pull/2";
    p.gh.answer("view", viewed(p.at, { number: 2, url: other }));
    p.c.send({ type: "readLists", requestId: 12 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.url === other ? true : undefined));
    p.gh.answer("view", viewed(p.at));
    p.gh.release("view");
    expect(await answer).toEqual({ type: "error", requestId: 11, message: `Work item ${String(p.a.id)} holds no pull request at ${PULL_REQUEST_URL} now, so Owlery does not merge it. Press Merge again.` });
    expect(merges(p.gh.calls())).toEqual([]);
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ number: 2, url: other, state: "open" });
  });

  it("sets the fields its reads give on a pull request an earlier build stored with no base, draft, failed check, merge state or newest run of inspection, and no other, and lets each go that the read after the merge gives none of (S8 of #1342, #1387 H1)", async () => {
    const p = await pressing(() => ({ base: undefined, draft: undefined }));
    const inspection = { __typename: "CheckRun", name: "inspection", status: "COMPLETED", conclusion: "SUCCESS", detailsUrl: "https://github.com/owner/project/runs/9", workflowName: "check" };
    p.gh.answer("view", viewed(p.at, { mergeable: "MERGEABLE", mergeStateStatus: "CLEAN", statusCheckRollup: [inspection] }));
    p.gh.answer("merge", { held: true });
    const answer = p.press(11);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ base: "main", draft: false, mergeState: { mergeable: "MERGEABLE", status: "CLEAN" }, inspectionCheck: { state: "passed", link: "https://github.com/owner/project/runs/9" } });
    // The read after the merge gives no merge state and lists no run of inspection, which the pull request then holds no more.
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 11 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    const stored = p.c.workItem(p.a.id)?.pullRequest;
    expect(stored).toMatchObject({ base: "main", draft: false });
    for (const field of ["held", "mergeState", "failedChecks", "comments", "mergeCommit", "inspectionCheck"]) expect(stored, field).not.toHaveProperty(field);
  });

  it("refuses with the lapse's sentence, and calls no gh, where a commit that changes more than the closing records landed on the branch after the view drew Merge (scenarios 3 and 4)", async () => {
    const p = await pressing();
    write(p.a.worktree, "later.txt", "A change after the inspection\n");
    const later = commitAll(p.a.worktree, "feat: change after the inspection");
    const from = p.gh.calls().length;
    const refused = (await p.press(1)) as Extract<ServerMessage, { type: "error" }>;
    expect(refused.type).toBe("error");
    expect(refused.message.startsWith(`The inspection lapsed at the commit \`${later.slice(0, 7)}\`, so the pull request does not merge. \`later.txt\` changed after the cleared commit`)).toBe(true);
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses with the sentence of the route the routing at the head names, as the lists carry it, and calls no gh, where the store holds the answer an inspected route gave and a commit made the route the review alone (S17 and S19 of #2064)", async () => {
    const p = await pressing(() => ({}), {}, { route: { route: "whole", destination: "stop", answeredAt: NOW } }, (worktree) => {
      const file = `${DIRECTORY}/routing.md`;
      write(worktree, file, changedInView(readFileSync(join(worktree, file), "utf8"), { route: "review", destination: "stop" }, "The review is enough.", "2026-12-27"));
      write(worktree, "later.txt", "A change after the inspection\n");
      commitAll(worktree, "feat: change after the inspection");
    });
    expect(p.c.workItem(p.a.id)?.route).toMatchObject({ route: "review", destination: "stop" });
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: UNINSPECTED_SAYS });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both", async () => {
    const p = await pressing();
    p.gh.answer("view", viewed("e".repeat(40)));
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `The head of pull request #1 on GitHub is eeeeeee, and the branch's head is ${p.at.slice(0, 7)}, so Owlery does not merge it. Push the branch, or bring GitHub's head into it.` });
    expect(merges(p.gh.calls())).toEqual([]);
  });

  it("refuses with the sentence of the stopped stage, and calls no gh, where the work item's chain stopped where its pull request stage failed at a cleared head, as a window of an earlier build presses Merge there (S1, S8)", async () => {
    const stopped = { state: "stopped", says: "", since: 1, stages: [{ kind: "pull-request", round: 1, state: "failed", failure: "gh pr edit exited with code 1: no", startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null }] };
    const p = await pressing(() => ({}), {}, { chain: stopped });
    expect(p.c.workItem(p.a.id)?.chain?.state).toBe("stopped");
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: STAGE_STOPPED_SAYS });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses with the sentence of the body that does not carry the inspection, and merges nothing, where GitHub's head, read again at the press and the branch's head, is not the commit Owlery last sent with the body, as after a push the watch has not rewritten the body for (S5)", async () => {
    // The pull request the view drew was read before the push: its head and its pushed commit are the earlier commit.
    const earlier = "a".repeat(40);
    const p = await pressing(() => ({ head: earlier, pushed: earlier }), { prPollMs: 3_600_000, prRestPollMs: 3_600_000 });
    p.gh.answer("view", viewed(p.at));
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: bodyStaleSays(p.at) });
    expect(merges(p.gh.calls())).toEqual([]);
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ head: p.at, pushed: earlier });
  });

  it("refuses with what gh printed where GitHub refuses the merge, as for a commit pushed after the read, stores nothing as merged, and keeps the conflict the watch read beside the button (scenarios 4, 5 and 13)", async () => {
    const p = await pressing();
    // The watch's read finds GitHub reporting a conflict, which the lists carry.
    p.gh.answer("view", viewed(p.at, { mergeable: "CONFLICTING", mergeStateStatus: "DIRTY" }));
    await p.c.asked({ type: "readLists", requestId: 7 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.mergeState?.mergeable === "CONFLICTING" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest?.mergeState).toEqual({ mergeable: "CONFLICTING", status: "DIRTY" });
    p.gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Pull Request is not mergeable (mergePullRequest)." });
    expect(merges(p.gh.calls())).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", p.at]]);
    expect(p.c.workItem(p.a.id)?.pullRequest?.state).toBe("open");
    // A head pushed after the read is refused by GitHub, which names the head it was asked at.
    p.gh.answer("merge", { err: "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)", exit: 1 });
    expect(await p.press(2)).toEqual({ type: "error", requestId: 2, message: "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)." });
  });

  it("says in what it stores that a check runs, where GitHub lists none running and a workflow run of the head goes on, though GitHub refuses the merge (#2128)", async () => {
    const p = await pressing();
    const checks = () => p.c.workItem(p.a.id)?.pullRequest?.checks;
    expect(checks()).toBe("none");
    p.gh.answer("runs", { out: JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status: "queued", conclusion: null }] }) });
    p.gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    expect(await p.press(1)).toMatchObject({ type: "error", requestId: 1 });
    await p.c.until(() => (checks() === "pending" ? true : undefined));
  });

  it("stores how often GitHub ran a workflow again, asked once more after the merge, as for a check that ran again while the press waited, and what it read before where GitHub gives nothing after, beside the count of an earlier head (H6 of #724)", async () => {
    const earlier = { head: "e".repeat(40), workflow: "check", count: 5 };
    for (const after of [ranTwice, { err: "HTTP 502: Bad Gateway", exit: 1 }]) {
      const p = await pressing(() => ({ attempts: [earlier] }));
      const attempts = () => p.c.workItem(p.a.id)?.pullRequest?.attempts;
      const thrice = { out: ranTwice.out!.replace('"run_attempt":2', '"run_attempt":3') };
      p.gh.answer("runs", after === ranTwice ? { out: ranTwice.out!.replace('"run_attempt":2', '"run_attempt":1') } : thrice);
      p.gh.answer("merge", { held: true });
      const reads = p.gh.runReads().length;
      const answer = p.press(1);
      await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
      p.gh.answer("runs", after);
      p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
      p.gh.release("merge");
      expect(await answer).toMatchObject({ type: "pullRequestMerged" });
      await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
      expect([attempts(), p.gh.runReads().length - reads]).toEqual([[earlier, { head: p.at, workflow: "check", count: after === ranTwice ? 2 : 3 }], 2]);
    }
  });

  it("keeps what a press read while a read of the watch asked gh, and the watch reads the pull request again no sooner than its wait after that read, which it does not store", async () => {
    const p = await pressing();
    const views = (): number => p.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    // The watch's read a `readLists` starts is held until the press has stored what it read.
    p.gh.answer("view", { held: true });
    p.c.send({ type: "readLists", requestId: 7 });
    await p.c.until(() => (p.gh.heldBy(p.gh.calls().length) !== null ? true : undefined));
    // GitHub's head moved, so the press stores it and refuses.
    p.gh.answer("view", viewed("e".repeat(40)));
    expect(await p.press(1)).toMatchObject({ type: "error", requestId: 1 });
    // The watch's read, let go, gives the head as it read it before the press.
    p.gh.answer("view", viewed(p.at));
    const after = views();
    p.gh.release("view");
    const done = await p.c.message("done", (m) => m.requestId === 7);
    // The lists the answer carries hold what was stored as the watch's read ended.
    const lists = p.c.messages.slice(0, p.c.messages.indexOf(done)).filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
    expect(lists?.workItems.find((item) => item.id === p.a.id)?.pullRequest?.head).toBe("e".repeat(40));
    // A wait that measures time on purpose: a read that set no next read would be followed at once by another.
    await pause(500, "no read of the watch at once");
    expect(views()).toBe(after);
  });

  it("keeps the person's set aside that lands while the press asks gh, in what it stores before a refusal and in the merged pull request it stores (C11 of #71)", async () => {
    const p = await pressing();
    // GitHub moved the pull request's updatedAt as lee and dana wrote on it, and a read of the lists has the daemon read their writing.
    p.gh.answer("view", viewed(p.at, { updatedAt: "2026-12-16T10:00:00Z" }));
    p.gh.answer(COMMENTS_CALL, { out: WRITING });
    await p.c.asked({ type: "readLists", requestId: 1 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.comments?.length === 2 ? true : undefined));
    const taken = (): unknown[] | undefined => p.c.workItem(p.a.id)?.pullRequest?.comments?.map((event) => event.taken);
    // The press's read of the pull request is held while the review is set aside, and then gives another head, so the press stores what it read and refuses.
    p.gh.answer("view", { held: true, ...viewed("e".repeat(40)) });
    const refused = p.press(2);
    await p.c.until(() => (p.gh.heldBy(p.gh.calls().length) !== null ? true : undefined));
    expect(await p.c.asked({ type: "setAsidePullRequestComments", requestId: 3, workItemId: p.a.id, events: [{ kind: "review", id: 401 }] })).toEqual({ type: "done", requestId: 3 });
    p.gh.release("view");
    expect(await refused).toMatchObject({ type: "error", requestId: 2 });
    expect(p.c.workItem(p.a.id)?.pullRequest?.head).toBe("e".repeat(40));
    expect(taken()).toEqual(["set aside", null]);
    // The merge is held while dana's comment is set aside, and the read after it gives the pull request merged.
    p.gh.answer("view", viewed(p.at));
    p.gh.answer("merge", { held: true });
    const answer = p.press(4);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    expect(await p.c.asked({ type: "setAsidePullRequestComments", requestId: 5, workItemId: p.a.id, events: [{ kind: "conversation", id: 302 }] })).toEqual({ type: "done", requestId: 5 });
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 4 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(taken()).toEqual(["set aside", "set aside"]);
  });

  it("refuses a pull request GitHub reads as a draft, closed or merged, storing what it read, and calls no gh pr merge (scenarios 3 and 8)", async () => {
    // Each answer is stored, and a stored pull request that reads it is refused again before any call.
    for (const [more, says, stored] of [[{ isDraft: true }, DRAFT_SAYS, { draft: true }], [{ state: "CLOSED" }, "Pull request #1 is closed, so it does not merge.", { state: "closed" }], [{ state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }, "Pull request #1 merged already.", { state: "merged" }]] as const) {
      const p = await pressing();
      p.gh.answer("view", viewed(p.at, more));
      expect(await p.press(1), says).toEqual({ type: "error", requestId: 1, message: says });
      await p.c.until(() => (Object.entries(stored).every(([key, value]) => (p.c.workItem(p.a.id)?.pullRequest as Record<string, unknown> | null | undefined)?.[key] === value) ? true : undefined));
      const from = p.gh.calls().length;
      expect(await p.press(2), says).toEqual({ type: "error", requestId: 2, message: says });
      expect([p.gh.calls().slice(from), merges(p.gh.calls())], says).toEqual([[], []]);
    }
  });

  it("refuses, with the daemon's sentence and no gh pr merge, a work item it does not list, an archived one, one whose folder is gone, and one with no gh or no merge method (scenario 8)", async () => {
    const p = await pressing();
    expect(await p.press(1, 99)).toEqual({ type: "error", requestId: 1, message: "Owlery does not merge the pull request: no work item 99." });
    p.gh.answer("repo", { out: "{}" });
    expect(await p.press(2)).toEqual({ type: "error", requestId: 2, message: "Owlery does not merge pull request #1, since gh repo view gave no merge methods: gh repo view printed no default branch and merge methods Owlery reads." });
    renameSync(p.a.worktree, `${p.a.worktree}-moved`);
    expect(await p.press(3)).toEqual({ type: "error", requestId: 3, message: `Owlery does not merge the pull request: the folder of work item ${String(p.a.id)} is gone: ${p.a.worktree}.` });
    renameSync(`${p.a.worktree}-moved`, p.a.worktree);
    expect(merges(p.gh.calls())).toEqual([]);
    const archived = await pressing(() => ({}), {}, { archivedAt: 5 });
    expect(await archived.press(1)).toEqual({ type: "error", requestId: 1, message: `Owlery does not merge the pull request: work item ${String(archived.a.id)} is archived, restore it first.` });
    const bare = await pressing(() => ({}), { gh: undefined, gateEnv: { PATH: "/bin" } });
    expect(await bare.press(1)).toEqual({ type: "error", requestId: 1, message: "No gh stands on the PATH of the login shell, so Owlery cannot merge the pull request; GitHub's CLI is at https://cli.github.com." });
  });

  it("refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)", async () => {
    // The worktree stands detached, so no read of the daemon's gives the work item a branch.
    const p = await pressing(() => ({}), {}, { branch: null }, (worktree) => git(worktree, "checkout", "--quiet", "--detach"));
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `Work item ${String(p.a.id)} has no branch, so it has no pull request to merge.` });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses while the daemon's chain runs in the work item", async () => {
    // The stage is owed, since GitHub's pull request carries a commit before the head, and its list of the branch's pull requests is held.
    const p = await pressing(() => ({ pushed: "0".repeat(40) }));
    p.gh.answer("list", { held: true });
    expect(await p.c.startChain(p.a.id)).toBe("done");
    await p.c.until(() => (p.gh.calls().some(([group, call]) => group === "pr" && call === "list") ? true : undefined));
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `The daemon's chain runs in work item ${String(p.a.id)}, so Owlery does not merge its pull request until the chain rests.` });
    p.gh.release("list");
    await p.c.chain(p.a.id, "rested");
    expect(merges(p.gh.calls())).toEqual([]);
  });

  it("runs two presses of one work item one after the other, so one gh pr merge is called and the second is refused as merged (scenario 9)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    const first = p.press(1);
    const second = p.press(2);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    p.gh.release("merge");
    expect(await first).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    expect(await second).toEqual({ type: "error", requestId: 2, message: "Pull request #1 merged already." });
    expect(merges(p.gh.calls())).toHaveLength(1);
  });

  it("ends its calls of gh at the daemon's close, and stores nothing (scenario 10)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    p.c.send({ type: "mergePullRequest", requestId: 1, workItemId: p.a.id });
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    await p.d.close();
    const stored = JSON.parse(readFileSync(p.file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
    expect(stored.repositories[0]?.workItems[0]?.pullRequest?.state).toBe("open");
    expect(p.c.messages.some((m) => m.type === "pullRequestMerged")).toBe(false);
  });

  it("stores nothing where the daemon closes after GitHub merged and before the read after the merge answered, so the watch's next read stores the merge (scenario 10)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    p.c.send({ type: "mergePullRequest", requestId: 1, workItemId: p.a.id });
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The read after the merge waits, and the close comes while it waits.
    p.gh.answer("view", { held: true });
    p.gh.release("merge");
    const after = (): string[][] => p.gh.calls().slice(p.gh.calls().findIndex(([group, call]) => group === "pr" && call === "merge") + 1);
    await p.c.until(() => (after().some(([group, call]) => group === "pr" && call === "view") ? true : undefined));
    await p.d.close();
    const stored = JSON.parse(readFileSync(p.file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
    expect(stored.repositories[0]?.workItems[0]?.pullRequest?.state).toBe("open");
    expect(p.c.messages.some((m) => m.type === "pullRequestMerged")).toBe(false);
  });
});
