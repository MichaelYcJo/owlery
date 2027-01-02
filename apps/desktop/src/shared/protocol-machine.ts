// The machine the daemon runs on, as its clients read it: when the daemon
// keeps it awake, the room a worktree would take, what the daemon read of
// it, the caps it keeps there, and the turns of the heavy commands.

/** When the daemon keeps the machine it runs on from idle sleep: while an agent works, for as long as the daemon runs, or never. */
export type KeepAwakeChoice = "working" | "always" | "never";

/** The daemon's choice of when to keep its machine awake, and whether it holds the machine awake now. */
export interface KeepAwake {
  choice: KeepAwakeChoice;
  held: boolean;
}

/**
 * What a plan of a work item carries of the room its worktree would take:
 * the free bytes of the worktrees' disk as the daemon read them for the plan,
 * the bytes it keeps free, what a worktree of the repository needs, which is
 * the largest worktree of that repository measured, a ready worktree's
 * among them, or null where none is, the worktrees that stand, each ready
 * worktree among them, and the cap on them, the one a person set or the
 * proposal, or null where neither is.
 */
export interface PlanDisk {
  freeBytes: number;
  keepFreeBytes: number;
  needsBytes: number | null;
  standing: number;
  cap: number | null;
}

/**
 * What the daemon reads of the machine it runs on. `memoryBytes`, `cores` and
 * `performanceCores` are read once, at the daemon's start: `os.totalmem()`,
 * `os.availableParallelism()`, and what macOS gives under
 * `hw.perflevel0.physicalcpu`, which is `cores` where it gives no whole number
 * above 0 or cannot be asked. `load` is the load average of the last minute,
 * and `disk` the free and total bytes of the volume that holds the worktrees'
 * folder, read from the folder or the nearest folder above it that stands, or
 * null where none answers. Both are read again at each hello and each
 * `readMachine`.
 */
export interface MachineReading {
  memoryBytes: number;
  cores: number;
  performanceCores: number;
  load: number;
  disk: { freeBytes: number; totalBytes: number } | null;
}

/** A ready worktree the daemon tried to remove and whose folder still stands: the folder, and why it was not removed, in git's first line of refusal or in the daemon's sentence. */
export interface LeftWorktree {
  folder: string;
  why: string;
}

/**
 * The caps the daemon keeps on this machine, with what each proposal came
 * from. A cap's `set` is the value a person set, or null where the cap
 * follows its proposal. The agent cap's `proposed` is the smaller of
 * `byCores` and `byMemory`, and never under 1. `perAgentBytes` is what one
 * agent is taken to use, and `measured` how many agents the daemon measured
 * on this machine. `countsCompressed` is true from a daemon of this build,
 * whose measures count what macOS compressed of an agent's memory, and one of
 * an earlier build, whose measures leave that out, sends none. `running` counts the agents that run, and `queue` holds
 * the ids of the headless sessions that wait, in the order they will start.
 * The worktree cap's `proposed` is null until a worktree is measured, and its
 * `left` lists the ready worktrees the daemon could not remove, which a daemon
 * of this build always sends, empty where there are none, and one of an
 * earlier build sends none.
 */
export interface Machine {
  reading: MachineReading;
  agents: { proposed: number; byCores: number; byMemory: number; set: number | null; running: number; perAgentBytes: number; measured: number; countsCompressed?: true; queue: number[] };
  worktrees: { proposed: number | null; set: number | null; standing: number; perWorktreeBytes: number | null; keepFreeBytes: number; left?: LeftWorktree[] };
  panes: { proposed: number; set: number | null };
  /** The limit on heavy commands that hold a turn at once: its proposal, one for each 8 cores (`byCores`) or each 16 GiB of memory (`byMemory`), whichever gives fewer and never under 1, the value a person set, and the heavy commands that run and wait, in the queue's order. */
  heavy: { proposed: number; byCores: number; byMemory: number; set: number | null; queue: HeavyQueued[] };
  /** How many lines of history a pane on screen holds: its proposal, 5,000 on every machine, and the value a person set. The daemon keeps 256 characters of each pane's output for each of those lines. A daemon of an earlier build sends none, and the window then keeps 1,000 lines and draws no row for it. */
  scrollback?: { proposed: number; set: number | null };
  /** How much of the worktrees' disk is kept free, in whole decimal gigabytes: its proposal, 10 on every machine, and the value a person set, from 0. `worktrees.keepFreeBytes` is the number in force, in bytes. `holds` is true while a headless session waits and the last read of the disk found less free than that number: every session of `agents.queue` then waits for the disk, whatever the cap on agents leaves. A daemon of an earlier build sends none and keeps 10 GB free, and the window then draws no row for it. */
  diskKeptFree?: { proposed: number; set: number | null; holds?: boolean };
  /** The share of a window of an account's usage limit, as a whole percent, at which a chain's next stage that runs a session waits for the window's reset (`daemon/usage-hold.ts`): its proposal, 90 on every machine, and the value a person set. A daemon of an earlier build sends none, and the window then draws no row for it. */
  usageHold?: { proposed: number; set: number | null };
}

/** Where a heavy command stands in the order of those that wait: a work item's broad gate, a command of a work item under review, one of a work item still being built, one in a folder no work item's records name, and a ready worktree's setup, which gives its turn up to any other. */
export type HeavyPlace = "gate" | "review" | "build" | "outside" | "ready";

/** A heavy command that holds a turn on the machine or waits for one: the work item whose worktree it runs in, or null for none, the folder, its name, its place, whether it runs or waits, and since when, by the daemon's clock. */
export interface HeavyQueued {
  workItemId: number | null;
  folder: string;
  name: string;
  place: HeavyPlace;
  state: "running" | "waiting";
  since: number;
}

/** What one heavy command of one repository took, over every run the daemon kept: the repository's folder, or null for a folder no work item's worktree is, the name the window gives it, the command's name, how many runs, the longest in milliseconds, the most memory in bytes and the highest load, each null where no run read it. */
export interface HeavyRan {
  repo: string | null;
  repoName: string;
  name: string;
  runs: number;
  longestMs: number;
  mostMemory: number | null;
  highestLoad: number | null;
}

/** The caps a person sets on the machine, the limit on heavy commands, the scrollback, the disk kept free and the share of a usage limit at which runs are held among them. */
export type Cap = "agents" | "worktrees" | "panes" | "heavyCommands" | "scrollback" | "diskKeptFree" | "usageHold";
