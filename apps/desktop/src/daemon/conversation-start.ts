// Whether an agent starts again on a conversation it keeps, decided from what
// the daemon holds and read: at a resume of an ended pane
// (`daemon-resume.ts#ResumeSubject.resume`), at a bring-in of a conversation
// the agent's CLI keeps into a new pane
// (`daemon-conversations.ts#ConversationsSubject.bringIn`), and at a change of
// a running pane's account (`daemon-panes.ts#PanesSubject.changeAccount`).
// Each subject calls these where it checked before the decisions stood here,
// hands each read it takes only past a check as a function the decision calls
// at that point, and keeps every read of the store, git, the adapter and the
// live panes, every await, every start, write and message, and `resuming`,
// `bringing` and `replacing`, in their order. A refusal is thrown as an error
// whose message is the sentence the client is sent, or given as that
// sentence where the subject acts before it throws, and nothing here reads
// git, a file or the store.
import type { PaneKind, PaneKindInfo, PaneResume } from "../shared/protocol-sessions";
import type { RunningConversation } from "./adapters/adapter";

/** What the decisions read of a pane (`daemon-panes.ts#Session`). */
export interface ConversationPane {
  info: { id: number; kind: PaneKind; alive: boolean; workItemId: number | null; accountId?: number | null; signsIn?: number | null };
  /** The latest conversation the pane's own hook events named, where they named one. */
  conversation: string | undefined;
  /** Whether a change of the pane's account ends its process now. */
  replacing: boolean;
}

/** The act that starts an agent on a kept conversation, which a refusal's sentence names: a resume of an ended pane, or a bring-in into a new pane. */
export type ConversationAct = "resume" | "bring-in";

/** How a refusal of each act names the conversation, and what it does not do a second time. */
const NAMED: Record<ConversationAct, { conversation: string; second: string }> = {
  resume: { conversation: "the pane's conversation", second: "resumed in a second" },
  "bring-in": { conversation: "the conversation", second: "brought in a second" },
};

/** The form of a conversation's id, which alone is put on a command line. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether a pane of the kind starts again on its conversation, of the kinds the daemon offers: a kind that declares `resumes`. */
export function startsAgain(kinds: readonly PaneKindInfo[], kind: string): boolean {
  return kinds.some((offered) => offered.kind === kind && offered.resumes === true);
}

/** The work item and the conversation of a pane's record that outlives the daemon (`pane-records.ts`), or null where the pane has none: a pane in no work item, a sign-in pane, one whose agent named no conversation, and one of a kind that starts on none again. */
export function recordKept(pane: ConversationPane, kinds: readonly PaneKindInfo[]): { workItemId: number; conversation: string } | null {
  const { info, conversation } = pane;
  if (info.workItemId === null || (info.signsIn ?? null) !== null || conversation === undefined || !startsAgain(kinds, info.kind)) return null;
  return { workItemId: info.workItemId, conversation };
}

/** What was last read of an ended pane's place that takes a command or a read of the agent's folder: whether its work item's branch is gone, and whether the account's folder no longer keeps its conversation. */
export interface Place {
  branchGone: boolean;
  conversationGone: boolean;
}

/** What an ended pane's offer reads besides the pane, each where `resumeOffer` asks for it. */
export interface OfferReads {
  /** The work item the store holds of the id, read only for a pane that can start again. */
  workItem: (workItemId: number) => { archivedAt: number | null; worktree: string } | undefined;
  /** Whether an archive is under way for the work item, read only for one the store holds as not archived. */
  archiving: (workItemId: number) => boolean;
  /** Whether a delete of the work item or a removal of its repository is under way, read only for a work item neither archived nor being archived. */
  leaving: (workItemId: number) => boolean;
  /** Whether a folder stands, read only for a work item no archive, delete or removal of its repository holds. */
  folderStands: (folder: string) => boolean;
  /** What was last read of the pane's place, or undefined where nothing was read yet. */
  place: Place | undefined;
  /** Whether the pane's record says that work was under way at the pane's end (`pane-records.ts#PaneRecord`), read last. */
  working: () => boolean;
}

/**
 * What an ended pane offers (`SessionInfo.resume`), or null where it offers
 * nothing: its process runs, it is in no work item, its agent named no
 * conversation, its kind starts on none again, the store holds no work item
 * of it, or a delete of the work item or a removal of its repository is under
 * way, unless the work item is archived or being archived. Otherwise, in this
 * order, no resume where the work item is archived or an archive is under way
 * for it, its folder is gone, or the place last read found its branch gone or
 * its conversation no longer kept; and a resume, cut where the pane's record
 * says that work was under way at its end.
 */
export function resumeOffer(pane: ConversationPane, kinds: readonly PaneKindInfo[], reads: OfferReads): PaneResume | null {
  const { info } = pane;
  if (info.alive || info.workItemId === null || pane.conversation === undefined || !startsAgain(kinds, info.kind)) return null;
  const held = reads.workItem(info.workItemId);
  if (held === undefined) return null;
  // An archive ends the work item's panes before the store holds it, and a resume is refused from its start on (`work-item-start.ts#whyNothingStarts`).
  if (held.archivedAt !== null || reads.archiving(info.workItemId)) return { can: false, why: "archived" };
  // Read before the folder, which git removes while the delete is under way.
  if (reads.leaving(info.workItemId)) return null;
  if (!reads.folderStands(held.worktree)) return { can: false, why: "folder-gone" };
  if (reads.place?.branchGone === true) return { can: false, why: "branch-gone" };
  if (reads.place?.conversationGone === true) return { can: false, why: "conversation-gone" };
  return { can: true, cut: reads.working() };
}

/** A resume the daemon goes on with: the pane, its work item and the conversation it starts on. */
export interface ResumeTaken<P extends ConversationPane> {
  pane: P;
  workItemId: number;
  conversation: string;
}

/**
 * What a client's `resume` asks before anything is read of its place, or its
 * first refusal, in this order: a pane the daemon does not list, one a resume
 * waits for already, one whose account is being changed, one whose process
 * runs, one in no work item or of a kind that starts on no conversation
 * again, and one whose agent named no conversation.
 */
export function resumeAsked<P extends ConversationPane>(id: unknown, pane: P | undefined, resuming: ReadonlySet<number>, kinds: readonly PaneKindInfo[]): ResumeTaken<P> {
  if (pane === undefined) throw new Error(`No pane ${String(id)} is open.`);
  const { info } = pane;
  if (resuming.has(info.id)) throw new Error("A resume of the pane waits already.");
  if (pane.replacing) throw new Error("The pane's account is being changed, and its agent starts again once it has.");
  if (info.alive) throw new Error("The pane's process runs, so it has nothing to resume.");
  if (info.workItemId === null || !startsAgain(kinds, info.kind)) throw new Error("A pane of this kind does not start again on its conversation. Open a new pane.");
  if (pane.conversation === undefined) throw new Error("The pane's agent named no conversation, so there is none to resume.");
  return { pane, workItemId: info.workItemId, conversation: pane.conversation };
}

/** The fields of a client's `bringIn` the decision reads, each as the client sent it. */
export interface BringInMessage {
  workItemId?: unknown;
  conversation?: unknown;
  cols?: unknown;
  rows?: unknown;
}

/** A bring-in the daemon goes on with: the work item, the conversation, the size of the new pane and the kind it opens as. */
export interface BringInTaken {
  workItemId: number;
  conversation: string;
  cols: number;
  rows: number;
  kind: PaneKind;
}

/**
 * What a client's `bringIn` asks before anything is read of its place, or
 * its first refusal, in this order: a message that names no work item or no
 * size, a text that is no conversation's id, a daemon with no kind of pane
 * that starts on a conversation again, and a conversation a bring-in waits
 * for already. The pane opens as the first such kind.
 */
export function bringInAsked(message: BringInMessage, kinds: readonly PaneKindInfo[], bringing: ReadonlySet<string>): BringInTaken {
  const { workItemId, conversation, cols, rows } = message;
  if (typeof workItemId !== "number" || typeof cols !== "number" || typeof rows !== "number") throw new Error("A bring-in names the work item and the size of its pane.");
  if (typeof conversation !== "string" || !CONVERSATION_ID.test(conversation)) throw new Error("A conversation is named by its id.");
  const kind = kinds.find((offered) => offered.resumes === true);
  if (kind === undefined) throw new Error("No kind of pane of this daemon starts on a conversation.");
  if (bringing.has(conversation)) throw new Error("A bring-in of the conversation waits already.");
  return { workItemId, conversation, cols, rows, kind: kind.kind };
}

/** The refusal of a resume or a bring-in whose work item names a branch that is gone. */
export function goneBranchSays(act: ConversationAct, branch: string | null, workItemId: number): string {
  const not = act === "resume" ? "the pane's conversation is not resumed in its worktree" : "no conversation is brought into its worktree";
  return `The branch ${String(branch)} of work item ${String(workItemId)} is gone, so ${not}.`;
}

/** The refusal of a resume whose account's folder, by the account's name, no longer keeps the pane's conversation. */
export function notKeptSays(accountName: string): string {
  return `"${accountName}" no longer keeps the pane's conversation, so it cannot be resumed.`;
}

/**
 * The account a bring-in starts its pane under: the first, in the order
 * given, whose folder keeps the conversation, `keeps` read for each until one
 * does. The subject gives the work item's account first and then each kept
 * account. It refuses where no folder keeps the conversation.
 */
export function bringInAccount(given: number, listed: readonly number[], keeps: (accountId: number) => boolean): number {
  const account = [given, ...listed].find(keeps);
  if (account === undefined) throw new Error("No kept account's folder keeps the conversation, so it is not brought in.");
  return account;
}

/** The live pane that runs the conversation, other than `except`, where one does. */
export function livePane<P extends ConversationPane>(panes: Iterable<P>, conversation: string, except?: P): P | undefined {
  for (const pane of panes) if (pane !== except && pane.info.alive && pane.conversation === conversation) return pane;
  return undefined;
}

/** Refuses a resume or a bring-in where a live pane of the daemon runs the conversation, naming the pane. */
export function checkNoLivePane(act: ConversationAct, live: ConversationPane | undefined): void {
  if (live !== undefined) throw new Error(`Pane ${String(live.info.id)} runs the conversation already, so it is not ${NAMED[act].second}.`);
}

/** The refusal of a resume or a bring-in where Owlery cannot tell whether another process runs the conversation, with why. */
function cannotTellSays(act: ConversationAct, why: string): string {
  return `Owlery cannot tell whether another process runs ${NAMED[act].conversation}, so it does not start a second on it: ${why}`;
}

/** What the folders of the live listing read besides the account, each where `listingFolders` asks for it. */
export interface ListingReads {
  /** The accounts the daemon keeps, System default's first, in the daemon's order. */
  accounts: () => readonly { id: number; name: string }[];
  /** The name of the conversations an account's folder keeps, or null where the adapter gives none (`daemon-accounts.ts#AccountsSubject.conversationsOf`). */
  conversationsOf: (accountId: number) => string | null;
  /** The config folder of an account, or null where it is not known yet (`daemon-accounts.ts#AccountsSubject.foldersOf`). */
  configDirOf: (accountId: number) => string | null;
}

/**
 * The config folders the agent's live listing is asked under, each once and
 * in the daemon's order of the accounts, with the listing itself: the
 * folder of the account the act starts under, System default's for none,
 * and of each kept account whose folder keeps the same conversations as
 * that one. It refuses where the adapter offers no listing, and where a
 * folder it is to ask under is not known yet.
 */
export function listingFolders<L>(act: ConversationAct, account: number | null, running: L | undefined, reads: ListingReads): { running: L; folders: string[] } {
  if (running === undefined) throw new Error(cannotTellSays(act, "the agent offers no list of its running sessions."));
  const kept = reads.conversationsOf(account ?? 0);
  const folders = new Set<string>();
  for (const listed of reads.accounts()) {
    if (listed.id !== account && (kept === null || reads.conversationsOf(listed.id) !== kept)) continue;
    const configDir = reads.configDirOf(listed.id);
    if (configDir === null) throw new Error(cannotTellSays(act, `the folder of "${listed.name}" is not known yet.`));
    folders.add(configDir);
  }
  return { running, folders: [...folders] };
}

/** The refusal of a resume or a bring-in whose live listing under a folder failed, with the listing's error. */
export function listingFailedSays(act: ConversationAct, error: unknown): string {
  return cannotTellSays(act, error instanceof Error ? error.message : String(error));
}

/** Refuses a resume or a bring-in where the live listing under `folder` names the conversation, naming the process where the listing gives its id. */
export function checkListing(act: ConversationAct, folder: string, listed: readonly RunningConversation[], conversation: string): void {
  const found = listed.find((entry) => entry.conversation === conversation);
  if (found !== undefined) throw new Error(`Another process${found.pid === null ? "" : ` (${String(found.pid)})`} runs ${NAMED[act].conversation} under ${folder}, so it is not ${NAMED[act].second}. End that session first.`);
}

/** What changed while the live listing ran, each read where `checkAfterListing` asks for it. */
export interface AfterListing<P extends ConversationPane> {
  /** Whether the start ended: the daemon's close, and for a resume its pane's close, its removal or its process started again. */
  ended: () => boolean;
  /** Why nothing starts in the work item now, or null where something can. */
  whyNoRun: () => string | null;
  /** The live pane that runs the conversation now, where one does. */
  started: () => P | undefined;
  /** Whether the daemon keeps the account. */
  holds: (accountId: number) => boolean;
}

/**
 * Refuses a resume or a bring-in by what changed while the live listing ran,
 * in this order: the start ended, nothing starts in the work item, a pane
 * started on the conversation, and the account it starts under was removed,
 * whose folder no longer names the one the agent would read. A refusal
 * leaves every read after it unread.
 */
export function checkAfterListing<P extends ConversationPane>(act: ConversationAct, account: number | null, reads: AfterListing<P>): void {
  if (reads.ended()) throw new Error(act === "resume" ? "The pane was closed before it resumed." : "The daemon closed before the conversation was brought in.");
  const why = reads.whyNoRun();
  if (why !== null) throw new Error(why);
  checkNoLivePane(act, reads.started());
  if (account !== null && !reads.holds(account)) throw new Error(act === "resume" ? `Owlery keeps no such account, so the pane's conversation is not resumed.` : `Owlery keeps no such account, so the conversation is not brought in.`);
}

/** The fields of a client's `changeAccount` the decision reads, each as the client sent it. */
export interface ChangeMessage {
  id?: unknown;
  accountId?: unknown;
  headless?: unknown;
}

/** What a change of account reads besides the message, each where `changeAsked` asks for it. */
export interface ChangeReads<P extends ConversationPane> {
  /** The pane the daemon lists under the id. */
  pane: (id: number) => P | undefined;
  /** The kinds of pane the daemon offers. */
  kinds: readonly PaneKindInfo[];
  /** Whether the store holds the work item. */
  holdsWorkItem: (workItemId: number) => boolean;
  /** The account a request names, or a refusal (`daemon-accounts.ts#AccountsSubject.accountSetting`). */
  accountSetting: (value: unknown) => number | null | undefined;
  /** The name of an account (`daemon-accounts.ts#AccountsSubject.accountNamed`). */
  accountNamed: (id: number) => string;
}

/** A change of account the daemon goes on with: the pane, the account it runs under and the one it moves to. */
export interface ChangeTaken<P extends ConversationPane> {
  pane: P;
  from: number;
  to: number;
}

/**
 * What a client's `changeAccount` asks before the pane's process is ended,
 * or its first refusal, in this order: a message that names no pane or no
 * account, a headless session, a pane the daemon does not list, a sign-in
 * pane, a pane whose kind starts on no conversation again, as a shell's, a
 * pane that runs under no account or in no work item the store holds, one
 * whose process ended, one whose account a change moves already, an account
 * `reads.accountSetting` refuses, and the account the pane runs under.
 */
export function changeAsked<P extends ConversationPane>(message: ChangeMessage, reads: ChangeReads<P>): ChangeTaken<P> {
  const { id, accountId, headless } = message;
  if (typeof id !== "number" || typeof accountId !== "number") throw new Error("A change of account names the pane and the account.");
  if (headless === true) throw new Error("A headless session keeps the account it started under.");
  const pane = reads.pane(id);
  if (pane === undefined) throw new Error(`No pane ${String(id)} is open.`);
  const { info } = pane;
  if ((info.signsIn ?? null) !== null) throw new Error("A sign-in pane runs under the account it signs in.");
  if (reads.kinds.find((offered) => offered.kind === info.kind)?.resumes !== true) throw new Error("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
  const from = info.accountId ?? null;
  const held = info.workItemId !== null && reads.holdsWorkItem(info.workItemId);
  if (from === null || !held) throw new Error("The pane runs under no account.");
  if (!info.alive) throw new Error("The pane's process has ended, so it has nothing to move to another account.");
  // One change at a time: a second change while the first waits would start a second process on the conversation.
  if (pane.replacing) throw new Error("The pane's account is being changed already.");
  const to = reads.accountSetting(accountId) as number;
  if (to === from) throw new Error(`The pane runs under "${reads.accountNamed(to)}" already.`);
  return { pane, from, to };
}

/** Refuses a change of account where the two accounts' folders do not keep the same conversations, in which the new one would not find the pane's; the new account's is read only where the old one's names its conversations. */
export function checkSameConversations(from: number, to: number, conversationsOf: (accountId: number) => string | null, accountNamed: (id: number) => string): void {
  const kept = conversationsOf(from);
  if (kept === null || kept !== conversationsOf(to)) throw new Error(`"${accountNamed(from)}" and "${accountNamed(to)}" do not keep the same conversations, so the pane's conversation would not be found under "${accountNamed(to)}".`);
}

/** What a change of account found once it waited for the pane's old process, each read where `changeAfterExit` asks for it. */
export interface AfterExit {
  /** Whether the old process exited within the wait. */
  inTime: boolean;
  /** Whether the pane ended while the process ended: its close, an archive or a removal of its work item, or the daemon's close. */
  ended: () => boolean;
  /** Whether the daemon keeps the account the change moves to. */
  holds: (accountId: number) => boolean;
}

/**
 * Null where the change starts the agent under `to`, or its refusal once the
 * old process was waited for, in this order: the process did not exit in
 * time, the pane ended while it ended, and the account `to` was removed
 * while it ended. Only the last gives the line the ended pane prints,
 * `says`, which the subject prints before it refuses.
 */
export function changeAfterExit(to: number, found: AfterExit): { refusal: string; says: string | null } | null {
  if (!found.inTime) return { refusal: "The pane's process did not end in time, so its account was not changed. The pane ends once its process exits.", says: null };
  if (found.ended()) return { refusal: "The pane was closed before its account changed.", says: null };
  if (!found.holds(to)) return { refusal: `Owlery keeps no such account.`, says: `\r\n[the pane could not start: Owlery keeps no such account]\r\n` };
  return null;
}
