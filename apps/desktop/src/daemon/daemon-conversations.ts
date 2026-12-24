// The conversations of a repository, one subject of the daemon: the list of
// the conversations the agent's CLI keeps for a repository's folders, read
// through the adapter under the config folder of each account the daemon
// keeps, and the bring-in of one of them into a work item, in a new pane on
// the conversation's id once no other process runs it (issue #61,
// `frame/design.md` *Scope* items 4 and 5). The root (`daemon.ts#Daemon`)
// builds it once and passes it by name what it reads that other subjects
// share and the acts of other subjects it calls (`ConversationsUses`). Each
// check of a bring-in, and the account it takes, are decided in
// `conversation-start.ts`, which the bring-in calls where it checks.
import { existsSync, realpathSync } from "node:fs";
import { sep } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { ListedConversation } from "../shared/protocol-conversations";
import type { PaneKindInfo } from "../shared/protocol-sessions";
import type { AccountStore } from "./accounts";
import type { KeptConversation, RoleAdapter } from "./adapters/adapter";
import { bringInAccount, bringInAsked, checkAfterListing, checkNoLivePane, goneBranchSays, livePane } from "./conversation-start";
import type { AccountsSubject } from "./daemon-accounts";
import type { PanesSubject, Session } from "./daemon-panes";
import type { ResumeSubject } from "./daemon-resume";
import type { Ledger } from "./ledger";
import type { RepositoryStore } from "./repositories";
import { branchExists } from "./worktree-git";

/** The options of the daemon the conversations read, each as `daemon.ts#DaemonOptions` states it. */
export interface ConversationsOptions {
  paneKinds: readonly PaneKindInfo[];
  roleAdapter: Pick<RoleAdapter, "listConversations">;
}

/** The state of the daemon the conversations read that other subjects share, and the acts of other subjects they call, each by name. */
export interface ConversationsUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The cost ledger, whose entries name the role sessions' conversations. */
  ledger: Pick<Ledger, "ofRepository">;
  /** The panes, by their ids. */
  sessions: ReadonlyMap<number, Session>;
  /** The acts of the accounts the conversations call. */
  accountsSubject: Pick<AccountsSubject<Session>, "accountFor" | "foldersOf" | "conversationsOf" | "furnish">;
  /** The acts of the panes the conversations call. */
  panes: Pick<PanesSubject, "startSession">;
  /** The acts of the resume the bring-in shares: whether an account's folder keeps a conversation, whether a work item's branch stands, and the check that no other process runs a conversation. */
  resume: Pick<ResumeSubject, "keeps" | "branchStands" | "checkNoneRuns">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists. */
  broadcastInbox: () => void;
}

/** Whether `folder` is `root` or stands under it. */
function within(folder: string, root: string): boolean {
  return folder === root || folder.startsWith(root.endsWith(sep) ? root : `${root}${sep}`);
}

/** A folder as given and as its real path, where it stands, since an agent names the real path of the folder it runs in. */
function spellings(folder: string): string[] {
  try {
    const real = realpathSync(folder);
    return real === folder ? [folder] : [folder, real];
  } catch {
    return [folder];
  }
}

export class ConversationsSubject {
  /** The conversations a bring-in waits for, by their ids. */
  private readonly bringing = new Set<string>();

  constructor(
    private readonly options: ConversationsOptions,
    private readonly uses: ConversationsUses,
  ) {}

  /**
   * The config folders the conversations are read under, each once with the
   * accounts it stands for: the kept accounts, System default's among them,
   * in the daemon's order, those whose folders keep the same conversations
   * read under the first of them. An account whose folder is not known yet
   * stands for none.
   */
  private folders(): { folder: string; accountIds: number[] }[] {
    const read = new Map<string, { folder: string; accountIds: number[] }>();
    for (const { id } of this.uses.accounts.listed()) {
      const { configDir } = this.uses.accountsSubject.foldersOf(id);
      if (configDir === null) continue;
      const key = this.uses.accountsSubject.conversationsOf(id) ?? `folder ${configDir}`;
      const known = read.get(key);
      if (known === undefined) read.set(key, { folder: configDir, accountIds: [id] });
      else known.accountIds.push(id);
    }
    return [...read.values()];
  }

  /**
   * Answers a client's `conversations` with the conversations of the
   * repository it names: each that a kept account's folder keeps whose
   * newest folder is the repository's main checkout, a folder under it, or a
   * worktree of one of its work items, archived ones among them, or a folder
   * under one; less each the ledger names as a role session's. A
   * conversation two folders keep is listed once, as the folder that wrote it
   * last keeps it, with the accounts of both. Each says whether its folder
   * and its branch are gone and which live pane runs it, and the answer
   * counts the transcripts the adapter could not read. The newest come first.
   */
  async conversations(socket: WebSocket, message: Extract<ClientMessage, { type: "conversations" }>): Promise<void> {
    try {
      const { repoId } = message as { repoId: unknown };
      const repository = typeof repoId === "number" ? this.uses.store.repository(repoId) : undefined;
      if (repository === undefined) throw new Error(`No repository ${String(repoId)} is kept.`);
      const list = this.options.roleAdapter.listConversations;
      const roots = [repository.folder, ...this.uses.store.workItems().flatMap(({ repository: of, item }) => (of.id === repository.id ? [item.worktree] : []))].flatMap(spellings);
      const roles = new Set(this.uses.ledger.ofRepository(repository.folder).flatMap((entry) => (typeof entry.session === "string" ? [entry.session] : [])));
      const found = new Map<string, { kept: Extract<KeptConversation, { read: true }>; accountIds: number[] }>();
      let unread = 0;
      // An adapter that lists no conversations of its CLI lists none here.
      for (const { folder, accountIds } of this.folders()) {
        for (const kept of list === undefined ? [] : await list(folder)) {
          if (!kept.read) {
            unread += 1;
            continue;
          }
          if (roles.has(kept.conversation) || !roots.some((root) => within(kept.folder, root))) continue;
          const known = found.get(kept.conversation);
          if (known === undefined) found.set(kept.conversation, { kept, accountIds: [...accountIds] });
          else found.set(kept.conversation, { kept: kept.lastAt > known.kept.lastAt ? kept : known.kept, accountIds: [...known.accountIds, ...accountIds] });
        }
      }
      // One read of git for each branch the conversations name.
      const branches = new Map<string, Promise<boolean>>();
      const stands = (branch: string): Promise<boolean> => {
        const asked = branches.get(branch) ?? branchExists(repository.folder, branch);
        branches.set(branch, asked);
        return asked;
      };
      const conversations: ListedConversation[] = [];
      for (const { kept, accountIds } of found.values()) {
        const { conversation, title, folder, branch, lastAt } = kept;
        conversations.push({ conversation, title, folder, branch, folderGone: !existsSync(folder), branchGone: branch !== null && !(await stands(branch)), lastAt, accountIds, paneId: livePane(this.uses.sessions.values(), conversation)?.info.id ?? null });
      }
      conversations.sort((a, b) => b.lastAt - a.lastAt);
      this.uses.send(socket, { type: "conversations", requestId: message.requestId, conversations, unread });
    } catch (error) {
      this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * Brings a conversation into a work item at a client's `bringIn`, and
   * answers it. It refuses, with a sentence and nothing started, a text that
   * is no conversation's id, a daemon with no kind of pane that resumes, and
   * a conversation a bring-in waits for already; then a work item that is not
   * listed, archived or being deleted, or whose repository is being removed
   * or folder is gone, a branch of the work item that is gone, a conversation no kept account's folder
   * keeps, one a live pane of this daemon runs, one the agent's live listing
   * names under a config folder of a kept account that keeps the same
   * conversations, a listing that cannot be read, and an account removed
   * while the listing ran. The conversation's own folder and branch refuse
   * nothing. Otherwise it starts a new pane of the
   * kind that resumes in the work item's worktree on the conversation, under
   * the work item's account where its folder keeps the conversation and
   * otherwise under the first kept account whose folder does, at the size
   * the client gave.
   */
  async bringIn(socket: WebSocket, message: Extract<ClientMessage, { type: "bringIn" }>): Promise<void> {
    const { conversation: named } = message as { conversation: unknown };
    let held = false;
    try {
      // Checked before anything is awaited, so two bring-ins sent at once start one process.
      const { workItemId, conversation, cols, rows, kind } = bringInAsked(message, this.options.paneKinds, this.bringing);
      this.bringing.add(conversation);
      held = true;
      const why = this.uses.whyNoRun(workItemId);
      if (why !== null) throw new Error(why);
      const work = this.uses.store.workItem(workItemId);
      if (work === undefined) throw new Error(`no work item ${String(workItemId)}`);
      if (!(await this.uses.resume.branchStands(work.repository.folder, work.item.branch))) throw new Error(goneBranchSays("bring-in", work.item.branch, workItemId));
      const given = this.uses.accountsSubject.accountFor(null, work.item, work.repository);
      const account = bringInAccount(
        given,
        this.uses.accounts.listed().map(({ id }) => id),
        (id) => {
          // An account's folder is given the person's names first, its link to the conversations among them.
          this.uses.accountsSubject.furnish(id);
          return this.uses.resume.keeps(id, conversation, false);
        },
      );
      checkNoLivePane("bring-in", livePane(this.uses.sessions.values(), conversation));
      await this.uses.resume.checkNoneRuns("bring-in", account, conversation);
      // What changed while the listing ran: the daemon's close, an archive or a delete of the work item or a removal of its repository, a pane that started on the conversation, and an account removed, which names no folder, so the pane would start under the default login's.
      checkAfterListing("bring-in", account, {
        ended: () => this.uses.isClosed(),
        whyNoRun: () => this.uses.whyNoRun(workItemId),
        started: () => livePane(this.uses.sessions.values(), conversation),
        holds: (accountId) => this.uses.accounts.holds(accountId),
      });
      const info = this.uses.panes.startSession(socket, { kind, cols, rows }, work.item.worktree, workItemId, false, account, undefined, null, conversation);
      // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
      this.uses.send(socket, { type: "started", requestId: message.requestId, session: info });
      this.uses.broadcastInbox();
    } catch (error) {
      this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    } finally {
      if (held && typeof named === "string") this.bringing.delete(named);
    }
  }
}
