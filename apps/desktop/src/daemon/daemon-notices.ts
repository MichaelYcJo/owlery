// What happens while no window is connected, one subject of the daemon
// (#1266). A connected window's page raises the notifications itself, from
// the lists it is sent. This subject holds what the same comparison
// (`notices.ts#noticesBetween`) reads of the last lists the daemon built, runs
// it at each new ones, and, where no window is connected, gathers what it
// finds. It gathers beside that what the daemon says of the merges and the
// releases it stops waiting for as it ends at the limit of its waits
// (`stay.ts#noticesAtLimit`), which no two lists give. The gathered notices go
// once: to the program that shows them (`notifier.ts`), or in the `ready` of a
// window that connects first. While a window is connected it compares too and
// tells nobody, so the lists it holds are the ones the window was sent last
// when that window leaves, and it knows which ends of a way back, which merges
// left to the person and which stops of a release were told. The last hold of
// each merge stands in the store too, once its notice went or a window was sent
// it, so a daemon that starts again tells nobody of it once more, and tells of
// one that nobody was told of. The ring of work items that wait for each other
// stands there the same way. A ring is what the plans say now and no change
// since a moment, so one nobody was told of is told whenever it is found, in
// the daemon's first lists and before its first whole read among them.
import { keptLists, type Notice, noticesBetween, type NoticeLists, opensText, readOpens, ringNotices } from "../shared/notices";
import type { PaneKindInfo } from "../shared/protocol-sessions";
import type { ServerMessage } from "../shared/protocol";
import { type Notifier, type NotifierRun, noticeId, type runNotifier } from "./notifier";
import { ringsIn } from "../shared/rings";
import { stoppedWaitingFor } from "./stay";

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
  /** The last hold told of the merge of each work item of the store, by its id, as the daemon before this one left it (`repositories.ts#StoredWorkItem.mergeTold`). */
  mergesTold: () => Iterable<readonly [number, string]>;
  /** Keeps in the store the last hold of a work item's merge that was told (`repositories.ts#RepositoryStore.toldMerge`). */
  keepTold: (workItemId: number, hold: string) => void;
  /** The ring told last of each work item of the store that stands on one, by its id, as the daemon before this one left it (`repositories.ts#StoredWorkItem.ringTold`). */
  ringsTold: () => Iterable<readonly [number, readonly number[]]>;
  /** Keeps in the store the ring of a work item that was told, or that it stands on none (`repositories.ts#RepositoryStore.toldRing`). */
  keepRing: (workItemId: number, ring: readonly number[] | null) => void;
}

/** A gathered notice, with the work items it tells of, by their ids, the ones of them whose merge's hold is told as it goes, and, for one of what the daemon stops waiting for as it ends (`NoticesSubject.stopsWaiting`), whether that is a merge or a release. */
interface Gathered extends Notice {
  of: readonly number[];
  holds: readonly number[];
  stopped?: "merge" | "release";
}

/** The work items a notice tells of: those of the ring it names, the one a click on it opens, or those of the request it opens, and none for a release, which tells of no single one. */
function workItemsOf({ opens, ring }: Notice, { workItems }: Pick<NoticeLists, "workItems">): readonly number[] {
  if (ring !== undefined) return ring;
  const target = readOpens(opens);
  if (target.at === "work-item") return [target.workItemId];
  return target.at === "request" ? workItems.filter(({ request }) => request === target.request).map(({ id }) => id) : [];
}

/**
 * The notices that go for those gathered: each of up to `EACH`. More go as
 * one for each work item, titled as its notices are, which says the first of
 * them and how many more came, and opens the work item. What the daemon
 * stopped waiting for goes first there, since it asks the person to open
 * Owlery. A notice that tells
 * of no single work item, as one of a ring, stays alone. Where those are still more than
 * `EACH`, one goes in their place, which counts what happened and in how
 * many work items, and opens the window. Where the daemon stopped waiting for
 * any of them, it says and counts that first (`stay.ts#stoppedWaitingFor`).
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
      const [first, ...more] = [...group.filter(({ stopped }) => stopped !== undefined), ...group.filter(({ stopped }) => stopped === undefined)] as [Gathered, ...Gathered[]];
      if (more.length === 0) return one(first);
      // Notices of one pane keep the pane. Others of the work item open its view.
      const opens = more.every((each) => each.opens === first.opens) ? first.opens : opensText({ at: "work-item", workItemId: first.of[0] as number, pane: null });
      return { title: first.title, body: `${first.body}, and ${String(more.length)} more`, opens };
    });
  const [merges, releases] = (["merge", "release"] as const).map((each) => gathered.filter(({ stopped }) => stopped === each).length) as [number, number];
  if (merges + releases > 0) return [{ title: "Owlery", body: stoppedWaitingFor({ merges, releases, others: gathered.length - merges - releases }), opens: "window" }];
  const items = new Set(gathered.flatMap(({ of }) => of)).size;
  return [{ title: "Owlery", body: `${String(gathered.length)} things happened${items === 0 ? "" : ` in ${String(items)} work item${items === 1 ? "" : "s"}`}`, opens: "window" }];
}

export class NoticesSubject {
  /** What the comparison reads of the last lists, or null before the first. */
  private last: NoticeLists | null = null;
  /** Whether what the daemon finds with no window connected is told: once a window was sent the lists, which raises what comes after them until it leaves, or once the daemon has read git and the pull requests since its start. What it finds before either happened before it ran, but for a ring, which is told all the same. */
  private begun = false;
  private closed = false;
  /** The cleared commit of the last way back's end found for each work item, by its id, whether a window told it or the daemon. */
  private readonly endsTold = new Map<number, string>();
  /** The last merge left to the person found for each work item, by its id, whether a window told it or the daemon, this one or one before it. */
  private readonly mergesLeftTold: Map<number, string>;
  /** The work items whose last hold no window was sent and no notice has told yet, by their ids, so the store does not hold it as told. */
  private readonly untold = new Set<number>();
  /** The ring each work item of the last lists stands on, by its id, and before the first lists the ones told last. */
  private rings: ReadonlyMap<number, readonly number[]>;
  /** The work items whose ring no window was sent and no notice has told yet, by their ids, so the store does not hold it as told. */
  private readonly ringsUntold = new Set<number>();
  /** The last stop found of each release's close, by the release's id, whether a window told it or the daemon. */
  private readonly releaseStopsTold = new Map<number, string>();
  private gathered: Gathered[] = [];
  private timer: NodeJS.Timeout | undefined;
  /** When the next notices may go at the soonest, on the process's own clock, which a change of the system's does not move. */
  private nextAt = 0;
  private readonly runs = new Set<NotifierRun>();

  constructor(private readonly options: NoticesOptions, private readonly uses: NoticesUses) {
    this.mergesLeftTold = new Map(uses.mergesTold());
    this.rings = new Map(uses.ringsTold());
  }

  /** Takes the end of the first whole read of git and of the pull requests since the daemon's start. From then on a change with no window connected is told. */
  begins(): void {
    this.begun = true;
  }

  /** Takes the lists the daemon has just built for a `ready` or an `inbox`, before a client is sent them: what changed since the last ones is gathered where no window is connected, and told by the window itself otherwise. */
  take(lists: NoticeLists): void {
    const { last, endsTold, mergesLeftTold, releaseStopsTold } = this;
    const stood = new Map(mergesLeftTold);
    const found = last === null ? ringNotices(this.rings, lists.workItems) : noticesBetween({ before: last, now: lists, paneKinds: this.options.paneKinds, inFront: null, endsTold, mergesLeftTold, releaseStopsTold });
    this.last = keptLists(lists);
    this.rings = ringsIn(lists.workItems);
    const ids = new Set([...lists.workItems, ...lists.archived].map(({ id }) => id));
    for (const told of [endsTold, mergesLeftTold]) for (const id of told.keys()) if (!ids.has(id)) told.delete(id);
    const releases = new Set((lists.releases ?? []).map(({ id }) => id));
    for (const id of releaseStopsTold.keys()) if (!releases.has(id)) releaseStopsTold.delete(id);
    const windowStands = this.uses.windowStands();
    const gathered: Gathered[] = found.map((notice) => {
      const of = workItemsOf(notice, lists);
      return { ...notice, of, holds: of.filter((id) => mergesLeftTold.get(id) !== stood.get(id)) };
    });
    if (!windowStands) for (const { holds } of gathered) for (const id of holds) this.untold.add(id);
    if (!windowStands) for (const { ring = [] } of gathered) for (const id of ring) this.ringsUntold.add(id);
    for (const id of this.ringsUntold) if (!this.rings.has(id)) this.ringsUntold.delete(id);
    this.keepTold(ids);
    // What is found before the daemon's first whole read happened before it ran, but for a ring, which stands now.
    const told = this.begun ? gathered : gathered.filter(({ ring }) => ring !== undefined);
    if (told.length === 0 || this.closed || windowStands) return;
    this.gathered.push(...told);
    this.timer ??= setTimeout(() => this.handOn(), Math.max(this.options.noticeGatherMs ?? GATHER_MS, this.nextAt - performance.now()));
  }

  /** Keeps in the store the last hold found of each merge, but one nobody was told of yet (`repositories.ts#StoredWorkItem.mergeTold`), and the ring of each work item given, or that it stands on none, but one nobody was told of yet (`repositories.ts#StoredWorkItem.ringTold`). The lists go to the clients whether or not that is written, so a write the disk refuses is said on one line of the log, and the store's next write holds it. */
  private keepTold(ids: Iterable<number>): void {
    try {
      for (const [id, hold] of this.mergesLeftTold) if (!this.untold.has(id)) this.uses.keepTold(id, hold);
      for (const id of ids) if (!this.ringsUntold.has(id)) this.uses.keepRing(id, this.rings.get(id) ?? null);
    } catch (error) {
      this.uses.log(`what you were told of merges and of work items that wait for each other was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What the `ready` of a window that connects carries: the gathered notices, which that window raises and nobody else then tells, and the ends of ways back, the merges left to the person and the stops of releases already told. A field with nothing to say is absent. The window's lists show each hold, so none is untold after it, a ring nobody was told of stands among the gathered notices, and what the daemon finds once that window left is told, though its first whole read has not ended. */
  forWindow(): Pick<Extract<ServerMessage, { type: "ready" }>, "notices" | "wayBacksTold" | "mergesLeftTold" | "releaseStopsTold"> {
    this.untold.clear();
    this.begun = true;
    const notices = this.taken();
    return {
      ...(notices.length === 0 ? {} : { notices }),
      ...(this.endsTold.size === 0 ? {} : { wayBacksTold: [...this.endsTold].map(([workItemId, commit]) => ({ workItemId, commit })) }),
      ...(this.mergesLeftTold.size === 0 ? {} : { mergesLeftTold: [...this.mergesLeftTold].map(([workItemId, refusal]) => ({ workItemId, refusal })) }),
      ...(this.releaseStopsTold.size === 0 ? {} : { releaseStopsTold: [...this.releaseStopsTold].map(([releaseId, stop]) => ({ releaseId, stop })) }),
    };
  }

  /** Gathers the notices of what the daemon stops waiting for as it ends at the limit of its waits. The daemon hands them on at once (`handOnNow`), so no timer is set for them. A daemon given no program that shows notices says on one line of the log that they were not shown, since nobody else tells of them. */
  stopsWaiting(notices: readonly Notice[]): void {
    if (notices.length > 0 && this.options.notifier === undefined) this.uses.log("notifications not shown, the daemon was given no program that shows them");
    this.gathered.push(...notices.map((notice) => ({ ...notice, of: workItemsOf(notice, { workItems: [] }), holds: [], stopped: readOpens(notice.opens).at === "release" ? ("release" as const) : ("merge" as const) })));
  }

  /** Hands on the gathered notices without a wait, as the daemon does before it ends by itself, and gives what settles once every run of the program is over, or undefined where none runs. */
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

  /** What goes for the gathered notices, which are gathered no more. A hold and a ring one of them tells of are told from then on, but where the daemon closes, which drops them. */
  private taken(): Notice[] {
    clearTimeout(this.timer);
    this.timer = undefined;
    const gathered = this.gathered.splice(0);
    if (!this.closed) {
      for (const { holds } of gathered) for (const id of holds) this.untold.delete(id);
      for (const { ring = [] } of gathered) for (const id of ring) this.ringsUntold.delete(id);
      this.keepTold(this.rings.keys());
    }
    return toTell(gathered);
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
