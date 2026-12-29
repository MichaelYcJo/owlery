// The end of what a run of the launcher `test-in-electron.mjs` left on the
// machine once a signal ended it (issue #2109), by the launcher itself, or,
// where the launcher was killed, by the next one. Vitest ends at a signal and
// leaves the programs that run the cases, and with them the built apps and
// their daemons, at work on a machine whose slots would then read free. So
// the launcher ends them once vitest has ended, before it removes the run's
// folder and frees its slots. A process of a run is told by the path of the
// run's folder (`suite-folder.mjs`) in its environment, by that path in its
// arguments where nothing else can tell it (`tells`), or by descending from
// such a one, and never by a program's name, so what another run or a person
// started goes on. A run whose vitest ended with a code of its own is not read
// (docs/testing.md, "The runs of a work item").
// No program answers `SIGKILL`, so what a killed launcher's run left, its
// vitest among it, goes on beside slots that read free. A launcher that asked
// for slots ends it before it starts its own vitest (`endKilledRuns`). It
// reads every process of the machine for it, where other runs are at work, so
// it leaves a process where anything it reads leaves in doubt that the
// launcher of that process's run is dead.
// Each reading and each signal goes through what the caller hands
// `endRunProcesses` and `endKilledRuns`, so a case hands them the processes it
// started and a signal that reaches no other. A run over a break of this
// module, such as a mutant, runs `test/suite-ends.test.ts` alone, whose cases
// hand it both, under a launcher of another worktree or clone: a launcher that
// reads the break signals the machine's processes by it, before its vitest
// starts and at a signal.
import { execFile } from "node:child_process";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { COMMAND_FILE, NOT_RUNNING, SUITE_FOLDER_PREFIX } from "./suite-folder.mjs";
import { unheld } from "./suite-folders-left.mjs";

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

/** What `/bin/ps` prints of each process, on one line: the id, the parent's id, the state and the start, and the whole command line last. */
const COLUMNS = ["-o", "pid=,ppid=,stat=,lstart=,command="];

/** The arguments `/bin/ps` reads every process of the machine with, whose environment then follows the command line. macOS shows no environment of its own programs, such as `/bin/sh`, where System Integrity Protection is on. */
const WITH_ENVIRONMENT = ["-axwwE", ...COLUMNS];

/** The same with the command line alone. */
const COMMAND_LINE_ALONE = ["-axww", ...COLUMNS];

/** One line of the reading. The start is as `lstart` prints it in the locale `C`, such as `Tue Dec 22 09:05:01 2026`. */
const PROCESS_LINE = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+([A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d{2}:\d{2}:\d{2} \d{4})(?:\s(.*))?$/u;

/**
 * @typedef {object} Shown One process of a reading.
 * @property {number} pid
 * @property {number} parent The id of its parent, 1 where the process that started it has ended.
 * @property {string} state Its state, whose first letter `Z` says that it has exited and its parent has not read it.
 * @property {string} start When it started. With the id it tells the process from a later one that holds the same id.
 * @property {string} text Its command line, followed by its environment where the system shows one.
 * @property {string} [args] Its command line alone, where `readWithArguments` read it.
 */

/** @typedef {{ processes: Shown[] } | { unread: string }} Reading The processes of the machine, or why they were not read. */

/** The processes of the text `/bin/ps` printed with `COLUMNS`. A line that does not read as a process is left out. */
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
 * @param {readonly string[]} [args]
 * @returns {Promise<Reading>}
 */
export async function readProcesses(limitMs, ps = "/bin/ps", args = WITH_ENVIRONMENT) {
  const until = performance.now() + limitMs;
  for (let run = 0; ; run++) {
    /** @type {{ error: (Error & { code?: unknown, signal?: unknown, killed?: boolean }) | null, printed: string }} */
    const { error, printed } = await new Promise((resolve) => {
      const options = { encoding: /** @type {const} */ ("utf8"), timeout: Math.max(1, Math.ceil(until - performance.now())), killSignal: /** @type {const} */ ("SIGKILL"), maxBuffer: READ_BYTES, env: { ...process.env, LC_ALL: "", LC_CTYPE: "UTF-8", LC_TIME: "C" } };
      try {
        execFile(ps, args, options, (error, printed) => resolve({ error, printed }));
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
 * Reads the processes as `readProcesses` does, each with its command line
 * alone in `args`, which tells what a process was given from what its
 * environment holds: a command that quotes a variable is no process that has
 * it. One that the second reading does not show has none.
 *
 * @param {number} limitMs
 * @param {string} [ps]
 * @returns {Promise<Reading>}
 */
export async function readWithArguments(limitMs, ps) {
  const [whole, alone] = await Promise.all([readProcesses(limitMs, ps), readProcesses(limitMs, ps, COMMAND_LINE_ALONE)]);
  if ("unread" in whole) return whole;
  if ("unread" in alone) return alone;
  const given = new Map(alone.processes.map((each) => [identity(each), each.text]));
  return { processes: whole.processes.map((each) => ({ ...each, args: given.get(identity(each)) })) };
}

/** Whether the process has exited and its parent has not read it yet. */
function exited(/** @type {Shown} */ { state }) {
  return state.startsWith("Z");
}

/**
 * Each process for which `folderOf` gives the folder of its run, and each that
 * descends from one of these at this reading, with that folder. The process
 * `self`, the launcher, is never among them, and neither is any it descends
 * from.
 *
 * @param {readonly Shown[]} processes
 * @param {number} self
 * @param {(each: Shown) => string | undefined} folderOf
 * @returns {{ each: Shown, folder: string }[]}
 */
function reached(processes, self, folderOf) {
  const parents = new Map(processes.map(({ pid, parent }) => [pid, parent]));
  /** The launcher and what it descends from. */
  const above = new Set();
  for (let /** @type {number | undefined} */ at = self; at !== undefined && !above.has(at); at = parents.get(at)) above.add(at);
  /** @type {Map<number, Shown[]>} */
  const children = new Map();
  for (const each of processes) children.set(each.parent, [...(children.get(each.parent) ?? []), each]);
  /** @type {Map<number, { each: Shown, folder: string }>} */
  const found = new Map();
  const reach = (/** @type {Shown} */ each, /** @type {string} */ folder) => {
    if (above.has(each.pid) || found.has(each.pid)) return;
    found.set(each.pid, { each, folder });
    for (const child of children.get(each.pid) ?? []) reach(child, folder);
  };
  for (const each of processes) {
    const folder = folderOf(each);
    if (folder !== undefined) reach(each, folder);
  }
  return [...found.values()];
}

/** The variables in which a shell names the folder it stands in and the one before, each up to the next variable. */
const STOOD_IN = / (?:OLD)?PWD=.*?(?= [A-Za-z_][A-Za-z0-9_]*=|$)/gu;

/**
 * What tells the run of a process of `readWithArguments`: its environment, and
 * its arguments where its parent is process 1 and the system shows no
 * environment of it, as of its own programs. Arguments that a caller which
 * runs gave, or that stand beside an environment which is shown, tell nothing
 * by themselves: a person's editor, or an agent's session, names a file of the
 * folder so. Neither do the folder a shell stood in and the one before it,
 * which each program a person or an agent starts there has in its environment
 * as `PWD` and `OLDPWD`. A process whose command line the second reading does
 * not show tells nothing.
 *
 * @param {Shown} each
 * @returns {{ environment: string, args: string }}
 */
function tells({ args, text, parent }) {
  if (args === undefined || !text.startsWith(args)) return { environment: "", args: "" };
  const environment = text.slice(args.length);
  return { environment: environment.replace(STOOD_IN, ""), args: parent === 1 && environment.trim() === "" ? args : "" };
}

/**
 * The processes of the run whose folder is `folder`, a real path, among those
 * of one reading of `readWithArguments`: each whose environment or arguments
 * tell that path (`tells`), with or without a leading `/private`, each that
 * `known` holds from an earlier reading, whose own origin may show no more
 * once its parent has ended, and each that descends from one of these. One
 * that has exited is none, and neither is the process `self`, the launcher,
 * nor any it descends from.
 *
 * @param {readonly Shown[]} processes
 * @param {{ folder: string, known?: { has: (identity: string) => boolean }, self?: number }} run
 * @returns {Shown[]}
 */
export function runProcesses(processes, { folder, known = new Set(), self = process.pid }) {
  // A text that holds the path with the leading `/private` holds it without it too.
  const path = folder.replace(/^\/private(?=\/)/u, "");
  const named = (/** @type {Shown} */ each) => Object.values(tells(each)).some((text) => text.includes(path));
  return reached(processes, self, (each) => (known.has(identity(each)) || named(each) ? folder : undefined)).flatMap(({ each }) => (exited(each) ? [] : [each]));
}

/** The file whose name the arguments of every launcher hold. */
const LAUNCHER = "test-in-electron.mjs";

/** The name of a run's folder as `suite-folder.mjs#suiteFolder` made it, with its launcher's id, where a path goes on inside it. */
const RUN_FOLDER = new RegExp(`/${SUITE_FOLDER_PREFIX}([1-9][0-9]*)-[A-Za-z0-9]{6}(?=/)`, "gu");

/** The run's app folder (`test/run-app.ts`) in the environment of a process, which its launcher gave vitest, up to the next variable. */
const APP_FOLDER = / OWLERY_TEST_APP=(\/.*?)(?= [A-Za-z_][A-Za-z0-9_]*=|$)/u;

/**
 * The folders of runs that `text` names a path inside of, the outer one first,
 * each with its launcher's id. A path can hold a space, so each `/` a path can
 * begin at gives one, and the caller tells which of them stand.
 */
function foldersIn(/** @type {string} */ text) {
  return [...text.matchAll(RUN_FOLDER)].flatMap(({ index, 0: name, 1: id = "" }) => {
    const upTo = text.slice(0, index + name.length);
    return [...upTo.matchAll(/(?<![^\s"'`=:(])\//gu)].map(({ index: from }) => ({ path: upTo.slice(from), id }));
  });
}

/**
 * The real path of the folder `path` of a run whose launcher had the id `id`,
 * where that launcher was killed, and undefined otherwise. A launcher that
 * ends any other way takes its folder with it, so the folder of a killed one
 * stands, a folder of the person's own, and no process of `holders`, those of
 * a reading by their ids, is that launcher. A launcher that lives is one of
 * them whatever it does, a run that waits or is suspended among them, since
 * each reading that shows a process of a run shows the launcher that started
 * it. A process that holds the id is the launcher where its arguments name
 * one, and where it started no later than the folder was made, whatever the
 * system shows of it, unless it is ending. Where no process of the reading
 * holds the id, the system is asked once more. A folder whose file `command`
 * says that no vitest runs is one whose own removal failed, after a run that
 * ended by itself.
 *
 * @param {string} path
 * @param {string} id
 * @param {ReadonlyMap<number, Shown>} holders
 */
function killedFolder(path, id, holders) {
  let made;
  let folder;
  try {
    const entry = lstatSync(path);
    if (!entry.isDirectory() || entry.uid !== process.getuid?.()) return undefined;
    made = entry.birthtimeMs;
    folder = realpathSync(path);
  } catch {
    return undefined;
  }
  try {
    if (readFileSync(join(folder, COMMAND_FILE), "utf8") === NOT_RUNNING) return undefined;
  } catch {
    // A file that is not there says nothing.
  }
  const holder = holders.get(Number(id));
  if (holder === undefined) return unheld(id) ? folder : undefined;
  // The letter `E` stands for a process that is exiting, whose ports are free by then.
  if (exited(holder) || holder.state.includes("E")) return folder;
  return holder.text.includes(LAUNCHER) || Date.parse(holder.start) <= made ? undefined : folder;
}

/**
 * The processes of the runs whose launchers were killed (`killedFolder`) among
 * those of one reading of `readWithArguments`, each with its run's folder:
 * each whose environment names the run's app folder inside such a folder; each
 * whose parent is process 1, whose arguments name a path inside one and whose
 * environment, where the system shows it, tells one too (`tells`), so no
 * command that has its own caller and no editor a person opened a file of the
 * folder in is one; each that `known` holds from an earlier reading; and each
 * that descends from one of these. The process `self`, the launcher, is none,
 * and neither is any it descends from. One that has exited stays among them
 * until its parent has read it.
 *
 * @param {readonly Shown[]} processes
 * @param {{ known?: ReadonlyMap<string, { folder: string }>, self?: number }} [more]
 * @returns {{ each: Shown, folder: string }[]}
 */
export function killedRunsProcesses(processes, { known = new Map(), self = process.pid } = {}) {
  const holders = new Map(processes.map((each) => [each.pid, each]));
  /** @type {Map<string, string | undefined>} */
  const read = new Map();
  const killedIn = (/** @type {string} */ text) => {
    for (const { path, id } of foldersIn(text)) {
      if (!read.has(path)) read.set(path, killedFolder(path, id, holders));
      const folder = read.get(path);
      if (folder !== undefined) return folder;
    }
    return undefined;
  };
  return reached(processes, self, (each) => {
    const before = known.get(identity(each));
    if (before !== undefined) return before.folder;
    const { environment, args } = tells(each);
    const named = killedIn(APP_FOLDER.exec(environment)?.[1] ?? "");
    if (named !== undefined || each.parent !== 1) return named;
    return args !== "" || killedIn(environment) !== undefined ? killedIn(each.args ?? "") : undefined;
  });
}

/**
 * Ends the processes `pick` gives of each reading, and gives once a reading
 * has none, or once `withinMs` have passed. `SIGTERM` goes to each at the
 * first reading that shows it, so a process that one of them starts meanwhile,
 * as an app starts a daemon in place of one that ended, is ended too, and
 * `SIGKILL` to each that a reading still shows `killAfterMs` later. A signal
 * follows a reading made for it, by the process's id and its start. `pick`
 * also takes the processes `SIGTERM` went to, by their `identity`. A reading
 * that fails after one that did not is made again. It gives why the processes
 * could not be read, where it signalled none, or the folders of the runs whose
 * processes it signalled, and those of the last reading that still ran.
 *
 * @param {{ pick: (processes: readonly Shown[], asked: ReadonlyMap<string, { folder: string }>) => { each: Shown, folder: string }[], read: (limitMs: number) => Promise<Reading>, signal: (pid: number, name: NodeJS.Signals) => void, killAfterMs: number, withinMs: number }} what
 * @returns {Promise<{ unread: string } | { folders: string[], left: { each: Shown, folder: string }[] }>}
 */
async function endPicked({ pick, read, signal, killAfterMs, withinMs }) {
  const until = performance.now() + withinMs;
  const send = (/** @type {number} */ pid, /** @type {NodeJS.Signals} */ name) => {
    try {
      signal(pid, name);
    } catch {
      // It ended before the signal, or the system refuses it, and the next reading tells which.
    }
  };
  /** The processes `SIGTERM` went to, each with its run's folder and when it did, or null once `SIGKILL` has gone to it too. */
  /** @type {Map<string, { folder: string, since: number | null }>} */
  const asked = new Map();
  const end = (/** @type {{ each: Shown, folder: string }[]} */ found) => ({ folders: [...new Set([...asked.values()].map(({ folder }) => folder))], left: found.filter(({ each }) => !exited(each)) });
  /** What `pick` gave of the last reading that did not fail. */
  /** @type {{ each: Shown, folder: string }[] | null} */
  let running = null;
  for (;;) {
    const got = await read(until - performance.now());
    if ("processes" in got) running = pick(got.processes, asked);
    else if (running === null) return got;
    if (running.length === 0) return end(running);
    const now = performance.now();
    if ("processes" in got)
      for (const { each, folder } of running) {
        const since = asked.get(identity(each))?.since;
        if (since === undefined) {
          asked.set(identity(each), { folder, since: now });
          send(each.pid, "SIGTERM");
        } else if (since !== null && now - since >= killAfterMs) {
          asked.set(identity(each), { folder, since: null });
          send(each.pid, "SIGKILL");
        }
      }
    if (performance.now() + READ_AGAIN_MS >= until) return end(running);
    await new Promise((resolve) => setTimeout(resolve, READ_AGAIN_MS));
  }
}

/** The end of a sentence that names the processes of `left` that still ran once `withinMs` had passed. */
function leftSays(/** @type {{ each: Shown }[]} */ left, /** @type {number} */ withinMs) {
  return `left what did not end within ${withinMs / 1000} s: ${left.map(({ each }) => `process ${each.pid}`).join(", ")}.`;
}

/** Sends the signal `name` to the process `pid`. */
const kill = (/** @type {number} */ pid, /** @type {NodeJS.Signals} */ name) => void process.kill(pid, name);

/** @typedef {{ say: (line: string) => void, read?: (limitMs: number) => Promise<Reading>, signal?: (pid: number, name: NodeJS.Signals) => void, self?: number, killAfterMs?: number, withinMs?: number }} Ending How an ending says a line, reads the processes within the time it is given and signals one by its id, the launcher's own id, and the two times. */

/**
 * Ends the processes of the launcher's own run, whose folder is `folder`
 * (`runProcesses`), as `endPicked` does. Where the processes could not be
 * read, it signals none and says so in one line, and where one still runs at
 * the end, it names it in one, each with the folder.
 *
 * @param {Ending & { folder: string }} run
 * @returns {Promise<void>}
 */
export async function endRunProcesses({ folder, say, read = readWithArguments, signal = kill, self = process.pid, killAfterMs = KILL_AFTER_MS, withinMs = WITHIN_MS }) {
  const ended = await endPicked({ pick: (processes, known) => runProcesses(processes, { folder, known, self }).map((each) => ({ each, folder })), read, signal, killAfterMs, withinMs });
  if ("unread" in ended) say(`The launcher could not read which processes its run in ${folder} left, and ended none of them: ${ended.unread}.`);
  else if (ended.left.length > 0) say(`The launcher's run in ${folder} ${leftSays(ended.left, withinMs)}`);
}

/**
 * Ends what the runs whose launchers were killed left (`killedRunsProcesses`),
 * as `endPicked` does, and says in one line for each of them that it did, or
 * which processes still run, with the run's folder. Where the processes could
 * not be read, it signals none and says so in one line. It gives the folders
 * of the runs of which a process still runs, or null where it could not read
 * the processes.
 *
 * @param {Ending} run
 * @returns {Promise<string[] | null>}
 */
export async function endKilledRuns({ say, read = readWithArguments, signal = kill, self = process.pid, killAfterMs = KILL_AFTER_MS, withinMs = WITHIN_MS }) {
  const ended = await endPicked({ pick: (processes, known) => killedRunsProcesses(processes, { known, self }), read, signal, killAfterMs, withinMs });
  if ("unread" in ended) {
    say(`The launcher could not read whether a run whose launcher was killed left processes, and ended none: ${ended.unread}.`);
    return null;
  }
  return ended.folders.filter((folder) => {
    const left = ended.left.filter((each) => each.folder === folder);
    say(left.length > 0 ? `The run in ${folder}, whose launcher was killed, ${leftSays(left, withinMs)}` : `The launcher ended what the run in ${folder} left, whose launcher was killed.`);
    return left.length > 0;
  });
}
