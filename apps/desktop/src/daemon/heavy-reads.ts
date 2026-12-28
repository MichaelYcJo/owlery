// Which heavy decisions the person read (#548): the record of the reads, its
// store, and what the lists say of them. A delegated merge is held while a
// heavy decision of the work item stands unread
// (`pull-request-watch.ts#unreadBeforeMerge`), so a read is one the person
// made of the decision's own text: a client reports each decision its view
// showed in front of the person (`ClientMessage`, `decisionsRead`), and the
// person's last look (`last-look.ts`), which holds what a window listed, says
// nothing of it.
import type { Decision, HeavyRead, LeftStep, Unread } from "../shared/protocol-decisions";
import type { PullRequest } from "../shared/protocol-github";
import { holdingStep } from "../shared/finding-step";
import { heldBefore } from "../shared/merge-left";
import { heavyUnread, refusedLines } from "../shared/heavy-decision";
import { recordHoldOf } from "./chain/says";
import { type AsideWords, type SetAside, StateFile, asideSays } from "./state-file";

/** The name of the store's file in the run directory. */
export const HEAVY_READS_FILE = "heavy-reads.json";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function isRead(value: unknown): value is HeavyRead {
  return isRecord(value) && typeof value.id === "number" && typeof value.says === "string" && typeof value.heavy === "string";
}

/** The file as the store writes it: under each work item's id, each heavy decision read. */
interface Written {
  workItems: { id: number; decisions: HeavyRead[] }[];
}

function isWritten(value: unknown): value is Written {
  return isRecord(value) && Array.isArray(value.workItems) && value.workItems.every((item) => isRecord(item) && typeof item.id === "number" && Array.isArray(item.decisions) && item.decisions.every(isRead));
}

/** What the store says of a file it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its record of the heavy decisions you read", did: "started with none, so each heavy decision counts as unread", lost: "no later read" };

/**
 * The record of the heavy decisions the person read: under the work item's
 * id, each with its id and the `decided:` and `heavy:` texts that were read.
 * A decision whose record holds another text is unread, and so is one of a
 * work item that another file named by the same id. Like the last look the
 * record is the daemon's state: it lives in `heavy-reads.json` in the run
 * directory, readable by the user alone, and is read at start. A file that is
 * no such record is kept aside (`state-file.ts#StateFile`), and each heavy
 * decision is then unread, as it is where no file stands. A read is held
 * before it is written, so where the write fails, which the log says, the read
 * stands until the daemon ends, and the next daemon reads the decision as
 * unread. Given no run directory, the record is kept in memory alone.
 */
export class HeavyReads {
  private readonly reads = new Map<number, HeavyRead[]>();
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, HEAVY_READS_FILE);
    const taken = this.file.start<Written>((json) => (isWritten(json) ? { taken: json, unread: false } : { taken: null, unread: true }), (refused) => asideSays(WORDS, refused), now);
    for (const { id, decisions } of taken?.workItems ?? []) this.reads.set(id, [...(this.reads.get(id) ?? []), ...decisions.map(({ id: decision, says, heavy }) => ({ id: decision, says, heavy }))]);
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The decisions of a work item's record as the lists carry them, and as a merge is judged by: each heavy one with whether the record holds it read (`Decision.read`), and each other one as it is. */
  marked(workItemId: number, decisions: readonly Decision[]): Decision[] {
    return decisions.map((decision) => (typeof decision.heavy === "string" ? { ...decision, read: this.holds(workItemId, decision) } : decision));
  }

  /**
   * Records what a client reports as read: each decision that `stands`, the
   * work item's record as the daemon last read it, holds as a heavy one that
   * stands as made, with the same two texts. It drops each other, one already
   * recorded and one that is no report among them, and answers whether the
   * record gained any.
   */
  record(workItemId: number, stands: readonly Decision[], reported: unknown): boolean {
    const gained = (Array.isArray(reported) ? reported : []).filter(isRead).flatMap(({ id, says, heavy }) => (stands.some((decision) => decision.id === id && decision.says === says && decision.heavy === heavy && decision.state === "decided") ? [{ id, says, heavy }] : []));
    let any = false;
    for (const read of gained) {
      if (this.holds(workItemId, read)) continue;
      this.reads.set(workItemId, [...(this.reads.get(workItemId) ?? []), read]);
      any = true;
    }
    if (any) this.write();
    return any;
  }

  /** Lets go of what was read of the work items given, which leave the store. */
  drop(ids: ReadonlySet<number>): void {
    if ([...ids].filter((id) => this.reads.delete(id)).length > 0) this.write();
  }

  /** Whether the person read the decision with these texts. */
  holds(workItemId: number, { id, says, heavy }: Pick<Decision, "id" | "says" | "heavy">): boolean {
    return (this.reads.get(workItemId) ?? []).some((read) => read.id === id && read.says === says && read.heavy === heavy);
  }

  private write(): void {
    const written: Written = { workItems: [...this.reads].map(([id, decisions]) => ({ id, decisions })) };
    try {
      this.file.write(JSON.stringify(written));
    } catch (error) {
      console.error(`the heavy decisions read were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * A work item's pull request as the lists carry it, given what its record
 * holds, the decisions with their marks (`HeavyReads.marked`). A hold on that
 * record, which the store marks with `recordHold`, is said from the record as
 * it stands at this send, and is left out once nothing of it holds. The stored
 * sentence is as old as the watch's last read of GitHub, which may have failed
 * since, and a read that judged the merge before the person's read may store
 * its hold after it. So a step the person marks taken takes `heldForPerson`
 * away in the next list. What the record in the worktree does not tell stays as
 * that read found it (`protocol-github.ts#RecordHold`), and so does the sentence
 * of a later read that failed (`merge-left.ts#LAST_READ_FAILED`).
 */
export function holdShown(pullRequest: PullRequest | null, { decisions, steps, unread }: { decisions: readonly Decision[]; steps: readonly LeftStep[]; unread: readonly Unread[] }): PullRequest | null {
  if (pullRequest?.recordHold === undefined) return pullRequest;
  const { personHold: _, held: stored, heldForPerson: ___, recordHold, ...rest } = pullRequest;
  const left = steps.filter(holdingStep).length;
  const hold = recordHoldOf({ ...recordHold, heavy: decisions.filter(heavyUnread).length, steps: left + (recordHold.marked ?? 0), refused: refusedLines(unread) });
  const failed = (stored ?? "").slice(heldBefore(stored ?? "").length);
  return hold === null ? rest : { ...rest, ...hold, held: `${hold.held}${failed}` };
}
