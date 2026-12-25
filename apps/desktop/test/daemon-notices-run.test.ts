// layer: daemon
// What happens while no window is connected, as a running daemon tells it
// (`src/daemon/daemon-notices.ts`, #1266 N1 to N7, N9, N10 and H6): the
// daemon follows a pull request through the stand-in for `gh`, reads real
// git, and hands what it gathered to a stand-in for the program that shows
// it. A client of the case is a window, as each that says nothing of it is,
// but for the ones that say they are none. The rules on a clock of their own
// are `daemon-notices.test.ts`'s, and a pane's state `daemon-notices-pane.test.ts`'s.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { CASE_MS } from "../scripts/state-bound.mjs";
import { ROUTING_TRAILER, commentsPassSubject, commentsSubject } from "../src/daemon/chain/record-names";
import { batchRecordText } from "../src/daemon/comment-batch";
import type { DaemonOptions } from "../src/daemon/daemon";
import { readyOf } from "../src/daemon/discovery";
import { gateText } from "../src/daemon/inspection-records";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import { withCloses } from "./batch-closes";
import { inspectionWith, roles, roundRecord } from "./chain-roles";
import { alive } from "./built-app";
import { client, PULL_REQUEST_URL, stageWorld, standing, type StandingWorld, TOKEN } from "./chain-run";
import { type Cleanups, commitAll, DIRECTORY, head, NAME, TODAY, write } from "./chain-work-item";
import { answersEach, noticeStandIn } from "./notice-stand-in";
import { writeStore } from "./repositories";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Has the store of a world hold an open pull request, whose checks run, for each of its first `count` work items. */
function withPullRequest(built: StandingWorld, count = 1): StandingWorld {
  writeStore(built.runDir, built.made.repo, built.workItems);
  const file = join(built.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { worktree: string; pullRequest: PullRequest | null }[] }[] };
  for (const item of stored.repositories[0]!.workItems.slice(0, count)) {
    const at = head(item.worktree);
    item.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "pending", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
  }
  writeFileSync(file, JSON.stringify(stored));
  return built;
}

/** The work item `Cleared work` as built, with its open pull request. */
const openWork = world(async () => withPullRequest(await stageWorld("built")));
const TWO = ["First work", "Second work"];
/** Two work items as built, each with an open pull request. */
const twoWorks = world(async () => withPullRequest(await stageWorld("built", TWO), 2));
/** The work item `Cleared work` with no pull request. */
const builtWork = world(() => stageWorld("built"));
/** The work item cleared, handed back for its failed check `records`, fixed, and cleared again, with its open pull request: the state in which its line comes from the checks while they run, and from the cleared inspection otherwise. */
const backWork = world(async () => {
  const built = await stageWorld("cleared");
  const { worktree, baseCommit } = built.workItems[0]!;
  const commit = (subject: string): string => commitAll(worktree, `${subject}\n\n${ROUTING_TRAILER}: ${NAME}`);
  const batch = `${DIRECTORY}/trail/comments/batch-1.md`;
  const read = (path: string): string => readFileSync(join(worktree, path), "utf8");
  const cleared = head(worktree);
  write(worktree, batch, batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: cleared, comments: [{ check: { name: "records", head: cleared, link: null } }] }));
  commit(commentsSubject(1));
  write(worktree, "feature.txt", "A greeting the records check reads\n");
  const fix = commit("fix: greet as the records check reads it");
  write(worktree, batch, withCloses(read(batch), [`verdict: fixed ${fix}`]));
  const passed = commit(commentsPassSubject(1));
  write(worktree, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${NAME}`, `${passed} against main`));
  const reviewed = commit("chore: record review round 2");
  write(worktree, `${DIRECTORY}/trail/gate.md`, gateText(read(`${DIRECTORY}/trail/gate.md`), NAME, { head: reviewed, base: baseCommit! }));
  commit("chore: record the broad gate's run");
  write(worktree, `${DIRECTORY}/inspection.md`, inspectionWith(read(`${DIRECTORY}/inspection.md`), NAME, 2, `${reviewed} against main`));
  commit("chore: record the inspector's verdict");
  return withPullRequest(built);
});

type Check = readonly [name: string, conclusion: "SUCCESS" | "FAILURE" | null];
type Window = Awaited<ReturnType<typeof client>>;
/** The gathering of the daemons here, short enough that a case waits for what it hands on. */
const GATHER = 100;
/** What a case waits for a hand that must not come: several gatherings. */
const NO_HAND = 600;
/** What the stand-in does where it shows nothing until the file `shown` stands beside it. */
const HELD = `while [ ! -e "$(dirname "$0")/shown" ] && [ -e "$0" ]; do sleep 0.02; done; ${answersEach("shown")}`;
const FAILED = (name: string) => ({ title: "Cleared work", body: `Check failed: ${name}` });

/** A daemon on a copy of a world, whose pull request's checks run, with the stand-in for the program that shows notices, and a window that was sent what the daemon first read. */
async function stood(from: typeof openWork, options: Partial<DaemonOptions> = {}, then?: string, titles = ["Cleared work"]) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-notices-run-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder, then);
  // The stand-in for `gh` lists no check until the case sets one, so the daemon's first turn finds none that failed.
  // A `readLists` is answered once the turn it asked for has ended, and never at its bound, which is past the case's own wait for the answer.
  const s = await standing(cleanups, titles, { world: from, listsWaitMs: CASE_MS, prPollMs: 50, prRestPollMs: 50, noticeGatherMs: GATHER, noticeApartMs: 0, notifier: program.notifier, ...options });
  const at = head(s.workItems[0]!.worktree);
  /** The checks GitHub lists from now on, whichever pull request is asked for. */
  const checks = (...list: Check[]): void => answer(list);
  /** The same, with the next read of a pull request held until the case's release (`GhAnswer.held`). */
  const answer = (list: readonly Check[], held = false): void =>
    s.gh.answer("view", {
      ...(held ? { held } : {}),
      out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: list.map(([name, conclusion]) => ({ __typename: "CheckRun", name, status: conclusion === null ? "IN_PROGRESS" : "COMPLETED", conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "check" })) }),
    });
  /** The state of each work item's checks, as the store holds it after the watch's last read. */
  const stored = (): (PullRequest["checks"] | undefined)[] => (JSON.parse(readFileSync(join(s.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems.map(({ pullRequest }) => pullRequest?.checks);
  const read = (state: PullRequest["checks"]) => until(() => (stored().every((each) => each === state) ? true : undefined), `the daemon's read of the checks as ${state}`);
  /** Has a check fail on the pull requests of `TWO` with GitHub's answer for one of them held, and gives the title of the one the daemon stored so and that of the other. The hello of a client that is no window has the daemon read both in one turn, and it sends no list of either before the release. No turn of the daemon at `url` may be about to call `gh` as the case asks this: a turn with one call before the answer and one after it would read no failure, and hold. */
  const oneFailed = async (url = s.url): Promise<[failed: string, other: string]> => {
    answer([["build", "FAILURE"]], true);
    await noWindow(url);
    const at = await until(() => (stored().includes("failed") ? { failed: stored().indexOf("failed") } : undefined), "the read of the pull request that is not held");
    return [TWO[at.failed]!, TWO[1 - at.failed]!];
  };
  /** How many reads of a pull request the stand-in for `gh` has counted. */
  const views = (): number => s.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
  return { ...s, folder, program, checks, read, views, oneFailed };
}

/** Has the window read the lists again, so the daemon's first whole read has ended. */
async function readAgain(c: Window, requestId = 1): Promise<void> {
  c.send({ type: "readLists", requestId });
  await c.message("done", (m) => m.requestId === requestId);
}

/** Closes the window, and is over once its connection ended at both sides. */
async function leaves(c: Window): Promise<void> {
  const closed = new Promise<void>((resolve) => c.socket.once("close", () => resolve()));
  c.socket.close();
  await closed;
}

/** A client that says it is no window, as the app's question whether the daemon answers does, and stays connected. */
async function noWindow(url: string): Promise<Extract<ServerMessage, { type: "ready" }>> {
  const socket = new WebSocket(url);
  cleanups.push(() => socket.close());
  return new Promise((resolve, reject) => {
    socket.once("error", reject);
    socket.once("open", () => socket.send(JSON.stringify({ type: "hello", token: TOKEN, window: false })));
    socket.once("message", (raw) => resolve(JSON.parse(String(raw)) as Extract<ServerMessage, { type: "ready" }>));
  });
}

/** Has the window leave and then the check `build` fail, while a client that is no window keeps the daemon until its turn has read the failure. That client then leaves, so the daemon's wait to exit begins with the notice gathered, however long the read took. */
async function failsKept(s: Awaited<ReturnType<typeof stood>>): Promise<void> {
  const keeper = await client(s.url, cleanups, false);
  await keeper.message("ready");
  await leaves(s.c);
  s.checks(["build", "FAILURE"]);
  await s.read("failed");
  await readAgain(keeper);
  await leaves(keeper);
}

describe("what happens while no window is connected (#1266)", () => {
  it("is handed to the program once, a check that failed here, beside a client that says it is no window, and a window that connects later is handed none of it, at its `ready` and at each later list", async () => {
    const s = await stood(openWork);
    s.checks(["build", null]);
    await s.read("pending");
    await readAgain(s.c);
    await leaves(s.c);
    expect((await noWindow(s.url)).notices).toBeUndefined();
    s.checks(["build", "FAILURE"]);
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(s.program.said()).toEqual([[FAILED("build")]]);
    const later = await client(s.url, cleanups);
    const ready = await later.message("ready");
    expect(ready.workItems[0]?.pullRequest?.failedChecks?.map(({ name }) => name)).toEqual(["build"]);
    expect(ready.notices).toBeUndefined();
    await readAgain(later);
    await leaves(later);
    // A wait that measures time on purpose: a second hand of the same check would have come within it.
    await pause(NO_HAND, "no second hand");
    expect(s.program.runs()).toHaveLength(1);
  });

  it("is not told again where a window was sent it and then left, and what comes after the window left is", async () => {
    const s = await stood(openWork);
    s.checks(["build", null]);
    await s.read("pending");
    await readAgain(s.c);
    s.checks(["build", "FAILURE"]);
    await s.c.until(() => (s.c.workItem(1)?.pullRequest?.checks === "failed" ? true : undefined));
    await leaves(s.c);
    // A wait that measures time on purpose: a hand of what the window was sent would have come within it.
    await pause(NO_HAND, "no hand of the check the window was sent");
    expect(s.program.runs()).toEqual([]);
    s.checks(["build", "FAILURE"], ["lint", "FAILURE"]);
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(s.program.said()).toEqual([[FAILED("lint")]]);
  });

  it("goes with the `ready` of a window that connects while it gathers, and to nobody else, and a client that says it is no window takes nothing of it", async () => {
    const s = await stood(openWork, { noticeGatherMs: 60_000 });
    s.checks(["build", null]);
    await s.read("pending");
    await readAgain(s.c);
    await leaves(s.c);
    s.checks(["build", "FAILURE"]);
    await s.read("failed");
    // The app's own question whether the daemon answers, and a client that says the same and stays.
    const { hostname: _host, port } = new URL(s.url);
    expect(await readyOf({ port: Number(port), token: TOKEN, pid: 0 }, CASE_MS)).not.toHaveProperty("notices");
    expect((await noWindow(s.url)).notices).toBeUndefined();
    const window = await client(s.url, cleanups);
    expect((await window.message("ready")).notices).toEqual([{ ...FAILED("build"), opens: "work-item/1" }]);
    // A second window, and one that connects once both left, are handed nothing.
    const second = await client(s.url, cleanups);
    expect((await second.message("ready")).notices).toBeUndefined();
    await leaves(window);
    await leaves(second);
    const third = await client(s.url, cleanups);
    expect((await third.message("ready")).notices).toBeUndefined();
    expect(s.program.runs()).toEqual([]);
  });

  // The daemon sends the lists once every pull request of a turn is read, and a window that asks for them meanwhile is sent what is stored by then.
  // No pull request is read but at a client's ask, so both are read in one turn.
  const ASKED = { prPollMs: 600_000, prRestPollMs: 600_000 };
  describe("a check whose failure a window is sent before the daemon sends every window the lists", () => {
    it("goes with the `ready` that carries it, and is not told again once that window left", async () => {
      const s = await stood(twoWorks, ASKED, undefined, TWO);
      s.checks(["build", null]);
      await readAgain(s.c);
      await s.read("pending");
      await leaves(s.c);
      const [failed, other] = await s.oneFailed();
      const window = await client(s.url, cleanups);
      expect((await window.message("ready")).notices?.map(({ title, body }) => ({ title, body }))).toEqual([{ ...FAILED("build"), title: failed }]);
      await leaves(window);
      s.gh.release("view");
      await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
      expect(s.program.said()).toEqual([[{ ...FAILED("build"), title: other }]]);
    });

    it("is not told again where the window read the lists again and then left", async () => {
      const s = await stood(twoWorks, ASKED, undefined, TWO);
      s.checks(["build", null]);
      await leaves(s.c);
      await s.d.close();
      const before = s.views();
      /** Waits until the turn of this number has asked for both pull requests, so what the case sets then is for the turns after it. */
      const turn = (number: number) => until(() => (s.views() >= before + 2 * number ? true : undefined), `both calls of the daemon's turn ${String(number)}`);
      // A daemon that answers a `readLists` while a read is held, so its answer says nothing of a turn's end. Each ask below comes once the turn before it has begun, so it brings one turn more, and none follows the third.
      const { url } = await s.start({ listsWaitMs: 100 });
      await turn(1);
      const window = await client(url, cleanups);
      await turn(2);
      await readAgain(window);
      await turn(3);
      const [failed, other] = await s.oneFailed(url);
      await readAgain(window, 2);
      expect(window.workItem(TWO.indexOf(failed) + 1)?.pullRequest?.checks).toBe("failed");
      await leaves(window);
      s.gh.release("view");
      await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
      expect(s.program.said()).toEqual([[{ ...FAILED("build"), title: other }]]);
    });
  });

  it("is told of none that a daemon finds at its start, however much changed while none ran", async () => {
    const s = await stood(openWork);
    await leaves(s.c);
    await s.d.close();
    const already = s.program.runs().length;
    // While no daemon ran, two checks failed.
    s.checks(["build", "FAILURE"], ["lint", "FAILURE"]);
    const { url } = await s.start();
    // The app's question is the first hello a daemon it started gets, and has it read git.
    expect((await noWindow(url)).notices).toBeUndefined();
    await s.read("failed");
    // A wait that measures time on purpose: a hand of what the start found would have come within it.
    await pause(NO_HAND, "no hand of what the start found");
    const window = await client(url, cleanups);
    expect((await window.message("ready")).notices).toBeUndefined();
    expect(s.program.runs()).toHaveLength(already);
    // From then on it tells what happens.
    await readAgain(window);
    await leaves(window);
    s.checks(["build", "FAILURE"], ["lint", "FAILURE"], ["types", "FAILURE"]);
    await until(() => (s.program.runs().length > already ? true : undefined), "the program's run");
    expect(s.program.said().at(-1)).toEqual([FAILED("types")]);
  });

  it("is told of none for a work item whose notifications are muted", async () => {
    const s = await stood(openWork);
    s.checks(["build", null]);
    await s.read("pending");
    s.c.send({ type: "setWorkItem", requestId: 2, id: 1, muted: true });
    await s.c.message("done", (m) => m.requestId === 2);
    await readAgain(s.c);
    await leaves(s.c);
    s.checks(["build", "FAILURE"]);
    await s.read("failed");
    // A wait that measures time on purpose: a hand of the muted work item's check would have come within it.
    await pause(NO_HAND, "no hand of a muted work item");
    const window = await client(s.url, cleanups);
    expect((await window.message("ready")).notices).toBeUndefined();
    expect(s.program.runs()).toEqual([]);
  });

  it("is handed on where a chain stops", async () => {
    const s = await stood(builtWork, { roleAdapter: roles({ inspector: () => "" }) });
    await readAgain(s.c);
    expect(await s.c.startChain(1)).toBe("done");
    await leaves(s.c);
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    const later = await client(s.url, cleanups);
    expect((await later.message("ready")).workItems[0]?.chain?.state).toBe("stopped");
    expect(s.program.said()).toEqual([[{ title: "Cleared work", body: "Needs you" }]]);
  });

  describe("the end of a way back, which the line reads as ended again after the checks ran once more", () => {
    const AGAIN = { title: "Cleared work", body: "Inspection cleared again after check records came back" };
    /** A daemon whose way back is not over: its checks run on the new head. */
    async function onItsWay() {
      const s = await stood(backWork);
      s.checks(["records", null]);
      await s.read("pending");
      await readAgain(s.c);
      const cleared = s.c.workItem(1)?.cameBack?.cleared;
      expect(cleared).toEqual(expect.any(String));
      return { ...s, cleared };
    }

    it("is told by the daemon once, and named as told to the window that connects", async () => {
      const s = await onItsWay();
      await leaves(s.c);
      s.checks(["records", "SUCCESS"]);
      await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
      expect(s.program.said()).toEqual([[AGAIN]]);
      s.checks(["records", null]);
      await s.read("pending");
      const window = await client(s.url, cleanups);
      expect((await window.message("ready")).wayBacksTold).toEqual([{ workItemId: 1, commit: s.cleared }]);
      await leaves(window);
      s.checks(["records", "SUCCESS"]);
      await s.read("passed");
      // A wait that measures time on purpose: a second hand of the end would have come within it.
      await pause(NO_HAND, "no second hand of the end");
      expect(s.program.runs()).toHaveLength(1);
    });

    it("is told by the daemon not at all where a window saw it", async () => {
      const s = await onItsWay();
      s.checks(["records", "SUCCESS"]);
      await s.c.until(() => (s.c.workItem(1)?.state?.why === "cleared" ? true : undefined));
      await leaves(s.c);
      s.checks(["records", null]);
      await s.read("pending");
      s.checks(["records", "SUCCESS"]);
      await s.read("passed");
      // A wait that measures time on purpose: a hand of the end would have come within it.
      await pause(NO_HAND, "no hand of the end the window saw");
      expect(s.program.runs()).toEqual([]);
    });
  });

  it("is handed on before the daemon asks to exit with nothing left to do, which waits for the program's answer, and waits anew where a window connected and left meanwhile", async () => {
    const idleExitMs = 1_500;
    /** When the daemon asked to exit, each time. */
    const idles: number[] = [];
    const s = await stood(openWork, { noticeGatherMs: 60_000, idleExitMs, onIdle: () => idles.push(Date.now()) }, HELD);
    s.checks(["build", null]);
    await s.read("pending");
    await readAgain(s.c);
    idles.length = 0;
    await failsKept(s);
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run as the daemon would end");
    expect(s.program.said()).toEqual([[FAILED("build")]]);
    expect(idles).toEqual([]);
    const window = await client(s.url, cleanups);
    await window.message("ready");
    // The window that left has the daemon wait anew, whatever the program answers: an exit the answer alone asked for would come before that wait is over.
    const left = Date.now();
    await leaves(window);
    writeFileSync(join(s.folder, "shown"), "");
    const asked = await until(() => idles[0], "the daemon's own request to exit");
    expect(asked - left).toBeGreaterThanOrEqual(leastSpan(idleExitMs));
    expect(s.program.runs()).toHaveLength(1);
  });

  it("keeps no exit of a daemon whose chain began while the program showed it, and none of one that was closed, whose program ends with it", async () => {
    for (const meanwhile of ["a chain", "a close"]) {
      let idle = 0;
      const s = await stood(openWork, { noticeGatherMs: 60_000, noticeAnswerMs: 600_000, idleExitMs: 1_500, onIdle: () => idle++, roleAdapter: roles({}, { delayMs: 60_000 }) }, `printf '%s' "$$" > "$(dirname "$0")/pid"; ${HELD}`);
      s.checks(["build", null]);
      await s.read("pending");
      await readAgain(s.c);
      idle = 0;
      await failsKept(s);
      const noted = join(s.folder, "pid");
      const program = Number(await until(() => (existsSync(noted) && readFileSync(noted, "utf8")) || undefined, "the process id of the program the daemon runs as it would end"));
      if (meanwhile === "a chain") {
        // Asked of the daemon itself, since no client is connected.
        await s.d.startChain(1, false);
        writeFileSync(join(s.folder, "shown"), "");
      } else await s.d.close();
      await until(() => (alive(program) ? undefined : true), "the program's end");
      // A wait that measures time on purpose: an exit asked for would have come within it.
      await pause(NO_HAND, "no exit");
      expect(idle, meanwhile).toBe(0);
    }
  });

  it("is dropped where a person or the system ends the daemon", async () => {
    const s = await stood(openWork, { noticeGatherMs: 60_000 });
    s.checks(["build", null]);
    await s.read("pending");
    await readAgain(s.c);
    await leaves(s.c);
    s.checks(["build", "FAILURE"]);
    await s.read("failed");
    await s.d.close();
    expect(s.program.runs()).toEqual([]);
  });
});
