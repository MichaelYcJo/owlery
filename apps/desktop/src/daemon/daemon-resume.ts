// The resume, one subject of the daemon: the pane records that outlive it
// (`pane-records.ts`), each Claude Code pane of a work item listed again
// from its record at the daemon's start as a pane whose process has ended,
// the offer of a resume on every ended pane of a kind that resumes, and the
// resume itself, which starts the agent on the pane's conversation in the
// same pane once no other process runs it (issue #61, `frame/design.md`
// *Scope* items 1, 3 and 10). The root (`daemon.ts#Daemon`) builds it once and
// passes it by name what it reads that other subjects share and the acts of
// other subjects it calls (`ResumeUses`); the panes subject tells it each
// change of a pane its record follows.
import { existsSync } from "node:fs";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { accountFor } from "../shared/protocol-accounts";
import type { PaneKindInfo, PaneResume } from "../shared/protocol-sessions";
import type { AccountStore } from "./accounts";
import type { RoleAdapter } from "./adapters/adapter";
import type { AccountsSubject } from "./daemon-accounts";
import type { PanesSubject, Session } from "./daemon-panes";
import type { PaneRecords } from "./pane-records";
import type { RepositoryStore } from "./repositories";
import { branchExists } from "./worktree-git";

/** The line a resumed pane prints first where its agent was working at the record's last event: the turn under way then was cut, and the agent does not take it up again by itself. */
export const CUT_TURN_LINE = "\r\n[the turn under way when the pane's process ended was cut]\r\n";

/** Where a pane that started on a kept conversation came from, as the daemon's log line at its first hook event names it: a resume of a pane a record brought back, a resume of a pane whose process ended under this daemon, or a bring-in from the list of a repository's conversations (`daemon-conversations.ts`). */
export type ResumedFrom = "resumed from its pane record" | "resumed from its ended pane" | "brought in from the list";

/** The options of the daemon the resume reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ResumeOptions {
  paneKinds: readonly PaneKindInfo[];
  roleAdapter: Pick<RoleAdapter, "runningConversations" | "keepsConversation">;
  now?: () => number;
}

/** The state of the daemon the resume reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ResumeUses {
  /** The pane records, which the resume alone writes. */
  records: PaneRecords;
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The panes, by their ids. */
  sessions: ReadonlyMap<number, Session>;
  /** The acts of the accounts the resume calls. */
  accountsSubject: Pick<AccountsSubject<Session>, "accountNamed" | "furnish" | "conversationsOf" | "foldersOf">;
  /** The acts of the panes the resume calls. */
  panes: Pick<PanesSubject, "listEnded" | "relaunch">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists. */
  broadcastInbox: () => void;
}

/** What was last read of an ended pane's place that takes a command or a read of the agent's folder: whether its work item's branch is gone, and whether the account's folder no longer keeps its conversation. */
interface Place {
  branchGone: boolean;
  conversationGone: boolean;
}

export class ResumeSubject {
  /** What was last read of each ended pane's place, by the pane's id. A pane with none read yet offers its resume, and the resume reads its place again before it starts anything. */
  private readonly places = new Map<number, Place>();
  /** The panes a resume waits for, by their ids. */
  private readonly resuming = new Set<number>();

  constructor(
    private readonly options: ResumeOptions,
    private readonly uses: ResumeUses,
  ) {}

  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  private resumes(kind: string): boolean {
    return this.options.paneKinds.some((offered) => offered.kind === kind && offered.resumes === true);
  }

  /**
   * Lists each pane record of a work item the daemon lists as a pane of that
   * work item whose process has ended, with its tab's name and colour, its
   * account and its conversation, and reads each one's place. A record of a
   * work item the daemon does not list, and one of a kind that resumes
   * nothing, stays in the file and is listed nowhere. The root calls it once,
   * at the daemon's start.
   */
  restore(): void {
    for (const record of this.uses.records.records()) {
      const held = this.uses.store.workItem(record.workItemId);
      if (held === undefined || !this.resumes(record.kind)) continue;
      const session = this.uses.panes.listEnded(record, held.item.worktree);
      void this.readPlace(session);
    }
  }

  /**
   * Writes a pane's record as the pane stands now, adding it where the pane
   * has none: for a pane of a work item, of a kind that resumes and whose
   * agent named its conversation, and no sign-in pane. The time `endedAt` is
   * given at its process's end, and the place of the ended pane is read
   * then; a pane whose process runs is recorded as not ended. The panes
   * subject calls it at each hook event, each change of a tab, an account or
   * a state, and each end of a process the daemon did not close.
   */
  note(session: Session, endedAt?: number): void {
    const { info } = session;
    if (info.workItemId === null || (info.signsIn ?? null) !== null || session.conversation === undefined || !this.resumes(info.kind)) return;
    const fields = { workItemId: info.workItemId, kind: info.kind, conversation: session.conversation, accountId: info.accountId ?? null, name: info.name ?? null, colour: info.colour ?? null, working: info.state === "working" };
    const ended = info.alive ? null : (endedAt ?? undefined);
    if (session.record === undefined || this.uses.records.record(session.record) === undefined) session.record = this.uses.records.add({ ...fields, endedAt: ended ?? null }).id;
    else this.uses.records.set(session.record, ended === undefined ? fields : { ...fields, endedAt: ended });
    if (endedAt !== undefined && !info.alive) void this.readPlace(session);
  }

  /** Takes a pane's record out, at the pane's close. */
  forget(session: Session): void {
    this.places.delete(session.info.id);
    if (session.record !== undefined) this.uses.records.remove(session.record);
    session.record = undefined;
  }

  /** Takes out the records of the work items given: at a delete of each or a removal of its repository, and at a creation that gives the id again, where the records are an earlier work item's. */
  dropWorkItems(ids: ReadonlySet<number>): void {
    this.uses.records.removeWorkItems(ids);
  }

  /** Writes the daemon's log line at the first hook event of a pane it resumed or brought a conversation into: the pane's id, where it came from, and the milliseconds from the start of the agent's process to the event. It holds no path, title or id of a conversation. */
  firstEvent(session: Session): void {
    const resumed = session.resumed;
    if (resumed === undefined) return;
    session.resumed = undefined;
    console.error(`pane ${String(session.info.id)}, ${resumed.from}, sent its first hook event ${String(Math.max(0, this.now() - resumed.at))} ms after its start`);
  }

  /** What an ended pane offers (`SessionInfo.resume`), or null where it offers nothing: its process runs, its kind resumes nothing, or its conversation is not known. */
  offerOf(session: Session): PaneResume | null {
    const { info } = session;
    if (info.alive || info.workItemId === null || session.conversation === undefined || !this.resumes(info.kind)) return null;
    const held = this.uses.store.workItem(info.workItemId);
    if (held === undefined) return null;
    if (held.item.archivedAt !== null) return { can: false, why: "archived" };
    if (!existsSync(held.item.worktree)) return { can: false, why: "folder-gone" };
    const place = this.places.get(info.id);
    if (place?.branchGone === true) return { can: false, why: "branch-gone" };
    if (place?.conversationGone === true) return { can: false, why: "conversation-gone" };
    const record = session.record === undefined ? undefined : this.uses.records.record(session.record);
    return { can: true, cut: record?.working === true };
  }

  /** The account a pane resumes under: its own where the daemon still keeps it, and otherwise the one its work item gives now. */
  private accountOf(session: Session): number | null {
    const held = session.info.workItemId === null ? undefined : this.uses.store.workItem(session.info.workItemId);
    if (held === undefined) return null;
    const own = session.info.accountId ?? null;
    return own !== null && this.uses.accounts.holds(own) ? own : accountFor(null, held.item, held.repository, this.uses.accounts.defaultId());
  }

  /** Whether the config folder of the account keeps the conversation. An adapter without `keepsConversation` is read as keeping every conversation, as `adapters/adapter.ts#RoleAdapter.keepsConversation` states. Where the folder is not known yet the answer is `unknown`: a resume reads that as kept, and a bring-in as not. */
  keeps(accountId: number | null, conversation: string, unknown = true): boolean {
    const keeps = this.options.roleAdapter.keepsConversation;
    if (keeps === undefined) return true;
    const { configDir } = this.uses.accountsSubject.foldersOf(accountId);
    return configDir === null ? unknown : keeps(configDir, conversation);
  }

  /** Whether the branch a work item names stands in its repository, true for a work item that names none. */
  async branchStands(repository: string, branch: string | null): Promise<boolean> {
    return branch === null || (await branchExists(repository, branch));
  }

  /** Reads an ended pane's place again, and sends every client the lists where what it offers changed. */
  private async readPlace(session: Session): Promise<Place | undefined> {
    const held = session.info.workItemId === null ? undefined : this.uses.store.workItem(session.info.workItemId);
    if (held === undefined || session.conversation === undefined) return undefined;
    const conversationGone = !this.keeps(this.accountOf(session), session.conversation);
    const branchGone = !(await this.branchStands(held.repository.folder, held.item.branch));
    if (this.uses.isClosed() || this.uses.sessions.get(session.info.id) !== session) return undefined;
    const before = this.places.get(session.info.id);
    const place = { branchGone, conversationGone };
    this.places.set(session.info.id, place);
    if (before?.branchGone !== branchGone || before.conversationGone !== conversationGone) this.uses.broadcastInbox();
    return place;
  }

  /**
   * Resumes an ended pane at a client's `resume`, and answers it. It refuses,
   * with a sentence and nothing started, a pane the daemon does not list,
   * one whose process runs, one of a kind that resumes nothing, one whose
   * conversation is not known, and one a resume or a change of account waits
   * for already; then, in the order of `frame/design.md` *Scope* item 3, a
   * work item that is not listed, archived or being deleted, or whose folder
   * is gone, a branch that is gone, a conversation the account's folder no
   * longer keeps, one a live pane of this daemon runs, one the agent's live
   * listing names under a config folder of a kept account that keeps the
   * same conversations, a listing that cannot be read, and an account removed
   * while the listing ran. Otherwise it
   * starts the agent on the conversation in the same pane, in the work item's
   * worktree, under the pane's account where the daemon keeps it and
   * otherwise the work item's, at the size a client last gave the pane, the
   * cut turn's line first where the agent was working at the pane's end.
   */
  async resume(socket: WebSocket, message: Extract<ClientMessage, { type: "resume" }>): Promise<void> {
    const { id } = message as { id: unknown };
    let held = false;
    try {
      const session = typeof id === "number" ? this.uses.sessions.get(id) : undefined;
      if (session === undefined) throw new Error(`No pane ${String(id)} is open.`);
      const { info } = session;
      // Checked before anything is awaited, so two resumes sent at once start one process.
      if (this.resuming.has(info.id)) throw new Error("A resume of the pane waits already.");
      if (session.replacing) throw new Error("The pane's account is being changed, and its agent starts again once it has.");
      if (info.alive) throw new Error("The pane's process runs, so it has nothing to resume.");
      if (info.workItemId === null || !this.resumes(info.kind)) throw new Error("A pane of this kind does not start again on its conversation. Open a new pane.");
      const conversation = session.conversation;
      if (conversation === undefined) throw new Error("The pane's agent named no conversation, so there is none to resume.");
      this.resuming.add(info.id);
      held = true;
      const workItemId = info.workItemId;
      const why = this.uses.whyNoRun(workItemId);
      if (why !== null) {
        // A folder found gone, or an archive, is in what the pane offers at once, so the lists name it in place of the resume.
        this.uses.broadcastInbox();
        throw new Error(why);
      }
      const work = this.uses.store.workItem(workItemId);
      if (work === undefined) throw new Error(`no work item ${String(workItemId)}`);
      if (!(await this.branchStands(work.repository.folder, work.item.branch))) {
        this.gone(session, { branchGone: true });
        throw new Error(`The branch ${String(work.item.branch)} of work item ${String(workItemId)} is gone, so the pane's conversation is not resumed in its worktree.`);
      }
      const account = this.accountOf(session);
      // An account's folder is given the person's names first, its link to the conversations among them.
      this.uses.accountsSubject.furnish(account);
      if (!this.keeps(account, conversation)) {
        this.gone(session, { conversationGone: true });
        throw new Error(`"${this.uses.accountsSubject.accountNamed(account ?? 0)}" no longer keeps the pane's conversation, so it cannot be resumed.`);
      }
      const live = [...this.uses.sessions.values()].find((other) => other !== session && other.info.alive && other.conversation === conversation);
      if (live !== undefined) throw new Error(`Pane ${String(live.info.id)} runs the conversation already, so it is not resumed in a second.`);
      await this.checkNoneRuns(account, conversation, "the pane's conversation", "resumed in a second");
      // What ended the pane while the listing ran: its close, a delete, an archive, or the daemon's close; and a pane that started on the conversation.
      if (this.uses.isClosed() || this.uses.sessions.get(info.id) !== session || info.alive) throw new Error("The pane was closed before it resumed.");
      const late = this.uses.whyNoRun(workItemId);
      if (late !== null) throw new Error(late);
      const started = [...this.uses.sessions.values()].find((other) => other !== session && other.info.alive && other.conversation === conversation);
      if (started !== undefined) throw new Error(`Pane ${String(started.info.id)} runs the conversation already, so it is not resumed in a second.`);
      // An account removed while the listing ran names no folder, and the pane would start under the default login's, as a change of account refuses after its wait.
      if (account !== null && !this.uses.accounts.holds(account)) throw new Error(`No account ${String(account)} is kept, so the pane's conversation is not resumed.`);
      const record = session.record === undefined ? undefined : this.uses.records.record(session.record);
      const from: ResumedFrom = session.restored ? "resumed from its pane record" : "resumed from its ended pane";
      session.cwd = work.item.worktree;
      this.uses.panes.relaunch(session, account, record?.working === true ? CUT_TURN_LINE : null);
      session.restored = false;
      session.resumed = { from, at: this.now() };
      this.places.delete(info.id);
      this.note(session);
      // The answer first, so the client that asked knows the resume was carried out when the inbox lists the pane alive.
      this.uses.send(socket, { type: "done", requestId: message.requestId });
      this.uses.broadcastInbox();
    } catch (error) {
      this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    } finally {
      if (held && typeof id === "number") this.resuming.delete(id);
    }
  }

  /** Keeps what a refused resume read gone at the pane's place, and sends every client the lists where what the pane offers changed. */
  private gone(session: Session, found: Partial<Place>): void {
    const before = this.places.get(session.info.id) ?? { branchGone: false, conversationGone: false };
    const place = { ...before, ...found };
    this.places.set(session.info.id, place);
    if (before.branchGone !== place.branchGone || before.conversationGone !== place.conversationGone) this.uses.broadcastInbox();
  }

  /**
   * Refuses, with a sentence, where the agent's live listing names the
   * conversation as running under the config folder of a kept account whose
   * folder keeps the same conversations as the account's, System default's
   * among them, or where such a listing cannot be read: the adapter has
   * none, a folder is not known yet, or the listing failed. The sentence
   * names the conversation as `named` and what is not done as `act`.
   */
  async checkNoneRuns(account: number | null, conversation: string, named: string, act: string): Promise<void> {
    const cannot = `Owlery cannot tell whether another process runs ${named}, so it does not start a second on it`;
    const running = this.options.roleAdapter.runningConversations;
    if (running === undefined) throw new Error(`${cannot}: the agent offers no list of its running sessions.`);
    const kept = this.uses.accountsSubject.conversationsOf(account ?? 0);
    const folders = new Set<string>();
    for (const listed of this.uses.accounts.listed()) {
      if (listed.id !== account && (kept === null || this.uses.accountsSubject.conversationsOf(listed.id) !== kept)) continue;
      const { configDir } = this.uses.accountsSubject.foldersOf(listed.id);
      if (configDir === null) throw new Error(`${cannot}: the folder of "${listed.name}" is not known yet.`);
      folders.add(configDir);
    }
    for (const folder of folders) {
      let listed;
      try {
        listed = await running(folder);
      } catch (error) {
        throw new Error(`${cannot}: ${error instanceof Error ? error.message : String(error)}`);
      }
      const found = listed.find((entry) => entry.conversation === conversation);
      if (found !== undefined) throw new Error(`Another process${found.pid === null ? "" : ` (${String(found.pid)})`} runs ${named} under ${folder}, so it is not ${act}. End that session first.`);
    }
  }
}
