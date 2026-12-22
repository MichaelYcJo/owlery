// The end of what a run of a check's command left on the machine, once that
// command has ended and before the run's folder is removed: which leftover
// Owlery may end, the reading of the machine directly before the signals,
// the signals, and what became of each process, which the run's record or
// its failure then names (`gate-leftovers.ts#leftItems`). The daemon's chain
// (`daemon-gate.ts#GateSubject.runGate`) and the chain command's `gate` in a
// pane (`chain-command-stages.ts#gate`) call it at the end of each run. In
// any doubt a process keeps running and is named with why: a signal goes to
// one id, never to a group, and to no process that a reading made since the
// last wait does not show to be the one to end (docs/architecture.md, "Code
// runs the order, the orchestrator judges").
import { performance } from "node:perf_hooks";
import { GATE_KILL_AFTER_MS } from "./gate";
import { GATE_NOTES_VARIABLE } from "./gate-folder";
import { type EarlierLeftovers, type EndedLeftover, type Leftover, type Leftovers, type MachineProcess, type NotEnded, type ReadProcesses, leftoverOf, leftoversOf, pathsOf, readProcesses, runFoldersNamed, runLeftovers, withDescendants } from "./gate-leftovers";
import { type RunState, runState } from "./run-makers";

/** How long the wait after a signal lets pass between two looks at whether the processes have gone. */
const LOOK_MS = 20;

/** What one reading shows of the processes to end. */
export interface Judged {
  /** The leftovers in the order of the reading, each with why it may not be ended, or null where it may. */
  left: { process: MachineProcess; not: NotEnded | null }[];
  /** The ids of the processes no signal goes to, whatever shows where they come from: those of a run that still runs. */
  spared: ReadonlySet<number>;
}

/** A leftover while it is being ended: its process as the reading before `SIGTERM` gave it, and what became of it, null while no signal went to it. */
interface Item {
  process: MachineProcess;
  end: EndedLeftover["end"] | null;
}

/** What one run left, with what became of each process, and what earlier runs left in the reading at that run's end (`gate-leftovers.ts#RunReading`). */
export interface EndedReading {
  left: Leftovers;
  earlier(): EarlierLeftovers;
}

/** What the ending reads and signals with; each is the machine's own where none is given. */
export interface Ending {
  /** Reads the machine's processes (`gate-leftovers.ts#readProcesses`). */
  read?: ReadProcesses;
  /** Sends one process, by its id, a signal, or 0, which asks whether a process holds the id. It throws as `process.kill` does. */
  signal?: (pid: number, signal: NodeJS.Signals | 0) => void;
  /** Whether what runs the check is ending itself, as a daemon that closes and a chain command a signal ends: no signal goes out from then on, and what is given then is recorded by no caller. */
  stopped?: () => boolean;
  /** How long each of the two waits lasts at most, `GATE_KILL_AFTER_MS` where none is given. */
  waitMs?: number;
}

/** Each value the text of an environment gives a variable, up to the next white space, in order: more than one where another variable's value holds the same words. */
function valuesOf(environment: string, name: string): string[] {
  return [...environment.matchAll(new RegExp(`(?<=\\s)${name}=(\\S*)`, "gu"))].map(([, value = ""]) => value);
}

/**
 * Whether an environment, as `/bin/ps` prints it, shows that the run of this
 * folder started the process: it gives `TMPDIR` as the folder's `tmp` or a
 * path inside it, or `OWLERY_GATE_NOTES` as the folder's `notes.md`, by
 * either path macOS gives the folder. Where
 * a variable's name stands more than once and one of the values is no such
 * path, the variable shows nothing, since the text does not tell which value
 * is its own.
 */
export function environmentShows(environment: string, folder: string): boolean {
  const shows = (name: string, holds: (value: string) => boolean): boolean => {
    const values = valuesOf(environment, name);
    return values.length > 0 && values.every(holds);
  };
  return pathsOf(folder).some((path) => shows("TMPDIR", (value) => value === `${path}/tmp` || value.startsWith(`${path}/tmp/`)) || shows(GATE_NOTES_VARIABLE, (value) => value === `${path}/notes.md`));
}

/**
 * The processes of the runs that still run, with what descends from each, by
 * their ids: each process whose command line names a path inside the folder of
 * such a run, or whose `TMPDIR` or `OWLERY_GATE_NOTES` gives one, among the
 * folders that stand beside `folder`. `stateOf` answers whether a run still
 * runs.
 */
export function ofRunningRuns(processes: readonly MachineProcess[], folder: string, stateOf: (folder: string) => RunState = runState): Set<number> {
  const names = ({ command, environment }: MachineProcess): string[] => [command, ...valuesOf(environment, "TMPDIR"), ...valuesOf(environment, GATE_NOTES_VARIABLE)].flatMap((text) => runFoldersNamed(text, folder));
  return withDescendants(
    processes,
    processes.filter((each) => names(each).some((named) => stateOf(named) === "runs")).map(({ pid }) => pid),
  );
}

/**
 * What one reading shows of the leftovers of a run whose command has just
 * ended: each leftover the reading names (`gate-leftovers.ts#leftoversOf`),
 * and each process that descends from one that may be ended. A leftover may
 * be ended where one of three things shows that it comes from the run, and it
 * is no process of a run that still runs (`ofRunningRuns`): it stands in the
 * group the command's shell led while no process holds the group's id as its
 * own, its environment shows the run (`environmentShows`), or it descends
 * from such a process.
 */
export function judgedOf(processes: readonly MachineProcess[], run: { group: number; folder: string }, stateOf: (folder: string) => RunState = runState): Judged {
  const named = new Set(leftoversOf(processes, run).map(({ pid }) => pid));
  const ledByNone = !processes.some(({ pid }) => pid === run.group);
  const roots = processes.filter(({ pid, group, environment }) => named.has(pid) && ((ledByNone && group === run.group) || environmentShows(environment, run.folder)));
  const shown = withDescendants(
    processes,
    roots.map(({ pid }) => pid),
  );
  const spared = ofRunningRuns(processes, run.folder, stateOf);
  const whyNot = (pid: number): NotEnded | null => {
    if (spared.has(pid)) return "it belongs to a run that still runs";
    return shown.has(pid) ? null : "nothing shows that the run started it";
  };
  const left = processes.filter(({ pid, state }) => !state.startsWith("Z") && (named.has(pid) || shown.has(pid)));
  return { left: left.map((process) => ({ process, not: whyNot(process.pid) })), spared };
}

/**
 * Ends the processes a reading shows may be ended, and gives each leftover
 * with what became of it. `found` are the leftovers a reading before this
 * call named, and `judge` says of a reading which leftovers it holds and
 * which of them may be ended.
 *
 * The machine is read again, and `SIGTERM` goes to each process that this
 * reading says may be ended, by its id. One that has gone by then, at the
 * reading or at the signal, is not named. Once each has gone, or the wait has
 * passed, the machine is read once more where one still holds its id, and
 * `SIGKILL` goes to each that was sent `SIGTERM` and is the same process, by
 * its id and its start, unless it is spared now. Its origin is not asked
 * again: a process whose parent ended by the first signal no longer descends
 * from it. After a second wait at most, a last reading tells whether one
 * still runs. A reading that fails sends nothing.
 */
export async function endShown(found: readonly Leftover[], judge: (processes: readonly MachineProcess[]) => Judged, ending: Ending = {}): Promise<EndedLeftover[]> {
  const { read = readProcesses, signal = (pid, name) => void process.kill(pid, name), stopped = () => false, waitMs = GATE_KILL_AFTER_MS } = ending;
  /** Sends one process a signal: whether it went out, no process holds the id, or the system refused it. An id below 2 names no process a run left, and 0 names a group. */
  const send = (pid: number, name: NodeJS.Signals | 0): "sent" | "gone" | "refused" => {
    if (pid < 2) return "refused";
    try {
      signal(pid, name);
      return "sent";
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === "ESRCH" ? "gone" : "refused";
    }
  };
  const standing = (items: readonly Item[]): Item[] => items.filter(({ process }) => send(process.pid, 0) !== "gone");
  /** Waits until no process of the items holds its id, the wait has passed or what runs the check is ending, and gives the items whose ids are still held. */
  const waited = async (items: readonly Item[]): Promise<Item[]> => {
    const until = performance.now() + waitMs;
    let left = standing(items);
    while (left.length > 0 && !stopped() && performance.now() < until) {
      await new Promise((resolve) => setTimeout(resolve, LOOK_MS));
      left = standing(left);
    }
    return left;
  };
  /** The same process of a later reading, by its id and its start, or undefined where it has exited or another process holds the id. */
  const same = (processes: readonly MachineProcess[], { process }: Item): MachineProcess | undefined => processes.find(({ pid, start, state }) => pid === process.pid && start === process.start && !state.startsWith("Z"));

  const again = await read(true);
  if ("unread" in again || stopped()) return found.map((each) => ({ ...each, end: { not: "the processes were not read again" } }));
  const items: Item[] = judge(again.processes).left.map(({ process, not }) => ({ process, end: not === null ? null : { not } }));
  const asked = items.filter((item) => {
    if (item.end !== null) return false;
    const sent = send(item.process.pid, "SIGTERM");
    if (sent === "sent") item.end = { ended: "SIGTERM" };
    if (sent === "refused") item.end = { not: "the system refused the signal" };
    return sent === "sent";
  });
  const stayed = await waited(asked);
  if (stayed.length > 0 && !stopped()) {
    const third = await read(true);
    const spared = "unread" in third ? null : judge(third.processes).spared;
    const killed = stayed.filter((item) => {
      if ("unread" in third) {
        if (send(item.process.pid, 0) !== "gone") item.end = { not: "the processes were not read again" };
        return false;
      }
      if (stopped() || same(third.processes, item) === undefined) return false;
      if (spared?.has(item.process.pid) === true) {
        item.end = { not: "it belongs to a run that still runs" };
        return false;
      }
      const sent = send(item.process.pid, "SIGKILL");
      if (sent === "sent") item.end = { ended: "SIGKILL" };
      if (sent === "refused") item.end = { not: "the system refused the signal" };
      return sent === "sent";
    });
    const held = await waited(killed);
    if (held.length > 0 && !stopped()) {
      const last = await read();
      for (const item of held) if ("unread" in last || same(last.processes, item) !== undefined) item.end = { not: "unread" in last ? "the processes were not read again" : "it still ran after SIGKILL" };
    }
  }
  return items.flatMap(({ process, end }) => (end === null ? [] : [{ ...leftoverOf(process), end }]));
}

/**
 * What one run left once its command had ended, with what became of each
 * process: the leftovers the reading at the run's end names
 * (`gate-leftovers.ts#runLeftovers`), ended where they may be
 * (`endShown`, `judgedOf`), or why they were not read; and what earlier runs
 * left in that first reading. A run that left nothing costs that one reading
 * and no wait. It never rejects, so no failure of the ending changes whether
 * the run passed.
 */
export async function endRunLeftovers(run: { group: number | undefined; folder: string }, ending: Ending = {}): Promise<EndedReading> {
  const { left, earlier } = await runLeftovers(run, ending.read);
  const { group, folder } = run;
  if ("unread" in left || left.left.length === 0 || group === undefined) return { left: "unread" in left ? left : { left: [] }, earlier };
  return { left: { left: await endShown(left.left, (processes) => judgedOf(processes, { group, folder }), ending) }, earlier };
}
