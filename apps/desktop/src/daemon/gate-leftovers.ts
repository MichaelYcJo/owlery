// What runs of a check's command left on the machine, read with `/bin/ps` at
// the end of each run, before the run's folder is removed: each process that
// run left once its command had ended, with the words that name them, and
// what became of each, in the record of a run that passed and in the failure
// of a run that failed; and, where that run runs once more for the machine's load, the
// processes earlier runs of a check or of a heavy command left, less those of
// a run that still runs (`run-makers.ts#runState`) and whatever else such a
// run's maker started (`#runningMakers`), with the CPU they use and
// which of them Owlery ended, which the sentences of the run again name
// (`chain/says.ts#gateAgainSays`, `#earlierRunSays`, `#twiceFailedWhy`). This
// module reads and names, and sends no signal: `leftover-ends.ts` calls it at
// the end of a run of the daemon's chain or of the chain command's `gate` in
// a pane, and ends the processes that are shown to come from a run that has
// ended (docs/architecture.md, "Code runs the order, the orchestrator
// judges").
import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { listed } from "./chain/says";
import { GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX, runEnded } from "./gate-folder";
import { type RunState, runState, runningMakers } from "./run-makers";

/** The arguments `/bin/ps` reads every process of the machine with: on each line the id, the parent's id, the group, the state, the age, the CPU time, the share of a core used and the start, and the whole command line last. */
export const PROCESSES_ARGS: readonly string[] = ["-axww", "-o", "pid=,ppid=,pgid=,stat=,etime=,time=,%cpu=,lstart=,command="];

/** The arguments `/bin/ps` reads the environments with: on each line the id, the start, and the whole command line followed by the environment, where the system shows one. macOS shows none for its own programs, such as `/bin/sh`, where System Integrity Protection is on, and shows theirs where it is off, as on GitHub's runner. */
export const ENVIRONMENTS_ARGS: readonly string[] = ["-axwwE", "-o", "pid=,lstart=,command="];

/** How long the reading may run before it is ended. */
const READ_LIMIT_MS = 10_000;

/** How often one reading runs `/bin/ps` again where a signal ended it: once for each signal a chain command can meet and go on, which are the first one that ends it and the two hang-ups of a terminal that closes (`chain-command-signals.ts#signalEnds`). */
const RUNS_AGAIN = 3;

/** How many bytes of the reading are read: far more than the processes of a machine print, so the bound ends no reading but a broken one. */
const READ_BYTES = 64 * 1024 * 1024;

/** How many leftovers a paragraph or a clause names one by one: the count of the rest follows them. */
export const LEFTOVERS_NAMED = 10;

/** How many characters of a leftover's command line a paragraph or a clause names. */
export const COMMAND_CHARS = 200;

/** How many leftovers of earlier runs a sentence names by their ids: the count and the cores name them all. */
export const EARLIER_NAMED = 5;

/** One process of a reading, each value as `/bin/ps` printed it. */
export interface MachineProcess {
  pid: number;
  /** The id of its parent process, 1 where the process that started it has exited. */
  parent: number;
  /** The id of the process group it stands in. */
  group: number;
  /** Its state, whose first letter `Z` says it has exited. */
  state: string;
  /** How long it has run, as `etime` prints it. */
  age: string;
  /** The CPU time it has used, as `time` prints it. */
  cpu: string;
  /** The share of one core it used, in percent, as `%cpu` prints it: a decaying average over up to the last minute, the span of the 1-minute load average. */
  percent: number;
  /** When it started, to the second, as `lstart` prints it: with its id, it tells the process from a later one that holds the same id. */
  start: string;
  /** Its environment, as `/bin/ps` prints it after the command line, each variable's `<name>=<value>` after a space; empty where the reading did not ask for it (`readProcesses`) or the system shows none. */
  environment: string;
  /** Its command line and arguments, joined by spaces. */
  command: string;
}

/** A process one run left, by its id, its command line, its age and its CPU time as the reading printed them. */
export type Leftover = Pick<MachineProcess, "pid" | "command" | "age" | "cpu">;

/** Why Owlery did not end a leftover, as the record's words say it. */
export type NotEnded = "nothing shows that the run started it" | "it belongs to a run that still runs" | "a run that still runs stands on it" | "the processes were not read again" | "the system refused the signal" | "it still ran after SIGKILL" | "it still ran after Owlery's signal, as Owlery itself ended";

/** What became of a leftover: the last signal Owlery ended it with, or why it was not ended. */
export type LeftoverEnd = { ended: "SIGTERM" | "SIGKILL" } | { not: NotEnded };

/** A leftover with what became of it. */
export type EndedLeftover = Leftover & { end: LeftoverEnd };

/** What one run left: the leftovers in the order of the reading, none among them where it left none, or why the processes were not read. */
export type Leftovers = { left: readonly EndedLeftover[] } | { unread: string };

/** What a reading of the machine's processes gave: the processes, or why they were not read. */
export type ProcessesRead = { processes: MachineProcess[] } | { unread: string };

/** A reading of the machine's processes, with the environment of each where `environments` is true. */
export type ReadProcesses = (environments?: boolean) => Promise<ProcessesRead>;

/** A process earlier runs left, by its id and the share of a core it used, with what became of it where Owlery sent it a signal or the system refused one: `ended`, or `stayed` where it did not end. */
export type EarlierLeftover = Pick<MachineProcess, "pid" | "percent"> & { became?: "ended" | "stayed" };

/** What earlier runs left, as the reading at the end of the run that runs once more gave it: the leftovers, the one that used the most CPU first, none among them where none ran, or why the processes were not read. */
export type EarlierLeftovers = { left: readonly EarlierLeftover[] } | { unread: string };

/** What the reading at the end of one run gave: what that run left, and what earlier runs left, which only a run that runs once more asks for. */
export interface RunReading {
  left: { left: readonly Leftover[] } | { unread: string };
  earlier(): EarlierLeftovers;
}

/** A process's start as `lstart` prints it in the locale `C`, such as `Tue Dec 22 09:05:01 2026`, as the source of a pattern. */
const START = "[A-Z][a-z]{2} [A-Z][a-z]{2} [ \\d]\\d \\d{2}:\\d{2}:\\d{2} \\d{4}";

/** One line of the reading: the id, the parent's id, the group, the state, the age, the CPU time, the share of a core, with a point or a comma before its decimals as the locale writes it, the start and the command line. */
const PROCESS_LINE = new RegExp(`^\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)\\s+(\\S+)\\s+(\\S+)\\s+(\\S+)\\s+(\\d+(?:[.,]\\d+)?)\\s+(${START})(?:\\s(.*))?$`, "u");

/** One line of the reading of the environments: the id, the start, and the command line with what follows it. */
const ENVIRONMENT_LINE = new RegExp(`^\\s*(\\d+)\\s+(${START})\\s(.*)$`, "u");

/** The processes of the text `/bin/ps` printed with `PROCESSES_ARGS`, in its order. A line that does not read as a process is left out. */
export function processesOf(text: string): MachineProcess[] {
  return text.split("\n").flatMap((line) => {
    const got = PROCESS_LINE.exec(line);
    if (got === null) return [];
    const [, pid = "", parent = "", group = "", state = "", age = "", cpu = "", percent = "", start = "", command = ""] = got;
    return [{ pid: Number(pid), parent: Number(parent), group: Number(group), state, age, cpu, percent: Number(percent.replace(",", ".")), start, environment: "", command: command.trim() }];
  });
}

/**
 * The processes with the environment each has in the text `/bin/ps` printed
 * with `ENVIRONMENTS_ARGS`: what follows the command line on the line of the
 * same id and the same start. A text of a command line's own arguments is no
 * environment, so a process whose line of that text opens with another
 * command line, as one that started another program between the two readings,
 * has none.
 */
export function withEnvironments(processes: readonly MachineProcess[], text: string): MachineProcess[] {
  const lines = new Map<string, string>();
  for (const line of text.split("\n")) {
    const [, pid = "", start = "", rest = ""] = ENVIRONMENT_LINE.exec(line) ?? [];
    if (pid !== "") lines.set(`${pid} ${start}`, rest.trim());
  }
  return processes.map((each) => {
    const line = lines.get(`${String(each.pid)} ${each.start}`) ?? "";
    return each.command !== "" && line.startsWith(`${each.command} `) ? { ...each, environment: line.slice(each.command.length) } : each;
  });
}

/** A text with each backtick replaced by `'` and each control character by a space, so it stands in a span of code on one line of a record. `leftItems` writes the home folder `~` in a command line before it is made plain. */
function plain(text: string): string {
  return text.replace(/`/gu, "'").replace(/\p{Cc}/gu, " ");
}

/**
 * What a run of `/bin/ps` gave, from what `execFile` handed its callback:
 * the processes it printed, or why they were not read: it did not start, it
 * exited with another code, a signal ended it, it printed more than the
 * bound, or it printed no line that reads as a process.
 */
export function processesRead(error: (Error & { code?: unknown; signal?: unknown }) | null, stdout: string): ProcessesRead {
  if (error !== null) {
    if (typeof error.code === "number") return { unread: `\`/bin/ps\` exited with code ${String(error.code)}` };
    if (typeof error.signal === "string" && error.signal !== "") return { unread: `the signal ${error.signal} ended \`/bin/ps\`` };
    if (error.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return { unread: "`/bin/ps` printed more than Owlery reads" };
    return { unread: `\`/bin/ps\` did not start: ${plain(error.message).replace(/\.+$/u, "")}` };
  }
  const processes = processesOf(stdout);
  return processes.length === 0 ? { unread: "`/bin/ps` printed no line that reads as a process" } : { processes };
}

/** The environment `/bin/ps` runs with: this process's, with the locale of times `C`, so a start prints in the one form `START` reads, and the locale of characters left as it was, so a command line prints as the person's locale writes it. */
export function readerEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return { ...env, LC_ALL: "", LC_CTYPE: env.LC_ALL || env.LC_CTYPE || env.LANG || "", LC_TIME: "C" };
}

/**
 * Runs `/bin/ps` and gives what it printed, with the processes that text
 * holds or why it was not read (`processesRead`). Where a signal ended it
 * that this reading's own limit did not send, it runs again, up to
 * `RUNS_AGAIN` times (`again`), and what the last run gives stands. An interrupt typed at a terminal and the
 * hang-up of one that closes go to the whole process group, so they end
 * `/bin/ps` beside a pane's chain command, which catches the signal and
 * goes on to end what its run left (`chain-command-run-end.ts`). A group of its own would leave a moment in which `/bin/ps` still
 * stands in the terminal's.
 */
function ps(args: readonly string[], again = RUNS_AGAIN): Promise<{ read: ProcessesRead; text: string; error: Error | null }> {
  return new Promise((resolve) => {
    execFile("/bin/ps", args, { encoding: "utf8", timeout: READ_LIMIT_MS, maxBuffer: READ_BYTES, env: readerEnvironment(process.env) }, (error, stdout) => {
      if (again > 0 && typeof error?.signal === "string" && error.killed !== true) resolve(ps(args, again - 1));
      else resolve({ read: processesRead(error, stdout), text: stdout, error });
    });
  });
}

/**
 * Reads every process of the machine with `/bin/ps` (`ps`): one run of it, and
 * where `environments` is true one before that for the environments, so the
 * processes are as near to what the caller does next as a reading is. Where
 * the run for the environments failed, the whole reading reads as failed,
 * since a caller that asks for them signals on what they show. It never
 * rejects.
 */
export async function readProcesses(environments = false): Promise<ProcessesRead> {
  const shown = environments ? await ps(ENVIRONMENTS_ARGS) : null;
  if (shown !== null && shown.error !== null) return shown.read;
  const { read } = await ps(PROCESSES_ARGS);
  return shown === null || "unread" in read ? read : { processes: withEnvironments(read.processes, shown.text) };
}

/** Whether a command line holds the path, followed by `/`, by a space that ends the argument, or by the line's end: a folder whose name begins with the path's last name is no folder of the path. */
function holdsPath(command: string, path: string): boolean {
  for (let at = command.indexOf(path); at !== -1; at = command.indexOf(path, at + 1)) {
    const next = command.charAt(at + path.length);
    if (next === "" || next === "/" || /\s/u.test(next)) return true;
  }
  return false;
}

/**
 * The leftovers of one run among the processes of a reading, in its order:
 * each process that has not exited, one in the state `Z` having exited,
 * that stands in the group the command's shell led (`group`, the shell's
 * id), or whose command line holds the run's folder (`folder`, its real
 * path) by that path or by that path with its leading `/private` taken off.
 */
export function leftoversOf(processes: readonly MachineProcess[], run: { group: number; folder: string }): Leftover[] {
  const paths = pathsOf(run.folder);
  return processes
    .filter(({ state, group, command }) => !state.startsWith("Z") && (group === run.group || paths.some((path) => holdsPath(command, path))))
    .map(leftoverOf);
}

/** A process of a reading as a leftover names it. */
export function leftoverOf({ pid, command, age, cpu }: MachineProcess): Leftover {
  return { pid, command, age, cpu };
}

/** A path and, where it begins with `/private/`, the same path with its leading `/private` taken off, as macOS names `/tmp` and `/var` by both. */
export function pathsOf(path: string): string[] {
  return path.startsWith("/private/") ? [path, path.slice("/private".length)] : [path];
}

/** The paths of the runs' folders directly in `parent` that a command line names a path inside: `parent`, `/`, a name that opens with `GATE_FOLDER_PREFIX`, a check's run's (`gate-folder.ts#gateFolder`), or `HEAVY_FOLDER_PREFIX`, a heavy command's run the runner made (`gate-folder.ts#heavyFolder`), and holds no `/` and no white space, then `/`, where no letter, digit, `.`, `_`, `~`, `-` or `/` stands before `parent`, since a folder of a longer path that ends with `parent`'s name is under another parent. */
function runFoldersIn(command: string, parent: string): string[] {
  // The prefixes hold letters and `-` alone, so they stand in the pattern as they are.
  const inside = new RegExp(`(?<![\\p{L}\\p{N}._~/-])${parent.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}/((?:${GATE_FOLDER_PREFIX}|${HEAVY_FOLDER_PREFIX})[^/\\s]*)/`, "gu");
  return [...command.matchAll(inside)].map(([, name = ""]) => join(parent, name));
}

/** The paths of the runs' folders beside a run's folder that a text names a path inside (`runFoldersIn`), by either path macOS gives the folder that holds them. */
export function runFoldersNamed(text: string, folder: string): string[] {
  return pathsOf(dirname(folder)).flatMap((parent) => runFoldersIn(text, parent));
}

/** The processes `from` and each process of the reading that descends from one, by their ids. */
export function withDescendants(processes: readonly MachineProcess[], from: Iterable<number>): Set<number> {
  const children = new Map<number, number[]>();
  for (const { pid, parent } of processes) children.set(parent, [...(children.get(parent) ?? []), pid]);
  const reached = new Set<number>();
  const reach = (pid: number): void => {
    if (reached.has(pid)) return;
    reached.add(pid);
    for (const child of children.get(pid) ?? []) reach(child);
  };
  for (const pid of from) reach(pid);
  return reached;
}

/**
 * The leftovers of earlier runs among the processes of a reading made at the
 * end of a run: each process that has not exited, one in the state `Z`
 * having exited, whose parent is process 1 and whose command line names a
 * path inside a run's folder, a check's or a heavy command's, in the folder
 * that holds this run's (`run.folder`, its real path), by that folder's path
 * or by that path with its leading `/private` taken off (`runFoldersIn`),
 * and each process that has not exited and descends from such a process,
 * whatever its command line; less the leftovers of this run
 * (`leftoversOf`), which its own words name, and less each process whose
 * command line names a path inside the folder of a run that still runs and
 * each that one of `makers` started, the makers of the runs that still run,
 * with what descends from any of them. A run's shell names no folder, so its
 * maker alone tells it. A maker is itself counted where it is a leftover, as
 * a daemon that an ended run's command started. Whether a run still runs is `stateOf`'s answer
 * for its folder, `run-makers.ts#runState` where none is given, and the
 * parent says nothing of it, since a process a live run detached has process
 * 1 for its parent too. A run that cannot be told counts as an earlier one.
 * The leftovers are ordered by the share of a core each used, the most
 * first, and by the lower id between two equal.
 */
export function earlierLeftoversOf(processes: readonly MachineProcess[], run: { group: number; folder: string }, stateOf: (folder: string) => RunState = runState, makers: ReadonlySet<number> = new Set()): EarlierLeftover[] {
  const foldersNamed = (command: string): string[] => runFoldersNamed(command, run.folder);
  const own = new Set(leftoversOf(processes, run).map(({ pid }) => pid));
  const children = new Map<number, MachineProcess[]>();
  for (const each of processes) children.set(each.parent, [...(children.get(each.parent) ?? []), each]);
  const found = new Map<number, MachineProcess>();
  const reach = (from: MachineProcess): void => {
    if (found.has(from.pid) || from.state.startsWith("Z") || own.has(from.pid) || makers.has(from.parent)) return;
    if (foldersNamed(from.command).some((folder) => stateOf(folder) === "runs")) return;
    found.set(from.pid, from);
    for (const child of children.get(from.pid) ?? []) reach(child);
  };
  for (const each of processes) if (each.parent === 1 && foldersNamed(each.command).length > 0) reach(each);
  return [...found.values()].sort((a, b) => b.percent - a.percent || a.pid - b.pid).map(({ pid, percent }) => ({ pid, percent }));
}

/**
 * What one run left once its command had ended, from one reading of the
 * machine's processes: the leftovers of that run (`leftoversOf`), or why they
 * were not read; and, asked for only where the run runs once more, the
 * leftovers of earlier runs in the same reading (`earlierLeftoversOf`), or why
 * they were not read. A run whose command did not start, so whose shell led
 * no group (`group` undefined), left none, and nothing is read for it. `read`
 * reads the processes, `readProcesses` where none is given, and is called
 * once. `makers` then gives the makers of the runs that still run,
 * `run-makers.ts#runningMakers` where none is given, from the names in the
 * folder that holds the run's; where it was not read, the leftovers of
 * earlier runs count as not read. Its caller calls it once the command has ended, so it first notes
 * that the run has (`gate-folder.ts#runEnded`): another run of this process
 * whose reading comes while this one's folder still stands then counts what
 * this one left.
 */
export async function runLeftovers(run: { group: number | undefined; folder: string }, read: ReadProcesses = readProcesses, makers: (parent: string) => Promise<ReadonlySet<number> | null> = runningMakers): Promise<RunReading> {
  const { group, folder } = run;
  runEnded(folder);
  if (group === undefined) return { left: { left: [] }, earlier: () => ({ unread: "its command did not start, so nothing was read" }) };
  const got = await read();
  if ("unread" in got) return { left: got, earlier: () => got };
  const running = await makers(dirname(folder));
  const earlier = (): EarlierLeftovers => (running === null ? { unread: "the folder that holds the runs' folders was not read" } : { left: earlierLeftoversOf(got.processes, { group, folder }, runState, running) });
  return { left: { left: leftoversOf(got.processes, { group, folder }) }, earlier };
}

/** Whether Owlery ended a leftover. */
const wasEnded = ({ end }: EndedLeftover): boolean => "ended" in end;

/** A leftover's command line in a span of code, its id, its age and its CPU time, as `leftItems` states them, with `became`, what became of it, after them where it is given. */
function itemOf({ pid, command, age, cpu }: Leftover, home: string, became = ""): string {
  const bare = home.replace(/\/+$/u, "");
  const homeAt = bare === "" ? null : new RegExp(`${bare.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}\\p{N}._-])`, "gu");
  const named = homeAt === null ? command : command.replace(homeAt, "~");
  const chars = [...plain(named)];
  const text = chars.length > COMMAND_CHARS ? `${chars.slice(0, COMMAND_CHARS).join("")}…` : chars.join("");
  return `\`${text}\` (pid ${String(pid)}, running for ${age}, ${cpu} of CPU${became})`;
}

/** The ids of processes, as a sentence names them. */
const pidsOf = (of: readonly { pid: number }[]): string => `${of.length === 1 ? "pid" : "pids"} ${listed(of.map(({ pid }) => pid))}`;

/** What became of a leftover, as its item says it. */
function endWords(end: LeftoverEnd): string {
  if ("not" in end) return `not ended: ${end.not}`;
  return end.ended === "SIGTERM" ? "ended by Owlery" : "ended by Owlery with SIGKILL";
}

/** How many processes a run left, as a paragraph and a clause say it. */
function leftCount(left: readonly Leftover[]): string {
  return `${String(left.length)} process${left.length === 1 ? "" : "es"} running`;
}

/**
 * The leftovers as a paragraph and a clause name them: the first
 * `LEFTOVERS_NAMED`, each by its command line in a span of code, its id, its
 * age, its CPU time and what became of it, separated by `; `, and the count
 * of the rest, followed by the ids of those Owlery ended among them. The
 * command line has the home folder `home`, with any `/` at its end taken
 * off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, so
 * a record names no person's folder (as `failing-cases.ts#lineOf` writes a
 * message), and a folder whose name only begins with the home folder's name
 * stands as it is; it is then made `plain` and cut to `COMMAND_CHARS`
 * characters with `…` after a cut. `home` is the home folder of the process
 * that writes the record where none is given, and an empty `home`, or `/`,
 * changes nothing.
 */
export function leftItems(left: readonly EndedLeftover[], home: string = homedir()): string {
  const items = left.slice(0, LEFTOVERS_NAMED).map((each) => itemOf(each, home, `, ${endWords(each.end)}`));
  const more = left.slice(LEFTOVERS_NAMED);
  if (more.length === 0) return items.join("; ");
  const ended = more.filter(wasEnded);
  return `${items.join("; ")}; and ${String(more.length)} more${ended.length === 0 ? "" : ` (Owlery ended ${pidsOf(ended)})`}`;
}

/** The line a pane's chain command that a signal ends says of the processes Owlery sends `SIGTERM`, before what became of them is known: how many, and each of the first `LEFTOVERS_NAMED` as `leftItems` names it, then the ids of the rest. `whose` says which run left them: the one whose command has just ended, or earlier runs. */
export function sendingSays(processes: readonly Leftover[], whose: "the run" | "earlier runs", home: string = homedir()): string {
  const items = processes.slice(0, LEFTOVERS_NAMED).map((each) => itemOf(each, home));
  const more = processes.slice(LEFTOVERS_NAMED);
  return `Owlery sends SIGTERM to ${String(processes.length)} process${processes.length === 1 ? "" : "es"} ${whose} left: ${[...items, ...(more.length === 0 ? [] : [`and ${pidsOf(more)}`])].join("; ")}.`;
}

/**
 * The paragraph of `trail/gate.md` that names what a run left, one line
 * long, which the reader of the record's lines knows and takes nothing from
 * (`gate-lines.ts`): for the
 * run whose block stands below it (`run` "below"), or for the earlier run
 * whose sentence stands above it, the first run of a gate that failed under
 * load and ran again (`run` "earlier"). For a run that a signal to a pane's
 * chain command ended (`run` "ended"), it is the line the command says on its
 * error output, since no record names what that run left. Null where the run
 * left nothing.
 */
export function leftParagraph(leftovers: Leftovers, run: "below" | "earlier" | "ended"): string | null {
  const whose = { below: "the run below", earlier: "the earlier run", ended: "the run" }[run];
  if ("unread" in leftovers) return `Once its command had ended, the processes ${whose} left were not read: ${leftovers.unread}.`;
  if (leftovers.left.length === 0) return null;
  return `Once its command had ended, ${whose} left ${leftCount(leftovers.left)}: ${leftItems(leftovers.left)}.`;
}

/**
 * The words that name what earlier runs left, which each sentence of a run
 * again carries inside it (`chain/says.ts#gateAgainSays`, `#earlierRunSays`,
 * `#twiceFailedWhy`): how many ran, the cores they used together, the sum of
 * their shares of a core to one decimal, and the ids of the
 * `EARLIER_NAMED` that used the most, highest first; or that none ran; or
 * that they were not read. Where Owlery ended some of them, every id it ended
 * follows, and then every id a signal was sent to or refused for that did not
 * end. They name no path and no command, so a record that holds them names
 * nothing of the machine.
 */
export function earlierLeftWords(earlier: EarlierLeftovers): string {
  if ("unread" in earlier) return "the processes left by earlier runs were not read";
  const { left } = earlier;
  if (left.length === 0) return "no process left by an earlier run was running";
  const cores = (left.reduce((sum, { percent }) => sum + percent, 0) / 100).toFixed(1);
  const one = left.length === 1;
  const ended = left.filter(({ became }) => became === "ended");
  const stayed = left.filter(({ became }) => became === "stayed");
  const endedWords = one ? ", which Owlery ended" : `, of which Owlery ended ${String(ended.length)} (${pidsOf(ended)})`;
  return `${String(left.length)} process${one ? "" : "es"} left by earlier runs ${one ? "was" : "were"} running, using ${cores} cores (${pidsOf(left.slice(0, EARLIER_NAMED))}${left.length > EARLIER_NAMED ? " used the most" : ""})${ended.length === 0 ? "" : endedWords}${stayed.length === 0 ? "" : `, and ${pidsOf(stayed)} did not end`}`;
}

/** The failure of a first run's stage followed by the words of what earlier runs left (`earlierLeftWords`) where Owlery sent one of them a signal or the system refused one, or the failure alone. The stage is kept whatever follows it, so a process Owlery ended is recorded where a stop, or a pass on the second run's failure, leaves no sentence of the run again. */
export function withEarlierClause(failure: string, earlier: EarlierLeftovers): string {
  if ("unread" in earlier || earlier.left.every(({ became }) => became === undefined)) return failure;
  return `${failure}, and ${earlierLeftWords(earlier)}`;
}

/** The failure of a run's stage followed by the clause that names what the run left, or the failure alone where it left nothing. */
export function withLeftClause(failure: string, leftovers: Leftovers): string {
  if ("unread" in leftovers) return `${failure}, and the processes it left once its command had ended were not read: ${leftovers.unread}`;
  if (leftovers.left.length === 0) return failure;
  return `${failure}, and once its command had ended it left ${leftCount(leftovers.left)}: ${leftItems(leftovers.left)}`;
}
