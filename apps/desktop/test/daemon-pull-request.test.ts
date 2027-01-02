// layer: daemon
// The daemon's watch of a work item's open pull request
// (`src/daemon/daemon-pull-request.ts`), and its look for the pull request of
// a work item that stores none (`src/daemon/pull-request-find.ts`). Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent. The daemon reads each followed pull request from its start,
// so a case whose fact a client's hello would read again reads the store.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { FailedCheck, PullRequest } from "../src/shared/protocol-github";
import { branchedWorktree, git, runs, temporaryRepository } from "./repositories";
import { COMMENTS_CALL, type GhStandIn, bareRemote, ghStandIn, PULL_REQUEST_URL, stageWorld, standing } from "./chain-run";
import { head } from "./chain-work-item";
import { world } from "./worlds";
import { outputFileName } from "../src/daemon/check-output";
import { PRINTED_CHARS, VIEW_FIELDS } from "../src/daemon/github";
import { LIST_ARGS } from "../src/daemon/pull-request-find";
import { commentsArgs } from "../src/daemon/pull-request-comments";
import { cleanups, daemon, client, settled, withDirectory } from "./daemon-run";
import { leastSpan } from "./timer-bounds";
import { CASE_MS, pause, until } from "./waits";

// Each case's daemon reads a stored pull request through a stand-in for gh, so no case reaches GitHub.
describe("the watch of an open pull request", () => {
  const VIEW = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
  const SECOND_URL = "https://github.com/owner/project/pull/2";
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });

  /** The pull request the store in the run folder holds for the work item of the id, read from its file with no client, whose hello would read it again. */
  const storedIn = (runDir: string, id: number): PullRequest | null | undefined => {
    const value = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { workItems: { id: number; pullRequest: PullRequest | null }[] }[] | { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] };
    return (Array.isArray(value) ? value : value.repositories)[0]?.workItems.find((each) => each.id === id)?.pullRequest;
  };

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
    const gh = ghStandIn(cleanups, made.base);
    gh.pullRequestOf(1, place.worktree);
    if (other !== null) {
      // A second work item, whose pull request is number 2.
      const second = await branchedWorktree({ folder: made.repo, title: "Watched too", root: made.root });
      gh.pullRequestOf(2, second.worktree);
      workItems.push({ ...plain, id: 2, title: "Watched too", branch: second.branch, worktree: second.worktree, baseCommit: second.baseCommit, baseBranch: second.baseBranch ?? null, pullRequest: { ...stored, number: 2, url: SECOND_URL }, ...other });
    }
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify([{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems }]));
    const seen = { held: 0 };
    const answer: Answer = (rollup, more = {}, seconds) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup, ...more }), seconds });
    before({ gh, answer, repo: made.repo, base: made.base, branch: place.branch, worktree: place.worktree });
    const given: Partial<DaemonOptions> = { runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7, holdAwake: () => (seen.held++, { release: () => undefined }), ...options };
    const { daemon: d, url } = await daemon(given);
    const inStore = (id = 1): PullRequest | null | undefined => storedIn(runDir, id);
    /** Closes the daemon and starts a new one on the same folders and options, as a restart of the daemon does. */
    const restart = async () => {
      await d.close();
      return daemon(given);
    };
    return { d, url, gh, seen, at, stored, answer, inStore, restart, branch: place.branch, runDir };
  }

  /** The work item's pull request as the newest `ready` or `inbox` a client got lists it. */
  const pullRequestIn = (c: Awaited<ReturnType<typeof client>>): PullRequest | null | undefined => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
    return newest?.workItems[0]?.pullRequest;
  };

  it("reads the pull request at a client's hello and again while its checks run, with one gh pr view and no agent, and holds neither the Mac nor a session for it", async () => {
    const w = await watched({}, {}, null, ({ answer }) => answer([run("inspection", "IN_PROGRESS")]));
    const c = await client(w.url);
    const pending = await c.until(() => (pullRequestIn(c)?.checks === "pending" ? pullRequestIn(c) : undefined));
    expect(pending).toEqual({ ...w.stored, checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/inspection" }], listCount: 1, readAt: 7, inspectionCheck: { state: "pending", link: "https://github.com/owner/project/runs/inspection" } });
    expect(w.gh.calls()[0]).toEqual(VIEW);
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    expect(passed?.list).toEqual([{ name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" }]);
    // Each read is the one call, beside the read of the head's workflow runs once the check passed (`GhStandIn#runReads`), and none started a session or held the Mac.
    for (const call of w.gh.calls()) expect(call).toEqual(VIEW);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await c.message("ready")).headless).toEqual([]);
    expect(w.seen.held).toBe(0);
    // The read after the one that found the last check ended comes as soon as it, for a check GitHub lists only then (#2049).
    await until(() => (w.d["parts"].pullRequest.waits.waits().length === 0 ? true : undefined), "the one more read after the last check ended");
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
    expect(w.inStore()).toEqual({ ...w.stored, checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/inspection" }], listCount: 1, readAt: 7, inspectionCheck: { state: "pending", link: "https://github.com/owner/project/runs/inspection" } });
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

  it("follows a pull request a person opened outside Owlery for a work item whose branch was pushed, found with one gh pr list of its repository that a fork's pull request of the same branch name does not answer, reads what others wrote on it in the same turn, and lists nothing for a work item whose branch never left the Mac (P3, P8; #71 Scope item 4)", async () => {
    // The branch holds no cleared inspection, so the body is not written and `pushed` stays empty (#1463), which reads the pull request again after the short wait: it is long here, so the calls below are the first read's alone.
    const w = await watched({ prPollMs: 60_000 }, { pullRequest: null }, { pullRequest: null }, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      // A person pushed the branch with no upstream, as a push by a commit's id leaves it, and opened its pull request on GitHub.
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      const listed = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefName: branch, isCrossRepository: fork });
      gh.answer("list", { out: JSON.stringify([listed(3, true), { ...listed(1, false), url: PULL_REQUEST_URL }]) });
    });
    const found = await until(() => w.inStore() ?? undefined, "the pull request the look found");
    expect(found).toMatchObject({ number: 1, url: PULL_REQUEST_URL, state: "open", head: w.at, pushed: "", checks: "none", failure: null });
    expect(w.inStore(2)).toBeNull();
    // A wait that measures time on purpose: a second list of the repository, or a list for the branch never pushed, would have called gh within it.
    await pause(300, "no second list within the rest wait");
    expect(w.gh.calls()).toEqual([["pr", "list", ...LIST_ARGS], VIEW]);
    await until(() => (w.gh.commentReads().length === 1 ? true : undefined), "the comments read of the pull request the look found");
    expect(w.gh.commentReads()).toEqual([["api", "graphql", ...commentsArgs(PULL_REQUEST_URL, 1)]]);
  });

  it("follows the pull request of a work item whose folder a person removed by hand and whose branch they had pushed under another name with its records, by the directory the branch gives (#1922, R7)", async () => {
    const w = await watched({ prPollMs: 60_000 }, { pullRequest: null }, null, ({ gh, answer, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      withDirectory({ worktree, branch });
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "records");
      git(worktree, "push", "--quiet", "-u", "origin", "HEAD:refs/heads/elsewhere");
      answer([], { headRefOid: git(worktree, "rev-parse", "HEAD").trim() });
      rmSync(worktree, { recursive: true });
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: "elsewhere", isCrossRepository: false }]) });
    });
    expect(await until(() => w.inStore() ?? undefined, "the pull request the look found")).toMatchObject({ number: 1, url: PULL_REQUEST_URL, state: "open" });
  });

  it("reads a pull request the look found open again after the short wait, not the rest wait, while its body carries no inspection and its stored pushed is empty (#1463, G7)", async () => {
    const w = await watched({}, { pullRequest: null }, null, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
    });
    // The rest wait is a minute and the short wait 100 ms, so a second and third read of the pull request come within the run only by the short one.
    await until(() => (w.gh.calls().filter((call) => call[1] === "view").length >= 3 ? true : undefined), "two more reads of the pull request the look found");
    expect(w.inStore()).toMatchObject({ number: 1, head: w.at, pushed: "" });
  });

  it("keeps the comment events of the closed pull request the work item stored, each with its time and the person's set aside, and how often a workflow ran at an earlier head, where the look finds that pull request open again at its address, as one the person reopened on GitHub (#71 H1, H6 of #724)", async () => {
    const setAside = { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, written: "2026-12-16T09:01:00Z", since: 3, words: true, taken: "set aside" } as const;
    const closed: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "closed", head: "a".repeat(40), pushed: "a".repeat(40), checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, comments: [setAside], attempts: [{ head: "a".repeat(40), workflow: "check", count: 3 }] };
    const w = await watched({}, { pullRequest: closed }, null, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      // The person reopened the pull request on GitHub, so the look lists it open at the address the work item stored.
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
      // Its comments read gives lee's review again, and a comment dana wrote since.
      const review = { databaseId: 1, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, body: "Please rename it.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-16T09:01:00Z", author: { __typename: "User", login: "lee" } };
      const said = { databaseId: 3, url: `${PULL_REQUEST_URL}#issuecomment-3`, body: "Could you split this?", createdAt: "2026-12-16T09:03:00Z", author: { __typename: "User", login: "dana" } };
      gh.answer(COMMENTS_CALL, { out: JSON.stringify({ data: { viewer: { login: "me" }, repository: { pullRequest: { updatedAt: "2026-12-16T09:10:00Z", comments: { nodes: [said] }, reviews: { nodes: [review] }, reviewThreads: { nodes: [] } } } } }) });
    });
    const read = await until(() => (w.inStore()?.comments?.length === 2 ? w.inStore() : undefined), "the comments read of the pull request the look found again");
    expect(read).toMatchObject({ url: PULL_REQUEST_URL, state: "open", attempts: closed.attempts });
    expect(read?.comments?.map(({ kind, id, since, taken }) => [kind, id, since, taken])).toEqual([
      ["review", 1, 3, "set aside"],
      ["conversation", 3, 7, null],
    ]);
  });

  it("keeps none of the comment events of the closed pull request the work item stored where the look finds another pull request open for its branch (#71 H1)", async () => {
    const setAside = { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${SECOND_URL}#pullrequestreview-1`, written: "2026-12-16T09:01:00Z", since: 3, words: true, taken: "set aside" } as const;
    const closed: PullRequest = { number: 2, url: SECOND_URL, state: "closed", head: "a".repeat(40), pushed: "a".repeat(40), checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, comments: [setAside] };
    const w = await watched({}, { pullRequest: closed }, null, ({ gh, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      // The person opened another pull request for the branch on GitHub.
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
      // Its comments read fails, so the pull request stands as the look stored it.
      gh.answer(COMMENTS_CALL, { err: "HTTP 502: Bad Gateway", exit: 1 });
    });
    const found = await until(() => (w.inStore()?.url === PULL_REQUEST_URL ? w.inStore() : undefined), "the pull request the look found");
    expect(found).not.toHaveProperty("comments");
  });

  /** The answers of GitHub for the read of the output of the check `build`. */
  const w_checks = (gh: GhStandIn): void => {
    gh.answer("checks", { out: buildRuns("Tests failed") });
    gh.answer("log", { out: "FAIL test/a.test.ts\n" });
  };
  /** Rewrites the stored pull request of the first work item in the run folder before the daemon starts: closed, at the address given, with the events given at the work item's head, and each of their texts kept where the event's output reads `kept`. */
  const closedWith = (base: string, worktree: string, url: string, events: { name: string; since: number; output: "kept" | "unread"; taken?: number }[]): void => {
    const at = git(worktree, "rev-parse", "HEAD").trim();
    const file = join(base, "run", "repositories.json");
    const stores = JSON.parse(readFileSync(file, "utf8")) as { workItems: { pullRequest: PullRequest | null }[] }[];
    const failedChecks = events.map(({ name, since, output, taken }) => ({ name, link: `https://github.com/owner/project/runs/${name}`, head: at, since, output, ...(taken === undefined ? {} : { taken }) }));
    stores[0]!.workItems[0]!.pullRequest = { number: 1, url, state: "closed", head: at, pushed: at, checks: "failed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, failedChecks };
    writeFileSync(file, JSON.stringify(stores));
    for (const event of failedChecks) {
      if (event.output !== "kept") continue;
      const folder = join(base, "run", "check-output", "1");
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, outputFileName(event)), "Tests failed\n");
    }
  };
  /** The daemon's look lists the branch's open pull request at the address given. */
  const listsOpen = (gh: GhStandIn, repo: string, base: string, branch: string, worktree: string, url = PULL_REQUEST_URL): void => {
    bareRemote(base, repo);
    git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
    gh.answer("list", { out: JSON.stringify([{ number: 1, url, headRefName: branch, isCrossRepository: false }]) });
  };

  it("keeps the failed-check events of the closed pull request the work item stored, each with its time, its kept text and the batch it was handed in, where the look finds that pull request open again at its address with the check failed at the same head, and reads no output again (#1346 R1, R4)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer, repo, base, branch, worktree }) => {
      closedWith(base, worktree, PULL_REQUEST_URL, [{ name: "build", since: 3, output: "kept", taken: 2 }]);
      listsOpen(gh, repo, base, branch, worktree);
      answer([run("build", "COMPLETED", "FAILURE")]);
    });
    const read = await until(() => (w.inStore()?.state === "open" ? w.inStore() : undefined), "the pull request the look found again");
    expect(read?.failedChecks).toEqual([{ ...buildEvent(w.at, 3, "kept"), taken: 2 }]);
    expect(readFileSync(join(w.runDir, "check-output", "1", outputFileName({ name: "build", head: w.at })), "utf8")).toBe("Tests failed\n");
    expect(w.gh.calls()).toEqual([["pr", "list", ...LIST_ARGS], VIEW]);
  });

  it("keeps no failed-check event of the closed pull request the work item stored, and removes its text, where the look finds it open again with the check running again (#1346 R5)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer, repo, base, branch, worktree }) => {
      closedWith(base, worktree, PULL_REQUEST_URL, [{ name: "build", since: 3, output: "kept" }]);
      listsOpen(gh, repo, base, branch, worktree);
      answer([run("build", "IN_PROGRESS")]);
    });
    const read = await until(() => (w.inStore()?.state === "open" ? w.inStore() : undefined), "the pull request the look found again");
    expect(read).not.toHaveProperty("failedChecks");
    expect(readdirSync(join(w.runDir, "check-output", "1"))).toEqual([]);
  });

  it("keeps none of the failed-check events of the closed pull request the work item stored where the look finds another pull request open for its branch, and starts each failed check as a new event (#1346 R7)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer, repo, base, branch, worktree }) => {
      closedWith(base, worktree, SECOND_URL, [{ name: "build", since: 3, output: "kept", taken: 2 }]);
      listsOpen(gh, repo, base, branch, worktree);
      answer([run("build", "COMPLETED", "FAILURE")]);
      w_checks(gh);
    });
    const read = await until(() => (w.inStore()?.url === PULL_REQUEST_URL && w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the new event whose output is read");
    expect(read?.failedChecks).toEqual([buildEvent(w.at, 7, "kept", "Tests failed")]);
  });

  it("owes one read of the output of a carried failed-check event whose output was unread, keeping its time (#1346 R9)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer, repo, base, branch, worktree }) => {
      closedWith(base, worktree, PULL_REQUEST_URL, [{ name: "build", since: 3, output: "unread" }]);
      listsOpen(gh, repo, base, branch, worktree);
      answer([run("build", "COMPLETED", "FAILURE")]);
      w_checks(gh);
    });
    const read = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the carried event whose output is read");
    expect(read?.failedChecks).toEqual([buildEvent(w.at, 3, "kept", "Tests failed")]);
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

  it("looks at once for the pull request of a work item created while the daemon runs and follows nothing, and stores it before the rest wait with no hello or readLists after the creation (P3)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    bareRemote(made.base, made.repo);
    // A person pushed the branch and opened its pull request on GitHub, outside Owlery.
    git(made.repo, "push", "--quiet", "origin", "HEAD:refs/heads/opened-outside");
    const gh = ghStandIn(cleanups, made.base);
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: "opened-outside", isCrossRepository: false }]) });
    // The rest wait is longer than the wait below, so only a look made at the creation stores the pull request within it.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7 });
    const c = await client(url);
    // The hello comes while the daemon holds no work item, so it arranges no turn of the watch.
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Opened outside", branch: "origin/opened-outside", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const found = await until(() => storedIn(runDir, workItem.id) ?? undefined, "the pull request the look found for the work item created");
    expect(found).toMatchObject({ number: 1, url: PULL_REQUEST_URL, state: "open", failure: null });
    expect(gh.calls()).toEqual([["pr", "list", ...LIST_ARGS], VIEW]);
  });

  /** The `gh api` of the check runs of the check's name at the head given, as the read of a failed check's output asks it (`src/daemon/check-output.ts#readCheckOutput`). */
  const checksCall = (head: string, name: string) => ["api", `repos/owner/project/commits/${head}/check-runs?check_name=${name}&per_page=100`, "--hostname", "github.com"];
  /** The check runs GitHub lists of the check `build`, which the `run` above links to: a job of a run of GitHub's Actions, whose page GitHub gives at a job's address, or another app's check run where `app` is null, with the output's title given. */
  const buildRuns = (title: string, app: string | null = "github-actions") => JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: "https://github.com/owner/project/runs/build", html_url: "https://github.com/owner/project/actions/runs/7/job/21", app: app === null ? null : { slug: app }, output: { title, summary: null, text: null, annotations_count: 0 } }] });
  /** The event of the check `build` failed at the head given, with its time, its output, and the title a read of its output stored where one is given. */
  const buildEvent = (head: string, since: number, output: string, title?: string | null) => ({ name: "build", link: "https://github.com/owner/project/runs/build", head, since, output, ...(title === undefined ? {} : { title }) });

  it("stores a check failed at the head as an event at the time of the read that found it, reads its output once and answers a readCheckOutput with it, makes a second check's failure a second event, and lets both go with their texts once the checks pass, starting no session (P4, P5, P7, P8)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at }, {}, null, ({ gh, answer }) => {
      answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: buildRuns("Tests failed") });
      gh.answer("log", { out: "FAIL test/a.test.ts\n" });
    });
    const kept = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the event whose output is kept");
    expect(kept?.failedChecks).toEqual([buildEvent(w.at, 7, "kept", "Tests failed")]);
    expect(w.gh.calls()).toEqual([VIEW, checksCall(w.at, "build"), ["run", "view", "--job", "21", "--log-failed", "--repo", "github.com/owner/project"]]);
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "build" });
    expect(await c.message("checkOutput", (m) => m.requestId === 1)).toEqual({ type: "checkOutput", requestId: 1, workItemId: 1, name: "build", head: w.at, since: 7, text: "Tests failed\n\nFAIL test/a.test.ts\n", cut: false });
    // A second check fails at the same head, a check GitHub gives no text of: a second event, beside the first, which keeps its time and its text.
    clock.at = 8;
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE"), run("lint", "COMPLETED", "FAILURE")]);
    c.send({ type: "readLists", requestId: 2 });
    // The read of the output sends the lists again, which carry what it gave.
    const both = await c.until(() => (pullRequestIn(c)?.failedChecks?.[1]?.output === "none" ? pullRequestIn(c) : undefined));
    expect(both?.failedChecks).toEqual([buildEvent(w.at, 7, "kept", "Tests failed"), { name: "lint", link: "https://github.com/owner/project/runs/lint", head: w.at, since: 8, output: "none", title: null }]);
    // The checks pass: both events go, and the text with them.
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "SUCCESS"), run("lint", "COMPLETED", "SUCCESS")]);
    c.send({ type: "readLists", requestId: 3 });
    await until(() => (w.inStore()?.checks === "passed" ? true : undefined), "the read of the checks passed");
    expect(w.inStore()).not.toHaveProperty("failedChecks");
    expect(readdirSync(join(w.runDir, "check-output", "1"))).toEqual([]);
    c.send({ type: "readCheckOutput", requestId: 4, workItemId: 1, name: "build" });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe('The pull request of work item 1 holds no failed check named "build".');
    // The same check fails again: a new event, whose output is read again.
    clock.at = 9;
    w.answer([run("build", "COMPLETED", "FAILURE")]);
    c.send({ type: "readLists", requestId: 5 });
    const again = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the new event whose output is kept");
    expect(again?.failedChecks).toEqual([buildEvent(w.at, 9, "kept", "Tests failed")]);
    // Each new event's output was read once: twice for build, once for lint, whose check runs named no check run of it, so its statuses were read.
    const reads = w.gh.calls().filter(([group]) => group !== "pr");
    expect(reads.map(([group, call = ""]) => (group === "run" ? "log" : call.split("/").at(-1)?.split("&")[0]))).toEqual(["check-runs?check_name=build", "log", "check-runs?check_name=lint", "status?per_page=100", "check-runs?check_name=build", "log"]);
    // No session started, no chain ran and the Mac was not held for any of it.
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await c.message("ready")).headless).toEqual([]);
    expect(c.messages.filter((m) => m.type === "ready" || m.type === "inbox").every((m) => (m as Extract<ServerMessage, { type: "inbox" }>).workItems.every((item) => item.chain === null))).toBe(true);
    expect(w.seen.held).toBe(0);
  });

  it("keeps an event's time and its text across a restart where the new daemon's read lists the same check failed at the same head, reads its output no more, and removes the text with the work item (P2)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at }, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: buildRuns("Tests failed", null) });
    });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the event whose output is kept");
    const before = w.gh.calls().length;
    clock.at = 50;
    const { url } = await w.restart();
    const read = await until(() => (w.inStore()?.readAt === 50 ? w.inStore() : undefined), "the read at the new daemon's start");
    expect(read?.failedChecks).toEqual([buildEvent(w.at, 7, "kept", "Tests failed")]);
    expect(w.gh.calls().slice(before)).toEqual([VIEW]);
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "build" });
    expect(await c.message("checkOutput", (m) => m.requestId === 1)).toMatchObject({ name: "build", head: w.at, text: "Tests failed", cut: false });
    // The text goes with the work item.
    c.send({ type: "readLoss", requestId: 2, id: 1 });
    const loss = await c.message("workItemLoss", (m) => m.requestId === 2);
    c.send({ type: "deleteWorkItem", requestId: 3, id: 1, stamp: loss.loss.stamp, force: true, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    expect(existsSync(join(w.runDir, "check-output", "1"))).toBe(false);
  });

  /** The calls of `gh api` the reads of the outputs made. */
  const apiCalls = (gh: GhStandIn) => gh.calls().filter(([group]) => group === "api");

  it("leaves an event unread with no text where the read of its output fails, reads it no more at a read within the rest wait, and again at the first read of the pull request a rest wait later (P6, P8)", async () => {
    const w = await watched({ prRestPollMs: 1500 }, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    });
    await until(() => (apiCalls(w.gh).length === 1 ? true : undefined), "the first read of the output");
    expect(w.inStore()?.failedChecks).toEqual([buildEvent(w.at, 7, "unread")]);
    // The hello reads the pull request again within the rest wait.
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "build" });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe('Owlery has not read the text of the failed check "build" yet.');
    // A wait that measures time on purpose: a read of the output the hello's read owed would call gh within it.
    await pause(300, "no read of the output within the rest wait");
    expect(apiCalls(w.gh)).toHaveLength(1);
    expect(existsSync(join(w.runDir, "check-output", "1"))).toBe(false);
    w.gh.answer("checks", { out: buildRuns("Tests failed", null) });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the event whose output is kept");
    const calls = w.gh.calls();
    const second = calls.findIndex((call, index) => index > 1 && call[0] === "api");
    expect(calls.slice(0, 2)).toEqual([VIEW, checksCall(w.at, "build")]);
    expect(calls.slice(2, second)).toEqual([VIEW, VIEW]);
    expect(calls.slice(second)).toEqual([checksCall(w.at, "build")]);
  });

  it("starts no second read of an output under way at a later read that owes it, and keeps nothing where the event cleared while gh was asked (P5, P6)", async () => {
    const w = await watched({ prRestPollMs: 300 }, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      // The read of the output is held until the case lets it go.
      gh.answer("checks", { held: true });
    });
    await until(() => (w.gh.heldBy(2) !== null ? true : undefined), "the read of the output, held");
    // Two reads of the pull request, each a rest wait after the one before, owe the output again while its read is held.
    await until(() => (w.gh.calls().filter(([group]) => group === "pr").length >= 3 ? true : undefined), "two reads of the pull request after the first");
    expect(apiCalls(w.gh)).toHaveLength(1);
    // The check passes while gh is asked: the event clears, and the answer let go keeps nothing.
    w.answer([run("build", "COMPLETED", "SUCCESS")]);
    await until(() => (w.inStore()?.checks === "passed" ? true : undefined), "the read of the check passed");
    w.gh.answer("checks", { out: buildRuns("Tests failed", null) });
    w.gh.release("checks");
    // A wait that measures time on purpose: the read let go would keep its text within it.
    await pause(300, "nothing kept once the read is let go");
    expect(w.inStore()).toMatchObject({ number: 1, state: "open", checks: "passed" });
    expect(w.inStore()).not.toHaveProperty("failedChecks");
    expect(existsSync(join(w.runDir, "check-output", "1"))).toBe(false);
    expect(apiCalls(w.gh)).toHaveLength(1);
  });

  /** The address GitHub gives the second run of the check `build` at one head, which the `run` above does not link to. */
  const LATER = "https://github.com/owner/project/runs/build-2";
  /** The one check run of `build` GitHub's REST answer lists at the address given, with the output's title. */
  const runAt = (link: string, title: string) => JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: link, html_url: null, app: null, output: { title, summary: null, text: null, annotations_count: 0 } }] });
  /** The folder of the texts kept of the first work item's events, and its files. */
  const textsOf = (w: { runDir: string }) => (existsSync(join(w.runDir, "check-output", "1")) ? readdirSync(join(w.runDir, "check-output", "1")) : []);

  it("makes a later run of a check that failed again at the same head between two reads a new event with its own time, removes the earlier run's text at once, and answers a readCheckOutput with the later run's text once it is read (#1441 S1)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at, prRestPollMs: 300 }, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: runAt("https://github.com/owner/project/runs/build", "First attempt") });
    });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the first run's event whose output is kept");
    expect(textsOf(w)).toHaveLength(1);
    // The check ran again and failed again at the same head, with an address of its own; the read of its output fails first.
    clock.at = 9;
    w.gh.answer("checks", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    w.answer([{ ...run("build", "COMPLETED", "FAILURE"), detailsUrl: LATER }]);
    const later = await until(() => (w.inStore()?.failedChecks?.[0]?.link === LATER ? w.inStore() : undefined), "the later run's event");
    expect(later?.failedChecks).toEqual([{ name: "build", link: LATER, head: w.at, since: 9, output: "unread" }]);
    expect(textsOf(w)).toEqual([]);
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "build" });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe('Owlery has not read the text of the failed check "build" yet.');
    w.gh.answer("checks", { out: runAt(LATER, "Second attempt") });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the later run's event whose output is kept");
    c.send({ type: "readCheckOutput", requestId: 2, workItemId: 1, name: "build" });
    expect(await c.message("checkOutput", (m) => m.requestId === 2)).toMatchObject({ name: "build", head: w.at, since: 9, text: "Second attempt", cut: false });
  });

  it("keeps nothing of the earlier run's output read that ends after the later run's event was stored, and starts the later run's read without waiting for it (#1441 S3)", async () => {
    const clock = { at: 7 };
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const w = await watched({ now: () => clock.at }, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { held: true });
    });
    await until(() => (w.gh.heldBy(2) !== null ? true : undefined), "the read of the first run's output, held");
    // The later run's event is stored while that read is held, and its own read starts, and fails.
    clock.at = 9;
    w.gh.answer("checks", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    w.answer([{ ...run("build", "COMPLETED", "FAILURE"), detailsUrl: LATER }]);
    // The hello reads the pull request again, and the rest wait is too long for any read but that one.
    const c = await client(w.url);
    await c.message("ready");
    await until(() => (checksCalls(w.gh).length === 2 ? true : undefined), "the read of the later run's output, begun while the first run's is held");
    // The later run's read has failed once the daemon logs it, so it has read its answer before the case changes it.
    await until(() => (logged.mock.calls.some(([line]) => String(line).includes("was not read: ")) ? true : undefined), "the later run's read, which failed");
    expect(w.inStore()?.failedChecks).toEqual([{ name: "build", link: LATER, head: w.at, since: 9, output: "unread" }]);
    // The first run's read ends with a text.
    w.gh.answer("checks", { out: runAt("https://github.com/owner/project/runs/build", "First attempt") });
    w.gh.release("checks");
    // A wait that measures time on purpose: the read let go would keep its text within it.
    await pause(300, "nothing kept of the first run once its read is let go");
    expect(w.inStore()?.failedChecks).toEqual([{ name: "build", link: LATER, head: w.at, since: 9, output: "unread" }]);
    expect(textsOf(w)).toEqual([]);
    logged.mockRestore();
  });

  it("forgets the try of an event's output that failed once the event is gone, so the same run failing again at the head is read at once and not after the rest wait (#1441)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    });
    await until(() => (apiCalls(w.gh).length === 1 ? true : undefined), "the read of the output, which fails");
    // The check passes, and then fails again at the same address: a new event whose read the rest wait of the first does not hold back.
    const c = await client(w.url);
    await c.message("ready");
    w.answer([run("build", "COMPLETED", "SUCCESS")]);
    c.send({ type: "readLists", requestId: 1 });
    await until(() => (w.inStore()?.checks === "passed" ? true : undefined), "the read of the check passed");
    w.gh.answer("checks", { out: buildRuns("Tests failed", null) });
    w.answer([run("build", "COMPLETED", "FAILURE")]);
    c.send({ type: "readLists", requestId: 2 });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the new event whose output is kept");
  });

  /** The starts GitHub gives two posts of a commit status, or two runs of a check, one after the other. */
  const EARLIER = "2026-12-18T01:37:29Z";
  const POSTED_AGAIN = "2026-12-18T03:00:46Z";
  /** The one page a service's commit status `probe` links at every post. */
  const PROBE_PAGE = "https://ci.example/probe";

  it("makes a commit status posted failed again at the same head and the same address between two reads a new event with its own start and time, removes the earlier post's text at once, and answers a readCheckOutput with the later post's description once it is read (#1475 S1)", async () => {
    const clock = { at: 7 };
    const probe = (startedAt: string) => ({ __typename: "StatusContext", context: "probe", state: "FAILURE", targetUrl: PROBE_PAGE, startedAt });
    const posted = (description: string) => ({ out: JSON.stringify({ state: "failure", statuses: [{ context: "probe", description, target_url: PROBE_PAGE }] }) });
    const w = await watched({ now: () => clock.at, prRestPollMs: 300 }, {}, null, ({ gh, answer }) => {
      answer([probe(EARLIER)]);
      gh.answer("checks", { out: JSON.stringify({ check_runs: [] }) });
      gh.answer("status", posted("attempt 1"));
    });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the first post's event whose output is kept");
    expect(w.inStore()?.failedChecks).toEqual([{ name: "probe", link: PROBE_PAGE, startedAt: EARLIER, head: w.at, since: 7, output: "kept", title: "attempt 1" }]);
    expect(textsOf(w)).toHaveLength(1);
    // The service posts the status failed again at the same head with the same page; the read of its text fails first.
    clock.at = 9;
    w.gh.answer("status", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    w.answer([probe(POSTED_AGAIN)]);
    const later = await until(() => (w.inStore()?.failedChecks?.[0]?.startedAt === POSTED_AGAIN ? w.inStore() : undefined), "the later post's event");
    expect(later?.failedChecks).toEqual([{ name: "probe", link: PROBE_PAGE, startedAt: POSTED_AGAIN, head: w.at, since: 9, output: "unread" }]);
    expect(textsOf(w)).toEqual([]);
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "probe" });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe('Owlery has not read the text of the failed check "probe" yet.');
    w.gh.answer("status", posted("attempt 2"));
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the later post's event whose output is kept");
    c.send({ type: "readCheckOutput", requestId: 2, workItemId: 1, name: "probe" });
    expect(await c.message("checkOutput", (m) => m.requestId === 2)).toMatchObject({ name: "probe", head: w.at, since: 9, text: "attempt 2", cut: false });
  });

  it("gives an event a daemon of an earlier build stored, with no start, the start of its run at the first read, keeping its time, its kept text and its hand with no read of its output, and keeps them across a restart whose read lists the same run (#1475 S3, S4)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at }, {}, null, ({ answer, base, worktree }) => {
      const at = git(worktree, "rev-parse", "HEAD").trim();
      const file = join(base, "run", "repositories.json");
      const stores = JSON.parse(readFileSync(file, "utf8")) as { workItems: { pullRequest: PullRequest | null }[] }[];
      stores[0]!.workItems[0]!.pullRequest!.failedChecks = [{ ...buildEvent(at, 3, "kept"), taken: 2 } as FailedCheck];
      writeFileSync(file, JSON.stringify(stores));
      mkdirSync(join(base, "run", "check-output", "1"), { recursive: true });
      writeFileSync(join(base, "run", "check-output", "1", outputFileName({ name: "build", head: at })), "Tests failed\n");
      answer([{ ...run("build", "COMPLETED", "FAILURE"), startedAt: EARLIER }]);
    });
    const taken = { ...buildEvent(w.at, 3, "kept"), taken: 2, startedAt: EARLIER };
    const read = await until(() => (w.inStore()?.failedChecks?.[0]?.startedAt === EARLIER ? w.inStore() : undefined), "the first read, which gives the event its start");
    expect(read?.failedChecks).toEqual([taken]);
    expect(read?.list).toEqual([{ name: "build", state: "failed", link: "https://github.com/owner/project/runs/build", startedAt: EARLIER }]);
    expect(textsOf(w)).toHaveLength(1);
    clock.at = 50;
    await w.restart();
    const again = await until(() => (w.inStore()?.readAt === 50 ? w.inStore() : undefined), "the read at the new daemon's start");
    expect(again?.failedChecks).toEqual([taken]);
    expect(textsOf(w)).toHaveLength(1);
    expect(w.gh.calls()).toEqual([VIEW, VIEW]);
  });

  it("reads the output of the check inspection a workflow posted with no log asked, stores it kept with its title and the newest run of the check beside the pull request, sends both in the lists, keeps both across a restart, and lets the newest run go at a read that lists none (#1387 S2, S6, S8, H1, H2)", async () => {
    const clock = { at: 7 };
    const posted = "https://github.com/owner/project/runs/153371347421";
    const title = "Inspection of the Owl Chain lapsed: the branch or its base changed after b61c80d";
    const failedPost = { __typename: "CheckRun", name: "inspection", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: posted, workflowName: "check", startedAt: EARLIER };
    const w = await watched({ now: () => clock.at }, {}, null, ({ gh, answer }) => {
      answer([failedPost, run("records", "COMPLETED", "SUCCESS")]);
      gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 153371347421, name: "inspection", details_url: posted, html_url: posted, app: { slug: "github-actions" }, output: { title, summary: "What the check refuses:\n- gaps.md names no one", text: null, annotations_count: 0 } }] }) });
    });
    const event = { name: "inspection", link: posted, startedAt: EARLIER, head: w.at, since: 7, output: "kept", title };
    const kept = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the posted check's event whose output is kept");
    expect(kept?.failedChecks).toEqual([event]);
    expect(kept?.inspectionCheck).toEqual({ state: "failed", link: posted });
    // The read asked GitHub for the check run alone, and for no log of a run that is no job.
    expect(w.gh.calls()).toEqual([VIEW, checksCall(w.at, "inspection")]);
    const c = await client(w.url);
    await c.message("ready");
    const sent = await c.until(() => (pullRequestIn(c)?.failedChecks?.[0]?.title === title ? pullRequestIn(c) : undefined));
    expect(sent?.inspectionCheck).toEqual({ state: "failed", link: posted });
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "inspection" });
    expect(await c.message("checkOutput", (m) => m.requestId === 1)).toMatchObject({ name: "inspection", head: w.at, text: `${title}\n\nWhat the check refuses:\n- gaps.md names no one`, cut: false });
    clock.at = 50;
    const { url } = await w.restart();
    const again = await until(() => (w.inStore()?.readAt === 50 ? w.inStore() : undefined), "the read at the new daemon's start");
    expect([again?.failedChecks, again?.inspectionCheck]).toEqual([[event], { state: "failed", link: posted }]);
    // The output was read once, before the restart.
    expect(w.gh.calls().filter(([group]) => group !== "pr")).toEqual([checksCall(w.at, "inspection")]);
    // A read that lists no run of the check stores none of it.
    w.answer([run("records", "COMPLETED", "SUCCESS")]);
    const d = await client(url);
    await d.message("ready");
    d.send({ type: "readLists", requestId: 2 });
    const passed = await until(() => (w.inStore()?.checks === "passed" ? w.inStore() : undefined), "the read that lists no run of inspection");
    expect(passed).not.toHaveProperty("inspectionCheck");
    expect(passed).not.toHaveProperty("failedChecks");
  });

  it("stores an event for each check failed at the head of a pull request the look found, and reads its output (P3, P4)", async () => {
    const w = await watched({ prPollMs: 60_000 }, { pullRequest: null }, null, ({ gh, answer, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: buildRuns("Tests failed", null) });
    });
    const found = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the found pull request's event whose output is kept");
    expect(found).toMatchObject({ number: 1, head: w.at, pushed: "", checks: "failed", failedChecks: [buildEvent(w.at, 7, "kept")] });
    expect(w.gh.calls()).toEqual([["pr", "list", ...LIST_ARGS], VIEW, checksCall(w.at, "build")]);
  });

  it.each([
    ["the open pull request the work item stored", undefined],
    ["one the look finds", null],
  ])("reads %s, the output of its failed check and what others wrote on it where the worktree's folder is gone, with gh in the repository's folder (#1837's A14)", async (_, pullRequest) => {
    const w = await watched({ prPollMs: 60_000 }, pullRequest === null ? { pullRequest } : {}, null, ({ gh, answer, repo, base, branch, worktree }) => {
      bareRemote(base, repo);
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
      gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false }]) });
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: buildRuns("Tests failed", null) });
      rmSync(worktree, { recursive: true });
    });
    const read = await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? w.inStore() : undefined), "the event whose output is kept");
    expect(read).toMatchObject({ number: 1, state: "open", checks: "failed", failure: null });
    await until(() => (w.gh.commentReads().length === 1 ? true : undefined), "the comments read");
  });

  it("ends at its close a read of an output under way, and leaves the event unread with no text (P6)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { held: true });
    });
    await until(() => (w.gh.heldBy(2) !== null ? true : undefined), "the read of the output, held");
    const pid = w.gh.heldBy(2);
    await w.d.close();
    expect(runs(pid!)).toBe(false);
    expect(w.inStore()?.failedChecks).toEqual([buildEvent(w.at, 7, "unread")]);
    expect(existsSync(join(w.runDir, "check-output", "1"))).toBe(false);
  });

  it("keeps the end of a failed step's log that passes what one call of gh keeps, where the failure stands (H3)", async () => {
    const last = "FAIL test/a.test.ts\n";
    const w = await watched({}, {}, null, ({ gh, answer }) => {
      answer([run("build", "COMPLETED", "FAILURE")]);
      gh.answer("checks", { out: buildRuns("Tests failed") });
      // A stream keeps the piece that passes the bound whole, so the log passes it by more than a piece.
      gh.answer("log", { out: `${"x".repeat(PRINTED_CHARS + 1024 * 1024)}\n${last}` });
    });
    await until(() => (w.inStore()?.failedChecks?.[0]?.output === "kept" ? true : undefined), "the event whose output is kept");
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "readCheckOutput", requestId: 1, workItemId: 1, name: "build" });
    const kept = await c.message("checkOutput", (m) => m.requestId === 1);
    expect(kept.text.slice(-last.length)).toBe(last);
    expect(kept.cut).toBe(true);
  });

  /** The checks named `check1` and on, as many as given, each failed at the head. */
  const failedChecks = (count: number) => Array.from({ length: count }, (_, index) => run(`check${String(index + 1)}`, "COMPLETED", "FAILURE"));
  /** The calls of the check runs the reads of the outputs made, one at each read's start. */
  const checksCalls = (gh: GhStandIn) => apiCalls(gh).filter(([, call = ""]) => call.includes("/check-runs?"));

  it("reads at most 4 outputs at once, and starts none of those left once the daemon closed (P6, P8)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const w = await watched({}, {}, null, ({ gh, answer }) => {
        answer(failedChecks(5));
        gh.answer("checks", { hangs: true });
      });
      await until(() => (checksCalls(w.gh).length === 4 ? true : undefined), "four reads of outputs under way");
      // A wait that measures time on purpose: a fifth read would start within it.
      await pause(300, "no fifth read while four run");
      expect(checksCalls(w.gh)).toHaveLength(4);
      await w.d.close();
      // A wait that measures time on purpose: a read started at the close would end within it, its call refused, and log so.
      await pause(200, "no read started at the close");
      expect(checksCalls(w.gh)).toHaveLength(4);
      expect(error.mock.calls.filter(([line]) => String(line).includes('"check5"'))).toEqual([]);
      expect(w.inStore()?.failedChecks?.map(({ output }) => output)).toEqual(["unread", "unread", "unread", "unread", "unread"]);
    } finally {
      error.mockRestore();
    }
  });

  it("reads every output a read owes, the ones past 4 as earlier reads end, and each once (P4, P8)", async () => {
    const w = await watched({}, {}, null, ({ answer }) => answer(failedChecks(6)));
    const read = await until(() => (w.inStore()?.failedChecks?.every(({ output }) => output === "none") === true ? w.inStore() : undefined), "every event's output read");
    expect(read?.failedChecks).toHaveLength(6);
    expect(checksCalls(w.gh)).toHaveLength(6);
  });

  /** How many reads of outputs the log says failed, of the lines a case's spy on `console.error` took. */
  const failedReads = (lines: readonly unknown[][]) => lines.filter(([line]) => String(line).includes("was not read")).length;

  it("reads each output once where hellos read the pull request again while outputs wait behind the bound, and tries none that failed again within the rest wait (P6, P8)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const w = await watched({}, {}, null, ({ gh, answer }) => {
        answer(failedChecks(8));
        // Each read of an output fails after a second, so the last four wait while the first four run.
        gh.answer("checks", { err: "HTTP 502", exit: 1, seconds: 1 });
      });
      await until(() => (checksCalls(w.gh).length === 4 ? true : undefined), "four reads of outputs under way");
      // Each hello reads the pull request at once, which owes again every output whose read has not started.
      for (const reads of [2, 3]) {
        const c = await client(w.url);
        await c.message("ready");
        await until(() => (w.gh.calls().filter(([group]) => group === "pr").length >= reads ? true : undefined), "the hello's read of the pull request");
      }
      await until(() => (failedReads(error.mock.calls) >= 8 ? true : undefined), "every output's read failed");
      // A wait that measures time on purpose: a second read of an output owed twice would start within it, as the read before it ends.
      await pause(500, "no second read of an output");
      expect(checksCalls(w.gh)).toHaveLength(8);
      expect(w.inStore()?.failedChecks?.every(({ output }) => output === "unread")).toBe(true);
    } finally {
      error.mockRestore();
    }
  });

  it("reads no output again that its read gave while a later read owed it behind the bound (P6, P8)", async () => {
    const w = await watched({ prRestPollMs: 300 }, {}, null, ({ gh, answer }) => {
      answer(failedChecks(4));
      // Each read of an output takes two seconds, so the reads of the pull request each rest wait owe the four outputs again while their reads fill the four places.
      gh.answer("checks", { out: '{"total_count":0,"check_runs":[]}', seconds: 2 });
    });
    await until(() => (checksCalls(w.gh).length === 4 ? true : undefined), "four reads of outputs under way");
    await until(() => (w.gh.calls().filter(([group]) => group === "pr").length >= 2 ? true : undefined), "a read of the pull request a rest wait later");
    await until(() => (w.inStore()?.failedChecks?.every(({ output }) => output === "none") === true ? true : undefined), "every event's output read");
    // A wait that measures time on purpose: a read of an output owed again would start within it, as the reads before it end.
    await pause(300, "no second read of an output");
    expect(checksCalls(w.gh)).toHaveLength(4);
  });

  it("stores a read of the pull request whose call of gh spans the store of an output's read, with the output that read gave, and reads the pull request no sooner again, where the call succeeds and where it fails (P8)", async () => {
    for (const fails of [false, true]) {
      const w = await watched({}, {}, null, ({ gh, answer }) => {
        answer(failedChecks(1));
        gh.answer("checks", { out: '{"total_count":0,"check_runs":[]}', seconds: 1 });
      });
      await until(() => (checksCalls(w.gh).length === 1 ? true : undefined), "the read of the output under way");
      // The hello's read takes two seconds, so the output's store lands while gh is asked. It gives a draft, or a failure, which only its store shows.
      if (fails) w.gh.answer("view", { err: "HTTP 502", exit: 1, seconds: 2 });
      else w.answer(failedChecks(1), { isDraft: true }, 2);
      const c = await client(w.url);
      await c.message("ready");
      await until(() => (w.inStore()?.failedChecks?.every(({ output }) => output === "none") === true ? true : undefined), "the output read");
      await until(() => ((fails ? w.inStore()?.failure : w.inStore()?.draft) ? true : undefined), "the hello's read in the store", { read: () => w.inStore() });
      // A wait that measures time on purpose: a read that set no next read would be followed at once by another.
      await pause(500, "no further read of the pull request");
      expect(w.gh.calls().filter(([group]) => group === "pr"), String(fails)).toHaveLength(2);
      expect(w.inStore()?.failedChecks?.map(({ output }) => output), String(fails)).toEqual(["none"]);
      expect(w.inStore(), String(fails)).toMatchObject(fails ? { draft: false, failure: "gh pr view exited with code 1: HTTP 502" } : { draft: true, failure: null });
    }
  });

  it("stores nothing of a read under way for a work item archived while gh read it, and keeps the pull request it stored", async () => {
    const w = await watched({}, {}, null, ({ gh }) => gh.answer("view", { held: true }));
    await until(() => (w.gh.heldBy(1) !== null ? true : undefined), "the read at the daemon's start, held");
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "archiveWorkItem", requestId: 1, id: 1, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    // The read let go lists a check failed, which a store would show.
    w.answer([run("build", "COMPLETED", "FAILURE")]);
    w.gh.release("view");
    // A wait that measures time on purpose: the read let go would store the pull request within it.
    await pause(300, "no store once the read is let go");
    expect(w.inStore()).toEqual(w.stored);
  });

  it("reads no output whose event a later read cleared while it waited behind the bound (P5, P8)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const w = await watched({}, {}, null, ({ gh, answer }) => {
        answer(failedChecks(5));
        // Each read of an output fails after two seconds, so the fifth waits while the first four run, and the hello below reads the pull request within them.
        gh.answer("checks", { err: "HTTP 502", exit: 1, seconds: 2 });
      });
      await until(() => (checksCalls(w.gh).length === 4 ? true : undefined), "four reads of outputs under way");
      // Every check passes, so the hello's read clears every event, the fifth's among them.
      w.answer(failedChecks(5).map(({ name }) => run(name, "COMPLETED", "SUCCESS")));
      const c = await client(w.url);
      await c.message("ready");
      await until(() => (w.inStore()?.checks === "passed" ? true : undefined), "the read of the checks passed");
      await until(() => (failedReads(error.mock.calls) >= 4 ? true : undefined), "the end of the first four reads");
      // A wait that measures time on purpose: the fifth output's read would start within it, as the reads before it end.
      await pause(300, "no read of the cleared event's output");
      expect(checksCalls(w.gh)).toHaveLength(4);
      expect(w.inStore()).not.toHaveProperty("failedChecks");
    } finally {
      error.mockRestore();
    }
  });

  /** The work item's pull request as the inbox just before the client's answer to its request 1 lists it, and that answer: a read of a failed check's output can send the lists again after it. */
  const answered = (c: Awaited<ReturnType<typeof client>>) => {
    const at = c.messages.findIndex((m) => "requestId" in m && m.requestId === 1);
    const [inbox, last] = c.messages.slice(at - 1, at + 1);
    return { before: inbox?.type === "inbox" ? inbox.workItems[0]?.pullRequest : inbox?.type, last };
  };

  it("reads the pull request again at a `readLists` with one gh pr view, though its next read is a minute off, and answers with what that call gave once it ended", async () => {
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
    // The read of the failed check's output follows the answer, and is no read of the pull request.
    expect(w.gh.calls().filter(([group]) => group === "pr")).toEqual([VIEW, VIEW, VIEW]);
    expect(answered(c)).toMatchObject({ before: { checks: "failed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("answers a `readLists` once `listsWaitMs` has passed where gh has not answered, with the pull request as the last read gave it", async () => {
    // No limit of the daemon ends the call before the case has read that its stand-in ran.
    const w = await watched({ listsWaitMs: 300, githubLimitMs: CASE_MS });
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
    // The stand-in notes its call only once it runs, which on a loaded machine can be after the answer (#1812). The pull request's next timed read is a minute off, past the bound of this wait, so the third call is the request's.
    await until(() => (w.gh.calls().length >= 3 ? true : undefined), "the `readLists`'s call of gh");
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
    // The daemon has taken the `readLists` once it answered what the same client sent after it, and gh is still asked.
    await settled(c);
    w.gh.answer("view", { held: true });
    w.gh.release("view");
    await c.until(() => (w.gh.calls().length === 2 ? true : undefined));
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    w.gh.release("view");
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toHaveLength(2);
    expect(answered(c)).toMatchObject({ before: { checks: "passed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("ends at its close the watch's call of gh under way and waits for it: the close resolves once the call's process is gone, nothing comes into the stand-in's folder after it, and the read it ended stores nothing", async () => {
    // The call, the read at the daemon's start, is held until the case lets it go, which it never does, so only the close can end it.
    const w = await watched({}, {}, null, ({ gh }) => gh.answer("view", { held: true }));
    const c = await client(w.url);
    await c.message("ready");
    await c.until(() => (w.gh.calls().length === 1 ? true : undefined));
    const pid = w.gh.heldBy(1);
    expect(pid === null ? null : runs(pid)).toBe(true);
    await w.d.close();
    expect(runs(pid!)).toBe(false);
    // The read whose call the close ended keeps no sentence of why it failed.
    expect(w.inStore()).toEqual(w.stored);
    // A call that outlived the close would take its release, removing the file the release writes, and answer.
    w.gh.release("view");
    // A wait that measures time on purpose: such a call polls for its release every 20 ms, and would take it within it.
    await pause(300, "no call takes the release");
    expect(existsSync(join(dirname(w.gh.gh[0]), "released-view"))).toBe(true);
    expect(w.gh.calls()).toHaveLength(1);
  });
});

describe("the watch's rewrite of the body of a pull request the look found", () => {
  /** The work item `Cleared work` once its chain cleared, its pull request stage stopped with no gh on its PATH, so it stores no pull request and its branch never left the Mac. */
  const clearedWork = world(() => stageWorld("cleared"));

  it("lists the branch's open pull requests under the name the remote holds the branch under, where the person pushed it under another name, sets aside a fork's pull request of that name as the look does, names that branch where it lists two of the repository's, and rewrites the body for its cleared head once it lists one beside the fork's (#1435 round 1 finding 1, round 2 finding 1)", async () => {
    // The look reads again 200 ms after the start's, which found the branch not pushed.
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100, prRestPollMs: 200 });
    const { worktree } = stood.workItems[0]!;
    const at = head(worktree);
    // A fork's pull request of the same branch name stands open beside the work item's in every answer: the look sets it aside, and so does the list of the branch's open pull requests, which counts the repository's own and the one the watch follows.
    const listed = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefName: "cleared-elsewhere", isCrossRepository: fork, headRefOid: at, body: "" });
    const own = { ...listed(1, false), url: PULL_REQUEST_URL };
    stood.gh.answer("list", { out: JSON.stringify([listed(3, true), own]) });
    // The look's adoption reads the pull request with gh pr view, which is held until a second pull request of the repository stands open, so the look adopts the one and the watch's list that follows the view lists both.
    stood.gh.answer("view", { held: true });
    git(worktree, "push", "--quiet", "-u", "origin", "HEAD:refs/heads/cleared-elsewhere");
    await stood.c.until(() => (stood.gh.calls().some((call, index) => call[1] === "view" && stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    stood.gh.answer("list", { out: JSON.stringify([listed(3, true), own, listed(2, false)]) });
    stood.gh.release("view");
    const says = await stood.c.until(() => stood.c.workItem(1)?.pullRequest?.rewriteFailure);
    expect(says).toBe(`Owlery did not rewrite the pull request's body for its head on GitHub, \`${at.slice(0, 7)}\`: GitHub lists 2 open pull requests of the branch \`cleared-elsewhere\`, and Owlery rewrites the body only where it lists one.`);
    // The repository's second pull request closes, and the next read rewrites the body while the fork's stays open.
    stood.gh.answer("list", { out: JSON.stringify([listed(3, true), own]) });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === at ? true : undefined));
    expect(stood.c.workItem(1)?.pullRequest).not.toHaveProperty("rewriteFailure");
    expect([...new Set(stood.gh.calls().filter((call) => call[1] === "list" && call[2] === "--head").map((call) => call[3]))]).toEqual(["cleared-elsewhere"]);
  });
});
