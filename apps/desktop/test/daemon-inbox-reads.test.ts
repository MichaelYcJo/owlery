// layer: daemon
// What the daemon reads for its clients' lists and keeps of their look
// (`src/daemon/daemon-clients.ts`), where no pane starts: the counts read at a
// hello and not while no client is connected, the lists a client asks for
// again with `readLists`, a client that left before its `ready`, and the last
// look a client is given or not given. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent or a pane: a work
// item stands in the store before its daemon starts, or its creation names
// no kind of pane (`daemon-creation-no-pane.test.ts`). The cases of the
// inbox that read a pane stand in `daemon-inbox.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { ASLEEP, UNSET, cleanups, daemon, client, watchedGit, heldGit, READ_OF_THE_BRANCHES, runFolderWithWorkItem, branchedByRename, settled } from "./daemon-run";
import { type Inbox, START, repository, commit, inboxes, looked, lookNow } from "./daemon-inbox-cases";
import { pause } from "./waits";

describe("the inbox", () => {
  it("reads no count while no client is connected, and reads them at the next hello, so its `ready` carries the commits made meanwhile", async () => {
    const { repo, root, base } = repository();
    // The wait is long, so that the first run of the watched git, which the system checks, ends inside it.
    const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 20, readyWaitMs: 5000 });
    const first = await client(url);
    await first.message("ready");
    // The creation names no kind of pane, so it opens none (`daemon-creation-no-pane.test.ts`).
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Unwatched", cols: 80, rows: 24 });
    const { workItem } = await first.message("workItemCreated");
    first.socket.close();
    // A read that began before the daemon saw the close runs its git in series and may count on after it, under load for longer than any fixed wait (issue #291). No message tells of its end, so the case reads the daemon's own fields by name, which the typecheck reads: once no client is connected no read begins, and the one under way is waited for.
    await first.until(() => (d["clients"].size === 0 ? true : undefined));
    await d["readingCommits"];
    const watched = watchedGit(base);
    commit(workItem.worktree, "one.txt");
    expect(watched.calls("commit")).toBe(1);
    // A wait that measures time on purpose: it holds ten intervals and more with nobody connected.
    await pause(200, "ten intervals with nobody connected");
    expect(watched.calls("rev-list")).toBe(0);
    const second = await client(url);
    expect((await second.message("ready")).workItems[0]?.newCommits).toBe(1);
  });

  it("reads the counts between two hellos at most once per interval, and tells the other clients, in an inbox, of a count a hello's read changed", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 5000 });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Read once", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so a read of the commit makes none.
    const workItem = await branchedByRename(first, (await first.message("workItemCreated")).workItem, 2);
    first.messages.length = 0;
    commit(workItem.worktree, "one.txt");
    // A wait that measures time on purpose: the interval is not over within it, so nothing reads the commit.
    await pause(300, "a span inside the interval");
    // No inbox: the interval is not over, so nothing read the commit.
    expect(inboxes(first)).toEqual([]);
    const second = await client(url);
    expect((await second.message("ready")).workItems[0]?.newCommits).toBe(1);
    await first.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    // A wait that measures time on purpose: an inbox for the count would have come within it.
    await pause(100, "no inbox for the count");
    // The client that said hello has the count in its `ready`, and is sent no inbox for it, before or after.
    expect(second.messages.map((m) => m.type)).toEqual(["ready"]);
  });

  it("sends `ready` with the counts it holds where the read takes longer than its wait, and the read's counts in an inbox after it", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Slow to count");
    // Each git call waits half a second, ten times the daemon's wait; a count reads the base's ref, then counts.
    watchedGit(made.base, 0.5);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 50, commitPollMs: 60_000 });
    const c = await client(url);
    // A daemon that just started holds no count.
    expect((await c.message("ready")).workItems[0]?.newCommits).toBeNull();
    expect((await c.message("inbox")).workItems[0]?.newCommits).toBe(1);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
  });

  /** The lists as the newest `ready` or `inbox` a client got holds them. */
  const listsIn = (c: { messages: ServerMessage[] }) => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Inbox | undefined;
    return newest && { sessions: newest.sessions, repositories: newest.repositories, workItems: newest.workItems, archived: newest.archived, releases: newest.releases };
  };

  it("answers a `readLists` with the lists in an inbox to the client that asked alone, though nothing changed, and then `done`, with no wait where no pull request is watched", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Asked again");
    // An answer that waited for the bound on the pull requests would come after the case's wait for `done`.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, listsWaitMs: 60_000 });
    const c = await client(url);
    const other = await client(url);
    await other.message("ready");
    await c.until(() => (listsIn(c)?.workItems[0]?.newCommits === 1 ? true : undefined));
    const lists = listsIn(c);
    const [from, otherFrom] = [c.messages.length, other.messages.length];
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect(c.messages.slice(from)).toEqual([{ type: "inbox", ...lists }, { type: "done", requestId: 1 }]);
    // A wait that measures time on purpose: an inbox for the other client would have come within it.
    await pause(100, "no inbox for the other client");
    expect(other.messages.slice(otherFrom)).toEqual([]);
  });

  it("reads git again for a `readLists` once the read under way has ended, so its answer holds a commit made while that read ran", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Read again");
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 50, commitPollMs: 60_000 });
    // The hello's read has read the branch's head and its counts, in the one process that does (`branch-since-base.ts#readBranches`), and is handed them at the release, so it holds no commit made meanwhile.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES, true);
    const c = await client(url);
    expect((await c.message("ready")).workItems[0]?.newCommits).toBeNull();
    await c.until(() => (held.waiting() ? true : undefined));
    commit(workItem.worktree, "two.txt");
    c.send({ type: "readLists", requestId: 1 });
    // The daemon has taken the `readLists` once it answered what the same client sent after it, and the read is still held.
    await settled(c);
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    const answer = c.messages.at(-2) as Inbox;
    expect([answer.type, answer.workItems[0]?.newCommits]).toEqual(["inbox", 2]);
  });

  it("waits at its close for the read of git under way, so a case that removes its repository once the close has ended leaves no git at work there", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Read at the close");
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000 });
    // The hello's read waits at the read of the branch's head and its counts until the release.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    const c = await client(url);
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that does not wait for the read resolves well within it.
    await pause(300, "a close that waits for no read");
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("answers a `readLists` whose read throws with an `error` that says why, and sends no inbox", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Unread");
    let fails = false;
    // The clock is read for each work item's record in the pass, so a clock that throws fails the read.
    const now = (): number => {
      if (fails) throw new Error("the clock cannot be read.");
      return Date.now();
    };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, now });
    const c = await client(url);
    await c.until(() => (listsIn(c)?.workItems[0]?.newCommits === 1 ? true : undefined));
    fails = true;
    const from = c.messages.length;
    c.send({ type: "readLists", requestId: 1 });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "The work items were not read again: the clock cannot be read." });
    // A wait that measures time on purpose: a message beyond the error would have come within it.
    await pause(100, "no message beyond the error");
    expect(c.messages.slice(from).map((m) => m.type)).toEqual(["error"]);
  });

  it("handles nothing of a client that left before its `ready`: a pane it asked for is not started", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Left early");
    // The read takes long enough for the client to ask and leave before it ends, and the wait is longer still.
    const watched = watchedGit(made.base, 0.2);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 5000 });
    const c = await client(url);
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    c.socket.close();
    await c.until(() => c.closed());
    watched.stop();
    // The hello of the next client is answered after the read the first one started.
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems[0]?.newCommits).toBe(1);
    expect(ready.sessions).toEqual([]);
    expect(c.messages).toEqual([]);
  });
});

describe("the last look", () => {
  it("gives a client no look where no client ever sent `looked`", async () => {
    const { url } = await daemon();
    expect((await (await client(url)).message("ready")).lastLook).toBeNull();
    expect(await lookNow(url)).toBeNull();
  });

  it("tells a client of the look only in its `ready`: a `looked` is answered with nothing and sent to nobody", async () => {
    const { url } = await daemon();
    const one = await client(url);
    const other = await client(url);
    await one.message("ready");
    await other.message("ready");
    await looked(one);
    expect(one.messages.map((m) => m.type)).toEqual(["ready", "error"]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready"]);
  });

  it("handles what a client sends after its hello only once its `ready` is sent: a look sent at once is taken after the counts were read, and is not the look that `ready` carries", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Looked at early");
    // The read takes long enough for both messages to arrive before it ends, and the wait is longer still.
    watchedGit(made.base, 0.2);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 5000, now: () => 1234 });
    const c = await client(url);
    c.send({ type: "looked" });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 7, workItemId: 999 });
    const ready = await c.message("ready");
    expect(ready.lastLook).toBeNull();
    expect(ready.workItems[0]?.newCommits).toBe(1);
    await c.message("error", (m) => m.requestId === 7);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "error"]);
    // The look holds the work item as it is sent, the commit read at the hello among it, and the head read with no inspection, and keeps nothing of the issue it was picked from.
    expect(await lookNow(url)).toEqual({ at: 1234, sessions: [], workItems: [{ ...workItem, repoId: 1, repoName: "project", ...UNSET, decisions: [], questions: [], unread: [], aheadOfBase: 1, behindBase: 0, newCommits: 1, commits: [expect.objectContaining({ subject: "one" })], changes: { files: 0, added: 0, removed: 0, list: [] }, inspection: null, state: ASLEEP }] });
  });

  it("stays up and holds the look where its run folder cannot be written, and says so in its log", async () => {
    const { base } = repository();
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const { url } = await daemon({ runDir: join(base, "removed"), now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    await looked(c);
    expect(await lookNow(url)).toEqual({ at: 1234, sessions: [], workItems: [] });
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the last look was not written: /)]);
  });
});
