// The readings of a draft, one subject of the daemon: the answer to a
// client's `readWorkflowDraft`, the loaders' reading of a text of a workflow
// file or an inspector module file of a work item's worktree
// (`workflow-draft.ts`), against the commit at the head of the work item's
// branch, or why no reading was made. It keeps nothing of a reading. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`WorkflowDraftsUses`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { DraftNamed, DraftReading } from "../shared/protocol-workflow-draft";
import { recordsHead } from "./daemon-reads";
import { standing, whileStanding } from "./diff-reads";
import { pathNamed } from "./diff-request";
import type { Held, RepositoryStore } from "./repositories";
import { draftNamed, draftReading } from "./workflow-draft";

/** The options of the daemon the readings read, each as `daemon.ts#DaemonOptions` states it. */
export interface WorkflowDraftsOptions {
  bundleDir?: string;
}

/** The state of the daemon the readings read that other subjects share, and the acts of other subjects they call, each by name. */
export interface WorkflowDraftsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Has the lists tell every client that the work item's folder is gone, and answers whether they say so (`diff-reads.ts#whileStanding`). */
  tellGone: (held: Held) => boolean;
}

/** Why no reading is made in a daemon that was given no role bundle. */
export const NO_BUNDLE = "This daemon was started with no role bundle, so it reads no workflow file and no inspector module.";

/** The sentence a request that carries no text is refused with. */
export const NO_DRAFT = "Owlery read no draft: the request carries no text.";

/** The sentence a request for a path that is no workflow file and no inspector module file is refused with. */
export const notDraftSays = (path: string): string => `Owlery reads a draft of a workflow file or an inspector module file alone, and \`${path}\` is neither.`;

/** Why no reading was made at a commit that `why`, the words of what was thrown, kept from being read. */
export const notReadSays = (head: string, why: string): string => `Owlery could not read the draft against the commit ${head}: ${why.trim().replace(/\.$/u, "")}.`;

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class WorkflowDraftsSubject {
  // The readings under way, which the daemon's close waits for, so it leaves no git at work.
  private readonly reading = new Set<Promise<void>>();

  constructor(
    private readonly options: WorkflowDraftsOptions,
    private readonly uses: WorkflowDraftsUses,
  ) {}

  /** Sends a client the loaders' reading of a draft, or the `error` its request is refused with. A request that arrives after the daemon's close reads nothing, and an answer read after it is not sent. */
  readWorkflowDraft(socket: WebSocket, message: Extract<ClientMessage, { type: "readWorkflowDraft" }>): void {
    if (this.uses.isClosed()) return;
    const answered = this.answerTo(message)
      .catch((error: unknown): ServerMessage => ({ type: "error", requestId: message.requestId, message: wordsOf(error) }))
      .then((answer) => {
        if (!this.uses.isClosed()) this.uses.send(socket, answer);
      });
    this.reading.add(answered);
    void answered.finally(() => this.reading.delete(answered));
  }

  /** The answer to a request, which it throws the sentence of where it refuses it, that of a worktree that is gone once the lists say so (`diff-reads.ts#whileStanding`, #1225). */
  private async answerTo(message: Extract<ClientMessage, { type: "readWorkflowDraft" }>): Promise<ServerMessage> {
    const { requestId, workItemId } = message;
    const held = this.uses.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    const path = pathNamed(message.path);
    const named = draftNamed(path);
    if (named === null) throw new Error(notDraftSays(path));
    const { text } = message as { text: unknown };
    if (typeof text !== "string") throw new Error(NO_DRAFT);
    const { worktree } = held.item;
    const reading = async (): Promise<DraftReading> => {
      standing(worktree);
      return this.readingOf(held, named, text);
    };
    return { type: "workflowDraft", requestId, workItemId, path, ...named, ...(await whileStanding(worktree, reading, () => this.uses.tellGone(held))) };
  }

  /** The loaders' reading of a draft against the commit at the head of the work item's branch, or why none was made: no role bundle, a head git cannot read, or a commit it cannot read. */
  private async readingOf(held: Held, named: DraftNamed, text: string): Promise<DraftReading> {
    const unread = (why: string): DraftReading => ({ head: null, refusal: null, reads: null, unread: why });
    if (this.options.bundleDir === undefined) return unread(NO_BUNDLE);
    let head: string;
    try {
      head = await recordsHead(held);
    } catch (error) {
      return unread(wordsOf(error));
    }
    try {
      return await draftReading(held.item.worktree, head, named, text, this.options.bundleDir);
    } catch (error) {
      return unread(notReadSays(head, wordsOf(error)));
    }
  }

  /** The end of every reading under way, which the daemon's close waits for. */
  close(): Promise<void> {
    return Promise.all([...this.reading]).then(() => undefined);
  }
}
