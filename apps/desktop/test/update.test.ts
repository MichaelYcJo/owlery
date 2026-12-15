// layer: logic
// The update's course (src/main/update.ts) with a stand-in source, a
// stand-in trust module and a stand-in timer: what it looks for at the start,
// at each interval and at the person's ask, what it holds for the status
// line, what it answers, and the download on the person's word with the
// check of what arrived. The source's own configuration and its reading of
// the library stand in ./update-source.test.ts, the trust module's checks in
// ./update-trust.test.ts, and the window's words in ./view-update.test.ts.
import { describe, expect, it } from "vitest";
import type { UpdateState } from "../src/shared/ipc";
import { type Fetched, type Look, LOOK_EVERY_MS, updateCourse } from "../src/main/update";
import type { Trust } from "../src/main/update-trust";

/** A promise a case settles by hand. */
function gate<T>(): { promise: Promise<T>; open: (value: T) => void } {
  let open!: (value: T) => void;
  const promise = new Promise<T>((resolve) => {
    open = resolve;
  });
  return { promise, open };
}

/** A download the case gives the source: the percents it reports in order, and what it ends in, or a promise to wait on before it ends. */
interface Download {
  percents?: number[];
  ends: Fetched | Promise<Fetched>;
}

/** A course on a source that answers each look with the next of `looks`, or waits on the next of `held` where `looks` is empty, and each download with the next of `downloads`, a trust module that answers each zip with the next of `trusts`, a timer the case fires by hand, and a window that notes each state it is told. */
function course(looks: Look[], { updates = true, held = [] as Promise<Look>[], downloads = [] as Download[], trusts = [] as (Trust | Promise<Trust>)[] } = {}) {
  let asked = 0;
  const fetched: string[] = [];
  const judged: string[] = [];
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
      download: async (progress) => {
        fetched.push("download");
        const next = downloads.shift();
        if (next === undefined) throw new Error("the case gave the source no download");
        for (const percent of next.percents ?? []) progress(percent);
        return next.ends;
      },
    },
    trust: async (file) => {
      judged.push(file);
      const next = trusts.shift();
      if (next === undefined) throw new Error("the case gave the trust module no answer");
      return next;
    },
    version: "0.8.0",
    every: (ms, run) => void timers.push({ ms, run }),
    tell: (state) => void told.push(state),
  });
  return { made, told, timers, asked: () => asked, fetched, judged };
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

  it("downloads on the person's word alone, tells how far the download is by whole percents from 0 to 100, has the zip it wrote judged, and holds the version once it passed (S6, S7)", async () => {
    const { made, told, timers, fetched, judged } = course([{ kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.0" }], { downloads: [{ percents: [0, 12.7, 12.9, 50, 100], ends: { kind: "downloaded", file: "/cache/pending/Owlery-0.9.0-arm64-mac.zip" } }], trusts: [{ kind: "trusted" }] });
    made.start();
    await turn();
    timers[0]?.run();
    await turn();
    expect(fetched).toEqual([]);
    await made.download();
    expect(fetched).toEqual(["download"]);
    expect(judged).toEqual(["/cache/pending/Owlery-0.9.0-arm64-mac.zip"]);
    expect(told).toEqual([
      { kind: "available", version: "0.9.0" },
      { kind: "downloading", version: "0.9.0", percent: 0 },
      { kind: "downloading", version: "0.9.0", percent: 12 },
      { kind: "downloading", version: "0.9.0", percent: 50 },
      { kind: "downloading", version: "0.9.0", percent: 100 },
      { kind: "checking", version: "0.9.0" },
      { kind: "downloaded", version: "0.9.0" },
    ]);
    expect(made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
  });

  it("does nothing at the person's word where it offers no version, in a build that cannot update itself, and while a download runs, so one download runs", async () => {
    const quiet = course([{ kind: "notNewer" }]);
    await quiet.made.ask();
    await quiet.made.download();
    expect(quiet.fetched).toEqual([]);
    const cannot = course([], { updates: false });
    await cannot.made.download();
    expect(cannot.fetched).toEqual([]);
    const ends = gate<Fetched>();
    const { made, fetched } = course([{ kind: "newer", version: "0.9.0" }], { downloads: [{ ends: ends.promise }], trusts: [{ kind: "trusted" }] });
    await made.ask();
    const first = made.download();
    const second = made.download();
    await turn();
    expect(fetched).toEqual(["download"]);
    ends.open({ kind: "downloaded", file: "/cache/a.zip" });
    await Promise.all([first, second]);
    expect(fetched).toEqual(["download"]);
    expect(made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
  });

  it("holds why a download failed with the version, judges nothing, and downloads it again at the person's next word (S6)", async () => {
    const { made, told, judged, fetched } = course([{ kind: "newer", version: "0.9.0" }], { downloads: [{ percents: [30], ends: { kind: "failed", reason: "No connection reached GitHub (net::ERR_NETWORK_CHANGED)" } }, { ends: { kind: "downloaded", file: "/cache/a.zip" } }], trusts: [{ kind: "trusted" }] });
    await made.ask();
    await made.download();
    expect(judged).toEqual([]);
    expect(made.state()).toEqual({ kind: "downloadFailed", version: "0.9.0", reason: "No connection reached GitHub (net::ERR_NETWORK_CHANGED)" });
    await made.download();
    expect(fetched).toEqual(["download", "download"]);
    expect(told.at(-1)).toEqual({ kind: "downloaded", version: "0.9.0" });
  });

  it("holds why the downloaded app was not trusted with the version, and offers it again (S7)", async () => {
    const { made, told } = course([{ kind: "newer", version: "0.9.0" }], { downloads: [{ ends: { kind: "downloaded", file: "/cache/a.zip" } }], trusts: [{ kind: "untrusted", reason: "macOS does not accept the downloaded app as notarized" }] });
    await made.ask();
    await made.download();
    expect(told.slice(-2)).toEqual([
      { kind: "checking", version: "0.9.0" },
      { kind: "downloadFailed", version: "0.9.0", reason: "macOS does not accept the downloaded app as notarized" },
    ]);
  });

  it("starts no look while a download or its check runs, at the timer or at the person's ask, answers the ask with what it holds, and looks again at the timer once they ended (S16)", async () => {
    const ends = gate<Fetched>();
    const trusted = gate<Trust>();
    const { made, timers, asked } = course([{ kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.0" }], { downloads: [{ percents: [40], ends: ends.promise }], trusts: [trusted.promise] });
    made.start();
    await turn();
    const download = made.download();
    await turn();
    timers[0]?.run();
    expect(await made.ask()).toEqual({ kind: "downloading", version: "0.9.0", percent: 40 });
    ends.open({ kind: "downloaded", file: "/cache/a.zip" });
    await turn();
    timers[0]?.run();
    expect(await made.ask()).toEqual({ kind: "checking", version: "0.9.0" });
    expect(asked()).toBe(1);
    trusted.open({ kind: "trusted" });
    await download;
    expect(made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
    timers[0]?.run();
    await turn();
    expect(asked()).toBe(2);
  });

  it("downloads once a look under way has ended, the version that look found", async () => {
    const first = gate<Look>();
    const { made, fetched, told } = course([{ kind: "newer", version: "0.9.0" }], { held: [first.promise], downloads: [{ ends: { kind: "downloaded", file: "/cache/a.zip" } }], trusts: [{ kind: "trusted" }] });
    await made.ask();
    const asking = made.ask();
    const download = made.download();
    await turn();
    expect(fetched).toEqual([]);
    first.open({ kind: "newer", version: "0.9.1" });
    await Promise.all([asking, download]);
    expect(fetched).toEqual(["download"]);
    expect(told.at(-1)).toEqual({ kind: "downloaded", version: "0.9.1" });
  });

  it("keeps the downloaded version where a look finds it again, and offers a newer version a look finds after it", async () => {
    const { made, told } = course([{ kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.1" }], { downloads: [{ ends: { kind: "downloaded", file: "/cache/a.zip" } }], trusts: [{ kind: "trusted" }] });
    await made.ask();
    await made.download();
    expect(await made.ask()).toEqual({ kind: "downloaded", version: "0.9.0" });
    expect(made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
    expect(await made.ask()).toEqual({ kind: "available", version: "0.9.1" });
    expect(told.at(-1)).toEqual({ kind: "available", version: "0.9.1" });
  });
});
