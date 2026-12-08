// layer: daemon
// The daemon's watch of a work item's open pull request
// (`src/daemon/daemon-pull-request.ts`). Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import { branchedWorktree, git, runs, temporaryRepository } from "./repositories";
import { ghStandIn, PULL_REQUEST_URL } from "./chain-run";
import { VIEW_FIELDS } from "../src/daemon/github";
import { cleanups, daemon, client } from "./daemon-run";
import { leastSpan } from "./timer-bounds";
import { pause } from "./waits";

// Each case's daemon reads a stored pull request through a stand-in for gh, so no case reaches GitHub.
describe("the watch of an open pull request", () => {
  const VIEW = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
  const SECOND_URL = "https://github.com/owner/project/pull/2";
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });

  /**
   * A daemon whose store holds one work item with an open pull request
   * the stage pushed at the branch's head, a stand-in for gh, a counting
   * holder of the Mac, a read every 100 milliseconds while the checks run
   * and every minute otherwise, and no client.
   */
  async function watched(options: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, other: Record<string, unknown> | null = null) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const place = await branchedWorktree({ folder: made.repo, title: "Watched", root: made.root });
    const at = git(place.worktree, "rev-parse", "HEAD").trim();
    const stored: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    const plain = { id: 1, title: "Watched", branch: place.branch, worktree: place.worktree, createdAt: 1, baseCommit: place.baseCommit, baseBranch: place.baseBranch ?? null, pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: stored };
    const workItems: Record<string, unknown>[] = [{ ...plain, ...item }];
    if (other !== null) {
      // A second work item, whose pull request is number 2.
      const second = await branchedWorktree({ folder: made.repo, title: "Watched too", root: made.root });
      workItems.push({ ...plain, id: 2, title: "Watched too", branch: second.branch, worktree: second.worktree, baseCommit: second.baseCommit, baseBranch: second.baseBranch ?? null, pullRequest: { ...stored, number: 2, url: SECOND_URL }, ...other });
    }
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify([{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems }]));
    const gh = ghStandIn(cleanups, made.base);
    const seen = { held: 0 };
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7, holdAwake: () => (seen.held++, { release: () => undefined }), ...options });
    /** What gh pr view answers for this pull request, with its checks and anything else given, after `seconds` where given. */
    const answer = (rollup: unknown[], more: Record<string, unknown> = {}, seconds?: number) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup, ...more }), seconds });
    return { d, url, gh, seen, at, stored, answer };
  }

  /** The work item's pull request as the newest `ready` or `inbox` a client got lists it. */
  const pullRequestIn = (c: Awaited<ReturnType<typeof client>>): PullRequest | null | undefined => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
    return newest?.workItems[0]?.pullRequest;
  };

  it("reads the pull request at a client's hello and again while its checks run, with one call of gh and no agent, and holds neither the Mac nor a session for it", async () => {
    const w = await watched();
    w.answer([run("inspection", "IN_PROGRESS")]);
    const c = await client(w.url);
    const pending = await c.until(() => (pullRequestIn(c)?.checks === "pending" ? pullRequestIn(c) : undefined));
    expect(pending).toEqual({ ...w.stored, checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/inspection" }], listCount: 1, readAt: 7 });
    expect(w.gh.calls()[0]).toEqual(VIEW);
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    expect(passed?.list).toEqual([{ name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" }]);
    // Each read is the one call, and none started a session or held the Mac.
    for (const call of w.gh.calls()) expect(call).toEqual(VIEW);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await c.message("ready")).headless).toEqual([]);
    expect(w.seen.held).toBe(0);
    // The checks passed at the pushed commit, so the next read waits a minute.
    const calls = w.gh.calls().length;
    // A wait that measures time on purpose: a read that did not wait a minute would have called gh within it.
    await pause(500, "no read before the minute");
    expect(w.gh.calls()).toHaveLength(calls);
    // A second client's hello reads it again at once.
    const second = await client(w.url);
    await second.message("ready");
    await c.until(() => (w.gh.calls().length === calls + 1 ? true : undefined));
  });

  it("reads again soon while GitHub's head is not the commit the stage pushed, though the checks passed", async () => {
    const w = await watched();
    w.answer([run("inspection", "COMPLETED", "SUCCESS")], { headRefOid: "e".repeat(40) });
    const c = await client(w.url);
    await c.until(() => (w.gh.calls().length >= 3 ? true : undefined));
    expect(pullRequestIn(c)).toMatchObject({ head: "e".repeat(40), pushed: w.at, checks: "passed" });
  });

  it("lists a failed check with its address, and gives the pull request the failed result", async () => {
    const w = await watched();
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")]);
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.checks === "failed" ? pullRequestIn(c) : undefined));
    expect(failed?.list).toEqual([
      { name: "build", state: "failed", link: "https://github.com/owner/project/runs/build" },
      { name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" },
    ]);
  });

  it("reads a merged and a closed pull request no more", async () => {
    for (const [state, as] of [["MERGED", "merged"], ["CLOSED", "closed"]] as const) {
      const w = await watched();
      w.answer([run("inspection", "IN_PROGRESS")], { state, mergedAt: state === "MERGED" ? "2026-11-23T10:00:00Z" : null });
      const c = await client(w.url);
      await c.until(() => (pullRequestIn(c)?.state === as ? true : undefined));
      // A wait that measures time on purpose: a second read of a pull request in that state would have called gh within it.
      await pause(500, "no second read");
      expect(w.gh.calls(), state).toHaveLength(1);
    }
  });

  it("keeps what the last read gave where gh fails, with one sentence that holds gh's first line, reads again after the longer wait, and clears the sentence at a read that succeeds", async () => {
    const w = await watched({ prRestPollMs: 700 });
    w.gh.answer("view", { err: "\nHTTP 502: Bad Gateway (https://api.github.com/graphql)\nmore\n", exit: 1 });
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.failure ? pullRequestIn(c) : undefined));
    expect(failed).toEqual({ ...w.stored, failure: "gh pr view exited with code 1: HTTP 502: Bad Gateway (https://api.github.com/graphql)" });
    // A wait that measures time on purpose: gh is not called again within it, not after 100 milliseconds as while checks run.
    await pause(300, "no read before the longer wait");
    expect(w.gh.calls()).toHaveLength(1);
    w.answer([run("inspection", "IN_PROGRESS")]);
    const read = await c.until(() => (pullRequestIn(c)?.failure === null ? pullRequestIn(c) : undefined));
    expect(read).toMatchObject({ checks: "pending", failure: null, readAt: 7 });
    expect(w.gh.calls()).toHaveLength(2);
    // An answer that does not read is a failed read too.
    w.gh.answer("view", { out: "not json\n" });
    expect(await c.until(() => pullRequestIn(c)?.failure ?? undefined)).toBe("gh pr view printed no pull request Owlery reads");
    // So is an answer whose checks are no list.
    w.answer([run("inspection", "IN_PROGRESS")]);
    await c.until(() => (pullRequestIn(c)?.failure === null ? true : undefined));
    w.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: w.at, baseRefName: "main", mergedAt: null, statusCheckRollup: null }) });
    expect(await c.until(() => pullRequestIn(c)?.failure ?? undefined)).toBe("gh pr view printed no pull request Owlery reads");
  });

  it("says where no gh stands on the PATH of the login shell, and keeps the pull request as the last read gave it", async () => {
    const w = await watched({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.failure ? pullRequestIn(c) : undefined));
    expect(failed).toEqual({ ...w.stored, failure: "no gh stands on the PATH of the login shell, so Owlery cannot read the pull request; GitHub's CLI is at https://cli.github.com" });
  });

  it("calls gh for no work item while no client is connected, nor once its client left, nor for an archived work item", async () => {
    const w = await watched();
    w.answer([run("inspection", "IN_PROGRESS")]);
    // A wait that measures time on purpose: a read with no client connected would have called gh within it.
    await pause(400, "no read with no client");
    expect(w.gh.calls()).toHaveLength(0);
    const c = await client(w.url);
    await c.until(() => (w.gh.calls().length >= 2 ? true : undefined));
    c.socket.close();
    // A wait that measures time on purpose: a read under way when the client left ends within it.
    await pause(300, "the end of the read under way");
    const calls = w.gh.calls().length;
    // A wait that measures time on purpose: a read once the client left would have called gh within it.
    await pause(400, "no read once the client left");
    expect(w.gh.calls()).toHaveLength(calls);
    // Of two work items, the archived one's pull request is not read, and the other's is, in the same turn.
    const archived = await watched({}, { archivedAt: 5 }, {});
    archived.answer([run("inspection", "IN_PROGRESS")], { number: 2, url: SECOND_URL });
    const other = await client(archived.url);
    await other.until(() => (archived.gh.calls().length >= 2 ? true : undefined));
    expect(new Set(archived.gh.calls().map((call) => call[2]))).toEqual(new Set([SECOND_URL]));
  });

  /** The work item's pull request as the inbox just before a client's last message lists it, and that message. */
  const answered = (c: Awaited<ReturnType<typeof client>>) => {
    const [inbox, last] = c.messages.slice(-2);
    return { before: inbox?.type === "inbox" ? inbox.workItems[0]?.pullRequest : inbox?.type, last };
  };

  it("reads the pull request again at a `readLists` with one call of gh, though its next read is a minute off, and answers with what that call gave once it ended", async () => {
    // An answer that waited for the bound and not for the call's end would come after the case's wait for `done`.
    const w = await watched({ listsWaitMs: 60_000 });
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    await c.until(() => (pullRequestIn(c)?.checks === "passed" ? true : undefined));
    expect(w.gh.calls()).toHaveLength(1);
    // The call ends after git has been read, so the answer holds what it gave only where it waited for it.
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")], {}, 1);
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toEqual([VIEW, VIEW]);
    expect(answered(c)).toMatchObject({ before: { checks: "failed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("answers a `readLists` once `listsWaitMs` has passed where gh has not answered, with the pull request as the last read gave it", async () => {
    const w = await watched({ listsWaitMs: 300, githubLimitMs: 10_000 });
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    w.gh.answer("view", { hangs: true });
    const sent = Date.now();
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    // The one timer of `listsWaitMs`.
    expect(Date.now() - sent).toBeGreaterThanOrEqual(leastSpan(300));
    expect(w.gh.calls()).toHaveLength(2);
    expect(answered(c)).toEqual({ before: passed, last: { type: "done", requestId: 1 } });
  });

  it("reads the pull request again after the read under way where a `readLists` arrives while gh is asked, since that read began before it", async () => {
    const w = await watched({ listsWaitMs: 3000 });
    // Each call is held until the case lets it go, so no limit of the daemon counts the time its stand-in takes to start. The first answers as the stand-in does where no answer is set, the pull request open with no check, and the second with the check passed.
    w.gh.answer("view", { held: true });
    const c = await client(w.url);
    await c.message("ready");
    await c.until(() => (w.gh.calls().length === 1 ? true : undefined));
    c.send({ type: "readLists", requestId: 1 });
    // A wait that measures time on purpose: the `readLists` arrives within it, while gh is still asked.
    await pause(50, "the readLists's arrival while gh is asked");
    w.gh.answer("view", { held: true });
    w.gh.release("view");
    await c.until(() => (w.gh.calls().length === 2 ? true : undefined));
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    w.gh.release("view");
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toHaveLength(2);
    expect(answered(c)).toMatchObject({ before: { checks: "passed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("ends at its close the watch's call of gh under way and waits for it: the close resolves once the call's process is gone, and nothing comes into the stand-in's folder after it", async () => {
    const w = await watched();
    // The call is held until the case lets it go, which it never does, so only the close can end it.
    w.gh.answer("view", { held: true });
    const c = await client(w.url);
    await c.message("ready");
    await c.until(() => (w.gh.calls().length === 1 ? true : undefined));
    const pid = w.gh.heldBy(1);
    expect(pid === null ? null : runs(pid)).toBe(true);
    await w.d.close();
    expect(runs(pid!)).toBe(false);
    // A call that outlived the close would take its release, removing the file the release writes, and answer.
    w.gh.release("view");
    // A wait that measures time on purpose: such a call polls for its release every 20 ms, and would take it within it.
    await pause(300, "no call takes the release");
    expect(existsSync(join(dirname(w.gh.gh[0]), "released-view"))).toBe(true);
    expect(w.gh.calls()).toHaveLength(1);
  });
});
