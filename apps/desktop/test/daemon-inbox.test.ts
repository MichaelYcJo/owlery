// layer: pty
// What the daemon sends its clients of their lists (`src/daemon/daemon-clients.ts`):
// the inbox every client is told of a change, the answer before it, a
// pane's end, name and colour, the counts read at a hello, the lists a
// client asks for again, the last look, and the state of each work item's
// line the lists carry (`src/shared/line-state.ts`). Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent. The
// other cases of the group "the inbox" stand in
// `daemon-panes-agent-state.test.ts` and `daemon-reads-branches.test.ts`.
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { HookServer, hookSettings, shellQuote } from "../src/daemon/hooks";
import type { PaneCommand } from "../src/daemon/daemon-panes";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { temporaryRepository } from "./repositories";
import { ASLEEP, TOKEN, NO_MARKS, UNSET, cleanups, daemon, client, watchedGit, heldGit, READ_OF_THE_BRANCHES, runFolderWithWorkItem, branchedByRename, daemonWithWorkItem, paneWorkWorld } from "./daemon-run";
import { stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { type Inbox, START, repository, commit, inboxes, stateOf } from "./daemon-inbox-cases";
import { pause } from "./waits";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the inbox", () => {
  it("tells every client of a work item one of them creates, of a pane one starts, and of a state that changes", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root });
    const one = await client(url);
    await one.message("ready");
    const two = await client(url);
    await two.message("ready");
    one.send({ type: "createWorkItem", requestId: 1, repo, title: "Heard by both", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await one.message("workItemCreated");
    for (const c of [one, two]) {
      const inbox = await c.message("inbox");
      expect(inbox.workItems).toEqual([{ ...workItem, state: ASLEEP }]);
      expect(inbox.sessions).toEqual([session]);
    }
    two.send({ ...START, kind: "shell", requestId: 2, workItemId: workItem.id });
    const second = (await two.message("started")).session;
    for (const c of [one, two]) await c.message("inbox", (m) => m.sessions.some((s) => s.id === second.id));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    for (const c of [one, two]) await c.message("inbox", (m) => stateOf(m, session.id) === "working");
  });

  it("answers the client that asked before it sends the inbox that holds what was asked", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Answered first", kind: "shell", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    await c.message("inbox", (m) => m.sessions.length === 2);
    const order = c.messages.flatMap((m) => (m.type === "workItemCreated" || m.type === "started" || m.type === "inbox" ? [m.type] : []));
    expect(order).toEqual(["workItemCreated", "inbox", "started", "inbox"]);
  });

  it("lists a session that has exited as not alive, with the state it last had, and tells every client", async () => {
    // The pane ends when its input closes or a line arrives, so the case decides when.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "PermissionRequest", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    c.send({ type: "input", id: session.id, data: "go\n" });
    const ended = { id: session.id, kind: "claude", alive: false, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: expect.any(Number), stateText: null, stateTool: null, stateQuestions: null };
    for (const each of [c, bystander]) expect((await each.message("inbox", (m) => m.sessions[0]?.alive === false)).sessions).toEqual([ended]);
  });

  it("closes a pane: its process ends, and the session is in no later list", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'echo "pid=$$."; sleep 30'], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const kept = (await c.message("started", (m) => m.requestId === 1)).session;
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    const closed = (await c.message("started", (m) => m.requestId === 2)).session;
    const pid = await c.until(() => {
      const printed = c.messages.flatMap((m) => (m.type === "output" && m.id === closed.id ? [m.data] : [])).join("");
      const found = /pid=(\d+)\./.exec(printed);
      return found ? Number(found[1]) : undefined;
    });
    expect(() => process.kill(pid, 0)).not.toThrow();

    bystander.send({ type: "close", id: closed.id });
    for (const each of [c, bystander]) {
      const inbox = await each.message("inbox", (m) => !m.sessions.some((s) => s.id === closed.id));
      expect(inbox.sessions).toEqual([kept]);
    }
    await c.until(() => {
      try {
        process.kill(pid, 0);
        return undefined;
      } catch {
        return true;
      }
    });
    expect((await (await client(url)).message("ready")).sessions).toEqual([kept]);
    // A wait that measures time on purpose: the pane is gone from the lists, so nothing says later that it ended: no `exit` within it, and no exit line in its output.
    await pause(200, "no exit of a pane gone from the lists");
    expect(c.messages.filter((m) => m.type === "exit")).toEqual([]);
    expect(c.messages.filter((m) => m.type === "output" && m.data.includes("process exited"))).toEqual([]);
    expect(inboxes(c).at(-1)?.sessions).toEqual([kept]);
  });

  it("closes a pane whose process has already ended, taking it off the lists", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    c.send({ type: "close", id: session.id });
    await c.until(() => (inboxes(c).at(-1)?.sessions.length === 0 ? true : undefined));
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  /** The daemon's answer to the request `requestId`, `done` or `error`. */
  const answerTo = (c: { messages: ServerMessage[]; until: <T>(found: () => T | undefined) => Promise<T> }, requestId: number) => c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));

  it("names and colours a pane's tab at `setPane`, answering `done` before the inbox that carries both to every client, leaves a field the message does not hold as it is, and keeps both through the end of the pane's process and in a later client's `ready`", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    expect(session).toMatchObject(NO_MARKS);
    const marked = (m: Inbox) => m.sessions.find((s) => s.id === session.id);

    c.send({ type: "setPane", requestId: 2, id: session.id, name: "build", colour: "blue" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const carried = await c.message("inbox", (m) => marked(m)?.name === "build");
    expect(c.messages.indexOf(carried)).toBeGreaterThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2));
    expect(marked(carried)).toEqual({ ...session, name: "build", colour: "blue" });
    expect(marked(await bystander.message("inbox", (m) => marked(m)?.name === "build"))).toEqual({ ...session, name: "build", colour: "blue" });

    // A message that holds the colour alone leaves the name, and one that holds the name alone leaves the colour.
    c.send({ type: "setPane", requestId: 3, id: session.id, colour: "pink" });
    expect(await answerTo(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.colour === "pink"))).toMatchObject({ name: "build", colour: "pink" });
    c.send({ type: "setPane", requestId: 4, id: session.id, name: "deploy" });
    expect(await answerTo(c, 4)).toEqual({ type: "done", requestId: 4 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.name === "deploy"))).toMatchObject({ name: "deploy", colour: "pink" });

    // The pane's process ends, and its tab keeps what the person gave it until the pane is closed.
    c.send({ type: "input", id: session.id, data: "\n" });
    expect(marked(await c.message("inbox", (m) => marked(m)?.alive === false))).toMatchObject({ alive: false, name: "deploy", colour: "pink" });
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, alive: false, name: "deploy", colour: "pink" }]);
  });

  it("keeps a name at `setPane` without the white space at its ends, takes it off where it is empty, white space alone or null, and takes the colour off where it is null", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    const listed = async () => (await (await client(url)).message("ready")).sessions.find((s) => s.id === session.id);
    const set = async (requestId: number, fields: { name?: string | null; colour?: string | null }) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      expect(await answerTo(c, requestId)).toEqual({ type: "done", requestId });
      return listed();
    };
    expect(await set(2, { name: "  review  ", colour: "green" })).toMatchObject({ name: "review", colour: "green" });
    expect(await set(3, { name: "" })).toMatchObject({ name: null, colour: "green" });
    expect(await set(4, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(5, { name: " \t " })).toMatchObject({ name: null });
    expect(await set(6, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(7, { name: null, colour: null })).toMatchObject(NO_MARKS);
    // A name of the longest length is kept whole once its ends are trimmed.
    expect(await set(8, { name: ` ${"a".repeat(60)} ` })).toMatchObject({ name: "a".repeat(60) });
  });

  it("refuses at `setPane`, with its reason and setting nothing of the message, an id it lists no pane under, a name past 60 characters once trimmed, a colour that is none of the tabs' colours, and a name or a colour of another type", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    c.send({ type: "setPane", requestId: 2, id: session.id, name: "kept", colour: "green" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const before = (await (await client(url)).message("ready")).sessions;
    const refused = async (requestId: number, fields: Record<string, unknown>) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      return ((await answerTo(c, requestId)) as { type: string; message?: string }).message;
    };
    expect(await refused(3, { id: session.id + 100, name: "lost" })).toBe(`No pane ${String(session.id + 100)} is open.`);
    expect(await refused(4, { name: "b".repeat(61), colour: "blue" })).toBe("A pane's name is 60 characters at most.");
    expect(await refused(5, { name: "lost", colour: "orange" })).toBe("A tab's colour is green, blue or pink, or null for none.");
    expect(await refused(6, { name: 7 })).toBe("A pane's name is a text, or null for none.");
    expect(await refused(7, { colour: 1 })).toBe("A tab's colour is green, blue or pink, or null for none.");
    expect((await (await client(url)).message("ready")).sessions).toEqual(before);
    expect(before.find((s) => s.id === session.id)).toMatchObject({ name: "kept", colour: "green" });
  });

  it("reads no count while no client is connected, and reads them at the next hello, so its `ready` carries the commits made meanwhile", async () => {
    const { repo, root, base } = repository();
    // The wait is long, so that the first run of the watched git, which the system checks, ends inside it.
    const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 20, readyWaitMs: 5000 });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Unwatched", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await first.message("workItemCreated");
    first.socket.close();
    // A read that began before the daemon saw the close runs its git in series and may count on after it, under load for longer than any fixed wait (issue #291). No message tells of its end, so the case reads the daemon's own fields by name, which the typecheck reads: once no client is connected no read begins, and the one under way is waited for.
    await first.until(() => (d["clients"].size === 0 ? true : undefined));
    await d["readingCommits"];
    const watched = watchedGit(base);
    commit(workItem.worktree, "one.txt");
    expect(watched.calls("commit")).toBe(1);
    // A wait that measures time on purpose: it holds ten intervals and more with nobody connected, and the pane still alive.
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
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Read once", kind: "shell", cols: 80, rows: 24 });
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

  /** The four lists as the newest `ready` or `inbox` a client got holds them. */
  const listsIn = (c: { messages: ServerMessage[] }) => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Inbox | undefined;
    return newest && { sessions: newest.sessions, repositories: newest.repositories, workItems: newest.workItems, archived: newest.archived };
  };

  it("answers a `readLists` with the four lists in an inbox to the client that asked alone, though nothing changed, and then `done`, with no wait where no pull request is watched", async () => {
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
    // The hello's read waits, at the one process that reads the branch's head and its counts (`branch-since-base.ts#readBranches`), until the release.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    const c = await client(url);
    expect((await c.message("ready")).workItems[0]?.newCommits).toBeNull();
    await c.until(() => (held.waiting() ? true : undefined));
    commit(workItem.worktree, "two.txt");
    c.send({ type: "readLists", requestId: 1 });
    // A wait that measures time on purpose: the `readLists` arrives within it, while the read is held.
    await pause(100, "the readLists's arrival while the read is held");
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
  type Client = Awaited<ReturnType<typeof client>>;
  const stateOf = (m: Extract<ServerMessage, { type: "inbox" }>, id: number) => m.sessions.find((s) => s.id === id)?.state;

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  /**
   * Sends `looked`, which has no answer, and after it a start the daemon
   * refuses: the refusal arrives once the daemon has handled both, and starts nothing.
   */
  let refused = 900;
  async function looked(c: Client): Promise<void> {
    const requestId = refused++;
    c.send({ type: "looked" });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
    await c.message("error", (m) => m.requestId === requestId);
  }

  /** The look a client that says hello now is given. */
  const lookNow = async (url: string) => (await (await client(url)).message("ready")).lastLook;
  /** The state of the line of a work item whose one pane works since 1234, as the lists carried it at the look, which the look keeps. */
  const PANE_WORKS = { is: "working", why: "pane", since: 1234 } as const;
  /** A work item as the look keeps it: without what its records say of the chain, of the issue it was picked from or of the steps left for the person, without the wait of a heavy command, without what a word of the person's waits for, without whether Owlery made its branch, without the stage a pane's session runs, without the work its branch took from another work item's branch, without who plans and who builds it, without how many of its commits are not the records' alone, without its hotfix reading, without when an archive removed its folder and without the ports it holds, which the look does not keep, and with its inspection reading. */
  const asLooked = ({ recorded: _recorded, issue: _issue, steps: _steps, accountId: _accountId, machineWait: _machineWait, wordOwed: _wordOwed, routeOwed: _routeOwed, ownsBranch: _ownsBranch, paneStage: _paneStage, lineComments: _lineComments, took: _took, roles: _roles, skeleton: _skeleton, buildCommits: _built, hotfix: _hotfix, folderRemoved: _folderRemoved, ports: _ports, ...kept }: WorkItem): WorkItem => kept;

  it("gives a client no look where no client ever sent `looked`", async () => {
    const { url } = await daemon();
    expect((await (await client(url)).message("ready")).lastLook).toBeNull();
    expect(await lookNow(url)).toBeNull();
  });

  it("keeps the time and both lists of the moment a client sends `looked`, and gives them to a client that connects afterwards", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root, now: () => 1234 });
    const c = await client(url);
    expect((await c.message("ready")).lastLook).toBeNull();
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Looked at", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    // The agent goes on after the look, and the look stays as it was taken.
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash" });
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const ready = await (await client(url)).message("ready");
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [{ ...asLooked(workItem), state: PANE_WORKS }] });
    expect(ready.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: 1234, stateText: null, stateTool: "Bash", stateQuestions: null }]);
  });

  it("replaces the look with the one of a later `looked`, from whichever client", async () => {
    let clock = 100;
    const { url } = await daemonWithWorkItem(paneWork, { now: () => clock });
    const one = await client(url);
    await one.message("ready");
    await looked(one);
    expect(await lookNow(url)).toEqual({ at: 100, sessions: [], workItems: [expect.objectContaining({ id: 1 })] });
    const two = await client(url);
    await two.message("ready");
    two.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await two.message("started");
    clock = 200;
    await looked(two);
    // The look keeps no account a pane was launched under, no account whose sign-in it runs, and no name or colour of the pane's tab.
    const { accountId: _, signsIn: __, name: ___, colour: ____, ...lookedSession } = session;
    expect(await lookNow(url)).toEqual({ at: 200, sessions: [lookedSession], workItems: [expect.objectContaining({ id: 1 })] });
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

  it("gives after a restart the look taken before it, from a file the user alone can read", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const first = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: fakeAdapter(), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir, worktreesRoot: root, now: () => 1234 });
    const c = await client(`ws://127.0.0.1:${await first.listen(0)}`);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Outlives the daemon", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    first.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    await first.close();
    expect(statSync(join(runDir, "last-look.json")).mode & 0o777).toBe(0o600);

    const { url } = await daemon({ runDir, worktreesRoot: root, now: () => 5678 });
    const ready = await (await client(url)).message("ready");
    // The look keeps the session it was taken with, which the daemon that starts no longer holds.
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [{ ...asLooked(workItem), state: PANE_WORKS }] });
    expect(ready.sessions).toEqual([]);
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

/** The world of a work item whose branch is built and whose chain has not run (`chain-run.ts#stageWorld`), built once for this file. */
const builtWork = world(() => stageWorld("built"));

describe("a work item's line state", { timeout: 60_000 }, () => {
  /**
   * A pane's command that reports its agent's events to the daemon through
   * the hook command Claude Code runs (`hooks.ts#hookSettings`), at a hook
   * server the case wires to the daemon as the daemon's process does: a
   * permission request, then, once a line arrives, a prompt, then nothing.
   */
  async function hookedPanes(): Promise<{ hooks: HookServer; commandFor: (kind: unknown, id: number) => PaneCommand }> {
    const folder = mkdtempSync(join(tmpdir(), "owlery-hooks-"));
    const hooks = await HookServer.listen(join(folder, "hooks.sock"));
    cleanups.push(async () => {
      await hooks.close();
      rmSync(folder, { recursive: true, force: true });
    });
    const settings = hookSettings();
    const told = (event: string, payload: object): string => `printf '%s' ${shellQuote(JSON.stringify({ hook_event_name: event, ...payload }))} | ${settings.hooks[event]?.[0]?.hooks[0]?.command ?? "false"}`;
    const script = `${told("PermissionRequest", { tool_name: "Bash" })}; read line; ${told("UserPromptSubmit", {})}; sleep 30`;
    return { hooks, commandFor: (_kind, id) => ({ command: "/bin/sh", args: ["-c", script], env: { OWLERY_PANE_ID: String(id), OWLERY_HOOK_SOCKET: hooks.socketPath } }) };
  }

  it("sends every work item of `ready` and of each `inbox` with its line's state, as its pane's hook events give it: waiting from the pane's time, then working once the pane works, and an archived work item with its state too", async () => {
    const { hooks, commandFor } = await hookedPanes();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor });
    hooks.onEvent(({ paneId, name, payload }) => d.agentEvent(paneId, name, payload));
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const asked = await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const askedSince = asked.sessions.find((s) => s.id === session.id)?.stateSince ?? null;
    expect(askedSince).toEqual(expect.any(Number));
    expect(asked.workItems.map((w) => w.state)).toEqual([{ is: "waiting", why: "pane", since: askedSince }]);
    const later = await client(url);
    expect((await later.message("ready")).workItems.map((w) => w.state)).toEqual([{ is: "waiting", why: "pane", since: askedSince }]);
    c.send({ type: "input", id: session.id, data: "go\n" });
    const prompted = await later.message("inbox", (m) => stateOf(m, session.id) === "working");
    expect(prompted.workItems.map((w) => w.state)).toEqual([{ is: "working", why: "pane", since: prompted.sessions.find((s) => s.id === session.id)?.stateSince }]);
    c.send({ type: "archiveWorkItem", requestId: 2, id: 1, running: { panes: [session.id], headless: [] } });
    const archived = await c.message("inbox", (m) => m.archived.length === 1);
    expect(archived.workItems).toEqual([]);
    expect(archived.archived.map((w) => w.state)).toEqual([{ is: null, why: null, since: null }]);
  });

  it("gives a work item whose chain runs a stage and whose pane waits the pane's wait, and once the pane works, the stage, from the stage's start", async () => {
    const { hooks, commandFor } = await hookedPanes();
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { d, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: fakeAdapter({ work: () => held }), commandFor });
    // Pushed after the daemon's close, so it runs before it: the stage's session ends before the daemon does.
    cleanups.push(() => release());
    hooks.onEvent(({ paneId, name, payload }) => d.agentEvent(paneId, name, payload));
    const id = workItems[0]!.id;
    expect(await c.startChain(id)).toBe("done");
    const stage = await c.until(() => {
      const newest = c.workItem(id)?.chain?.stages.at(-1);
      return newest?.state === "working" ? newest : undefined;
    });
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: id });
    const { session } = await c.message("started");
    const asked = await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    expect(asked.workItems.find((w) => w.id === id)?.state).toEqual({ is: "waiting", why: "pane", since: asked.sessions.find((s) => s.id === session.id)?.stateSince });
    c.send({ type: "input", id: session.id, data: "go\n" });
    const prompted = await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    expect(prompted.workItems.find((w) => w.id === id)?.chain?.state).toBe("running");
    expect(prompted.workItems.find((w) => w.id === id)?.state).toEqual({ is: "working", why: "stage", since: stage.startedAt });
  });
});
