// The texts of the comment events of a followed pull request
// (`frame/design.md` *Scope* item 3 of #71): each event's text, and GitHub's
// diff hunk of a comment on the diff, kept in the run folder, written where a
// read gives a text that differs from the one kept, read back for a client's
// `readPullRequestComments` and for a hand of the events to the crafter, and
// removed with its event or its work item; and the answer to a client's
// `readPullRequestComments`. The lists carry no text (`protocol-github.ts#CommentEvent`),
// so a window that never shows the comments costs nothing for them.
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PullRequest } from "../shared/protocol-github";
import type { CommentRef } from "./comment-events";
import type { CommentText } from "./pull-request-comments";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the texts, one folder for each work item. */
export const COMMENT_TEXTS_FOLDER = "comment-texts";

/** The name of the file of an event's text within its work item's folder: its kind and its whole id, which hold no character a file's name refuses. */
export function commentFileName({ kind, id }: CommentRef): string {
  return `${kind}-${String(id)}.json`;
}

/** Whether a value is a text as the file holds it. */
const isText = (value: unknown): value is CommentText => typeof value === "object" && value !== null && typeof (value as CommentText).text === "string" && ((value as CommentText).hunk === null || typeof (value as CommentText).hunk === "string");

/**
 * The texts of the comment events the daemon keeps: in the run folder, under
 * `COMMENT_TEXTS_FOLDER`, one folder for each work item and one file for
 * each event, readable by the user alone and written whole, so a daemon
 * started later answers the same; and in memory for a daemon given no run
 * folder. A write, a read or a removal that fails is logged.
 */
export class KeptComments {
  private readonly memory = new Map<number, Map<string, CommentText>>();

  constructor(private readonly runDir: string | undefined) {}

  private folder(workItemId: number): string | undefined {
    return this.runDir === undefined ? undefined : join(this.runDir, COMMENT_TEXTS_FOLDER, String(workItemId));
  }

  /** Keeps an event's text, writing it only where it differs from the text kept, and answers what it did: `same` where the text kept was the one given, `written` where it wrote the one given, and `failed` where the write failed, so the event's text is not kept now. */
  keep(workItemId: number, event: CommentRef, text: CommentText): "same" | "written" | "failed" {
    const kept = this.read(workItemId, event);
    if (kept !== null && kept.text === text.text && kept.hunk === text.hunk) return "same";
    const folder = this.folder(workItemId);
    if (folder === undefined) {
      const texts = this.memory.get(workItemId) ?? new Map<string, CommentText>();
      texts.set(commentFileName(event), { text: text.text, hunk: text.hunk });
      this.memory.set(workItemId, texts);
      return "written";
    }
    try {
      mkdirSync(folder, { recursive: true, mode: 0o700 });
      writeWholeFile(join(folder, commentFileName(event)), JSON.stringify({ text: text.text, hunk: text.hunk }));
      return "written";
    } catch (error) {
      console.error(`the text of the ${event.kind} ${String(event.id)} of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
      return "failed";
    }
  }

  /** The text kept of an event, or null where none is, or where the file holds no text Owlery wrote. */
  read(workItemId: number, event: CommentRef): CommentText | null {
    const folder = this.folder(workItemId);
    if (folder === undefined) return this.memory.get(workItemId)?.get(commentFileName(event)) ?? null;
    let value: unknown;
    try {
      value = JSON.parse(readFileSync(join(folder, commentFileName(event)), "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the text of the ${event.kind} ${String(event.id)} of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
    return isText(value) ? { text: value.text, hunk: value.hunk } : null;
  }

  /** Removes each text kept of a work item whose event is none of the events given: one a later read no longer gives, and one of a pull request a later store replaced. */
  keepOnly(workItemId: number, events: readonly CommentRef[]): void {
    const standing = new Set(events.map(commentFileName));
    const folder = this.folder(workItemId);
    if (folder === undefined) {
      const texts = this.memory.get(workItemId);
      for (const file of texts?.keys() ?? []) if (!standing.has(file)) texts?.delete(file);
      return;
    }
    try {
      for (const file of readdirSync(folder)) if (!standing.has(file)) rmSync(join(folder, file), { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the texts of the comments of work item ${String(workItemId)} were not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Removes every text kept of a work item: where it leaves the lists, or its id is given to a new one. */
  drop(workItemId: number): void {
    this.memory.delete(workItemId);
    const folder = this.folder(workItemId);
    if (folder === undefined) return;
    try {
      rmSync(folder, { recursive: true, force: true });
    } catch (error) {
      console.error(`the texts of the comments of work item ${String(workItemId)} were not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * The answer to a client's `readPullRequestComments` (`frame/design.md` H2
 * of #71): the text kept of each event of the work item's stored pull
 * request, in the order of its events, an event whose text is not kept left
 * out; or an `error` with its sentence for an id the daemon lists no work
 * item under (`pullRequest` undefined) and for a work item whose stored pull
 * request holds no comment event.
 */
export function commentTextsAnswer(message: Extract<ClientMessage, { type: "readPullRequestComments" }>, pullRequest: PullRequest | null | undefined, read: (event: CommentRef) => CommentText | null): ServerMessage {
  const { requestId, workItemId } = message;
  if (pullRequest === undefined) return { type: "error", requestId, message: `Owlery lists no work item ${String(workItemId)}.` };
  const events = pullRequest?.comments ?? [];
  if (events.length === 0) return { type: "error", requestId, message: `The pull request of work item ${String(workItemId)} holds no comment by another login.` };
  const texts = events.flatMap(({ kind, id }) => {
    const kept = read({ kind, id });
    return kept === null ? [] : [{ kind, id, text: kept.text }];
  });
  return { type: "pullRequestComments", requestId, workItemId, texts };
}
