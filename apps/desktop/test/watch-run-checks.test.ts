// layer: daemon
// What a running daemon says, tells and waits for while a workflow run of an
// open pull request's head is still to list a check, or could not start
// (#2128 H2, A12 to A21): the watch reads the pull request and the runs of its
// head through the stand-in for `gh`, over real git, and hands its notices to
// a stand-in for the program that shows them, which runs only while no window
// is connected. Which runs count, and as what, is `head-runs.test.ts`'s from
// values, and where they are asked for `run-checks.test.ts`'s. How a merge
// Owlery is given waits on the runs is `watch-merge.test.ts`'s, and the turn
// of a base `daemon-stage-turn.test.ts`'s.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { type IdleCause, STAY_LIMIT_MS } from "../src/daemon/stay";
import type { PullRequest } from "../src/shared/protocol-github";
import { type GhAnswer, PULL_REQUEST_URL, client, stageWorld, standing } from "./chain-run";
import { type Cleanups, head, NOW } from "./chain-work-item";
import { noticeStandIn } from "./notice-stand-in";
import { type Check, viewWith, withPullRequest } from "./open-pull-request-world";
import { git } from "./repositories";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as built, with an open pull request whose checks run. */
const openWork = world(async () => withPullRequest(await stageWorld("built")));
/** The same work item once its chain was cleared, with no pull request. */
const clearedWork = world(() => stageWorld("cleared"));

/** What a case lets pass for an exit that must not come: many idle waits. */
const NO_EXIT = 600;
/** A time between two reads of a pull request that no case reaches, so the only reads are the ones something asks for. */
const NO_READ = 600_000;
const FINISHED = { title: "Cleared work", body: "Finished" };
const RUN_URL = "https://github.com/owner/project/actions/runs/9";
const [STARTED, AGAIN] = ["2026-12-29T10:00:00Z", "2026-12-29T11:00:00Z"];

/** What GitHub answers of the head's workflow runs: one of the workflow `check`, of the status and conclusion given. */
const oneRun = (status: string, conclusion: string | null = null, more: Record<string, unknown> = {}): GhAnswer => ({ out: JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: STARTED, html_url: RUN_URL, ...more }] }) });
/** The entry of the pull request's list that run is. */
const entry = (state: "pending" | "failed") => ({ name: "check", state, link: RUN_URL, startedAt: STARTED });
/** What GitHub answers of two runs, one of the workflow `check` that waits for a runner and one of the workflow `package` that could not start. */
const twoRuns: GhAnswer = { out: JSON.stringify({ total_count: 2, workflow_runs: [["check", 3, "queued", null], ["package", 4, "completed", "startup_failure"]].map(([name, workflow_id, status, conclusion]) => ({ id: workflow_id, workflow_id, event: "pull_request", name, status, conclusion, run_started_at: STARTED, html_url: RUN_URL })) }) };
/** The pull request a place that finds or opens it stores with those runs, of which the one that failed owes no text. */
const STORED = { state: "open", checks: "failed", list: [{ ...entry("failed"), name: "package" }, entry("pending")], listCount: 2, failedChecks: [{ name: "package", output: "none", title: null }] };

/**
 * A daemon on a copy of a world, whose clock the case moves and which reads
 * the pull request twenty times a second while a check of it runs and at no
 * time a case reaches otherwise, with a window connected; `exits`, why it
 * asked to exit since the window left; and `leaves`, which has the window
 * leave. The daemon goes on after it asked, since the case's end closes it.
 * `before` is called before the daemon starts.
 */
async function stood(from: typeof openWork, checks: readonly Check[], runs: GhAnswer, options: Partial<DaemonOptions> = {}, before: (s: Awaited<ReturnType<typeof standing>>) => void = () => undefined) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-run-checks-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder);
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  // This daemon ends before the case has set what GitHub answers, and its calls are left out of the counts.
  const s = await standing(cleanups, ["Cleared work"], { world: from, prPollMs: NO_READ, prRestPollMs: NO_READ, idleExitMs: 50, onIdle: (cause) => exits.push(cause), now: () => clock.now, noticeGatherMs: 0, noticeApartMs: 0, notifier: program.notifier });
  await s.d.close();
  const at = head(s.workItems[0]!.worktree);
  const lists = (list: readonly Check[]): void => s.gh.answer("view", { out: viewWith(at, list) });
  const stored = (): PullRequest | null => (JSON.parse(readFileSync(join(s.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems[0]!.pullRequest;
  lists(checks);
  s.gh.answer("runs", runs);
  before(s);
  const [earlier, earlierRuns] = [s.gh.calls().length, s.gh.runReads().length];
  const begins = async () => {
    const begun = await s.start({ prPollMs: 50, ...options });
    const c = await client(begun, cleanups);
    await c.message("ready");
    return { ...begun, c };
  };
  const now = await begins();
  /** Has the window given leave, once the daemon has read the pull request with it connected. */
  const leaves = async (of: Pick<typeof now, "d" | "c"> = now): Promise<void> => {
    exits.length = 0;
    of.c.socket.close();
    await until(() => (of.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  };
  /** How many calls of the kind given, by the second word of each, the stand-in for `gh` has counted. */
  const asked = (words: string): number => s.gh.calls().slice(earlier).filter((call) => call[1]?.includes(words)).length;
  /** How many times the workflow runs of a commit were read. */
  const runReads = (): number => s.gh.runReads().length - earlierRuns;
  /** Waits for further whole reads of the pull request, as many as given. */
  const readsOn = async (more = 3): Promise<void> => {
    const before = asked("view");
    await until(() => (asked("view") > before + more ? true : undefined), "further reads of the watch", { read: () => asked("view") });
  };
  /** Waits until the store says so of the pull request's checks. */
  const says = (checksAre: PullRequest["checks"]): Promise<true> => until(() => (stored()?.checks === checksAre ? true : undefined), `the checks read ${checksAre}`, { read: () => stored()?.checks });
  /** Waits until the store holds the workflow run among the checks, in the state given. The world's own store says that checks run too, with none listed. */
  const holdsRun = (state: "pending" | "failed"): Promise<true> => until(() => (stored()?.list.some((each) => each.name === "check" && each.state === state) === true ? true : undefined), `the workflow run listed ${state}`, { read: () => stored()?.list });
  const exit = (): Promise<true> => until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
  return { ...s, ...now, begins, at, lists, stored, program, exits, clock, leaves, asked, runReads, readsOn, says, holdsRun, exit };
}

type World = Awaited<ReturnType<typeof stood>>;

describe("a pull request whose head has a workflow run that is still to list a check (#2128)", () => {
  it("is not said to have passed by one call for the runs that fails while the run goes on, and is told finished once, when it ended (round 5's finding 3)", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("in_progress"));
    await s.holdsRun("pending");
    await s.leaves();
    s.gh.answer("runs", { err: "HTTP 502: Bad Gateway", exit: 1 });
    await s.readsOn();
    expect([s.stored()?.checks, s.exits, s.program.said()]).toEqual(["pending", [], []]);
    s.gh.answer("runs", oneRun("completed", "success"));
    await s.exit();
    expect([s.exits, s.program.said()]).toEqual([["idle"], [[FINISHED]]]);
  });

  it("has what GitHub gave of its runs kept while it is open, and no longer once a read found it merged (round 5's finding 2)", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("in_progress"));
    await s.holdsRun("pending");
    const kept = (): unknown => s.d["parts"].pullRequest.runs.at(s.workItems[0]!.id, s.at);
    expect(kept()).toEqual([entry("pending")]);
    s.gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewWith(s.at, [["unit", "SUCCESS"]])) as object), state: "MERGED", mergedAt: "2026-12-29T12:00:00Z" }) });
    await until(() => (kept() === null ? true : undefined), "the runs of a merged pull request forgotten", { read: kept });
    expect(s.stored()?.state).toBe("merged");
  });

  it.each([["every check listed passed", [["unit", "SUCCESS"]]], ["none is listed", []]] as const)("is said to have checks that run where %s, keeps the daemon and tells nothing, and is told finished once, when the run has ended (A12, A13)", async (_, listed) => {
    const s = await stood(openWork, listed, oneRun("queued"));
    await s.holdsRun("pending");
    expect(s.stored()).toMatchObject({ list: [entry("pending"), ...listed.map(([name]) => ({ name, state: "passed" }))], listCount: 1 + listed.length });
    expect(s.c.workItem(1)?.state).toMatchObject({ is: "working", why: "checks" });
    await s.leaves();
    await s.readsOn();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while a workflow run is still to end");
    expect([s.exits, s.program.said()]).toEqual([[], []]);
    s.gh.answer("runs", oneRun("completed", "success"));
    await s.exit();
    expect([s.exits, s.stored()?.list.map(({ name }) => name), s.program.said()]).toEqual([["idle"], listed.map(([name]) => name), [[FINISHED]]]);
  });

  it("is never said to have passed between a job that ended and the one GitHub lists only then, though no job is listed running (A14)", async () => {
    const s = await stood(openWork, [["unit", null]], oneRun("in_progress"));
    await s.readsOn();
    expect(s.runReads()).toBe(0);
    await s.leaves();
    s.lists([["unit", "SUCCESS"]]);
    await s.holdsRun("pending");
    s.lists([["unit", "SUCCESS"], ["build", null]]);
    await until(() => (s.stored()?.list.some(({ name, state }) => name === "build" && state === "pending") === true ? true : undefined), "the read that finds the next job");
    expect(s.stored()?.list.map(({ name }) => name)).not.toContain("check");
    s.lists([["unit", "SUCCESS"], ["build", "SUCCESS"]]);
    await until(() => (s.stored()?.list.length === 3 ? true : undefined), "the read that finds the run alone still going again");
    expect([s.exits, s.program.said()]).toEqual([[], []]);
    s.gh.answer("runs", oneRun("completed", "success"));
    await s.exit();
    expect(s.program.said()).toEqual([[FINISHED]]);
  });

  it("is read again by a daemon that starts again, which then says that its checks passed, since the run ended meanwhile, and ends (A17)", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("in_progress"));
    await s.holdsRun("pending");
    await s.d.close();
    s.gh.answer("runs", oneRun("completed", "success"));
    const again = await s.begins();
    await s.says("passed");
    expect(s.stored()?.list.map(({ name }) => name)).toEqual(["unit"]);
    await s.leaves(again);
    await s.exit();
    expect(s.exits).toEqual(["idle"]);
  });

  it("keeps a daemon no longer than the six hours where the run never ends, and nobody is told of it", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("in_progress"));
    await s.holdsRun("pending");
    await s.leaves();
    s.clock.now += STAY_LIMIT_MS - 1;
    await s.readsOn();
    expect(s.exits).toEqual([]);
    s.clock.now += 1;
    await s.exit();
    expect([s.exits, s.program.said()]).toEqual([["wait limit"], []]);
  });

  it.each(["the chain's stage", "a person's press"] as const)("is said so by %s that opened it, a workflow that could not start beside it, before any read of the watch", async (by) => {
    const s = await stood(clearedWork, [], twoRuns, { prPollMs: NO_READ, prRestPollMs: NO_READ });
    if (by === "the chain's stage") {
      expect(await s.c.startChain(1)).toBe("done");
      await s.c.chain(1, "rested");
    } else expect(await s.c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened" });
    expect(s.stored()).toMatchObject(STORED);
    expect(s.asked("view")).toBe(1);
  });

  it("is said so by the look that finds one a person opened outside Owlery, a workflow that could not start beside it, before any read of the watch", async () => {
    const s = await stood(clearedWork, [], twoRuns, { prPollMs: NO_READ, prRestPollMs: NO_READ }, ({ gh, workItems }) => {
      const { worktree } = workItems[0]!;
      git(worktree, "push", "--quiet", "origin", "HEAD");
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: git(worktree, "branch", "--show-current").trim(), isCrossRepository: false }]) });
    });
    await until(() => s.stored() ?? undefined, "the pull request the look found");
    expect(s.stored()).toMatchObject(STORED);
    expect(s.asked("view")).toBe(1);
  });
});

describe("a pull request whose head has a workflow run that ended without passing a check GitHub lists (#2128)", () => {
  const failed = (startedAt: string, since: number) => ({ name: "check", link: RUN_URL, startedAt, since, output: "none", title: null });

  it("is said to have a check that failed, linked to the run, tells it once over many reads, asks GitHub for no text of it, and tells it again once the run was run again and could not start either (A18, A20)", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("completed", "startup_failure"), { prRestPollMs: 50 });
    await s.holdsRun("failed");
    expect(s.stored()).toMatchObject({ list: [entry("failed"), { name: "unit", state: "passed" }], failedChecks: [failed(STARTED, NOW)] });
    await s.readsOn();
    s.clock.now += 1;
    await s.readsOn();
    expect(s.stored()?.failedChecks).toEqual([{ ...failed(STARTED, NOW), head: s.at }]);
    // No read stands between the two failures, so the run's new start alone tells the second.
    s.gh.answer("runs", oneRun("completed", "startup_failure", { run_started_at: AGAIN }));
    await until(() => (s.stored()?.failedChecks?.[0]?.startedAt === AGAIN ? true : undefined), "the event of the run run again");
    expect(s.stored()?.failedChecks).toEqual([{ ...failed(AGAIN, NOW + 1), head: s.at }]);
    expect(["/check-runs", "/status", "--job"].map(s.asked)).toEqual([0, 0, 0]);
  });

  it.each([
    ["a check GitHub lists runs beside it", (s: World) => s.lists([["unit", "SUCCESS"], ["lint", null]]), "pending", (s: World) => s.lists([["unit", "SUCCESS"], ["lint", "SUCCESS"]])],
    ["GitHub does not give the runs", (s: World) => s.gh.answer("runs", { err: "HTTP 502: Bad Gateway", exit: 1 }), "failed", (s: World) => s.gh.answer("runs", oneRun("completed", "startup_failure"))],
  ] as const)("keeps its event while %s, and tells it once (round 5's findings 2 and 3)", async (_, begins, said, ends) => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("in_progress"), { prRestPollMs: 50 });
    await s.holdsRun("pending");
    await s.leaves();
    s.gh.answer("runs", oneRun("completed", "startup_failure"));
    await s.holdsRun("failed");
    s.clock.now += 1;
    begins(s);
    await s.readsOn();
    await s.says(said);
    expect(s.stored()?.failedChecks).toEqual([{ ...failed(STARTED, NOW), head: s.at }]);
    ends(s);
    await s.readsOn();
    await s.holdsRun("failed");
    await until(() => (s.program.said().length > 0 ? true : undefined), "the notice of the check that failed");
    expect(s.stored()?.failedChecks).toEqual([{ ...failed(STARTED, NOW), head: s.at }]);
    expect(s.program.said()).toEqual([[{ title: "Cleared work", body: "Check failed: check" }]]);
  });

  it("has its event end where it passed when it was run again, though a check GitHub lists stands failed beside it (round 6's finding 3)", async () => {
    const s = await stood(openWork, [["unit", "SUCCESS"]], oneRun("completed", "startup_failure"), { prRestPollMs: 50 });
    await s.holdsRun("failed");
    s.lists([["unit", "FAILURE"]]);
    await until(() => (s.stored()?.failedChecks?.length === 2 ? true : undefined), "the events of both failures", { read: () => s.stored()?.failedChecks });
    s.gh.answer("runs", oneRun("completed", "success"));
    await until(() => (s.stored()?.failedChecks?.length === 1 ? true : undefined), "the end of the event of the run that passed", { read: () => s.stored()?.failedChecks });
    expect(s.stored()).toMatchObject({ checks: "failed", failedChecks: [{ name: "unit" }] });
  });

  it("tells the check that failed where no window is connected, on a list with no check, and lets the daemon end", async () => {
    const s = await stood(openWork, [], oneRun("in_progress"));
    await s.holdsRun("pending");
    await s.leaves();
    s.gh.answer("runs", oneRun("completed", "startup_failure"));
    await s.exit();
    expect([s.exits, s.program.said()]).toEqual([["idle"], [[{ title: "Cleared work", body: "Check failed: check" }]]]);
  });

  it("asks for no text of the run where a check that passed has its name and its address, as the commit status a run posts under the workflow's name has (A19)", async () => {
    const s = await stood(openWork, [["inspection", "SUCCESS"]], oneRun("completed", "cancelled", { name: "inspection", html_url: "https://github.com/owner/project/runs/inspection" }), { prRestPollMs: 50 });
    await s.says("failed");
    await s.readsOn();
    expect(s.stored()?.failedChecks).toMatchObject([{ name: "inspection", output: "none", title: null }]);
    expect(["/check-runs", "/status", "--job"].map(s.asked)).toEqual([0, 0, 0]);
  });
});

describe("a pull request whose head's workflow runs say nothing of its checks (#2128)", () => {
  it.each([
    ["waits for a person's approval", oneRun("completed", "action_required")],
    ["is not given, since the call fails", { err: "HTTP 502: Bad Gateway", exit: 1 }],
    ["is not given, since GitHub's answer is no list of runs", { out: "<html>" }],
    ["is not given within the limit of a call", { hangs: true }],
  ] as [string, GhAnswer][])("is said to have passed, as GitHub lists it, and lets the daemon end, where the run %s (A15)", async (_, runs) => {
    // The limit is the last case's fact, and no other case's.
    const s = await stood(openWork, [["unit", "SUCCESS"]], runs, runs.hangs === true ? { githubLimitMs: 3_000 } : {});
    await s.says("passed");
    expect(s.runReads()).toBeGreaterThan(0);
    expect(s.stored()).toMatchObject({ failure: null, list: [{ name: "unit", state: "passed" }] });
    await s.leaves();
    await s.exit();
    expect(s.exits).toEqual(["idle"]);
  });
});
