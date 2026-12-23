// layer: process
// The end of what a run of a check's command left, and of what earlier runs
// left before a second run (`src/daemon/leftover-ends.ts`, #1761): which
// leftover of a reading may be ended, what is read again before each signal,
// which signal goes to whom, and what is said of each. The cases
// over given readings hand the module the readings and a stand-in for the
// signals, so none of them signals a process. The cases with real processes
// start them in a run's folder of the case's own, whose parent is the case's
// folder, so the reading of the machine's own processes names no other run's,
// and every process a case starts ends with that folder where Owlery did not
// end it. What the record and the failure of a run say of them stands in
// `chain-gate-leftovers.test.ts` and `chain-command-gate-leftovers.test.ts`,
// and the words themselves in `gate-leftovers.test.ts`.
import { ChildProcess, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startGate } from "../src/daemon/gate";
import { gateFolder } from "../src/daemon/gate-folder";
import { type MachineProcess, type ProcessesRead, readProcesses } from "../src/daemon/gate-leftovers";
import { type Ending, earlierJudgedOf, endRunLeftovers, environmentShows, judgedOf } from "../src/daemon/leftover-ends";
import { type RunState, runningMakers } from "../src/daemon/run-makers";
import { alive } from "./built-app";
import { LEFT_PROGRAM, endedId, leaves, leavesHeld, leftPid } from "./left-processes";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const FOLDER = "/private/tmp/owlery-gate-AbC123";
const RUN = { group: 500, folder: FOLDER };
const START = "Tue Dec  2 09:05:01 2026";
const LATER = "Tue Dec  2 09:05:02 2026";

/** The environment of a process the run started, as `/bin/ps` prints it. */
const OWN = ` HOME=/h TMPDIR=${FOLDER}/tmp OWLERY_GATE_NOTES=${FOLDER}/notes.md`;
/** A process of a reading, with the values a case names. */
const listed = (pid: number, more: Partial<MachineProcess> = {}): MachineProcess => ({ pid, parent: 1, group: pid, state: "S", age: "00:05", cpu: "0:00.01", percent: 0, start: START, environment: "", command: `/bin/sleep ${String(pid)}`, ...more });
/** A process whose arguments name the run's folder. */
const naming = (pid: number, more: Partial<MachineProcess> = {}): MachineProcess => listed(pid, { command: `node ${FOLDER}/tmp/a.js`, ...more });

/** Why each leftover of a reading may not be ended, or null where it may, by its id, where the runs of the folders `states` names have those states and `makers` are the ids of live runs' makers. */
const judged = (processes: MachineProcess[], states: Record<string, RunState> = {}, makers: number[] = [], judge = judgedOf): Record<number, string | null> => Object.fromEntries(judge({ processes, makers: new Set(makers) }, RUN, (folder) => states[folder] ?? "untold").left.map(({ process, not }) => [process.pid, not]));

const UNSHOWN = "nothing shows that the run started it";
const RUNS = "it belongs to a run that still runs";
const STANDS = "a run that still runs stands on it";

describe("the reading of the machine's processes", () => {
  /** Has each `/bin/ps` this process starts run the shell command line that `standsIn` gives for its number, from 1, or itself where it gives none, and hands `begun` its handle. It gives the number started. */
  function readings(standsIn: (nth: number) => string | null, begun: (child: ChildProcess) => void = () => undefined): () => number {
    // The type of Node's own method leaves out what it is called with.
    const prototype = ChildProcess.prototype as unknown as { spawn(this: ChildProcess, options: { file: string; args: string[] }): unknown };
    const real = prototype.spawn;
    let count = 0;
    const spy = vi.spyOn(prototype, "spawn").mockImplementation(function (this: ChildProcess, options) {
      if (options.file !== "/bin/ps") return real.call(this, options);
      count += 1;
      const line = standsIn(count);
      const made = real.call(this, line === null ? options : { ...options, file: "/bin/sh", args: ["/bin/sh", "-c", line] });
      begun(this);
      return made;
    });
    cleanups.push(() => spy.mockRestore());
    return () => count;
  }
  const INTERRUPTED = "kill -INT $$";

  it("is made again where a signal that is not its own limit ended `/bin/ps`, for the environments and for the processes alike, and gives what that run read (S7 of #1773)", async () => {
    // The second row is an interrupt and the two hang-ups of a terminal that closes, each at a run of its own.
    for (const ended of [[1], [2, 3, 4]]) {
      const started = readings((nth) => (ended.includes(nth) ? INTERRUPTED : null));
      const got = await readProcesses(true);
      if ("unread" in got) throw new Error(got.unread);
      expect(got.processes.some(({ pid }) => pid === process.pid)).toBe(true);
      expect(started()).toBe(2 + ended.length);
      cleanups.pop()?.();
    }
  });

  it("is not read where a signal ended a fourth run too, and is made once where its own limit ended `/bin/ps` or it exited with another code (S6 of #1773)", async () => {
    const each = readings(() => INTERRUPTED);
    expect([await readProcesses(true), each()]).toEqual([{ unread: "the signal SIGINT ended `/bin/ps`" }, 4]);
    cleanups.pop()?.();
    // The limit ends `/bin/ps` through its handle, as this does.
    const limited = readings(() => "exec sleep 30", (child) => void child.kill());
    expect([await readProcesses(), limited()]).toEqual([{ unread: "the signal SIGTERM ended `/bin/ps`" }, 1]);
    cleanups.pop()?.();
    const failed = readings(() => "exit 3");
    expect([await readProcesses(), failed()]).toEqual([{ unread: "`/bin/ps` exited with code 3" }, 1]);
  });
});

describe("a leftover of the run that just ended", () => {
  it("may be ended where it stands in the group the command's shell led, and not where a process holds the group's id as its own (H2)", () => {
    expect(judged([listed(501, { group: 500 })])).toEqual({ 501: null });
    expect(judged([listed(500), listed(501, { group: 500 })])).toEqual({ 500: UNSHOWN, 501: UNSHOWN });
  });

  it("may be ended where its arguments name the run's folder and its environment shows the run, and not on the arguments alone, whatever its parent is, nor on the environment of a process no reading names (H2, S5)", () => {
    expect(judged([naming(501, { environment: OWN }), naming(502), naming(503, { parent: 400, environment: " TMPDIR=/tmp/other/tmp" }), listed(504, { environment: OWN })])).toEqual({ 501: null, 502: UNSHOWN, 503: UNSHOWN });
  });

  it("may be ended with what descends from it, which is then named too, and what descends from one nothing shows is not named (H2)", () => {
    expect(judged([listed(503, { parent: 502 }), naming(501, { environment: OWN }), listed(502, { parent: 501 }), naming(504), listed(505, { parent: 504 }), listed(506, { parent: 502, state: "Z" })])).toEqual({ 503: null, 501: null, 502: null, 504: UNSHOWN });
  });

  it("is not ended where its arguments name a path in the folder of a run that still runs, or its environment gives that folder, nor is what descends from it, whatever shows that it comes from this run (H2, S1)", () => {
    const states: Record<string, RunState> = { "/tmp/owlery-gate-1-live": "runs", "/private/tmp/owlery-heavy-2-live": "runs", "/tmp/owlery-gate-3-over": "ended" };
    const processes = [
      listed(501, { group: 500, command: "node /tmp/owlery-gate-1-live/tmp/a" }),
      listed(502, { group: 500, parent: 501 }),
      naming(503, { environment: `${OWN} X=1`, command: `node ${FOLDER}/tmp/a /private/tmp/owlery-heavy-2-live/tmp/b` }),
      listed(504, { group: 500, environment: ` OWLERY_GATE_NOTES=${FOLDER}/notes.md TMPDIR=/private/tmp/owlery-heavy-2-live/tmp` }),
      listed(505, { group: 500, environment: " OWLERY_GATE_NOTES=/tmp/owlery-gate-1-live/notes.md" }),
      listed(506, { group: 500, command: "node /tmp/owlery-gate-3-over/tmp/a" }),
      listed(507, { group: 500 }),
    ];
    expect(judged(processes, states)).toEqual({ 501: RUNS, 502: RUNS, 503: RUNS, 504: RUNS, 505: RUNS, 506: null, 507: null });
  });

  it("is not ended where it is the maker of a run that still runs, told by its id alone, nor where that maker or a process of a live run descends from it, nor where it descends from that maker, whatever it names (H2, S14)", () => {
    const grouped501 = listed(501, { group: 500 });
    expect(judged([grouped501, listed(502, { group: 500 })], {}, [501])).toEqual({ 501: STANDS, 502: null });
    // The maker is no leftover by its group, and descends from one through another process.
    expect(judged([grouped501, listed(502, { parent: 501 }), listed(503, { parent: 502 }), listed(504, { group: 500, parent: 503 }), listed(505, { group: 500 })], {}, [503])).toEqual({ 501: STANDS, 502: STANDS, 503: STANDS, 504: RUNS, 505: null });
    // A process of a live run descends from a leftover, while its maker is another process.
    const live = listed(507, { parent: 506, command: "node /tmp/owlery-gate-1-live/tmp/a" });
    expect(judged([listed(506, { group: 500 }), live, listed(508, { group: 500 })], { "/tmp/owlery-gate-1-live": "runs" })).toEqual({ 506: STANDS, 507: RUNS, 508: null });
  });

  it("is shown by an environment that gives `TMPDIR` as the folder's `tmp` or a path inside it, or `OWLERY_GATE_NOTES` as its `notes.md`, by either path macOS gives the folder, and by no other variable, no other folder and no variable that stands twice with another value (H2)", () => {
    const shows = (environment: string): boolean => environmentShows(environment, FOLDER);
    const bare = "/tmp/owlery-gate-AbC123";
    expect([` TMPDIR=${FOLDER}/tmp`, ` A=1 TMPDIR=${bare}/tmp/deep/er B=2`, ` TMPDIR=/elsewhere OWLERY_GATE_NOTES=${FOLDER}/notes.md`, ` OWLERY_GATE_NOTES=${bare}/notes.md`, ` TMPDIR=${FOLDER}/tmp X=a TMPDIR=${FOLDER}/tmp/b`].map(shows)).toEqual([true, true, true, true, true]);
    expect(["", ` TMPDIR=${FOLDER}`, ` TMPDIR=${FOLDER}/tmpx`, ` TMPDIR=${FOLDER}x/tmp`, ` OLD_TMPDIR=${FOLDER}/tmp`, ` PWD=${FOLDER}/tmp`, ` OWLERY_GATE_NOTES=${FOLDER}/notes.md.bak`, ` TMPDIR=/elsewhere X=a TMPDIR=${FOLDER}/tmp`].map(shows)).toEqual([false, false, false, false, false, false, false, false]);
  });
});

describe("a leftover of an earlier run", () => {
  const OVER = "/private/tmp/owlery-gate-3-over";
  const HEAVY = "/private/tmp/owlery-heavy-4-over";
  const states: Record<string, RunState> = { [OVER]: "ended", [HEAVY]: "ended", "/private/tmp/owlery-gate-1-live": "runs" };
  const earlier = (processes: MachineProcess[], makers: number[] = []): Record<number, string | null> => judged(processes, states, makers, earlierJudgedOf);
  const env = (folder: string): string => ` TMPDIR=${folder}/tmp`;

  it("may be ended where its environment shows a run that has ended, a check's or a heavy command's, with what descends from it, and not on its arguments alone (H2, S9)", () => {
    const processes = [
      listed(601, { command: `node ${OVER}/tmp/a`, environment: env(OVER) }),
      listed(602, { command: `node ${HEAVY}/tmp/a`, environment: env(HEAVY) }),
      listed(603, { parent: 602 }),
      listed(604, { command: `/usr/bin/tail -f ${OVER}/notes.md` }),
      // Its parent hides its environment, and its own shows the run.
      listed(605, { parent: 604, environment: env(OVER) }),
      listed(606, { parent: 604, environment: " TMPDIR=/tmp/other/tmp" }),
      // No reading names one that names no run's folder and descends from no leftover.
      listed(607, { environment: env(OVER) }),
    ];
    expect(earlier(processes)).toEqual({ 601: null, 602: null, 603: null, 604: UNSHOWN, 605: null, 606: UNSHOWN });
  });

  it("is not ended where a folder it names is of a run that cannot be told, and is none where that run runs or where the run that just failed left it (H2, S1, S3)", () => {
    const lost = "/private/tmp/owlery-gate-lost";
    const live = "/private/tmp/owlery-gate-1-live";
    const processes = [
      listed(601, { command: `node ${lost}/tmp/a`, environment: env(lost) }),
      listed(602, { command: `node ${lost}/tmp/a`, environment: env(OVER) }),
      listed(603, { command: `node ${live}/tmp/a`, environment: env(OVER) }),
      naming(604, { environment: env(OVER) }),
      listed(605, { command: `node ${OVER}/tmp/a`, environment: env(live) }),
    ];
    expect(earlier(processes)).toEqual({ 601: UNSHOWN, 602: UNSHOWN, 605: RUNS });
  });

  it("is not ended where a run that still runs stands on it (S14)", () => {
    const over = (pid: number): MachineProcess => listed(pid, { command: `node ${OVER}/tmp/a`, environment: env(OVER) });
    expect(earlier([over(601), over(602), listed(603, { parent: 602 }), over(604)], [601, 603])).toEqual({ 601: STANDS, 602: STANDS, 603: STANDS, 604: null });
  });
});

/** A machine that gives the readings of a case one after another, the last one again and again, holds no live run's folder and stands in for its signals: `holds` are the ids a process holds, and `takes` says what a signal to one does, which ends it where the case names nothing. Its log holds each reading and each signal, a look with the signal 0 aside. */
function machine(readings: ProcessesRead[], holds: number[], takes: (pid: number, signal: string) => "ends" | "stays" | "refused" = () => "ends"): Ending & { log: (string | [number, string])[] } {
  const held = new Set(holds);
  const log: (string | [number, string])[] = [];
  const refuse = (code: string): never => {
    throw Object.assign(new Error(code), { code });
  };
  let given = 0;
  return {
    log,
    waitMs: 0,
    read: () => {
      log.push("read");
      given += 1;
      return Promise.resolve(readings[Math.min(given, readings.length) - 1]!);
    },
    makers: () => Promise.resolve(new Set()),
    signal: (pid, signal) => {
      if (signal !== 0) log.push([pid, signal]);
      if (!held.has(pid)) refuse("ESRCH");
      if (signal === 0) return;
      const taken = takes(pid, signal);
      if (taken === "refused") refuse("EPERM");
      if (taken === "ends") held.delete(pid);
    },
  };
}
const reading = (...processes: MachineProcess[]): ProcessesRead => ({ processes });
/** What became of each leftover, by its id. */
const endsOf = async (ending: Ending): Promise<Record<number, unknown>> => {
  const { left } = await endRunLeftovers(RUN, ending);
  if ("unread" in left) throw new Error(left.unread);
  return Object.fromEntries(left.left.map(({ pid, end }) => [pid, end]));
};
const grouped = (pid: number, more: Partial<MachineProcess> = {}): MachineProcess => listed(pid, { group: 500, ...more });

describe("the ending of a run's leftovers", () => {
  it("reads the machine once and sends nothing where the run left nothing, where its command did not start, and where that reading failed, which it gives (S11, S8)", async () => {
    const none = machine([reading(listed(10))], [10]);
    expect(await endsOf(none)).toEqual({});
    expect(none.log).toEqual(["read"]);
    const unread = machine([{ unread: "`/bin/ps` exited with code 1" }], []);
    expect((await endRunLeftovers(RUN, unread)).left).toEqual({ unread: "`/bin/ps` exited with code 1" });
    expect(unread.log).toEqual(["read"]);
    const unstarted = machine([reading(grouped(501))], [501]);
    expect((await endRunLeftovers({ group: undefined, folder: FOLDER }, unstarted)).left).toEqual({ left: [] });
    expect(unstarted.log).toEqual([]);
  });

  it("reads the machine again before it signals, and sends `SIGTERM` to the id of each process that may be ended and to no other, with no further reading where each has gone (H2, S4, S5)", async () => {
    const on = machine([reading(grouped(501), naming(502), listed(10))], [501, 502, 503, 10]);
    expect(await endsOf(on)).toEqual({ 501: { ended: "SIGTERM" }, 502: { not: UNSHOWN } });
    expect(on.log).toEqual(["read", "read", [501, "SIGTERM"]]);
  });

  it("judges by the reading directly before the signal: one that has gone, whose id another process holds or that has exited by then is neither signalled nor named, one whose group's id a process holds as its own by then is not signalled, and one that appeared since is ended (S7, #1801)", async () => {
    const first = reading(grouped(501), grouped(502), grouped(503), grouped(504, { command: "(bash)" }));
    const second = reading(listed(502, { command: "/usr/bin/other", start: LATER }), grouped(503, { state: "Z" }), grouped(505));
    const on = machine([first, second], [502, 503, 505]);
    expect(await endsOf(on)).toEqual({ 505: { ended: "SIGTERM" } });
    expect(on.log).toEqual(["read", "read", [505, "SIGTERM"]]);
    const led = machine([reading(grouped(501)), reading(listed(500, { command: "/bin/new" }), grouped(501))], [500, 501]);
    expect(await endsOf(led)).toEqual({ 500: { not: UNSHOWN }, 501: { not: UNSHOWN } });
    expect(led.log).toEqual(["read", "read"]);
  });

  it("does not name one that has gone at its signal, names one the system refuses the signal for, and names nothing as ended by a signal that did not go out (S7, S8, S12)", async () => {
    const on = machine([reading(grouped(501), grouped(502), grouped(503))], [502, 503], (pid) => (pid === 502 ? "refused" : "ends"));
    expect(await endsOf(on)).toEqual({ 502: { not: "the system refused the signal" }, 503: { ended: "SIGTERM" } });
  });

  it("signals no process where the second reading failed, and names each as not read again (S8)", async () => {
    const on = machine([reading(grouped(501), naming(502)), { unread: "`/bin/ps` exited with code 1" }], [501, 502]);
    const not = "the processes were not read again";
    expect(await endsOf(on)).toEqual({ 501: { not }, 502: { not } });
    expect(on.log).toEqual(["read", "read"]);
  });

  it("sends `SIGKILL` after a further reading to the same process, by its id and its start, that is still there, one that lost its parent to the first signal among them, and says so (S6, H2)", async () => {
    const parent = naming(501, { environment: OWN });
    const on = machine([reading(parent, listed(502, { parent: 501 })), reading(parent, listed(502, { parent: 501 })), reading(listed(502))], [501, 502], (pid, signal) => (pid === 502 && signal === "SIGTERM" ? "stays" : "ends"));
    expect(await endsOf(on)).toEqual({ 501: { ended: "SIGTERM" }, 502: { ended: "SIGKILL" } });
    expect(on.log).toEqual(["read", "read", [501, "SIGTERM"], [502, "SIGTERM"], "read", [502, "SIGKILL"]]);
  });

  it("sends no `SIGKILL` to one whose id another process holds or that has exited, which its `SIGTERM` ended, to one that has come to belong to a run that still runs, to one it sent no `SIGTERM`, nor where the reading before it failed (S7, S8)", async () => {
    const live = gateFolder(caseFolder());
    cleanups.push(() => void live.remove());
    const run = { group: 500, folder: join(live.folder, "..", "owlery-gate-AbC123") };
    const before = reading(grouped(501), grouped(502), grouped(503), listed(504, { command: `node ${run.folder}/tmp/a` }));
    const after = reading(grouped(501, { start: LATER }), grouped(502, { state: "Z" }), grouped(503, { command: `node ${live.folder}/tmp/b` }), listed(504, { group: 500 }));
    const on = machine([before, before, after], [501, 502, 503, 504], () => "stays");
    const { left } = await endRunLeftovers(run, on);
    expect("left" in left && left.left.map(({ pid, end }) => [pid, end])).toEqual([
      [501, { ended: "SIGTERM" }],
      [502, { ended: "SIGTERM" }],
      [503, { not: RUNS }],
      [504, { not: UNSHOWN }],
    ]);
    expect(on.log).toEqual(["read", "read", [501, "SIGTERM"], [502, "SIGTERM"], [503, "SIGTERM"], "read"]);

    const unread = machine([reading(grouped(501)), reading(grouped(501)), { unread: "no" }], [501], () => "stays");
    expect(await endsOf(unread)).toEqual({ 501: { not: "the processes were not read again" } });
    expect(unread.log).toEqual(["read", "read", [501, "SIGTERM"], "read"]);
  });

  it("names one that is still there after `SIGKILL` as not ended, one refused it as refused, and one that was not read then as not read, and one that has exited as ended with it (S6, S8)", async () => {
    const all = reading(grouped(501), grouped(502), grouped(503));
    const takes = (pid: number, signal: string): "stays" | "refused" => (pid === 502 && signal === "SIGKILL" ? "refused" : "stays");
    const on = machine([all, all, all, reading(grouped(501), grouped(503, { state: "Z" }))], [501, 502, 503], takes);
    expect(await endsOf(on)).toEqual({ 501: { not: "it still ran after SIGKILL" }, 502: { not: "the system refused the signal" }, 503: { ended: "SIGKILL" } });
    const unread = machine([all, all, all, { unread: "no" }], [501], takes);
    expect(await endsOf(unread)).toEqual({ 501: { not: "the processes were not read again" } });
  });

  it("sends no signal once what runs the check is ending: none at all where it is by the second reading, and no `SIGKILL` where it is by the wait, which reads nothing more, or by the reading after it (S10)", async () => {
    const all = reading(grouped(501), grouped(502));
    /** The readings and the signals of an ending where what runs the check is ending itself from the log's entry `from` on. */
    const logged = async (from: number): Promise<unknown[]> => {
      const on = machine([all], [501, 502], () => "stays");
      await endRunLeftovers(RUN, { ...on, stopped: () => on.log.length >= from });
      return on.log;
    };
    expect(await logged(2)).toEqual(["read", "read"]);
    const terms = ["read", "read", [501, "SIGTERM"], [502, "SIGTERM"]];
    expect(await logged(4)).toEqual(terms);
    expect(await logged(5)).toEqual([...terms, "read"]);
    expect(await logged(9)).toEqual([...terms, "read", [501, "SIGKILL"], [502, "SIGKILL"], "read"]);
  });

  it("tells which processes `SIGTERM` goes to directly before the first goes out, and tells nothing where it goes to none (S7c of #1773)", async () => {
    const told: unknown[] = [];
    const on = machine([reading(grouped(501), naming(502), grouped(503))], [501, 502, 503]);
    await endRunLeftovers(RUN, { ...on, sending: (processes) => void told.push(processes.map(({ pid }) => pid), [...on.log]) });
    expect(told).toEqual([[501, 503], ["read", "read"]]);
    await endRunLeftovers(RUN, { ...machine([reading(naming(502))], [502]), sending: () => void told.push("none") });
    expect(told).toHaveLength(2);
  });

  it("gives one that got a signal and still holds its id as not ended where what runs the check is ending, in the wait after `SIGTERM`, at the reading after it and in the wait after `SIGKILL`, and one that has gone or exited by then as ended (S10)", async () => {
    const still = { not: "it still ran after Owlery's signal, as Owlery itself ended" };
    const all = reading(grouped(501), grouped(502), grouped(503));
    /** What became of each where what runs the check is ending from the log's entry `from` on, `third` is the reading after the first wait, 501 ends at its `SIGTERM` and the others stay. */
    const from = async (entry: number, third: ProcessesRead): Promise<Record<number, unknown>> => {
      const on = machine([all, all, third], [501, 502, 503], (pid) => (pid === 501 ? "ends" : "stays"));
      return endsOf({ ...on, stopped: () => on.log.length >= entry });
    };
    const ended = { ended: "SIGTERM" };
    expect(await from(5, all)).toEqual({ 501: ended, 502: still, 503: still });
    expect(await from(6, reading(grouped(502), grouped(503, { state: "Z" })))).toEqual({ 501: ended, 502: still, 503: ended });
    expect(await from(6, { unread: "no" })).toEqual({ 501: ended, 502: still, 503: still });
    expect(await from(8, all)).toEqual({ 501: ended, 502: still, 503: still });
  });

  it("signals no process where the runs' folders were not read, or hold a live run whose maker the reading does not hold, before `SIGTERM` and before `SIGKILL` alike, and asks for the folders beside the run's own (H2, S14)", async () => {
    const not = "the processes were not read again";
    const all = reading(grouped(501), listed(20));
    for (const unknown of [null, new Set([20, 21])]) {
      const asked: string[] = [];
      /** The machine whose runs' folders are read as `unknown` at the reading `from`, counted from the first after the run's end, and hold no live run before it. */
      const failing = (from: number): ReturnType<typeof machine> => {
        const on = machine([all], [501], () => "stays");
        const makers = (parent: string): Promise<ReadonlySet<number> | null> => Promise.resolve(asked.push(parent) < from ? new Set() : unknown);
        return Object.assign(on, { makers });
      };
      const first = failing(1);
      expect(await endsOf(first)).toEqual({ 501: { not } });
      expect(first.log).toEqual(["read", "read"]);
      asked.length = 0;
      const second = failing(2);
      expect(await endsOf(second)).toEqual({ 501: { not } });
      expect(second.log).toEqual(["read", "read", [501, "SIGTERM"], "read"]);
      expect(asked).toEqual(["/private/tmp", "/private/tmp"]);
    }
    const known = Object.assign(machine([all], [501]), { makers: () => Promise.resolve(new Set([20])) });
    expect(await endsOf(known)).toEqual({ 501: { ended: "SIGTERM" } });
  });

  it("sends no `SIGKILL` to one that has come to be the maker of a run that still runs (S14)", async () => {
    let asked = 0;
    const on = Object.assign(machine([reading(grouped(501))], [501], () => "stays"), { makers: () => Promise.resolve(new Set((asked += 1) === 1 ? [] : [501])) });
    expect(await endsOf(on)).toEqual({ 501: { not: STANDS } });
    expect(on.log).toEqual(["read", "read", [501, "SIGTERM"], "read"]);
  });

  it("sends no signal to an id below 2, which names the system's first process or a group (H2)", async () => {
    const on = machine([reading(grouped(0), grouped(1))], [0, 1]);
    expect(await endsOf(on)).toEqual({ 0: { not: "the system refused the signal" }, 1: { not: "the system refused the signal" } });
    expect(on.log).toEqual(["read", "read"]);
  });
});

describe("the ending of earlier runs' leftovers before a second run", () => {
  const over = `/private/tmp/owlery-gate-${String(endedId())}-over`;
  /** A process whose arguments and environment show a run that has ended, using `percent` of a core. */
  const old = (pid: number, percent = 0, more: Partial<MachineProcess> = {}): MachineProcess => listed(pid, { command: `node ${over}/tmp/a`, environment: ` TMPDIR=${over}/tmp`, percent, ...more });
  /** The process that reads, the case's own. */
  const reader = (more: Partial<MachineProcess> = {}): MachineProcess => listed(process.pid, { parent: 90, ...more });
  const endEarlier = async (ending: Ending): Promise<unknown> => (await endRunLeftovers(RUN, ending)).endEarlier();

  it("signals those a reading right before it shows to come from an ended run, each by its id, and gives the first reading's leftovers with what became of each it signalled, none of them one that appeared since (H4, S9)", async () => {
    const first = reading(reader(), old(601, 5), old(602, 50), old(603), old(604), listed(605, { command: `/usr/bin/tail -f ${over}/notes.md` }), old(606));
    const second = reading(reader(), old(601), old(602), old(603), old(604), listed(605, { command: `/usr/bin/tail -f ${over}/notes.md` }), old(607));
    const on = machine([first, second], [601, 602, 603, 604, 605, 607], (pid, signal) => (pid === 603 ? "refused" : pid === 604 ? "stays" : signal === "SIGTERM" && pid === 602 ? "stays" : "ends"));
    expect(await endEarlier(on)).toEqual({
      left: [
        { pid: 602, percent: 50, became: "ended" },
        { pid: 601, percent: 5, became: "ended" },
        { pid: 603, percent: 0, became: "stayed" },
        { pid: 604, percent: 0, became: "stayed" },
        { pid: 605, percent: 0 },
        { pid: 606, percent: 0 },
      ],
    });
    expect(on.log).toEqual(["read", "read", [601, "SIGTERM"], [602, "SIGTERM"], [603, "SIGTERM"], [604, "SIGTERM"], "read", [602, "SIGKILL"], [604, "SIGKILL"], "read"]);
  });

  it("reads nothing more and signals nothing where earlier runs left nothing, where the first reading failed and where the command did not start, and signals nothing where the second reading failed, where the runs' folders were not read or where what runs the check is ending (S8, S10, S11, S14)", async () => {
    const none = machine([reading(reader())], []);
    expect(await endEarlier(none)).toEqual({ left: [] });
    expect(none.log).toEqual(["read"]);
    const unread = machine([{ unread: "no" }], []);
    expect(await endEarlier(unread)).toEqual({ unread: "no" });
    expect(unread.log).toEqual(["read"]);
    const unstarted = machine([reading(old(601))], [601]);
    expect("unread" in (await (await endRunLeftovers({ group: undefined, folder: FOLDER }, unstarted)).endEarlier())).toBe(true);
    expect(unstarted.log).toEqual([]);
    const all = reading(reader(), old(601));
    const failed = machine([all, { unread: "no" }], [601]);
    const ending = { ...machine([all], [601]), stopped: () => true };
    const unlisted = Object.assign(machine([all], [601]), { makers: () => Promise.resolve(null) });
    for (const on of [failed, ending, unlisted]) {
      expect(await endEarlier(on)).toEqual({ left: [{ pid: 601, percent: 0 }] });
      expect(on.log).toEqual(["read", "read"]);
    }
  });

  it("never signals the process that reads, a process it descends from or one that descends from it, where each is shown to come from an ended run, nor any where the reading does not hold the process that reads (S15)", async () => {
    const own = old(process.pid, 0, { parent: 602 });
    const processes = [old(601), old(602, 0, { parent: 601 }), own, listed(603, { parent: process.pid }), old(604, 0, { parent: 601 })];
    const on = machine([reading(...processes)], [601, 602, process.pid, 603, 604]);
    await endEarlier(on);
    expect(on.log).toEqual(["read", "read", [604, "SIGTERM"]]);
    const without = machine([reading(old(604))], [604]);
    await endEarlier(without);
    expect(without.log).toEqual(["read", "read"]);
  });

  it("never signals the maker of a run that still runs, a process it descends from or one that descends from it (S14)", async () => {
    const on = Object.assign(machine([reading(reader(), old(601), old(602, 0, { parent: 601 }), listed(603, { parent: 602 }), old(604))], [601, 602, 603, 604]), { makers: () => Promise.resolve(new Set([602])) });
    await endEarlier(on);
    expect(on.log).toEqual(["read", "read", [604, "SIGTERM"]]);
  });
});

describe("the count of earlier runs' leftovers and their ending", () => {
  it("name the same processes where one of them is the maker of a run that still runs: the maker, which is not signalled, and neither that run's shell nor what stands below it (S1 of #1760, S14)", async () => {
    const parent = caseFolder();
    // The maker is a real process of the case's, since the folder's name is read as the machine's own.
    const maker = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', parent], { stdio: "ignore" });
    cleanups.push(() => maker.kill());
    const pid = maker.pid ?? 0;
    const live = join(parent, `owlery-gate-${String(pid)}-live`);
    mkdirSync(live);
    const over = join(parent, `owlery-gate-${String(endedId())}-over`);
    const shown = { command: `node ${over}/tmp/a`, environment: ` TMPDIR=${over}/tmp` };
    const processes = [listed(process.pid, { parent: 90 }), listed(pid, shown), listed(602, { parent: pid, command: "/bin/sh -c pnpm test" }), listed(603, { parent: 602, environment: ` TMPDIR=${live}/tmp` }), listed(604, { parent: 603, command: `/bin/sh ${live}/tmp/a` }), listed(605, shown)];
    const on = Object.assign(machine([reading(...processes)], [pid, 602, 603, 604, 605]), { makers: runningMakers });
    const earlier = await (await endRunLeftovers({ group: 500, folder: join(parent, "owlery-gate-AbC123") }, on)).endEarlier();
    if ("unread" in earlier) throw new Error(earlier.unread);
    expect(new Map(earlier.left.map(({ pid: each, became }) => [each, became]))).toEqual(new Map([[605, "ended"], [pid, undefined]]));
    expect(on.log).toEqual(["read", "read", [605, "SIGTERM"]]);
  });
});

/** A temporary folder of the case's, by its real path, whose removal ends the processes that wait on it. */
function caseFolder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-ends-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** Runs a command as a check's, in a run's folder of `parent`, and gives that folder and the run once the command has ended. `beside` is called with the folder before the command starts. */
async function ranIn(parent: string, command: string, out: string, beside: (folder: string) => void = () => undefined): Promise<{ group: number | undefined; folder: string }> {
  const run = gateFolder(parent);
  beside(run.folder);
  const started = startGate({ command, cwd: out, env: { PATH: process.env.PATH ?? "/usr/bin:/bin", OUT: out, ...run.variables } });
  expect((await started.ended).exitCode).toBe(0);
  return { group: started.pid, folder: run.folder };
}

describe("the machine's own processes", () => {
  it("that a run left are ended: one in the group of its shell, and one in a group of its own whose arguments name the run's folder and whose environment shows the run, with its child; and a `tail` and a program of the person's on the run's folder keep running, as does a `/bin/sh` the run detached with an empty environment (S4, S5)", async () => {
    const out = caseFolder();
    const people: number[] = [];
    /** Starts a process beside the run, as a person does, whose parent is the case's process. */
    const person = (file: string, args: string[], env: NodeJS.ProcessEnv = process.env): void => {
      const child = spawn(file, args, { stdio: "ignore", env });
      cleanups.push(() => child.kill());
      people.push(child.pid ?? 0);
    };
    // With an empty environment nothing shows that the run started it, also where macOS shows the environment of its own programs (#1848). The run ends once the shell runs, since `env` itself starts with the run's.
    const detached = `/usr/bin/env -i /bin/sh -c ': > "$1/shell.on"; while [ -d "$1" ]; do sleep 0.05; done' "$TMPDIR/x" "$OUT"`;
    // A shell with job control starts what it runs in the background in a group of its own.
    const command = `${leaves("group")}; ${leavesHeld(out)}; set -m; ${detached} >/dev/null 2>&1 & echo $! > "$OUT/shell.pid"; while [ ! -e "$OUT/shell.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`;
    const run = await ranIn(caseFolder(), command, out, (folder) => {
      writeFileSync(join(folder, "notes.md"), "");
      person("/usr/bin/tail", ["-f", join(folder, "notes.md")]);
      person(process.execPath, ["-e", "setInterval(() => {}, 1000)", join(folder, "notes.md")], { ...process.env, ELECTRON_RUN_AS_NODE: "1" });
    });
    const [group, held, child, shell] = ["group", "held", "child", "shell"].map((name) => Number(leftPid(out, name)));
    const { left } = await endRunLeftovers(run);
    const ends = "left" in left ? Object.fromEntries(left.left.map(({ pid, end }) => [pid, end])) : {};
    expect(ends).toEqual({ [group!]: { ended: "SIGTERM" }, [held!]: { ended: "SIGTERM" }, [child!]: { ended: "SIGTERM" }, [shell!]: { not: UNSHOWN }, [people[0]!]: { not: UNSHOWN }, [people[1]!]: { not: UNSHOWN } });
    expect([group!, held!, child!, shell!, ...people].map(alive)).toEqual([false, false, false, true, true, true]);
  });

  it("that a run left are not ended while one is the maker of a run whose folder stands, though no process names that folder, and are ended once it is gone (S14)", async () => {
    const out = caseFolder();
    const parent = caseFolder();
    const run = await ranIn(parent, `${leaves("group")}; ${leavesHeld(out)}`, out);
    const [group, held, child] = ["group", "held", "child"].map((name) => Number(leftPid(out, name)));
    const made = join(parent, `owlery-gate-${String(held)}-aB3dE6`);
    mkdirSync(made);
    const ends = async (): Promise<unknown> => {
      const { left } = await endRunLeftovers(run);
      return "left" in left && Object.fromEntries(left.left.map(({ pid, end }) => [pid, end]));
    };
    expect(await ends()).toEqual({ [group!]: { ended: "SIGTERM" }, [held!]: { not: STANDS }, [child!]: { not: RUNS } });
    expect([group!, held!, child!].map(alive)).toEqual([false, true, true]);
    rmdirSync(made);
    expect(await ends()).toEqual({ [held!]: { ended: "SIGTERM" }, [child!]: { ended: "SIGTERM" } });
  });

  it("that a run left and that ignore `SIGTERM` are ended with `SIGKILL` after the wait (S6)", async () => {
    const out = caseFolder();
    const run = await ranIn(caseFolder(), `/usr/bin/perl -e '$SIG{TERM} = "IGNORE"; ${LEFT_PROGRAM}' "$OUT" deaf >/dev/null 2>&1 & echo $! > "$OUT/deaf.pid"; while [ ! -e "$OUT/deaf.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`, out);
    const deaf = Number(leftPid(out, "deaf"));
    const { left } = await endRunLeftovers(run, { waitMs: 100 });
    expect("left" in left && left.left.map(({ pid, end }) => [pid, end])).toEqual([[deaf, { ended: "SIGKILL" }]]);
    await until(() => (alive(deaf) ? undefined : true), "the end of the process that ignores `SIGTERM`");
  });

  it("are read with the environment of a program that is not the system's own, after its arguments, only where the environments are asked for, and `/bin/sh`'s command line holds none of its own, which is read apart from it or, where macOS hides it, not at all (H2)", async () => {
    const out = caseFolder();
    const wait = "while (require('node:fs').existsSync(process.argv[1])) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)";
    const node = spawn(process.execPath, ["-e", wait, out, "MARK=argument"], { stdio: "ignore", env: { ELECTRON_RUN_AS_NODE: "1", MARK: "environment" } });
    const shell = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', out], { stdio: "ignore", env: { PATH: "/usr/bin:/bin", MARK: "environment" } });
    const found = async (environments: boolean): Promise<(MachineProcess | undefined)[]> => {
      const read = await readProcesses(environments);
      if ("unread" in read) throw new Error(read.unread);
      return [node, shell].map((child) => read.processes.find(({ pid }) => pid === child.pid));
    };
    const [ofNode, ofShell] = await found(true);
    expect([ofNode?.command.endsWith(`${out} MARK=argument`), / MARK=(\S+)/u.exec(ofNode?.environment ?? "")?.[1], ofShell?.command.endsWith(` ${out}`)]).toEqual([true, "environment", true]);
    // macOS hides it where System Integrity Protection is on, and shows it whole where that is off, as on GitHub's runner (#1848).
    expect(["", " PATH=/usr/bin:/bin MARK=environment"]).toContain(ofShell?.environment);
    expect((await found(false)).map((each) => each?.environment)).toEqual(["", ""]);
  });
});
