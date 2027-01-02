// layer: process
// The pull request stage's parts that read no daemon and start a process:
// the calls of gh the merge makes, against a stand-in gh, a call of gh past
// its time limit, what a call keeps of what it printed, how a call ends within
// its limit, the remote the branch is pushed to, the title the pull request is
// opened with, and the body composed from the records the head commit holds
// and the back of the inspection. Each case runs on a temporary repository,
// and none reaches a remote. What the stage owes, the sections of a body given
// as text and the checks GitHub lists stand in `pull-request-owed.test.ts`,
// `pull-request-sections.test.ts` and `pull-request-checks.test.ts`.
import { constants } from "node:buffer";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BACK_CLOSE, BACK_OPEN, BODY_LIMIT, type GitHubCli, NoRemoteNamed, PRINTED_CHARS, SECTION_CLOSE, SECTION_OPEN, TITLE_LIMIT, VIEW_FIELDS, backSection, bodyRecords, ghCall, mergePullRequest, openPullRequests, pullRequestBody, pullRequestTitle, pushCommit, pushTarget, repositoryFacts, runProcess, viewPullRequest, withInspectionSection, writeUpstream } from "../src/daemon/github";
import { settlementDecided, settlementHeavy } from "../src/daemon/chain/own-lines";
import { settlementGrounds } from "../src/daemon/chain/settlement";
import { GATE_KILL_AFTER_MS } from "../src/daemon/gate";
import { noVerdictSays } from "../src/daemon/inspection-runs";
import { clearedBody } from "../src/daemon/pull-request-send";
import { SHOTS_CLOSE, SHOTS_OPEN } from "../src/daemon/shot-links";
import { bareRemote } from "./chain-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import type { BaseTestRunner } from "../src/daemon/test-runner";
import type { BackFinding } from "../src/shared/protocol-back-records";
import { FILING_STEP_OPENS } from "../src/shared/filing-step";
import { FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { composeBack } from "../src/shared/inspection-sheet";
import { withDecision, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { BACK, BACK_PART, BASE, BLOCK, DIRECTORY, ENTRIES, FIXED, GATE, NAME, OLDER, RECORDS, SECTION } from "./pull-request-cases";
import { recordReading } from "./recorded-times";
import { git, runs, temporaryClone, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { leastSpan } from "./timer-bounds";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A temporary repository, removed when the case ends. */
function repository(): { base: string; repo: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made;
}

/** Pushes the commit to the remote's branch `as` and writes that branch as the upstream of `branch`, as a sending does (`src/daemon/pull-request-send.ts#sendHead`). */
async function pushBranch(cli: GitHubCli, remote: string, branch: string, commit: string, as: string): Promise<void> {
  await pushCommit(cli, remote, commit, as);
  await writeUpstream(cli, remote, branch, as);
}

/** The reason a promise was refused with, or the text "fulfilled". */
async function refusal(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "fulfilled";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("the calls of gh the merge makes (scenario 9)", () => {
  /** A stand-in for gh in the repository's folder that notes its arguments in `args` and prints `out`, exiting with `code`, and the call's interface. */
  const calling = (made: { base: string; repo: string }, out: string, code = 0) => {
    const gh = join(made.base, "gh");
    standIn(gh, `printf '%s\\n' "$@" > '${join(made.base, "args")}'\nprintf '%s' '${out}'\nexit ${String(code)}`);
    return { cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 10_000 }, args: () => readFileSync(join(made.base, "args"), "utf8").trimEnd().split("\n") };
  };

  it("reads the repository's default branch, the merge methods it allows and the person's default through one gh repo view, and refuses an answer it does not read", async () => {
    const made = repository();
    const allows = { squashMergeAllowed: true, mergeCommitAllowed: false, rebaseMergeAllowed: true };
    for (const [method, as] of [["SQUASH", "squash"], ["MERGE", "merge"], ["REBASE", "rebase"], ["FAST_FORWARD", null]] as const) {
      const { cli, args } = calling(made, JSON.stringify({ defaultBranchRef: { name: "trunk" }, ...allows, viewerDefaultMergeMethod: method }));
      expect(await repositoryFacts(cli)).toEqual({ defaultBranch: "trunk", methods: { allowed: ["squash", "rebase"], preferred: as } });
      expect(args()).toEqual(["repo", "view", "--json", "defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod"]);
    }
    for (const out of ["not json", JSON.stringify({ defaultBranchRef: null, ...allows, viewerDefaultMergeMethod: "SQUASH" }), JSON.stringify({ defaultBranchRef: { name: "" }, ...allows, viewerDefaultMergeMethod: "SQUASH" }), JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "SQUASH" })]) {
      expect(await refusal(repositoryFacts(calling(made, out).cli)), out).toBe("gh repo view printed no default branch and merge methods Owlery reads");
    }
    expect(await refusal(repositoryFacts(calling(made, "", 4).cli))).toBe("gh repo view exited with code 4");
  });

  it("merges by the pull request's address with the method and the head it is given, which GitHub refuses where the head moved, and gives what gh said where it refused", async () => {
    const made = repository();
    const merged = calling(made, "");
    await mergePullRequest(merged.cli, "https://github.com/owner/project/pull/3", "squash", "c".repeat(40), null);
    expect(merged.args()).toEqual(["pr", "merge", "https://github.com/owner/project/pull/3", "--squash", "--match-head-commit", "c".repeat(40)]);
    // With a message, the subject is an argument and the body the call's standard input (#2063, S10, S12).
    const told = calling(made, "");
    standIn(told.cli.gh[0], `printf '%s\\n' "$@" > '${join(made.base, "args")}'\ncat > '${join(made.base, "input")}'`);
    await mergePullRequest(told.cli, "https://github.com/owner/project/pull/3", "squash", "c".repeat(40), { subject: "feat: greet (#3)", body: "fixes `#12`\n\nThe end." });
    expect(told.args()).toEqual(["pr", "merge", "https://github.com/owner/project/pull/3", "--squash", "--match-head-commit", "c".repeat(40), "--subject", "feat: greet (#3)", "--body-file", "-"]);
    expect(readFileSync(join(made.base, "input"), "utf8")).toBe("fixes `#12`\n\nThe end.");
    const refused = calling(made, "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)", 1);
    expect(await refusal(mergePullRequest(refused.cli, "https://github.com/owner/project/pull/3", "rebase", "d".repeat(40), null))).toBe("gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)");
    expect(refused.args()).toEqual(["pr", "merge", "https://github.com/owner/project/pull/3", "--rebase", "--match-head-commit", "d".repeat(40)]);
  });

  it("keeps a pull request's base and whether it is a draft from gh pr view, and refuses a view that holds neither", async () => {
    const made = repository();
    const view = { number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: true, headRefOid: "c".repeat(40), baseRefName: "release/x", mergedAt: null, statusCheckRollup: [] };
    expect(await viewPullRequest(calling(made, JSON.stringify(view)).cli, view.url)).toMatchObject({ base: "release/x", draft: true, head: "c".repeat(40) });
    for (const without of ["baseRefName", "isDraft"]) {
      const { [without]: _, ...rest } = view as Record<string, unknown>;
      expect(await refusal(viewPullRequest(calling(made, JSON.stringify(rest)).cli, view.url)), without).toBe("gh pr view printed no pull request Owlery reads");
    }
  });

  it("reads what GitHub says of the merge from mergeable and mergeStateStatus, each value it does not name as UNKNOWN, and nothing where gh did not send either field (#67, H4)", async () => {
    const made = repository();
    const view = { number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: null, statusCheckRollup: [] };
    const read = async (more: Record<string, unknown>) => (await viewPullRequest(calling(made, JSON.stringify({ ...view, ...more })).cli, view.url)).mergeState;
    expect(await read({ mergeable: "CONFLICTING", mergeStateStatus: "DIRTY" })).toEqual({ mergeable: "CONFLICTING", status: "DIRTY" });
    expect(await read({ mergeable: "MERGEABLE", mergeStateStatus: "BLOCKED" })).toEqual({ mergeable: "MERGEABLE", status: "BLOCKED" });
    expect(await read({ mergeable: "SOMEDAY", mergeStateStatus: "QUEUED" })).toEqual({ mergeable: "UNKNOWN", status: "UNKNOWN" });
    expect(await read({ mergeStateStatus: "BEHIND" })).toBeUndefined();
    expect(await read({ mergeable: "CONFLICTING" })).toBeUndefined();
    expect(await read({})).toBeUndefined();
    // The read asks gh for both fields in the call it makes.
    const asked = calling(made, JSON.stringify(view));
    await viewPullRequest(asked.cli, view.url);
    expect(asked.args().at(-1)?.split(",")).toEqual(expect.arrayContaining(["mergeable", "mergeStateStatus"]));
  });

  it("keeps the merge commit's whole id of a pull request that reads merged, and none of an open one or where gh sent none (#917, H4)", async () => {
    const made = repository();
    const view = { number: 3, url: "https://github.com/owner/project/pull/3", state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: "e".repeat(40) }, statusCheckRollup: [] };
    const read = async (more: Record<string, unknown>) => (await viewPullRequest(calling(made, JSON.stringify({ ...view, ...more })).cli, view.url)).mergeCommit;
    expect(await read({})).toBe("e".repeat(40));
    expect(await read({ state: "OPEN", mergedAt: null })).toBeUndefined();
    expect(await read({ mergeCommit: null })).toBeUndefined();
    // The read asks gh for the field in the call it makes.
    const asked = calling(made, JSON.stringify(view));
    await viewPullRequest(asked.cli, view.url);
    expect(asked.args().at(-1)?.split(",")).toContain("mergeCommit");
  });

  it("says whether the check inspection concluded SUCCESS on the head, from every check GitHub lists, where a NEUTRAL or SKIPPED one passes the line's mark", async () => {
    const made = repository();
    const run = (name: string, status: string, conclusion: string | null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: null });
    const view = (rollup: unknown[]) => JSON.stringify({ number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "release/x", mergedAt: null, statusCheckRollup: rollup });
    const inspected = async (rollup: unknown[]): Promise<boolean | undefined> => (await viewPullRequest(calling(made, view(rollup)).cli, "https://github.com/owner/project/pull/3")).inspected;
    expect(await inspected([run("records", "COMPLETED", "SUCCESS"), run("inspection", "COMPLETED", "SUCCESS")])).toBe(true);
    // Beyond the checks the daemon keeps, the whole list is read.
    expect(await inspected([...Array.from({ length: 60 }, (_, index) => run(`build-${String(index)}`, "COMPLETED", "SUCCESS")), run("inspection", "COMPLETED", "SUCCESS")])).toBe(true);
    for (const conclusion of ["NEUTRAL", "SKIPPED", "FAILURE"]) {
      const read = await viewPullRequest(calling(made, view([run("records", "COMPLETED", "SUCCESS"), run("inspection", "COMPLETED", conclusion)])).cli, "https://github.com/owner/project/pull/3");
      expect(read.inspected, conclusion).toBe(false);
      expect(read.checks, conclusion).toBe(conclusion === "FAILURE" ? "failed" : "passed");
    }
    for (const rollup of [[], [run("records", "COMPLETED", "SUCCESS")], [run("inspection", "IN_PROGRESS", null)], [{ __typename: "StatusContext", context: "inspection", state: "PENDING", targetUrl: null }]]) expect(await inspected(rollup), JSON.stringify(rollup)).toBe(false);
  });

  it("reads the description of the status inspection that reads success, which gh pr view does not print, through one gh api of the head's statuses, so a draft's reads neutral and not inspected; leaves the head not inspected where that read fails or gives no such status; and asks it of no other head (round 1 of #1640, H3)", async () => {
    const made = repository();
    const head = "c".repeat(40);
    /** A status context as `gh pr view` prints it, with no description (`frame/design.md` G13 of #1640). */
    const context = (name: string, state: string) => ({ __typename: "StatusContext", context: name, state, startedAt: "2026-12-20T10:00:00Z", targetUrl: "https://github.com/owner/project/actions/runs/7" });
    /** A stand-in for gh that notes each call's arguments, a line of `--` after each, prints the pull request with `rollup` for `gh pr view`, and for `gh api` prints `status` and exits with `code`. */
    const reading = (rollup: unknown[], status: string, code = 0) => {
      const gh = join(made.base, "gh-reading");
      writeFileSync(join(made.base, "reading-view.json"), JSON.stringify({ number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: head, baseRefName: "release/x", mergedAt: null, statusCheckRollup: rollup }));
      writeFileSync(join(made.base, "reading-status.json"), status);
      rmSync(join(made.base, "reading-args"), { force: true });
      standIn(gh, `printf '%s\\n' "$@" -- >> '${join(made.base, "reading-args")}'\nif [ "$1" = api ]; then cat '${join(made.base, "reading-status.json")}'; exit ${String(code)}; fi\ncat '${join(made.base, "reading-view.json")}'`);
      return { cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 10_000 }, calls: () => readFileSync(join(made.base, "reading-args"), "utf8").trimEnd().split("\n--\n").map((call) => call.replace(/\n--$/u, "").split("\n")) };
    };
    const statuses = (...given: [string, string | null][]) => JSON.stringify({ state: "success", statuses: given.map(([name, description]) => ({ context: name, state: "success", description, target_url: "https://github.com/owner/project/actions/runs/7" })) });
    const build = { __typename: "CheckRun", name: "build", status: "COMPLETED", conclusion: "SUCCESS", detailsUrl: null };
    const rollup = [context("inspection", "SUCCESS"), build];
    const shown = async (read: { cli: GitHubCli }) => {
      const viewed = await viewPullRequest(read.cli, "https://github.com/owner/project/pull/3");
      return [viewed.inspectionCheck?.state, viewed.list.map(({ name, state }) => `${name} ${state}`).join(", "), viewed.checks, viewed.inspected];
    };
    // A draft's status: neutral on its row and as the verdict, the line passed, the head not inspected.
    const draft = reading(rollup, statuses(["ci/lint", "Draft: judged when it is ready"], ["inspection", "Draft: judged when it is ready"]));
    expect(await shown(draft)).toEqual(["neutral", "inspection neutral, build passed", "passed", false]);
    expect(draft.calls().map((call) => call.join(" "))).toEqual([`pr view https://github.com/owner/project/pull/3 --json ${VIEW_FIELDS}`, `api repos/owner/project/commits/${head}/status?per_page=100 --hostname github.com`]);
    // A status that judged the work reads passed and inspected.
    expect(await shown(reading(rollup, statuses(["inspection", "Cleared at 4293fbd"])))).toEqual(["passed", "inspection passed, build passed", "passed", true]);
    // A read that fails, one that does not read, and one that gives no status inspection leave the head not inspected.
    for (const [status, code] of [[statuses(["inspection", "Cleared at 4293fbd"]), 1], ["not json", 0], [statuses(["ci/lint", "Cleared at 4293fbd"]), 0]] as const) {
      expect(await shown(reading(rollup, status, code)), `${status} ${String(code)}`).toEqual(["passed", "inspection passed, build passed", "passed", false]);
    }
    // No other head asks for its statuses: one with no status inspection, and one whose status inspection does not read success.
    for (const other of [[build], [context("ci/lint", "SUCCESS"), build], [context("inspection", "FAILURE"), build], [context("inspection", "PENDING"), build]]) {
      const read = reading(other, statuses(["inspection", "Draft: judged when it is ready"]));
      await viewPullRequest(read.cli, "https://github.com/owner/project/pull/3");
      expect(read.calls().map((call) => call.slice(0, 2).join(" ")), JSON.stringify(other)).toEqual(["pr view"]);
    }
  });

  // A check run as the rollup of #1326's head lists it, whose address ends in the id of the check run, `job`: an Actions job's, or the posted check `inspection`'s own.
  const ran = (name: string, workflowName: string, status: string, conclusion: string | null, startedAt: string, job: number) => ({ __typename: "CheckRun", name, workflowName, status, conclusion, startedAt, detailsUrl: name === "inspection" ? `https://github.com/owner/project/runs/${String(job)}` : `https://github.com/owner/project/actions/runs/9/job/${String(job)}` });
  /** What `gh api graphql` prints of the head's check suites: each suite's workflow run's event, as `null` gives none, and the ids of its check runs. */
  const suites = (...given: [string | null, number[]][]) => JSON.stringify({ data: { repository: { object: { checkSuites: { nodes: given.map(([event, ids]) => ({ workflowRun: event === null ? null : { event }, checkRuns: { nodes: ids.map((databaseId) => ({ databaseId })) } })) } } } } });
  /** A stand-in for gh in the repository's folder that notes each call's arguments, a line of `--` after each, and prints `view` for `gh pr view` and `graphql` for `gh api graphql`, which exits with `code`. */
  const viewing = (made: { base: string; repo: string }, rollup: unknown[], graphql: string, code = 0) => {
    const gh = join(made.base, "gh-viewing");
    const view = JSON.stringify({ number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "release/x", mergedAt: null, statusCheckRollup: rollup });
    rmSync(join(made.base, "viewing-args"), { force: true });
    standIn(gh, `printf '%s\\n' "$@" -- >> '${join(made.base, "viewing-args")}'\nif [ "$1" = api ]; then printf '%s' '${graphql}'; exit ${String(code)}; fi\nprintf '%s' '${view}'`);
    return { cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 10_000 }, calls: () => readFileSync(join(made.base, "viewing-args"), "utf8").trimEnd().split("\n--\n").map((call) => call.replace(/\n--$/u, "").split("\n")) };
  };

  it("reads the newest run of each check GitHub lists, so a run another run of the same check replaced holds neither the checks nor the head's inspection (#918, A3 and A4)", async () => {
    const made = repository();
    const read = (rollup: unknown[], graphql: string) => viewPullRequest(viewing(made, rollup, graphql).cli, "https://github.com/owner/project/pull/3");
    const replaced = await read([ran("records", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T14:16:07Z", 1), ran("records", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:21:12Z", 2), ran("inspection", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T14:16:07Z", 3), ran("inspection", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:21:23Z", 4)], suites(["pull_request", [1, 3, 4]], ["pull_request", [2]]));
    expect([replaced.checks, replaced.listCount, replaced.inspected]).toEqual(["passed", 2, true]);
    const posts = [ran("inspection", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:16:07Z", 3), ran("inspection", "inspection", "COMPLETED", "NEUTRAL", "2026-12-15T14:21:23Z", 4)];
    const later = await read(posts, suites(["pull_request", [3, 4]]));
    expect([later.checks, later.inspected]).toEqual(["passed", false]);
    // The newest post of `inspection` decides where the read of the events fails, and where GitHub filed the two posts for two events.
    const unread = await viewPullRequest(viewing(made, posts, suites(["pull_request", [3, 4]]), 1).cli, "https://github.com/owner/project/pull/3");
    expect([unread.listCount, unread.inspected], "no event read").toEqual([2, false]);
    expect((await read(posts, suites(["push", [3]], ["pull_request", [4]]))).inspected, "two events").toBe(false);
  });

  it("reads the events of the head's workflow runs through one gh api graphql of the pull request's repository only where two check runs share a name, and drops no run of a check whose event it did not read (#918, H2)", async () => {
    const made = repository();
    const one = viewing(made, [ran("records", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:21:12Z", 2), ran("build", "check", "COMPLETED", "SUCCESS", "2026-12-15T14:21:12Z", 5)], "");
    await viewPullRequest(one.cli, "https://github.com/owner/project/pull/3");
    expect(one.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view"]);
    // A `push` run that failed beside a `pull_request` run that passed later, of one check of one workflow.
    const rollup = [ran("test", "CI", "COMPLETED", "FAILURE", "2026-12-16T10:00:00Z", 1), ran("test", "CI", "COMPLETED", "SUCCESS", "2026-12-16T10:00:03Z", 2)];
    const two = viewing(made, rollup, suites(["push", [1]], ["pull_request", [2]], [null, [7]]));
    expect(await viewPullRequest(two.cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed", listCount: 2 });
    const [, asked] = two.calls();
    expect(asked?.slice(0, 8)).toEqual(["api", "graphql", "--hostname", "github.com", "-f", "owner=owner", "-f", "name=project"]);
    expect(asked?.slice(8, 10)).toEqual(["-f", `oid=${"c".repeat(40)}`]);
    expect(asked?.at(-1)).toMatch(/^query=.*checkSuites.*workflowRun\{event\}.*checkRuns.*databaseId/u);
    // Of two runs for one event, the earlier is dropped; a call that fails, or an answer that does not read, drops neither.
    const same = [ran("test", "CI", "COMPLETED", "FAILURE", "2026-12-16T10:00:00Z", 1), ran("test", "CI", "COMPLETED", "SUCCESS", "2026-12-16T10:00:03Z", 2)];
    expect(await viewPullRequest(viewing(made, same, suites(["pull_request", [1, 2]])).cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "passed", listCount: 1 });
    expect(await viewPullRequest(viewing(made, same, suites(["pull_request", [1, 2]]), 1).cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed", listCount: 2 });
    expect(await viewPullRequest(viewing(made, same, "not json").cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed", listCount: 2 });
    // A suite whose workflow run names no event gives its check runs none.
    const noEvent = JSON.stringify({ data: { repository: { object: { checkSuites: { nodes: [{ workflowRun: { event: null }, checkRuns: { nodes: [{ databaseId: 1 }, { databaseId: 2 }] } }] } } } } });
    expect(await viewPullRequest(viewing(made, same, noEvent).cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed", listCount: 2 });
  });

  it("gives the state of the check it is asked for as the one that runs the suite, with the workflow and the event of its runs read through one gh api graphql more and the jobs no runner took, and gives none and makes no such call where it is asked for none (#1795, H2 and H3)", async () => {
    const made = repository();
    const url = "https://github.com/owner/project/pull/3";
    const asked: string[] = [];
    // It is asked with the base the same answer gives.
    const runs = (base: string): Promise<BaseTestRunner> => (asked.push(base), Promise.resolve({ is: "named", name: "suite" }));
    const inRun = (run: number, job: number, conclusion: string, more: Record<string, unknown> = {}) => ({ ...ran("suite", "CI", "COMPLETED", conclusion, `2026-12-16T10:00:0${String(job)}Z`, job), detailsUrl: `https://github.com/owner/project/actions/runs/${String(run)}/job/${String(job)}`, ...more });
    const rerun = [inRun(8, 1, "FAILURE"), inRun(9, 2, "SUCCESS")];
    const answer = JSON.stringify({ data: { repository: { object: { checkSuites: { nodes: [{ workflowRun: { event: "pull_request", workflow: { databaseId: 7 } }, checkRuns: { nodes: [{ databaseId: 1 }, { databaseId: 2 }] } }] } } } } });
    const named = viewing(made, rerun, answer);
    expect((await viewPullRequest(named.cli, url, runs)).testRunner).toEqual({ name: "suite", state: "passed" });
    expect(named.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view", "api graphql", "api graphql"]);
    expect(asked).toEqual(["release/x"]);
    const unnamed = viewing(made, rerun, answer);
    expect(await viewPullRequest(unnamed.cli, url)).not.toHaveProperty("testRunner");
    expect(unnamed.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view", "api graphql"]);
    // Two jobs of one run, of which `newestRuns` keeps the later alone, are both read.
    const jobs = await viewPullRequest(viewing(made, [inRun(8, 1, "FAILURE"), inRun(8, 2, "SUCCESS")], answer).cli, url, runs);
    expect([jobs.checks, jobs.testRunner?.state]).toEqual(["passed", "failed"]);
    // The stand-in prints this annotation for the read of the cancelled job's.
    const notAcquired = JSON.stringify([{ message: "The job was not acquired by Runner of type hosted even after multiple attempts" }]);
    const cancelled = viewing(made, [inRun(8, 1, "CANCELLED", { completedAt: new Date().toISOString() })], notAcquired);
    expect((await viewPullRequest(cancelled.cli, url, runs)).testRunner?.state).toBe("pending");
  });

  it("reads a job GitHub cancelled for want of a runner, and the failed checks of its run, as running, through one gh api of the cancelled job's annotations, reads them failed where that call fails, and makes no such call where no check run was cancelled (#1079, S5)", async () => {
    const made = repository();
    // Ended at the read's own minute, so within the ten minutes a rerun is waited for.
    const ended = new Date().toISOString();
    /** A stand-in for gh that notes each call's arguments, a line of `--` after each, prints `annotations` for `gh api` and exits with `code`, and prints the pull request for `gh pr view`. */
    const annotating = (rollup: unknown[], annotations: string, code = 0) => {
      const gh = join(made.base, "gh-annotating");
      const view = JSON.stringify({ number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: null, statusCheckRollup: rollup });
      rmSync(join(made.base, "annotating-args"), { force: true });
      standIn(gh, `printf '%s\\n' "$@" -- >> '${join(made.base, "annotating-args")}'\nif [ "$1" = api ]; then printf '%s' '${annotations}'; exit ${String(code)}; fi\nprintf '%s' '${view}'`);
      return { cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 10_000 }, calls: () => readFileSync(join(made.base, "annotating-args"), "utf8").trimEnd().split("\n--\n").map((call) => call.replace(/\n--$/u, "").split("\n")) };
    };
    const unplaced = { ...ran("unit (1)", "check", "COMPLETED", "CANCELLED", "2026-12-15T15:38:14Z", 12), completedAt: ended };
    const needing = { ...ran("check", "check", "COMPLETED", "FAILURE", "2026-12-15T15:38:14Z", 15), completedAt: ended };
    const notAcquired = JSON.stringify([{ message: "The job was not acquired by Runner of type hosted even after multiple attempts" }]);
    const read = annotating([unplaced, needing], notAcquired);
    expect(await viewPullRequest(read.cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "pending", list: [{ name: "unit (1)", state: "pending" }, { name: "check", state: "pending" }] });
    expect(read.calls().slice(1)).toEqual([["api", "repos/owner/project/check-runs/12/annotations", "--hostname", "github.com"]]);
    expect(await viewPullRequest(annotating([unplaced, needing], notAcquired, 1).cli, "https://github.com/owner/project/pull/3"), "the call fails").toMatchObject({ checks: "failed", list: [{ name: "unit (1)", state: "failed" }, { name: "check", state: "failed" }] });
    const none = annotating([needing], notAcquired);
    expect(await viewPullRequest(none.cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed" });
    expect(none.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view"]);
    // A run that ended eleven minutes before the read's clock waits for no rerun, so its annotations are not read.
    const earlier = new Date(Date.now() - 11 * 60_000).toISOString();
    const past = annotating([{ ...unplaced, completedAt: earlier }, { ...needing, completedAt: earlier }], notAcquired);
    expect(await viewPullRequest(past.cli, "https://github.com/owner/project/pull/3")).toMatchObject({ checks: "failed" });
    expect(past.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view"]);
  });
});

describe("a call of gh past its time limit", () => {
  /** The limit of each call, 1.5 seconds, which leaves a busy machine the time to start the shell. */
  const LIMIT_MS = 1500;
  /** The sleep of a stand-in that only the kill ends. */
  const HANG_MS = 30_000;
  /** A stand-in for gh in the repository's folder that runs the shell's lines given, and the call made of it with a limit of `LIMIT_MS`. */
  const calling = (made: { base: string; repo: string }, lines: string): Promise<unknown> => {
    const gh = join(made.base, "gh");
    standIn(gh, lines);
    return openPullRequests({ gh: [gh], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: LIMIT_MS }, "feature");
  };

  it("is ended by a signal to its process group, which reaches what it started, and is killed 2 seconds after the signal where it ignores it", async () => {
    const made = repository();
    const child = join(made.base, "child");
    let began = Date.now();
    expect(await refusal(calling(made, `sleep 30 & echo $! > '${child}'; wait`))).toBe("gh pr list did not end within 1.5 seconds and was stopped");
    // The kill would come 2 seconds after the signal.
    const took = Date.now() - began;
    recordReading("the milliseconds gh pr list took to be stopped at its limit, with a child of its shell", took);
    expect(took).toBeLessThan(LIMIT_MS + GATE_KILL_AFTER_MS);
    // The shell's own child had the signal too, and is gone.
    const pid = Number(readFileSync(child, "utf8").trim());
    await until(() => (runs(pid) ? undefined : true), "the end of the shell's own child");
    began = Date.now();
    expect(await refusal(calling(made, `trap "" TERM; exec sleep ${String(HANG_MS / 1000)}`))).toBe("gh pr list did not end within 1.5 seconds and was stopped");
    // The limit's timer, and the kill's timer 2 seconds after the signal.
    const killed = Date.now() - began;
    recordReading("the milliseconds gh pr list took to be killed after its limit, a process that ignores TERM", killed);
    expect(killed).toBeGreaterThanOrEqual(leastSpan(1500, 2000));
    // A timer that ran late is bounded by the shorter timer once more, as a timer that ran its length twice would take, and no bound under HANG_MS tells that.
    expect(killed).toBeLessThan(LIMIT_MS + GATE_KILL_AFTER_MS + LIMIT_MS);
  });

  it("is ended by the signal its caller gives as by its limit, and a call whose turn comes after the signal fired starts no process", async () => {
    const made = repository();
    const started = join(made.base, "started");
    const gh = join(made.base, "gh");
    // The stand-in adds its id to the lines it finds, in a file of its own renamed into place whole, so the case, which reads the file once it stands, never reads it empty.
    standIn(gh, `{ /bin/cat '${started}' 2>/dev/null; echo $$; } > '${started}.new' && /bin/mv -f '${started}.new' '${started}'\nexec sleep 30`);
    const ending = new AbortController();
    const cli = { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 60_000, ended: ending.signal };
    const call = refusal(openPullRequests(cli, "feature"));
    await until(() => (existsSync(started) ? true : undefined), "the stand-in's start");
    const [pid] = readFileSync(started, "utf8").trim().split("\n").map(Number);
    ending.abort();
    expect(await call).toBe("the signal SIGTERM ended gh pr list");
    expect(runs(pid!)).toBe(false);
    expect(await refusal(openPullRequests(cli, "feature"))).toBe("gh pr list did not start: it was ended before it started");
    expect(readFileSync(started, "utf8").trim().split("\n")).toHaveLength(1);
  });
});

describe("what a call of gh keeps of what it printed", () => {
  it("keeps each stream's first characters past the bound, and the output's last where the call keeps its end, as the read of a failed step's log does", async () => {
    const made = repository();
    const gh = join(made.base, "gh");
    // A stream keeps the piece that passes the bound whole, so the text passes it by more than a piece.
    const past = String(PRINTED_CHARS + 1024 * 1024);
    standIn(gh, `printf START; head -c ${past} /dev/zero | tr '\\0' a; echo END; printf START >&2; head -c ${past} /dev/zero | tr '\\0' b >&2`);
    const env = { PATH: process.env.PATH ?? "/usr/bin:/bin" };
    const cli = { gh: [gh] as [string], env, cwd: made.repo, limitMs: 60_000 };
    const end = await ghCall(cli, "run", "view", [], true);
    expect(end.length).toBe(PRINTED_CHARS);
    expect(end.slice(-6)).toBe("aaEND\n");
    const start = await ghCall(cli, "run", "view", []);
    expect(start.slice(0, 8)).toBe("STARTaaa");
    expect(start.slice(-3)).toBe("aaa");
    // The error stream keeps its start, which names why a call failed, whether or not the output keeps its end.
    const both = await runProcess(gh, [], { cwd: made.repo, env, limitMs: 60_000, keepEnd: true });
    expect(both.out.slice(-6)).toBe("aaEND\n");
    expect(both.err.slice(0, 8)).toBe("STARTbbb");
  });

  it("holds no more of an output kept from its end than the bound and a piece, so an output longer than the longest string the runtime makes still ends the call with its last characters", async () => {
    const made = repository();
    const gh = join(made.base, "gh");
    // `yes` prints at the pipe's pace, so the output passes the runtime's longest string in about a second. A call that held it whole could not join it at the end, and would never end.
    standIn(gh, `yes ${"a".repeat(99)} | head -c ${String(constants.MAX_STRING_LENGTH + 1024 * 1024)}\necho END`);
    const end = await runProcess(gh, [], { cwd: made.repo, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, limitMs: 60_000, keepEnd: true });
    expect(end.out.length).toBe(PRINTED_CHARS);
    expect(end.out.slice(-4)).toBe("END\n");
  });
});

describe("how a call of gh ends within its limit", () => {
  it("ends with why the command did not start where nothing stands at its path", async () => {
    const made = repository();
    const end = await runProcess(join(made.base, "gh"), [], { cwd: made.repo, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, limitMs: 60_000 });
    expect(end).toMatchObject({ code: null, signal: null, out: "", err: "", stopped: false });
    expect(end.error).toMatch(/ENOENT/u);
  });

  it("ends with its process's code a short time after the process exits, where a process it started holds the streams open", async () => {
    const made = repository();
    const gh = join(made.base, "gh");
    const child = join(made.base, "child");
    standIn(gh, `sleep 30 &\necho $! > '${child}'\necho done\nexit 3`);
    try {
      // The limit is no fact of the case: a call that waited for the streams to close would pass it, and the signal that ends the group would say so in `stopped`.
      const end = await runProcess(gh, [], { cwd: made.repo, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, limitMs: 10_000 });
      expect(end).toMatchObject({ code: 3, signal: null, error: null, out: "done\n", stopped: false });
      expect(runs(Number(readFileSync(child, "utf8").trim()))).toBe(true);
    } finally {
      const pid = existsSync(child) ? Number(readFileSync(child, "utf8").trim()) : null;
      if (pid !== null && runs(pid)) process.kill(pid);
    }
  });
});

describe("where the branch goes", () => {
  it("pushes to the remote of a base on a remote and opens against that branch's name there, pushes to the one remote of a clone whose base is local and opens against the local branch's name, and names no base where the work item has none", async () => {
    const clone = temporaryClone();
    cleanups.push(clone.remove);
    expect(await pushTarget(clone.repo, "origin/main")).toEqual({ remote: "origin", base: "main" });
    // The clone's one remote is taken whatever its name, and a local base is named as it is.
    const made = repository();
    bareRemote(made.base, made.repo, "fork");
    expect(await pushTarget(made.repo, "main")).toEqual({ remote: "fork", base: "main" });
    expect(await pushTarget(made.repo, null)).toEqual({ remote: "fork", base: null });
    // A remote's branch whose name holds a slash keeps it after the remote's name.
    git(made.repo, "push", "--quiet", "fork", "main:refs/heads/release/v1");
    git(made.repo, "fetch", "--quiet", "fork");
    expect(await pushTarget(made.repo, "fork/release/v1")).toEqual({ remote: "fork", base: "release/v1" });
  });

  it("takes origin among several remotes where the base is on none of them, and refuses a clone with several remotes and no origin, and a clone with none, saying why", async () => {
    const made = repository();
    expect(await refusal(pushTarget(made.repo, "main"))).toBe("the clone has no remote to push the branch to");
    bareRemote(made.base, made.repo, "upstream");
    bareRemote(made.base, made.repo, "fork");
    expect(await refusal(pushTarget(made.repo, "main"))).toBe("the clone has the remotes fork and upstream, none of them named origin, and the work item's base branch main is on none of them, so Owlery cannot tell which to push to");
    expect(await refusal(pushTarget(made.repo, null))).toBe("the clone has the remotes fork and upstream, none of them named origin, and the work item has no base branch, so Owlery cannot tell which to push to");
    bareRemote(made.base, made.repo, "origin");
    expect(await pushTarget(made.repo, "main")).toEqual({ remote: "origin", base: "main" });
  });

  it("tells a clone that names no remote for the branch, which only a person changes, from a git that did not list the remotes (#2016, H1)", async () => {
    const made = repository();
    const named = (worktree: string): Promise<boolean | undefined> => pushTarget(worktree, null).then(() => undefined, (error: unknown) => error instanceof NoRemoteNamed);
    // The folder above the repository is no repository, so git gives no list there.
    expect([await named(made.repo), await named(made.base)]).toEqual([true, false]);
  });

  it("pushes the commit it is given, by its id, and not a commit that landed on the branch after it, and writes the branch's upstream", async () => {
    const made = repository();
    const bare = bareRemote(made.base, made.repo);
    git(made.repo, "switch", "--quiet", "-c", "feat");
    write(made.repo, "a.txt", "a\n");
    const read = commitAll(made.repo, "feat: greet the person");
    // A commit that lands after the stage read the head.
    write(made.repo, "b.txt", "b\n");
    const later = commitAll(made.repo, "feat: a later change");
    await pushBranch({ gh: ["gh"], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 20_000 }, "origin", "feat", read, "feat");
    expect(git(bare, "rev-parse", "refs/heads/feat").trim()).toBe(read);
    expect(git(made.repo, "rev-parse", "HEAD").trim()).toBe(later);
    expect([git(made.repo, "config", "branch.feat.remote").trim(), git(made.repo, "config", "branch.feat.merge").trim()]).toEqual(["origin", "refs/heads/feat"]);
    // A config git cannot write fails the push's step, though the commit reached the remote.
    git(made.repo, "branch", "--quiet", "feat-2", later);
    writeFileSync(join(made.repo, ".git", "config.lock"), "");
    expect(await refusal(pushBranch({ gh: ["gh"], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 20_000 }, "origin", "feat-2", later, "feat-2"))).toMatch(/^git config branch\.feat-2\.remote exited with code \d+: /u);
    expect(git(bare, "rev-parse", "refs/heads/feat-2").trim()).toBe(later);
  });

  it("writes nothing where the repository's config names the upstream already, so a git that holds the config's lock fails no such push, and writes a key that differs (T5)", async () => {
    const made = repository();
    const bare = bareRemote(made.base, made.repo);
    const env = { PATH: process.env.PATH ?? "/usr/bin:/bin" };
    const pushed = (as: string, commit: string, given: Record<string, string> = env): Promise<void> => pushBranch({ gh: ["gh"], env: given, cwd: made.repo, limitMs: 20_000 }, "origin", "feat", commit, as);
    const upstream = (): string[] => ["remote", "merge"].map((key) => git(made.repo, "config", "--local", "--get-all", `branch.feat.${key}`).trim());
    const lock = join(made.repo, ".git", "config.lock");
    git(made.repo, "switch", "--quiet", "-c", "feat");
    write(made.repo, "a.txt", "a\n");
    // An upstream another config gives is not the repository's own, so the push writes it there.
    const elsewhere = { GIT_CONFIG_COUNT: "2", GIT_CONFIG_KEY_0: "branch.feat.remote", GIT_CONFIG_VALUE_0: "origin", GIT_CONFIG_KEY_1: "branch.feat.merge", GIT_CONFIG_VALUE_1: "refs/heads/feat" };
    await pushed("feat", commitAll(made.repo, "feat: greet the person"), { ...env, ...elsewhere });
    expect(upstream()).toEqual(["origin", "refs/heads/feat"]);
    write(made.repo, "b.txt", "b\n");
    const second = commitAll(made.repo, "feat: a later change");
    // The person's git in a terminal holds the lock.
    writeFileSync(lock, "");
    await pushed("feat", second);
    expect(git(bare, "rev-parse", "refs/heads/feat").trim()).toBe(second);
    expect(await refusal(pushed("person-named", second))).toMatch(/^git config branch\.feat\.merge exited with code \d+: error: could not lock config file /u);
    rmSync(lock);
    // A second value beside the one wanted is no upstream git reads as that branch alone.
    git(made.repo, "config", "--add", "branch.feat.remote", "origin");
    expect(await refusal(pushed("feat", second))).toMatch(/^git config branch\.feat\.remote exited with code \d+: /u);
  });

  it("pushes the commit to the branch it is told to push to, and writes that branch as the local branch's upstream", async () => {
    const made = repository();
    const bare = bareRemote(made.base, made.repo);
    git(made.repo, "switch", "--quiet", "-c", "feat");
    write(made.repo, "a.txt", "a\n");
    const read = commitAll(made.repo, "feat: greet the person");
    await pushBranch({ gh: ["gh"], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs: 20_000 }, "origin", "feat", read, "person-named");
    expect(git(bare, "for-each-ref", "--format=%(refname)", "refs/heads").trim()).toBe("refs/heads/person-named");
    expect([git(made.repo, "config", "branch.feat.remote").trim(), git(made.repo, "config", "branch.feat.merge").trim()]).toEqual(["origin", "refs/heads/person-named"]);
  });

  it("titles the pull request with the work item's title, cut at 256 characters, and with the subject of the oldest commit after the base where the title is empty", async () => {
    const made = repository();
    const base = git(made.repo, "rev-parse", "HEAD").trim();
    write(made.repo, "a.txt", "a\n");
    commitAll(made.repo, "feat: greet the person");
    write(made.repo, "b.txt", "b\n");
    const head = commitAll(made.repo, "fix: end the greeting");
    expect(await pullRequestTitle(made.repo, "Greet the person", base, head)).toBe("Greet the person");
    expect(await pullRequestTitle(made.repo, "", base, head)).toBe("feat: greet the person");
    expect(await pullRequestTitle(made.repo, "   ", base, head)).toBe("feat: greet the person");
    const long = `${"한".repeat(250)}${"x".repeat(20)}`;
    expect(await pullRequestTitle(made.repo, long, base, head)).toBe(`${"한".repeat(250)}${"x".repeat(6)}`);
    // The backticks a title takes count, so its end is cut until they fit (#2063, S9).
    const closing = `closes #12 for @name ${"x".repeat(TITLE_LIMIT)}`;
    expect(await pullRequestTitle(made.repo, closing, base, head)).toBe(`closes \`#12\` for \`@name\` ${"x".repeat(TITLE_LIMIT - 25)}`);
    expect(await pullRequestTitle(made.repo, "", null, head)).toBe("");
  });
});

/** A round record with one finding closed by the verdict given, or with none. */
function round(number: number, closed: string | null): string {
  const lines = [`# Review round ${String(number)}: ${NAME}`, "", "```iadd", `target: ${GATE} against main`, "```", "", "## Findings", ""];
  if (closed !== null) lines.push("### 1. The greeting misses its full stop.", "", "```iadd", "severity: must", "location: `feature.txt:1`", "evidence: read `feature.txt:1`", "```", "", "Why it matters: it reads as cut off.", "", "```iadd", `verdict: ${closed}`, "answer: The greeting ends with a full stop.", "```", "");
  return lines.join("\n");
}

/** Commits a work item's records as a cleared chain leaves them, with the changelog's text and the decisions given where each is given, and gives the head. */
function records(made: { repo: string }, parts: { routing?: string; changelog?: string; decisions?: string; inspection?: string } = {}): string {
  write(made.repo, `${DIRECTORY}/routing.md`, parts.routing ?? "# Routing\n");
  if (parts.changelog !== undefined) write(made.repo, `${DIRECTORY}/changelog.md`, parts.changelog);
  write(made.repo, `${DIRECTORY}/trail/rounds/round-1.md`, round(1, `fixed ${OLDER.slice(0, 7)}`));
  write(made.repo, `${DIRECTORY}/trail/rounds/round-2.md`, round(2, null));
  // The newest block is a run of another check of the inspector module, which no reader of the broad gate's newest run takes (acceptance row 7 of #768).
  write(made.repo, `${DIRECTORY}/trail/gate.md`, [`# Broad gate: ${NAME}`, "", "```iadd", `run: ${OLDER} against ${BASE}`, "```", "", "```iadd", `run: ${GATE} against ${BASE}`, "```", "", "```iadd", `run: ${OLDER} against ${BASE}`, "check: lint", "```", ""].join("\n"));
  if (parts.decisions !== undefined) write(made.repo, `${DIRECTORY}/decisions.md`, parts.decisions);
  write(made.repo, `${DIRECTORY}/inspection.md`, parts.inspection ?? [`# Inspection: ${NAME}`, "", "## Run 1", "", "```iadd", `target: ${OLDER} against main`, "Verdict: withheld reason: The suite failed.", "```", "", "## Run 2", "", "Read the records.", "", "```iadd", ...BLOCK, "```", ""].join("\n"));
  return commitAll(made.repo, "chore: record the inspector's verdict");
}

const DECISIONS = [
  `# Decisions and questions: ${NAME}`,
  "",
  "```iadd",
  "decision: 1 route",
  "decided: The work item runs through the review chain.",
  "grounds: The routing reads so.",
  "by: orchestrator",
  "state: decided",
  "```",
  "",
  "```iadd",
  "decision: 2 default",
  "decided: The base is main.",
  "grounds: The repository names no other.",
  "state: reversed",
  "reversal: Start from the release branch.",
  "```",
  "",
].join("\n");

/** The body's parts below the back's section, as the composer writes them for `records` with a changelog and `DECISIONS`. */
const CHANGED = ["## What changed", "", "- The greeting ends with a full stop."].join("\n");
const GATE_PART = ["## Broad gate", "", "```iadd", `run: ${GATE} against ${BASE}`, "```"].join("\n");
const DECIDED = ["## Decided without asking", "", "- Decided: The work item runs through the review chain.", "  Grounds: The routing reads so.", "  State: decided", "- Decided: The base is main.", "  Grounds: The repository names no other.", "  State: reversed"].join("\n");

/** The line that stands for a part the limit took, under its heading. */
const held = (heading: string, path: string): string => `${heading}\n\n\`${DIRECTORY}/${path}\` holds this part.`;

describe("the body of a pull request", () => {
  it("opens with the inspection section, which copies the newest verdict block of inspection.md line for line, then holds the inspection sheet between its markers, the changelog, the newest run of the broad gate and each decision, in that order, each under its heading", async () => {
    const made = repository();
    const head = records(made, { changelog: "- The greeting ends with a full stop.\n", decisions: DECISIONS });
    const body = pullRequestBody(await bodyRecords(made.repo, head, DIRECTORY), BACK);
    expect(body).toBe(`${[SECTION, BACK_PART, CHANGED, GATE_PART, DECIDED].join("\n\n")}\n`);
    expect(body.split(`${SECTION_OPEN}\n`)).toHaveLength(2);
  });

  it("opens with Read before merging above the inspection section, outside both pairs of markers, where a heavy decision stands decided or a step stands left: each such decision with its weight and grounds, then each such step with how and why, and never cuts it; and holds none where neither stands (#55, Scope item 10, scenarios 9 and 10)", async () => {
    const made = repository();
    let text = withDecision(DECISIONS, { kind: "chosen", decided: "The ledger keeps the new field as an optional key.", grounds: "No document names the format.", heavy: "A record format that a later build reads.", by: "orchestrator" });
    text = withDecision(text, { kind: "chosen", decided: "The cache stays in memory.", grounds: "The choice easiest to undo.", heavy: "A migration of the store.", by: "orchestrator" });
    text = withReversal(text, 4, "Write it to disk.");
    text = withStep(text, { does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: "crafter" });
    text = withStepTaken(withStep(text, { does: "Tag the release.", how: "`git tag v1`", grounds: "A push.", by: "crafter" }), 6);
    const head = records(made, { decisions: text });
    const read = await bodyRecords(made.repo, head, DIRECTORY);
    expect([read.heavy, read.steps]).toEqual([
      [{ id: 3, decided: "The ledger keeps the new field as an optional key.", heavy: "A record format that a later build reads.", grounds: "No document names the format." }],
      [{ does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine." }],
    ]);
    const first = [
      "## Read before merging",
      "",
      "### Heavy decisions",
      "",
      "- The ledger keeps the new field as an optional key.",
      "  Heavy: A record format that a later build reads.",
      "  Grounds: No document names the format.",
      "",
      "### Steps left for you",
      "",
      "- Publish the page.",
      "  How: `pnpm run deploy` after the merge.",
      "  Grounds: A publication leaves the machine.",
    ].join("\n");
    const body = pullRequestBody(read, BACK);
    expect(body.startsWith(`${first}\n\n${SECTION}\n\n${BACK_PART}\n\n`)).toBe(true);
    // The limit takes every part below the back's section and the rounds' findings, and never this one.
    const least = pullRequestBody(read, BACK, 10);
    expect([least.startsWith(`${first}\n\n${SECTION}\n\n${BACK_OPEN}\n`), least.endsWith(`${held("## Decided without asking", "decisions.md")}\n`)]).toEqual([true, true]);
    // A body whose inspection section is replaced keeps it as it stands.
    expect(withInspectionSection(body, SECTION).startsWith(`${first}\n\n${SECTION}`)).toBe(true);
    // A finding a step holds is posted nowhere: neither one a role met outside the work, of either kind, nor the step that files a round's.
    const findings = [`${FILES_OUTSIDE_OPENS}The page shows a token.`, `${KEPT_OUTSIDE_OPENS}The list is slow.`, `${FILING_STEP_OPENS} of round 1 that goes to one: round-1#2.`].reduce((held, does) => withStep(held, { does, how: "Open the page.", grounds: "Owlery sorted it.", by: "owlery" }), text);
    expect(pullRequestBody(await bodyRecords(made.repo, records(made, { decisions: findings }), DIRECTORY), BACK).startsWith(`${first}\n\n${SECTION}`)).toBe(true);
    const alone = pullRequestBody(await bodyRecords(made.repo, records(made, { decisions: withStep(DECISIONS, { does: `${FILES_OUTSIDE_OPENS}The page shows a token.`, how: "Open it.", grounds: "Owlery sorted it.", by: "crafter" }) }), DIRECTORY), BACK);
    expect([alone.startsWith(SECTION), alone.includes("shows a token")]).toEqual([true, false]);
    // Nor is what a finding a round put off costs, which the grounds of a judgment say, heavy or not (#2015), and nor are its own grounds where that is `exposes` (#2088).
    const settled = [{ finding: 1, settles: "defer" as const, grounds: "No policy settles it." }, { finding: 2, settles: "follow-up" as const, grounds: "It is put off.", costs: "exposes" as const }];
    const judged = withDecision(DECISIONS, { kind: "route", decided: settlementDecided(3, settled), grounds: settlementGrounds(3, settled), heavy: settlementHeavy(3, settled), by: "orchestrator" });
    expect(judged).toContain("exposes");
    const told = await bodyRecords(made.repo, records(made, { decisions: judged }), DIRECTORY);
    const GROUNDS = "round-3#1: No policy settles it.; round-3#2: put off to the person, who reads it in Owlery";
    expect([told.heavy.map(({ grounds }) => grounds), told.decisions.at(-1)?.grounds, pullRequestBody(told, BACK).includes("exposes")]).toEqual([[GROUNDS], GROUNDS, false]);
    // Nor are the three lines of a decision or of a step that names it in a role's words, and a decision reversed and carried out puts nothing off.
    const named = withStep(withDecision(judged, { kind: "chosen", decided: "The key of round-3#2 stays.", grounds: "`/admin` reads it.", heavy: "`/admin` answers.", by: "orchestrator" }), { does: "Close `/admin` for round-3#2.", how: "In the settings.", grounds: "It answers.", by: "crafter" });
    const gone = await bodyRecords(made.repo, records(made, { decisions: named }), DIRECTORY);
    const posted = pullRequestBody(gone, BACK);
    const TELLS = "tells of a finding that the person reads in Owlery.";
    expect([gone.heavy.at(-1), gone.decisions.at(-1)?.decided, gone.steps, posted.includes("admin")]).toEqual([{ id: 4, decided: `Decision 4 ${TELLS}`, heavy: `This line ${TELLS}`, grounds: "These grounds tell of a finding that the person reads in Owlery." }, `Decision 4 ${TELLS}`, [{ does: `Step 5 ${TELLS}`, how: `This line ${TELLS}`, grounds: "These grounds tell of a finding that the person reads in Owlery." }], false]);
    const plain = await bodyRecords(made.repo, records(made, { decisions: DECISIONS }), DIRECTORY);
    expect([plain.heavy, plain.steps, pullRequestBody(plain, BACK).startsWith(SECTION)]).toEqual([[], [], true]);
  });

  it("says under a heavy decision that the merge given to Owlery waits for its read in the work item's view, and of none that is read, whose merge the person kept, or whose routing at the head leaves it to the person (#548)", async () => {
    const made = repository();
    const heavy = { kind: "chosen", grounds: "No document names the format.", heavy: "A record format." } as const;
    const decisions = withDecision(withDecision(DECISIONS, { ...heavy, decided: "The key is optional.", by: "crafter" }), { ...heavy, decided: "The file moves.", by: "crafter" });
    const ROUTED = (merge: string): string => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | feat/x |\n| Merge | ${merge} |\n`;
    const routed = (merge: string): string => records(made, { decisions, routing: ROUTED(merge) });
    const says = '  Merge: While the merge is Owlery\'s and this decision stands unchanged, the merge waits until you have read it in Owlery, under "Decided without asking" in the work item\'s view. You can still merge by hand.';
    const items = async (head: string, unread: Parameters<typeof clearedBody>[5]): Promise<string[]> => {
      const { records: read, back } = await clearedBody(made.repo, join(made.repo, DIRECTORY), head, { entries: [], unread: 0 }, null, unread, { baseBranch: "main", baseCommit: null });
      return pullRequestBody(read, back).split("\n").slice(4, 12).filter((line) => line.startsWith("- ") || line === says);
    };
    const owlery = routed("Owlery");
    expect(await items(owlery, () => true)).toEqual(["- The key is optional.", says, "- The file moves.", says]);
    expect(await items(owlery, ({ id, says: text, heavy: why }) => !(id === 3 && text === "The key is optional." && why === "A record format."))).toEqual(["- The key is optional.", "- The file moves.", says]);
    expect(await items(owlery, null)).toEqual(["- The key is optional.", "- The file moves."]);
    // The read is of the decision's own words, also where the body leaves them out.
    const settled = [{ finding: 1, settles: "follow-up" as const, grounds: "It is put off.", costs: "exposes" as const }];
    const withheld = withDecision(withDecision(DECISIONS, { kind: "route", decided: settlementDecided(3, settled), grounds: settlementGrounds(3, settled), by: "orchestrator" }), { ...heavy, decided: "The key of round-3#1 stays.", by: "orchestrator" });
    const asked: unknown[] = [];
    await clearedBody(made.repo, join(made.repo, DIRECTORY), records(made, { decisions: withheld, routing: ROUTED("Owlery") }), { entries: [], unread: 0 }, null, (each) => asked.push(each) > 0, { baseBranch: "main", baseCommit: null });
    expect(asked).toEqual([{ id: 4, says: "The key of round-3#1 stays.", heavy: "A record format." }]);
    expect(await items(routed("the person"), () => true)).toEqual(["- The key is optional.", "- The file moves."]);
  });

  it("leaves out a part whose record does not stand: no changelog and no record of decisions", async () => {
    const made = repository();
    const head = records(made);
    expect(pullRequestBody(await bodyRecords(made.repo, head, DIRECTORY), BACK)).toBe(`${[SECTION, BACK_PART, GATE_PART].join("\n\n")}\n`);
  });

  it("reads the records as the head commit holds them, and not as the worktree holds them", async () => {
    const made = repository();
    const head = records(made, { changelog: "- The greeting ends with a full stop.\n" });
    write(made.repo, `${DIRECTORY}/changelog.md`, "- A line no commit holds.\n");
    write(made.repo, `${DIRECTORY}/decisions.md`, DECISIONS);
    expect(pullRequestBody(await bodyRecords(made.repo, head, DIRECTORY), BACK)).toBe(`${[SECTION, BACK_PART, CHANGED, GATE_PART].join("\n\n")}\n`);
  });

  it("refuses records whose inspection holds no verdict block", async () => {
    const made = repository();
    const head = records(made, { inspection: `# Inspection: ${NAME}\n\nNo verdict yet.\n` });
    expect(await refusal(bodyRecords(made.repo, head, DIRECTORY))).toBe(`${DIRECTORY}/inspection.md holds no verdict block at the head commit`);
  });

  it("refuses records whose inspection holds a newer section with no verdict that reads, and names its line, so no body carries the verdict above it (S40 of #2237)", async () => {
    const made = repository();
    const text = [`# Inspection: ${NAME}`, "", "## Run 1", "", "```aicd", ...BLOCK, "```", "", "## Run 2", "", "```aicd ", `target: ${OLDER} against main`, "Verdict: withheld reason: a", "```", ""].join("\n");
    const head = records(made, { inspection: text });
    expect(await refusal(bodyRecords(made.repo, head, DIRECTORY))).toBe(`${DIRECTORY}/inspection.md holds a line Owlery cannot read at the head commit, line ${String(text.split("\n").indexOf("## Run 2") + 1)}: ${noVerdictSays("## Run 2")}`);
  });

  it("replaces a part whose text holds a marker line of the inspection section, of the back's or of the screenshots' links by the line that names its record, whatever the body's length, so the body holds each marker once", async () => {
    const made = repository();
    const changelog = ["- The body opens with the inspection section:", "", "```", SECTION_OPEN, "## Inspection", `  ${SECTION_CLOSE}  `, "```", ""].join("\n");
    const head = records(made, { changelog, decisions: DECISIONS });
    const body = pullRequestBody(await bodyRecords(made.repo, head, DIRECTORY), BACK, 1_000_000);
    expect(body).toBe(`${[SECTION, BACK_PART, held("## What changed", "changelog.md"), GATE_PART, DECIDED].join("\n\n")}\n`);
    const lines = body.split("\n").map((line) => line.trim());
    expect([SECTION_OPEN, SECTION_CLOSE, BACK_OPEN, BACK_CLOSE].map((marker) => lines.filter((line) => line === marker).length)).toEqual([1, 1, 1, 1]);
    // A marker alone with a tab and a space at its ends is a marker line too, of any of the sections.
    for (const marker of [SECTION_CLOSE, BACK_OPEN, SHOTS_OPEN, SHOTS_CLOSE]) {
      const closing = records(made, { changelog: `- The section ends at:\n\n\t${marker} \n` });
      expect(pullRequestBody(await bodyRecords(made.repo, closing, DIRECTORY), BACK, 1_000_000), marker).toBe(`${[SECTION, BACK_PART, held("## What changed", "changelog.md"), GATE_PART, DECIDED].join("\n\n")}\n`);
    }
    // A marker after any other character is no marker line, for the daemon as for the check, so the part is copied whole and the body holds one section of each. U+0085 is white space to Python's `str.strip` and U+FEFF to JavaScript's `trim`, and the rule takes off neither.
    for (const other of ["\u0085", "﻿"]) {
      for (const marker of [SECTION_CLOSE, BACK_CLOSE]) {
        const kept = records(made, { changelog: `- The section ends at:\n\n${other}${marker}\n` });
        expect(pullRequestBody(await bodyRecords(made.repo, kept, DIRECTORY), BACK, 1_000_000), `U+${other.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")} ${marker}`).toBe(`${[SECTION, BACK_PART, `## What changed\n\n- The section ends at:\n\n${other}${marker}`, GATE_PART, DECIDED].join("\n\n")}\n`);
      }
    }
  });

  it("replaces the parts below the back's section, the last first, by a line that names each part's record, until the body is within the limit, and never cuts the inspection section", async () => {
    const made = repository();
    const changelog = `${"- A line of the changelog.\n".repeat(3000)}`;
    const head = records(made, { changelog, decisions: DECISIONS });
    const read = await bodyRecords(made.repo, head, DIRECTORY);
    const whole = pullRequestBody(read, BACK, 1_000_000);
    expect(whole.length).toBeGreaterThan(BODY_LIMIT);
    // The changelog alone passes the limit, so every part is replaced, the decisions first and the changelog last, and the back stands whole.
    const folded = pullRequestBody(read, BACK);
    expect(folded).toBe(`${[SECTION, BACK_PART, held("## What changed", "changelog.md"), held("## Broad gate", "trail/gate.md"), held("## Decided without asking", "decisions.md")].join("\n\n")}\n`);
    // A limit that takes the decisions alone replaces them and leaves the rest.
    const fewer = pullRequestBody(read, BACK, whole.length - 1);
    expect(fewer).toBe(`${[SECTION, BACK_PART, `## What changed\n\n${changelog.trimEnd()}`, GATE_PART, held("## Decided without asking", "decisions.md")].join("\n\n")}\n`);
    expect(fewer.length).toBeLessThanOrEqual(whole.length - 1);
    // The length is counted in UTF-16 code units, as GitHub counts a body's characters.
    const wide = pullRequestBody(read, BACK, SECTION.length + 1);
    expect(wide.startsWith(`${SECTION}\n\n${BACK_OPEN}\n`)).toBe(true);
  });

  it("lets each round's list of findings give way to a line that names its record, the last round first, once every part below the back gave way, and keeps the table of the stages and the sums whole", async () => {
    const made = repository();
    const head = records(made, { changelog: "- The greeting ends with a full stop.\n", decisions: DECISIONS });
    const read = await bodyRecords(made.repo, head, DIRECTORY);
    // Round 1's finding and round 3's each pass the limit alone, and round 2 found nothing.
    const long: BackFinding = { ...FIXED, says: `${"A long symptom. ".repeat(4200)}The end.` };
    const rounds = [{ ...RECORDS.rounds[0]!, findings: [long] }, RECORDS.rounds[1]!, { round: 3, target: GATE, findings: [long], confirms: [], unread: 0 }];
    const back = composeBack({ ...RECORDS, rounds }, ENTRIES, 0);
    const whole = backSection(back, DIRECTORY);
    const parts = [held("## What changed", "changelog.md"), held("## Broad gate", "trail/gate.md"), held("## Decided without asking", "decisions.md")];
    /** The back's text with the round's list of findings given way to the line that names its record. */
    const given = (text: string, round: number): string => {
      const listed = `### Round ${String(round)}, on \`aaaaaaa\`\n\n- 1. ${long.says} \`feature.txt:1\`. must. Fixed in \`bbbbbbb\`.\n\n`;
      expect(text).toContain(listed);
      return text.replace(listed, `### Round ${String(round)}, on \`aaaaaaa\`\n\n\`${DIRECTORY}/trail/rounds/round-${String(round)}.md\` holds this round's findings.\n\n`);
    };
    // Every part below the back gives way first, then round 3's list, then round 1's.
    const both = `${[SECTION, given(given(whole, 3), 1), ...parts].join("\n\n")}\n`;
    expect(pullRequestBody(read, back)).toBe(both);
    expect(both.length).toBeLessThanOrEqual(BODY_LIMIT);
    // A limit that the body with round 3's list given way meets keeps round 1's list.
    const third = `${[SECTION, given(whole, 3), ...parts].join("\n\n")}\n`;
    expect(third.length).toBeGreaterThan(BODY_LIMIT);
    expect(pullRequestBody(read, back, third.length)).toBe(third);
    // The table of the stages and the sums stand whole in each.
    for (const text of [both, third]) expect(text).toContain(BACK_PART.slice(BACK_PART.indexOf("| Stage |")));
  });
});
