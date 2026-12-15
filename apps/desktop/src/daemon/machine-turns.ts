// The turns on the machine: how many heavy commands run at once, across every
// work item and every repository, and the order those that wait are given
// theirs. A heavy command is one that loads the whole machine, each check
// of a gate's step always. The keeper starts no process and imports nothing of the daemon: it
// is given its limit, its clock and its reading of the load. The daemon asks
// it in process for each check of its own chain's gate and for each ready
// worktree's setup (`ready-setup-run.ts`), and for each command
// that asks on the turn socket (`turn-socket.ts`). It is no turn of
// `stage-commit.ts#InTurn`, which puts the commits of one worktree in order.
// The queue lives in memory alone: a daemon that starts again holds none, and
// each command that still waits asks again.
import type { MachineWait } from "../shared/protocol-work-item";

/**
 * Where an ask stands in the order of those that wait, by what the person
 * waits on first: a check of a work item's gate, which is one step from its
 * inspection; a command of a work item whose branch holds a review round's record;
 * one of a work item whose branch holds none, still being built; one run
 * in a folder no work item's records name; and a ready worktree's setup,
 * which nobody waits on until they press "New work item", and whose turn
 * gives way to any other ask (`Turn.wanted`).
 */
export type TurnPlace = "gate" | "review" | "build" | "outside" | "ready";

/** The places, the first served first. */
export const TURN_PLACES: readonly TurnPlace[] = ["gate", "review", "build", "outside", "ready"];

/** The name the broad gate takes in the queue: a repository names its other heavy commands itself. */
export const BROAD_GATE_NAME = "Broad gate";

/** The limit of a daemon given no reading of the machine. */
export const NO_READING_LIMIT = 1;

/** How often the daemon reads the load during each turn. */
export const LOAD_EVERY_MS = 5_000;

/** What the daemon does with its timer that reads the load every `LOAD_EVERY_MS` (`daemon-machine.ts#MachineSubject`): starts it where a heavy command holds or waits for a turn (`asked`), none runs (`running`) and the daemon was given a reading of the load (`loadGiven`), stops it where none holds or waits and one runs, and leaves it as it stands otherwise. */
export function loadTimerMove(asked: boolean, running: boolean, loadGiven: boolean): "start" | "stop" | "stay" {
  if (asked && !running && loadGiven) return "start";
  if (!asked && running) return "stop";
  return "stay";
}

/**
 * One command that asks for a turn: the folder it runs in, the worktree's
 * top, its name, its place, and whether it must run alone, as the second
 * run of a check that failed while the machine was over its load does.
 * `gone` aborts once the asker is gone, which ends the ask or the turn.
 * `repo` is the repository's main checkout where the folder is no work
 * item's worktree and the asker knows its repository, as a ready worktree's
 * setup does, and the run's line names it (`turn-socket.ts#HeavyRunTaken`).
 */
export interface TurnAsk {
  folder: string;
  name: string;
  place: TurnPlace;
  alone?: boolean;
  gone?: AbortSignal;
  repo?: string;
}

/**
 * A turn that was given: the load the keeper read as it was given, the
 * highest load it read while the turn was held, how many other commands
 * held a turn during any part of it, what ends it, once however often it is
 * called. The two counts stop at the turn's end. `wanted` aborts, on a turn
 * at the place `ready`, at the first ask at another place that comes while
 * the turn is held, whether that ask would wait or not, and the asker then
 * ends its command and the turn at once; on a turn at any other place it
 * never aborts. The keeper itself takes no turn back.
 */
export interface Turn {
  load: number | null;
  highest(): number | null;
  beside(): number;
  end(): void;
  wanted: AbortSignal;
}

/** One ask as the queue lists it: what it asked with, when it asked, and whether it holds a turn. */
export interface Queued {
  folder: string;
  name: string;
  place: TurnPlace;
  since: number;
  state: "running" | "waiting";
}

export interface MachineTurnsOptions {
  /** How many heavy commands hold a turn at once. */
  limit: number;
  /** The clock an ask's `since` is read from; `Date.now` when absent. */
  now?: () => number;
  /** The load average a turn is given with, read as it is given; null for every turn when absent. */
  load?: () => number | null;
}

/** An ask as the keeper took it: whether it waits rather than holding its turn at once, the turn once it is given, or null where the asker went before it came, and how many of those that wait go before it, which is null once it holds its turn or has ended. */
export interface Asked {
  waits: boolean;
  turn: Promise<Turn | null>;
  ahead(): number | null;
}

interface Entry {
  ask: TurnAsk;
  since: number;
  /** The other asks that held a turn during any part of this one's, but none at `ready`. */
  beside: Set<Entry>;
  highest: number | null;
  /** Aborted where this ask holds its turn at `ready` and an ask at another place comes. */
  wanted: AbortController;
  /** Gives the asker the turn, or null where the ask ended before its turn came. */
  settle: (turn: Turn | null) => void;
  /** Stops listening for the asker's going. */
  forget: () => void;
}

/**
 * Gives turns: at most as many asks hold one at once as the limit says. An
 * ask that comes while the limit is full waits, and the turn that frees goes
 * to the first of those that wait by place (`TURN_PLACES`) and, inside a
 * place, to the one that asked first. An ask that must run alone is given
 * its turn once no other holds one, and while it waits first or holds its
 * turn no other is given one, whatever the limit. A turn is never taken
 * back for an ask that waits: a turn at `ready` has its asker told, through
 * `Turn.wanted`, that another ask came, and a turn at `ready` counts in no
 * other turn's `beside`. An ask at `ready` is given its turn only while no
 * turn at another place is held, so a ready worktree's setup that gave its
 * turn up does not start again beside the command it gave it up to, which
 * would load the machine for a turn that does not count it. An ask at
 * `ready` tells no turn at `ready`, so two ready worktrees' setups do not end
 * each other in turn and neither finishes. A turn ends at its `end` and where its asker is gone; a lower
 * limit stops nothing and holds for the next turn, and a higher one gives
 * the next turns at once. Each ask and each grant is one synchronous step,
 * so the daemon's one thread needs no lock.
 */
export class MachineTurns {
  private limit: number;
  // The asks that hold a turn, in the order their turns were given.
  private readonly running: Entry[] = [];
  // The asks that wait, in the order they asked.
  private readonly waiting: Entry[] = [];
  private readonly watchers = new Set<() => void>();

  constructor(private readonly options: MachineTurnsOptions) {
    this.limit = options.limit;
  }

  /**
   * Asks for a turn. Its `turn` settles with the turn once it is given, or
   * with null where the asker went before it came, and at once where the
   * asker is gone already, which the queue then never lists.
   */
  ask(ask: TurnAsk): Asked {
    if (ask.gone?.aborted) return { waits: false, turn: Promise.resolve(null), ahead: () => null };
    let settle: (turn: Turn | null) => void = () => {};
    const turn = new Promise<Turn | null>((resolve) => {
      settle = resolve;
    });
    const entry: Entry = { ask, since: (this.options.now ?? Date.now)(), beside: new Set(), highest: null, wanted: new AbortController(), settle, forget: () => {} };
    const leave = (): void => this.leave(entry);
    ask.gone?.addEventListener("abort", leave, { once: true });
    entry.forget = () => ask.gone?.removeEventListener("abort", leave);
    // The turns held at `ready` as this ask comes.
    const told = ask.place === "ready" ? [] : this.running.filter((held) => held.ask.place === "ready");
    this.waiting.push(entry);
    this.give();
    for (const held of told) held.wanted.abort();
    this.tell();
    return {
      waits: this.waiting.includes(entry),
      turn,
      ahead: () => {
        const ahead = this.ordered().indexOf(entry);
        return ahead === -1 ? null : ahead;
      },
    };
  }

  /** Calls the watcher after every change of the queue or of the limit, once the queue shows it, until the function it gives is called. */
  watch(watcher: () => void): () => void {
    const own = (): void => watcher();
    this.watchers.add(own);
    return () => this.watchers.delete(own);
  }

  /** Reads the load once and keeps it as the highest of each turn held where it is higher than the one kept; it reads nothing while no turn is held. */
  sample(): void {
    if (this.running.length === 0) return;
    const load = this.options.load?.() ?? null;
    if (load === null) return;
    for (const entry of this.running) entry.highest = Math.max(entry.highest ?? load, load);
  }

  /** Sets the limit: a lower one stops no command that runs, and a higher one gives the next turns at once. */
  setLimit(limit: number): void {
    this.limit = limit;
    this.give();
    this.tell();
  }

  /** The asks that hold a turn, in the order their turns were given, then those that wait, in the order they will be given theirs. */
  queue(): Queued[] {
    const listed = (state: Queued["state"]) => ({ ask: { folder, name, place }, since }: Entry): Queued => ({ folder, name, place, since, state });
    return [...this.running.map(listed("running")), ...this.ordered().map(listed("waiting"))];
  }

  /** The wait of the folder's command that began to wait first, with how many of those that wait go before it, or null where none of the folder's waits. */
  waitOf(folder: string): MachineWait | null {
    const ordered = this.ordered();
    const first = this.waiting.find((entry) => entry.ask.folder === folder);
    return first === undefined ? null : { name: first.ask.name, since: first.since, ahead: ordered.indexOf(first) };
  }

  /** Those that wait, in the order they will be given their turns: by place, and inside a place in the order they asked, which the sort keeps since it is stable. */
  private ordered(): Entry[] {
    const rank = (entry: Entry): number => TURN_PLACES.indexOf(entry.ask.place);
    return [...this.waiting].sort((a, b) => rank(a) - rank(b));
  }

  /** Gives turns to those that wait first while fewer hold one than the limit, none of them alone, and the first that waits must not run alone or finds none holding one, and at `ready` finds no turn at another place held. */
  private give(): void {
    while (this.running.length < this.limit && !this.running.some((entry) => entry.ask.alone === true)) {
      const [next] = this.ordered();
      if (next === undefined || (next.ask.alone === true && this.running.length > 0)) return;
      // A ready worktree's setup runs beside no command at another place, whose turn does not count it (`Turn.beside`); `ready` is the last place, so no ask after it waits behind this return.
      if (next.ask.place === "ready" && this.running.some((entry) => entry.ask.place !== "ready")) return;
      this.waiting.splice(this.waiting.indexOf(next), 1);
      for (const other of this.running) {
        if (other.ask.place !== "ready") next.beside.add(other);
        if (next.ask.place !== "ready") other.beside.add(next);
      }
      this.running.push(next);
      const load = this.options.load?.() ?? null;
      next.highest = load;
      next.settle({ load, highest: () => next.highest, beside: () => next.beside.size, end: () => this.leave(next), wanted: next.wanted.signal });
    }
  }

  /** Ends an ask, whether it waits or holds a turn, and gives what that frees; an ask that ended already changes nothing. */
  private leave(entry: Entry): void {
    const waited = this.waiting.indexOf(entry);
    const ran = this.running.indexOf(entry);
    if (waited === -1 && ran === -1) return;
    if (waited !== -1) {
      this.waiting.splice(waited, 1);
      entry.settle(null);
    } else this.running.splice(ran, 1);
    entry.forget();
    this.give();
    this.tell();
  }

  private tell(): void {
    for (const watcher of [...this.watchers]) watcher();
  }
}

/** Whether the machine was over its load during a turn: another command held a turn during any part of it, or the turn's `load`, read as it was given, was above the cores. */
export function overLoad(turn: Pick<Turn, "load" | "beside">, cores: number | null): boolean {
  return turn.beside() > 0 || (turn.load !== null && cores !== null && turn.load > cores);
}
