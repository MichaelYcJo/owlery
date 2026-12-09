// What an archive, a restore and a delete of a work item refuse, decided from
// what the archive's subject (`daemon-archive.ts#ArchiveSubject`) and the work
// items' subject (`daemon-work-items.ts#WorkItemsSubject`) read: whether a
// `deleteWorkItem`, an `archiveWorkItem` and a `restoreWorkItem` are taken,
// what a loss read for a delete gives it, which running session a request
// was not told of, what a plan read for an archive that removes the folder
// gives it, what a restore's plan gives it, and what the store's answer gives
// a restore of a folder an archive kept. Each function takes what the subject
// read, and each read it takes later as a function it calls at the point and
// in the order the subject read it before the decisions stood here. None of
// them reads git, writes, ends a session or sends a message: the subjects
// keep each of those acts, and their order.
import type { Running } from "../shared/protocol-sessions";
import { type ArchivePlan, type RestorePlan, type WorkItemLoss, losesWork } from "../shared/protocol-work-item";
import { isRunning } from "./daemon-work-items";
import { noWorkItemSays } from "./work-item-setting";

/** What a delete is refused with where its fields are not the protocol's. */
export const DELETE_FIELDS_SAYS = "a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions";

/** Whether a client's `deleteWorkItem` is taken, with the stamp of the loss the person read, whether it is forced and the running sessions the person was told of: refused where the stamp is no string, the force no boolean or the sessions no `Running`. */
export function deleteTaken(message: { stamp?: unknown; force?: unknown; running?: unknown }): { refused: string } | { stamp: string; force: boolean; running: Running } {
  const { stamp, force, running } = message;
  if (typeof stamp !== "string" || typeof force !== "boolean" || !isRunning(running)) return { refused: DELETE_FIELDS_SAYS };
  return { stamp, force, running };
}

/** What a delete is refused with where the loss it reads is not the one the person read. */
export const LOSS_CHANGED_SAYS = "What the delete would remove has changed. Read it again.";

/** What a delete that is not forced is refused with where the loss names work it would lose. */
export const UNFORCED_SAYS = "The work item holds work a delete would lose. Check Force delete to delete it anyway.";

/**
 * What a loss read for a delete gives it, from the stamp of the loss the
 * person read and whether they forced the delete. It refuses with the first
 * of these that holds: a stamp that is another than the person read, which
 * the force does not stand in for; a loss git blocks, with git's reason; and
 * work the delete would lose (`protocol-work-item.ts#losesWork`) where the
 * delete is not forced. Otherwise it gives whether git reads nothing in the
 * repository's folder, where the delete removes nothing on disk.
 */
export function lossChecked(loss: Pick<WorkItemLoss, "stamp" | "blocked" | "unreachable" | "commitCount" | "uncommittedCount" | "untrackedCount">, stamp: string, force: boolean): { refused: string } | { unreachable: boolean } {
  if (loss.stamp !== stamp) return { refused: LOSS_CHANGED_SAYS };
  if (loss.blocked !== null) return { refused: loss.blocked };
  if (losesWork(loss) && !force) return { refused: UNFORCED_SAYS };
  return { unreachable: loss.unreachable };
}

/** What a request that carries the running sessions the person was told of is refused with where one runs that it does not name. */
export const SESSION_STARTED_SAYS = "A session started since you looked. Read it again.";

/** The refusal of a request whose `told` sessions do not name each pane and each headless session `found` running, or null where it names each. */
export function untoldSays(found: Running, told: Running): string | null {
  return found.panes.some((id) => !told.panes.includes(id)) || found.headless.some((id) => !told.headless.includes(id)) ? SESSION_STARTED_SAYS : null;
}

/** What an archive that removes the folder carries: the stamp of the plan the person read, and the ignored folders it keeps. */
export interface Removal {
  stamp: string;
  keep: string[];
}

/** Whether a request's `removeFolder` names a stamp and a list of folders. */
function isRemoval(value: unknown): value is Removal {
  if (typeof value !== "object" || value === null) return false;
  const { stamp, keep } = value as { stamp?: unknown; keep?: unknown };
  return typeof stamp === "string" && Array.isArray(keep) && keep.every((path) => typeof path === "string");
}

/** What an archive is refused with where the work item's chain runs and the request does not say the person was told. */
export const CHAIN_RUNS = "The work item's chain is running, and the archive ends it. Read what the archive ends again.";

/** What an `archiveWorkItem` reads, each where `archiveTaken` asks for it. */
export interface ArchiveReads<H> {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Whether a delete of the work item is under way. */
  deleting: (id: number) => boolean;
  /** Whether an archive of the work item is under way. */
  archiving: (id: number) => boolean;
  /** Whether the work item's chain runs, as the daemon's map of running chains holds it. */
  chainRuns: (id: number) => boolean;
}

/**
 * Whether a client's `archiveWorkItem` is taken at its turn, with the work
 * item, the running sessions the person was told of, and what the archive
 * carries where it removes the folder, or null where it keeps it. It refuses
 * with the first of these that holds: sessions that are no `Running`; a
 * `chain` that is given and is not true; a `removeFolder` that is given and
 * names no stamp and list of folders; an id of no work item the daemon keeps;
 * and a delete of the work item under way, which ends its sessions itself.
 * Then an archive of a work item that is archived, or that another archive
 * is under way for, is done with nothing more, and the archiving is read
 * only where the work item is not archived. Last it refuses where the work
 * item's chain runs and the request does not say the person was told of it.
 */
export function archiveTaken<H extends { item: { id: number; archivedAt: number | null } }>(message: { id: unknown; running?: unknown; chain?: unknown; removeFolder?: unknown }, reads: ArchiveReads<H>): { refused: string } | { done: true } | { held: H; running: Running; removal: Removal | null } {
  const { running, chain, removeFolder } = message;
  if (!isRunning(running)) return { refused: "an archive names the work item's running sessions" };
  if (chain !== undefined && chain !== true) return { refused: "an archive says the person was told of the running chain with true" };
  if (removeFolder !== undefined && !isRemoval(removeFolder)) return { refused: "an archive that removes the folder names the stamp of the plan the person read and the ignored folders it keeps" };
  const held = typeof message.id === "number" ? reads.workItem(message.id) : undefined;
  if (!held) return { refused: noWorkItemSays(message.id) };
  const { id } = held.item;
  // A delete that is under way ends the work item's sessions itself, and an archive beside it would end them a second time under words of its own.
  if (reads.deleting(id)) return { refused: `work item ${String(id)} is being deleted` };
  // A work item that is archived, or that another archive is under way for, is archived by this one no second time.
  if (held.item.archivedAt !== null || reads.archiving(id)) return { done: true };
  if (reads.chainRuns(id) && chain !== true) return { refused: CHAIN_RUNS };
  return { held, running, removal: removeFolder === undefined ? null : removeFolder };
}

/** What an archive that removes the folder is refused with where what it would keep changed since the person read it. */
export const ARCHIVE_CHANGED = "What the archive keeps has changed since you read it. Read it again.";

/**
 * What a plan read for an archive that removes the folder gives it, from
 * what the archive carries: the refusal of the first of these that holds, or
 * null where none does. A folder git cannot remove, with git's reason; a
 * stamp that is another than the person read; and a kept folder the plan
 * does not leave out, the first such in the order the archive names them.
 */
export function archivePlanChecked(plan: Pick<ArchivePlan, "removable" | "stamp" | "leftOut">, removal: Removal): string | null {
  if (plan.removable !== null) return plan.removable;
  if (plan.stamp !== removal.stamp) return ARCHIVE_CHANGED;
  const listed = new Set(plan.leftOut.map(({ path }) => path));
  const stray = removal.keep.find((path) => !listed.has(path));
  return stray === undefined ? null : `${stray} is no ignored folder the archive leaves out.`;
}

/** Whether a client's `restoreWorkItem` of a work item whose folder an archive removed is taken, with the stamp of the plan the person read and the size of the setup's pane, each undefined where it names none: refused where one it names is not a string, or not a number. */
export function restoreTaken(message: { stamp?: unknown; cols?: unknown; rows?: unknown }): { refused: string } | { stamp: string | undefined; cols: number | undefined; rows: number | undefined } {
  const { stamp, cols, rows } = message;
  if ((stamp !== undefined && typeof stamp !== "string") || (cols !== undefined && typeof cols !== "number") || (rows !== undefined && typeof rows !== "number")) return { refused: "a restore names the stamp of the plan the person read, and the size of the setup's pane, each where it names one" };
  return { stamp, cols, rows };
}

/** What a restore is refused with where the plan the person read is not the one the daemon reads now. */
export const RESTORE_CHANGED = "What the restore puts back has changed since you read it. Read it again.";

/**
 * What a restore's plan gives it, from the stamp of the plan the person
 * read: the refusal of the first of these that holds, or null where none
 * does. A blocked plan, with its reason; a stamp that is another than the
 * plan's; and, where the request names no stamp, as a window of an earlier
 * build sends it, a branch that moved or is gone, since that window shows the
 * person neither commit.
 */
export function restorePlanChecked(plan: Pick<RestorePlan, "blocked" | "moved" | "stamp">, stamp: string | undefined): string | null {
  if (plan.blocked !== null) return plan.blocked;
  if (stamp === undefined ? plan.moved !== null : stamp !== plan.stamp) return RESTORE_CHANGED;
  return null;
}

/** What the store's answer to the restore of a work item whose folder an archive kept gives the client (`repositories.ts#RepositoryStore.setWorkItem`): whether the work item changed, so it is read again and the lists are sent, or the refusal where the store keeps no work item of the id. */
export function keptRestored(id: number, changed: boolean | undefined): { refused: string } | { changed: boolean } {
  return changed === undefined ? { refused: noWorkItemSays(id) } : { changed };
}
