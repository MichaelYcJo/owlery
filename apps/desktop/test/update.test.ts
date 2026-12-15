// layer: logic
// The update's course (src/main/update.ts) with a stand-in source and a
// stand-in timer: what it looks for at the start, at each interval and at the
// person's ask, what it holds for the status line, and what it answers. The
// source's own configuration and its reading of the library stand in
// ./update-source.test.ts, and the window's words in ./view-update.test.ts.
import { describe, expect, it } from "vitest";
import type { UpdateState } from "../src/shared/ipc";
import { type Look, LOOK_EVERY_MS, updateCourse } from "../src/main/update";

/** A promise a case settles by hand. */
function gate<T>(): { promise: Promise<T>; open: (value: T) => void } {
  let open!: (value: T) => void;
  const promise = new Promise<T>((resolve) => {
    open = resolve;
  });
  return { promise, open };
}

/** A course on a source that answers each look with the next of `looks`, or waits on the next of `held` where `looks` is empty, a timer the case fires by hand, and a window that notes each state it is told. */
function course(looks: Look[], { updates = true, held = [] as Promise<Look>[] } = {}) {
  let asked = 0;
  const told: UpdateState[] = [];
  const timers: { ms: number; run: () => void }[] = [];
  const made = updateCourse({
    updates,
    source: {
      look: () => {
        asked += 1;
        const next = looks.shift();
        return next ? Promise.resolve(next) : (held.shift() ?? Promise.reject(new Error("the case gave the source no answer")));
      },
    },
    version: "0.8.0",
    every: (ms, run) => void timers.push({ ms, run }),
    tell: (state) => void told.push(state),
  });
  return { made, told, timers, asked: () => asked };
}

/** Lets every promise that is already settled run what waits on it. */
const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe("updateCourse", () => {
  it("looks once at the start, holds the newer version and tells the window of it, and looks again every six hours (S1)", async () => {
    const { made, told, timers, asked } = course([{ kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.1" }]);
    expect(made.state()).toEqual({ kind: "none" });
    made.start();
    await turn();
    expect(asked()).toBe(1);
    expect(made.state()).toEqual({ kind: "available", version: "0.9.0" });
    expect(told).toEqual([{ kind: "available", version: "0.9.0" }]);
    expect(timers.map(({ ms }) => ms)).toEqual([6 * 60 * 60 * 1000]);
    expect(LOOK_EVERY_MS).toBe(21_600_000);
    timers[0]?.run();
    await turn();
    expect(asked()).toBe(2);
    expect(told).toEqual([
      { kind: "available", version: "0.9.0" },
      { kind: "available", version: "0.9.1" },
    ]);
  });

  it("answers the person's ask with the newer version, or with the running version where none is newer, and holds nothing then (S2, S14)", async () => {
    const { made, told } = course([{ kind: "newer", version: "0.9.0" }, { kind: "notNewer" }]);
    expect(await made.ask()).toEqual({ kind: "available", version: "0.9.0" });
    expect(await made.ask()).toEqual({ kind: "upToDate", version: "0.8.0" });
    expect(made.state()).toEqual({ kind: "none" });
    expect(told).toEqual([{ kind: "available", version: "0.9.0" }, { kind: "none" }]);
  });

  it("says nothing by itself of a newest release that holds no file an app updates from, and answers the person's ask that it cannot be installed from the app (S4)", async () => {
    const { made, told, timers } = course([{ kind: "noFiles" }, { kind: "noFiles" }]);
    made.start();
    await turn();
    expect(made.state()).toEqual({ kind: "none" });
    expect(told).toEqual([]);
    expect(timers).toHaveLength(1);
    expect(await made.ask()).toEqual({ kind: "notInstallable" });
  });

  it("takes back the notice of a newer version once a look finds none newer or a newest release with no update's files", async () => {
    const { made, told } = course([{ kind: "newer", version: "0.9.0" }, { kind: "noFiles" }, { kind: "newer", version: "0.9.0" }, { kind: "notNewer" }]);
    await made.ask();
    await made.ask();
    expect(made.state()).toEqual({ kind: "none" });
    await made.ask();
    await made.ask();
    expect(told).toEqual([{ kind: "available", version: "0.9.0" }, { kind: "none" }, { kind: "available", version: "0.9.0" }, { kind: "none" }]);
  });

  it("asks the source nothing in a build that cannot update itself, at the start, at an interval or at the person's ask, sets no timer, and answers that the build cannot update itself (S5)", async () => {
    const { made, told, timers, asked } = course([{ kind: "newer", version: "0.9.0" }], { updates: false });
    expect(made.state()).toEqual({ kind: "cannot" });
    made.start();
    await turn();
    expect(await made.ask()).toEqual({ kind: "cannot" });
    expect(asked()).toBe(0);
    expect(timers).toEqual([]);
    expect(told).toEqual([]);
    expect(made.state()).toEqual({ kind: "cannot" });
  });

  it("runs one look at a time: the timer and the person's ask during a look take that look, and the ask is answered by its result (S16)", async () => {
    const first = gate<Look>();
    const { made, timers, asked } = course([], { held: [first.promise] });
    made.start();
    timers[0]?.run();
    const answer = made.ask();
    await turn();
    expect(asked()).toBe(1);
    first.open({ kind: "newer", version: "0.9.0" });
    expect(await answer).toEqual({ kind: "available", version: "0.9.0" });
    expect(made.state()).toEqual({ kind: "available", version: "0.9.0" });
  });

  it("keeps what it held and says nothing at a look that failed, looks again at the next interval, and answers the person's ask with the reason (S17)", async () => {
    const { made, told, timers, asked } = course([{ kind: "newer", version: "0.9.0" }, { kind: "failed", reason: "No connection reached GitHub (net::ERR_INTERNET_DISCONNECTED)" }, { kind: "failed", reason: "GitHub refused the request (HTTP 429)" }]);
    made.start();
    await turn();
    timers[0]?.run();
    await turn();
    expect(asked()).toBe(2);
    expect(made.state()).toEqual({ kind: "available", version: "0.9.0" });
    expect(told).toEqual([{ kind: "available", version: "0.9.0" }]);
    expect(await made.ask()).toEqual({ kind: "failed", reason: "GitHub refused the request (HTTP 429)" });
    expect(told).toEqual([{ kind: "available", version: "0.9.0" }]);
  });
});
