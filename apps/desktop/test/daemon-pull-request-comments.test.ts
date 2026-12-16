// layer: daemon
// The comments reads of the followed pull requests
// (`src/daemon/daemon-pull-request-comments.ts`): when a read of the watch
// owes one, the events and texts a read stores, the person's set aside, a
// restart, a read that fails or is ended, and the bound of reads at once.
// Each daemon runs on the fake adapter, on a temporary repository, with a
// stand-in for `gh`, so no case reaches GitHub, and no case starts an agent.
// What a read's answer gives, read from values, stands in
// `pull-request-comments.test.ts`, the events across reads in
// `comment-events.test.ts` and the texts in `comment-texts.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { COMMENTS_READS_AT_ONCE, type CommentsReads, PullRequestCommentsSubject, commentsDue } from "../src/daemon/daemon-pull-request-comments";
import { VIEW_FIELDS } from "../src/daemon/github";
import { commentsArgs } from "../src/daemon/pull-request-comments";
import type { CommentEvent, PullRequest } from "../src/shared/protocol-github";
import type { ServerMessage } from "../src/shared/protocol";
import { COMMENTS_CALL, type GhStandIn, PULL_REQUEST_URL, ghStandIn } from "./chain-run";
import { cleanups, client, daemon } from "./daemon-run";
import { branchedWorktree, git, runs, temporaryRepository } from "./repositories";
import { pause, until } from "./waits";

describe("when a read of the watch owes a comments read", () => {
  const REST = 300_000;
  const AT = "https://github.com/owner/project/pull/1";
  const done = (more: Partial<CommentsReads> = {}): CommentsReads => ({ url: AT, updatedAt: "2026-12-16T09:00:00Z", began: 1_000_000, failed: false, ...more });

  it("owes one at this daemon's first read of the pull request, whatever the view gave, and at the first read of another pull request of the work item, as one the look found or a press opened (C11, C12)", () => {
    expect(commentsDue(undefined, AT, "2026-12-16T09:00:00Z", 1_000_000, REST)).toBe(true);
    expect(commentsDue(undefined, AT, null, 1_000_000, REST)).toBe(true);
    expect(commentsDue(done(), "https://github.com/owner/project/pull/2", "2026-12-16T09:00:00Z", 1_000_001, REST)).toBe(true);
    expect(commentsDue(done(), "https://github.com/owner/project/pull/2", null, 1_000_001, REST)).toBe(true);
  });

  it("owes one where the view's `updatedAt` differs from the last read that succeeded, and none where it is the same, however long ago that read was (C12)", () => {
    expect(commentsDue(done(), AT, "2026-12-16T09:05:00Z", 1_000_001, REST)).toBe(true);
    expect(commentsDue(done(), AT, "2026-12-16T09:00:00Z", 1_000_000 + 10 * REST, REST)).toBe(false);
  });

  it("owes one after a read that failed, or where the view gave no `updatedAt`, only the rest wait or longer after the last read began (C12, C13)", () => {
    for (const last of [done({ failed: true }), done()]) {
      const updatedAt = last.failed ? "2026-12-16T09:05:00Z" : null;
      expect(commentsDue(last, AT, updatedAt, 1_000_000 + REST - 1, REST), JSON.stringify(last)).toBe(false);
      expect(commentsDue(last, AT, updatedAt, 1_000_000 + REST, REST), JSON.stringify(last)).toBe(true);
    }
  });
});

const HEAD = "c".repeat(40);
const person = (login: string) => ({ __typename: "User", login });
const said = (id: number, login: string, body: string, at = "2026-12-16T09:03:00Z") => ({ databaseId: id, url: `${PULL_REQUEST_URL}#issuecomment-${String(id)}`, body, createdAt: at, author: person(login) });
const reviewed = (id: number, login: string, state: string, body: string, at = "2026-12-16T09:01:00Z") => ({ databaseId: id, url: `${PULL_REQUEST_URL}#pullrequestreview-${String(id)}`, body, state, submittedAt: at, author: person(login) });
const noted = (id: number, login: string, body: string, at = "2026-12-16T09:02:00Z") => ({
  isResolved: false,
  isOutdated: false,
  path: "src/a.ts",
  line: 6,
  startLine: 4,
  originalLine: 6,
  originalStartLine: 4,
  diffSide: "RIGHT",
  subjectType: "LINE",
  comments: { nodes: [{ databaseId: id, url: `${PULL_REQUEST_URL}#discussion_r${String(id)}`, body, createdAt: at, diffHunk: "@@ -1 +1 @@", commit: { oid: HEAD }, originalCommit: { oid: HEAD }, author: person(login) }] },
});
/** What the stand-in prints for the comments read: the viewer `me`, the `updatedAt` given, and the nodes given. */
const written = (updatedAt: string, conversation: unknown[], reviews: unknown[] = [], threads: unknown[] = []) => JSON.stringify({ data: { viewer: { login: "me" }, repository: { pullRequest: { updatedAt, comments: { nodes: conversation }, reviews: { nodes: reviews }, reviewThreads: { nodes: threads } } } } });

/** The events the default writing gives: lee's request for changes and comment on lines, and dana's conversation comment, the viewer's own comment left out, each first read at `since`. */
const events = (since: number): CommentEvent[] => [
  { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, written: "2026-12-16T09:01:00Z", since, words: true, taken: null },
  { kind: "line", id: 2, author: "lee", bot: false, review: null, place: { path: "src/a.ts", lines: { first: 4, last: 6 }, side: "new", commit: HEAD, outdated: false, resolved: false }, url: `${PULL_REQUEST_URL}#discussion_r2`, written: "2026-12-16T09:02:00Z", since, words: true, taken: null },
  { kind: "conversation", id: 3, author: "dana", bot: false, review: null, place: null, url: `${PULL_REQUEST_URL}#issuecomment-3`, written: "2026-12-16T09:03:00Z", since, words: true, taken: null },
];
/** The default writing, as the stand-in prints it at the `updatedAt` given. */
const WRITING = (updatedAt: string) => written(updatedAt, [said(3, "dana", "Could you split this?"), said(4, "me", "Mine.")], [reviewed(1, "lee", "CHANGES_REQUESTED", "Please rename it.")], [noted(2, "lee", "Why a loop here?")]);
const TEXTS = [
  { kind: "review", id: 1, text: "Please rename it." },
  { kind: "line", id: 2, text: "Why a loop here?" },
  { kind: "conversation", id: 3, text: "Could you split this?" },
];

describe("the comments reads of a daemon", () => {
  const VIEW = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
  const COMMENTS_READ = ["api", "graphql", ...commentsArgs(PULL_REQUEST_URL, 1)];

  /** The pull request the store in the run folder holds for the work item, read from its file with no client. */
  const storedIn = (runDir: string): PullRequest | null | undefined => {
    const value = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] } | { workItems: { pullRequest: PullRequest | null }[] }[];
    return (Array.isArray(value) ? value : value.repositories)[0]?.workItems[0]?.pullRequest;
  };

  /**
   * A daemon whose store holds one work item with an open pull request whose
   * checks passed, a stand-in for gh whose view gives the `updatedAt` the case
   * sets, a read every minute unless the case names another wait, and no
   * client. `before` is called before the daemon starts, so the read at its
   * start takes the answers it sets.
   */
  async function watched(options: Partial<DaemonOptions> = {}, before: (gh: GhStandIn, view: (updatedAt: string | null) => void) => void = () => undefined) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const place = await branchedWorktree({ folder: made.repo, title: "Watched", root: made.root });
    const at = git(place.worktree, "rev-parse", "HEAD").trim();
    const stored: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    const item = { id: 1, title: "Watched", branch: place.branch, worktree: place.worktree, createdAt: 1, baseCommit: place.baseCommit, baseBranch: place.baseBranch ?? null, pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: stored };
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify([{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [item] }]));
    const gh = ghStandIn(cleanups, made.base);
    const view = (updatedAt: string | null): void => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], ...(updatedAt === null ? {} : { updatedAt }) }) });
    view("2026-12-16T09:10:00Z");
    gh.answer(COMMENTS_CALL, { out: WRITING("2026-12-16T09:10:00Z") });
    before(gh, view);
    const given: Partial<DaemonOptions> = { runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7, ...options };
    const { daemon: d, url } = await daemon(given);
    const restart = async () => {
      await d.close();
      return daemon(given);
    };
    return { d, url, gh, view, runDir, stored, inStore: () => storedIn(runDir), restart };
  }

  /** The work item's pull request as the newest lists a client got carry it. */
  const listed = (c: Awaited<ReturnType<typeof client>>): PullRequest | null | undefined => (c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined)?.workItems[0]?.pullRequest;

  /** Has the client ask for the lists, which reads every followed pull request again at once, and waits for the read's answer. */
  const readAgain = async (c: Awaited<ReturnType<typeof client>>, requestId: number): Promise<void> => {
    c.send({ type: "readLists", requestId });
    await c.message("done", (m) => m.requestId === requestId);
  };

  it("stores what other logins wrote as events at the daemon's clock, with one call of gh api graphql that reads, answers a readPullRequestComments with their texts, and reads no comments again while the view's updatedAt stands, starting no session (C1, C6, C12, C14)", async () => {
    const w = await watched();
    const stored = await until(() => w.inStore()?.comments, "the events of the first read");
    expect(stored).toEqual(events(7));
    expect(w.inStore()).toEqual({ ...w.stored, readAt: 7, comments: events(7) });
    const c = await client(w.url);
    expect(listed(await c.message("ready").then(() => c))?.comments).toEqual(events(7));
    c.send({ type: "readPullRequestComments", requestId: 1, workItemId: 1 });
    expect(await c.message("pullRequestComments", (m) => m.requestId === 1)).toEqual({ type: "pullRequestComments", requestId: 1, workItemId: 1, texts: TEXTS });
    // Each later read gives the same updatedAt, so it owes no comments read.
    await readAgain(c, 2);
    await readAgain(c, 3);
    expect(w.gh.commentReads()).toEqual([COMMENTS_READ]);
    for (const call of w.gh.calls()) expect(call).toEqual(VIEW);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    c.send({ type: "readPullRequestComments", requestId: 4, workItemId: 9 });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("Owlery lists no work item 9.");
  });

  it("reads the comments again where the view's updatedAt moved, keeps an event's since and its set aside where GitHub changed its text, takes the new text, and lets an event go with its text where the read no longer gives it (C8, C10, C12)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at });
    await until(() => w.inStore()?.comments, "the events of the first read");
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "setAsidePullRequestComments", requestId: 1, workItemId: 1, events: [{ kind: "review", id: 1 }] });
    await c.message("done", (m) => m.requestId === 1);
    const aside = await c.until(() => (listed(c)?.comments?.[0]?.taken === "set aside" ? listed(c)?.comments : undefined));
    expect(aside).toEqual([{ ...events(7)[0], taken: "set aside" }, ...events(7).slice(1)]);
    // GitHub changed the review's text and the conversation comment is gone, which moved the pull request's updatedAt.
    clock.at = 8;
    w.view("2026-12-16T09:20:00Z");
    w.gh.answer(COMMENTS_CALL, { out: written("2026-12-16T09:20:00Z", [], [reviewed(1, "lee", "CHANGES_REQUESTED", "Please rename it to `total`.")], [noted(2, "lee", "Why a loop here?")]) });
    await readAgain(c, 2);
    // The comments read comes after the read's answer, and sends the lists itself.
    const after = await c.until(() => (listed(c)?.comments?.length === 2 ? listed(c)?.comments : undefined));
    expect(w.inStore()?.comments).toEqual(after);
    expect(after).toEqual([{ ...events(7)[0], taken: "set aside" }, events(7)[1]]);
    expect(w.gh.commentReads()).toHaveLength(2);
    // The lists carry no text, so the client is told that the review's text changed.
    expect(c.messages.filter((m) => m.type === "pullRequestCommentsChanged")).toEqual([{ type: "pullRequestCommentsChanged", workItemId: 1 }]);
    c.send({ type: "readPullRequestComments", requestId: 3, workItemId: 1 });
    expect((await c.message("pullRequestComments", (m) => m.requestId === 3)).texts).toEqual([
      { kind: "review", id: 1, text: "Please rename it to `total`." },
      { kind: "line", id: 2, text: "Why a loop here?" },
    ]);
    expect(readdirSync(join(w.runDir, "comment-texts", "1")).sort()).toEqual(["line-2.json", "review-1.json"]);
    // A set aside the daemon refuses changes nothing.
    c.send({ type: "setAsidePullRequestComments", requestId: 4, workItemId: 1, events: [{ kind: "conversation", id: 3 }] });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("The pull request of work item 1 holds no comment of the conversation 3.");
    c.send({ type: "setAsidePullRequestComments", requestId: 5, workItemId: 9, events: [{ kind: "review", id: 1 }] });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("Owlery lists no work item 9.");
    expect(w.inStore()?.comments).toEqual(after);
  });

  it("keeps each event with its since and its set aside, and its text, across a restart, the new daemon makes one comments read at its first read, and the texts go with the work item (C11)", async () => {
    const clock = { at: 7 };
    const w = await watched({ now: () => clock.at });
    await until(() => w.inStore()?.comments, "the events of the first read");
    const c = await client(w.url);
    await c.message("ready");
    c.send({ type: "setAsidePullRequestComments", requestId: 1, workItemId: 1, events: [{ kind: "line", id: 2 }] });
    await c.message("done", (m) => m.requestId === 1);
    clock.at = 50;
    const { url } = await w.restart();
    await until(() => (w.gh.commentReads().length === 2 ? true : undefined), "the comments read of the new daemon's first read");
    const second = await client(url);
    await second.message("ready");
    await readAgain(second, 2);
    expect(w.inStore()?.comments).toEqual([events(7)[0], { ...events(7)[1], taken: "set aside" }, events(7)[2]]);
    second.send({ type: "readPullRequestComments", requestId: 3, workItemId: 1 });
    expect((await second.message("pullRequestComments", (m) => m.requestId === 3)).texts).toEqual(TEXTS);
    expect(w.gh.commentReads()).toHaveLength(2);
    second.send({ type: "readLoss", requestId: 4, id: 1 });
    const loss = await second.message("workItemLoss", (m) => m.requestId === 4);
    second.send({ type: "deleteWorkItem", requestId: 5, id: 1, stamp: loss.loss.stamp, force: true, running: { panes: [], headless: [] } });
    await second.message("done", (m) => m.requestId === 5);
    expect(existsSync(join(w.runDir, "comment-texts", "1"))).toBe(false);
  });

  it("stores a read of the watch whose call of gh spans a set aside, with the set aside and what the read gave (C11)", async () => {
    const w = await watched();
    await until(() => w.inStore()?.comments, "the events of the first read");
    const c = await client(w.url);
    await c.message("ready");
    const views = w.gh.calls().length;
    // The next read gives a draft, which only its store shows, and is held while the person sets the review aside.
    w.gh.answer("view", { held: true, out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: true, headRefOid: w.stored.head, baseRefName: "main", mergedAt: null, statusCheckRollup: [], updatedAt: "2026-12-16T09:10:00Z" }) });
    c.send({ type: "readLists", requestId: 1 });
    await until(() => (w.gh.calls().length === views + 1 ? true : undefined), "the held read of the watch");
    c.send({ type: "setAsidePullRequestComments", requestId: 2, workItemId: 1, events: [{ kind: "review", id: 1 }] });
    await c.message("done", (m) => m.requestId === 2);
    w.gh.release("view");
    await c.message("done", (m) => m.requestId === 1);
    const stored = await until(() => (w.inStore()?.draft === true ? w.inStore() : undefined), "the held read's store");
    expect(stored?.comments).toEqual([{ ...events(7)[0], taken: "set aside" }, ...events(7).slice(1)]);
  });

  it("leaves the stored events as they were where a comments read fails, says why in the log, and reads again only a rest wait after it began, though the updatedAt moved (C12, C13)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const w = await watched({ prRestPollMs: 5000 });
      await until(() => w.inStore()?.comments, "the events of the first read");
      const c = await client(w.url);
      await c.message("ready");
      w.view("2026-12-16T09:20:00Z");
      w.gh.answer(COMMENTS_CALL, { err: "HTTP 502: Bad Gateway", exit: 1 });
      await readAgain(c, 1);
      await until(() => (error.mock.calls.some(([line]) => String(line).startsWith("the comments of pull request #1 of work item 1 were not read: gh api graphql exited with code 1: HTTP 502")) ? true : undefined), "the log of the failed read");
      expect(w.inStore()?.comments).toEqual(events(7));
      expect(w.gh.commentReads()).toHaveLength(2);
      // A read within the rest wait owes no comments read, though the updatedAt is not the one the last read that succeeded gave.
      await readAgain(c, 2);
      expect(w.gh.commentReads()).toHaveLength(2);
      w.gh.answer(COMMENTS_CALL, { out: WRITING("2026-12-16T09:20:00Z") });
      // A wait that measures time on purpose: the rest wait after the failed read, which a read after it owes a comments read at.
      await pause(5100, "the rest wait after the failed read");
      await readAgain(c, 3);
      await until(() => (w.gh.commentReads().length === 3 ? true : undefined), "the comments read after the rest wait");
    } finally {
      error.mockRestore();
    }
  });

  it("stands a set aside that lands while a comments read is under way after that read stores, and stores nothing of a read under way for a work item archived while gh read it (C11)", async () => {
    const w = await watched();
    await until(() => w.inStore()?.comments, "the events of the first read");
    const c = await client(w.url);
    await c.message("ready");
    // The next read is held while the person sets the line comment aside, and gives a new comment beside the three.
    w.view("2026-12-16T09:20:00Z");
    w.gh.answer(COMMENTS_CALL, { held: true, out: written("2026-12-16T09:20:00Z", [said(3, "dana", "Could you split this?"), said(5, "dana", "And this one.", "2026-12-16T09:19:00Z")], [reviewed(1, "lee", "CHANGES_REQUESTED", "Please rename it.")], [noted(2, "lee", "Why a loop here?")]) });
    await readAgain(c, 1);
    await until(() => (w.gh.commentReads().length === 2 ? true : undefined), "the held comments read");
    c.send({ type: "setAsidePullRequestComments", requestId: 2, workItemId: 1, events: [{ kind: "line", id: 2 }] });
    await c.message("done", (m) => m.requestId === 2);
    w.gh.release(COMMENTS_CALL);
    const after = await until(() => (w.inStore()?.comments?.length === 4 ? w.inStore()?.comments : undefined), "the held read's store");
    expect(after?.map(({ id, taken }) => [id, taken])).toEqual([
      [1, null],
      [2, "set aside"],
      [3, null],
      [5, null],
    ]);
    // The next read is held while the work item is archived, and gives no writing, which a store would show.
    w.view("2026-12-16T09:30:00Z");
    w.gh.answer(COMMENTS_CALL, { held: true, out: written("2026-12-16T09:30:00Z", []) });
    await readAgain(c, 3);
    await until(() => (w.gh.commentReads().length === 3 ? true : undefined), "the second held comments read");
    c.send({ type: "archiveWorkItem", requestId: 4, id: 1, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 4);
    w.gh.release(COMMENTS_CALL);
    // A wait that measures time on purpose: the read let go would store within it.
    await pause(500, "no store once the read is let go");
    expect(w.inStore()?.comments).toEqual(after);
  });

  it("ends at its close a comments read under way and waits for it, and the read stores nothing (C13)", async () => {
    const w = await watched({}, (gh) => gh.answer(COMMENTS_CALL, { held: true, out: WRITING("2026-12-16T09:10:00Z") }));
    await until(() => (w.gh.commentReads().length === 1 ? true : undefined), "the held comments read at the daemon's start");
    await until(() => (w.inStore()?.readAt === 7 ? true : undefined), "the read at the daemon's start stored");
    const held = readdirSync(dirname(w.gh.gh[0])).find((file) => file.startsWith("held-"));
    const pid = held === undefined ? null : Number(readFileSync(join(dirname(w.gh.gh[0]), held), "utf8").trim());
    expect(pid === null ? null : runs(pid)).toBe(true);
    await w.d.close();
    expect(runs(pid!)).toBe(false);
    w.gh.release(COMMENTS_CALL);
    // A wait that measures time on purpose: a call that outlived the close would take its release and answer within it.
    await pause(300, "no call takes the release");
    expect(existsSync(join(dirname(w.gh.gh[0]), `released-${COMMENTS_CALL}`))).toBe(true);
    expect(w.inStore()).not.toHaveProperty("comments");
  });
});

describe("the comments reads at once", () => {
  /** A subject on a store of `count` work items, each with an open pull request of its own, that reads through the stand-in given, with the rest wait given, and keeps the texts in the run folder given or in memory; it counts its stores and its sends of the lists, and keeps each other message it sends every client. */
  function subject(gh: GhStandIn, base: string, count: number, restMs = 60_000, runDir: string | undefined = undefined) {
    const seen = { stores: 0, sends: 0, told: [] as ServerMessage[] };
    const items = new Map<number, { pullRequest: PullRequest | null }>();
    for (let id = 1; id <= count; id++) items.set(id, { pullRequest: { number: id, url: `https://github.com/owner/project/pull/${String(id)}`, state: "open", head: "a", pushed: "a", checks: "none", list: [], listCount: 0, readAt: 1, failure: null } });
    const store = {
      workItem: (id: number) => (items.has(id) ? { item: items.get(id)! } : undefined),
      setWorkItem: (id: number, fields: { pullRequest?: PullRequest | null }) => (seen.stores++, items.set(id, { pullRequest: fields.pullRequest ?? null }), true),
    } as unknown as ConstructorParameters<typeof PullRequestCommentsSubject>[1]["store"];
    const comments = new PullRequestCommentsSubject(runDir, { store, cli: async () => ({ gh: gh.gh, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: base, limitMs: 60_000 }), watched: () => true, now: () => 7, restMs: () => restMs, isClosed: () => false, broadcastInbox: () => void seen.sends++, broadcast: (message) => void seen.told.push(message) });
    cleanups.push(async () => {
      await comments.reading;
    });
    return { comments, items, seen };
  }

  it(`reads at most ${String(COMMENTS_READS_AT_ONCE)} pull requests' comments at once, the next as one ends, owes no second read of a pull request while one is owed or under way, and stores nothing of a read whose pull request the chain's stage replaced meanwhile (C11, C12)`, async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    gh.answer(COMMENTS_CALL, { seconds: 1, out: WRITING("2026-12-16T09:10:00Z") });
    const { comments, items } = subject(gh, made.base, COMMENTS_READS_AT_ONCE + 1);
    for (let id = 1; id <= COMMENTS_READS_AT_ONCE + 1; id++) {
      const pullRequest = items.get(id)!.pullRequest!;
      comments.readStored(id, pullRequest, made.base, null);
      comments.readStored(id, pullRequest, made.base, null);
    }
    comments.readOwed();
    await until(() => (gh.commentReads().length === COMMENTS_READS_AT_ONCE ? true : undefined), "the reads under the bound");
    // The first reads run while a later read of the watch gives the first pull request a newer updatedAt, which owes no second read while its read is under way.
    comments.readStored(1, items.get(1)!.pullRequest!, made.base, "2026-12-16T09:30:00Z");
    // The chain's stage stores the pull request of the second work item again while its read is under way.
    comments.replaced(2);
    expect(gh.commentReads()).toHaveLength(COMMENTS_READS_AT_ONCE);
    await until(() => (gh.commentReads().length === COMMENTS_READS_AT_ONCE + 1 ? true : undefined), "the read past the bound once one ended");
    await until(() => (comments.reading === undefined ? true : undefined), "every read ended");
    expect(gh.commentReads()).toHaveLength(COMMENTS_READS_AT_ONCE + 1);
    // The first four start at once and come to the stand-in in any order; the fifth comes after them.
    const numbers = gh.commentReads().map((args) => args.at(-3));
    expect(numbers.slice(0, COMMENTS_READS_AT_ONCE).sort()).toEqual(["number=1", "number=2", "number=3", "number=4"]);
    expect(numbers.slice(COMMENTS_READS_AT_ONCE)).toEqual(["number=5"]);
    expect(items.get(1)!.pullRequest?.comments).toEqual(events(7));
    expect(items.get(2)!.pullRequest).not.toHaveProperty("comments");
  });

  it("stores nothing and sends no lists where a comments read gives the events the pull request already holds (C12)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    gh.answer(COMMENTS_CALL, { out: WRITING("2026-12-16T09:10:00Z") });
    const { comments, items, seen } = subject(gh, made.base, 1, 0);
    for (const reads of [1, 2]) {
      comments.readStored(1, items.get(1)!.pullRequest!, made.base, null);
      comments.readOwed();
      await until(() => (gh.commentReads().length === reads && comments.reading === undefined ? true : undefined), `comments read ${String(reads)} ended`);
    }
    expect(items.get(1)!.pullRequest?.comments).toEqual(events(7));
    expect(seen).toEqual({ stores: 1, sends: 1, told: [] });
  });

  it("tells every client to read the texts again, storing nothing and sending no lists, where a read gives a new text of an event the pull request holds, and tells nothing of a new event's text (C10, H2)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    gh.answer(COMMENTS_CALL, { out: WRITING("2026-12-16T09:10:00Z") });
    const { comments, items, seen } = subject(gh, made.base, 1, 0);
    const reads = async (count: number): Promise<void> => {
      comments.readStored(1, items.get(1)!.pullRequest!, made.base, null);
      comments.readOwed();
      await until(() => (gh.commentReads().length === count && comments.reading === undefined ? true : undefined), `comments read ${String(count)} ended`);
    };
    await reads(1);
    expect(seen).toEqual({ stores: 1, sends: 1, told: [] });
    // Lee edited the review on GitHub, which changes no field of its event.
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T09:20:00Z", [said(3, "dana", "Could you split this?")], [reviewed(1, "lee", "CHANGES_REQUESTED", "Please rename it to `total`.")], [noted(2, "lee", "Why a loop here?")]) });
    await reads(2);
    expect(seen).toEqual({ stores: 1, sends: 1, told: [{ type: "pullRequestCommentsChanged", workItemId: 1 }] });
    expect(comments.textOf(1, { kind: "review", id: 1 })?.text).toBe("Please rename it to `total`.");
  });

  it("owes a read again where a text's write failed, though GitHub's updatedAt stands, and none once the text is written (C12, C13)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const gh = ghStandIn(cleanups, made.base);
      gh.answer(COMMENTS_CALL, { out: WRITING("2026-12-16T09:10:00Z") });
      // A run folder that is a file holds no folder a text's write could make.
      const runDir = join(made.base, "run");
      writeFileSync(runDir, "");
      const { comments, items } = subject(gh, made.base, 1, 0, runDir);
      const read = async (count: number): Promise<void> => {
        comments.readStored(1, items.get(1)!.pullRequest!, made.base, "2026-12-16T09:10:00Z");
        comments.readOwed();
        await until(() => (comments.reading === undefined && gh.commentReads().length === count ? true : undefined), `comments read ${String(count)} ended`);
      };
      await read(1);
      expect(items.get(1)!.pullRequest?.comments).toEqual(events(7));
      expect(comments.textOf(1, { kind: "review", id: 1 })).toBeNull();
      // The next read of the watch gives the updatedAt the read gave, and still owes one, which writes the texts once the run folder takes them.
      rmSync(runDir);
      mkdirSync(runDir);
      await read(2);
      expect(comments.textOf(1, { kind: "review", id: 1 })?.text).toBe("Please rename it.");
      comments.readStored(1, items.get(1)!.pullRequest!, made.base, "2026-12-16T09:10:00Z");
      comments.readOwed();
      expect(comments.reading).toBeUndefined();
      expect(gh.commentReads()).toHaveLength(2);
    } finally {
      error.mockRestore();
    }
  });
});
