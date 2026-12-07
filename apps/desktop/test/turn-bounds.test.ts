// layer: pty
// The bounds of a pane's turn (`src/daemon/turn-bounds.ts`) and the source
// `turn` of the Changes tab that reads them. The cases of `TurnBounds` call it
// with snapshots a case settles. The cases of the real path start a `Daemon`
// on the fake adapter, a hook socket wired to it as the daemon's process
// wires it (`hooks.ts#eventsTo`), and panes of a stand-in CLI that run the
// relay of `hooks.ts#hookSettings` as written, with each hook event's JSON
// on its input; they read when the relay ended and what the source `turn`
// answers over the daemon's socket. No case starts `claude`.
import { appendFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { eventsTo, HOOK_WAIT_MS, HookServer, hookSettings } from "../src/daemon/hooks";
import { SNAPSHOT_BOUND_MS, snapshotOverSays, type TurnBoundsOptions, TurnBounds } from "../src/daemon/turn-bounds";
import type { ServerMessage } from "../src/shared/protocol";
import type { PaneCommand } from "../src/daemon/daemon-panes";
import type { DaemonOptions } from "../src/daemon/daemon";
import { cleanups, client, daemon, heldGit, paneWorkWorld } from "./daemon-run";
import { START } from "./daemon-inbox-cases";
import { git } from "./repositories";
import { pause } from "./waits";
import { world } from "./worlds";

/** Snapshots a case settles: each call waits until the case settles it with a tree or fails it with a sentence, or fails at its signal's abort as a git the abort ended does, and keeps that signal; `next` gives the first call of a worktree not settled yet. */
function settled() {
  const calls: { worktree: string; ended: AbortSignal; open: boolean; tree: (name: string) => void; fail: (why: string) => void }[] = [];
  const snapshot = (worktree: string, ended: AbortSignal): Promise<string> =>
    new Promise<string>((resolve, reject) => {
      const call = {
        worktree,
        ended,
        open: true,
        tree: (name: string) => {
          call.open = false;
          resolve(name);
        },
        fail: (why: string) => {
          call.open = false;
          reject(new Error(why));
        },
      };
      calls.push(call);
      ended.addEventListener("abort", () => (call.open ? call.fail("The operation was aborted") : undefined), { once: true });
    });
  const next = (worktree: string) => {
    const found = calls.find((call) => call.open && call.worktree === worktree);
    if (found === undefined) throw new Error(`no snapshot of ${worktree} waits; the calls: ${JSON.stringify(calls)}`);
    return found;
  };
  return { calls, snapshot, next };
}

/** Lets the promises that are ready run. */
const ticks = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A `TurnBounds` on snapshots a case settles, whose panes are named `pane <id>` and whose clock the case moves. */
function bounds(options: Partial<TurnBoundsOptions> = {}) {
  const made = settled();
  const clock = { at: 1000 };
  const turns = new TurnBounds({ snapshot: made.snapshot, nameOf: (id) => `pane ${String(id)}`, now: () => clock.at, ...options });
  return { turns, calls: made.calls, next: made.next, clock };
}

describe("TurnBounds", () => {
  it("writes the snapshots of one worktree one at a time in the order their events came, and those of two worktrees beside each other", async () => {
    const { turns, calls, next } = bounds();
    void turns.started(1, 1, "/a");
    void turns.started(2, 1, "/a");
    void turns.started(3, 2, "/b");
    await ticks();
    expect(calls.map(({ worktree }) => worktree)).toEqual(["/a", "/b"]);
    next("/a").tree("t1");
    await ticks();
    expect(calls.map(({ worktree }) => worktree)).toEqual(["/a", "/b", "/a"]);
    // The end waits for the snapshot before it, and a failed snapshot holds back none after it.
    turns.ended(1, "stop");
    await ticks();
    expect(calls).toHaveLength(3);
    next("/a").fail("git failed");
    await ticks();
    expect(calls.map(({ worktree }) => worktree)).toEqual(["/a", "/b", "/a", "/a"]);
  });

  it("gives the prompt's wait its end once the start snapshot is written or failed, and names a start late where its snapshot came after the hook's wait", async () => {
    const { turns, next, clock } = bounds();
    let first = false;
    void turns.started(1, 1, "/a").then(() => (first = true));
    await ticks();
    expect(first).toBe(false);
    clock.at += HOOK_WAIT_MS;
    next("/a").tree("t1");
    await ticks();
    expect(first).toBe(true);
    turns.ended(1, "stop");
    await ticks();
    next("/a").tree("t2");
    expect(await turns.read(1)).toMatchObject({ info: { lateStart: false } });
    let second = false;
    void turns.started(2, 2, "/b").then(() => (second = true));
    await ticks();
    next("/b").fail("git failed");
    await ticks();
    expect(second).toBe(true);
    const startedAt = clock.at;
    void turns.started(3, 3, "/c");
    await ticks();
    clock.at += HOOK_WAIT_MS + 1;
    next("/c").tree("t3");
    await ticks();
    turns.ended(3, "stop");
    await ticks();
    next("/c").tree("t4");
    expect(await turns.read(3)).toEqual({ info: { paneId: 3, pane: "pane 3", startedAt, endedAt: clock.at, endedBy: "stop", lateStart: true, beside: false }, from: "t3", to: "t4", running: false });
  });

  it("shows the running turn that started last before the last ended turn, takes a snapshot at each read of a running turn, and ends a running turn once", async () => {
    const { turns, calls, next, clock } = bounds();
    expect(await turns.read(1)).toBeNull();
    void turns.started(1, 1, "/a");
    await ticks();
    next("/a").tree("start");
    const running = turns.read(1);
    await ticks();
    next("/a").tree("now");
    expect(await running).toEqual({ info: { paneId: 1, pane: "pane 1", startedAt: 1000, endedAt: null, endedBy: null, lateStart: false, beside: false }, from: "start", to: "now", running: true });
    clock.at = 2000;
    turns.ended(1, "interrupt");
    turns.ended(1, "pane-ended");
    await ticks();
    next("/a").tree("end");
    await ticks();
    expect(calls).toHaveLength(3);
    expect(await turns.read(1)).toMatchObject({ info: { endedAt: 2000, endedBy: "interrupt" }, from: "start", to: "end", running: false });
    // A turn of another pane that starts later is the last turn while it runs.
    clock.at = 3000;
    void turns.started(2, 1, "/a");
    await ticks();
    next("/a").tree("second");
    const again = turns.read(1);
    await ticks();
    next("/a").tree("now again");
    expect(await again).toMatchObject({ info: { paneId: 2, startedAt: 3000, endedAt: null }, from: "second", to: "now again", running: true });
    // Another work item's turns are not this one's.
    expect(await turns.read(2)).toBeNull();
  });

  it("marks the turns of two panes of a work item that overlap beside each other, gives the one that ended last as the last, and marks a turn that ran alone beside none", async () => {
    const { turns, next, clock } = bounds();
    void turns.started(1, 1, "/a");
    void turns.started(2, 1, "/a");
    // Another work item's turn runs beside them and is beside none.
    void turns.started(3, 2, "/b");
    await ticks();
    next("/a").tree("s1");
    next("/b").tree("s3");
    await ticks();
    next("/a").tree("s2");
    clock.at = 2000;
    turns.ended(2, "stop");
    clock.at = 3000;
    turns.ended(1, "failure");
    turns.ended(3, "stop");
    await ticks();
    next("/a").tree("e2");
    next("/b").tree("e3");
    await ticks();
    next("/a").tree("e1");
    expect(await turns.read(1)).toMatchObject({ info: { paneId: 1, endedAt: 3000, endedBy: "failure", beside: true }, from: "s1", to: "e1" });
    expect(await turns.read(2)).toMatchObject({ info: { paneId: 3, beside: false } });
    // A later turn of the first pane that runs alone is beside none.
    void turns.started(1, 1, "/a");
    await ticks();
    next("/a").tree("s4");
    await ticks();
    turns.ended(1, "stop");
    await ticks();
    next("/a").tree("e4");
    expect(await turns.read(1)).toMatchObject({ info: { paneId: 1, beside: false }, from: "s4", to: "e4" });
  });

  it("fails a snapshot past its bound, 30 s where none is given, with a sentence that says so, ends its git, and so ends the prompt's wait, the worktree's queue, a read and the close at the bound", async () => {
    vi.useFakeTimers();
    try {
      const { turns, calls } = bounds();
      let held = true;
      void turns.started(1, 1, "/a").then(() => (held = false));
      await vi.advanceTimersByTimeAsync(SNAPSHOT_BOUND_MS - 1);
      expect([held, calls[0]?.ended.aborted]).toEqual([true, false]);
      await vi.advanceTimersByTimeAsync(1);
      expect([held, calls[0]?.ended.aborted]).toEqual([false, true]);
      turns.ended(1, "stop");
      let written = false;
      void turns.written("/a").then(() => (written = true));
      await vi.advanceTimersByTimeAsync(SNAPSHOT_BOUND_MS);
      expect(written).toBe(true);
      await expect(turns.read(1)).rejects.toThrow(`Owlery could not take the snapshot of the worktree when the turn started, so it cannot read the turn: ${snapshotOverSays(SNAPSHOT_BOUND_MS)}`);
      expect(snapshotOverSays(SNAPSHOT_BOUND_MS)).toBe("Git did not write the snapshot within 30 s, so Owlery ended it.");
      const short = bounds({ boundMs: 50 });
      void short.turns.started(2, 2, "/b");
      await vi.advanceTimersByTimeAsync(0);
      short.next("/b").tree("t1");
      await vi.advanceTimersByTimeAsync(0);
      // A snapshot written within its bound leaves no timer behind it.
      expect(vi.getTimerCount()).toBe(0);
      const reading = short.turns.read(2);
      const refused = expect(reading).rejects.toThrow(`Owlery could not take the snapshot of the worktree when the running turn was read, so it cannot read the turn: ${snapshotOverSays(50)}`);
      await vi.advanceTimersByTimeAsync(50);
      await refused;
      void short.turns.started(3, 3, "/c");
      let closed = false;
      void short.turns.close().then(() => (closed = true));
      await vi.advanceTimersByTimeAsync(49);
      expect(closed).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(closed).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("counts each snapshot's bound from when it was asked for: those queued behind a git that does not end fail at their own bound and start no git, the worktree's queue and the close end within one bound of the ask, a git started late is ended at its own deadline, and the close waits for each git the bound ended", async () => {
    vi.useFakeTimers();
    try {
      const { turns, calls } = bounds({ boundMs: 100 });
      // Three snapshots of one worktree asked for at once: the first's git does not end, and the two behind it wait in the queue.
      void turns.started(1, 1, "/a");
      void turns.started(2, 1, "/a");
      void turns.started(3, 1, "/a");
      let written = false;
      void turns.written("/a").then(() => (written = true));
      let closed = false;
      void turns.close().then(() => (closed = true));
      await vi.advanceTimersByTimeAsync(99);
      expect([written, closed]).toEqual([false, false]);
      await vi.advanceTimersByTimeAsync(1);
      expect([written, closed]).toEqual([true, true]);
      await vi.advanceTimersByTimeAsync(0);
      expect(calls).toHaveLength(1);
      // The turn that started last, pane 3's, is refused with the sentence of its queued start snapshot.
      await expect(turns.read(1)).rejects.toThrow(`when the turn started, so it cannot read the turn: ${snapshotOverSays(100)}`);
      const later = bounds({ boundMs: 100 });
      void later.turns.started(1, 1, "/a");
      await vi.advanceTimersByTimeAsync(60);
      // Asked for at 60 ms behind a git that does not end, so its deadline is 160 ms.
      void later.turns.started(2, 1, "/a");
      await vi.advanceTimersByTimeAsync(40);
      expect(later.calls.map((call) => call.ended.aborted)).toEqual([true, false]);
      await vi.advanceTimersByTimeAsync(59);
      expect(later.calls[1]?.ended.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(later.calls[1]?.ended.aborted).toBe(true);
      // A git that has not ended at its abort holds the close until it ends.
      let gitEnded: (tree: string) => void = () => undefined;
      const stubborn = new TurnBounds({ snapshot: () => new Promise<string>((resolve) => (gitEnded = resolve)), boundMs: 100, nameOf: () => null });
      void stubborn.started(1, 1, "/a");
      let stubbornClosed = false;
      await vi.advanceTimersByTimeAsync(0);
      void stubborn.close().then(() => (stubbornClosed = true));
      await vi.advanceTimersByTimeAsync(200);
      expect(stubbornClosed).toBe(false);
      gitEnded("late");
      await vi.advanceTimersByTimeAsync(0);
      expect(stubbornClosed).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("starts the git of a snapshot waiting in the queue where the wall clock steps past its bound and no time passed on the timers' clock", async () => {
    vi.useFakeTimers();
    try {
      const { turns, calls, next } = bounds({ boundMs: 100 });
      void turns.started(1, 1, "/a");
      await vi.advanceTimersByTimeAsync(0);
      turns.ended(1, "stop");
      // The wall clock alone moves, as a correction of the system's time moves it.
      vi.setSystemTime(Date.now() + 60_000);
      next("/a").tree("s1");
      await vi.advanceTimersByTimeAsync(0);
      expect(calls).toHaveLength(2);
      next("/a").tree("s2");
      await expect(turns.read(1)).resolves.toMatchObject({ from: "s1", to: "s2" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("starts no second turn for a prompt while the pane's turn runs, holds that prompt for nothing, ends nothing for a pane with no turn, and starts nothing once closed", async () => {
    const { turns, calls, next } = bounds();
    void turns.started(1, 1, "/a");
    await ticks();
    let again = false;
    void turns.started(1, 1, "/a").then(() => (again = true));
    await ticks();
    expect(again).toBe(true);
    expect(calls).toHaveLength(1);
    turns.ended(9, "stop");
    await ticks();
    expect(calls).toHaveLength(1);
    // The close waits for the snapshot under way.
    let closed = false;
    const closing = turns.close().then(() => (closed = true));
    await ticks();
    expect(closed).toBe(false);
    next("/a").tree("s1");
    await closing;
    let after = false;
    void turns.started(2, 1, "/a").then(() => (after = true));
    turns.ended(1, "stop");
    await ticks();
    expect(after).toBe(true);
    expect(calls).toHaveLength(1);
  });

  it("refuses a turn whose start or end snapshot failed, and a running turn whose snapshot at the read failed, with a sentence that says which and git's words", async () => {
    const { turns, next } = bounds();
    void turns.started(1, 1, "/a");
    await ticks();
    next("/a").fail("fatal: index file corrupt");
    await expect(turns.read(1)).rejects.toThrow("Owlery could not take the snapshot of the worktree when the turn started, so it cannot read the turn: fatal: index file corrupt");
    void turns.started(2, 2, "/b");
    await ticks();
    next("/b").tree("s2");
    await ticks();
    turns.ended(2, "stop");
    await ticks();
    next("/b").fail("fatal: out of space");
    await expect(turns.read(2)).rejects.toThrow("Owlery could not take the snapshot of the worktree when the turn ended, so it cannot read the turn: fatal: out of space");
    void turns.started(3, 3, "/c");
    await ticks();
    next("/c").tree("s3");
    const running = turns.read(3);
    await ticks();
    next("/c").fail("fatal: unable to write new index file");
    await expect(running).rejects.toThrow("Owlery could not take the snapshot of the worktree when the running turn was read, so it cannot read the turn: fatal: unable to write new index file");
  });
});

/** The world of the real path: a run folder that lists one work item, number 1, with its worktree (`daemon-run.ts#paneWorkWorld`). */
const paneWork = world(paneWorkWorld);

type Answer<K extends ServerMessage["type"]> = Extract<ServerMessage, { type: K }>;

/**
 * A daemon on a copy of the world whose panes are of a stand-in CLI, a hook
 * socket wired to it as the daemon's process wires it, and a client of it.
 * The stand-in reads a line at a time from its terminal: a number `n` runs
 * the relay with `events/<n>.json` on its input and then writes
 * `events/<n>.done`, and `exit` ends its process.
 */
async function hooked(from = paneWork, options: Partial<DaemonOptions> = {}) {
  const { base, root, runDir, workItem } = await from.copy(cleanups);
  const hooks = await HookServer.listen(join(base, "hooks.sock"));
  cleanups.push(() => hooks.close());
  const events = join(base, "events");
  mkdirSync(events);
  const relay = hookSettings().hooks.UserPromptSubmit?.[0]?.hooks[0]?.command ?? "false";
  const script = `while IFS= read -r n; do [ "$n" = exit ] && exit 0; /bin/sh -c "$OWLERY_RELAY" < '${events}'/"$n".json; : > '${events}'/"$n".done; done`;
  const commandFor = (_kind: unknown, id: number): PaneCommand => ({ command: "/bin/sh", args: ["-c", script], env: { OWLERY_PANE_ID: String(id), OWLERY_HOOK_SOCKET: hooks.socketPath, OWLERY_RELAY: relay } });
  const daemonOptions = options;
  const started = async (options: { runDir: string; root: string }) => {
    const { daemon: d, url } = await daemon({ runDir: options.runDir, worktreesRoot: options.root, commandFor, ...daemonOptions });
    hooks.onEvent(eventsTo(d));
    const c = await client(url);
    await c.message("ready");
    return { d, c };
  };
  const { d, c } = await started({ runDir, root });
  let sent = 0;
  let asks = 100;
  const at = { c };
  return {
    base,
    d,
    c,
    runDir,
    root,
    worktree: workItem.worktree,
    /** A daemon in place of the one that ran, on the same run folder: what the hook socket hears goes to it, and `ask` asks it. */
    restarted: async () => {
      await d.close();
      const next = await started({ runDir, root });
      at.c = next.c;
      return next;
    },
    /** Opens a pane of the kind in the work item, and gives its id. */
    open: async (kind: "claude" | "shell" = "claude"): Promise<number> => {
      const requestId = asks++;
      at.c.send({ ...START, kind, requestId, workItemId: 1 });
      return (await at.c.message("started", (m) => m.requestId === requestId)).session.id;
    },
    /** Has the pane run the relay with the event's JSON, and gives the file its stand-in writes once the relay ended. */
    send: (paneId: number, payload: Record<string, unknown>): string => {
      sent += 1;
      writeFileSync(join(events, `${String(sent)}.json`), JSON.stringify(payload));
      at.c.send({ type: "input", id: paneId, data: `${String(sent)}\n` });
      return join(events, `${String(sent)}.done`);
    },
    /** Waits until the relay whose file `send` gave has ended, `ms` at most where the case measures when it ends. */
    ended: (done: string, ms?: number) => at.c.until(() => (existsSync(done) ? true : undefined), ms),
    /** Ends the pane's process. */
    exit: (paneId: number) => at.c.send({ type: "input", id: paneId, data: "exit\n" }),
    /** The answer of a read of the source `turn`, or the error's sentence. */
    turn: async (): Promise<Answer<"diffFiles"> | string> => {
      const requestId = asks++;
      at.c.send({ type: "readDiffFiles", requestId, workItemId: 1, source: { kind: "turn" } });
      const got: ServerMessage = await at.c.until(() => at.c.messages.find((m) => (m.type === "diffFiles" || m.type === "error") && "requestId" in m && m.requestId === requestId));
      return got.type === "error" ? got.message : (got as Answer<"diffFiles">);
    },
    /** Sends a request of an act, and gives its answer: `done`, `started` or `error`. */
    answer: async (message: Record<string, unknown>, requestId: number, ms?: number): Promise<ServerMessage> => {
      at.c.send({ ...message, requestId });
      return at.c.until(() => at.c.messages.find((m) => (m.type === "done" || m.type === "started" || m.type === "error") && "requestId" in m && m.requestId === requestId), ms);
    },
    /** The body of one file of the source `turn`, or the error's sentence. */
    file: async (path: string): Promise<Answer<"diffFile">["body"] | string> => {
      const requestId = asks++;
      at.c.send({ type: "readDiffFile", requestId, workItemId: 1, source: { kind: "turn" }, path });
      const got: ServerMessage = await at.c.until(() => at.c.messages.find((m) => (m.type === "diffFile" || m.type === "error") && "requestId" in m && m.requestId === requestId));
      return got.type === "error" ? got.message : (got as Answer<"diffFile">).body;
    },
  };
}

/** The paths of a source's answer, each with its status, or the error's sentence. */
const pathsOf = (answer: Answer<"diffFiles"> | string): string[] | string => (typeof answer === "string" ? answer : answer.files.map(({ path, status }) => `${status} ${path}`));

const PROMPT = { hook_event_name: "UserPromptSubmit", session_id: "11111111-2222-3333-4444-555555555555", prompt: "Commit a.txt and leave b.txt" };
const STOP = { hook_event_name: "Stop", session_id: PROMPT.session_id, last_assistant_message: "Done." };

describe("the source turn on the real path", () => {
  it("bounds a Claude Code pane's turn by the snapshots its prompt and its Stop write through the relay: the last turn shows the file the agent committed and the one it left changed, and not the file the person changed before the prompt, and shows a running turn as the worktree stands at the request (scenario 6)", async () => {
    const run = await hooked();
    writeFileSync(join(run.worktree, "person.txt"), "the person's own\n");
    const pane = await run.open();
    expect(await run.turn()).toMatchObject({ files: [], sides: { from: "worktree", to: "worktree" }, turn: null });
    await run.ended(run.send(pane, PROMPT));
    // The snapshot's index file stood in the daemon's run folder, and is gone once the tree is written.
    expect(readdirSync(join(run.runDir, "snapshots"))).toEqual([]);
    writeFileSync(join(run.worktree, "a.txt"), "committed\n");
    git(run.worktree, "add", "a.txt");
    git(run.worktree, "commit", "--quiet", "-m", "the agent's commit");
    writeFileSync(join(run.worktree, "b.txt"), "left\n");
    const running = await run.turn();
    expect(pathsOf(running)).toEqual(["added a.txt", "added b.txt"]);
    expect(running).toMatchObject({ source: { kind: "turn" }, sides: { from: { tree: expect.any(String) }, to: "worktree" }, turn: { paneId: pane, pane: "Claude Code", startedAt: expect.any(Number), endedAt: null, endedBy: null, lateStart: false, beside: false } });
    await run.ended(run.send(pane, STOP));
    const ended = await run.turn();
    expect(pathsOf(ended)).toEqual(["added a.txt", "added b.txt"]);
    // The person's change after the turn's end is no part of the turn.
    writeFileSync(join(run.worktree, "after.txt"), "later\n");
    expect(pathsOf(await run.turn())).toEqual(["added a.txt", "added b.txt"]);
    expect(ended).toMatchObject({ sides: { from: { tree: expect.any(String) }, to: { tree: expect.any(String) } }, turn: { paneId: pane, endedAt: expect.any(Number), endedBy: "stop", lateStart: false } });
    expect(await run.file("b.txt")).toEqual({ kind: "text", hunks: [{ header: "@@ -0,0 +1 @@", oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [{ kind: "added", text: "left", old: null, new: 1 }] }] });
    expect(await run.file("person.txt")).toEqual({ kind: "gone" });
  });

  it("holds the prompt's relay until the start snapshot is written, and lets it go at the hook's wait where the snapshot takes longer, with the turn started and its start named late (scenario 7)", async () => {
    const run = await hooked();
    const pane = await run.open();
    mkdirSync(join(run.base, "first"));
    const first = heldGit(join(run.base, "first"), '[ "$1" = write-tree ]');
    const prompted = run.send(pane, PROMPT);
    await run.c.until(() => (first.waiting() ? true : undefined));
    // A wait that measures time on purpose: the fact is that the relay does not end while the start snapshot is held.
    await pause(500, "a relay that did not wait for the start snapshot");
    expect(existsSync(prompted)).toBe(false);
    first.release();
    await run.ended(prompted);
    await run.ended(run.send(pane, STOP));
    expect(await run.turn()).toMatchObject({ turn: { endedBy: "stop", lateStart: false } });
    mkdirSync(join(run.base, "second"));
    const second = heldGit(join(run.base, "second"), '[ "$1" = write-tree ]');
    const late = run.send(pane, PROMPT);
    const sentAt = Date.now();
    await run.c.until(() => (second.waiting() ? true : undefined));
    // The relay ends at the hook's wait while the snapshot is still held. The bound measures that time: an end past the hook's wait and a margin fails here.
    await run.ended(late, HOOK_WAIT_MS + 3000);
    expect(Date.now() - sentAt).toBeGreaterThanOrEqual(HOOK_WAIT_MS - 200);
    second.release();
    expect(await run.turn()).toMatchObject({ turn: { paneId: pane, endedAt: null, lateStart: true } });
  });

  it("closes the daemon only once the snapshot under way is written", async () => {
    const run = await hooked();
    const pane = await run.open();
    mkdirSync(join(run.base, "held"));
    const held = heldGit(join(run.base, "held"), '[ "$1" = write-tree ]');
    run.send(pane, PROMPT);
    await run.c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = run.d.close().then(() => (closed = true));
    // A wait that measures time on purpose: the fact is that the close does not resolve while the snapshot's git runs.
    await pause(300, "a close that did not wait for the snapshot");
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("writes the end snapshot of the turn an archive cuts before the archive removes the folder, refuses the Changes tab of the work item whose folder the archive removed as a worktree that is gone, and reads the cut turn again once the restore puts the folder back", async () => {
    const run = await hooked();
    const pane = await run.open();
    await run.ended(run.send(pane, PROMPT));
    writeFileSync(join(run.worktree, "b.txt"), "left\n");
    run.c.send({ type: "planArchive", requestId: 70, id: 1 });
    const plan = await run.c.message("archivePlan", (m) => m.requestId === 70);
    mkdirSync(join(run.base, "held"));
    const held = heldGit(join(run.base, "held"), '[ "$1" = write-tree ]');
    const archived = run.answer({ type: "archiveWorkItem", id: 1, running: { panes: [pane], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } }, 71);
    // The archive ends the pane, whose turn ends with it, and its end snapshot's git is held.
    await run.c.until(() => (held.waiting() ? true : undefined));
    // A wait that measures time on purpose: the fact is that the folder stands while the end snapshot is under way.
    await pause(500, "an archive that did not wait for the end snapshot");
    expect(existsSync(run.worktree)).toBe(true);
    held.release();
    expect(await archived).toMatchObject({ type: "done" });
    expect(existsSync(run.worktree)).toBe(false);
    expect(await run.turn()).toBe(`The worktree ${run.worktree} is gone, so Owlery cannot read its changes.`);
    run.c.send({ type: "planRestore", requestId: 72, id: 1 });
    const restore = await run.c.message("restorePlan", (m) => m.requestId === 72);
    expect(await run.answer({ type: "restoreWorkItem", id: 1, stamp: restore.stamp, setupCommand: restore.setupCommand, cols: 80, rows: 24 }, 73)).toMatchObject({ type: expect.stringMatching(/^(done|started)$/u) });
    await run.c.until(() => (existsSync(join(run.worktree, "b.txt")) ? true : undefined));
    const cut = await run.turn();
    expect(cut).toMatchObject({ turn: { paneId: pane, endedBy: "pane-ended" } });
    expect(pathsOf(cut)).toEqual(["added b.txt"]);
  });

  it("fails the end snapshot of the turn an archive cuts at the snapshot's bound where its git does not end, so the archive removes the folder and answers, and the cut turn read after the restore is refused with the sentence of a snapshot that failed", async () => {
    const run = await hooked(paneWork, { snapshotBoundMs: 1000 });
    const pane = await run.open();
    await run.ended(run.send(pane, PROMPT));
    run.c.send({ type: "planArchive", requestId: 80, id: 1 });
    const plan = await run.c.message("archivePlan", (m) => m.requestId === 80);
    mkdirSync(join(run.base, "held"));
    const held = heldGit(join(run.base, "held"), '[ "$1" = write-tree ]');
    const archived = run.answer({ type: "archiveWorkItem", id: 1, running: { panes: [pane], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } }, 81, 6000);
    await run.c.until(() => (held.waiting() ? true : undefined));
    // The end snapshot's git stays held: the archive answers at the bound all the same, and the bound ended that git.
    expect(await archived).toMatchObject({ type: "done" });
    expect(existsSync(run.worktree)).toBe(false);
    await run.c.until(() => (held.running() ? undefined : true));
    held.release();
    run.c.send({ type: "planRestore", requestId: 82, id: 1 });
    const restore = await run.c.message("restorePlan", (m) => m.requestId === 82);
    expect(await run.answer({ type: "restoreWorkItem", id: 1, stamp: restore.stamp, setupCommand: restore.setupCommand, cols: 80, rows: 24 }, 83)).toMatchObject({ type: expect.stringMatching(/^(done|started)$/u) });
    await run.c.until(() => (existsSync(run.worktree) ? true : undefined));
    expect(await run.turn()).toBe(`Owlery could not take the snapshot of the worktree when the turn ended, so it cannot read the turn: ${snapshotOverSays(1000)}`);
  });

  it("lets the prompt's relay go at the snapshot's bound where it is shorter than the hook's wait, and refuses the turn whose start snapshot failed at it", async () => {
    const run = await hooked(paneWork, { snapshotBoundMs: 500 });
    const pane = await run.open();
    mkdirSync(join(run.base, "held"));
    const held = heldGit(join(run.base, "held"), '[ "$1" = write-tree ]');
    const sentAt = Date.now();
    const prompted = run.send(pane, PROMPT);
    await run.c.until(() => (held.waiting() ? true : undefined));
    await run.ended(prompted);
    // The relay ends at the bound, before the hook's own wait, while the snapshot's git is still held.
    expect(Date.now() - sentAt).toBeLessThan(HOOK_WAIT_MS);
    held.release();
    expect(await run.turn()).toBe(`Owlery could not take the snapshot of the worktree when the turn started, so it cannot read the turn: ${snapshotOverSays(500)}`);
  });

  it("ends a turn at the session's own StopFailure, at an interruption its session log names, and at the end of the pane's process, and names which, while a StopFailure of a subagent ends nothing (scenario 8)", async () => {
    const run = await hooked();
    const pane = await run.open();
    await run.ended(run.send(pane, PROMPT));
    await run.ended(run.send(pane, { hook_event_name: "StopFailure", session_id: PROMPT.session_id, agent_id: "a-subagent", error: "rate_limit" }));
    expect(await run.turn()).toMatchObject({ turn: { endedAt: null, endedBy: null } });
    await run.ended(run.send(pane, { hook_event_name: "StopFailure", session_id: PROMPT.session_id, error: "rate_limit" }));
    expect(await run.turn()).toMatchObject({ turn: { endedBy: "failure" } });
    const log = join(run.base, "session.jsonl");
    writeFileSync(log, "");
    await run.ended(run.send(pane, { ...PROMPT, transcript_path: log }));
    expect(await run.turn()).toMatchObject({ turn: { endedAt: null } });
    appendFileSync(log, `${JSON.stringify({ type: "user", message: { role: "user", content: [{ type: "text", text: "[Request interrupted by user]" }] } })}\n`);
    await run.c.until(() => (run.c.messages.some((m) => m.type === "agent" && m.event === "interrupted") ? true : undefined));
    expect(await run.turn()).toMatchObject({ turn: { endedBy: "interrupt" } });
    await run.ended(run.send(pane, PROMPT));
    run.exit(pane);
    await run.c.message("exit", (m) => m.id === pane);
    expect(await run.turn()).toMatchObject({ turn: { paneId: pane, pane: "Claude Code", endedBy: "pane-ended" } });
    // A pane closed since keeps the name its turn started under.
    run.c.send({ type: "close", id: pane });
    await run.c.message("inbox", (m) => !m.sessions.some((s) => s.id === pane));
    expect(await run.turn()).toMatchObject({ turn: { paneId: pane, pane: "Claude Code", endedBy: "pane-ended" } });
  });

  it("gives as the last turn of two panes whose turns overlap the one that ended last, with its pane's name as the tab holds it now, beside the other (scenario 9)", async () => {
    const run = await hooked();
    const one = await run.open();
    const two = await run.open();
    await run.ended(run.send(one, PROMPT));
    await run.ended(run.send(two, PROMPT));
    // While both run, the turn that started last is the work item's.
    expect(await run.turn()).toMatchObject({ turn: { paneId: two, endedAt: null, beside: true } });
    // The tab is named after its turn started.
    run.c.send({ type: "setPane", requestId: 90, id: two, name: "Second" });
    await run.c.message("done", (m) => m.requestId === 90);
    writeFileSync(join(run.worktree, "one.txt"), "one\n");
    await run.ended(run.send(one, STOP));
    writeFileSync(join(run.worktree, "two.txt"), "two\n");
    await run.ended(run.send(two, STOP));
    const last = await run.turn();
    expect(last).toMatchObject({ turn: { paneId: two, pane: "Second", endedBy: "stop", beside: true } });
    // Both panes' changes in the second pane's turn are in it.
    expect(pathsOf(last)).toEqual(["added one.txt", "added two.txt"]);
  });

  it("says no turn was seen where a pane reports no hooks and where the daemon restarted, and that a turn can no longer be read where git removed its snapshot (scenario 9)", async () => {
    const run = await hooked();
    const shell = await run.open("shell");
    await run.ended(run.send(shell, PROMPT));
    expect(await run.turn()).toMatchObject({ files: [], turn: null });
    const pane = await run.open();
    writeFileSync(join(run.worktree, "before.txt"), "a tree of its own\n");
    await run.ended(run.send(pane, PROMPT));
    writeFileSync(join(run.worktree, "during.txt"), "a tree of its own too\n");
    await run.ended(run.send(pane, STOP));
    const answer = await run.turn();
    if (typeof answer === "string" || typeof answer.sides.from !== "object" || !("tree" in answer.sides.from) || typeof answer.sides.to !== "object" || !("tree" in answer.sides.to)) throw new Error(`no trees: ${JSON.stringify(answer)}`);
    const objects = git(run.worktree, "rev-parse", "--path-format=absolute", "--git-path", "objects").trim();
    const removed = (tree: string) => rmSync(join(objects, tree.slice(0, 2), tree.slice(2)));
    removed(answer.sides.to.tree);
    expect(await run.turn()).toBe("The snapshot of the worktree when the turn ended is gone from the repository, so Owlery can no longer read the turn.");
    removed(answer.sides.from.tree);
    expect(await run.turn()).toBe("The snapshot of the worktree when the turn started is gone from the repository, so Owlery can no longer read the turn.");
    await run.restarted();
    expect(await run.turn()).toMatchObject({ files: [], turn: null });
    expect(await run.file("before.txt")).toEqual({ kind: "gone" });
    // A worktree that is gone refuses the source, though no turn was seen.
    rmSync(run.worktree, { recursive: true, force: true });
    expect(await run.turn()).toBe(`The worktree ${run.worktree} is gone, so Owlery cannot read its changes.`);
  });
});
