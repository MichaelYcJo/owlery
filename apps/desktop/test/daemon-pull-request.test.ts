// layer: daemon
// The daemon's watch of a work item's open pull request
// (`src/daemon/daemon-pull-request.ts`), and its look for the pull request of
// a work item that stores none (`src/daemon/pull-request-find.ts`). Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent. The daemon reads each followed pull request from its start,
// so a case whose fact a client's hello would read again reads the store.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import { branchedWorktree, git, runs, temporaryRepository } from "./repositories";
import { type GhStandIn, bareRemote, ghStandIn, PULL_REQUEST_URL } from "./chain-run";
import { VIEW_FIELDS } from "../src/daemon/github";
import { LIST_ARGS } from "../src/daemon/pull-request-find";
import { cleanups, daemon, client } from "./daemon-run";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";

// Each case's daemon reads a stored pull request through a stand-in for gh, so no case reaches GitHub.
describe("the watch of an open pull request", () => {
  const VIEW = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
  const SECOND_URL = "https://github.com/owner/project/pull/2";
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });

  /** What gh pr view answers for the first work item's pull request at the head given, with its checks and anything else given, after `seconds` where given. */
  type Answer = (rollup: unknown[], more?: Record<string, unknown>, seconds?: number) => void;

  /**
   * A daemon whose store holds one work item with an open pull request
   * the stage pushed at the branch's head, a stand-in for gh, a counting
   * holder of the Mac, a read every 100 milliseconds while the checks run
   * and every minute otherwise, and no client. `before` is called before the
   * daemon starts, so the read at its start takes the answers it sets.
   */
  async function watched(options: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, other: Record<string, unknown> | null = null, before: (given: { gh: GhStandIn; answer: Answer; repo: string; base: string; branch: string; worktree: string }) => void = () => undefined) {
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
    const answer: Answer = (rollup, more = {}, seconds) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup, ...more }), seconds });
    before({ gh, answer, repo: made.repo, base: made.base, branch: place.branch, worktree: place.worktree });
    const given: Partial<DaemonOptions> = { runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7, holdAwake: () => (seen.held++, { release: () => undefined }), ...options };
    const { daemon: d, url } = await daemon(given);
    /** The pull request the daemon's store holds for the work item of the id, read from its file with no client, whose hello would read it again. */
    const inStore = (id = 1): PullRequest | null | undefined => {
      const value = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { workItems: { id: number; pullRequest: PullRequest | null }[] }[] | { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] };
      return (Array.isArray(value) ? value : value.repositories)[0]?.workItems.find((each) => each.id === id)?.pullRequest;
    };
    /** Closes the daemon and starts a new one on the same folders and options, as a restart of the daemon does. */
    const restart = async () => {
      await d.close();
      return daemon(given);
    };
    return { d, url, gh, seen, at, stored, answer, inStore, restart, branch: place.branch };
  }

  /** The work item's pull request as the newest `ready` or `inbox` a client got lists it. */
  const pullRequestIn = (c: Awaited<ReturnType<typeof client>>): PullRequest | null | undefined => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
    return newest?.workItems[0]?.pullRequest;
  };

  it("reads the pull request at a client's hello and again while its checks run, with one call of gh and no agent, and holds neither the Mac nor a session for it", async () => {
    const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "IN_PROGRESS")]));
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
    const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "COMPLETED", "SUCCESS")], { headRefOid: "e".repeat(40) }));
    const c = await client(w.url);
    await c.until(() => (w.gh.calls().length >= 3 ? true : undefined));
    expect(pullRequestIn(c)).toMatchObject({ head: "e".repeat(40), pushed: w.at, checks: "passed" });
  });

  it("lists a failed check with its address, and gives the pull request the failed result", async () => {
    const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")]));
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.checks === "failed" ? pullRequestIn(c) : undefined));
    expect(failed?.list).toEqual([
      { name: "build", state: "failed", link: "https://github.com/owner/project/runs/build" },
      { name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" },
    ]);
  });

  it("reads a merged and a closed pull request no more", async () => {
    for (const [state, as] of [["MERGED", "merged"], ["CLOSED", "closed"]] as const) {
      const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "IN_PROGRESS")], { state, mergedAt: state === "MERGED" ? "2026-11-23T10:00:00Z" : null }));
      const c = await client(w.url);
      await c.until(() => (pullRequestIn(c)?.state === as ? true : undefined));
      // A wait that measures time on purpose: a second read of a pull request in that state would have called gh within it.
      await pause(500, "no second read");
      expect(w.gh.calls(), state).toHaveLength(1);
    }
  });

  it("keeps what the last read gave where gh fails, with one sentence that holds gh's first line, reads again after the longer wait, and clears the sentence at a read that succeeds", async () => {
    const w = await watched({ prRestPollMs: 700 }, {}, null, ({ gh }) => gh.answer("view", { err: "\nHTTP 502: Bad Gateway (https://api.github.com/graphql)\nmore\n", exit: 1 }));
    const failed = await until(() => (w.inStore()?.failure ? w.inStore() : undefined), "the failed read at the daemon's start");
    expect(failed).toEqual({ ...w.stored, failure: "gh pr view exited with code 1: HTTP 502: Bad Gateway (https://api.github.com/graphql)" });
    // A wait that measures time on purpose: gh is not called again within it, not after 100 milliseconds as while checks run.
    await pause(300, "no read before the longer wait");
    expect(w.gh.calls()).toHaveLength(1);
    w.answer([run("inspection", "IN_PROGRESS")]);
    const read = await until(() => (w.inStore()?.failure === null ? w.inStore() : undefined), "the read after the longer wait");
    expect(read).toMatchObject({ checks: "pending", failure: null, readAt: 7 });
    expect(w.gh.calls()).toHaveLength(2);
    // An answer that does not read is a failed read too.
    w.gh.answer("view", { out: "not json\n" });
    expect(await until(() => w.inStore()?.failure ?? undefined, "the read of a text that is no pull request")).toBe("gh pr view printed no pull request Owlery reads");
    // So is an answer whose checks are no list.
    w.answer([run("inspection", "IN_PROGRESS")]);
    await until(() => (w.inStore()?.failure === null ? true : undefined), "the read that clears the sentence");
    w.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: w.at, baseRefName: "main", mergedAt: null, statusCheckRollup: null }) });
    expect(await until(() => w.inStore()?.failure ?? undefined, "the read of checks that are no list")).toBe("gh pr view printed no pull request Owlery reads");
  });

  it("says where no gh stands on the PATH of the login shell, and keeps the pull request as the last read gave it", async () => {
    const w = await watched({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.failure ? pullRequestIn(c) : undefined));
    expect(failed).toEqual({ ...w.stored, failure: "no gh stands on the PATH of the login shell, so Owlery cannot read the pull request; GitHub's CLI is at https://cli.github.com" });
  });

  it("reads the pull request from the daemon's start and again while its checks run with no client connected, and a new daemon on the same folders reads it from its start too (P1, P2)", async () => {
    const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "IN_PROGRESS")]));
    await until(() => (w.gh.calls().length >= 2 && w.inStore()?.checks === "pending" ? true : undefined), "two reads with no client");
    expect(w.inStore()).toEqual({ ...w.stored, checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/inspection" }], listCount: 1, readAt: 7 });
    // The checks pass, so the next read waits a minute and no call is under way when the daemon closes: the close would end such a call inside the stand-in's lock.
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    await until(() => (w.inStore()?.checks === "passed" ? true : undefined), "the read of the checks passed");
    const before = w.gh.calls().length;
    await w.restart();
    await until(() => (w.gh.calls().length > before ? true : undefined), "the read at the new daemon's start");
    for (const call of w.gh.calls()) expect(call).toEqual(VIEW);
    expect(w.seen.held).toBe(0);
  });

  it("calls gh for no archived work item, and reads the other's pull request in the same turns, with no client connected", async () => {
    const w = await watched({}, { archivedAt: 5 }, {}, ({ answer }) => answer([run("inspection", "IN_PROGRESS")], { number: 2, url: SECOND_URL }));
    await until(() => (w.gh.calls().length >= 2 ? true : undefined), "two reads of the other work item");
    expect(new Set(w.gh.calls().map((call) => call[2]))).toEqual(new Set([SECOND_URL]));
  });

  it("follows a pull request a person opened outside Owlery for a work item whose branch was pushed, found with one gh pr list of its repository that a fork's pull request of the same branch name does not answer, and lists nothing for a work item whose branch never left the Mac (P3, P8)", async () => {
    const w = await watched({}, { pullRequest: null }, { pullRequest: null }, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      // A person pushed the branch with no upstream, as a push by a commit's id leaves it, and opened its pull request on GitHub.
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      const listed = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefName: branch, isCrossRepository: fork });
      gh.answer("list", { out: JSON.stringify([listed(3, true), { ...listed(1, false), url: PULL_REQUEST_URL }]) });
    });
    const found = await until(() => w.inStore() ?? undefined, "the pull request the look found");
    expect(found).toMatchObject({ number: 1, url: PULL_REQUEST_URL, state: "open", head: w.at, pushed: w.at, checks: "none", failure: null });
    expect(w.inStore(2)).toBeNull();
    // A wait that measures time on purpose: a second list of the repository, or a list for the branch never pushed, would have called gh within it.
    await pause(300, "no second list within the rest wait");
    expect(w.gh.calls()).toEqual([["pr", "list", ...LIST_ARGS], VIEW]);
  });

  it("stores no pull request the look found for a work item archived while gh read it (P3)", async () => {
    const w = await watched({}, { pullRequest: null }, null, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
      // The read of the pull request found is held until the work item is archived.
      gh.answer("view", { held: true });
    });
    await until(() => (w.gh.calls().length === 2 ? true : undefined), "the read of the pull request the look found");
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "archiveWorkItem", requestId: 1, id: 1, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    w.gh.release("view");
    // A wait that measures time on purpose: the read let go would store the pull request within it.
    await pause(300, "no store once the read is let go");
    expect(w.inStore()).toBeNull();
  });

  /** The work item's pull request as the inbox just before a client's last message lists it, and that message. */
  const answered = (c: Awaited<ReturnType<typeof client>>) => {
    const [inbox, last] = c.messages.slice(-2);
    return { before: inbox?.type === "inbox" ? inbox.workItems[0]?.pullRequest : inbox?.type, last };
  };

  it("reads the pull request again at a `readLists` with one call of gh, though its next read is a minute off, and answers with what that call gave once it ended", async () => {
    // An answer that waited for the bound and not for the call's end would come after the case's wait for `done`.
    const w = await watched({ listsWaitMs: 60_000 });
    // The read at the daemon's start takes the stand-in's answer where none is set, the pull request open with no check, so the hello's read of the check passed changes the lists, whose inbox says that read ended.
    await until(() => (w.inStore()?.readAt === 7 ? true : undefined), "the read at the daemon's start");
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    await c.until(() => (pullRequestIn(c)?.checks === "passed" ? true : undefined));
    expect(w.gh.calls()).toHaveLength(2);
    // The call ends after git has been read, so the answer holds what it gave only where it waited for it.
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")], {}, 1);
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toEqual([VIEW, VIEW, VIEW]);
    expect(answered(c)).toMatchObject({ before: { checks: "failed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("answers a `readLists` once `listsWaitMs` has passed where gh has not answered, with the pull request as the last read gave it", async () => {
    const w = await watched({ listsWaitMs: 300, githubLimitMs: 10_000 });
    // The read at the daemon's start takes the stand-in's answer where none is set, so the hello's read of the check passed changes the lists, whose inbox says that read ended.
    await until(() => (w.inStore()?.readAt === 7 ? true : undefined), "the read at the daemon's start");
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    w.gh.answer("view", { hangs: true });
    const sent = Date.now();
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    // The one timer of `listsWaitMs`.
    expect(Date.now() - sent).toBeGreaterThanOrEqual(leastSpan(300));
    expect(w.gh.calls()).toHaveLength(3);
    expect(answered(c)).toEqual({ before: passed, last: { type: "done", requestId: 1 } });
  });

  it("reads the pull request again after the read under way where a `readLists` arrives while gh is asked, since that read began before it", async () => {
    // Each call is held until the case lets it go, so no limit of the daemon counts the time its stand-in takes to start. The first, the read at the daemon's start, is under way when the client's hello comes, and answers as the stand-in does where no answer is set, the pull request open with no check, and the second with the check passed.
    const w = await watched({ listsWaitMs: 3000 }, {}, null, ({ gh }) => gh.answer("view", { held: true }));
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
    // The call, the read at the daemon's start, is held until the case lets it go, which it never does, so only the close can end it.
    const w = await watched({}, {}, null, ({ gh }) => gh.answer("view", { held: true }));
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
