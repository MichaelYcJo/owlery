// layer: daemon
// What the watch's merge of a delegated pull request reads of GitHub, and the
// order of the merges into one base (`src/daemon/daemon-pull-request.ts`,
// #918's H1, H3, H4 and H5, and #1359's *Scope* items 2 and 3): no review's
// request for changes standing, the method the base's rules allow, every run of
// the head ended and passed, the head at the base's tip, where the world's
// base, a branch of the clone, leaves the daemon no base to merge into the
// branch (#683 H2's fourth case), the pull request's base read again as the
// last read of GitHub and still the base judged, with the branch's head read
// after it (`src/daemon/base-again.ts`), and one merge into a base at a time,
// the watch's and a person's press of "Merge"
// (`src/daemon/daemon-merge-pull-request.ts`) alike, the work item made first
// going first; and the hold of a release that closes on that base, which
// stands before each of those reads and is read again right before the merge
// (#1739's `frame/design.md` H1 and H3). Every daemon runs on the fake adapter, on a world of two work
// items of one repository whose chains cleared with the merge delegated into
// `release/x`, with the stand-in for `gh` of `watch-merge-cases.ts` that answers each pull
// request by its number and each read by the worktree it runs in, so no case
// reaches GitHub and none starts an agent or a pane. What each read gives
// from an answer stands in `merge-reviews.test.ts`, `merge-method.test.ts`,
// `head-runs.test.ts`, `base-tip.test.ts` and `base-again.test.ts`, which arm holds the merge in `pull-request-owed.test.ts`,
// the turns in `merge-turns.test.ts`, and the watch's merge of one work item
// end to end, a merge GitHub refused among it, in `chain-pull-request-merge.test.ts`.
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { localBaseSays } from "../src/daemon/base-bring-up";
import { VIEW_FIELDS } from "../src/daemon/github";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import { changesHeldSays, reviewsArgs } from "../src/daemon/merge-reviews";
import { READS_AGAIN } from "../src/daemon/pull-request-watch";
import type { PullRequest } from "../src/shared/protocol-github";
import { NOW, head } from "./chain-work-item";
import { HELD, closeOf, heldRelease, latestRelease } from "./held-release";
import { messageArgs } from "./merge-message-answer";
import { git } from "./repositories";
import { pause } from "./waits";
import { BASE, baseAgain, reviewsOf, urlOf, watching } from "./watch-merge-cases";

const REPO_VIEW = "repo view --json defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod";
const RULES_PATH = `api repos/{owner}/{repo}/rules/branches/${BASE}`;
const runsPath = (at: string): string => `api repos/{owner}/{repo}/actions/runs?head_sha=${at}&per_page=100`;
const comparePath = (at: string): string => `api repos/{owner}/{repo}/compare/${BASE}...${at}`;
/** The reviews read of the pull request of this number, as the stand-in notes it. */
const reviewsCall = (number: number): string => ["api", "graphql", ...reviewsArgs(urlOf(number), number, null)].join(" ");
/** The hold of a merge on the base's tip where the head lacks the count given of the base's commits: the tip's sentence, then why Owlery merges nothing into the branch, since the world's base is a branch of the clone (#683 H2's fourth case). */
const lacks = (count: number): string => `The pull request's head lacks ${String(count)} ${count === 1 ? "commit" : "commits"} of ${BASE}, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them. ${localBaseSays(BASE)}`;

describe("the watch's merge of a delegated pull request", () => {
  it("merges with a squash where the base's rules allow it alone, against the person's default of merge, after it read the reviews, the rules, the runs of the head and the base's tip, and then the merge's message, and holds the next work item into that base, which lacks the commit the merge made (A1, A9)", async () => {
    const w = await watching();
    const one = head(w.first.worktree);
    const two = head(w.second.worktree);
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    // Nobody but the person moves a base of the clone (#2017, round 2).
    expect(w.c.workItem(w.second.id)?.pullRequest?.heldForPerson).toBe(true);
    const calls = w.callsIn(w.first);
    expect([calls.slice(0, 1), calls.slice(1, 4).sort(), calls.slice(4)]).toEqual([[`pr view ${urlOf(1)} --json ${VIEW_FIELDS}`], [reviewsCall(1), runsPath(one), comparePath(one)].sort(), [messageArgs(1, "SQUASH").join(" "), baseAgain(1), `pr merge ${urlOf(1)} --squash --match-head-commit ${one}`, `pr view ${urlOf(1)} --json ${VIEW_FIELDS}`]]);
    expect(w.callsIn(w.second).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    expect(w.callsIn(w.second)).toContain(comparePath(two));
    // The reads of the repository and of the base's rules name no work item, and one of each came before the merge.
    const before = w.gh.calls().slice(0, w.gh.calls().indexOf("merged 1"));
    expect([REPO_VIEW, RULES_PATH].map((call) => before.includes(`${basename(w.made.repo)} ${call}`))).toEqual([true, true]);
    // GitHub reads the first pull request merged once its merge went through.
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("reads each pull request's base again as the last call of gh before its merge, the second's after the first's merge ended, in its own turn of the base (A1, A6)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"));
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    const calls = w.gh.calls();
    const at = (item: { worktree: string }, call: string): number => calls.indexOf(`${basename(item.worktree)} ${call}`);
    const merges = [`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`, `pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`];
    // The stand-in notes every call of gh in one list, so no call of gh stands between each read of the base and its merge.
    expect([at(w.first, merges[0]!) - at(w.first, baseAgain(1)), at(w.second, merges[1]!) - at(w.second, baseAgain(2))]).toEqual([1, 1]);
    expect(at(w.second, baseAgain(2))).toBeGreaterThan(calls.indexOf("merged 1"));
  });

  it("asks no merge where a commit lands on the branch while GitHub answers the read of the base again, since the branch's head is read after that read (A1)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-commit-1");
    });
    // The second's merge waits for its turn of the base until the first's merge read has ended, so it comes after any merge of the first that read asked.
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.gh.calls().filter((call) => call === "landed 1" || call.includes(` pr merge ${urlOf(1)} `))).toEqual(["landed 1"]);
  });

  it("asks no merge where GitHub gives the default branch as the base at the read again, holds it with a sentence that names both bases, and merges at the next read, where the base is the one judged again (A2, A4)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-1", "main");
    });
    const says = `The pull request's base on GitHub is now main, and Owlery judged its merge into ${BASE}, so it does not merge it. It judges the merge again at its next read.`;
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    // The second's merge into the base went in that turn, and the hold is no merge asked, so the next read asks the first's at the same head and checks.
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("asks no merge where the read of the base again fails, holds it with a sentence that says so with gh's first line, and merges at the next read (A3)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-fails-1");
    });
    const says = `Owlery could not read the pull request's base again before its merge into ${BASE}, so it does not merge it: gh pr view exited with code 1: HTTP 502. ${READS_AGAIN}`;
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("asks no merge and stores nothing where the daemon closes during the read of the base again (A5)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-held");
    });
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    await w.d.close();
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    const store = JSON.parse(readFileSync(join(w.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] };
    // The pull request stands as the case stored it: no read of the watch stored over it, and no hold.
    const stored = store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)?.pullRequest;
    expect([stored?.state, stored?.readAt, stored?.held]).toEqual(["open", 1, undefined]);
  });

  it("refuses a person's press of Merge, with the sentence that names both bases and no merge asked, where the base read again in the press's turn is another than the one read at the press, and merges at the next press", async () => {
    // A review that requests changes holds the watch's merges, and does not hold a press.
    const w = await watching((gh) => gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1])));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    w.gh.set("base-again-1", "main");
    const says = `The pull request's base on GitHub is now main, and Owlery judged its merge into ${BASE}, so it does not merge it.`;
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: says });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 2, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 2, workItemId: w.first.id });
    const calls = w.callsIn(w.first);
    expect(calls[calls.indexOf(`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`) - 1]).toBe(baseAgain(1));
  });

  it.each([
    ["stands", false],
    ["is gone too", true],
  ])("says that the worktree's folder is gone and that the merge on GitHub is the person's, and merges nothing, where the work item's branch %s (#1837's *Scope* item 5)", async (_, branchGone) => {
    const w = await watching((gh) => ["running-1", "running-2"].forEach((name) => gh.set(name)));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const had = head(w.first.worktree);
    git(w.made.repo, "worktree", "remove", "--force", w.first.worktree);
    if (branchGone) git(w.made.repo, "branch", "--quiet", "-D", w.c.workItem(w.first.id)!.branch!);
    w.gh.unset("running-1");
    w.c.send({ type: "readLists", requestId: 7 });
    const says = "The folder of the work item's worktree is gone, where Owlery reads the work item's records, so Owlery does not merge the pull request. Merging it on GitHub is left to you.";
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ state: "open", head: had, failure: null, personHold: "folder", heldForPerson: true });
    expect(w.c.workItem(w.first.id)?.state).toMatchObject({ is: "waiting", why: "merge" });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("waits for the person at a draft and at another base, and asks the merge at the first read after they made it ready or gave it the base they chose (#2016, S1, S4)", async () => {
    const w = await watching((gh) => {
      gh.set("draft-1");
      gh.set("base-2", "release/y");
    });
    const line = (id: number) => [w.c.workItem(id)?.pullRequest?.personHold, w.c.workItem(id)?.pullRequest?.heldForPerson, w.c.workItem(id)?.state?.is, w.c.workItem(id)?.state?.why];
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.state?.why === "merge" ? true : undefined));
    expect([line(w.first.id), line(w.second.id)]).toEqual([["draft", true, "waiting", "merge"], ["into", true, "waiting", "merge"]]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    for (const [flag, { id }] of [["draft-1", w.first], ["base-2", w.second]] as const) {
      w.gh.unset(flag);
      // The first merge moves GitHub's base, which holds the second on its tip, so the count of the commits it lacks stands at none.
      w.gh.set("behind", "0");
      w.c.send({ type: "readLists", requestId: id });
      await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
      expect(line(id)).toEqual([undefined, undefined, "finished", "merged"]);
    }
  });

  it("holds the merge with a sentence that names the base where the rules on it do not read, and a press of Merge is refused with that sentence (A2)", async () => {
    const w = await watching((gh) => gh.set("rules", '{"message":"Not Found"}'));
    const says = `Owlery could not read the rules for ${BASE}, so it merges nothing into it: gh api printed no rules Owlery reads.`;
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === `${says} ${READS_AGAIN}` ? true : undefined));
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: says });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("holds the merge while a workflow run of the head has not ended, naming the workflow, and where it failed, and merges at the first read after it ended and passed (A5)", async () => {
    const run = (status: string, conclusion: string | null) => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: "2026-12-16T10:00:00Z" }] });
    const w = await watching((gh) => gh.set("runs", run("in_progress", null)));
    const checks = () => w.c.workItem(w.first.id)?.pullRequest?.checks;
    const says = "The workflow check is in_progress on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.";
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === says ? true : undefined));
    // One that failed runs again only where a person asks for it, and one under way ends by itself (#2017, round 2).
    const waits = w.c.workItem(w.first.id)?.pullRequest?.heldForPerson;
    // The word of the checks follows the run beside the hold, as the lists show both (#2128).
    expect(checks()).toBe("pending");
    w.gh.set("runs", run("completed", "failure"));
    w.c.send({ type: "readLists", requestId: 6 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === "The workflow check concluded failure on the pull request's head, so Owlery does not merge it until that workflow passes there." ? true : undefined));
    expect([waits, w.c.workItem(w.first.id)?.pullRequest?.heldForPerson, checks()]).toEqual([undefined, true, "failed"]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.set("runs", run("completed", "success"));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("holds the merge while a review requests changes, naming its author in the hold and in whose request holds it, before the base's tip, asks GitHub no merge, and merges at the first read after that author approved, where neither the hold nor its author stands any more (#1359 S1, S2, S11)", async () => {
    const w = await watching((gh) => {
      gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "COMMENTED", 2]));
      gh.set("behind", "2");
    });
    const says = changesHeldSays(["dana"]);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === says ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.changesHold).toEqual(["dana"]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.unset("behind");
    w.gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "APPROVED", 3]));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    expect([w.c.workItem(w.first.id)?.pullRequest?.held, w.c.workItem(w.first.id)?.pullRequest?.changesHold, w.c.workItem(w.second.id)?.pullRequest?.changesHold]).toEqual([undefined, undefined, undefined]);
    expect(w.callsIn(w.first).filter((call) => call === reviewsCall(1))).toHaveLength(2);
  });

  it("merges at a person's press of Merge over a request for changes that holds the watch's merge, and drops whose request held it with the hold (#1359 Scope item 3)", async () => {
    const w = await watching((gh) => gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1])));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    const from = w.gh.calls().length;
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([w.c.workItem(w.first.id)?.pullRequest?.held, w.c.workItem(w.first.id)?.pullRequest?.changesHold]).toEqual([undefined, undefined]);
    expect(w.gh.calls().slice(from).filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("stores the pull request merged with no request for changes where the press's read after the merge fails, though the watch's merge read stored one once the press's turn of the base ended (#1359 Scope item 3, S4 of #1342)", async () => {
    // The press's merge is held, so its turn of release/x stands while the watch reads the pull request again.
    const w = await watching((gh) => {
      gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
      gh.set("merge-held");
    });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    const viewsOf = (): number => w.callsIn(w.first).filter((call) => call.startsWith("pr view")).length;
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.changesHold).toEqual(["dana"]);
    // The press's first write leaves the hold (#1641's M16). Another login's request is what the watch reads while the merge is asked, so a case can tell its store: its read views the pull request, then waits for the press's turn.
    const repoViewsOf = (): number => w.callsIn({ worktree: w.made.repo }).filter((call) => call.startsWith("repo view")).length;
    const [viewed, repoViewed] = [viewsOf(), repoViewsOf()];
    w.gh.set("reviews", reviewsOf(["erin", "CHANGES_REQUESTED", 1]));
    w.c.send({ type: "readLists", requestId: 8 });
    // The watch's `repo view` follows the answer of its `pr view`, one for each of the two work items, so the flags below are set once that view has answered.
    await w.c.until(() => (viewsOf() > viewed && repoViewsOf() >= repoViewed + 2 ? true : undefined));
    // The press's read after the merge is held and fails, until the watch stored the request again once the turn ended.
    w.gh.set("view-held-1");
    w.gh.set("view-fails-1");
    w.gh.set("merge-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "erin" ? true : undefined));
    const before = w.c.workItem(w.first.id)?.pullRequest;
    w.gh.set("view-released-1");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    const { held: _, changesHold: _changes, ...kept } = before!;
    expect(w.c.workItem(w.first.id)?.pullRequest).toEqual({ ...kept, state: "merged" });
  });

  it("holds the merge while the head lacks commits of the base, saying how many, and merges at the first read after the head holds the base's tip (A7)", async () => {
    const w = await watching((gh) => gh.set("behind", "2"));
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === lacks(2) ? true : undefined));
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.unset("behind");
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
  });

  it("asks the merge of the work item made first first where both are owed in one turn, though the other's read reached its turn first, and reads the other's tip after that merge ended (A9)", async () => {
    // The first work item's read of its pull request is held, so the second's read reaches the merge first.
    const w = await watching((gh) => gh.set("view-held-1"));
    await w.c.until(() => (w.callsIn({ worktree: w.made.repo }).some((call) => call.startsWith("repo view")) ? true : undefined));
    // A wait that measures time on purpose: the second's read waits for the first's turn, so it asks GitHub nothing more in this time.
    await pause(500, "the second's read waits for the first's turn");
    expect([w.second.worktree, w.made.repo].flatMap((worktree) => w.callsIn({ worktree })).filter((call) => call.startsWith("api ") || call.startsWith("pr merge"))).toEqual([]);
    w.gh.set("view-released-1");
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    const calls = w.gh.calls();
    const merged = calls.indexOf("merged 1");
    const compared = calls.indexOf(`${basename(w.second.worktree)} ${comparePath(head(w.second.worktree))}`);
    expect([merged >= 0, compared > merged]).toEqual([true, true]);
    expect(calls.filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("asks a person's press of Merge into a base after the watch's merge into it under way has ended (A10)", async () => {
    // The watch's merge of the first work item is held, so its turn of release/x stands while the person presses Merge on the second.
    const w = await watching((gh) => gh.set("merge-held"));
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id });
    // The first read of the rules was the watch's, before the merge it holds.
    await w.c.until(() => (w.callsIn({ worktree: w.made.repo }).filter((call) => call === RULES_PATH).length === 2 ? true : undefined));
    // A wait that measures time on purpose: the press waits for the watch's turn, so it asks no merge in this time.
    await pause(500, "the press waits for the watch's turn");
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toHaveLength(1);
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.second.id });
    const calls = w.gh.calls();
    expect(calls.indexOf(`${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`)).toBeGreaterThan(calls.indexOf("merged 1"));
  });

  it("ends the turn it took of the base GitHub names where the store named another, once that read's merge has ended, so a later press into that base merges", async () => {
    // The store names another base for the first pull request, as before GitHub's base changed, so the watch takes its turn of release/x only at the merge, behind the second's.
    const w = await watching(undefined, { 1: "release/old" });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    // The press reads no tip of the base, so it merges where the watch holds.
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`, `${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("ends the turn of the base the store named once the read takes the base GitHub names, so a press into the stored base does not wait for that read's merge", async () => {
    // The first pull request is stored into release/old and GitHub names release/x, and its merge is held. The second merges into release/old on GitHub, and its check runs, so the watch owes it no merge and the person presses Merge on it.
    const w = await watching((gh) => {
      gh.set("merge-held");
      gh.set("base-2", "release/old");
      gh.set("running-2");
    }, { 1: "release/old" });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    // The press reads which check runs the suite at release/old too, a base the store does not name, so the clone holds a copy of that branch.
    git(w.second.worktree, "update-ref", "refs/remotes/origin/release/old", "main");
    // The press into release/old merges while the watch's merge into release/x is still held.
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.second.id });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`, `${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`]);
    w.gh.set("merge-released");
  });

  it("asks a person's press of Merge and the watch's merge into one base one after the other: the press merges with the base's method, and the watch reads the base's tip after the press's merge ended (A1, A10)", async () => {
    const run = (status: string, conclusion: string | null) => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: "2026-12-16T10:00:00Z" }] });
    // The watch holds both merges on a run of the head until the press has taken its turn, and the press's merge is held.
    const w = await watching((gh) => {
      gh.set("runs", run("in_progress", null));
      gh.set("merge-held");
    });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held?.startsWith("The workflow check") === true ? true : undefined));
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    w.gh.set("runs", run("completed", "success"));
    const from = w.gh.calls().length;
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.gh.calls().slice(from).filter((call) => call === `${basename(w.made.repo)} ${REPO_VIEW}`).length >= 2 ? true : undefined));
    // A wait that measures time on purpose: the watch's reads wait for the press's turn, so neither reads the base's tip in this time.
    await pause(500, "the watch's reads wait for the press's turn");
    expect(w.gh.calls().slice(from).filter((call) => call.includes("/compare/"))).toEqual([]);
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id, under: "cleared" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    const calls = w.gh.calls();
    expect(calls.lastIndexOf(`${basename(w.second.worktree)} ${comparePath(head(w.second.worktree))}`)).toBeGreaterThan(calls.indexOf("merged 1"));
    expect(calls.filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });
});

describe("the hold of a release that closes, on the merges a person gave Owlery into its branch (#1739)", () => {
  /** An open release on `release/x` that holds the merges into it, as the read that began its settle left it. */
  const holding = heldRelease({ state: "open", close: closeOf({ pullRequest: null, holdsSince: NOW }) });
  /** Each hold the lists the client got gave the pull request of the work item, in their order, but for the sentence of a merge no read has judged yet. */
  const saidOf = (w: Awaited<ReturnType<typeof watching>>, workItemId: number): string[] => w.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.flatMap(({ id, pullRequest }) => (id === workItemId && pullRequest?.held && pullRequest.held !== NEXT_READ_SAYS ? [pullRequest.held] : [])) : []));

  it("holds each merge with the release's sentence and version, asks GitHub for no review, rule or comparison of it, and keeps the hold though the read of the close fails; a press of Merge goes through, and a merge on GitHub is recorded, each with no hold left (A1, A3, A7)", async () => {
    const w = await watching(undefined, {}, holding);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === HELD && w.c.workItem(id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    const failed = await w.c.until(() => (latestRelease(w.c.messages)?.close?.says?.includes("exited with code 97") === true ? latestRelease(w.c.messages) : undefined));
    expect(failed).toMatchObject({ state: "open", close: { holdsSince: NOW } });
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.message("done", (m) => m.requestId === 7);
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ state: "open", held: HELD, releaseHold: "0.8.0" });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge ") || call.includes("/compare/") || call.includes("/rules/") || call.includes("query MergeReviews("))).toEqual([]);
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    w.gh.set("merged-2");
    w.c.send({ type: "readLists", requestId: 8 });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([w.first, w.second].map(({ id }) => w.c.workItem(id)?.pullRequest).map((pull) => [pull?.held, pull?.releaseHold])).toEqual([[undefined, undefined], [undefined, undefined]]);
    expect(w.gh.calls().filter((call) => call.startsWith("merged "))).toEqual(["merged 1"]);
  });

  it("stores the pull request merged with no hold where the press's read after the merge fails, though the watch stored the release's hold while the merge was asked (H3)", async () => {
    const w = await watching((gh) => gh.set("merge-held"), {}, holding);
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.message("done", (m) => m.requestId === 7);
    expect(w.c.workItem(w.first.id)?.pullRequest?.releaseHold).toBe("0.8.0");
    w.gh.set("view-fails-1");
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    const merged = await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? w.c.workItem(w.first.id)?.pullRequest : undefined));
    expect([merged?.held, merged?.releaseHold]).toEqual([undefined, undefined]);
  });

  it("holds no merge into another branch of the repository than the release's (A15)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"), {}, { ...holding, branch: "release/old" });
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(latestRelease(w.c.messages)).toMatchObject({ branch: "release/old", state: "open", close: { holdsSince: NOW } });
  });

  it("holds no merge where the daemon's options do not turn the close of releases on, since no close would end the hold (A12)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"), {}, holding, false);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBe(NOW);
  });

  it("holds the merge with the release's sentence, and says no hold of the base's tip its head lacks, where the hold is stored while GitHub compares the head with the base, before the read of the base again (A10)", async () => {
    // The hold begins as the case below begins it, at the closed pull request #80 that reads open again.
    const w = await watching(
      (gh) => {
        gh.set("behind", "2");
        gh.set("compare-held");
        gh.set("view-held-80");
      },
      {},
      heldRelease({ close: closeOf({ holdsSince: null, liftedBy: "release" }) }),
    );
    await w.c.until(() => (w.callsIn(w.first).includes(comparePath(head(w.first.worktree))) ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBeNull();
    w.gh.set("view-released-80");
    await w.c.until(() => (typeof latestRelease(w.c.messages)?.close?.holdsSince === "number" ? true : undefined));
    w.gh.set("compare-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === HELD ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.releaseHold).toBe("0.8.0");
    // A later read holds the pull request on the release before it compares anything, so what this read said is read in each of the lists the daemon sent.
    expect([...new Set(saidOf(w, w.first.id))]).toEqual([HELD]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("asks no merge where the hold is stored while GitHub answers the read of the base again, the last read before the merge, and gives the next work item of that turn the release's hold and not the base's tip its head lacks (A10)", async () => {
    // The hold of this release was lifted at its closed pull request #80, which reads open again once the case lets that view go, so the hold begins there.
    const w = await watching(
      (gh) => {
        gh.set("behind", "0");
        gh.set("base-again-held");
        gh.set("view-held-80");
      },
      {},
      heldRelease({ close: closeOf({ holdsSince: null, liftedBy: "release" }) }),
    );
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBeNull();
    w.gh.set("view-released-80");
    await w.c.until(() => (typeof latestRelease(w.c.messages)?.close?.holdsSince === "number" ? true : undefined));
    // The second work item's turn of the base comes after the first's, so where it waits for that turn, its reads of GitHub find a head that lacks commits, after the hold was stored. Where its pull request is read only after the hold was stored, it is held at once and its head is compared with nothing (#1707).
    w.gh.set("behind", "2");
    w.gh.set("base-again-released");
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === HELD ? true : undefined));
    expect([w.first, w.second].map(({ id }) => w.c.workItem(id)?.pullRequest?.releaseHold)).toEqual(["0.8.0", "0.8.0"]);
    // The daemon reads both again at once after this turn, as the client came while GitHub was asked, so the sentence is read in each of the lists it sent.
    expect([...new Set(saidOf(w, w.second.id))]).toEqual([HELD]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });
});
