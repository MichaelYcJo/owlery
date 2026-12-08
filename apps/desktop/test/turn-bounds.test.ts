// layer: logic
// The bounds of a pane's turn (`src/daemon/turn-bounds.ts#TurnBounds`). Each
// case calls it with snapshots the case settles and a clock it moves, and
// reads the turns it answers; none starts a daemon, a pane or git. The source
// `turn` of the Changes tab that reads the bounds on the real path stands in
// `turn-bounds-path.test.ts`.
import { describe, expect, it, vi } from "vitest";
import { HOOK_WAIT_MS } from "../src/daemon/hooks";
import { SNAPSHOT_BOUND_MS, snapshotOverSays, type TurnBoundsOptions, TurnBounds } from "../src/daemon/turn-bounds";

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
