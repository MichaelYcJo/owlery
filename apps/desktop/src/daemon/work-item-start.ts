// Whether something starts in a work item now, decided from what the daemon
// holds of it: why nothing starts there, a pane, a headless session and a
// stage of a chain alike, and whether a pane's `start` is taken, or its first
// refusal. The work items' subject (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`)
// calls `whyNothingStarts` and hands it the stored work item, the archives, the
// deletes and the removals of a repository under way and the read of a folder;
// the panes' subject
// (`daemon-panes.ts#PanesSubject.start`) calls `startAsked` where it checked
// before the decision stood here, hands it the kinds that continue, the read
// of the account and `whyNoRun` as functions it calls at the point the subject
// read them, and keeps the session's start and its messages. A start's refusal
// is thrown as an error whose message is the sentence the client is sent, and
// nothing here reads git, a file or the store.
import type { PaneKind } from "../shared/protocol-sessions";

/** What `whyNothingStarts` reads of a stored work item (`repositories.ts#StoredWorkItem`). */
export interface StartingWorkItem {
  id: number;
  archivedAt: number | null;
  worktree: string;
}

/** What `whyNothingStarts` reads besides the stored work item, each where it asks for it. */
export interface NothingStartsReads {
  /** The work items an archive is under way for. */
  archiving: ReadonlySet<number>;
  /** The work items a delete is under way for. */
  deleting: ReadonlySet<number>;
  /** The work items of a repository whose removal keeps them on disk and is under way. */
  removing: ReadonlySet<number>;
  /** Whether a folder stands, read last and only where nothing before it stops the start. */
  folderStands: (folder: string) => boolean;
}

/**
 * Why nothing starts in a work item now, or null where something can, in
 * this order: the store holds no work item of the id; it is archived, or an
 * archive is under way for it, which ends the sessions and may remove the
 * folder after; a delete is under way for it, whose git is about to remove
 * the folder; its repository is being removed with its work items kept on
 * disk, which ends their sessions; its folder is gone, which a person can
 * remove by hand and in which no process can start. The folder is read only
 * where the arms before it leave the work item runnable.
 */
export function whyNothingStarts(workItemId: number, workItem: StartingWorkItem | undefined, reads: NothingStartsReads): string | null {
  if (!workItem) return `no work item ${String(workItemId)}`;
  if (workItem.archivedAt !== null || reads.archiving.has(workItem.id)) return `work item ${workItem.id} is archived, restore it first`;
  if (reads.deleting.has(workItem.id)) return `work item ${workItem.id} is being deleted`;
  if (reads.removing.has(workItem.id)) return `the repository of work item ${workItem.id} is being removed`;
  if (!reads.folderStands(workItem.worktree)) return `the folder of work item ${workItem.id} is gone: ${workItem.worktree}`;
  return null;
}

/** The fields of a client's `start` the decision reads, each as the client sent it. */
export interface StartMessage {
  kind: PaneKind;
  workItemId?: unknown;
  continueLatest?: unknown;
  accountId?: unknown;
}

/** What a start reads besides the message, each where `startAsked` asks for it. */
export interface StartReads {
  /** Whether a pane of the kind continues a conversation, of the kinds the daemon offers. */
  continues: (kind: PaneKind) => boolean;
  /** The account a start names, null or undefined where it names none, or a refusal (`daemon-accounts.ts#AccountsSubject.accountSetting`). */
  accountSetting: (value: unknown) => number | null | undefined;
  /** Why nothing starts in the work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: (workItemId: number) => string | null;
}

/** A start the daemon takes: the work item it opens in, whether it continues the latest conversation, and the pane's own account, null for none. */
export interface StartTaken {
  workItemId: number;
  continueLatest: boolean;
  own: number | null;
}

/**
 * What a pane's `start` asks, or its first refusal, in this order: a start
 * that names no work item, since a pane runs in a work item's worktree and
 * the daemon has no folder of its own to open one in; a start that asks to
 * continue the latest conversation with a kind that continues none; the
 * account, which `reads.accountSetting` reads and may refuse; and why nothing
 * starts in the work item, which `reads.whyNoRun` reads last. A refusal
 * leaves every read after it unread, and only `true` asks to continue.
 */
export function startAsked(message: StartMessage, reads: StartReads): StartTaken {
  const { workItemId } = message;
  if (typeof workItemId !== "number") throw new Error("a pane opens in a work item");
  const continueLatest = message.continueLatest === true;
  if (continueLatest && !reads.continues(message.kind)) throw new Error(`a pane of kind ${message.kind} continues no conversation`);
  const own = reads.accountSetting(message.accountId) ?? null;
  const why = reads.whyNoRun(workItemId);
  if (why !== null) throw new Error(why);
  return { workItemId, continueLatest, own };
}
