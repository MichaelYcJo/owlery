// The caps the daemon keeps on the machine it runs on: how each proposal is
// worked out from what the daemon read of the machine and what it measured
// there, the sentence that states each proposal with its numbers, and which
// value a person may set. The daemon and the window read the same functions.
import type { Cap, HeavyRan, Machine, MachineReading, PlanDisk } from "./protocol-machine";

export const MIB = 1024 ** 2;
export const GIB = 1024 ** 3;

/** What one agent's own process is taken to use at least until the daemon has measured `AGENTS_MEASURED_FIRST` agents on this machine: the high end of the range docs/architecture.md states. */
export const AGENT_BYTES_UNMEASURED = 679 * MIB;

/** How many agents the daemon measures on this machine before a proposal takes less than `AGENT_BYTES_UNMEASURED` for each. */
export const AGENTS_MEASURED_FIRST = 5;

/** How much of the worktrees' disk is kept free where no person set another number, in the whole decimal gigabytes a disk is sold and shown in. */
export const DISK_KEPT_FREE_DEFAULT = 10;

/** The disk kept free in bytes, from its number of gigabytes. A number whose bytes are more than a number holds gives the most one holds, since a message can carry no more. */
export function keptFreeBytes(gigabytes: number): number {
  return Math.min(gigabytes * 1e9, Number.MAX_VALUE);
}

/** The most panes a view shows side by side: Chromium's default limit of GPU terminals. */
export const PANES_MOST = 16;

/** The panes a view shows side by side where the daemon keeps no cap: the count the four-terminal reference scene is measured at. */
export const PANES_WITHOUT_CAP = 4;

/** The lines of history a pane on screen holds where no person set the scrollback, on every machine. */
export const SCROLLBACK_DEFAULT = 5000;

/** The fewest and the most lines of history a person may set. */
export const SCROLLBACK_LEAST = 1000;
export const SCROLLBACK_MOST = 50_000;

/** The lines of history a pane's terminal holds where the daemon sends no scrollback, as one of an earlier build does. */
export const SCROLLBACK_WITHOUT_DAEMON = 1000;

/** The characters of a pane's output the daemon keeps for each line of the scrollback: the 262,144 characters an earlier build kept for every pane, over 1,000 lines and rounded down. */
export const CHARS_PER_LINE = 256;

/** The share of a window of an account's usage limit, as a whole percent, at which a chain's next stage waits where no person set another: one stage is left the last tenth of a window, since no run has measured what share one stage takes. */
export const USAGE_HOLD_DEFAULT = 90;

/** The most a person may set the share at which runs are held to: the whole window. */
export const USAGE_HOLD_MOST = 100;

/** The bytes a line of history takes in the window for each of its columns: xterm.js keeps three 32-bit numbers a cell. */
const BYTES_PER_CELL = 12;

/** Each cap's name in a sentence, and on its row of the Machine dialog. */
export const CAP_NAMES: Record<Cap, { label: string; inSentence: string }> = {
  agents: { label: "Agents at once", inSentence: "agents at once" },
  worktrees: { label: "Worktrees", inSentence: "worktrees" },
  panes: { label: "Panes side by side", inSentence: "panes side by side" },
  heavyCommands: { label: "Heavy commands at once", inSentence: "heavy commands at once" },
  scrollback: { label: "Scrollback lines", inSentence: "scrollback" },
  diskKeptFree: { label: "Disk kept free", inSentence: "disk kept free" },
  usageHold: { label: "Hold runs at usage", inSentence: "share of a usage limit at which runs are held" },
};

/** A whole number as the window writes it, its thousands grouped. */
function grouped(count: number): string {
  return count.toLocaleString("en-US");
}

/** The sentence under the scrollback's row: its default, what a line costs in the window, and what the daemon keeps for it. */
export function scrollbackSays(): string {
  const megabytes = Math.round((BYTES_PER_CELL * 100 * SCROLLBACK_DEFAULT) / 1e6);
  return `The default is ${grouped(SCROLLBACK_DEFAULT)} lines for each pane. A pane on screen holds ${String(BYTES_PER_CELL)} bytes for each column of a line, about ${String(megabytes)} MB at ${grouped(SCROLLBACK_DEFAULT)} lines of 100 columns, and the daemon keeps up to ${String(CHARS_PER_LINE)} characters of output for each line.`;
}

/** The sentence under the row of the share at which runs are held: its default, and what it holds. */
export function usageHoldSays(): string {
  return `The default is ${String(USAGE_HOLD_DEFAULT)}%. A chain's next stage that runs a session waits while a window of its account's usage limit has used this share, until the window resets.`;
}

/** The sentence under the row of the disk kept free: its default, what waits for it, what counts with it, and what the free disk leaves out. */
export function diskKeptFreeSays(): string {
  return `The default is ${diskWords(keptFreeBytes(DISK_KEPT_FREE_DEFAULT))}. While less of the worktrees' disk is free, a chain's next stage that runs a session waits. The proposed number of worktrees, the worktree kept ready and the warning of a new work item count with it too. What macOS can clear by itself does not count as free, so macOS may show more. 0 holds nothing back.`;
}

/** The cores and the memory one heavy command is given by the proposal of the limit on heavy commands. */
export const HEAVY_CORES = 8;
export const HEAVY_BYTES = 16 * GIB;

/**
 * The proposal of the limit on heavy commands that hold a turn at once: one
 * for each 8 cores or one for each 16 GiB of memory, whichever gives fewer,
 * and never under 1. One run of a suite takes most of a machine's cores, so
 * a Mac of 10 to 12 cores runs one at a time.
 */
export function heavyProposal(reading: MachineReading): Pick<Machine["heavy"], "proposed" | "byCores" | "byMemory"> {
  const byCores = Math.floor(reading.cores / HEAVY_CORES);
  const byMemory = Math.floor(reading.memoryBytes / HEAVY_BYTES);
  return { proposed: Math.max(1, Math.min(byCores, byMemory)), byCores, byMemory };
}

/** The sentence that states the proposal of the limit on heavy commands with the two numbers it came from. */
export function heavySays(heavy: Pick<Machine["heavy"], "proposed" | "byCores" | "byMemory">): string {
  const cores = `one for each ${String(HEAVY_CORES)} cores`;
  const memory = `one for each ${memoryWords(HEAVY_BYTES)}`;
  if (Math.min(heavy.byCores, heavy.byMemory) < 1) return `The default is 1, the least it can be: ${cores} gives ${String(heavy.byCores)}, and ${memory} gives ${String(heavy.byMemory)}.`;
  if (heavy.byCores === heavy.byMemory) return `The default is ${String(heavy.proposed)}: ${cores} and ${memory} both give ${String(heavy.proposed)}.`;
  return `The default is ${String(heavy.proposed)}: ${cores} gives ${String(heavy.byCores)}, ${memory} gives ${String(heavy.byMemory)}, and the fewer is taken.`;
}

/** What one heavy command of one repository took, as the Machine dialog's line under its name says it. */
export function heavyRanSays(ran: HeavyRan, longest: string): string {
  const memory = ran.mostMemory === null ? "not read" : memoryWords(ran.mostMemory);
  const load = ran.highestLoad === null ? "not read" : trimmed(ran.highestLoad);
  return `${counted(ran.runs, "run")} · longest ${longest} · most memory ${memory} · highest load ${load}`;
}

/**
 * The proposal of the cap on agents: the smaller of the performance cores and
 * half of the memory divided by what one agent uses, and never under 1. One
 * agent uses the highest of what was measured, which is the last agents the
 * daemon keeps measures of, in bytes, and no less than
 * `AGENT_BYTES_UNMEASURED` until `AGENTS_MEASURED_FIRST` agents were measured:
 * a few small agents say nothing of a large one, and one large agent does.
 */
export function agentsProposal(reading: MachineReading, measured: readonly number[]): Pick<Machine["agents"], "proposed" | "byCores" | "byMemory" | "perAgentBytes" | "measured"> {
  const perAgentBytes = Math.max(...measured, ...(measured.length >= AGENTS_MEASURED_FIRST ? [] : [AGENT_BYTES_UNMEASURED]));
  const byCores = reading.performanceCores;
  const byMemory = Math.floor(reading.memoryBytes / 2 / perAgentBytes);
  return { proposed: Math.max(1, Math.min(byCores, byMemory)), byCores, byMemory, perAgentBytes, measured: measured.length };
}

/** The proposal of the cap on panes side by side: 4 under 16 GB of memory, 6 from 16 GB and 8 from 32 GB. */
export function panesProposal(reading: MachineReading): number {
  if (reading.memoryBytes >= 32 * GIB) return 8;
  if (reading.memoryBytes >= 16 * GIB) return 6;
  return 4;
}

/**
 * The proposal of the cap on worktrees: the worktrees that stand, each ready
 * worktree among them (`daemon/ready-worktree.ts`), and as many
 * more as the free disk less `keepFreeBytes`, what is kept free, holds at the
 * size of the largest worktree measured on this machine. Nothing until one is measured,
 * and nothing where the disk was not read.
 */
export function worktreesProposal(reading: MachineReading, standing: number, perWorktreeBytes: number | null, keepFreeBytes: number): number | null {
  if (perWorktreeBytes === null || reading.disk === null) return null;
  return standing + more(reading.disk.freeBytes, perWorktreeBytes, keepFreeBytes);
}

/** How many more worktrees of that size the free disk holds with `keepFreeBytes` kept free. */
function more(freeBytes: number, perWorktreeBytes: number, keepFreeBytes: number): number {
  return Math.max(0, Math.floor((freeBytes - keepFreeBytes) / perWorktreeBytes));
}

/** A count with its noun, the noun in the plural where the count is not 1. */
function counted(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? "" : "s"}`;
}

/** Memory as the Mac names it: binary gigabytes, whole where they are whole, and whole binary megabytes under one gigabyte, so that no memory read is said as 0. */
function memoryWords(bytes: number): string {
  const megabytes = Math.round(bytes / MIB);
  if (megabytes < 1) return "less than 1 MB";
  if (megabytes < GIB / MIB) return `${String(megabytes)} MB`;
  return `${trimmed(bytes / GIB)} GB`;
}

/** A disk's bytes in the decimal gigabytes the Finder counts in, to one place. */
export function diskWords(bytes: number): string {
  return `${trimmed(bytes / 1e9)} GB`;
}

/** A disk's free bytes in decimal gigabytes, to one place and rounded down, so a disk with less free than is kept free never reads as having that much. Each sentence that names the free disk takes this figure. */
export function freeWords(bytes: number): string {
  return `${String(Math.floor(bytes / 1e8) / 10)} GB`;
}

/** What the window says where the disk holds back a session a person waits on, the foot of a work item's view and the dialog "Open a release" alike: what is free, what that figure leaves out, what is kept free, and the two ways on. `starts` names what starts then: a chain's stage, or a session of a release. */
export function diskHoldSays(freeBytes: number, keepFreeBytes: number, starts: "stage" | "session" = "stage"): string {
  return `Waiting for disk space: ${freeWords(freeBytes)} of the worktrees' disk is free, not counting what macOS can clear by itself, and ${diskWords(keepFreeBytes)} is kept free. Free some space, or lower "Disk kept free" in the Machine dialog, and the ${starts} starts with no other press.`;
}

/** A number to one place, without a place that is 0. */
function trimmed(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** The cores the agent cap reads: the performance cores where macOS gave fewer than all the cores, and the cores otherwise. */
function coreWords(reading: MachineReading): string {
  return reading.performanceCores < reading.cores ? "performance cores" : "cores";
}

/** Whether the memory an agent is taken to use is one measured here, and not `AGENT_BYTES_UNMEASURED`. */
const isMeasured = ({ measured, perAgentBytes }: Pick<Machine["agents"], "measured" | "perAgentBytes">): boolean => measured >= AGENTS_MEASURED_FIRST || perAgentBytes > AGENT_BYTES_UNMEASURED;

/** Where the memory an agent is taken to use comes from: the measures, where five were taken or one of fewer is above `AGENT_BYTES_UNMEASURED`, or that number. */
function measuredWords({ measured, perAgentBytes }: Pick<Machine["agents"], "measured" | "perAgentBytes">): string {
  if (measured >= AGENTS_MEASURED_FIRST) return `the highest of the last ${counted(measured, "agent")} measured here`;
  if (isMeasured({ measured, perAgentBytes })) return measured === 1 ? "the only agent measured here so far" : `the highest of the ${counted(measured, "agent")} measured here so far`;
  return measured === 0 ? "not measured on this Mac yet" : `not measured on this Mac yet: ${counted(measured, "agent")} of the ${String(AGENTS_MEASURED_FIRST)} it takes`;
}

/** The sentence that states the proposal of the cap on agents with the numbers it came from, and which of the two is the cap. A measure is said to include compressed memory where the daemon counts it, and the number taken before any is not, since nothing says what it counted. */
export function agentsSays(reading: MachineReading, agents: Pick<Machine["agents"], "proposed" | "byCores" | "byMemory" | "perAgentBytes" | "measured" | "countsCompressed">): string {
  const each = `${String(Math.round(agents.perAgentBytes / MIB))} MB an agent${agents.countsCompressed === true && isMeasured(agents) ? ", compressed memory included" : ""} (${measuredWords(agents)})`;
  const half = `half of ${memoryWords(reading.memoryBytes)}`;
  const cores = `the ${String(agents.byCores)} ${coreWords(reading)}`;
  if (agents.byMemory === 0) return `The default is ${String(agents.proposed)}, the least it can be: ${half} holds no agent at ${each}.`;
  const memory = `the ${String(agents.byMemory)} that ${half} holds at ${each}`;
  if (agents.byMemory < agents.byCores) return `The default is ${String(agents.proposed)}: ${memory}, fewer than ${cores}.`;
  return `The default is ${String(agents.proposed)}: ${cores}, ${agents.byCores === agents.byMemory ? "as many as" : "fewer than"} ${memory}.`;
}

/** The sentence that states the proposal of the cap on panes side by side. */
export function panesSays(reading: MachineReading, proposed: number): string {
  return `The default is ${String(proposed)}, for ${memoryWords(reading.memoryBytes)} of memory: 4 under 16 GB, 6 from 16 GB and 8 from 32 GB.`;
}

/** The sentence that states the proposal of the cap on worktrees, or why there is none. */
export function worktreesSays(reading: MachineReading, worktrees: Pick<Machine["worktrees"], "proposed" | "standing" | "perWorktreeBytes" | "keepFreeBytes">): string {
  if (worktrees.perWorktreeBytes === null) return "Nothing is proposed until a worktree is measured on this Mac.";
  if (reading.disk === null || worktrees.proposed === null) return "Nothing is proposed: the disk of the worktrees' folder could not be read.";
  return `The default is ${String(worktrees.proposed)}: the ${String(worktrees.standing)} that stand, and ${String(more(reading.disk.freeBytes, worktrees.perWorktreeBytes, worktrees.keepFreeBytes))} more that ${freeWords(reading.disk.freeBytes)} free holds at ${String(Math.round(worktrees.perWorktreeBytes / 1e6))} MB a worktree, with ${diskWords(worktrees.keepFreeBytes)} kept free.`;
}

/**
 * What the form warns of under its plan for a creation of `count` worktrees,
 * or nothing: that the disk may not hold them, where the free disk less what
 * `count` worktrees of the repository need falls under what is kept free,
 * and that the worktrees pass their cap, where the ones that stand and the
 * new ones are more than the cap. A person may know what they are about to
 * remove, so neither refuses the creation.
 */
export function planWarning(disk: PlanDisk, count = 1): string {
  const these = count === 1 ? "this worktree" : `these ${String(count)} worktrees`;
  const room = disk.needsBytes !== null && disk.freeBytes - disk.needsBytes * count < disk.keepFreeBytes ? `The disk may not hold ${these}: ${freeWords(disk.freeBytes)} free, ${diskWords(disk.keepFreeBytes)} kept free, and a worktree of this repository takes ${String(Math.round(disk.needsBytes / 1e6))} MB.` : null;
  const over = disk.cap !== null && disk.standing + count > disk.cap;
  const cap = !over || disk.cap === null ? null : count === 1 ? `This is worktree ${String(disk.standing + 1)} of a cap of ${String(disk.cap)}.` : `These are worktrees ${String(disk.standing + 1)} to ${String(disk.standing + count)} of a cap of ${String(disk.cap)}.`;
  return [room, cap].filter((sentence) => sentence !== null).join(" ");
}

/** What the daemon read of the machine, in one sentence. */
export function readingSays(reading: MachineReading): string {
  const cores = reading.performanceCores < reading.cores ? `${String(reading.cores)} cores of which ${String(reading.performanceCores)} are performance cores` : `${String(reading.cores)} cores`;
  const disk = reading.disk === null ? "the worktrees' disk not read" : `${freeWords(reading.disk.freeBytes)} free of ${diskWords(reading.disk.totalBytes)} on the worktrees' disk`;
  return `${memoryWords(reading.memoryBytes)} of memory, ${cores}, a load of ${trimmed(reading.load)}, and ${disk}.`;
}

/** Why the daemon refuses a value a person gives a cap, or null where it takes it: a whole number from 1, for the panes to `PANES_MOST`, for the limit on heavy commands to the machine's cores where `cores` gives them, and for the share at which runs are held to `USAGE_HOLD_MOST`, a whole percent. The scrollback is a whole number from `SCROLLBACK_LEAST` to `SCROLLBACK_MOST`, and the disk kept free a whole number of gigabytes from 0, over the disk's size too. */
export function capRefusal(cap: Cap, value: unknown, cores?: number): string | null {
  if (cap === "scrollback") {
    if (typeof value === "number" && Number.isInteger(value) && value >= SCROLLBACK_LEAST && value <= SCROLLBACK_MOST) return null;
    return `The ${CAP_NAMES.scrollback.inSentence} is a whole number from ${grouped(SCROLLBACK_LEAST)} to ${grouped(SCROLLBACK_MOST)}.`;
  }
  if (cap === "usageHold") {
    if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= USAGE_HOLD_MOST) return null;
    return `The ${CAP_NAMES.usageHold.inSentence} is a whole percent from 1 to ${String(USAGE_HOLD_MOST)}.`;
  }
  if (cap === "diskKeptFree") {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) return null;
    return `The ${CAP_NAMES.diskKeptFree.inSentence} is a whole number of gigabytes from 0.`;
  }
  const most = cap === "panes" ? PANES_MOST : cap === "heavyCommands" && cores !== undefined ? cores : Number.POSITIVE_INFINITY;
  if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= most) return null;
  const bound = Number.isFinite(most) ? ` to ${String(most)}` : "";
  return `The ${cap === "heavyCommands" ? "limit" : "cap"} on ${CAP_NAMES[cap].inSentence} is a whole number from 1${bound}.`;
}
