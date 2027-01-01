// The board of a milestone apart from the page that draws it (#1004,
// `frame/design.md` of #724, H7, S26 to S30): which milestones the person can
// pick, which work items and issues of the one they picked have a lane and in
// which order, what each lane holds of its work item's path and of what
// happens now, where a press on a node leads, what the lanes say of the waits
// between them (./board-waits), and the last lane, the release's own steps. A
// work item's nodes are the strip's (./path), in the short form. Like every
// module of this folder, it draws nothing and asks for nothing.
import { type LiveBeside, type LiveNode, pathLive, RING_NODE, TITLE_DRAWN, WAITS_FOR_NODE } from "../../shared/path-live";
import { inProse, shortened } from "../../shared/path-words";
import { type ListedRelease, type Milestone, type MilestoneReading, releaseTag } from "../../shared/protocol-release";
import type { PathStep, WorkPath } from "../../shared/protocol-path";
import type { Repository } from "../../shared/protocol-repository";
import type { LineIs, WorkItem } from "../../shared/protocol-work-item";
import { releaseOfWorkItem } from "../../shared/release-members";
import { type IssueOnBoard, laneWaits, type LaneWait, ordersNotRead, stoppedSays, type Waited, waitedFor, waitersOf, type WaitWithNoLane, type WorkOnBoard } from "./board-waits";
import { hiddenRepositories } from "./lists";
import { stateCounted } from "./line";
import { asksPath, type PathRead, pathShown, type StripNode, type StripShown } from "./path";
import { type Asked, milestoneOptions } from "./release";
import { counted } from "./words";

/** The milestone a person picked: its repository's id and folder, and its number and title on GitHub. */
export interface Picked {
  repoId: number;
  repo: string;
  number: number;
  title: string;
}

/** What names a milestone in the menu: a number is one repository's alone. */
export const milestoneValue = ({ repoId, number }: Pick<Picked, "repoId" | "number">): string => `${String(repoId)}/${String(number)}`;

/** The entries of the menu of milestones, those of one repository under its name. */
export interface MilestoneGroup {
  repository: string;
  entries: { value: string; label: string; picked: Picked }[];
}

/** The repositories whose milestones the board asks for: those the sidebar lists too. */
export const boardRepositories = (repositories: readonly Repository[]): Repository[] => repositories.filter(({ hidden }) => !hidden);

/**
 * The menu of milestones: the open ones of each repository the daemon
 * answered for. The one picked keeps its entry where a later list leaves it
 * out, as once its release closed it, or where its repository was hidden in
 * the sidebar since, which then lists that one alone, so the board does not
 * turn to another milestone under the person.
 */
export function milestoneGroups(repositories: readonly Repository[], milestones: ReadonlyMap<number, Asked<Milestone>>, picked: Picked | null): MilestoneGroup[] {
  return repositories.filter(({ id, hidden }) => !hidden || id === picked?.repoId).flatMap(({ id, folder, name, hidden }) => {
    const asked = hidden ? undefined : milestones.get(id);
    const listed = asked?.state === "listed" ? asked : null;
    const labels = listed === null ? [] : milestoneOptions(listed);
    const entries = (listed?.entries ?? []).map(({ number, title }, at) => {
      const each: Picked = { repoId: id, repo: folder, number, title };
      return { value: milestoneValue(each), label: labels[at]?.label ?? title, picked: each };
    });
    if (picked?.repoId === id && !entries.some(({ picked: { number } }) => number === picked.number)) entries.unshift({ value: milestoneValue(picked), label: picked.title, picked });
    return entries.length === 0 ? [] : [{ repository: name, entries }];
  });
}

/** Why the menu may lack milestones: a repository's that GitHub may hold more of, and one's that could not be read. It stands whether or not a milestone is picked. */
export function listsSay(repositories: readonly Repository[], milestones: ReadonlyMap<number, Asked<Milestone>>): string[] {
  const asked = boardRepositories(repositories).map(({ id, name }) => ({ name, answer: milestones.get(id) }));
  const cut = asked.flatMap(({ name, answer }) => (answer?.state === "listed" && answer.cut ? [`GitHub may hold more open milestones of ${name} than the menu lists.`] : []));
  const refused = asked.flatMap(({ name, answer }) => (answer?.state === "refused" ? [`The milestones of ${name} could not be read: ${answer.says.replace(/[.]?$/u, ".")}`] : []));
  return [...cut, ...refused];
}

/** What the board says before a milestone is picked: that there is no repository, or none the sidebar shows, that it asks, that there is none, or that the person picks one. */
export function pickSays(repositories: readonly Repository[], milestones: ReadonlyMap<number, Asked<Milestone>>): string {
  const shown = boardRepositories(repositories);
  if (repositories.length === 0) return "Add a repository first. The board then shows the work of one of its milestones on GitHub.";
  if (shown.length === 0) return `Every repository is hidden in the sidebar. Press “${hiddenRepositories(repositories).says}” there and show one, and the board lists its open milestones.`;
  const asked = shown.map(({ id }) => milestones.get(id));
  const some = asked.some((answer) => answer?.state === "listed" && answer.entries.length > 0);
  const waits = asked.some((answer) => answer === undefined || answer.state === "asked");
  return some ? "Pick a milestone to see its work items beside each other." : waits ? "Asking GitHub for the open milestones…" : "No open milestone is listed.";
}

/** What the lists hold that the lanes are read from. */
export interface BoardLists {
  workItems: readonly WorkItem[];
  archived: readonly WorkItem[];
  releases: readonly ListedRelease[];
}

/** The release Owlery opened for the milestone, the one opened last where there are several, or null. */
export function releaseOfMilestone(picked: Picked, releases: readonly ListedRelease[]): ListedRelease | null {
  const own = releases.filter(({ repositoryId, milestone }) => repositoryId === picked.repoId && milestone?.number === picked.number);
  return own.toSorted((a, b) => b.openedAt - a.openedAt || b.id - a.id)[0] ?? null;
}

/** The newer of the board's own reading of the milestone and the one the lists carry of the release that stands on it, or null where neither is there. */
export function newestReading(own: MilestoneReading | null, picked: Picked, releases: readonly ListedRelease[]): MilestoneReading | null {
  const listed = releaseOfMilestone(picked, releases)?.milestoneIssues ?? null;
  if (own === null || listed === null) return own ?? listed;
  return listed.readAt > own.readAt ? listed : own;
}

/** The work items of the milestone: those made from one of its issues, open or closed, and those of the release Owlery opened for it, the archived among them, by the number of their issue, those with none last. */
export function workItemsOf(picked: Picked, reading: MilestoneReading | null, { workItems, archived, releases }: BoardLists): WorkItem[] {
  const issues = new Set([...(reading?.open ?? []), ...(reading?.closed ?? [])].map(({ number }) => number));
  const release = releaseOfMilestone(picked, releases);
  const belongs = (item: WorkItem): boolean => item.repoId === picked.repoId && ((item.issue != null && issues.has(item.issue.number)) || (release !== null && releaseOfWorkItem(releases, item.repoId, item)?.id === release.id));
  const order = ({ issue }: WorkItem): number => issue?.number ?? Number.POSITIVE_INFINITY;
  // Two with no issue are no number apart, and stand by their ids.
  return [...workItems, ...archived].filter(belongs).toSorted((a, b) => (order(a) === order(b) ? a.id - b.id : order(a) - order(b)));
}

/** Where a press on a node of the board leads: an address on GitHub, a work item's view, or a step in it, or the records of an archived work item's steps, which has no view. */
export type NodeOpens = { url: string } | { view: number; step: PathStep | null } | { records: number };

/** A node of a lane: as the strip draws it, with no group open, and where a press leads, or null for a mark. */
export interface LaneNode extends StripNode {
  opens: NodeOpens | null;
}

/** The words at a lane's end of its arrows: at the work that merges before another, and at the build that begins after one. */
export const MERGES_FIRST = "merges first";
export const AFTER_IT_MERGES = "after it merges";

/** What a lane holds of the waits between lanes: the arrows that leave it, the words of those that leave or reach it, and how many work items wait for it. */
interface Tied {
  arrows: { to: string; of: LaneWait["of"] }[];
  words: string[];
  waited: Waited | null;
}

/** One lane. `key` names it from one drawing to the next. */
export type Lane =
  | ({ kind: "work"; key: string; workItemId: number; title: string; issue: string | null; archived: boolean; state: LineIs | null; says: string | null; nodes: LaneNode[]; unread: StripShown["unread"]; ordersNotRead: { says: string; whole: string } | null } & Tied)
  | ({ kind: "issue"; key: string; title: string; issue: string; url: string; says: string } & Tied)
  | { kind: "release"; key: string; title: string; says: string | null; nodes: LaneNode[] };

/** A path that holds nothing, beside which what happens now is read for a work item with no path. */
const NO_PATH: WorkPath = { head: "", steps: [], earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0 };

const SHORT = { every: false, turned: new Set<string>() };

export const READING_SAYS = "Reading its steps…";
/** What the lane of a work item on the route that keeps no records says. */
export const DIRECT_SAYS = "This work keeps no records, so it has no steps to show.";
/** What a lane says while no record of its work item stands yet. */
export const NOTHING_YET_SAYS = "Nothing of this work is recorded yet.";
export const NO_WORK_ITEM_SAYS = "No work item yet";
export const CLOSED_ISSUE_SAYS = "Closed on GitHub, with no work item in Owlery";

/** What a work item's lane holds: the nodes of its path and of what happens now, and a sentence where the path gives no node. */
function laneOf(workItem: WorkItem, read: PathRead | undefined, beside: LiveBeside): { says: string | null; nodes: StripNode[]; unread: StripShown["unread"] } {
  const now = (): StripNode[] => pathLive(workItem, NO_PATH, beside).map((live) => ({ ...live, answer: null, steps: [], group: null }));
  if (!asksPath(workItem)) return { says: workItem.route?.route === "direct" ? DIRECT_SAYS : null, nodes: now(), unread: null };
  if (read === undefined) return { says: READING_SAYS, nodes: [], unread: null };
  const { nodes, says, unread } = pathShown(workItem, read, SHORT, beside);
  const shown = nodes.length > 0 ? nodes : now();
  return { says: says ?? (shown.length === 0 ? NOTHING_YET_SAYS : null), nodes: shown, unread };
}

/** Where a press on a node of a work item's lane leads. A wait that names an issue by its number leads to the issue on GitHub where `urls` holds its address. An archived work item has no view, so a step and a group of it lead to their records. */
function opensOf({ id, archivedAt }: WorkItem, { to, group, steps, issue }: StripNode, urls: Waits["urls"]): NodeOpens | null {
  if (to !== null && "url" in to) return { url: to.url };
  if (to !== null) return { view: to.workItemId, step: null };
  const url = issue === undefined ? undefined : urls.get(issue);
  if (url !== undefined) return { url };
  if (archivedAt !== null) return steps.length === 0 ? null : { records: id };
  return { view: id, step: group === null ? (steps[0] ?? null) : null };
}

/** What the waits of a milestone are read from and named by: the waits themselves, those for work with no lane to name, its work items, its issues that have none, and the addresses on GitHub of the issues the board knows, by their numbers. */
interface Waits {
  waits: readonly LaneWait[];
  noLane: readonly WaitWithNoLane[];
  works: readonly WorkOnBoard[];
  issues: readonly IssueOnBoard[];
  urls: ReadonlyMap<number, string>;
}

/** What a lane says of the waits it stands in. `stopped` says why its work goes no further by itself, or is null where it may. */
function tiedTo(key: string, { waits, works }: Waits, stopped: string | null): Tied {
  const arrows = waits.filter(({ first }) => first === key).map(({ then, of }) => ({ to: then, of }));
  const words = [...(arrows.some(({ of }) => of === "merge") ? [MERGES_FIRST] : []), ...(waits.some(({ then, of }) => then === key && of === "build") ? [AFTER_IT_MERGES] : [])];
  const titles = waitersOf(key, waits).flatMap((waiter) => works.find((each) => each.key === waiter)?.workItem.title ?? []);
  return { arrows, words, waited: waitedFor(titles, stopped) };
}

/** What a wait for several is called: the first by its name, and how many more there are. */
const andMore = ([first = "", ...more]: readonly string[]): string => `${first}${more.length > 0 ? ` and ${String(more.length)} more` : ""}`;

/** Where a wait leads: the work item it names first by its title, or the issue it names by its number. */
type Leads = Pick<LiveNode, "to" | "issue">;

/** What a wait for the lanes given is called, and where a press on it leads: the first by its title, or by its issue's number where it is archived or nobody started on it, and how many more there are. */
function firstNamed(keys: readonly string[], { works, issues }: Waits): { note: string; all: string[]; leads: Leads } {
  const named = keys.flatMap((key): { note: string; whole: string; leads: Leads }[] => {
    const work = works.find((each) => each.key === key)?.workItem;
    if (work !== undefined) return [{ note: work.archivedAt === null ? `“${shortened(work.title, TITLE_DRAWN)}”` : `#${String(work.issue?.number)}`, whole: `“${work.title}”${work.issue == null ? "" : ` (#${String(work.issue.number)})`}`, leads: work.archivedAt === null ? { to: { workItemId: work.id } } : { to: null, issue: work.issue?.number } }];
    return issues.filter((each) => each.key === key).map(({ number, title }) => ({ note: `#${String(number)}`, whole: `“${title}” (#${String(number)})`, leads: { to: null, issue: number } }));
  });
  return { note: andMore(named.map(({ note }) => note)), all: named.map(({ whole }) => whole), leads: named[0]?.leads ?? { to: null } };
}

/** Why a lane names work by its issue alone. */
const NO_ONE_LANE = "On the branch this work merges into, the board has no lane for that work, or more than one.";

/** The nodes of the waits of a lane that what happens now does not name: a build's before the daemon holds it, and a merge's, which nothing holds. Work that no one lane stands for is named after the others, by the number of its issue. A build after such work is not said to wait, since the board cannot tell whether that work merged. Where the lane says that its work waits in a ring, the issue the ring names is named no second time, whichever wait it is. */
function waitNodes({ key, workItem }: WorkOnBoard, tied: Waits, shown: readonly StripNode[]): LaneNode[] {
  const node = (id: string, keyword: string, note: string, whole: string, leads: Leads): LaneNode => {
    const drawn: StripNode = { id, mark: "no-agent", keyword, note, answer: null, whole, steps: [], group: null, ...leads };
    return { ...drawn, opens: opensOf(workItem, drawn, tied.urls) };
  };
  const ringed = shown.some(({ id }) => id === RING_NODE) ? workItem.ring?.[1] : undefined;
  const ringNames = (lane: string): boolean => ringed !== undefined && tied.works.some((each) => each.key === lane && each.workItem.issue?.number === ringed);
  const named = (of: LaneWait["of"], noteOf: (note: string) => string, wholeOf: (all: readonly string[]) => string): LaneNode[] => {
    const { note, all, leads } = firstNamed(tied.waits.filter((wait) => wait.then === key && wait.of === of && !ringNames(wait.first)).map(({ first }) => first), tied);
    return all.length === 0 ? [] : [node(`waits ${of}`, "Waits for", noteOf(note), wholeOf(all), leads)];
  };
  const unnamed = (of: LaneWait["of"]): number[] => tied.noLane.filter((wait) => wait.then === key && wait.of === of && wait.issue !== ringed).map(({ issue }) => issue);
  const numbers = (of: readonly number[]): string[] => of.map((issue) => `#${String(issue)}`);
  const [builds, merges] = [unnamed("build"), unnamed("merge")];
  return [
    ...(shown.some(({ id }) => id === WAITS_FOR_NODE) ? [] : named("build", (note) => note, (all) => `The plan has this work built after ${inProse(all)}.`)),
    ...named("merge", (note) => `the merge of ${note}`, (all) => `By the plans, ${inProse(all)} ${all.length === 1 ? "merges" : "merge"} before this work. Owlery holds nothing back for that.`),
    ...(builds.length === 0 ? [] : [node("builds after", "Builds after", andMore(numbers(builds)), `The plan has this work built after ${inProse(numbers(builds))}. ${NO_ONE_LANE}`, { to: null, issue: builds[0] })]),
    ...(merges.length === 0 ? [] : [node("merges after", "Waits for", `the merge of ${andMore(numbers(merges))}`, `The plan has ${inProse(numbers(merges))} merge before this work. ${NO_ONE_LANE} Owlery holds nothing back for that order.`, { to: null, issue: merges[0] })]),
  ];
}

/** The lane of a work item. */
function workLane(on: WorkOnBoard, { state, read, beside }: LaneKnown, tied: Waits): Lane {
  const { workItem, key } = on;
  const { says, nodes, unread } = laneOf(workItem, read, beside);
  return {
    kind: "work",
    key,
    workItemId: workItem.id,
    title: workItem.title,
    issue: workItem.issue == null ? null : `#${String(workItem.issue.number)}`,
    archived: workItem.archivedAt !== null,
    state: workItem.archivedAt === null ? state : null,
    says,
    // A group stays closed on the board: its press opens the work item's view, where it opens, or an archived one's records.
    nodes: [...nodes.map((node) => ({ ...node, group: node.group === null ? null : { ...node.group, open: false }, opens: opensOf(workItem, node, tied.urls) })), ...waitNodes(on, tied, nodes)],
    unread,
    ordersNotRead: ordersNotRead(on),
    ...tiedTo(key, tied, stoppedSays(workItem)),
  };
}

/** What a step of a release is: ended, held by what the close's sentence says, not begun, or, of the settle alone, not finished while the close goes on without it. */
type Stands = "ended" | "waits" | "yours" | "ahead" | "left";

const MARKS = { ended: "finished", waits: "no-agent", yours: "waiting", ahead: "no-agent", left: "no-agent" } as const;
const NOTES = { ended: "done", waits: "waits", yours: "needs you", ahead: "not begun", left: "not finished" } as const;

/**
 * The release's own steps, as its close gives them: the records settled, its
 * pull request into the default branch merged, and its tag on the commit of
 * that merge. The close opens the pull request only once nothing is left to
 * settle, and work that merges into the release's branch after that brings
 * something again, which the close says (`ReleaseClose.unsettled`): its settle
 * then waits again where the close waits for it, and is not finished where the
 * close goes on without it. What the close's sentence says holds the first step that has not ended, and is the
 * person's where only they end it, as the daemon marks it
 * (`protocol-release.ts#ReleaseClose`).
 */
function releaseSteps(release: ListedRelease, says: string | null): LaneNode[] {
  const { close, state, branch, defaultBranch } = release;
  const tag = releaseTag(release.version);
  const pull = close?.pullRequest ?? null;
  const closed = state === "closed";
  const merged = closed || (close?.mergeCommit ?? null) !== null;
  const ended = [merged || (pull !== null && close?.unsettled !== "holds"), merged, closed || close?.tagged === true];
  const at = ended.indexOf(false);
  // Before the release holds its merges, the mark also stands on work that Owlery may merge itself.
  const yours = close?.stops !== undefined || (close?.heldForPerson === true && (pull !== null || typeof close.holdsSince === "number"));
  const stands = (step: number): Stands => (step === 0 && ended[0] === true && close?.unsettled !== undefined ? "left" : ended[step] === true ? "ended" : step !== at || (says === null && !(step === 1 && pull !== null)) ? "ahead" : yours ? "yours" : "waits");
  const held = says ?? "";
  const number = pull === null ? "" : ` #${String(pull.number)}`;
  const steps: { id: string; keyword: string; note: Partial<Record<Stands, string>>; whole: Record<"ended" | "ahead", string> & { left?: string }; url: string | null }[] = [
    { id: "settle", keyword: "Settle", note: {}, whole: { ended: "The work records of the release are settled, and none is left to settle.", ahead: "The work records of the release are settled once all of its work has merged.", left: merged ? "Something was left to settle when the release's pull request merged." : `Something is left to settle on ${branch}.` }, url: null },
    {
      id: "pull-request",
      keyword: "Release pull request",
      note: { ended: `${number} merged`.trim(), waits: number.trim(), yours: `${number} needs you`.trim(), ahead: number.trim() },
      whole: { ended: `The release's pull request${number} merged into ${defaultBranch}.`, ahead: pull === null ? `The release's pull request into ${defaultBranch} opens once its records are settled.` : `The release's pull request${number} is open into ${defaultBranch}, and waits until the release is settled again.` },
      url: pull?.url ?? null,
    },
    { id: "tag", keyword: "Tag", note: { ended: tag }, whole: { ended: `The tag ${tag} stands on the commit the release's pull request merged as.`, ahead: `The tag ${tag} is made once the release's pull request has merged.` }, url: null },
  ];
  return steps.map(({ id, keyword, note, whole, url }, step) => {
    const is = stands(step);
    const said = is === "ended" || is === "ahead" || is === "left" ? (whole[is] ?? "") : held === "" ? `The release's pull request${number} is open into ${defaultBranch}.` : held;
    return { id: `release ${id}`, mark: MARKS[is], keyword, note: note[is] || NOTES[is], answer: null, whole: `${keyword}: ${said}`, steps: [], to: null, group: null, opens: url === null ? null : { url } };
  });
}

/**
 * The last lane: the steps of the release Owlery opened for the milestone,
 * with the sentence of what its close waits for. `held` is what the window
 * says in its place where the disk holds back the session the close waits for
 * (./machine, `stageDiskSays`). Where Owlery opened none, the milestone may be
 * a release it knows nothing of or no release at all, and the lane says only
 * that it opened none.
 */
export function releaseLane(picked: Picked, releases: readonly ListedRelease[], held: (release: ListedRelease) => string | null): Lane {
  const release = releaseOfMilestone(picked, releases);
  const lane = { kind: "release", key: "release" } as const;
  if (release === null) return { ...lane, title: picked.title, says: "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show.", nodes: [] };
  const title = `Release ${release.version}`;
  const { state, stopped } = release;
  if (state === "opening") return { ...lane, title, says: stopped === null ? "Owlery is opening this release." : `The opening of this release stopped: ${stopped.says.replace(/[.]?$/u, ".")}`, nodes: releaseSteps({ ...release, close: null }, null) };
  if (state !== "open" && state !== "closing" && state !== "closed") return { ...lane, title, says: `A later build of Owlery keeps this release as ${state}, so this window does not know how far its steps are.`, nodes: [] };
  const says = state === "closed" ? null : (held(release) ?? release.close?.says ?? null);
  return { ...lane, title, says, nodes: releaseSteps(release, says) };
}

/** What is known of one work item: the state of its line, and what the daemon answered of its path, or nothing before it answered. */
export interface LaneKnown {
  state: LineIs | null;
  read: PathRead | undefined;
  beside: LiveBeside;
}

/**
 * The lanes of a milestone: each of its work items, and each issue no work
 * item here was made from, together by the number of the issue, then the
 * release's. An issue stands in the place its work item's lane takes once one
 * is made.
 */
export function boardLanes(picked: Picked, reading: MilestoneReading | null, lists: BoardLists, known: (workItem: WorkItem) => LaneKnown, held: (release: ListedRelease) => string | null): Lane[] {
  const workItems = workItemsOf(picked, reading, lists);
  const made = new Set(workItems.flatMap(({ issue }) => (issue == null ? [] : [issue.number])));
  const alone = (listed: MilestoneReading["open"] | undefined, closed: boolean): IssueOnBoard[] => (listed ?? []).filter(({ number }) => !made.has(number)).map(({ number, title, url }) => ({ key: `issue ${String(number)}`, number, title, url, closed }));
  const issues = [...alone(reading?.open, false), ...alone(reading?.closed, true)];
  const on = workItems.map((workItem) => {
    const now = known(workItem);
    const path = now.read !== undefined && "path" in now.read ? now.read.path : null;
    return { key: `work ${String(workItem.id)}`, workItem, path, now };
  });
  const urls = new Map([...(reading?.open ?? []), ...(reading?.closed ?? []), ...workItems.flatMap(({ issue }) => issue ?? [])].map(({ number, url }) => [number, url]));
  const tied: Waits = { ...laneWaits(on, issues, new Set((reading?.closed ?? []).map(({ number }) => number))), works: on, issues, urls };
  const works = on.map((each) => ({ at: each.workItem.issue?.number ?? Number.POSITIVE_INFINITY, lane: workLane(each, each.now, tied) }));
  const lines = issues.map(({ key, number, title, url, closed }): { at: number; lane: Lane } => ({ at: number, lane: { kind: "issue", key, title, issue: `#${String(number)}`, url, says: closed ? CLOSED_ISSUE_SAYS : NO_WORK_ITEM_SAYS, ...tiedTo(key, tied, null) } }));
  // The sort keeps the order of several work items of one issue, and of those with none.
  const lanes = [...works, ...lines].toSorted((a, b) => (a.at === b.at ? 0 : a.at - b.at)).map(({ lane }): Lane => lane);
  return [...lanes, releaseLane(picked, lists.releases, held)];
}

/** The states a lane marks as a wait for the person: one that needs them, and a lapsed inspection. */
const MARKED = ["waiting", "lapsed"] as const;

/** The count over the lanes: how many work items the milestone has, and how many of them bear the mark of a wait for the person, each state in the words of the inbox's sentence. */
export function boardCount(lanes: readonly Lane[]): string {
  const works = lanes.filter((lane) => lane.kind === "work");
  const marked = MARKED.map((state) => ({ state, count: works.filter((lane) => lane.state === state).length })).filter(({ count }) => count > 0);
  return [counted(works.length, "work item", "work items"), ...marked.map(({ state, count }) => stateCounted(state, count))].join(", ");
}
