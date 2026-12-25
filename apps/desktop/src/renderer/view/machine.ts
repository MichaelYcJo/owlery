// The machine, apart from the page that draws it: how many go before a work
// item's wait, the queues of the agents and of the heavy commands, the
// control that keeps the Mac awake, and what the Machine dialog shows and
// what its Save sends. Like every module of this folder, it draws nothing.
import { KEEP_AWAKE_CHOICES } from "../../shared/keep-awake";
import { agentsSays, CAP_NAMES, capRefusal, diskHoldSays, diskKeptFreeSays, heavyRanSays, heavySays, panesSays, readingSays, scrollbackSays, usageHoldSays, worktreesSays } from "../../shared/machine";
import type { Cap, HeavyPlace, HeavyRan, KeepAwake, KeepAwakeChoice, Machine } from "../../shared/protocol-machine";
import type { HeadlessInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { type Ahead, machineWaits } from "./line";
import { sessionName } from "./removal";
import { ageOf } from "./words";
import { chainOf } from "../../shared/work-item-reads";

/** What a session at the place `at` of the daemon's queue is behind, or null where it is not in the queue. A daemon of an earlier build sends no hold of the disk, and none then stands. */
function aheadOf(at: number, machine: Machine | null): Ahead | null {
  if (at < 0) return null;
  return machine?.diskKeptFree?.holds === true ? "disk" : at;
}

/** What the first of a work item's sessions that wait for the machine is behind, in the daemon's queue, or null where none of them waits and against a daemon that keeps no cap. */
export function queuedAhead(workItemId: number, headless: readonly HeadlessInfo[], machine: Machine | null): Ahead | null {
  const at = machine?.agents.queue.findIndex((id) => headless.some((info) => info.id === id && info.workItemId === workItemId)) ?? -1;
  return aheadOf(at, machine);
}

/**
 * What goes before a work item's wait for the machine, or null where none
 * of it waits: a session of it that waits for the cap on agents or for the disk
 * (`queuedAhead`), and a heavy command of its worktree that waits for its
 * turn (`WorkItem.machineWait`). Where both wait, a session the disk
 * holds is the line's, since the person may have to end that wait. Otherwise the one that began to wait
 * first is, and a session the daemon gave no time of its wait is
 * taken as the first.
 */
export function machineAhead(workItem: WorkItem, headless: readonly HeadlessInfo[], machine: Machine | null): Ahead | null {
  const session = queuedAhead(workItem.id, headless, machine);
  const heavy = workItem.machineWait ?? null;
  if (heavy === null || session === "disk") return session;
  if (session === null) return heavy.ahead;
  const first = machine?.agents.queue.find((id) => headless.some((info) => info.id === id && info.workItemId === workItem.id));
  const since = headless.find((info) => info.id === first)?.queuedAt ?? Number.NEGATIVE_INFINITY;
  return since <= heavy.since ? session : heavy.ahead;
}

/** Why a heavy command that waits stands where it does in the queue, in the words of the Machine dialog. */
const HEAVY_PLACE_SAYS: Record<HeavyPlace, string> = { gate: "one step from its inspection", review: "under review", build: "still being built", outside: "in no work item", ready: "set up ahead, after every other" };

/**
 * The heavy commands that run and wait, as the Machine dialog lists them
 * under the limit on heavy commands, in the queue's order: each by its work
 * item's title, or the last part of its folder where no work item the
 * window holds runs there, and on the line under it whether it runs or
 * waits, the command's name, the reason for the place of one that waits,
 * and how long it has run or waited. Nothing against a daemon that sent no
 * `machine`.
 */
export function heavyQueue(machine: Machine | null, workItems: readonly WorkItem[], now: number): { title: string; detail: string }[] {
  return (machine?.heavy.queue ?? []).map(({ workItemId, folder, name, place, state, since }) => {
    const title = workItems.find((workItem) => workItem.id === workItemId)?.title ?? folder.split("/").filter(Boolean).at(-1) ?? folder;
    const parts = [state === "running" ? "Running" : "Waiting", name, ...(state === "waiting" ? [HEAVY_PLACE_SAYS[place]] : []), ageOf(since, now)];
    return { title, detail: parts.join(" · ") };
  });
}

/** What each heavy command of each repository took, as the Machine dialog lists it: the repository's name and the command's, and on the line under them the runs, the longest, the most memory and the highest load. */
export function heavyRanRows(ran: readonly HeavyRan[]): { title: string; detail: string }[] {
  return ran.map((row) => ({ title: `${row.repoName} · ${row.name}`, detail: heavyRanSays(row, ageOf(0, row.longestMs)) }));
}

/** What a person does about a ready worktree the daemon could not remove, as the Machine dialog says it under why the worktree was not removed. It holds for each why the keeper gives: git's refusal, a worktree git no longer lists, and a repository git could not list. */
const LEFT_BY_HAND = "Once you remove this folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it.";

/**
 * The ready worktrees the daemon could not remove, as the Machine dialog lists
 * them at the end of the row "Worktrees": each by its folder, and on the line
 * under it why it was not removed, then what the person does by hand. None
 * against a daemon that sent no `machine` or none of them, one of an earlier
 * build among them.
 */
export function leftWorktreeRows(machine: Machine | null): { title: string; detail: string }[] {
  return (machine?.worktrees.left ?? []).map(({ folder, why }) => ({ title: folder, detail: `${/[.!?]$/.test(why) ? why : `${why}.`} ${LEFT_BY_HAND}` }));
}

/** What the session of the stage a work item's running chain begins is behind, in the daemon's queue, or null where that session does not wait for the machine, where the chain does not run, and against a daemon that keeps no cap. A session of the work item that no stage of its chain names counts for nothing here. */
export function stageAhead(workItem: WorkItem, machine: Machine | null): Ahead | null {
  const chain = chainOf(workItem);
  const id = chain?.state === "running" ? chain.stages.at(-1)?.headlessId : undefined;
  const at = id === undefined || id === null ? -1 : (machine?.agents.queue.indexOf(id) ?? -1);
  return aheadOf(at, machine);
}

/** The label over the sessions that wait, in the Machine dialog's row of the cap on agents: what they wait for. */
export function queueLabel(machine: Machine | null): string {
  return machineWaits(machine?.diskKeptFree?.holds === true ? "disk" : 0);
}

/**
 * What the window says while the disk holds the session that `of` waits on
 * (`diskHoldSays`), or null where the disk does not hold it. `of` is a work
 * item, whose chain's stage begins the session (`stageAhead`), or what a
 * session of a release was begun for (`HeadlessInfo.begunFor`), which is
 * looked for among the sessions of `headless` that wait.
 */
export function stageDiskSays(of: WorkItem | NonNullable<HeadlessInfo["begunFor"]>, machine: Machine | null, headless: readonly HeadlessInfo[] = []): string | null {
  const disk = machine?.reading.disk ?? null;
  if (machine === null || disk === null) return null;
  const says = (starts: "stage" | "session"): string => diskHoldSays(disk.freeBytes, machine.worktrees.keepFreeBytes, starts);
  if ("title" in of) return stageAhead(of, machine) === "disk" ? says("stage") : null;
  const session = headless.find(({ id, begunFor }) => begunFor?.repositoryId === of.repositoryId && begunFor.releaseId === of.releaseId && machine.agents.queue.includes(id));
  return session !== undefined && aheadOf(machine.agents.queue.indexOf(session.id), machine) === "disk" ? says("session") : null;
}

/** The sessions that wait for the machine, as the Machine dialog lists them under the agent row in the order they start: each by its work item's title and what it waits to run, by its stage's name (`sessionName`). A session the window holds no line of is listed by its number. */
export function machineQueue(machine: Machine | null, headless: readonly HeadlessInfo[], workItems: readonly WorkItem[]): { title: string; waits: string }[] {
  return (machine?.agents.queue ?? []).map((id) => {
    const info = headless.find((each) => each.id === id);
    const workItem = info ? workItems.find((item) => item.id === info.workItemId) : undefined;
    return { title: workItem?.title ?? "", waits: info ? sessionName(info, workItem) : `Session ${id}` };
  });
}

/**
 * What the control that chooses when the Mac is kept awake shows: the
 * daemon's choice, and the words that name it to a pointer. Nothing against
 * a daemon that sent no `keepAwake`, one of an earlier build or one that can
 * hold nothing, and the control is then hidden.
 */
export function keepAwakeControl(keepAwake: KeepAwake | null): { choice: KeepAwakeChoice; title: string } | null {
  if (!keepAwake) return null;
  return { choice: keepAwake.choice, title: `Keep awake: ${KEEP_AWAKE_CHOICES.find(({ value }) => value === keepAwake.choice)?.label ?? keepAwake.choice}` };
}

/** One cap's row of the Machine dialog: its name, the value its field shows, or null for an empty field, its proposal, or null where there is none, whether it follows its proposal, and the sentence that states the proposal. */
export interface CapRow {
  cap: Cap;
  label: string;
  value: number | null;
  proposed: number | null;
  isDefault: boolean;
  says: string;
}

/**
 * What the Machine dialog shows: what the daemon read of the machine, in one
 * sentence, and a row for each cap, whose field holds the value a person set or
 * else the proposal. The scrollback's row stands after the panes', and not
 * against a daemon of an earlier build, which sends no scrollback. The row
 * "Disk kept free", in whole gigabytes, stands after the limit on heavy
 * commands, and not against a daemon that sends no `diskKeptFree`. The row of
 * the share at which runs are held, "Hold runs at usage", stands last, and
 * not against a daemon of an earlier build, which sends no `usageHold`. Nothing
 * against a daemon that sent no `machine`, one of an earlier build or one
 * given no reader, and the Machine button is then hidden.
 */
export function machineDialog(machine: Machine | null): { reading: string; rows: CapRow[] } | null {
  if (!machine) return null;
  const { reading, agents, worktrees, panes, heavy, scrollback, diskKeptFree, usageHold } = machine;
  const row = (cap: Cap, set: number | null, proposed: number | null, says: string): CapRow => ({ cap, label: CAP_NAMES[cap].label, value: set ?? proposed, proposed, isDefault: set === null, says });
  return {
    reading: readingSays(reading),
    rows: [
      row("agents", agents.set, agents.proposed, agentsSays(reading, agents)),
      row("worktrees", worktrees.set, worktrees.proposed, worktreesSays(reading, worktrees)),
      row("panes", panes.set, panes.proposed, panesSays(reading, panes.proposed)),
      ...(scrollback === undefined ? [] : [row("scrollback", scrollback.set, scrollback.proposed, scrollbackSays())]),
      row("heavyCommands", heavy.set, heavy.proposed, heavySays(heavy)),
      ...(diskKeptFree === undefined ? [] : [row("diskKeptFree", diskKeptFree.set, diskKeptFree.proposed, diskKeptFreeSays())]),
      ...(usageHold === undefined ? [] : [row("usageHold", usageHold.set, usageHold.proposed, usageHoldSays())]),
    ],
  };
}

/**
 * What a Save of the Machine dialog sends, from its rows as they were drawn
 * and each field as the person left it: the text in the field, and whether
 * "Use the default" was pressed since. A row that already follows its
 * proposal sends nothing while its field still shows the proposal, so the
 * cap keeps following it. A row a person set returns to its proposal, as
 * null, where "Use the default" was pressed or its field emptied. A value
 * that is no whole number from 1, or from 0 for the disk kept free, or over the row's most, the limit on heavy
 * commands over the machine's `cores`, is refused here in the daemon's own
 * sentence, and nothing is sent.
 */
export function capChanges(rows: readonly CapRow[], fields: Readonly<Record<Cap, { text: string; toDefault: boolean }>>, cores?: number): { caps: Partial<Record<Cap, number | null>> } | { refusal: string } {
  const caps: Partial<Record<Cap, number | null>> = {};
  for (const row of rows) {
    const field = fields[row.cap];
    const text = field.text.trim();
    if (field.toDefault || text === "") {
      if (!row.isDefault) caps[row.cap] = null;
      continue;
    }
    const value = /^\d+$/.test(text) ? Number(text) : text;
    const refusal = capRefusal(row.cap, value, cores);
    if (refusal !== null) return { refusal };
    if (value !== row.value) caps[row.cap] = value as number;
  }
  return { caps };
}
