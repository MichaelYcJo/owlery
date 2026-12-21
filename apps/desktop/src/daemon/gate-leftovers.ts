// What one run of a check's command left on the machine: each process that
// still runs once the command has ended, read once with `/bin/ps` before the
// run's folder is removed, and the words that name them in the record of a
// run that passed and in the failure of a run that failed. The daemon's chain
// and the chain command's `gate` in a pane call it at the end of each run
// (`daemon-gate.ts#GateSubject.runGate`, `chain-command-stages.ts#gate`).
// It ends no process: it names them, so a process a gate left is named at
// the run that left it (docs/architecture.md, "Code runs the order, the
// orchestrator judges").
import { execFile } from "node:child_process";
import { homedir } from "node:os";

/** The arguments `/bin/ps` reads every process of the machine with: on each line the id, the group, the state, the age and the CPU time, and the whole command line last. */
export const PROCESSES_ARGS: readonly string[] = ["-axww", "-o", "pid=,pgid=,stat=,etime=,time=,command="];

/** How long the reading may run before it is ended. */
const READ_LIMIT_MS = 10_000;

/** How many bytes of the reading are read: far more than the processes of a machine print, so the bound ends no reading but a broken one. */
const READ_BYTES = 64 * 1024 * 1024;

/** How many leftovers a paragraph or a clause names one by one: the count of the rest follows them. */
export const LEFTOVERS_NAMED = 10;

/** How many characters of a leftover's command line a paragraph or a clause names. */
export const COMMAND_CHARS = 200;

/** One process of a reading, each value as `/bin/ps` printed it. */
export interface MachineProcess {
  pid: number;
  /** The id of the process group it stands in. */
  group: number;
  /** Its state, whose first letter `Z` says it has exited. */
  state: string;
  /** How long it has run, as `etime` prints it. */
  age: string;
  /** The CPU time it has used, as `time` prints it. */
  cpu: string;
  /** Its command line and arguments, joined by spaces. */
  command: string;
}

/** A process one run left, by its id, its command line, its age and its CPU time as the reading printed them. */
export type Leftover = Pick<MachineProcess, "pid" | "command" | "age" | "cpu">;

/** What one run left: the leftovers in the order of the reading, none among them where it left none, or why the processes were not read. */
export type Leftovers = { left: readonly Leftover[] } | { unread: string };

/** What a reading of the machine's processes gave: the processes, or why they were not read. */
export type ProcessesRead = { processes: MachineProcess[] } | { unread: string };

/** One line of the reading: the id, the group, the state, the age, the CPU time and the command line. */
const PROCESS_LINE = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)(?:\s(.*))?$/u;

/** The processes of the text `/bin/ps` printed with `PROCESSES_ARGS`, in its order. A line that does not read as a process is left out. */
export function processesOf(text: string): MachineProcess[] {
  return text.split("\n").flatMap((line) => {
    const got = PROCESS_LINE.exec(line);
    if (got === null) return [];
    const [, pid = "", group = "", state = "", age = "", cpu = "", command = ""] = got;
    return [{ pid: Number(pid), group: Number(group), state, age, cpu, command: command.trim() }];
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

/** Reads every process of the machine once with `/bin/ps`. It never rejects. */
export function readProcesses(): Promise<ProcessesRead> {
  return new Promise((resolve) => {
    execFile("/bin/ps", PROCESSES_ARGS, { encoding: "utf8", timeout: READ_LIMIT_MS, maxBuffer: READ_BYTES }, (error, stdout) => resolve(processesRead(error, stdout)));
  });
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
  const paths = run.folder.startsWith("/private/") ? [run.folder, run.folder.slice("/private".length)] : [run.folder];
  return processes
    .filter(({ state, group, command }) => !state.startsWith("Z") && (group === run.group || paths.some((path) => holdsPath(command, path))))
    .map(({ pid, command, age, cpu }) => ({ pid, command, age, cpu }));
}

/**
 * What one run left once its command had ended: the leftovers of one
 * reading of the machine's processes (`leftoversOf`), or why they were not
 * read. A run whose command did not start, so whose shell led no group
 * (`group` undefined), left none, and nothing is read for it. `read` reads
 * the processes, `readProcesses` where none is given.
 */
export async function runLeftovers(run: { group: number | undefined; folder: string }, read: () => Promise<ProcessesRead> = readProcesses): Promise<Leftovers> {
  const { group, folder } = run;
  if (group === undefined) return { left: [] };
  const got = await read();
  return "unread" in got ? got : { left: leftoversOf(got.processes, { group, folder }) };
}

/** How many processes a run left, as a paragraph and a clause say it. */
function leftCount(left: readonly Leftover[]): string {
  return `${String(left.length)} process${left.length === 1 ? "" : "es"} running`;
}

/**
 * The leftovers as a paragraph and a clause name them: the first
 * `LEFTOVERS_NAMED`, each by its command line in a span of code, its id, its
 * age and its CPU time, separated by `; `, and the count of the rest. The
 * command line has the home folder `home`, with any `/` at its end taken
 * off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, so
 * a record names no person's folder (as `failing-cases.ts#lineOf` writes a
 * message), and a folder whose name only begins with the home folder's name
 * stands as it is; it is then made `plain` and cut to `COMMAND_CHARS`
 * characters with `…` after a cut. `home` is the home folder of the process
 * that writes the record where none is given, and an empty `home`, or `/`,
 * changes nothing.
 */
export function leftItems(left: readonly Leftover[], home: string = homedir()): string {
  const bare = home.replace(/\/+$/u, "");
  const homeAt = bare === "" ? null : new RegExp(`${bare.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}\\p{N}._-])`, "gu");
  const items = left.slice(0, LEFTOVERS_NAMED).map(({ pid, command, age, cpu }) => {
    const named = homeAt === null ? command : command.replace(homeAt, "~");
    const chars = [...plain(named)];
    const text = chars.length > COMMAND_CHARS ? `${chars.slice(0, COMMAND_CHARS).join("")}…` : chars.join("");
    return `\`${text}\` (pid ${String(pid)}, running for ${age}, ${cpu} of CPU)`;
  });
  const more = left.length - LEFTOVERS_NAMED;
  return `${items.join("; ")}${more > 0 ? `; and ${String(more)} more` : ""}`;
}

/**
 * The paragraph of `trail/gate.md` that names what a run left, one line
 * long, which no reader of the record reads as a line of its own: for the
 * run whose block stands below it (`run` "below"), or for the earlier run
 * whose sentence stands above it, the first run of a gate that failed under
 * load and ran again (`run` "earlier"). Null where the run left nothing.
 */
export function leftParagraph(leftovers: Leftovers, run: "below" | "earlier"): string | null {
  const whose = run === "below" ? "the run below" : "the earlier run";
  if ("unread" in leftovers) return `Once its command had ended, the processes ${whose} left were not read: ${leftovers.unread}.`;
  if (leftovers.left.length === 0) return null;
  return `Once its command had ended, ${whose} left ${leftCount(leftovers.left)}: ${leftItems(leftovers.left)}.`;
}

/** The failure of a run's stage followed by the clause that names what the run left, or the failure alone where it left nothing. */
export function withLeftClause(failure: string, leftovers: Leftovers): string {
  if ("unread" in leftovers) return `${failure}, and the processes it left once its command had ended were not read: ${leftovers.unread}`;
  if (leftovers.left.length === 0) return failure;
  return `${failure}, and once its command had ended it left ${leftCount(leftovers.left)}: ${leftItems(leftovers.left)}`;
}
