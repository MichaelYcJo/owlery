// layer: process
// The reads of the pull request of an archived work item that a resting chain
// waits for (`src/daemon/archived-pull-request.ts`, #1884): which stored pull
// requests are due and when, what a read stores of a merge, a close and a pull
// request still open, what a read that fails leaves, the acts of the person
// and the daemon a read under way gives way to, and the store of a pull
// request the look found. Each case calls the reads on a store of its own,
// with a stand-in for `gh`, so nothing reaches GitHub. The build that starts
// once such a read found the merge stands in `daemon-prerequisites.test.ts`,
// and the choice of the work items looked for in `pull-request-find.test.ts`.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArchivedPullRequest } from "../src/daemon/archived-pull-request";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import type { Held } from "../src/daemon/repositories";
import { RunsKept } from "../src/daemon/run-checks";
import type { CommentEvent, FailedCheck, PullRequest } from "../src/shared/protocol-github";
import { HANG_MS, PULL_REQUEST_URL, ghStandIn, ranTwice } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const AT = "a".repeat(40);
const LATER = "b".repeat(40);
const MERGE = "c".repeat(40);
const REST_MS = 60_000;
const OTHER_URL = "https://github.com/owner/project/pull/2";

/** Pull request #1 as a work item stores it, in the state given, pushed by the daemon at `AT`. */
const storedAs = (state: PullRequest["state"], more: Partial<PullRequest> = {}): PullRequest => ({ number: 1, url: PULL_REQUEST_URL, state, head: AT, pushed: AT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, ...more });

/** The entry of a check that ended in GitHub's rollup, at the address its name gives, which started at the minute given. */
const ran = (name: string, conclusion: "SUCCESS" | "FAILURE", minute = 0) => ({ __typename: "CheckRun", name, workflowName: "check", status: "COMPLETED", conclusion, startedAt: `2026-12-24T09:0${String(minute)}:00Z`, completedAt: "2026-12-24T09:30:00Z", detailsUrl: `https://github.com/owner/project/runs/${name}` });

/** The event of a check that failed at `AT`, whose text the daemon keeps. */
const failedAt = (name: string): FailedCheck => ({ name, head: AT, link: `https://github.com/owner/project/runs/${name}`, startedAt: "2026-12-24T09:00:00Z", since: 1, output: "kept", taken: null }) as FailedCheck;

/** What `gh pr view` prints for a pull request in the state given. */
const viewed = (state: "OPEN" | "CLOSED" | "MERGED", more: Record<string, unknown> = {}): { out: string } => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state, isDraft: false, headRefOid: AT, baseRefName: "main", mergedAt: null, mergeCommit: state === "MERGED" ? { oid: MERGE } : null, statusCheckRollup: [], ...more }) });

/** The reads over one work item, archived and waited for, that stores the pull request given, with what the case changes while a read is under way, and the texts each store settled. */
function reading(pullRequest: PullRequest | null) {
  const base = mkdtempSync(join(tmpdir(), "owlery-archived-pull-request-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const gh = ghStandIn(cleanups, base);
  // The folder holds no repository the stand-in could read a head from.
  gh.answer("view", viewed("OPEN"));
  const item = { id: 1, worktree: base, branch: "owlery/first", baseBranch: null, baseCommit: null, archivedAt: 5 as number | null, pullRequest };
  const on = { kept: true, waited: true, closed: false, asks: 0, settled: [] as string[][] };
  const ending = new AbortController();
  const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: base, limitMs: 20_000, ended: ending.signal };
  const held = { item, repository: { id: 1, folder: base } } as unknown as Held;
  const reads = new ArchivedPullRequest({
    store: { workItem: () => (on.kept ? held : undefined), workItems: () => (on.kept ? [held] : []), setWorkItem: (_id, fields) => (Object.assign(item, fields), true) },
    waitedFor: () => new Set(on.waited ? [1] : []),
    cli: () => Promise.resolve(cli),
    runs: new RunsKept(),
    settle: (_id, standing) => void on.settled.push(standing.map(({ name }) => name)),
    asks: () => on.asks,
    restMs: () => REST_MS,
    now: () => 7,
    isClosed: () => on.closed,
  });
  return { gh, item, held, on, reads, ending };
}

describe("the reads of an archived work item's pull request that a resting chain waits for", () => {
  it("read an open one of an archived work item that is waited for, at once and then after the rest wait, and at once again where the lists are asked for, and none other (M3, M7)", async () => {
    const { gh, item, on, reads } = reading(storedAs("open"));
    expect(reads.next()).toBe(0);
    const from = Date.now();
    expect(await reads.read()).toBe(false);
    const next = reads.next() ?? 0;
    expect([next >= from + REST_MS, next <= Date.now() + REST_MS]).toEqual([true, true]);
    await reads.read();
    expect(gh.calls()).toHaveLength(1);
    on.asks += 1;
    expect(reads.next()).toBe(0);
    await reads.read();
    expect(gh.calls().map((call) => call.slice(0, 3))).toEqual([["pr", "view", PULL_REQUEST_URL], ["pr", "view", PULL_REQUEST_URL]]);
    // Each fact alone leaves the work item out, whatever is due.
    on.asks += 1;
    const leaves: [() => void, () => void][] = [
      [() => void (on.waited = false), () => void (on.waited = true)],
      [() => void (item.archivedAt = null), () => void (item.archivedAt = 5)],
      [() => void (item.pullRequest = null), () => undefined],
      [() => void (item.pullRequest = storedAs("closed")), () => undefined],
      [() => void (item.pullRequest = storedAs("merged")), () => undefined],
    ];
    for (const [leave, back] of leaves) {
      leave();
      expect([reads.next(), await reads.read()], leave.toString()).toEqual([null, false]);
      back();
    }
    expect(gh.calls()).toHaveLength(2);
  });

  it("store nothing of one still open, and of one that merged or was closed its state, its head, its checks and its merge commit, with each event of a failed check the read still lists as that run and none added, the comments' events as they stood, and how often a workflow ran again, asked once where it merged (M5, M9, H6 of #724)", async () => {
    const said = { kind: "review", id: 1, author: "lee", taken: "set aside" } as unknown as CommentEvent;
    const before = storedAs("open", { failedChecks: [failedAt("build"), failedAt("types"), failedAt("again")], comments: [said], held: "Merging it on GitHub is left to you.", attempts: [{ head: LATER, workflow: "check", count: 3 }] });
    // `build` still lists its run, `types` passed since, `again` failed in a later run, and `new` failed since.
    const rollup = [ran("build", "FAILURE"), ran("types", "SUCCESS"), ran("again", "FAILURE", 5), ran("new", "FAILURE")];
    const open = reading(before);
    open.gh.answer("view", viewed("OPEN", { statusCheckRollup: rollup }));
    expect([await open.reads.read(), open.item.pullRequest === before, open.on.settled, open.gh.runReads()]).toEqual([false, true, [], []]);
    for (const [state, as] of [["MERGED", "merged"], ["CLOSED", "closed"]] as const) {
      const { gh, item, on, reads } = reading(before);
      gh.answer("view", viewed(state, { statusCheckRollup: rollup }));
      gh.answer("runs", ranTwice);
      expect(await reads.read()).toBe(true);
      expect(item.pullRequest, state).toMatchObject({ number: 1, state: as, head: AT, pushed: AT, checks: "failed", readAt: 7, failure: null, failedChecks: [failedAt("build")], comments: [said] });
      expect([item.pullRequest?.mergeCommit, item.pullRequest?.held, on.settled]).toEqual([state === "MERGED" ? MERGE : undefined, undefined, [["build"]]]);
      expect([item.pullRequest?.attempts, gh.runReads().length]).toEqual(state === "MERGED" ? [[...before.attempts!, { head: AT, workflow: "check", count: 2 }], 1] : [before.attempts, 0]);
      expect([gh.commentReads(), gh.calls().filter(([group]) => group === "run")]).toEqual([[], []]);
    }
    // At another head no event of the head before stands.
    const moved = reading(before);
    moved.gh.answer("view", viewed("MERGED", { headRefOid: LATER, statusCheckRollup: rollup }));
    await moved.reads.read();
    expect([moved.item.pullRequest?.head, moved.item.pullRequest?.failedChecks, moved.on.settled]).toEqual([LATER, undefined, [[]]]);
  });

  it("leave the stored pull request as it was where gh fails or its answer does not read, say why in the log, and rest before the next (M7)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const [answer, why] of [[{ err: "HTTP 502: Bad Gateway.\nmore\n", exit: 1 }, "gh pr view exited with code 1: HTTP 502: Bad Gateway"], [{ out: "not json" }, "gh pr view printed no pull request Owlery reads"]] as const) {
      const before = storedAs("open");
      const { gh, item, reads } = reading(before);
      gh.answer("view", answer);
      expect([await reads.read(), item.pullRequest === before, (reads.next() ?? 0) > Date.now()], why).toEqual([false, true, true]);
      expect(error).toHaveBeenLastCalledWith(`the pull request of archived work item 1 was not read: ${why}`);
    }
  });

  it("store nothing where, while gh was asked, the work item was restored, deleted, stored another pull request or the same in another state, or was waited for no more, or the daemon closed (M10)", async () => {
    type Reading = ReturnType<typeof reading>;
    const acts: Record<string, (at: Reading) => void> = {
      restored: ({ item }) => void (item.archivedAt = null),
      deleted: ({ on }) => void (on.kept = false),
      another: ({ item }) => void (item.pullRequest = storedAs("open", { number: 2, url: OTHER_URL })),
      closed: ({ item }) => void (item.pullRequest = storedAs("closed")),
      unwaited: ({ on }) => void (on.waited = false),
      ended: ({ on }) => void (on.closed = true),
    };
    for (const [name, act] of Object.entries(acts)) {
      const at = reading(storedAs("open"));
      at.gh.answer("view", { ...viewed("MERGED"), held: true });
      const read = at.reads.read();
      await until(() => (at.gh.calls().length === 1 ? true : undefined), `the read under way: ${name}`);
      act(at);
      const left = at.item.pullRequest;
      at.gh.release("view");
      expect([await read, at.item.pullRequest === left, at.on.settled], name).toEqual([false, true, []]);
    }
  });

  it("end with the daemon's close, which ends the call of gh, and log nothing of it (M10)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { gh, item, on, reads, ending } = reading(storedAs("open"));
    gh.answer("view", { ...viewed("MERGED"), hangs: true });
    const from = Date.now();
    const read = reads.read();
    await until(() => (gh.calls().length === 1 ? true : undefined), "the read under way");
    on.closed = true;
    ending.abort();
    expect([await read, item.pullRequest?.state, error.mock.calls]).toEqual([false, "open", []]);
    expect(Date.now() - from).toBeLessThan(HANG_MS / 2);
  });

  it("store the pull request the look found in place of none or of a closed one, with no commit pushed, read it next after the rest wait, and ask nothing for a work item restored or waited for no more by then (M4)", async () => {
    for (const before of [null, storedAs("closed")]) {
      const { gh, item, held, reads } = reading(before);
      gh.answer("view", viewed("OPEN", { number: 2, url: OTHER_URL, headRefOid: LATER, statusCheckRollup: [ran("build", "FAILURE")] }));
      expect(await reads.adopt(held, OTHER_URL)).toBe(true);
      expect(item.pullRequest).toMatchObject({ number: 2, url: OTHER_URL, state: "open", head: LATER, pushed: "", checks: "failed" });
      expect([item.pullRequest?.failedChecks, (reads.next() ?? 0) > Date.now()]).toEqual([undefined, true]);
    }
    // One the look found merged is stored so, and read no more (#1943).
    const merged = reading(null);
    merged.gh.answer("view", viewed("MERGED", { number: 2, url: OTHER_URL }));
    expect([await merged.reads.adopt(merged.held, OTHER_URL), merged.reads.next()]).toEqual([true, null]);
    expect(merged.item.pullRequest).toMatchObject({ number: 2, state: "merged", mergeCommit: MERGE, pushed: "" });
    for (const leave of [(at: ReturnType<typeof reading>) => void (at.item.archivedAt = null), (at: ReturnType<typeof reading>) => void (at.on.waited = false)]) {
      const at = reading(null);
      leave(at);
      expect([await at.reads.adopt(at.held, OTHER_URL), at.item.pullRequest, at.gh.calls()], leave.toString()).toEqual([false, null, []]);
    }
  });
});
