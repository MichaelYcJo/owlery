// layer: process
// The end of what a run of a check's command left (`src/daemon/leftover-ends.ts`,
// #1761): which leftover of a reading may be ended, what is read again before
// each signal, which signal goes to whom, and what is said of each. The cases
// over given readings hand the module the readings and a stand-in for the
// signals, so none of them signals a process. The cases with real processes
// start them in a run's folder of the case's own, whose parent is the case's
// folder, so the reading of the machine's own processes names no other run's,
// and every process a case starts ends with that folder where Owlery did not
// end it. What the record and the failure of a run say of them stands in
// `chain-gate-leftovers.test.ts` and `chain-command-gate-leftovers.test.ts`,
// and the words themselves in `gate-leftovers.test.ts`.
import { spawn } from "node:child_process";
import { mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { startGate } from "../src/daemon/gate";
import { gateFolder } from "../src/daemon/gate-folder";
import { type MachineProcess, type ProcessesRead, readProcesses } from "../src/daemon/gate-leftovers";
import { type Ending, endRunLeftovers, environmentShows, judgedOf } from "../src/daemon/leftover-ends";
import type { RunState } from "../src/daemon/run-makers";
import { alive } from "./built-app";
import { LEFT_PROGRAM, leaves, leavesHeld, leftPid } from "./left-processes";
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

/** Why each leftover of a reading may not be ended, or null where it may, by its id. */
const judged = (processes: MachineProcess[], states: Record<string, RunState> = {}): Record<number, string | null> => Object.fromEntries(judgedOf(processes, RUN, (folder) => states[folder] ?? "untold").left.map(({ process, not }) => [process.pid, not]));

const UNSHOWN = "nothing shows that the run started it";
const RUNS = "it belongs to a run that still runs";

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

  it("is shown by an environment that gives `TMPDIR` as the folder's `tmp` or a path inside it, or `OWLERY_GATE_NOTES` as its `notes.md`, by either path macOS gives the folder, and by no other variable, no other folder and no variable that stands twice with another value (H2)", () => {
    const shows = (environment: string): boolean => environmentShows(environment, FOLDER);
    const bare = "/tmp/owlery-gate-AbC123";
    expect([` TMPDIR=${FOLDER}/tmp`, ` A=1 TMPDIR=${bare}/tmp/deep/er B=2`, ` TMPDIR=/elsewhere OWLERY_GATE_NOTES=${FOLDER}/notes.md`, ` OWLERY_GATE_NOTES=${bare}/notes.md`, ` TMPDIR=${FOLDER}/tmp X=a TMPDIR=${FOLDER}/tmp/b`].map(shows)).toEqual([true, true, true, true, true]);
    expect(["", ` TMPDIR=${FOLDER}`, ` TMPDIR=${FOLDER}/tmpx`, ` TMPDIR=${FOLDER}x/tmp`, ` OLD_TMPDIR=${FOLDER}/tmp`, ` PWD=${FOLDER}/tmp`, ` OWLERY_GATE_NOTES=${FOLDER}/notes.md.bak`, ` TMPDIR=/elsewhere X=a TMPDIR=${FOLDER}/tmp`].map(shows)).toEqual([false, false, false, false, false, false, false, false]);
  });
});

/** A machine that gives the readings of a case one after another, the last one again and again, and stands in for its signals: `holds` are the ids a process holds, and `takes` says what a signal to one does, which ends it where the case names nothing. Its log holds each reading and each signal, a look with the signal 0 aside. */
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

  it("sends no signal to an id below 2, which names the system's first process or a group (H2)", async () => {
    const on = machine([reading(grouped(0), grouped(1))], [0, 1]);
    expect(await endsOf(on)).toEqual({ 0: { not: "the system refused the signal" }, 1: { not: "the system refused the signal" } });
    expect(on.log).toEqual(["read", "read"]);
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
  it("that a run left are ended: one in the group of its shell, and one in a group of its own whose arguments name the run's folder and whose environment shows the run, with its child; and a `tail` and a program of the person's on the run's folder keep running, as does a `/bin/sh` the run detached (S4, S5)", async () => {
    const out = caseFolder();
    const people: number[] = [];
    /** Starts a process beside the run, as a person does, whose parent is the case's process. */
    const person = (file: string, args: string[], env: NodeJS.ProcessEnv = process.env): void => {
      const child = spawn(file, args, { stdio: "ignore", env });
      cleanups.push(() => child.kill());
      people.push(child.pid ?? 0);
    };
    const detached = `/bin/sh -c 'while [ -d "$1" ]; do sleep 0.05; done' "$TMPDIR/x" "$OUT"`;
    // A shell with job control starts what it runs in the background in a group of its own.
    const command = `${leaves("group")}; ${leavesHeld(out)}; set -m; ${detached} >/dev/null 2>&1 & echo $! > "$OUT/shell.pid"`;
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

  it("that a run left and that ignore `SIGTERM` are ended with `SIGKILL` after the wait (S6)", async () => {
    const out = caseFolder();
    const run = await ranIn(caseFolder(), `/usr/bin/perl -e '$SIG{TERM} = "IGNORE"; ${LEFT_PROGRAM}' "$OUT" deaf >/dev/null 2>&1 & echo $! > "$OUT/deaf.pid"; while [ ! -e "$OUT/deaf.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`, out);
    const deaf = Number(leftPid(out, "deaf"));
    const { left } = await endRunLeftovers(run, { waitMs: 100 });
    expect("left" in left && left.left.map(({ pid, end }) => [pid, end])).toEqual([[deaf, { ended: "SIGKILL" }]]);
    await until(() => (alive(deaf) ? undefined : true), "the end of the process that ignores `SIGTERM`");
  });

  it("are read with the environment of a program that is not the system's own, after its arguments, only where the environments are asked for, and with none of `/bin/sh`'s (H2)", async () => {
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
    expect([ofNode?.command.endsWith(`${out} MARK=argument`), / MARK=(\S+)/u.exec(ofNode?.environment ?? "")?.[1], ofShell?.environment]).toEqual([true, "environment", ""]);
    expect((await found(false)).map((each) => each?.environment)).toEqual(["", ""]);
  });
});
