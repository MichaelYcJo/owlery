// layer: daemon
// How long a running daemon stays once nothing it is at work on keeps it
// (`src/daemon/daemon-clients.ts#ClientsSubject.checkIdle`, #2049 S1, S2, S5,
// S9 to S13 and S15): the daemon follows a pull request through the stand-in
// for `gh`, over real git, and a case reads whether and why it asks to exit.
// What it owes from values is `stay.test.ts`'s, a build that waits is in
// `daemon-prerequisites.test.ts`, an act of a person's or of Owlery's in
// `daemon-stay-acts.test.ts`, and the exit of a daemon that waits for
// nothing in `daemon.test.ts` and `daemon-notices-run.test.ts`.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CASE_MS } from "../scripts/state-bound.mjs";
import type { DaemonOptions } from "../src/daemon/daemon";
import { LAST_READS, STAY_LIMIT_MS } from "../src/daemon/stay";
import type { IdleCause } from "../src/daemon/stay";
import type { PullRequest } from "../src/shared/protocol-github";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, head, NOW } from "./chain-work-item";
import { answersEach, noticeStandIn } from "./notice-stand-in";
import { type Check, viewWith, withPullRequest } from "./open-pull-request-world";
import { git } from "./repositories";
import { leastSpan } from "./timer-bounds";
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

/** The idle wait of the daemons here. */
const IDLE = 50;
/** What a case lets pass for an exit that must not come: many idle waits. */
const NO_EXIT = 600;
/** A time between two reads of a pull request that no case reaches, so the only reads are the ones something asks for. */
const NO_READ = 600_000;
const FAILED = { title: "Cleared work", body: "Check failed: build" };

/**
 * A daemon on a copy of a world, whose clock the case moves, with a window
 * connected; `exits`, why it asked to exit, each time since the last client
 * left; and `leaves`, which has every client leave. The daemon goes on after
 * it asked, since the case's end closes it.
 */
async function stood(from: typeof openWork, options: Partial<DaemonOptions> = {}, checks: readonly Check[] = [["build", null]], then?: string) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-stay-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder, then);
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  const s = await standing(cleanups, ["Cleared work"], { world: from, listsWaitMs: CASE_MS, prPollMs: 50, prRestPollMs: 50, idleExitMs: IDLE, onIdle: (cause) => exits.push(cause), now: () => clock.now, noticeGatherMs: 60_000, noticeApartMs: 0, notifier: program.notifier, ...options });
  const at = head(s.workItems[0]!.worktree);
  /** The checks GitHub lists from now on. With `held`, the next read waits for the case's release and then answers what stands. */
  const lists = (list: readonly Check[], held = false): void => s.gh.answer("view", { ...(held ? { held } : {}), out: viewWith(at, list) });
  const stored = (): PullRequest | null => (JSON.parse(readFileSync(join(s.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems[0]!.pullRequest;
  /** How many reads of the pull request the stand-in for `gh` has counted. */
  const views = (): number => s.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
  /** Has the client read the lists again, which is answered once the watch has read each followed pull request. */
  const readAgain = async (c: typeof s.c, requestId = 1): Promise<void> => {
    c.send({ type: "readLists", requestId });
    await c.message("done", (m) => m.requestId === requestId);
  };
  const leaves = async (...clients: (typeof s.c)[]): Promise<void> => {
    exits.length = 0;
    for (const { socket } of clients) {
      const closed = new Promise<void>((resolve) => socket.once("close", () => resolve()));
      socket.close();
      await closed;
    }
    await until(() => (s.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  };
  /** Waits for further reads of the watch, each a timer of the daemon's as long as the idle wait or longer, so an idle wait that began before them has passed. */
  const readsOn = async (more = 4): Promise<void> => {
    const before = views();
    await until(() => (views() >= before + more ? true : undefined), "further reads of the watch", { read: views });
  };
  lists(checks);
  if (stored() !== null) await readAgain(s.c);
  return { ...s, folder, program, exits, clock, lists, stored, views, readAgain, leaves, readsOn };
}

describe("a daemon with no client and nothing it is at work on (#2049)", () => {
  it("stays while a check runs, also through a read GitHub does not answer, then tells the check that failed and ends with nothing left to do (S1, S5)", async () => {
    const s = await stood(openWork);
    await s.leaves(s.c);
    await s.readsOn();
    s.gh.answer("view", { err: "error connecting to api.github.com", exit: 1 });
    await until(() => (s.stored()?.failure === null ? undefined : true), "the read that GitHub did not answer");
    await s.readsOn();
    expect(s.exits).toEqual([]);
    s.lists([["build", "FAILURE"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
    expect(s.program.said()).toEqual([[FAILED]]);
  });

  it("stays while a check still runs beside one that failed, reads it as soon as one that runs alone, and tells the second that fails (S1)", async () => {
    const s = await stood(openWork, { prRestPollMs: NO_READ }, [["lint", "FAILURE"], ["build", null]]);
    expect(s.stored()?.checks).toBe("failed");
    await s.leaves(s.c);
    await s.readsOn();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while a check runs");
    expect(s.exits).toEqual([]);
    s.lists([["lint", "FAILURE"], ["build", "FAILURE"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([s.exits, s.program.said()]).toEqual([["idle"], [[FAILED]]]);
  });

  it("reads the checks once more soon after the last of them ended, and stays for one GitHub lists only then, as a job that needs another (S1)", async () => {
    const s = await stood(openWork, { prPollMs: 1_000, prRestPollMs: NO_READ });
    await s.leaves(s.c);
    s.lists([["unit", "SUCCESS"]]);
    await until(() => (s.stored()?.checks === "passed" ? true : undefined), "the read that finds the only check ended");
    s.lists([["unit", "SUCCESS"], ["build", null]]);
    await until(() => (s.stored()?.checks === "pending" ? true : undefined), "the one more read, which finds the next check");
    expect(s.exits).toEqual([]);
    s.lists([["unit", "SUCCESS"], ["build", "FAILURE"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
    // The read between the two checks tells the chain finished, as it does with a window open.
    expect(s.program.said().flat()).toContainEqual(FAILED);
  });

  it("waits an idle wait after the last check ended before it ends", async () => {
    const idleExitMs = 1_500;
    const s = await stood(openWork, { idleExitMs });
    await s.leaves(s.c);
    await s.readsOn();
    const changed = Date.now();
    s.lists([["build", "SUCCESS"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(Date.now() - changed).toBeGreaterThanOrEqual(leastSpan(idleExitMs));
  });

  it.each(["the chain's stage", "a person's press"] as const)("stays after %s sent a head to the pull request, until two reads of it find no check (S2)", async (by) => {
    const s = await stood(clearedWork, { prPollMs: NO_READ, prRestPollMs: NO_READ }, []);
    if (by === "the chain's stage") {
      expect(await s.c.startChain(1)).toBe("done");
      await s.c.chain(1, "rested");
      await until(() => (s.d["chains"].size === 0 ? true : undefined), "the end of the chain's run");
    } else expect(await s.c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened" });
    expect(s.stored()).toMatchObject({ state: "open", checks: "none" });
    await s.leaves(s.c);
    // A wait that measures time on purpose: an exit asked for before a read answered would have come within it.
    await pause(NO_EXIT, "no exit before a read of the head just sent");
    expect(s.exits).toEqual([]);
    const later = await client(s, cleanups);
    await later.message("ready");
    await s.readAgain(later);
    await s.readAgain(later, 2);
    await s.leaves(later);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
  });

  it.each(["the push of the Changes tab", "git outside Owlery"] as const)("finds a head the person pushed by %s after the last read, stays while its check runs and tells the check that failed (S2)", async (by) => {
    const s = await stood(openWork, { prRestPollMs: NO_READ }, [["build", "SUCCESS"]]);
    await until(() => (s.d["parts"].pullRequest.waits.waits().length === 0 ? true : undefined), "the end of the wait for the check that passed");
    const { id, worktree } = s.workItems[0]!;
    git(worktree, "commit", "--quiet", "--allow-empty", "-m", "fix: by hand");
    if (by === "git outside Owlery") git(worktree, "push", "--quiet", "origin", "HEAD");
    else expect(await s.c.asked({ type: "pushWorkItem", requestId: 90, workItemId: id })).toMatchObject({ type: "pushed" });
    const lists = (conclusion: Check[1]): void => s.gh.answer("view", { out: viewWith(head(worktree), [["build", conclusion]]) });
    lists(null);
    await s.leaves(s.c);
    await until(() => (s.stored()?.checks === "pending" ? true : undefined), "the read before the end, which finds the check of the push");
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while a check of the push runs");
    expect(s.exits).toEqual([]);
    lists("FAILURE");
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
    expect(s.program.said().flat()).toContainEqual(FAILED);
  });

  it.each(["finds nothing new", "GitHub does not answer"] as const)("ends right after the read before the end, made once, where it %s (S2)", async (gives) => {
    const s = await stood(openWork, { prRestPollMs: NO_READ }, [["build", "SUCCESS"]]);
    await until(() => (s.d["parts"].pullRequest.waits.waits().length === 0 ? true : undefined), "the end of the wait for the check that passed");
    if (gives === "GitHub does not answer") s.gh.answer("view", { err: "error connecting to api.github.com", exit: 1 });
    const before = s.views();
    let waits = 0;
    const arranges = s.d["parts"].clientsSubject["arrangeExit"].bind(s.d["parts"].clientsSubject);
    s.d["parts"].clientsSubject["arrangeExit"] = () => (waits++, arranges());
    await s.leaves(s.c);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect({ exits: s.exits, reads: s.views() - before, waits }).toEqual({ exits: ["idle"], reads: 1, waits: 1 });
  });

  it("ends where GitHub lists no check of a head the person pushed, though each end is put off for one read (S2)", async () => {
    const s = await stood(openWork, { prRestPollMs: NO_READ }, [["build", "SUCCESS"]]);
    await until(() => (s.d["parts"].pullRequest.waits.waits().length === 0 ? true : undefined), "the end of the wait for the check that passed");
    const { worktree } = s.workItems[0]!;
    git(worktree, "commit", "--quiet", "--allow-empty", "-m", "fix: by hand");
    git(worktree, "push", "--quiet", "origin", "HEAD");
    s.gh.answer("view", { out: viewWith(head(worktree), []) });
    await s.leaves(s.c);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([s.exits, s.stored()?.head]).toEqual([["idle"], head(worktree)]);
  });

  it("stays while a check that began as the program showed the last notice runs", async () => {
    const s = await stood(openWork, {}, [["build", null]], `while [ ! -e "$(dirname "$0")/shown" ] && [ -e "$0" ]; do sleep 0.02; done; ${answersEach("shown")}`);
    await s.leaves(s.c);
    s.lists([["build", "FAILURE"]]);
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run as the daemon would end");
    s.lists([["build", null]]);
    await until(() => (s.stored()?.checks === "pending" ? true : undefined), "the read of the check that runs again");
    writeFileSync(join(s.folder, "shown"), "");
    await s.readsOn();
    expect(s.exits).toEqual([]);
    s.lists([["build", "SUCCESS"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
  });

  it("lets a read of the watch that is under way end before it ends, where no check runs (S9)", async () => {
    const s = await stood(openWork, {}, [["build", "SUCCESS"]]);
    const call = s.gh.calls().length + 1;
    s.lists([["build", "SUCCESS"]], true);
    await until(() => (s.gh.waits(call) ? true : undefined), "a read of the watch, held");
    await s.leaves(s.c);
    // A wait that measures time on purpose: an exit that waits for no read would have come within it.
    await pause(NO_EXIT, "no exit while a read is under way");
    expect(s.exits).toEqual([]);
    s.gh.release("view");
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
  });

  it("lets the read of a failed check's output, which its last look began, end before it ends (S9)", async () => {
    const s = await stood(openWork, { prRestPollMs: NO_READ }, [["build", "SUCCESS"]]);
    await until(() => (s.d["parts"].pullRequest.waits.waits().length === 0 ? true : undefined), "the end of the wait for the check that passed");
    s.gh.answer("checks", { held: true });
    s.lists([["build", "FAILURE"]]);
    await s.leaves(s.c);
    await until(() => (s.gh.calls().some(([, call]) => call?.includes("/check-runs") === true) ? true : undefined), "the read of the output, held");
    // A wait that measures time on purpose: an exit that waits for no such read would have come within it.
    await pause(NO_EXIT, "no exit while the output is read");
    expect(s.exits).toEqual([]);
    s.gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: "https://github.com/owner/project/runs/build", html_url: null, app: null, output: { title: "Tests failed", summary: null, text: null, annotations_count: 0 } }] }) });
    s.gh.release("checks");
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([s.exits, s.stored()?.failedChecks?.map(({ output }) => output), s.program.said()]).toEqual([["idle"], ["kept"], [[FAILED]]]);
  });

  it("ends at the limit where a check still runs, says so, and counts the limit from when a client last left (S10, S11)", async () => {
    const s = await stood(openWork);
    await s.leaves(s.c);
    s.clock.now += STAY_LIMIT_MS - 1;
    await s.readsOn();
    expect(s.exits).toEqual([]);
    const later = await client(s, cleanups);
    await later.message("ready");
    await s.leaves(later);
    s.clock.now += STAY_LIMIT_MS - 1;
    await s.readsOn();
    expect(s.exits).toEqual([]);
    s.clock.now += 1;
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["wait limit"]);
  });

  it("reads the pull request once more where the clock passed the limit between two reads, as while the Mac slept, and tells the check that failed meanwhile in place of ending at the limit (S12, S13)", async () => {
    const s = await stood(openWork, { prPollMs: NO_READ, prRestPollMs: NO_READ });
    await s.leaves(s.c);
    s.lists([["build", "FAILURE"]]);
    const before = s.views();
    s.clock.now += 2 * STAY_LIMIT_MS;
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["idle"]);
    // The read that found the check ended, the one more it owes, and the one before the end.
    expect(s.views()).toBe(before + 3);
    expect(s.program.said()).toEqual([[FAILED]]);
  });

  it("reads again where GitHub does not answer the last read, as a Mac that wakes before its network is back, and tells the check that failed once GitHub answers (S12)", async () => {
    const s = await stood(openWork, { prPollMs: NO_READ, prRestPollMs: NO_READ });
    await s.leaves(s.c);
    s.gh.answer("view", { err: "error connecting to api.github.com", exit: 1 });
    const before = s.views();
    s.clock.now += 2 * STAY_LIMIT_MS;
    await until(() => (s.views() >= before + 2 ? true : undefined), "two reads GitHub did not answer");
    expect(s.exits).toEqual([]);
    s.lists([["build", "FAILURE"]]);
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([s.exits, s.program.said()]).toEqual([["idle"], [[FAILED]]]);
  });

  it("ends at the limit once GitHub answered none of the last reads, and begins to count them again where the Mac slept between two (S10, S12)", async () => {
    const s = await stood(openWork, { prPollMs: NO_READ, prRestPollMs: NO_READ, idleExitMs: 500 });
    await s.leaves(s.c);
    s.gh.answer("view", { err: "error connecting to api.github.com", exit: 1 });
    const before = s.views();
    s.clock.now += STAY_LIMIT_MS;
    await until(() => (s.d["parts"].clientsSubject["lastRead"].made === 2 ? true : undefined), "the end of the second read GitHub did not answer");
    // The clock moves within the idle wait before the third.
    s.clock.now += 3_600_000;
    await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(s.exits).toEqual(["wait limit"]);
    expect(s.views() - before).toBe(2 + LAST_READS);
  });

  it("leaves the last read to a client that says hello meanwhile, and asks for no exit once it is closed (S11, S15)", async () => {
    const s = await stood(openWork, { prPollMs: NO_READ, prRestPollMs: NO_READ });
    const passes = async (clients: (typeof s.c)[]): Promise<void> => {
      await s.leaves(...clients);
      s.lists([["build", null]], true);
      const call = s.gh.calls().length + 1;
      s.clock.now += STAY_LIMIT_MS;
      await until(() => (s.gh.waits(call) ? true : undefined), "the last read, held");
    };
    await passes([s.c]);
    const later = await client(s, cleanups);
    await later.message("ready");
    s.gh.release("view");
    await s.readAgain(later);
    expect(s.exits).toEqual([]);
    await passes([later]);
    await s.d.close();
    // A wait that measures time on purpose: an exit asked for after the close would have come within it.
    await pause(NO_EXIT, "no exit of a daemon that was closed");
    expect(s.exits).toEqual([]);
  });
});
