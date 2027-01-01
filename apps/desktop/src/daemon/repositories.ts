import { join } from "node:path";
import type { Chain } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import type { Group } from "../shared/protocol-repository";
import { type RouteChoice, isRouteChoice } from "../shared/protocol-route";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import { type WrittenChain, chainRead, isChain } from "./chain/store";
import { isPullRequest, pullRequestOf } from "./github";
import { type PersonSetup, type PersonSetupChange, type StoredPersonSetup, changedPersonSetup, isStoredPersonSetup, personSetupOf, samePersonSetup, storedPersonSetup } from "./person-setup";
import { type AsideWords, type SetAside, StateFile, type Taken, asideSays, drawnNextId, idAbove, readStateFile } from "./state-file";
import { type Gone, type Known, type Names, UnknownFields } from "./unknown-fields";
import { isPorts } from "./worktree-ports";
import { repositoryOfSync } from "./worktree-repository";
import { DAEMON_STOPPED, isWorktreeSetup, setupOf } from "./worktree-setup";

const FILE = "repositories.json";
/** The list a build before the repositories kept, of work items alone. It is read where `FILE` does not exist, and never written. */
const OLD_FILE = "work-items.json";

/** A push that started outside the work item's worktree, over a hook: the commit it sent, and what it says of the hook (`pull-request-push.ts#pushFrom`). */
export interface HookRan {
  commit: string;
  says: string;
}

/** A work item as the store keeps it, inside its repository: without the repository's folder and name, and without what the daemon reads from git at each read. */
export interface StoredWorkItem {
  id: number;
  title: string;
  /** The work item's local branch, or null where it has none yet. */
  branch: string | null;
  /** True where Owlery made the branch, and false where the work item has none or its branch is one Owlery did not make. */
  ownsBranch: boolean;
  worktree: string;
  createdAt: number;
  baseCommit: string | null;
  baseBranch: string | null;
  pinned: boolean;
  muted: boolean;
  /** The group of its repository it stands in, or null where it stands in none. */
  groupId: number | null;
  /** When it was archived, or null while it is not. */
  archivedAt: number | null;
  /** The setup of its worktree, the last one run, or null where neither its repository nor the person named one. */
  setup: WorktreeSetup | null;
  /** Its chain: where the run `Daemon#startChain` started stands, with the stages of every start, or null where none ran for it. */
  chain: Chain | null;
  /** Its pull request, as GitHub last answered, or null where the daemon opened none for it. */
  pullRequest: PullRequest | null;
  /** The account a person set on it, by its id, or null where none is set there. */
  accountId: number | null;
  /** Its worktree's size, as `du -sk` measured it once after its setup, in kilobytes of 1,024 bytes, with the time of the measure; null until it is measured. */
  worktreeSize: WorktreeSize | null;
  /** The person's latest answer on its route, with the daemon's clock at the answer: in the "New work item" form or the dialog "Open a release" at the creation, in a Claude Code pane of the work item where the creation carried none (`RepositoryStore#answerRoute`), or in the work item's view of Owlery's window (`RepositoryStore#setRoute`), whose answer replaces the one that stood; null where none of them carried one. Only the person's answer in Owlery's window, in the form, in the dialog that opens a release or in the view, carries the merge, and no file of the branch changes it: the merge reads it as the person's choice (`chain/pull-request.ts#mergeOwed`). */
  route: StoredRoute | null;
  /** The person's change of the route in the work item's view that no commit of its `routing.md` holds yet, with the grounds the person gave and the daemon's clock at the change, which `RepositoryStore#routeWritten` clears once a commit holds it; null where none waits, and in every store an earlier build wrote. */
  routeChange: RouteChange | null;
  /** The last hold of its merge that was told, as `shared/merge-left.ts#mergeLeftNotifications` knows it again, which no later daemon tells of (`RepositoryStore#toldMerge`); absent where none was, and in a store an earlier build wrote. A hold is kept as its notice goes or as a window is sent it (`daemon-notices.ts#NoticesSubject`), and one that raises no notice, such as a muted work item's, as it is found. */
  mergeTold?: string;
  /** What Owlery's last push for its pull request says of the repository's push hook, with the commit that push sent, where the push started outside the worktree and a hook stood there or in the worktree (`RepositoryStore#hookRan`); absent otherwise, and in a store an earlier build wrote. */
  hookRan?: HookRan;
  /** The ring of work items that wait for each other it stands on, as `WorkItem.ring` gives it, once a person was told of it, which no later daemon tells of again while it stands (`RepositoryStore#toldRing`); absent where it stands on none, and in a store an earlier build wrote. */
  ringTold?: number[];
  /** The request its creation handed it over in, by the id `RepositoryStore#newRequest` gave, which the work items one creation hands over share, or null where its creation handed over none. The creation sets it. A work item that holds none takes one of its own where the daemon reads an open question of the batch in its record (`daemon-record.ts#RecordSubject`). It changes too where the work item's chain stops before its batch, which gives it a request of its own: at the write of the stopped chain (`daemon-chain-start.ts#ChainStartSubject.chainSet`), or at the next daemon's start where its daemon ended during the stage (the constructor of `daemon-chain-start.ts#ChainStartSubject`). It changes at no other write. */
  request: number | null;
  /** The ports it holds (`worktree-ports.ts`): the block its creation chose, the daemon's start chose where it held none, or its restore chose where an archive removed its folder, kept until it leaves the store or an archive removes its folder (`daemon-archive.ts`); null where every block was held or had a port in use when the daemon chose, and while an archive's store holds its folder's work. */
  ports: WorkItemPorts | null;
}

/** A route as the store keeps it: the person's answer, when it was given, and `in` `pane` where the person gave it in a Claude Code pane, which is absent where the form or the work item's view took it and in every store an earlier build wrote. */
export type StoredRoute = RouteChoice & { answeredAt: number; in?: "pane" };

/** A change of the route the person made in the work item's view, as the store keeps it until a commit holds it: the person's grounds, the daemon's clock at the change, and why the last try of its commit was refused, absent before one was and in every store an earlier build wrote. */
export interface RouteChange {
  grounds: string;
  at: number;
  refused?: string;
}

/** The size of a worktree, measured. */
export interface WorktreeSize {
  kilobytes: number;
  measuredAt: number;
}

/** A pull request a person's press opened, or tied, under the hotfix exception (H6 of #64), or a press of "Merge" merged under it (H5 of #67): its work item by its id, which the store may no longer hold, its branch, its number and address, and the daemon's clock when the press stored it. */
export interface HotfixPullRequest {
  workItemId: number;
  branch: string;
  number: number;
  url: string;
  at: number;
}

function isHotfixPullRequest(value: unknown): value is HotfixPullRequest {
  return isRecord(value) && typeof value.workItemId === "number" && typeof value.branch === "string" && typeof value.number === "number" && typeof value.url === "string" && typeof value.at === "number";
}

/** A repository as the store keeps it, with its work items inside it. */
export interface StoredRepository {
  id: number;
  /** The top-level folder of the repository's main checkout. One started from `work-items.json` whose folder git could not read then has the folder that file held. */
  folder: string;
  /** The name a person gave it, or null where the last part of its folder names it. */
  name: string | null;
  icon: string | null;
  /** The base a person chose for its new work items, or null for the repository's default base. */
  defaultBase: string | null;
  hidden: boolean;
  addedAt: number;
  groups: Group[];
  workItems: StoredWorkItem[];
  /** The account a person set on it, by its id, or null where none is set there. */
  accountId: number | null;
  /** The patterns of the branches the person merges, as its settings name them (`shared/protocol-route.ts#matchesBranch`), or null where the person named none, which reads as `PERSON_MERGES_DEFAULT`. Never empty. */
  personMerges: string[] | null;
  /** The pull requests a press opened or tied under the hotfix exception, the oldest first, each once by its number; absent where none was, and in a store an earlier build wrote. */
  hotfixPullRequests?: HotfixPullRequest[];
  /** The pull requests a press of "Merge" merged under the hotfix exception, the oldest first, each once by its number; absent where none was, and in a store an earlier build wrote. */
  hotfixMerges?: HotfixPullRequest[];
  /** True where the person turned on "Settle a release once its work has merged" (H1 of #239), and absent where it is off, in a store an earlier build wrote among them. A file's `false` reads as off. */
  settlesReleases?: true;
  /** The whole text of the setup command the person approved for the repository, the one command of `.worktreesetup` the daemon runs in its worktrees (`setup-command.ts`); absent where they approved none, and in a store an earlier build wrote. */
  setupApproved?: string;
  /** The setup the person set for the repository, a command and patterns of their own (`person-setup.ts`), each key absent where they set none; absent where neither is set, and in a store an earlier build wrote. */
  setupOwn?: StoredPersonSetup;
}

/** What a creation hands the store: the repository's folder, and what the work item's branch and worktree are, and whether Owlery made the branch. */
export type Place = Pick<StoredWorkItem, "title" | "branch" | "ownsBranch" | "worktree" | "baseCommit" | "baseBranch"> & { repo: string };

/** A stored work item with the repository that holds it. */
export interface Held {
  repository: StoredRepository;
  item: StoredWorkItem;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isNumberOrNull = (value: unknown): value is number | null => value === null || typeof value === "number";

function isGroup(value: unknown): value is Group {
  return isRecord(value) && typeof value.id === "number" && typeof value.name === "string";
}

/** A stored work item as a file holds one: one written before the setup was recorded has none, one written before a chain was kept has none of that, one written before a pull request was kept has none of that, one written before accounts were kept has no account, one written before worktrees were measured has no size, one written before routes were offered has no route, one written before requests were kept has no request, one written before the view changed a route has no change, one written before ports were kept has no ports, and one written before Owlery kept whether it made the branch says nothing of that, since Owlery then made every work item's branch. */
type WrittenWorkItem = Omit<StoredWorkItem, "ownsBranch" | "setup" | "chain" | "pullRequest" | "accountId" | "worktreeSize" | "route" | "request" | "routeChange" | "ports"> & { ownsBranch?: boolean; setup?: WorktreeSetup | null; chain?: WrittenChain | null; pullRequest?: PullRequest | null; accountId?: number | null; worktreeSize?: WorktreeSize | null; route?: StoredRoute | null; request?: number | null; routeChange?: RouteChange | null; ports?: WorkItemPorts | null };

/** Whether a value is a request's id as the store gives one: a whole number from 1. */
function isRequestId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isStoredRoute(value: unknown): value is StoredRoute {
  const { answeredAt, in: by } = value as { answeredAt?: unknown; in?: unknown };
  return isRouteChoice(value) && typeof answeredAt === "number" && (by === undefined || by === "pane");
}

function isRouteChange(value: unknown): value is RouteChange {
  return isRecord(value) && typeof value.grounds === "string" && typeof value.at === "number" && (value.refused === undefined || typeof value.refused === "string");
}

function isHookRan(value: unknown): value is HookRan {
  return isRecord(value) && typeof value.commit === "string" && typeof value.says === "string";
}

function isWorktreeSize(value: unknown): value is WorktreeSize {
  return isRecord(value) && typeof value.kilobytes === "number" && typeof value.measuredAt === "number";
}

function isStoredWorkItem(value: unknown): value is WrittenWorkItem {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    isTextOrNull(value.branch) &&
    (value.ownsBranch === undefined || typeof value.ownsBranch === "boolean") &&
    typeof value.worktree === "string" &&
    typeof value.createdAt === "number" &&
    isTextOrNull(value.baseCommit) &&
    isTextOrNull(value.baseBranch) &&
    typeof value.pinned === "boolean" &&
    typeof value.muted === "boolean" &&
    isNumberOrNull(value.groupId) &&
    isNumberOrNull(value.archivedAt) &&
    (value.setup === undefined || value.setup === null || isWorktreeSetup(value.setup)) &&
    (value.chain === undefined || value.chain === null || isChain(value.chain)) &&
    (value.pullRequest === undefined || value.pullRequest === null || isPullRequest(value.pullRequest)) &&
    (value.accountId === undefined || isNumberOrNull(value.accountId)) &&
    (value.worktreeSize === undefined || value.worktreeSize === null || isWorktreeSize(value.worktreeSize)) &&
    (value.route === undefined || value.route === null || isStoredRoute(value.route)) &&
    (value.request === undefined || value.request === null || isRequestId(value.request)) &&
    (value.routeChange === undefined || value.routeChange === null || isRouteChange(value.routeChange)) &&
    (value.mergeTold === undefined || typeof value.mergeTold === "string") &&
    (value.hookRan === undefined || isHookRan(value.hookRan)) &&
    (value.ringTold === undefined || (Array.isArray(value.ringTold) && value.ringTold.every((issue) => typeof issue === "number"))) &&
    (value.ports === undefined || value.ports === null || isPorts(value.ports))
  );
}

/** A stored repository as a file holds one, its work items as the file holds them: one written before accounts were kept has no account, one written before the branches the person merges were kept has none of them, and whether Owlery settles its releases is true or false where the file holds it. One written by a build that kept a person's choice of a chain for its Claude Code panes also holds `paneChain`, which is read as nothing, whatever its value, and is gone from the file at its next write. */
type WrittenRepository = Omit<StoredRepository, "workItems" | "accountId" | "personMerges" | "settlesReleases"> & { workItems: WrittenWorkItem[]; accountId?: number | null; personMerges?: string[] | null; settlesReleases?: boolean };

/** A list of the patterns of the branches the person merges as the store keeps one: patterns that are texts, none empty, and one of them at least. */
export function isPersonMerges(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((pattern) => typeof pattern === "string" && pattern !== "");
}

function isStoredRepository(value: unknown): value is WrittenRepository {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.folder === "string" &&
    isTextOrNull(value.name) &&
    isTextOrNull(value.icon) &&
    isTextOrNull(value.defaultBase) &&
    typeof value.hidden === "boolean" &&
    typeof value.addedAt === "number" &&
    Array.isArray(value.groups) &&
    value.groups.every(isGroup) &&
    Array.isArray(value.workItems) &&
    value.workItems.every(isStoredWorkItem) &&
    (value.accountId === undefined || isNumberOrNull(value.accountId)) &&
    (value.personMerges === undefined || value.personMerges === null || isPersonMerges(value.personMerges)) &&
    (value.hotfixPullRequests === undefined || (Array.isArray(value.hotfixPullRequests) && value.hotfixPullRequests.every(isHotfixPullRequest))) &&
    (value.hotfixMerges === undefined || (Array.isArray(value.hotfixMerges) && value.hotfixMerges.every(isHotfixPullRequest))) &&
    (value.settlesReleases === undefined || typeof value.settlesReleases === "boolean") &&
    (value.setupApproved === undefined || typeof value.setupApproved === "string") &&
    (value.setupOwn === undefined || isStoredPersonSetup(value.setupOwn))
  );
}

/** An entry of `work-items.json`. One written before the base commit was recorded has no `baseCommit`, and one written before the base branch was has no `baseBranch`. */
interface OldWorkItem {
  id: number;
  title: string;
  repo: string;
  branch: string;
  worktree: string;
  createdAt: number;
  baseCommit?: string | null;
  baseBranch?: string | null;
}

function isOldWorkItem(value: unknown): value is OldWorkItem {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.repo === "string" &&
    typeof value.branch === "string" &&
    typeof value.worktree === "string" &&
    typeof value.createdAt === "number" &&
    (value.baseCommit === undefined || isTextOrNull(value.baseCommit)) &&
    (value.baseBranch === undefined || isTextOrNull(value.baseBranch))
  );
}

/** What a work item holds of the fields set after its creation, by a person, by its setup, by its chain, by its pull request stage or by the measure of its worktree, before any is set. */
const UNSET = { pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: null, accountId: null, worktreeSize: null, routeChange: null };

/** The next id of each kind the store gives. Each only rises, so no id is given twice though the one that bore it was removed. A request's id is borne by the work items its creation made, so one given to a creation that then failed may be given again. */
interface Counts {
  nextWorkItemId: number;
  nextRepositoryId: number;
  nextGroupId: number;
  nextRequestId: number;
}

/** The counts as a file holds them: the next request's id is absent from a file an earlier build wrote. */
type WrittenCounts = Omit<Counts, "nextRequestId"> & { nextRequestId?: unknown };

/** What `repositories.json` holds: the four counts and the repositories. */
type Stored = Counts & { repositories: StoredRepository[] };

function isStored(value: unknown): value is WrittenCounts & { repositories: WrittenRepository[] } {
  return isRecord(value) && typeof value.nextWorkItemId === "number" && typeof value.nextRepositoryId === "number" && typeof value.nextGroupId === "number" && Array.isArray(value.repositories) && value.repositories.every(isStoredRepository);
}

/** The counts a file states, the next request's id 1 where the file states none it can read, which `countPast` then raises past every request the store holds. */
function countsOf(value: WrittenCounts): Counts {
  return { nextWorkItemId: value.nextWorkItemId, nextRepositoryId: value.nextRepositoryId, nextGroupId: value.nextGroupId, nextRequestId: isRequestId(value.nextRequestId) ? value.nextRequestId : 1 };
}

/** One past the highest of the ids, and 1 where there is none. */
function past(ids: readonly number[]): number {
  return ids.reduce((highest, id) => Math.max(highest, id), 0) + 1;
}

/**
 * A setup as the store reads it at the daemon's start: none where the file
 * held none, a failed one where it was running, and in each case naming no
 * pane: the pane did not outlive the daemon that started it, and the next
 * daemon counts its pane ids from 1 again, so the id would name another
 * pane.
 */
function setupRead(setup: WorktreeSetup | null | undefined): WorktreeSetup | null {
  if (setup === undefined || setup === null) return null;
  const read = { ...setupOf(setup), paneId: null };
  return read.state === "running" ? { ...read, state: "failed", failure: DAEMON_STOPPED } : read;
}

/** The field `setupOwn` of a repository whose person set `own`, none where they set neither text. */
function ownField(own: PersonSetup): Pick<StoredRepository, "setupOwn"> {
  const stored = storedPersonSetup(own);
  return stored === undefined ? {} : { setupOwn: stored };
}

/** What the store says of a `repositories.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its list of repositories", did: "started with none", lost: "no change to the repositories" };

/** The fields this build knows beside the repositories, and of a repository, of a group and of a work item (`unknown-fields.ts#UnknownFields`). */
const FILE_FIELDS: Names<Stored> = { nextWorkItemId: true, nextRepositoryId: true, nextGroupId: true, nextRequestId: true, repositories: true };
const REPOSITORY_FIELDS: Names<StoredRepository> & { paneChain: Gone } = { id: true, folder: true, name: true, icon: true, defaultBase: true, hidden: true, addedAt: true, groups: true, workItems: true, accountId: true, personMerges: true, hotfixPullRequests: true, hotfixMerges: true, settlesReleases: true, setupApproved: true, setupOwn: true, paneChain: "gone" };
const SETUP_OWN_FIELDS: Known<StoredPersonSetup> = { command: true, patterns: true };
const GROUP_FIELDS: Names<Group> = { id: true, name: true };
const WORK_ITEM_FIELDS: Names<StoredWorkItem> = { id: true, title: true, branch: true, ownsBranch: true, worktree: true, createdAt: true, baseCommit: true, baseBranch: true, pinned: true, muted: true, groupId: true, archivedAt: true, setup: true, chain: true, pullRequest: true, accountId: true, worktreeSize: true, route: true, request: true, routeChange: true, mergeTold: true, ringTold: true, hookRan: true, ports: true };
/** The fields this build knows of each inner value, a value the store replaces whole. */
const SETUP_FIELDS: Known<WorktreeSetup> = { copied: true, copiedCount: true, failedCopies: { path: true, why: true }, command: true, paneId: true, state: true, exitCode: true, failure: true, startedAt: true, endedAt: true, takenReady: true, unapproved: true, idleKeepOuts: true };
const CHAIN_FIELDS: Known<Chain> & { reviewedAt: Gone; stages: { runFilesChanged: Gone } } = {
  state: true,
  says: true,
  stages: { kind: true, round: true, state: true, failure: true, startedAt: true, endedAt: true, headlessId: true, refusals: true, gate: { command: true, check: true, exitCode: true, output: true, waits: true }, pid: true, session: { id: true, account: { id: true, name: true } }, runFiles: true, runFilesChanged: "gone", reached: true, recordsLeft: true },
  since: true,
  atEnd: true,
  waits: true,
  resumesAt: true,
  waitsFor: { issue: true, says: true, person: true, workItems: true },
  stoppedByPerson: true,
  reviewedAt: "gone",
};
const PULL_REQUEST_FIELDS: Known<PullRequest> = {
  number: true,
  url: true,
  state: true,
  head: true,
  pushed: true,
  checks: true,
  list: { name: true, state: true, link: true, startedAt: true },
  listCount: true,
  readAt: true,
  failure: true,
  rewriteFailure: true,
  base: true,
  draft: true,
  held: true,
  changesHold: true,
  releaseHold: true,
  personHold: true,
  marksUnsent: true,
  unreadSince: true,
  refusedCommit: true,
  heldForPerson: true,
  recordHold: { marked: true, reversed: true, unanswered: true, apart: true },
  mergeState: { mergeable: true, status: true },
  failedChecks: { name: true, link: true, startedAt: true, head: true, since: true, output: true, title: true, taken: true },
  inspectionCheck: { state: true, link: true },
  testRunner: { name: true, state: true },
  mergeCommit: true,
  comments: { kind: true, id: true, author: true, bot: true, review: true, place: { path: true, lines: { first: true, last: true }, side: true, commit: true, outdated: true, resolved: true }, url: true, written: true, since: true, words: true, taken: true },
  attempts: { head: true, workflow: true, count: true },
};
const SIZE_FIELDS: Known<WorktreeSize> = { kilobytes: true, measuredAt: true };
const ROUTE_FIELDS: Known<StoredRoute> = { route: true, destination: true, answeredAt: true, in: true };
const ROUTE_CHANGE_FIELDS: Known<RouteChange> = { grounds: true, at: true, refused: true };
const HOOK_RAN_FIELDS: Known<HookRan> = { commit: true, says: true };
const PORTS_FIELDS: Known<WorkItemPorts> = { first: true, count: true };
const HOTFIX_FIELDS: Known<HotfixPullRequest> = { workItemId: true, branch: true, number: true, url: true, at: true };

/** What the store takes of its file: the whole object with the counts where the file states them, or null where it holds the list alone, and the repositories. */
interface Read {
  whole: WrittenCounts | null;
  repositories: WrittenRepository[];
}

/** The store's reading of its file (`state-file.ts#Reading`): a store with its counts, or the list alone that a build before the counts wrote. It takes nothing of any other value, the counts it may state among them. */
function storeRead(value: unknown): Taken<Read> {
  if (isStored(value)) return { taken: { whole: value, repositories: value.repositories }, unread: false };
  if (Array.isArray(value) && value.every(isStoredRepository)) return { taken: { whole: null, repositories: value }, unread: false };
  return { taken: null, unread: true };
}

/**
 * The daemon's repositories, each with its work items inside it. It is the
 * daemon's state, not the person's repository's: it lives in
 * `repositories.json` in the run directory, readable by the user alone, is
 * written whole at each change and is read at start, so it outlives the
 * daemon. The file holds the repositories and, beside them, the next id of a
 * work item, of a repository, of a group and of a request. An id is unique
 * over the whole store, and none is given twice: each count only rises,
 * whatever leaves the store. A file that holds the list of repositories alone,
 * which a build before the counts wrote, is read with each count one past the
 * highest id of its kind. A file that is neither is unread, and is kept aside
 * or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`), which `setAside()` answers. The store then
 * starts with no repository, does not read `work-items.json` in its place, and
 * writes a new `repositories.json`, with no repository, at once, so the next
 * start reads that file. The next id of a work item, of a repository and of a
 * request is then drawn (`state-file.ts#drawnNextId`), also where the unread
 * file states its counts. So no id given meanwhile is one that file gave, nor
 * one it gives once a person puts it back, and nothing another file of the
 * run folder, such as `releases.json`, keeps under an id is read as another's.
 * A group's id begins from 1 again. The ids are drawn too at a start that finds no
 * `repositories.json` beside one kept aside before. A work item written before
 * the setup was recorded is read with none, and one whose setup was running is
 * read with that setup failed: its pane ended with the daemon that started it.
 * Every setup is read naming no pane, since the next daemon gives that pane's
 * id to another. A work item written before a chain was kept is read with
 * none, and one whose chain was running is read with that chain stopped
 * (`chain/store.ts#chainRead`). A work item written before a pull request was
 * kept is read with none, and so is one written before requests were kept, and
 * a file written then, which states no count of requests, goes on from one
 * past the highest request it holds. A work item written before ports were
 * kept is read with none, and the daemon's start gives it a block. A
 * repository or a work item written before accounts were kept is read with no
 * account set, and a repository's `paneChain`, which a build that kept a
 * person's choice of a chain wrote, is read as nothing.
 *
 * A field that this build does not know, of a file the store reads, is in
 * none of the store's objects, and each write puts it back
 * (`unknown-fields.ts#UnknownFields`): beside the counts, and in a
 * repository, a group and a work item, for as long as the store holds that
 * entry; and in a value the store replaces whole, as a chain or a pull
 * request, for as long as it holds the value the file held. `paneChain` is known,
 * so it is gone from the file at the next write.
 *
 * Where that file does not exist, the store starts from `work-items.json`,
 * the list a build before the repositories wrote: one repository for each
 * distinct repository its work items' folders name, in the order of each
 * one's first work item, added when that work item was made, with every
 * work item under its own and nothing set on any. `repositoryOfOld` reads
 * the repository of each folder that file holds, as an addition reads it,
 * so a folder that is a linked worktree's gives the main checkout it
 * belongs to. Where it gives null, git cannot read the folder, and the
 * folder stands as the file holds it. The read takes no turn of the event
 * loop: the constructor returns with the store whole, before the daemon
 * listens. That file is never written, so a build before this one, started
 * later, still reads it. Given no run directory, the store is kept in
 * memory alone.
 */
export class RepositoryStore {
  private readonly held: StoredRepository[] = [];
  private readonly file: StateFile;
  // The fields of the file read at the start that this build does not know, for each write to put back.
  private readonly unknown = new UnknownFields();
  private counts: Counts = { nextWorkItemId: 1, nextRepositoryId: 1, nextGroupId: 1, nextRequestId: 1 };
  // The work items whose chain the file held `running`, which the load read as stopped (`chain/store.ts#chainRead`), in the file's order.
  private readonly cut: number[] = [];
  // Whether a `repositories.json` the daemon could not read stood at the start (`listAwaited`), and where (`awaitedAt`).
  private awaited = false;
  private unreadAt: string | null = null;
  // What is told of each change the store writes (`onWrite`), in the order given.
  private readonly told: (() => void)[] = [];

  constructor(
    runDir: string | undefined,
    private readonly now: () => number = Date.now,
    repositoryOfOld: (folder: string) => string | null = repositoryOfSync,
  ) {
    this.file = new StateFile(runDir, FILE);
    if (runDir === undefined) return;
    const read = this.file.start(storeRead, (refused) => asideSays(WORDS, refused), this.now);
    if (read !== null && read.whole !== null) {
      this.counts = countsOf(read.whole);
      this.unknown.keepBeside(read.whole, FILE_FIELDS);
    }
    this.awaited = this.file.keptStands();
    this.unreadAt = this.file.keptAt();
    // Drawn beside an unread file, so no id given now is one it gave, or one it gives once the person puts it back. A group's id is read with its repository or its work item, whose own id is new, so its count is not drawn.
    const drawn = read === null && this.awaited;
    if (drawn) this.counts = { ...this.counts, nextWorkItemId: drawnNextId(), nextRepositoryId: drawnNextId(), nextRequestId: drawnNextId() };
    if (this.file.setAside() !== null) {
      this.file.renew(() => this.text(), true);
      return;
    }
    if (read === null) {
      this.startFrom(readStateFile(join(runDir, OLD_FILE), (json) => ({ taken: json, unread: false })).taken, repositoryOfOld);
      this.countPast();
      this.file.renew(() => this.text(), drawn);
      return;
    }
    // The store's objects hold only its own fields. Those the file holds beside them are kept apart (`keepUnknown`).
    for (const written of read.repositories) {
      const { id, folder, name, icon, defaultBase, hidden, addedAt, groups, workItems, accountId, personMerges, hotfixPullRequests, hotfixMerges, settlesReleases, setupApproved, setupOwn } = written;
      for (const item of workItems) if (item.chain?.state === "running") this.cut.push(item.id);
      const repository: StoredRepository = {
        id,
        folder,
        name,
        icon,
        defaultBase,
        hidden,
        addedAt,
        groups: groups.map((group) => ({ id: group.id, name: group.name })),
        workItems: workItems.map(({ id, title, branch, ownsBranch, worktree, createdAt, baseCommit, baseBranch, pinned, muted, groupId, archivedAt, setup, chain, pullRequest, accountId, worktreeSize, route, request, routeChange, mergeTold, ringTold, hookRan, ports }) => ({ id, title, branch, ownsBranch: ownsBranch ?? true, worktree, createdAt, baseCommit, baseBranch, pinned, muted, groupId, archivedAt, setup: setupRead(setup), chain: chainRead(chain, this.now()), pullRequest: pullRequest ? pullRequestOf(pullRequest) : null, accountId: accountId ?? null, worktreeSize: worktreeSize ? { kilobytes: worktreeSize.kilobytes, measuredAt: worktreeSize.measuredAt } : null, route: route ? { route: route.route, destination: route.destination, answeredAt: route.answeredAt, ...(route.in === "pane" ? { in: route.in } : {}) } : null, request: request ?? null, routeChange: routeChange ? { grounds: routeChange.grounds, at: routeChange.at, ...(routeChange.refused === undefined ? {} : { refused: routeChange.refused }) } : null, ...(mergeTold === undefined ? {} : { mergeTold }), ...(ringTold === undefined ? {} : { ringTold }), ...(hookRan === undefined ? {} : { hookRan: { commit: hookRan.commit, says: hookRan.says } }), ports: ports ? { first: ports.first, count: ports.count } : null })),
        accountId: accountId ?? null,
        personMerges: personMerges ? [...personMerges] : null,
        ...(hotfixPullRequests === undefined || hotfixPullRequests.length === 0 ? {} : { hotfixPullRequests: hotfixPullRequests.map(({ workItemId, branch, number, url, at }) => ({ workItemId, branch, number, url, at })) }),
        ...(hotfixMerges === undefined || hotfixMerges.length === 0 ? {} : { hotfixMerges: hotfixMerges.map(({ workItemId, branch, number, url, at }) => ({ workItemId, branch, number, url, at })) }),
        ...(settlesReleases === true ? { settlesReleases } : {}),
        ...(setupApproved === undefined ? {} : { setupApproved }),
        ...ownField(personSetupOf(setupOwn)),
      };
      this.held.push(repository);
      this.keepUnknown(repository, written);
    }
    // A file with no counts, and one whose counts stand below an id it holds, gives no id twice either.
    this.countPast();
  }

  /**
   * Keeps what the file holds of a repository that this build does not know:
   * the fields of the repository, of its groups and of its work items, and
   * each inner value that holds one. The load gives each list the entries of
   * the file's in the file's order. A chain and a setup that the load read as
   * ended, where the file held them running, are other values than the file's,
   * so nothing of those is kept.
   */
  private keepUnknown(repository: StoredRepository, written: WrittenRepository): void {
    this.unknown.keepEntry(repository, written, REPOSITORY_FIELDS);
    repository.groups.forEach((group, at) => this.unknown.keepEntry(group, written.groups[at]!, GROUP_FIELDS));
    repository.hotfixPullRequests?.forEach((entry, at) => this.unknown.keepValue(entry, written.hotfixPullRequests?.[at], HOTFIX_FIELDS));
    this.unknown.keepValue(repository.setupOwn, written.setupOwn, SETUP_OWN_FIELDS);
    repository.hotfixMerges?.forEach((entry, at) => this.unknown.keepValue(entry, written.hotfixMerges?.[at], HOTFIX_FIELDS));
    repository.workItems.forEach((item, at) => {
      const { setup, chain, pullRequest, worktreeSize, route, routeChange, hookRan, ports } = written.workItems[at]!;
      this.unknown.keepEntry(item, written.workItems[at]!, WORK_ITEM_FIELDS);
      if (item.setup?.state === setup?.state) this.unknown.keepValue(item.setup, setup, SETUP_FIELDS);
      if (item.chain?.state === chain?.state) this.unknown.keepValue(item.chain, chain, CHAIN_FIELDS);
      this.unknown.keepValue(item.pullRequest, pullRequest, PULL_REQUEST_FIELDS);
      this.unknown.keepValue(item.worktreeSize, worktreeSize, SIZE_FIELDS);
      this.unknown.keepValue(item.route, route, ROUTE_FIELDS);
      this.unknown.keepValue(item.routeChange, routeChange, ROUTE_CHANGE_FIELDS);
      this.unknown.keepValue(item.hookRan, hookRan, HOOK_RAN_FIELDS);
      this.unknown.keepValue(item.ports, ports, PORTS_FIELDS);
    });
  }

  /** The work items whose chain the store's load read `running`, which the daemon's end cut: the load read each as stopped (`chain/store.ts#chainRead`), and the daemon starts each again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`). It does not change after the load. */
  cutAtLoad(): readonly number[] {
    return this.cut;
  }

  /** What became of a `repositories.json` the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** Whether, at the store's start, a `repositories.json` stood in the run directory that the daemon could not read, then or at a start before: a person may bring back what it lists, so what the daemon keeps of a repository or a work item the store does not hold is not dropped yet. It does not change while the daemon runs. */
  listAwaited(): boolean {
    return this.awaited;
  }

  /** Where the list `listAwaited` speaks of stood at the store's start (`state-file.ts#StateFile.keptAt`), or null where none stood or the run directory could not be listed. */
  awaitedAt(): string | null {
    return this.unreadAt;
  }

  /** Raises the next work item's id above each of the ids given (`state-file.ts#idAbove`), so no work item made later takes one of them. It writes nothing, and each start is told again the ids that are named then. */
  passOver(ids: Iterable<number>): void {
    for (const id of ids) if (Number.isSafeInteger(id) && Number.isSafeInteger(id + 1) && id >= this.counts.nextWorkItemId) this.counts.nextWorkItemId = idAbove(id);
  }

  /** Raises each count that is not past every id of its kind the store holds. None is lowered. */
  private countPast(): void {
    this.counts.nextWorkItemId = Math.max(this.counts.nextWorkItemId, past(this.workItems().map(({ item }) => item.id)));
    this.counts.nextRepositoryId = Math.max(this.counts.nextRepositoryId, past(this.held.map((repository) => repository.id)));
    this.counts.nextGroupId = Math.max(this.counts.nextGroupId, past(this.held.flatMap((repository) => repository.groups.map((group) => group.id))));
    this.counts.nextRequestId = Math.max(this.counts.nextRequestId, past(this.workItems().flatMap(({ item }) => (item.request === null ? [] : [item.request]))));
  }

  /** Every repository, the hidden among them, in the order they were added. */
  repositories(): readonly StoredRepository[] {
    return this.held;
  }

  /** Every work item with its repository, the archived among them: repository by repository, and inside one in the order they were made. */
  workItems(): Held[] {
    return this.held.flatMap((repository) => repository.workItems.map((item) => ({ repository, item })));
  }

  workItem(id: number): Held | undefined {
    return this.workItems().find(({ item }) => item.id === id);
  }

  repository(id: number): StoredRepository | undefined {
    return this.held.find((repository) => repository.id === id);
  }

  /**
   * Adds the repository of a top-level folder, with no work item. One the
   * store holds is not added twice, and is shown again where it was hidden.
   * `changed` says whether the store is another than it was.
   */
  addRepository(folder: string): { repository: StoredRepository; changed: boolean } {
    const answer = this.shown(folder);
    if (answer.changed) this.write();
    return answer;
  }

  /** Adds a work item to the repository of its folder, which is added first where the store does not hold it and shown again where it was hidden, with the person's answer on its route where the creation carried one, answered at the store's clock, the request its creation hands it over in where it hands it over in one (`newRequest`), and the ports its creation chose for it, or none. */
  addWorkItem(place: Place, route: RouteChoice | null = null, request: number | null = null, ports: WorkItemPorts | null = null): Held {
    const { repository } = this.shown(place.repo);
    const id = this.counts.nextWorkItemId++;
    const item: StoredWorkItem = { id, title: place.title, branch: place.branch, ownsBranch: place.ownsBranch, worktree: place.worktree, createdAt: this.now(), baseCommit: place.baseCommit, baseBranch: place.baseBranch, ...UNSET, route: route === null ? null : { route: route.route, destination: route.destination, answeredAt: this.now() }, request, ports };
    repository.workItems.push(item);
    this.write();
    return { repository, item };
  }

  /** The id of a new request, which the work items one creation hands over bear (`addWorkItem`). The count is written with the next change of the store, so an id no work item came to bear may be given again after a restart. */
  newRequest(): number {
    return this.counts.nextRequestId++;
  }

  /**
   * Stores the person's answer in a Claude Code pane as the work item's
   * route, with the store's clock and `in` `pane`, and answers whether it
   * stored it: not where no work item has the id, where the work item
   * stores a route, where the choice is no route (`isRouteChoice`), and
   * where its destination is the merge, which only the person's answer in
   * Owlery's window grants, in the form, in the dialog that opens a release
   * or in the view (`setRoute`). The
   * store is written only where the route is stored.
   */
  answerRoute(id: number, choice: RouteChoice, at: "pane"): boolean {
    const item = this.workItem(id)?.item;
    if (item === undefined || item.route !== null || !isRouteChoice(choice) || choice.destination === "merge") return false;
    item.route = { route: choice.route, destination: choice.destination, answeredAt: this.now(), in: at };
    this.write();
    return true;
  }

  /**
   * Stores the person's change in the work item's view as its route, with
   * the store's clock and no `in`, in place of the answer that stood, and
   * beside it the change no commit holds yet, with the grounds and the same
   * time, in place of any that waited, writes the store and answers with the
   * work item. Undefined where no work item has the id. Whether the choice
   * is one the view takes is the caller's (`route-change.ts#changeTaken`).
   */
  setRoute(id: number, choice: RouteChoice, grounds: string): Held | undefined {
    const held = this.workItem(id);
    if (held === undefined) return undefined;
    const at = this.now();
    held.item.route = { route: choice.route, destination: choice.destination, answeredAt: at };
    held.item.routeChange = { grounds, at };
    this.write();
    return held;
  }

  /** Keeps with the work item's change of the route made at `at` why the last try of its commit was refused, so a daemon that starts again holds it from its first lists on, and writes the store where it says another than before; a change made later has had no try, and is left as it is. */
  routeRefused(id: number, at: number, why: string): void {
    const change = this.workItem(id)?.item.routeChange;
    if (change?.at !== at || change.refused === why) return;
    change.refused = why;
    this.write();
  }

  /** Keeps the last hold told of the work item's merge (`StoredWorkItem.mergeTold`), so a daemon that starts again tells nobody of it once more, and writes the store where it is another than before. */
  toldMerge(id: number, hold: string): void {
    const item = this.workItem(id)?.item;
    if (item === undefined || item.mergeTold === hold) return;
    item.mergeTold = hold;
    this.write();
  }

  /** Keeps what the last push for the work item's pull request says of a hook where the push started outside the worktree, or takes off what an earlier push said where `ran` is null, and writes the store where it is another than before. */
  hookRan(id: number, ran: HookRan | null): void {
    const item = this.workItem(id)?.item;
    if (item === undefined || (item.hookRan?.commit === ran?.commit && item.hookRan?.says === ran?.says)) return;
    if (ran === null) delete item.hookRan;
    else item.hookRan = ran;
    this.write();
  }

  /** Keeps the ring of the work item that a person was told of (`StoredWorkItem.ringTold`), or none where it stands on none now, and writes the store where that is another than before. */
  toldRing(id: number, ring: readonly number[] | null): void {
    const item = this.workItem(id)?.item;
    if (item === undefined || JSON.stringify(item.ringTold ?? null) === JSON.stringify(ring)) return;
    if (ring === null) delete item.ringTold;
    else item.ringTold = [...ring];
    this.write();
  }

  /** Clears the work item's change of the route made at `at` once a commit holds it, and writes the store; a change made later, which no commit holds yet, stays, and so does a work item of no change or of no such id. */
  routeWritten(id: number, at: number): void {
    const item = this.workItem(id)?.item;
    if (item?.routeChange?.at !== at) return;
    item.routeChange = null;
    this.write();
  }

  /**
   * Adds a group to a repository, after the groups it has, under an id no
   * group of the store bears or bore, and answers with it. Undefined where
   * no repository has the id.
   */
  addGroup(repositoryId: number, name: string): Group | undefined {
    const repository = this.repository(repositoryId);
    if (!repository) return undefined;
    const group: Group = { id: this.counts.nextGroupId++, name };
    repository.groups.push(group);
    this.write();
    return group;
  }

  /**
   * Sets on a work item the fields given, of those a person sets: its pin,
   * its mute, its title, its branch, its group, which is a group's id or
   * null for a work item in none, its archive, which is the time it was
   * archived, or null for a work item that is restored, and its account, an
   * account's id or null for none; and the setup of its
   * worktree, its chain, its pull request, its worktree's size, whether
   * Owlery made its branch, its request where its chain stops before its
   * batch (`daemon-chain-start.ts#ChainStartSubject.chainSet`, and the leave of the constructor of `daemon-chain-start.ts#ChainStartSubject` at the
   * start), and its ports where the daemon's start chose them
   * (`daemon-creation.ts#CreationSubject.portsAtStart`), or an archive that
   * removed its folder freed them or its restore chose them
   * (`daemon-archive.ts`), which the daemon sets. It answers whether
   * the work item is another than it was, and writes the store only where
   * it is. Undefined where no work item has the id. Whether a group is one
   * of the work item's repository is the caller's to hold.
   */
  setWorkItem(id: number, fields: Partial<Pick<StoredWorkItem, "pinned" | "muted" | "title" | "branch" | "ownsBranch" | "groupId" | "archivedAt" | "setup" | "chain" | "pullRequest" | "accountId" | "worktreeSize" | "request" | "ports">>): boolean | undefined {
    const item = this.workItem(id)?.item;
    if (!item) return undefined;
    const { pinned = item.pinned, muted = item.muted, title = item.title, branch = item.branch, ownsBranch = item.ownsBranch, groupId = item.groupId, archivedAt = item.archivedAt, setup = item.setup, chain = item.chain, pullRequest = item.pullRequest, accountId = item.accountId, worktreeSize = item.worktreeSize, request = item.request, ports = item.ports } = fields;
    if (pinned === item.pinned && muted === item.muted && title === item.title && branch === item.branch && ownsBranch === item.ownsBranch && groupId === item.groupId && archivedAt === item.archivedAt && setup === item.setup && chain === item.chain && pullRequest === item.pullRequest && accountId === item.accountId && worktreeSize === item.worktreeSize && request === item.request && ports === item.ports) return false;
    Object.assign(item, { pinned, muted, title, branch, ownsBranch, groupId, archivedAt, setup, chain, pullRequest, accountId, worktreeSize, request, ports });
    this.write();
    return true;
  }

  /**
   * Sets on a repository the fields given, of those a person sets: its
   * name, its icon, the base of its new work items, whether it is hidden,
   * its account, an account's id or
   * null for none, the patterns of the branches the person merges, or
   * null for none, which reads as the repository's default branch alone,
   * whether Owlery settles its releases, kept only where true, the setup
   * command the person approved, or null for none, and what a change sets of
   * the person's own setup (`person-setup.ts#changedPersonSetup`). It answers whether the repository is another than it was,
   * and writes the store only where it is. Undefined where no repository has
   * the id.
   */
  setRepository(id: number, fields: Partial<Pick<StoredRepository, "name" | "icon" | "defaultBase" | "hidden" | "accountId" | "personMerges">> & { settlesReleases?: boolean | undefined; setupApproved?: string | null | undefined; setupOwn?: PersonSetupChange | undefined }): boolean | undefined {
    const repository = this.repository(id);
    if (!repository) return undefined;
    const { name = repository.name, icon = repository.icon, defaultBase = repository.defaultBase, hidden = repository.hidden, accountId = repository.accountId, personMerges = repository.personMerges, settlesReleases = repository.settlesReleases === true, setupApproved = repository.setupApproved ?? null } = fields;
    const ownNow = personSetupOf(repository.setupOwn);
    const own = changedPersonSetup(ownNow, fields.setupOwn);
    const sameMerges = JSON.stringify(personMerges) === JSON.stringify(repository.personMerges);
    if (name === repository.name && icon === repository.icon && defaultBase === repository.defaultBase && hidden === repository.hidden && accountId === repository.accountId && sameMerges && settlesReleases === (repository.settlesReleases === true) && setupApproved === (repository.setupApproved ?? null) && samePersonSetup(own, ownNow)) return false;
    Object.assign(repository, { name, icon, defaultBase, hidden, accountId, personMerges: personMerges === null ? null : [...personMerges] });
    if (settlesReleases) repository.settlesReleases = true;
    else delete repository.settlesReleases;
    if (setupApproved === null) delete repository.setupApproved;
    else repository.setupApproved = setupApproved;
    // The object the load made stays where the texts do, so what a later build wrote inside it is written back.
    if (!samePersonSetup(own, ownNow)) {
      delete repository.setupOwn;
      Object.assign(repository, ownField(own));
    }
    this.write();
    return true;
  }

  /**
   * Takes a repository and its work items, the archived among them, out of
   * the store, and answers with it. Nothing on disk but the store's file is
   * touched. The ids it and its work items bore are given to nothing after,
   * and the ports its work items held are free for the next choice.
   * Undefined where no repository has the id.
   */
  removeRepository(id: number): StoredRepository | undefined {
    const at = this.held.findIndex((repository) => repository.id === id);
    if (at === -1) return undefined;
    const [removed] = this.held.splice(at, 1);
    this.write();
    return removed;
  }

  /**
   * Takes one work item out of the store, and answers with it. Its
   * repository stays, with its other work items, though it holds none after.
   * Nothing on disk but the store's file is touched, the id it bore is
   * given to nothing after, and the ports it held are free for the next
   * choice. Undefined where no work item has the id.
   */
  removeWorkItem(id: number): StoredWorkItem | undefined {
    for (const repository of this.held) {
      const at = repository.workItems.findIndex((item) => item.id === id);
      if (at === -1) continue;
      const [removed] = repository.workItems.splice(at, 1);
      this.write();
      return removed;
    }
    return undefined;
  }

  /**
   * Keeps a pull request a press opened or tied under the hotfix exception
   * with the repository, after those it holds, and writes the store. It
   * answers whether it kept it: false where the repository holds one of that
   * number already. Undefined where no repository has the id.
   */
  addHotfixPullRequest(id: number, entry: HotfixPullRequest): boolean | undefined {
    const repository = this.repository(id);
    if (!repository) return undefined;
    const held = repository.hotfixPullRequests ?? [];
    if (held.some(({ number }) => number === entry.number)) return false;
    repository.hotfixPullRequests = [...held, { ...entry }];
    this.write();
    return true;
  }

  /**
   * Keeps a pull request a press of "Merge" merged under the hotfix exception
   * with the repository, after those it holds, and writes the store. It
   * answers whether it kept it: false where the repository holds one of that
   * number already. Undefined where no repository has the id.
   */
  addHotfixMerge(id: number, entry: HotfixPullRequest): boolean | undefined {
    const repository = this.repository(id);
    if (!repository) return undefined;
    const held = repository.hotfixMerges ?? [];
    if (held.some(({ number }) => number === entry.number)) return false;
    repository.hotfixMerges = [...held, { ...entry }];
    this.write();
    return true;
  }

  /** The repository of a folder, not hidden: the one held, or a new one. Nothing is written here. */
  private shown(folder: string): { repository: StoredRepository; changed: boolean } {
    const known = this.held.find((repository) => repository.folder === folder);
    if (known) {
      const changed = known.hidden;
      known.hidden = false;
      return { repository: known, changed };
    }
    const id = this.counts.nextRepositoryId++;
    const repository: StoredRepository = { id, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: this.now(), groups: [], workItems: [], accountId: null, personMerges: null };
    this.held.push(repository);
    return { repository, changed: true };
  }

  /** Starts the store from what `work-items.json` holds. A file that is not a list of work items starts it empty. */
  private startFrom(value: unknown, repositoryOfOld: (folder: string) => string | null): void {
    if (!Array.isArray(value) || !value.every(isOldWorkItem)) return;
    // The repository of each folder the file holds, read once for each.
    const read = new Map<string, string>();
    for (const { id, title, repo, branch, worktree, createdAt, baseCommit, baseBranch } of value) {
      // Where git cannot read the folder, it stands as the file holds it.
      if (!read.has(repo)) read.set(repo, repositoryOfOld(repo) ?? repo);
      const folder = read.get(repo) ?? repo;
      let repository = this.held.find((known) => known.folder === folder);
      if (!repository) {
        // The time its first work item was made, so each start before the first change gives the same store.
        repository = { id: this.held.length + 1, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: createdAt, groups: [], workItems: [], accountId: null, personMerges: null };
        this.held.push(repository);
      }
      // A build before the repositories made every work item's branch.
      repository.workItems.push({ id, title, branch, ownsBranch: true, worktree, createdAt, baseCommit: baseCommit ?? null, baseBranch: baseBranch ?? null, ...UNSET, route: null, request: null, ports: null });
    }
  }

  /** Tells `listener` after each change the store writes, its file or none, once the change stands in memory: an added or removed repository or work item, and each field set to another value. It is called inside the write, so it writes nothing into the store there, and what it owes from the change it takes later. */
  onWrite(listener: () => void): void {
    this.told.push(listener);
  }

  /** The whole store as its file holds it, with what the file it read held that this build does not know. */
  private text(): string {
    return this.unknown.text({ ...this.counts, repositories: this.held } satisfies Stored);
  }

  private write(): void {
    for (const tell of this.told) tell();
    // A daemon that starts meanwhile never reads a half-written file, and a write that fails removes its partial file.
    this.file.write(this.text());
  }
}
