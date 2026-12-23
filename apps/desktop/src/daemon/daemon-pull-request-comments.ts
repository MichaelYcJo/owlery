// The comments reads of the followed pull requests, one subject of the daemon
// (`frame/design.md` *Scope* item 4 of #71): when the watch owes one, the
// reads at most a few at once, each one call of `gh api graphql`
// (`pull-request-comments.ts#readComments`), the store of what each gave as
// the pull request's comment events (`comment-events.ts`) with their texts in
// the run folder (`comment-texts.ts`), and the answers to a client's read of
// the texts and set aside of events. The watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) makes it, tells it of each
// read of a pull request the watch stored, or its own adoption of one the look
// found, and of each pull request its stage stored in place of the one it held, and starts the reads owed at its turn's end;
// the root reaches it through that subject alone.
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PullRequest } from "../shared/protocol-github";
import { setAside, commentsAfter, sameComment, withComments } from "./comment-events";
import { KeptComments, commentTextsAnswer } from "./comment-texts";
import { type GitHubCli, ghCall } from "./github";
import { type CommentText, readComments } from "./pull-request-comments";
import type { RepositoryStore } from "./repositories";

/** How many comments reads run at once at most: the bound #70 set on the reads of the failures' outputs, under GitHub's 100 requests at once. */
export const COMMENTS_READS_AT_ONCE = 4;

/** What this daemon holds of the comments reads of a work item's pull request: the pull request's address, the `updatedAt` the last one of it that succeeded gave, or null where none did, and when the last one began on the machine's clock, and whether it failed. */
export interface CommentsReads {
  url: string;
  updatedAt: string | null;
  began: number;
  failed: boolean;
}

/**
 * Whether a read of the watch that stored a pull request owes a comments read
 * of it (`frame/design.md` *Scope* item 4 and C12 of #71), at the pull
 * request's address (`url`), from what this daemon holds of the work item's
 * comments reads (`last`), the `updatedAt` the read's `gh pr view` gave
 * (`updatedAt`), the machine's clock (`clock`) and the rest wait (`restMs`).
 * It owes one at this daemon's first read of the pull request, where `last`
 * is undefined or holds another pull request's address, as after the look
 * found, or a press opened, another pull request than the one the work item
 * stored; a closed one the person reopened on GitHub keeps its address, so
 * where this daemon read its comments before, it owes one by the rules below,
 * as at any other read. After a comments read that failed, it owes one only
 * `restMs` or longer after that read began; where `gh pr view` gave no
 * `updatedAt`, as a stand-in's or an earlier `gh`'s, only `restMs` or longer
 * after the last comments read began; and otherwise where the `updatedAt`
 * differs from the one the last comments read that succeeded gave.
 */
export function commentsDue(last: CommentsReads | undefined, url: string, updatedAt: string | null, clock: number, restMs: number): boolean {
  if (last === undefined || last.url !== url) return true;
  if (last.failed || updatedAt === null) return clock - last.began >= restMs;
  return updatedAt !== last.updatedAt;
}

/** The state of the daemon the comments reads read and write that other subjects share, and the acts they call, each by name. */
export interface CommentsUses {
  /** The repositories and their work items, whose pull request holds the events. */
  store: Pick<RepositoryStore, "workItem" | "setWorkItem">;
  /** The person's `gh` in a folder as the watch asks it, whose calls the daemon's close ends. */
  cli: (folder: string) => Promise<GitHubCli>;
  /** Whether the watch follows the work item now (`pull-request-watch.ts#watches`). */
  watched: (workItemId: number) => boolean;
  /** The daemon's clock, which a new event's `since` takes. */
  now: () => number;
  /** How long a comments read that failed, or one owed with no `updatedAt`, waits before the next (`prRestPollMs`). */
  restMs: () => number;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Sends every client a message: a `pullRequestCommentsChanged` where a read wrote a new text of an event the pull request held. */
  broadcast: (message: ServerMessage) => void;
}

/** A comments read owed: the pull request's address and number it reads, the folder its `gh` runs in, and the work item's count of the stage's stores it was owed at (`PullRequestCommentsSubject.stores`). */
interface Owed {
  url: string;
  number: number;
  folder: string;
  stores: number;
}

export class PullRequestCommentsSubject {
  // What this daemon holds of each work item's comments reads, by its id (`commentsDue`). It lives as long as the daemon, so a new daemon makes one comments read at its first read of each pull request.
  private readonly reads = new Map<number, CommentsReads>();
  // How many times the chain's stage stored a pull request in place of the one a work item held, by its id, so a comments read under way across such a store stores nothing.
  private readonly stores = new Map<number, number>();
  // The comments reads owed whose read has not started, by the work item's id, in the order each was first owed.
  private readonly owed = new Map<number, Owed>();
  // The comments reads under way, by the work item's id, which no turn waits for and the close does.
  private readonly underWay = new Map<number, Promise<void>>();
  // The texts of the comment events, in the run folder, or in memory for a daemon given none.
  private readonly texts: KeptComments;

  constructor(runDir: string | undefined, private readonly uses: CommentsUses) {
    this.texts = new KeptComments(runDir);
  }

  /**
   * After a read of the watch stored the work item's pull request, or the
   * look stored one it found: notes a comments read of it owed where
   * `commentsDue` owes one, at most one for each read. A comments read under
   * way counts as one that failed until it ends (`read`), so no second is
   * owed while it runs. A read owed while one waits keeps its place.
   */
  readStored(workItemId: number, pullRequest: Pick<PullRequest, "url" | "number">, folder: string, updatedAt: string | null): void {
    if (!commentsDue(this.reads.get(workItemId), pullRequest.url, updatedAt, Date.now(), this.uses.restMs())) return;
    this.owed.set(workItemId, { url: pullRequest.url, number: pullRequest.number, folder, stores: this.stores.get(workItemId) ?? 0 });
  }

  /**
   * After the chain's stage stored a pull request in place of the one the
   * work item held: a comments read under way, or owed before the store,
   * stores nothing, and the next read of the watch owes one again where
   * `commentsDue` owes one. The texts of events the stored pull request no
   * longer holds go at the next comments read that stores.
   */
  replaced(workItemId: number): void {
    this.stores.set(workItemId, (this.stores.get(workItemId) ?? 0) + 1);
  }

  /**
   * Starts each comments read owed (`read`), in the order each was first owed,
   * while fewer than `COMMENTS_READS_AT_ONCE` run. The reads left wait for a
   * read to end, which starts the next. A daemon that closed starts none.
   * Each read that changed the stored pull request sends every client the
   * lists.
   */
  readOwed(): void {
    for (const [workItemId, owed] of this.owed) {
      if (this.uses.isClosed() || this.underWay.size >= COMMENTS_READS_AT_ONCE) return;
      this.owed.delete(workItemId);
      const reading = this.read(workItemId, owed).then((changed) => {
        if (changed) this.uses.broadcastInbox();
      });
      this.underWay.set(
        workItemId,
        reading.finally(() => {
          this.underWay.delete(workItemId);
          this.readOwed();
        }),
      );
    }
  }

  /** The comments reads under way, which the daemon's close waits for and whose calls of `gh` it ends, or undefined where none is. */
  get reading(): Promise<unknown> | undefined {
    return this.underWay.size === 0 ? undefined : Promise.all(this.underWay.values());
  }

  /**
   * Reads what logins other than the person's own wrote on the pull request
   * (`pull-request-comments.ts#readComments`), with a call the daemon's close
   * ends, and stores it as the pull request's events (`comment-events.ts#commentsAfter`),
   * each new one at the daemon's clock, each other keeping its `since` and its
   * `taken` from the pull request stored once `gh` answered, so a set aside
   * that landed while `gh` was asked stands. It keeps each event's text where
   * it differs from the one kept and removes the text of each event that no
   * longer stands. Where it wrote a new text of an event the stored pull
   * request held, it sends every client a `pullRequestCommentsChanged`, since
   * the lists carry no text. Where a text's write failed, the read counts as
   * one that failed for when the next is owed (`commentsDue`), so a later read
   * writes the text, though the events it stores stand. Where the call fails,
   * passes its time limit or is ended by the close, or its answer does not
   * read, the stored events stay as they
   * were and the log says why, and the read is owed again only `restMs` after
   * it began (`commentsDue`). Where the work item left the watch, the stage
   * stored a pull request in its place, or the work item holds another pull
   * request, while `gh` was asked, nothing is stored, and the next read of
   * the watch owes a comments read as it would have before this one began.
   * The close waits for the read (`reading`), so what a call that answered
   * as the close began gives is stored before the close ends. It answers
   * whether the stored pull request changed, and stores nothing where the
   * events are the ones stored.
   */
  private async read(workItemId: number, owed: Owed): Promise<boolean> {
    const began = Date.now();
    const last = this.reads.get(workItemId);
    this.reads.set(workItemId, { url: owed.url, updatedAt: last?.url === owed.url ? last.updatedAt : null, began, failed: true });
    let read: Awaited<ReturnType<typeof readComments>>;
    try {
      const cli = await this.uses.cli(owed.folder);
      read = await readComments((args) => ghCall(cli, "api", "graphql", args), owed.url, owed.number);
    } catch (error) {
      console.error(`the comments of pull request #${String(owed.number)} of work item ${String(workItemId)} were not read: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
    const current = this.uses.store.workItem(workItemId)?.item.pullRequest;
    if ((this.stores.get(workItemId) ?? 0) !== owed.stores || !this.uses.watched(workItemId) || current?.url !== owed.url) {
      if (last === undefined) this.reads.delete(workItemId);
      else this.reads.set(workItemId, last);
      return false;
    }
    const kept = read.comments.map(({ event, text }) => ({ event, did: this.texts.keep(workItemId, event, text) }));
    this.reads.set(workItemId, { url: owed.url, updatedAt: read.updatedAt, began, failed: kept.some(({ did }) => did === "failed") });
    const events = commentsAfter(
      read.comments.map(({ event }) => event),
      current.comments,
      this.uses.now(),
    );
    this.texts.keepOnly(workItemId, events);
    const changed = JSON.stringify(current.comments ?? []) !== JSON.stringify(events) && this.uses.store.setWorkItem(workItemId, { pullRequest: withComments(current, events) }) === true;
    if (kept.some(({ event, did }) => did === "written" && (current.comments ?? []).some((each) => sameComment(each, event)))) this.uses.broadcast({ type: "pullRequestCommentsChanged", workItemId });
    return changed;
  }

  /** The answer to a client's `readPullRequestComments` (`comment-texts.ts#commentTextsAnswer`), from the work item's stored pull request and the texts kept of its events. */
  answerTexts(message: Extract<ClientMessage, { type: "readPullRequestComments" }>): ServerMessage {
    const held = this.uses.store.workItem(message.workItemId);
    return commentTextsAnswer(message, held === undefined ? undefined : held.item.pullRequest, (event) => this.texts.read(message.workItemId, event));
  }

  /** The text kept of an event of a work item, or null where none is: what a hand of the event to the crafter quotes. */
  textOf(workItemId: number, event: Parameters<KeptComments["read"]>[1]): CommentText | null {
    return this.texts.read(workItemId, event);
  }

  /**
   * A client's `setAsidePullRequestComments` (`frame/design.md` H3 of #71):
   * sets each named event aside in the stored pull request
   * (`comment-events.ts#setAside`), sends every client the lists, and answers
   * `done`; or answers an `error` with its sentence, changing nothing, for an
   * id the daemon lists no work item under and for each refusal of `setAside`.
   */
  setAsideComments(message: Extract<ClientMessage, { type: "setAsidePullRequestComments" }>): ServerMessage {
    const { requestId, workItemId } = message;
    const held = this.uses.store.workItem(workItemId);
    if (held === undefined) return { type: "error", requestId, message: `Owlery lists no work item ${String(workItemId)}.` };
    const events = Array.isArray(message.events) ? message.events : [];
    const set = setAside(held.item.pullRequest, workItemId, events);
    if (typeof set === "string") return { type: "error", requestId, message: set };
    if (this.uses.store.setWorkItem(workItemId, { pullRequest: set }) === true) this.uses.broadcastInbox();
    return { type: "done", requestId };
  }

  /** Removes every text kept of a work item's comment events, and what this daemon holds of its comments reads: where it leaves the lists, or its id is given to a new one. */
  drop(workItemId: number): void {
    this.texts.drop(workItemId);
    this.reads.delete(workItemId);
    this.owed.delete(workItemId);
  }
}
