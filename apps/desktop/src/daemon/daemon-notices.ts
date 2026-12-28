// What happens while no window is connected, one subject of the daemon
// (#1266). A connected window's page raises the notifications itself, from
// the lists it is sent. This subject holds what the same comparison
// (`notices.ts#noticesBetween`) reads of the last lists the daemon built, runs
// it at each new ones, and, where no window is connected, gathers what it
// finds. The gathered notices go once: to the program that shows them
// (`notifier.ts`), or in the `ready` of a window that connects first. While a
// window is connected it compares too and tells nobody, so the lists it holds
// are the ones the window was sent last when that window leaves, and it knows
// which ends of a way back and which merges left to the person were told. The
// last hold found of each merge stands in the store too, told or not, so a
// daemon that starts again tells nobody of it once more.
import { keptLists, type Notice, noticesBetween, type NoticeLists, opensText, readOpens } from "../shared/notices";
import type { PaneKindInfo } from "../shared/protocol-sessions";
import type { ServerMessage } from "../shared/protocol";
import { type Notifier, type NotifierRun, noticeId, type runNotifier } from "./notifier";

/** How long after the first of them notices are gathered before they go together, in milliseconds: a Mac that wakes has the daemon read everything within one pass. */
export const GATHER_MS = 5_000;
/** How long after notices were handed on the next ones go at the soonest, in milliseconds. */
export const APART_MS = 60_000;
/** How long the program that shows notices may take to answer before it is ended, in milliseconds. */
export const ANSWER_MS = 15_000;
/** How many notices that go together are each a notification. More go as one for each work item, and more of those than this as one that counts them. */
const EACH = 3;

/** The options of the daemon this subject reads, each as `daemon.ts#DaemonOptions` states it. */
export interface NoticesOptions {
  runDir?: string;
  paneKinds: readonly PaneKindInfo[];
  /** The program that shows a notice while no window is connected. A daemon given none starts nothing, and drops what no window takes. */
  notifier?: Notifier;
  /** How long after the first of them notices are gathered; `GATHER_MS` when absent. */
  noticeGatherMs?: number;
  /** How long after notices were handed on the next ones go at the soonest; `APART_MS` when absent. */
  noticeApartMs?: number;
  /** How long the program may take to answer; `ANSWER_MS` when absent. */
  noticeAnswerMs?: number;
}

/** What this subject reads of the daemon. */
export interface NoticesUses {
  /** Whether a window is connected (`daemon-clients.ts#ClientsSubject.windowStands`). */
  windowStands: () => boolean;
  /** Runs the program that shows notices, once for the notices given (`notifier.ts#runNotifier`). */
  run: typeof runNotifier;
  /** Writes one line to the daemon's log. */
  log: (line: string) => void;
  /** The last hold found of the merge of each work item of the store, by its id, as the daemon before this one left it (`repositories.ts#StoredWorkItem.mergeTold`). */
  mergesTold: () => Iterable<readonly [number, string]>;
  /** Keeps in the store the last hold found of a work item's merge (`repositories.ts#RepositoryStore.toldMerge`). */
  keepTold: (workItemId: number, hold: string) => void;
}

/** A gathered notice, with the work items it tells of, by their ids. */
interface Gathered extends Notice {
  of: readonly number[];
}

/** The work items a notice tells of: the one a click on it opens, or those of the request it opens. */
function workItemsOf({ opens }: Notice, { workItems }: NoticeLists): number[] {
  const target = readOpens(opens);
  if (target.at === "work-item") return [target.workItemId];
  return target.at === "request" ? workItems.filter(({ request }) => request === target.request).map(({ id }) => id) : [];
}

/**
 * The notices that go for those gathered: each of up to `EACH`. More go as
 * one for each work item, titled as its notices are, which says the first of
 * them and how many more came, and opens the work item. A notice that tells
 * of no single work item stays alone. Where those are still more than
 * `EACH`, one goes in their place, which counts what happened and in how
 * many work items, and opens the window.
 */
function toTell(gathered: readonly Gathered[]): Notice[] {
  const one = ({ title, body, opens }: Notice): Notice => ({ title, body, opens });
  if (gathered.length <= EACH) return gathered.map(one);
  const groups: Gathered[][] = [];
  const byItem = new Map<number, Gathered[]>();
  for (const notice of gathered) {
    const [id, ...others] = notice.of;
    const single = id !== undefined && others.length === 0;
    const group = single ? byItem.get(id) : undefined;
    if (group) group.push(notice);
    else {
      const made = [notice];
      groups.push(made);
      if (single) byItem.set(id, made);
    }
  }
  if (groups.length <= EACH)
    return groups.map((group) => {
      const [first, ...more] = group as [Gathered, ...Gathered[]];
      if (more.length === 0) return one(first);
      // Notices of one pane keep the pane. Others of the work item open its view.
      const opens = more.every((each) => each.opens === first.opens) ? first.opens : opensText({ at: "work-item", workItemId: first.of[0] as number, pane: null });
      return { title: first.title, body: `${first.body}, and ${String(more.length)} more`, opens };
    });
  const items = new Set(gathered.flatMap(({ of }) => of)).size;
  return [{ title: "Owlery", body: `${String(gathered.length)} things happened${items === 0 ? "" : ` in ${String(items)} work item${items === 1 ? "" : "s"}`}`, opens: "window" }];
}

export class NoticesSubject {
  /** What the comparison reads of the last lists, or null before the first. */
  private last: NoticeLists | null = null;
  /** Whether the daemon has read git and the pull requests once since its start. What it finds until then happened before it ran, or is on the screen of the window that started it. */
  private begun = false;
  private closed = false;
  /** The cleared commit of the last way back's end found for each work item, by its id, whether a window told it or the daemon. */
  private readonly endsTold = new Map<number, string>();
  /** The last merge left to the person found for each work item, by its id, whether a window told it or the daemon, this one or one before it. */
  private readonly mergesLeftTold: Map<number, string>;
  private gathered: Gathered[] = [];
  private timer: NodeJS.Timeout | undefined;
  /** When the next notices may go at the soonest, on the process's own clock, which a change of the system's does not move. */
  private nextAt = 0;
  private readonly runs = new Set<NotifierRun>();

  constructor(private readonly options: NoticesOptions, private readonly uses: NoticesUses) {
    this.mergesLeftTold = new Map(uses.mergesTold());
  }

  /** Takes the end of the first whole read of git and of the pull requests since the daemon's start. From then on a change with no window connected is told. */
  begins(): void {
    this.begun = true;
  }

  /** Takes the lists the daemon has just built for a `ready` or an `inbox`, before a client is sent them: what changed since the last ones is gathered where no window is connected, and told by the window itself otherwise. */
  take(lists: NoticeLists): void {
    const { last } = this;
    const found = last === null ? [] : noticesBetween({ before: last, now: lists, paneKinds: this.options.paneKinds, inFront: null, endsTold: this.endsTold, mergesLeftTold: this.mergesLeftTold });
    this.last = keptLists(lists);
    const ids = new Set([...lists.workItems, ...lists.archived].map(({ id }) => id));
    for (const told of [this.endsTold, this.mergesLeftTold]) for (const id of told.keys()) if (!ids.has(id)) told.delete(id);
    this.keepTold();
    if (found.length === 0 || !this.begun || this.closed || this.uses.windowStands()) return;
    this.gathered.push(...found.map((notice) => ({ ...notice, of: workItemsOf(notice, lists) })));
    this.timer ??= setTimeout(() => this.handOn(), Math.max(this.options.noticeGatherMs ?? GATHER_MS, this.nextAt - performance.now()));
  }

  /** Keeps in the store the last hold found of each merge, before anything is told of it (`repositories.ts#StoredWorkItem.mergeTold`). The lists go to the clients whether or not that is written, so a write the disk refuses is said on one line of the log, and the store's next write holds it. */
  private keepTold(): void {
    try {
      for (const [id, hold] of this.mergesLeftTold) this.uses.keepTold(id, hold);
    } catch (error) {
      this.uses.log(`which merges you were told of was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What the `ready` of a window that connects carries: the gathered notices, which that window raises and nobody else then tells, and the ends of ways back and the merges left to the person already told. A field with nothing to say is absent. */
  forWindow(): Pick<Extract<ServerMessage, { type: "ready" }>, "notices" | "wayBacksTold" | "mergesLeftTold"> {
    const notices = this.taken();
    return {
      ...(notices.length === 0 ? {} : { notices }),
      ...(this.endsTold.size === 0 ? {} : { wayBacksTold: [...this.endsTold].map(([workItemId, commit]) => ({ workItemId, commit })) }),
      ...(this.mergesLeftTold.size === 0 ? {} : { mergesLeftTold: [...this.mergesLeftTold].map(([workItemId, refusal]) => ({ workItemId, refusal })) }),
    };
  }

  /** Hands on the gathered notices without a wait, as the daemon does before it ends with nothing left to do, and gives what settles once every run of the program is over, or undefined where none runs. */
  handOnNow(): Promise<void> | undefined {
    this.handOn();
    return this.runs.size === 0 ? undefined : Promise.all([...this.runs].map(({ ended }) => ended)).then(() => undefined);
  }

  /** Drops the gathered notices and ends a program that still runs, at the daemon's close. */
  close(): void {
    this.closed = true;
    this.taken();
    for (const run of this.runs) run.end();
  }

  /** What goes for the gathered notices, which are gathered no more. */
  private taken(): Notice[] {
    clearTimeout(this.timer);
    this.timer = undefined;
    return toTell(this.gathered.splice(0));
  }

  /** Hands the gathered notices to the program, once: a run that fails is said on one line of the log and not tried again. */
  private handOn(): void {
    const notices = this.taken();
    const { notifier, runDir = "" } = this.options;
    if (notices.length === 0 || notifier === undefined) return;
    this.nextAt = performance.now() + (this.options.noticeApartMs ?? APART_MS);
    const run = this.uses.run(notifier, notices.map(({ title, body, opens }) => ({ id: noticeId(runDir, opens), title, body })), this.options.noticeAnswerMs ?? ANSWER_MS);
    this.runs.add(run);
    void run.ended.then((why) => {
      this.runs.delete(run);
      if (why !== null && !this.closed) this.uses.log(`notifications not shown, ${why}`);
    });
  }
}
