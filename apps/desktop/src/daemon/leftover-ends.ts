// The end of what runs of a check's command left on the machine: what one run
// left, once that command has ended and before the run's folder is removed,
// and what earlier runs left, before a run that failed under load asks for
// its second turn. It holds which leftover Owlery may end, the reading of the
// machine directly before the signals, the signals, and what became of each
// process, which the run's record or its failure
// (`gate-leftovers.ts#leftItems`) and the sentences of the run again
// (`gate-leftovers.ts#earlierLeftWords`) then name. The daemon's chain
// (`daemon-gate.ts#GateSubject.runGate`) and the chain command's `gate` in a
// pane (`chain-command-run-end.ts#paneRunEnd`) call it at a run's end. In any doubt
// a process keeps running. A signal goes to one id, never to a group, and
// follows a reading made for it that shows the process (docs/architecture.md,
// "Code runs the order, the orchestrator judges").
import { performance } from "node:perf_hooks";
import { dirname } from "node:path";
import { GATE_KILL_AFTER_MS } from "./gate";
import { GATE_NOTES_VARIABLE } from "./gate-folder";
import { type EarlierLeftovers, type LeftoverEnd, type Leftovers, type MachineProcess, type NotEnded, type ReadProcesses, earlierLeftoversOf, leftoverOf, leftoversOf, pathsOf, readProcesses, runFoldersNamed, runLeftovers, withDescendants } from "./gate-leftovers";
import { type RunState, runState, runningMakers } from "./run-makers";

/** How long the wait after a signal lets pass between two looks at whether the processes have gone. */
const LOOK_MS = 20;

/** The machine as it is read directly before a signal: its processes, with their environments, and the ids of the makers of the runs that still run (`run-makers.ts#runningMakers`), among which the process that reads counts before a second run. */
export interface Machine {
  processes: readonly MachineProcess[];
  makers: ReadonlySet<number>;
}

/** What one reading shows of the processes to end. */
export interface Judged {
  /** The leftovers in the order of the reading, each with why it may not be ended, or null where it may. */
  left: { process: MachineProcess; not: NotEnded | null }[];
  /** The processes no signal goes to, whatever shows where they come from, by their ids, each with why (`sparedOf`). */
  spared: ReadonlyMap<number, NotEnded>;
}

/** A leftover while it is being ended: its process as the reading before `SIGTERM` gave it, what became of it, null while no signal went to it, and whether a signal was sent to it or refused for it. */
interface Item {
  process: MachineProcess;
  end: LeftoverEnd | null;
  signalled: boolean;
}

/** What one run left, with what became of each process, and the end of what earlier runs left. */
export interface EndedReading {
  left: Leftovers;
  /** Ends what earlier runs left, as the reading at this run's end named it, where it may be ended, and gives that reading's leftovers with what became of each that was signalled. */
  endEarlier(): Promise<EarlierLeftovers>;
}

/** What the ending reads and signals with; each is the machine's own where none is given. */
export interface Ending {
  /** Reads the machine's processes (`gate-leftovers.ts#readProcesses`). */
  read?: ReadProcesses;
  /** Gives the makers of the runs that still run whose folders stand in a folder, or null where it was not read (`run-makers.ts#runningMakers`). */
  makers?: (parent: string) => Promise<ReadonlySet<number> | null>;
  /** Sends one process, by its id, a signal, or 0, which asks whether a process holds the id. It throws as `process.kill` does. */
  signal?: (pid: number, signal: NodeJS.Signals | 0) => void;
  /** Whether what runs the check is ending itself, as a daemon that closes: no signal goes out from then on, and one that got a signal and still holds its id is given as not ended. Where a signal went out, the daemon says what is given then in its log, since it commits nothing. A pane's chain command gives none, since a signal that ends it lets the ending go on to its end (`chain-command-run-end.ts`). */
  stopped?: () => boolean;
  /** Hears of the processes `SIGTERM` goes to, directly before it goes out, and not at all where it goes to none. */
  sending?: (processes: readonly MachineProcess[]) => void;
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
 * either path macOS gives the folder. Where a variable's name stands more
 * than once and one of the values is no such path, the variable shows
 * nothing, since the text does not tell which value is its own.
 */
export function environmentShows(environment: string, folder: string): boolean {
  const shows = (name: string, holds: (value: string) => boolean): boolean => {
    const values = valuesOf(environment, name);
    return values.length > 0 && values.every(holds);
  };
  return pathsOf(folder).some((path) => shows("TMPDIR", (value) => value === `${path}/tmp` || value.startsWith(`${path}/tmp/`)) || shows(GATE_NOTES_VARIABLE, (value) => value === `${path}/notes.md`));
}

/** The paths of the runs' folders beside `folder` that a process names a path inside, in its command line or as its `TMPDIR` or its `OWLERY_GATE_NOTES`. */
function foldersOf({ command, environment }: MachineProcess, folder: string): string[] {
  return [command, ...valuesOf(environment, "TMPDIR"), ...valuesOf(environment, GATE_NOTES_VARIABLE)].flatMap((text) => runFoldersNamed(text, folder));
}

/** The processes `from` and each process of the reading that one of them descends from, by their ids. */
function withAncestors(processes: readonly MachineProcess[], from: Iterable<number>): Set<number> {
  const parents = new Map(processes.map(({ pid, parent }) => [pid, parent]));
  const reached = new Set<number>();
  for (const each of from) for (let pid: number | undefined = each; pid !== undefined && !reached.has(pid); pid = parents.get(pid)) reached.add(pid);
  return reached;
}

/**
 * The processes a live run needs, by their ids, each with why it is not
 * ended:
 *
 * - `it belongs to a run that still runs`: a process that names a path inside
 *   such a run's folder (`foldersOf`), and what descends from it or from one
 *   of the makers. A maker's descendant counts whatever it names, since the
 *   system hides the environment of the shell that leads a run's command
 *   where System Integrity Protection is on
 *   (`gate-leftovers.ts#ENVIRONMENTS_ARGS`).
 * - `a run that still runs stands on it`: one of the makers, and each other
 *   process that a maker or a process of the kind above descends from.
 *
 * `stateOf` answers whether the run of a folder still runs.
 */
export function sparedOf({ processes, makers }: Machine, folder: string, stateOf: (folder: string) => RunState = runState): Map<number, NotEnded> {
  const running = processes.filter((each) => makers.has(each.parent) || foldersOf(each, folder).some((named) => stateOf(named) === "runs"));
  const belongs = withDescendants(
    processes,
    running.map(({ pid }) => pid),
  );
  const spared = new Map<number, NotEnded>();
  for (const pid of withAncestors(processes, [...makers, ...belongs])) spared.set(pid, belongs.has(pid) ? "it belongs to a run that still runs" : "a run that still runs stands on it");
  return spared;
}

/** The judgment of one reading, from the leftovers it names (`named`), those of them something shows to come from their run (`roots`) and the processes a live run needs: a leftover may be ended where it is one of the roots or descends from one, and no live run needs it. */
function judgment(processes: readonly MachineProcess[], named: ReadonlySet<number>, roots: readonly MachineProcess[], spared: ReadonlyMap<number, NotEnded>): Judged {
  const shown = withDescendants(
    processes,
    roots.map(({ pid }) => pid),
  );
  const left = processes.filter(({ pid, state }) => !state.startsWith("Z") && (named.has(pid) || shown.has(pid)));
  return { left: left.map((process) => ({ process, not: spared.get(process.pid) ?? (shown.has(process.pid) ? null : "nothing shows that the run started it") })), spared };
}

/**
 * What one reading shows of the leftovers of a run whose command has just
 * ended: each leftover the reading names (`gate-leftovers.ts#leftoversOf`),
 * and each process that descends from one that is shown to come from the run.
 * A leftover may be ended where one of three things shows that, and no live
 * run needs it (`sparedOf`): it stands in the group the command's shell led
 * while no process holds the group's id as its own, its environment shows the
 * run (`environmentShows`), or it descends from such a process.
 */
export function judgedOf(machine: Machine, run: { group: number; folder: string }, stateOf: (folder: string) => RunState = runState): Judged {
  const { processes } = machine;
  const named = new Set(leftoversOf(processes, run).map(({ pid }) => pid));
  const ledByNone = !processes.some(({ pid }) => pid === run.group);
  const roots = processes.filter(({ pid, group, environment }) => named.has(pid) && ((ledByNone && group === run.group) || environmentShows(environment, run.folder)));
  return judgment(processes, named, roots, sparedOf(machine, run.folder, stateOf));
}

/**
 * What one reading shows of the leftovers of earlier runs
 * (`gate-leftovers.ts#earlierLeftoversOf`) at the end of the run `run`. One
 * may be ended where its environment shows a run (`environmentShows`) and
 * every run's folder it names (`foldersOf`) is of a run that has ended, or
 * where it descends from such a process, and no live run needs it
 * (`sparedOf`). So one that names the folder of a run that cannot be told is
 * not ended on its own environment.
 */
export function earlierJudgedOf(machine: Machine, run: { group: number; folder: string }, stateOf: (folder: string) => RunState = runState): Judged {
  const { processes } = machine;
  const named = new Set(earlierLeftoversOf(processes, run, stateOf).map(({ pid }) => pid));
  const roots = processes.filter((each) => {
    const folders = foldersOf(each, run.folder);
    return named.has(each.pid) && folders.every((folder) => stateOf(folder) === "ended") && folders.some((folder) => environmentShows(each.environment, folder));
  });
  return judgment(processes, named, roots, sparedOf(machine, run.folder, stateOf));
}

/**
 * Ends the processes a reading shows may be ended, and gives each leftover of
 * that reading with what became of it, or null where nothing was signalled
 * because the machine was not read or what runs the check is ending.
 * `parent` is the folder the runs' folders stand in, and `judge` says of a
 * reading which leftovers it holds and which of them may be ended.
 *
 * The machine is read again: its processes, and then which runs still run.
 * Where the processes do not hold a maker of such a run, as one that started
 * after they were read, what it descends from is not known, and the reading
 * counts as one that failed, as one does whose runs' folders were not read.
 * `SIGTERM` then
 * goes to each process that this reading says may be ended, by its id. One
 * that has gone by then, at the reading or at the signal, is not named. Once
 * each has gone, or the wait has passed, the machine is read so once more
 * where one still holds its id, and `SIGKILL` goes to each that was sent
 * `SIGTERM` and is the same process, by its id and its start, unless it is
 * spared now. Its origin is not asked again: a process whose parent ended by
 * the first signal no longer descends from it. After a second wait at most, a
 * last reading tells whether one still runs. No signal follows a reading that
 * failed, and none goes out once what runs the check is ending: a process that
 * got one and is still there then is given as not ended, whatever that signal
 * does later.
 */
async function endShown(parent: string, judge: (machine: Machine) => Judged, ending: Ending): Promise<(Item & { end: LeftoverEnd })[] | null> {
  const { read = readProcesses, makers = runningMakers, signal = (pid, name) => void process.kill(pid, name), stopped = () => false, sending = () => undefined, waitMs = GATE_KILL_AFTER_MS } = ending;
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

  /** The machine as it is read before a signal, or null where that reading failed. */
  const readMachine = async (): Promise<Machine | null> => {
    const got = await read(true);
    if ("unread" in got) return null;
    const running = await makers(parent);
    if (running === null) return null;
    const pids = new Set(got.processes.map(({ pid }) => pid));
    return [...running].every((maker) => pids.has(maker)) ? { processes: got.processes, makers: running } : null;
  };

  const again = await readMachine();
  if (again === null || stopped()) return null;
  const items: Item[] = judge(again).left.map(({ process, not }) => ({ process, end: not === null ? null : { not }, signalled: false }));
  const given = (): (Item & { end: LeftoverEnd })[] => items.flatMap((item) => (item.end === null ? [] : [{ ...item, end: item.end }]));
  const ends = items.filter(({ end }) => end === null);
  if (ends.length > 0) sending(ends.map(({ process }) => process));
  const asked = ends.filter((item) => {
    const sent = send(item.process.pid, "SIGTERM");
    item.signalled = sent !== "gone";
    if (sent === "sent") item.end = { ended: "SIGTERM" };
    if (sent === "refused") item.end = { not: "the system refused the signal" };
    return sent === "sent";
  });
  /** Gives the items as not ended where what runs the check is ending: a signal went to each, and whether it ends the process is not waited for. */
  const cut = (still: readonly Item[]): void => {
    for (const item of still) item.end = { not: "it still ran after Owlery's signal, as Owlery itself ended" };
  };
  const stayed = await waited(asked);
  if (stopped()) cut(stayed);
  else if (stayed.length > 0) {
    const third = await readMachine();
    if (stopped()) {
      cut(third === null ? standing(stayed) : stayed.filter((item) => same(third.processes, item) !== undefined));
      return given();
    }
    const spared = third === null ? null : judge(third).spared;
    const killed = stayed.filter((item) => {
      if (third === null) {
        if (send(item.process.pid, 0) !== "gone") item.end = { not: "the processes were not read again" };
        return false;
      }
      if (same(third.processes, item) === undefined) return false;
      const not = spared?.get(item.process.pid);
      if (not !== undefined) {
        item.end = { not };
        return false;
      }
      const sent = send(item.process.pid, "SIGKILL");
      if (sent === "sent") item.end = { ended: "SIGKILL" };
      if (sent === "refused") item.end = { not: "the system refused the signal" };
      return sent === "sent";
    });
    const held = await waited(killed);
    if (stopped()) cut(held);
    else if (held.length > 0) {
      const last = await read();
      for (const item of held) if ("unread" in last || same(last.processes, item) !== undefined) item.end = { not: "unread" in last ? "the processes were not read again" : "it still ran after SIGKILL" };
    }
  }
  return given();
}

/**
 * What one run left once its command had ended, with what became of each
 * process: the leftovers the reading at the run's end names
 * (`gate-leftovers.ts#runLeftovers`), ended where they may be (`endShown`,
 * `judgedOf`), or why they were not read. A run that left nothing costs that
 * one reading and no wait. What earlier runs left in that first reading is
 * ended where the caller asks for it, before a second run: those of its
 * leftovers that may be ended (`earlierJudgedOf`), with the process that
 * reads taken for the maker of a live run, since a check's command of an
 * earlier run can have started it, as it can start a daemon. A first reading
 * that holds none of them costs nothing more. Neither rejects, so no
 * failure of the ending changes whether the run passed.
 */
export async function endRunLeftovers(run: { group: number | undefined; folder: string }, ending: Ending = {}): Promise<EndedReading> {
  const { left, earlier } = await runLeftovers(run, ending.read);
  const { group, folder } = run;
  const parent = dirname(folder);
  const endEarlier = async (): Promise<EarlierLeftovers> => {
    const found = earlier();
    if ("unread" in found || found.left.length === 0 || group === undefined) return found;
    const pids = new Set(found.left.map(({ pid }) => pid));
    const makers = async (at: string): Promise<ReadonlySet<number> | null> => {
      const running = await (ending.makers ?? runningMakers)(at);
      return running && new Set([...running, process.pid]);
    };
    const judge = (machine: Machine): Judged => {
      const { left: all, spared } = earlierJudgedOf(machine, { group, folder });
      // The sentence of the run again names and counts the first reading's leftovers, so no other is ended.
      return { left: all.filter(({ process: { pid } }) => pids.has(pid)), spared };
    };
    const became = new Map((await endShown(parent, judge, { ...ending, makers }))?.filter(({ signalled }) => signalled).map(({ process: { pid }, end }) => [pid, "ended" in end ? "ended" : "stayed"] as const));
    return {
      left: found.left.map((each) => {
        const end = became.get(each.pid);
        return end === undefined ? each : { ...each, became: end };
      }),
    };
  };
  if ("unread" in left || left.left.length === 0 || group === undefined) return { left: "unread" in left ? left : { left: [] }, endEarlier };
  const ended = await endShown(parent, (machine) => judgedOf(machine, { group, folder }), ending);
  return { left: { left: ended === null ? left.left.map((each) => ({ ...each, end: { not: "the processes were not read again" } })) : ended.map(({ process, end }) => ({ ...leftoverOf(process), end })) }, endEarlier };
}
