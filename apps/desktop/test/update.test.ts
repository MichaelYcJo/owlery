// layer: logic
// The update's course (src/main/update.ts) with a stand-in source, a
// stand-in trust module and a stand-in timer: what it looks for at the start,
// at each interval and at the person's ask, what it holds for the status
// line, what it answers, the download on the person's word with the check
// of what arrived, and the restart into it on the person's second word with
// the daemon it reads first. The source's own configuration and its reading of
// the library stand in ./update-source.test.ts, the trust module's checks in
// ./update-trust.test.ts, and the window's words in ./view-update.test.ts.
import { describe, expect, it } from "vitest";
import type { UpdateState } from "../src/shared/ipc";
import { type DaemonAtInstall, type Fetched, type Look, LOOK_EVERY_MS, updateCourse } from "../src/main/update";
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

/** A course on a source that answers each look with the next of `looks`, or waits on the next of `held` where `looks` is empty, each download with the next of `downloads`, and each install with the next of `installs`, the reason of a hand-over that failed or a promise to wait on, a trust module that notes each zip with the version it is judged against and answers it with the next of `trusts`, a daemon that each reading answers with the next of `daemons`, a timer the case fires by hand, and a window that notes each state it is told. A stand-in that is given no answer throws, so a call the case did not expect fails it. */
function course(looks: Look[], { updates = true, held = [] as Promise<Look>[], downloads = [] as Download[], trusts = [] as (Trust | Promise<Trust>)[], installs = [] as (string | Promise<string>)[], daemons = [] as (DaemonAtInstall | null | Promise<DaemonAtInstall | null>)[] } = {}) {
  let asked = 0;
  let installed = 0;
  let read = 0;
  const fetched: string[] = [];
  const judged: [string, string][] = [];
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
      install: async () => {
        installed += 1;
        const next = installs.shift();
        if (next === undefined) throw new Error("the case gave the source no install");
        return next;
      },
    },
    daemon: async () => {
      read += 1;
      if (daemons.length === 0) throw new Error("the case gave no daemon to read");
      return daemons.shift() ?? null;
    },
    trust: async (file, version) => {
      judged.push([file, version]);
      const next = trusts.shift();
      if (next === undefined) throw new Error("the case gave the trust module no answer");
      return next;
    },
    version: "0.8.0",
    every: (ms, run) => void timers.push({ ms, run }),
    tell: (state) => void told.push(state),
  });
  return { made, told, timers, asked: () => asked, fetched, judged, installed: () => installed, read: () => read };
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

  it("downloads on the person's word alone, tells how far the download is by whole percents, has the zip it wrote judged against the version the look found, and holds the version once it passed (S6, S7)", async () => {
    const { made, told, timers, fetched, judged } = course([{ kind: "newer", version: "0.9.0" }, { kind: "newer", version: "0.9.0" }], { downloads: [{ percents: [0, 12.7, 12.9, 50, 100], ends: { kind: "downloaded", file: "/cache/pending/Owlery-0.9.0-arm64-mac.zip" } }], trusts: [{ kind: "trusted" }] });
    made.start();
    await turn();
    timers[0]?.run();
    await turn();
    expect(fetched).toEqual([]);
    await made.download();
    expect(fetched).toEqual(["download"]);
    expect(judged).toEqual([["/cache/pending/Owlery-0.9.0-arm64-mac.zip", "0.9.0"]]);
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
  /** A course that holds 0.9.0 downloaded and checked, with the restart's installs and daemons, and the looks after the first. */
  async function downloaded(more: { installs?: (string | Promise<string>)[]; daemons?: (DaemonAtInstall | null | Promise<DaemonAtInstall | null>)[]; looks?: Look[]; held?: Promise<Look>[] } = {}) {
    const made = course([{ kind: "newer", version: "0.9.0" }, ...(more.looks ?? [])], { downloads: [{ ends: { kind: "downloaded", file: "/cache/a.zip" } }], trusts: [{ kind: "trusted" }], installs: more.installs ?? [], daemons: more.daemons ?? [], held: more.held ?? [] });
    made.made.start();
    await turn();
    await made.made.download();
    expect(made.made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
    return made;
  }

  it("restarts on the person's second word into the version whose download passed its check, through the source's install, holds the restart while it runs, and is handed no act that stops a daemon, so it signals none (S8)", async () => {
    const quits = gate<string>();
    const { made, told, installed, read } = await downloaded({ installs: [quits.promise], daemons: [{ inside: false, runsNothing: false }] });
    const restart = made.restart();
    let answered = false;
    void restart.then(() => {
      answered = true;
    });
    await turn();
    expect(read()).toBe(1);
    expect(installed()).toBe(1);
    expect(made.state()).toEqual({ kind: "installing", version: "0.9.0" });
    expect(told.at(-1)).toEqual({ kind: "installing", version: "0.9.0" });
    expect(answered).toBe(false);
  });

  it("does not install over a daemon started from inside the app's folder that runs something, answers why, and holds the version as downloaded again (S9)", async () => {
    const { made, told, installed } = await downloaded({ daemons: [{ inside: true, runsNothing: false }] });
    expect(await made.restart()).toEqual({ kind: "daemonAtWork", version: "0.9.0" });
    expect(installed()).toBe(0);
    expect(told.slice(-2)).toEqual([
      { kind: "installing", version: "0.9.0" },
      { kind: "downloaded", version: "0.9.0" },
    ]);
  });

  it("installs over a daemon started from inside the app's folder that runs nothing, and where no daemon answers (S9)", async () => {
    const idle = await downloaded({ installs: [gate<string>().promise], daemons: [{ inside: true, runsNothing: true }] });
    void idle.made.restart();
    await turn();
    expect(idle.installed()).toBe(1);
    const none = await downloaded({ installs: [gate<string>().promise], daemons: [null] });
    void none.made.restart();
    await turn();
    expect(none.installed()).toBe(1);
  });

  it("answers a hand-over that failed with why, and holds the version as downloaded again, so the app keeps running and offers the restart again (S12)", async () => {
    const reason = "Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again";
    const { made, told } = await downloaded({ installs: [reason], daemons: [{ inside: false, runsNothing: false }] });
    expect(await made.restart()).toEqual({ kind: "installFailed", version: "0.9.0", reason });
    expect(made.state()).toEqual({ kind: "downloaded", version: "0.9.0" });
    expect(told.at(-1)).toEqual({ kind: "downloaded", version: "0.9.0" });
  });

  it("restarts from nothing but a version whose download passed its check: it reads no daemon and installs nothing where it offers a version, a download runs, its check runs or failed, the build cannot update itself, or a restart runs", async () => {
    const ends = gate<Fetched>();
    const trusted = gate<Trust>();
    const { made, installed, read } = course([{ kind: "notNewer" }, { kind: "newer", version: "0.9.0" }], { downloads: [{ ends: { kind: "failed", reason: "No connection reached GitHub (net::ERR_NETWORK_CHANGED)" } }, { ends: ends.promise }], trusts: [trusted.promise] });
    expect(await made.restart()).toBeNull();
    await made.ask();
    expect(await made.restart()).toBeNull();
    await made.ask();
    expect(made.state()).toEqual({ kind: "available", version: "0.9.0" });
    expect(await made.restart()).toBeNull();
    await made.download();
    expect(made.state().kind).toBe("downloadFailed");
    expect(await made.restart()).toBeNull();
    const download = made.download();
    await turn();
    expect(made.state().kind).toBe("downloading");
    expect(await made.restart()).toBeNull();
    ends.open({ kind: "downloaded", file: "/cache/a.zip" });
    await turn();
    expect(made.state().kind).toBe("checking");
    expect(await made.restart()).toBeNull();
    trusted.open({ kind: "trusted" });
    await download;
    expect(read()).toBe(0);
    expect(installed()).toBe(0);
    const cannot = course([], { updates: false });
    expect(await cannot.made.restart()).toBeNull();
    expect(cannot.read()).toBe(0);
    const running = await downloaded({ installs: [gate<string>().promise], daemons: [{ inside: false, runsNothing: true }] });
    void running.made.restart();
    await turn();
    expect(await running.made.restart()).toBeNull();
    expect(running.read()).toBe(1);
    expect(running.installed()).toBe(1);
  });

  it("starts no look while the restart runs, at the timer or at the person's ask, and answers the ask with it (S16)", async () => {
    const reading = gate<DaemonAtInstall | null>();
    const { made, timers, asked } = await downloaded({ installs: [gate<string>().promise], daemons: [reading.promise] });
    void made.restart();
    await turn();
    timers[0]?.run();
    expect(await made.ask()).toEqual({ kind: "installing", version: "0.9.0" });
    reading.open({ inside: false, runsNothing: true });
    await turn();
    timers[0]?.run();
    expect(await made.ask()).toEqual({ kind: "installing", version: "0.9.0" });
    expect(asked()).toBe(1);
  });

  it("restarts once a look under way has ended, and not where that look offers another version", async () => {
    const next = gate<Look>();
    const { made, timers, installed, read } = await downloaded({ held: [next.promise] });
    timers[0]?.run();
    const restart = made.restart();
    await turn();
    expect(read()).toBe(0);
    next.open({ kind: "newer", version: "0.9.1" });
    expect(await restart).toBeNull();
    expect(made.state()).toEqual({ kind: "available", version: "0.9.1" });
    expect(read()).toBe(0);
    expect(installed()).toBe(0);
  });
});
