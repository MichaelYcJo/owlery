// The removals, apart from the page that draws them: the sessions a dialog
// names before an act that ends them, what a repository's removal and a work
// item's archive take and end, what the delete dialog says of a loss and
// what a removal that deletes sends, and the words of the dialog before the
// daemon ends. Like every module of this folder, it draws nothing.
import type { DaemonEnd } from "../../shared/ipc";
import type { Repository } from "../../shared/protocol-repository";
import { pairKey, type PairKey } from "../../shared/protocol-roles";
import type { HeadlessInfo, PaneKindInfo, Running, SessionInfo } from "../../shared/protocol-sessions";
import { losesWork, type WorkItem, type WorkItemLoss } from "../../shared/protocol-work-item";
import { STAGES } from "./stages";
import { counted, tabLabel } from "./words";
import { chainOf } from "../../shared/work-item-reads";
import { paneTabs } from "./work-item";

/** The sessions a dialog names before an act that ends them: the lines of those that run, which end, and the lines of those that wait for the machine, which leave the queue. */
export interface SessionsNamed {
  running: string[];
  queued: string[];
}

/** One section of a session dialog: its head and its lines. */
export interface SessionSection {
  caption: string;
  lines: string[];
}

/** The sections a session dialog draws, the running sessions first, and none for a kind that holds no line. Each head stands here and nowhere else. */
export function sessionSections(named: SessionsNamed): SessionSection[] {
  return [
    { caption: "Running sessions that end", lines: named.running },
    { caption: "Sessions waiting for the machine that leave the queue", lines: named.queued },
  ].filter(({ lines }) => lines.length > 0);
}

/** Whether two lists hold the same values in the same places, each pair compared by `Object.is`: a dialog's part drawn from one of them is drawn from the other too, so it needs no drawing anew. A list that holds the other and more is not the same. */
export function sameValues(last: readonly unknown[], next: readonly unknown[]): boolean {
  return last.length === next.length && last.every((value, at) => Object.is(value, next[at]));
}

/** What a repository's removal takes off Owlery's lists and ends, as its dialog names it: the work items, each by its title, and the sessions that run or wait for the machine, each by a line of words and, in `running`, by its id. */
export interface Removal {
  workItems: { id: number; title: string; archived: boolean }[];
  sessions: SessionsNamed;
  running: Running;
}

/**
 * What removing a repository takes with it: every work item the repository
 * holds, the archived after the others, and every session of one of them
 * that runs or waits for the machine. A pane runs while its process is
 * alive, and is named by its tab's label and its work item. A headless
 * session runs while it is working and waits while it is queued, and is
 * named by its stage (`sessionName`) and its work item among the sessions
 * of its kind. `running` is what the removal sends the daemon, the ids of
 * both kinds, so the daemon ends the sessions the person was told of and no
 * other.
 */
export function removalOf(repository: Repository, workItems: readonly WorkItem[], archived: readonly WorkItem[], sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): Removal {
  const held = [...workItems, ...archived].filter((workItem) => workItem.repoId === repository.id);
  const running = held.map((workItem) => ({ workItem, ...runningIn(workItem, sessions, headless, paneKinds) }));
  const panes = running.flatMap(({ workItem, panes }) => panes.map(({ id, label }) => ({ id, says: `${label} in ${workItem.title}` })));
  const working = running.flatMap(({ workItem, working }) => working.map(({ id, name }) => ({ id, says: `${name} in ${workItem.title}` })));
  const queued = running.flatMap(({ workItem, queued }) => queued.map(({ id, name }) => ({ id, says: `${name} in ${workItem.title}` })));
  return {
    workItems: held.map((workItem) => ({ id: workItem.id, title: workItem.title, archived: workItem.archivedAt !== null })),
    sessions: { running: [...panes, ...working].map(({ says }) => says), queued: queued.map(({ says }) => says) },
    running: { panes: panes.map(({ id }) => id), headless: [...working, ...queued].map(({ id }) => id) },
  };
}

/** How a session of a pair is named where no stage of its chain names it: the role and the stage of the pair, so the crafter's build and its fix pass read apart. */
const ROLE_STAGE_SAYS: Record<PairKey, string> = {
  "framer at frame": "Framer, frame",
  "crafter at build": "Crafter, build",
  "proofer at round": "Proofer, round",
  "crafter at fix-pass": "Crafter, fix pass",
  "inspector at inspection": "Inspector, verdict",
  "orchestrator at judgment": "Orchestrator, judgment",
};

/**
 * The words that name a headless session of `workItem` where the window
 * lists it outside the daemon's chain's own list: the stage of the work
 * item's chain the session runs, as in "Proofer, round 2"; where the chain
 * holds no stage of it, as between the `machine` that queues a stage and
 * the `inbox` that carries it, its role and stage, as in "Proofer, round";
 * and for a session with no role, which only a daemon before release 0.0.5
 * started, its number, as in "Session 3". It is never the prompt, which is
 * the stage's whole prompt.
 */
export function sessionName(info: HeadlessInfo, workItem: WorkItem | undefined): string {
  const stage = workItem ? chainOf(workItem)?.stages.find((each) => each.headlessId === info.id) : undefined;
  if (stage) return STAGES[stage.kind].short(stage.round);
  return info.role ? ROLE_STAGE_SAYS[pairKey(info.role)] : `Session ${info.id}`;
}

/** The sessions of one work item that run or wait: its panes whose process is alive, each with its tab's label, its headless sessions that are working, and apart from them those that wait for the machine, each with its name (`sessionName`). */
function runningIn(workItem: WorkItem, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): { panes: { id: number; label: string }[]; working: { id: number; name: string }[]; queued: { id: number; name: string }[] } {
  const tabs = paneTabs(workItem, sessions);
  const inState = (state: HeadlessInfo["state"]): { id: number; name: string }[] => headless.filter((session) => session.workItemId === workItem.id && session.state === state).map((session) => ({ id: session.id, name: sessionName(session, workItem) }));
  return {
    panes: tabs.filter((tab) => tab.alive).map((tab) => ({ id: tab.id, label: tabLabel(tab, tabs, paneKinds, workItem.setup?.paneId ?? null) })),
    working: inState("working"),
    queued: inState("queued"),
  };
}

/**
 * What archiving a work item ends: each of its running sessions, and apart
 * from them each of its sessions that wait for the machine, as the dialog
 * before the archive names them, a pane by its tab's label and a headless
 * session by its stage (`sessionName`). `running` is what the archive sends
 * the daemon, the ids of both kinds, so the daemon ends the sessions the
 * person was told of and no other. Where it names none, the archive asks
 * nothing first.
 */
export function archivalOf(workItem: WorkItem, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): { sessions: SessionsNamed; running: Running } {
  const { panes, working, queued } = runningIn(workItem, sessions, headless, paneKinds);
  return {
    sessions: { running: [...panes.map(({ label }) => label), ...working.map(({ name }) => name)], queued: queued.map(({ name }) => name) },
    running: { panes: panes.map(({ id }) => id), headless: [...working, ...queued].map(({ id }) => id) },
  };
}

/** The words of the dialog that asks before the daemon ends, for a restart or for a complete quit: its head, what ends and what stays, and the button that ends it. */
export function daemonEnding(chosen: DaemonEnd): { head: string; says: string; button: string } {
  if (chosen === "restart") {
    return {
      head: "Restart the daemon",
      says: "A restart ends every running session and starts Owlery's background process again, from this build. The panes' tabs and what the chain's sessions answered go with the old process. Work items, their folders and their branches stay as they are.",
      button: "Restart",
    };
  }
  return {
    head: "Quit Owlery completely",
    says: "This ends every running session, stops Owlery's background process and quits Owlery. The panes' tabs and what the chain's sessions answered go with the process. Work items, their folders and their branches stay as they are.",
    button: "Quit",
  };
}

/**
 * Every session the window holds that runs or waits for the machine, as the
 * dialog that asks before the daemon ends names it: each live pane, then
 * each headless session that works, and apart from them each headless
 * session that waits. A session of a work item the window lists, archived
 * or not, reads as a repository's removal names it (`removalOf`). A live
 * pane of no listed work item reads as its kind's label alone, after the
 * others, and a headless session of none by its name alone (`sessionName`),
 * after those of its kind. The daemon's end carries no list: it ends what
 * runs at that moment.
 */
export function runningSessions(workItems: readonly WorkItem[], archived: readonly WorkItem[], sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): SessionsNamed {
  const listed = [...workItems, ...archived];
  const running = listed.map((workItem) => ({ workItem, ...runningIn(workItem, sessions, headless, paneKinds) }));
  const known = new Set(listed.map((workItem) => workItem.id));
  const unlisted = (state: HeadlessInfo["state"]): string[] => headless.filter((session) => session.state === state && !known.has(session.workItemId)).map((session) => sessionName(session, undefined));
  return {
    running: [
      ...running.flatMap(({ workItem, panes }) => panes.map(({ label }) => `${label} in ${workItem.title}`)),
      ...sessions.filter((session) => session.alive && (session.workItemId === null || !known.has(session.workItemId))).map((session) => tabLabel(session, [session], paneKinds)),
      ...running.flatMap(({ workItem, working }) => working.map(({ name }) => `${name} in ${workItem.title}`)),
      ...unlisted("working"),
    ],
    queued: [...running.flatMap(({ workItem, queued }) => queued.map(({ name }) => `${name} in ${workItem.title}`)), ...unlisted("queued")],
  };
}

/** One entry of a loss list: a commit by its short hash and its subject, or a path, the branch's name among them. */
export type LossRow = { hash: string; subject: string } | { path: string };

/** One kind of thing a loss names, as a dialog draws it: its heading with its count, a row for each entry the loss lists, and how many more there are where the daemon cut the list, or nothing. */
export interface LossSection {
  caption: string;
  rows: LossRow[];
  more: string;
}

/**
 * What a dialog names of a loss, a section for each kind the loss holds
 * something of, in this order: the branch, the folder and the archive's
 * folder a delete removes, which its heading names, the archive's folder
 * being the one an archive that removed the work item's folder kept its
 * work in; the commits nothing else holds, each by its hash and its
 * subject; the tracked files with a change that is not committed; the
 * untracked files; and the ignored files and folders, which a removal of
 * the folder takes with it. The heading of each of the four last kinds
 * counts what the loss counts, the entries the daemon left out among them,
 * and counts one in the singular.
 */
export function lossSections(loss: WorkItemLoss): LossSection[] {
  const section = (caption: string, rows: LossRow[], count: number): LossSection[] => (rows.length === 0 ? [] : [{ caption, rows, more: count > rows.length ? `and ${count - rows.length} more` : "" }]);
  const paths = (listed: readonly string[]): LossRow[] => listed.map((path) => ({ path }));
  // Where git reads nothing in the repository's folder, a delete removes nothing on disk, and the archive's folder it names stays (`deleteSays`).
  const archive = loss.unreachable ? null : (loss.archive ?? null);
  const named = [...(loss.branch === null ? [] : [{ path: loss.branch, name: "the branch" }]), ...(loss.worktree === null ? [] : [{ path: loss.worktree, name: "the folder" }]), ...(archive === null ? [] : [{ path: archive, name: "the archive's folder" }])];
  const removed = paths(named.map(({ path }) => path));
  const names = named.map(({ name }) => name);
  const joined = names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
  const removedHead = `${joined.charAt(0).toUpperCase()}${joined.slice(1)} removed from disk`;
  return [
    ...section(removedHead, removed, removed.length),
    ...section(
      counted(loss.commitCount, "commit no other branch, no remote and no tag holds", "commits no other branch, no remote and no tag holds"),
      loss.commits.map(({ hash, subject }) => ({ hash, subject })),
      loss.commitCount,
    ),
    ...section(counted(loss.uncommittedCount, "file with changes that are not committed", "files with changes that are not committed"), paths(loss.uncommitted), loss.uncommittedCount),
    ...section(counted(loss.untrackedCount, "untracked file", "untracked files"), paths(loss.untracked), loss.untrackedCount),
    ...section(counted(loss.ignoredCount, "ignored file or folder, which goes with the folder", "ignored files and folders, which go with the folder"), paths(loss.ignored), loss.ignoredCount),
  ];
}

/**
 * What the delete dialog says before its lists, of the loss the daemon
 * answered with, or of none while the answer is awaited: why the delete
 * cannot run, that work would be lost, that the folder stays where git reads
 * nothing in the repository's folder, and in the folder's place the
 * archive's folder, named, where an archive removed the work item's folder,
 * or what the delete removes, the local
 * branch only where the loss names one, and the archive's folder in the
 * place of the worktree where an archive removed the work item's folder.
 * Where the delete can run, and the work item's branch is one Owlery did not
 * make (`keptBranch`), it then says that the branch stays.
 */
export function deleteSays(loss: WorkItemLoss | null, workItem?: Pick<WorkItem, "branch" | "ownsBranch">): string {
  if (loss === null) return "Reading what a delete would remove.";
  if (loss.blocked !== null) return loss.blocked;
  if (loss.unreachable) return `Git reads nothing in the repository's folder. A delete takes the work item off Owlery's lists, and ${(loss.archive ?? null) === null ? "its folder stays on disk" : `the files its archive kept stay on disk, in ${loss.archive ?? ""}`}.`;
  const kept = workItem === undefined ? null : keptBranch(workItem);
  const stays = kept === null ? "" : ` The branch ${kept} stays, since Owlery did not make it.`;
  if (losesWork(loss)) return `A delete would lose the work named below. It runs only with Force delete checked.${stays}`;
  const folder = (loss.archive ?? null) !== null && loss.worktree === null ? "the folder its archive kept its files in" : "the work item's worktree";
  return `A delete removes ${folder}${loss.branch === null ? "" : " and its local branch"}, and takes the work item off Owlery's lists.${stays}`;
}

/** The work item's branch where a delete leaves it, since Owlery did not make it, or null where the work item has none or Owlery made it. A daemon of an earlier build sends no `ownsBranch`, and made every work item's branch. */
function keptBranch(workItem: Pick<WorkItem, "branch" | "ownsBranch">): string | null {
  return workItem.ownsBranch === false ? workItem.branch : null;
}

/**
 * The delete dialog's two controls, for the loss the daemon answered with,
 * or for none while the answer is awaited, and for whether "Force delete"
 * is checked. The checkbox is shown where the delete would lose work. The
 * "Delete" button is off until the loss has arrived, while the delete is
 * blocked, and while work would be lost and the checkbox is not checked.
 */
export function deleteChoice(loss: WorkItemLoss | null, force: boolean): { forceShown: boolean; enabled: boolean } {
  if (loss === null) return { forceShown: false, enabled: false };
  const loses = losesWork(loss);
  return { forceShown: loses, enabled: loss.blocked === null && (!loses || force) };
}

/**
 * The controls of a repository's removal dialog and what it says, for how
 * many work items the repository holds, for its two choices, "Also delete
 * the work items' worktrees, and the local branches Owlery made" and "Also move the
 * repository's folder to the Trash", for the loss of each work item as far
 * as the daemon has answered, and for whether "Force delete" is checked.
 *
 * The first choice is shown where the repository holds a work item. The
 * Trash's choice can be taken where it holds none or the first is taken: a
 * linked worktree of a repository that moved to the Trash no longer works.
 * Where the work items are deleted, "Force delete" is shown where one of
 * them would lose work, and "Remove" is off until every loss has arrived,
 * while one is blocked, and while one would lose work and the checkbox is
 * not checked. Where they are not deleted, it names the folder of the run
 * folder that each loss that arrived names as its `archive`, which stays on
 * disk: the dialog reads the loss of each work item whose folder an archive
 * removed for it.
 */
export function removalChoice(workItems: number, deletes: boolean, trash: boolean, losses: readonly (WorkItemLoss | undefined)[], force: boolean): { deleteShown: boolean; trashEnabled: boolean; forceShown: boolean; enabled: boolean; says: string } {
  const trashEnabled = workItems === 0 || deletes;
  const trashes = trash && trashEnabled;
  const loses = deletes && losses.some((loss) => loss !== undefined && losesWork(loss));
  const lists = workItems === 0 ? "Owlery will no longer list the repository." : "Owlery will no longer list the repository or its work items.";
  const archives = losses.flatMap((loss) => loss?.archive ?? []);
  const archivesStay = archives.length === 0 ? "" : ` The files an archive kept when it removed a work item's folder stay too, in ${archives.join(", ")}.`;
  const says = deletes
    ? trashes
      ? `${lists} Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below, and the repository's folder then moves to the Trash, whole. Nothing on a remote is removed.`
      : `${lists} Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below. The repository's folder stays, and nothing on a remote is removed.`
    : trashes
      ? `${lists} Its folder moves to the Trash, whole, and nothing in it is erased.`
      : `Owlery will no longer list the repository or its work items. Nothing on disk is removed: the repository's folder, each worktree's folder and each branch stay where they are.${archivesStay}`;
  return {
    deleteShown: workItems > 0,
    trashEnabled,
    forceShown: loses,
    enabled: !deletes || (losses.every((loss) => loss !== undefined && loss.blocked === null) && (!loses || force)),
    says,
  };
}

/** What a removal that deletes its work items sends beside what it names: the stamp of each work item's loss as the dialog showed it, by the work item's id, and whether the person checked "Force delete". */
export function deletionOf(workItemIds: readonly number[], losses: ReadonlyMap<number, WorkItemLoss>, force: boolean): { stamps: Record<number, string>; force: boolean } {
  const stamps: Record<number, string> = {};
  for (const id of workItemIds) {
    const loss = losses.get(id);
    if (loss !== undefined) stamps[id] = loss.stamp;
  }
  return { stamps, force };
}
