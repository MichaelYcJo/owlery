// The end of what a run of the launcher `test-in-electron.mjs` left on the
// machine once a signal ended it (issue #2109). Vitest ends at a signal and
// leaves the programs that run the cases, and with them the built apps and
// their daemons, at work on a machine whose slots would then read free. So
// the launcher ends them once vitest has ended, before it removes the run's
// folder and frees its slots. A process of a run is told by the path of the
// run's folder (`suite-folder.mjs`) in its arguments or its environment, or by
// descending from such a one, and never by a program's name, so what another
// run or a person started goes on. A run whose vitest ended with a code of
// its own is not read (docs/testing.md, "The runs of a work item").
// Each reading and each signal goes through what the caller hands
// `endRunProcesses`, so a case hands it the processes it started and a signal
// that reaches no other. A run over a break of this module, such as a mutant,
// runs `test/suite-ends.test.ts` alone, whose cases hand it both, under a
// launcher of another worktree or clone: a launcher that reads the break would
// signal the machine's processes by it.
import { execFile } from "node:child_process";
import { performance } from "node:perf_hooks";

/** How long a process has after its `SIGTERM` before it gets `SIGKILL`. */
export const KILL_AFTER_MS = 2_000;

/** How long the whole ending takes at most. */
export const WITHIN_MS = 10_000;

/** How long the ending lets pass between two readings. */
const READ_AGAIN_MS = 100;

/** How often one reading runs `/bin/ps` again where a signal that is not its own limit ended it: an interrupt typed at a terminal and the hang-up of one that closes go to the whole process group, `/bin/ps` among them. */
const RUNS_AGAIN = 3;

/** How many bytes of a reading are read: far more than the processes of a machine print. */
const READ_BYTES = 64 * 1024 * 1024;

/** The arguments `/bin/ps` reads every process of the machine with: on each line the id, the parent's id, the state and the start, and the whole command line followed by the environment last. macOS shows no environment of its own programs, such as `/bin/sh`, where System Integrity Protection is on. */
const PS_ARGS = ["-axwwE", "-o", "pid=,ppid=,stat=,lstart=,command="];

/** One line of the reading. The start is as `lstart` prints it in the locale `C`, such as `Tue Dec 22 09:05:01 2026`. */
const PROCESS_LINE = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+([A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d{2}:\d{2}:\d{2} \d{4})(?:\s(.*))?$/u;

/**
 * @typedef {object} Shown One process of a reading.
 * @property {number} pid
 * @property {number} parent The id of its parent, 1 where the process that started it has ended.
 * @property {string} state Its state, whose first letter `Z` says that it has exited and its parent has not read it.
 * @property {string} start When it started. With the id it tells the process from a later one that holds the same id.
 * @property {string} text Its command line, followed by its environment where the system shows one.
 */

/** @typedef {{ processes: Shown[] } | { unread: string }} Reading The processes of the machine, or why they were not read. */

/** The processes of the text `/bin/ps` printed with `PS_ARGS`. A line that does not read as a process is left out. */
export function processesOf(/** @type {string} */ printed) {
  return printed.split("\n").flatMap((line) => {
    const [, pid, parent, state = "", start = "", text = ""] = PROCESS_LINE.exec(line) ?? [];
    return pid === undefined ? [] : [{ pid: Number(pid), parent: Number(parent), state, start, text }];
  });
}

/**
 * Reads every process of the machine with the program `ps`, `/bin/ps` where
 * none is given, within `limitMs`. It prints times in the locale `C`, and the
 * characters of a path as they are. It never rejects.
 *
 * @param {number} limitMs
 * @param {string} [ps]
 * @returns {Promise<Reading>}
 */
export async function readProcesses(limitMs, ps = "/bin/ps") {
  const until = performance.now() + limitMs;
  for (let run = 0; ; run++) {
    /** @type {{ error: (Error & { code?: unknown, signal?: unknown, killed?: boolean }) | null, printed: string }} */
    const { error, printed } = await new Promise((resolve) => {
      const options = { encoding: /** @type {const} */ ("utf8"), timeout: Math.max(1, Math.ceil(until - performance.now())), killSignal: /** @type {const} */ ("SIGKILL"), maxBuffer: READ_BYTES, env: { ...process.env, LC_ALL: "", LC_CTYPE: "UTF-8", LC_TIME: "C" } };
      try {
        execFile(ps, PS_ARGS, options, (error, printed) => resolve({ error, printed }));
      } catch (error) {
        // A start a sandbox refuses throws here in place of an answer.
        resolve({ error: error instanceof Error ? error : new Error(String(error)), printed: "" });
      }
    });
    if (error === null) {
      const processes = processesOf(printed);
      return processes.length === 0 ? { unread: `${ps} printed no line that reads as a process` } : { processes };
    }
    if (error.killed === true) return { unread: `${ps} was ended before it had printed them all` };
    if (typeof error.signal !== "string" || error.signal === "") return { unread: typeof error.code === "number" ? `${ps} exited with code ${String(error.code)}` : `${ps} did not start: ${error.message}` };
    if (run === RUNS_AGAIN || performance.now() >= until) return { unread: `the signal ${error.signal} ended ${ps}` };
  }
}

/** What tells one process of a reading from every other, a later one of the same id among them. */
function identity(/** @type {Shown} */ { pid, start }) {
  return `${pid} ${start}`;
}

/**
 * The processes of the run whose folder is `folder`, a real path, among those
 * of one reading: each whose arguments or environment hold that path, with or
 * without a leading `/private`, each that `known` holds from an earlier
 * reading, whose own origin may show no more once its parent has ended, and
 * each that descends from one of these. One that has exited is none, and
 * neither is the process `self`, the launcher, nor any it descends from.
 *
 * @param {readonly Shown[]} processes
 * @param {{ folder: string, known?: { has: (identity: string) => boolean }, self?: number }} run
 * @returns {Shown[]}
 */
export function runProcesses(processes, { folder, known = new Set(), self = process.pid }) {
  // A text that holds the path with the leading `/private` holds it without it too.
  const path = folder.replace(/^\/private(?=\/)/u, "");
  const parents = new Map(processes.map(({ pid, parent }) => [pid, parent]));
  /** The launcher and what it descends from. */
  const above = new Set();
  for (let /** @type {number | undefined} */ at = self; at !== undefined && !above.has(at); at = parents.get(at)) above.add(at);
  /** @type {Map<number, Shown[]>} */
  const children = new Map();
  for (const each of processes) children.set(each.parent, [...(children.get(each.parent) ?? []), each]);
  /** @type {Map<number, Shown>} */
  const found = new Map();
  const reach = (/** @type {Shown} */ each) => {
    if (above.has(each.pid) || found.has(each.pid)) return;
    found.set(each.pid, each);
    for (const child of children.get(each.pid) ?? []) reach(child);
  };
  for (const each of processes) if (known.has(identity(each)) || each.text.includes(path)) reach(each);
  return [...found.values()].filter(({ state }) => !state.startsWith("Z"));
}

/**
 * Ends the processes of the run whose folder is `folder` (`runProcesses`), and
 * gives once a reading shows none, or once `withinMs` have passed. `SIGTERM`
 * goes to each at the first reading that shows it, so a process that one of
 * them starts meanwhile, as an app starts a daemon in place of one that ended,
 * is ended too, and `SIGKILL` to each that a reading still shows `killAfterMs`
 * later. A signal follows a reading made for it, by the process's id and its
 * start. Where the processes could not be read, it signals none and says so in
 * one line, and where one still runs at the end, it names it in one, each with
 * the folder. A reading that fails after one that did not is made again.
 * `read` reads the processes within the time it is given, `signal` signals one
 * by its id, and `self` is the launcher's id.
 *
 * @param {{ folder: string, say: (line: string) => void, read?: (limitMs: number) => Promise<Reading>, signal?: (pid: number, name: NodeJS.Signals) => void, self?: number, killAfterMs?: number, withinMs?: number }} run
 * @returns {Promise<void>}
 */
export async function endRunProcesses({ folder, say, read = readProcesses, signal = (pid, name) => void process.kill(pid, name), self = process.pid, killAfterMs = KILL_AFTER_MS, withinMs = WITHIN_MS }) {
  const until = performance.now() + withinMs;
  const send = (/** @type {number} */ pid, /** @type {NodeJS.Signals} */ name) => {
    try {
      signal(pid, name);
    } catch {
      // It ended before the signal, or the system refuses it, and the next reading tells which.
    }
  };
  /** The processes `SIGTERM` went to, each with when it did, or null once `SIGKILL` has gone to it too. */
  /** @type {Map<string, number | null>} */
  const asked = new Map();
  /** The run's processes as the last reading that did not fail shows them. */
  /** @type {Shown[] | null} */
  let running = null;
  for (;;) {
    const got = await read(until - performance.now());
    if ("processes" in got) running = runProcesses(got.processes, { folder, known: asked, self });
    else if (running === null) return say(`The launcher could not read which processes its run in ${folder} left, and ended none of them: ${got.unread}.`);
    if (running.length === 0) return;
    const now = performance.now();
    if ("processes" in got)
      for (const each of running) {
        const since = asked.get(identity(each));
        if (since === undefined) {
          asked.set(identity(each), now);
          send(each.pid, "SIGTERM");
        } else if (since !== null && now - since >= killAfterMs) {
          asked.set(identity(each), null);
          send(each.pid, "SIGKILL");
        }
      }
    if (performance.now() + READ_AGAIN_MS >= until) return say(`The launcher's run in ${folder} left what did not end within ${withinMs / 1000} s: ${running.map(({ pid }) => `process ${pid}`).join(", ")}.`);
    await new Promise((resolve) => setTimeout(resolve, READ_AGAIN_MS));
  }
}
