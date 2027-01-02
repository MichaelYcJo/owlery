// The run of a ready worktree's setup: the command a person was shown when
// they turned keeping on, run in the ready worktree with no pane, in the
// person's interactive login shell under a pseudo-terminal the daemon holds,
// as a setup pane runs it (`hooks.ts#setupPaneCommand`), with the ready
// worktree's block of ports. It runs in a turn on the machine at the place
// `ready`, the last (`machine-turns.ts`): where any other heavy command asks
// while it holds the turn, it ends the command at once, lets the turn go and
// asks again. It ends the command too where the run passes its bound, and
// where its caller stops it. The command's output is not kept. The
// daemon's keeper of ready worktrees runs it, and nothing here reads git or
// the repository's files.
import type { WorkItemPorts } from "../shared/protocol-work-item";
import { watchMemory } from "./command-memory";
import { withoutPaneVariables } from "./hooks";
import { inLoginShell } from "./login-shell";
import { runPs, wholeList } from "./process-list";
import { TerminalSession } from "./pty";
import type { TurnGiver } from "./turn-socket";
import { portsEnv } from "./worktree-ports";
import { signalEnded } from "./worktree-setup";

/** The name a ready worktree's setup asks its turn with, which the Machine dialog's queue and the runs' file show. */
export const READY_SETUP_NAME = "Ready worktree";

/** How long one start of a ready worktree's command runs, at most, before the daemon ends it and the setup fails. */
export const READY_SETUP_BOUND_MS = 30 * 60_000;

/** The sentence of a setup the daemon ended at its bound. */
export function boundSays(boundMs: number): string {
  const minutes = boundMs / 60_000;
  return `The setup ran past ${Number.isInteger(minutes) ? `${String(minutes)} minutes` : `${String(boundMs)} ms`}, so the daemon ended it.`;
}

/** The sentence of a setup that gave its turn up and does not run again, since what it had started was not read. */
export const LEFT_UNREAD = "The setup gave its turn on the machine up to another command. Owlery could not read what the setup had started, so it does not run the setup again beside what may still run.";

/** What a ready worktree's setup runs: the repository's main checkout, the ready worktree's folder, the command kept with the person's switch, and the block of ports the ready worktree holds, or null where it holds none. */
export interface ReadySetup {
  repo: string;
  folder: string;
  command: string;
  ports: WorkItemPorts | null;
}

/** A command as it is started: the program, its words and what its environment gains. */
export interface ReadyCommand {
  command: string;
  args: string[];
  env: Record<string, string>;
}

/** The command of a ready worktree's setup: the command whole, handed to the person's interactive login shell as a setup pane hands it (`login-shell.ts#inLoginShell`), with the block of ports and with no pane's id and no runner of heavy commands, so the setup asks no turn of its own and ends none. */
export function readySetupCommand(env: NodeJS.ProcessEnv, command: string, ports: WorkItemPorts | null): ReadyCommand {
  const start = inLoginShell(env, command);
  return { ...start, env: { ...start.env, ...portsEnv(ports) } };
}

/** A setup's command as it runs. */
export interface ReadyProcess {
  /** Settles once the command's shell has exited, with its code and the signal that ended it, 0 where none did. A process a signal ended reports the code 0. */
  exited: Promise<{ exitCode: number; signal: number }>;
  /** Ends the shell and every process it started at once, and settles once `exited` has: with false where what the shell had started was not read, so a part of it can go on. */
  end(): Promise<boolean>;
  /** Stops reading the memory, and gives the most the shell and its descendants held, or null where no reading found them. */
  stopMemory(): number | null;
}

/** What starts a setup's command in its folder, with the daemon's environment `base` beneath what the command gains. It throws where no process starts. */
export type ReadyStart = (command: ReadyCommand, cwd: string, base: NodeJS.ProcessEnv) => ReadyProcess;

/**
 * The process groups to end for the process `pid`, from `ps`'s lines of
 * `pid ppid pgid`: `pid`'s own, then the group of each process it descends
 * to, each once. An interactive shell gives each job a group of its own, so
 * the shell's group alone leaves the command running. A group at or below 1
 * is no group a setup started, and is never named.
 */
export function groupsOf(listed: string, pid: number): number[] {
  const children = new Map<number, number[]>();
  const group = new Map<number, number>();
  for (const line of listed.split("\n")) {
    const [own, parent, leads] = line.trim().split(/\s+/u).map(Number);
    if (own === undefined || parent === undefined || leads === undefined || [own, parent, leads].some(Number.isNaN)) continue;
    group.set(own, leads);
    children.set(parent, [...(children.get(parent) ?? []), own]);
  }
  const groups = new Set<number>([pid]);
  const seen = new Set<number>();
  const walk = [pid];
  for (let next = walk.pop(); next !== undefined; next = walk.pop()) {
    if (seen.has(next)) continue;
    seen.add(next);
    const leads = group.get(next);
    if (leads !== undefined) groups.add(leads);
    walk.push(...(children.get(next) ?? []));
  }
  return [...groups].filter((id) => id > 1);
}

/** Ends with SIGKILL each group `groupsOf` names for the shell `pid`, the shell's own first, so it starts no job after the read. A group already gone is passed over. Where the processes were not read, the shell's own group alone is ended, the log says so, and it gives false. */
async function endGroups(pid: number): Promise<boolean> {
  const run = await runPs(["-axo", "pid=,ppid=,pgid="]);
  const listed = wholeList(run);
  if (listed === null) console.error(`\`/bin/ps\` did not list what a ready worktree's setup had started, so Owlery ends its shell, process ${String(pid)}, with the shell's own group alone, and the rest can still run: ${run.error?.message ?? "the list was not whole"}`);
  for (const group of groupsOf(listed ?? "", pid)) {
    try {
      // The negative id names the group.
      process.kill(-group, "SIGKILL");
    } catch {
      // The group is gone already.
    }
  }
  return listed !== null;
}

/** Starts the command under a pseudo-terminal of 80 by 24, as `pty.ts#TerminalSession` starts a pane's, with the daemon's environment less the variables and the ports of the pane it was started from (`hooks.ts#withoutPaneVariables`). */
export const startInTerminal: ReadyStart = ({ command, args, env }, cwd, base) => {
  const session = TerminalSession.spawn({ command, args, cwd, cols: 80, rows: 24, env: { ...withoutPaneVariables(base), ...env } });
  const exited = new Promise<{ exitCode: number; signal: number }>((resolve) => session.onExit((exitCode, signal) => resolve({ exitCode, signal })));
  const memory = watchMemory(session.pid);
  return {
    exited,
    end: async () => {
      const read = await endGroups(session.pid);
      await exited;
      return read;
    },
    stopMemory: () => memory.stop(),
  };
};

/** How a ready worktree's setup ended: with the command's exit, which `failure` explains where the code does not, as a work item's setup records it (`shared/protocol-work-item.ts#WorktreeSetup`); or stopped by its caller, with nothing to record. */
export type ReadySetupEnd = { state: "succeeded" | "failed"; exitCode: number | null; failure: string | null; startedAt: number; endedAt: number } | { state: "stopped" };

/** Whether the signal was given and aborted. */
const aborted = (signal: AbortSignal | undefined): boolean => signal?.aborted === true;

/** What the run is given beside the setup. */
export interface ReadySetupOptions {
  /** What gives the machine's turns (`daemon.ts#Daemon.turnGiver`). */
  giver: TurnGiver;
  /** The daemon's environment, `process.env` when absent: the shell is read from it, and the command's environment starts from it. */
  env?: NodeJS.ProcessEnv;
  /** What starts the command, `startInTerminal` when absent. */
  start?: ReadyStart;
  /** How long one start runs at most, `READY_SETUP_BOUND_MS` when absent. */
  boundMs?: number;
  /** The clock of the times the end carries; `Date.now` when absent. */
  now?: () => number;
  /** Told `waiting` each time the setup asks its turn, and `setting up` each time its command starts. */
  told?: (state: "waiting" | "setting up") => void;
  /** Aborted where the setup is no longer wanted: it ends the ask or the command, and the run ends `stopped`. */
  stop?: AbortSignal;
}

/**
 * Runs a ready worktree's setup to its end. It asks its turn at `ready`,
 * starts the command once the turn comes, and ends the turn with the run's
 * line once the command's shell has exited. Where another ask comes while
 * the turn is held (`machine-turns.ts#Turn.wanted`), it ends the command at
 * once and asks again, and the command runs from its start in the next
 * turn; where what the command had started was not read, the setup fails
 * with `LEFT_UNREAD` instead, since one folder does not hold two runs of it. A command that runs past `boundMs` from its start is ended, and the
 * setup fails with why. The command's own exit ends the setup: it succeeds
 * with the code 0 and no signal, and fails otherwise, as does a command that
 * could not start.
 */
export async function runReadySetup(setup: ReadySetup, options: ReadySetupOptions): Promise<ReadySetupEnd> {
  const now = options.now ?? Date.now;
  const start = options.start ?? startInTerminal;
  const base = options.env ?? process.env;
  const boundMs = options.boundMs ?? READY_SETUP_BOUND_MS;
  const launch = readySetupCommand(base, setup.command, setup.ports);
  for (;;) {
    if (options.stop?.aborted === true) return { state: "stopped" };
    options.told?.("waiting");
    const asked = options.giver.ask({ folder: setup.folder, name: READY_SETUP_NAME, place: "ready", repo: setup.repo, gone: options.stop });
    const turn = await asked.turn;
    if (turn === null) return { state: "stopped" };
    // A stop, or an ask, that came between the grant and this read, before any process starts. The read goes through a call: the compiler holds the stop as it read it above.
    if (aborted(options.stop)) {
      turn.end();
      return { state: "stopped" };
    }
    if (turn.wanted.aborted) {
      turn.end();
      continue;
    }
    const startedAt = now();
    let running: ReadyProcess;
    try {
      running = start(launch, setup.folder, base);
    } catch (error) {
      options.giver.ran(asked, turn, { exitCode: null, peakFootprint: null });
      return { state: "failed", exitCode: null, failure: `The setup could not start: ${error instanceof Error ? error.message : String(error)}`, startedAt, endedAt: now() };
    }
    options.told?.("setting up");
    let cut: "wanted" | "stop" | "bound" | null = null;
    let ending: Promise<boolean> = Promise.resolve(true);
    const cutBy = (why: "wanted" | "stop" | "bound") => (): void => {
      if (cut !== null) return;
      cut = why;
      ending = running.end();
    };
    const wanted = cutBy("wanted");
    const stopped = cutBy("stop");
    turn.wanted.addEventListener("abort", wanted, { once: true });
    options.stop?.addEventListener("abort", stopped, { once: true });
    const bound = setTimeout(cutBy("bound"), boundMs);
    const { exitCode, signal } = await running.exited;
    clearTimeout(bound);
    turn.wanted.removeEventListener("abort", wanted);
    options.stop?.removeEventListener("abort", stopped);
    const endedAt = now();
    options.giver.ran(asked, turn, { exitCode: signal === 0 ? exitCode : null, peakFootprint: running.stopMemory() });
    // Read through a function: the listeners above set it, which the compiler does not follow.
    const why = ((): typeof cut => cut)();
    if (why === "wanted") {
      if (await ending) continue;
      return { state: "failed", exitCode: null, failure: LEFT_UNREAD, startedAt, endedAt };
    }
    if (why === "stop") return { state: "stopped" };
    if (why === "bound") return { state: "failed", exitCode, failure: boundSays(boundMs), startedAt, endedAt };
    const failure = signal === 0 ? null : signalEnded(signal);
    return { state: failure === null && exitCode === 0 ? "succeeded" : "failed", exitCode, failure, startedAt, endedAt };
  }
}
