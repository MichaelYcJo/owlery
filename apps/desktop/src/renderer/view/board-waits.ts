// Which work of a milestone waits for which, and how many work items wait for
// one, apart from the page that draws it (#1004, `frame/design.md` of #724,
// S29 and S30). Two things in a plan give a wait: the block of the issues its
// build is built after (`WorkPath.buildAfter`), which holds a build, and the
// cell of its overlap table that names which of two merges comes first
// (`WorkPath.order`), which holds nothing and is read for this picture alone.
//
// A wait stands until the work it is for has merged, and it is of an open work
// item: one that merged or was archived waits for nothing. An issue closed on
// GitHub is work done, whatever its work item here came to. Whether a build
// still waits is the daemon's to say once its chain rests on the wait
// (`Chain.waitsFor`), which also knows of work done outside Owlery. Before
// that the plan says it, until the build begins.
import { workOfIssue } from "../../shared/path-live";
import { inProse } from "../../shared/path-words";
import type { ChainStageKind, WaitedIssue } from "../../shared/protocol-chain";
import type { PathOrder, WorkPath } from "../../shared/protocol-path";
import { sameBase } from "../../shared/protocol-release";
import type { WorkItem } from "../../shared/protocol-work-item";
import { chainOf, mergedWorkItem, pullRequestOf } from "../../shared/work-item-reads";

/** A work item of the board: what names its lane, and its path, or null before it is read and where there is none. */
export interface WorkOnBoard {
  key: string;
  workItem: WorkItem;
  path: WorkPath | null;
}

/** An issue of the board that no work item was made from, and whether it is closed on GitHub. */
export interface IssueOnBoard {
  key: string;
  number: number;
  title: string;
  url: string;
  closed: boolean;
}

/** One wait between two lanes: that of the work which merges first, and that of the work item which waits, either with its build or with its merge. */
export interface LaneWait {
  first: string;
  then: string;
  of: "build" | "merge";
}

/** A wait a plan names for work that no one lane of the board stands for: the lane that waits, the issue of that work, and whether its build or its merge waits. */
export interface WaitWithNoLane {
  then: string;
  issue: number;
  of: LaneWait["of"];
}

/** The stages that come before a build. Any other says that the build began. */
const BEFORE_BUILD: ReadonlySet<ChainStageKind> = new Set(["route", "frame", "judgment", "ruling"]);

/** What the daemon says a chain's build waits for, or null where the chain does not rest on that wait and where an earlier build's daemon does not say. */
function namedByDaemon(workItem: WorkItem): readonly WaitedIssue[] | null {
  const chain = chainOf(workItem);
  return chain?.state === "rested" && chain.waits === "prerequisites" ? (chain.waitsFor ?? null) : null;
}

/** Whether the build of the plan began: a phase of it is built, or its chain or the agent in its pane came to a stage that follows the plan. */
function began(workItem: WorkItem, { phases }: WorkPath): boolean {
  const stages = [...(chainOf(workItem)?.stages ?? []), ...(workItem.paneStage == null ? [] : [workItem.paneStage])];
  return phases.some(({ state }) => state === "built") || stages.some(({ kind }) => !BEFORE_BUILD.has(kind));
}

const open = (workItem: WorkItem): boolean => workItem.archivedAt === null && !mergedWorkItem(workItem);

/** The waits between the lanes of a milestone, each pair of lanes once, and those a lane's own plan names for work no one lane stands for. `closed` holds the numbers of the milestone's issues that are closed on GitHub. Where a build waits for the work that its plan also has merge first, the build's wait says both. */
export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueOnBoard[], closed: ReadonlySet<number>): { waits: LaneWait[]; noLane: WaitWithNoLane[] } {
  const live = works.map(({ workItem }) => workItem).filter(({ archivedAt }) => archivedAt === null);
  const keyOf = (workItem: WorkItem | undefined): string | null => works.find((each) => each.workItem === workItem)?.key ?? null;
  /** The lane of the work a wait names by its issue, null where nothing waits for it, since it merged or its issue is closed, and undefined where no lane or no one lane stands for it. `by` is who names it: the daemon, which holds the build, a plan's block for its build, or a plan's order of two merges. */
  const laneOf = (waited: Pick<WaitedIssue, "issue" | "workItems">, own: WorkItem, by: "daemon" | "build" | "merge"): string | null | undefined => {
    const same = works.filter(({ workItem }) => workItem.issue?.number === waited.issue && sameBase(workItem.baseBranch, own.baseBranch)).map(({ workItem }) => workItem);
    // The daemon can hold a build for a closed issue, as where the base lacks the commit that closed it.
    if (same.some(mergedWorkItem) || (by !== "daemon" && closed.has(waited.issue))) return null;
    const work = keyOf(workOfIssue(waited, own, live));
    if (work !== null) return work;
    // The daemon reads on the pull request of an archived work item that a build waits for, and of no other.
    const [put, another] = same;
    if (by !== "merge" && another === undefined && put !== undefined && put.archivedAt !== null) return keyOf(put);
    return issues.find(({ number }) => number === waited.issue)?.key;
  };
  /** What the build of a work item waits for, and whether the daemon is who says so. */
  const builtAfter = ({ workItem, path }: WorkOnBoard): { waited: readonly Pick<WaitedIssue, "issue" | "workItems">[]; held: boolean } => {
    const named = namedByDaemon(workItem);
    return { waited: named ?? (path === null || began(workItem, path) ? [] : (path.buildAfter ?? []).map((issue) => ({ issue }))), held: named !== null };
  };
  const noLane: WaitWithNoLane[] = [];
  const builds = (on: WorkOnBoard): LaneWait[] => {
    const { waited, held } = builtAfter(on);
    return waited.flatMap((each): LaneWait[] => {
      const first = laneOf(each, on.workItem, held ? "daemon" : "build");
      // What the daemon names stands in the lane already, in the node of what happens now.
      if (first === undefined && !held) noLane.push({ then: on.key, issue: each.issue, of: "build" });
      return first == null ? [] : [{ first, then: on.key, of: "build" }];
    });
  };
  const merges = (on: WorkOnBoard): LaneWait[] => {
    const { key, workItem, path } = on;
    if (workItem.issue != null && closed.has(workItem.issue.number)) return [];
    return (path?.order ?? []).flatMap(({ issue, first }: PathOrder): LaneWait[] => {
      const other = laneOf({ issue }, workItem, "merge");
      // Of work with no open work item on the board, nothing here says whether it merged.
      const stillToMerge = works.some((each) => each.workItem.issue?.number === issue && open(each.workItem));
      if (other === undefined && first === "it" && stillToMerge && !builtAfter(on).waited.some((each) => each.issue === issue)) noLane.push({ then: key, issue, of: "merge" });
      if (other == null) return [];
      if (first === "it") return [{ first: other, then: key, of: "merge" }];
      // An issue nobody started has no merge that could wait.
      return works.some((each) => each.key === other) ? [{ first: key, then: other, of: "merge" }] : [];
    });
  };
  const waiting = works.filter(({ workItem }) => open(workItem));
  const made = new Map<string, LaneWait>();
  for (const wait of [...waiting.flatMap(builds), ...waiting.flatMap(merges)]) {
    const pair = JSON.stringify([wait.first, wait.then]);
    if (!made.has(pair)) made.set(pair, wait);
  }
  const waits = [...made.values()];
  // An order that the plan of one of several work items of the issue states too is named in the lane already, as the arrow's from that work item.
  const byArrow = ({ then, issue, of }: WaitWithNoLane): boolean => of === "merge" && waits.some((wait) => wait.then === then && works.some(({ key, workItem }) => key === wait.first && workItem.issue?.number === issue));
  return { waits, noLane: noLane.filter((each) => !byArrow(each)) };
}

/** The lanes that wait for the one given, directly or through others, each once and never the lane itself. */
export function waitersOf(key: string, waits: readonly LaneWait[]): string[] {
  const found: string[] = [];
  const due = [key];
  for (let at = due.shift(); at !== undefined; at = due.shift()) {
    for (const { first, then } of waits) {
      if (first !== at || then === key || found.includes(then)) continue;
      found.push(then);
      due.push(then);
    }
  }
  return found;
}

/** Why a work item goes no further by itself, or null where it may: its pull request was closed, or its chain stopped. Nothing waits for one that merged, so nobody asks it of that one. */
export function stoppedSays(workItem: WorkItem): string | null {
  const pullRequest = pullRequestOf(workItem)?.state;
  if (pullRequest === "closed") return "Its pull request was closed without a merge.";
  return chainOf(workItem)?.state === "stopped" ? "This work stopped." : null;
}

/** How many work items wait for a lane's work, in the words the lane shows, and the whole sentence, which names them. `stopped` has the lane mark it. */
export interface Waited {
  says: string;
  whole: string;
  stopped: boolean;
}

/** What a lane says of the work items that wait for it, by their titles, or null where none does. */
export function waitedFor(titles: readonly string[], stopped: string | null): Waited | null {
  if (titles.length === 0) return null;
  const one = titles.length === 1;
  const says = stopped !== null ? `${String(titles.length)} ${one ? "waits" : "wait"} for it` : `waited for by ${String(titles.length)}`;
  const named = `${inProse(titles.map((title) => `“${title}”`))} ${one ? "waits" : "wait"} for this work${one ? "" : ", directly or through others"}.`;
  return { says, whole: stopped === null ? named : `${stopped} ${named}`, stopped: stopped !== null };
}

/** What a lane says of the merge orders of its plan that are read as none (`WorkPath.orderInWords`), so no arrow stands for them, or null where there are none. */
export function ordersNotRead({ workItem, path }: WorkOnBoard): { says: string; whole: string } | null {
  const count = path?.orderInWords ?? 0;
  if (count === 0 || !open(workItem)) return null;
  const [it, orders] = count === 1 ? ["it", "order"] : ["them", "orders"];
  return { says: `${String(count)} merge ${orders} not read`, whole: `The plan states ${String(count)} merge ${orders} in a form Owlery does not read, or in two rows that disagree, so no arrow stands for ${it}. Read ${it} in the plan, under “Overlap with the release”.` };
}
