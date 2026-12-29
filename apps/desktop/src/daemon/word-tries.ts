// The tries of an owed commit, of the person's words in a work item's record
// and of the branch's new name in its `routing.md` (`daemon-word.ts`) and of the person's change of its route in its view
// (`daemon-route.ts`): whether what runs in the work item holds a try,
// whether a try that nothing holds is due, the failed tries after one more
// failure, and what the commit waits for as the lists carry it. Both
// subjects call this module, which starts no process, reads no file and
// holds no state: each keeps its own tries and its acts. The two kinds
// differ where the daemon has them differ: a pane's stage and the
// worktree's broad gate hold a change of the route and not the words, and
// each kind says what it waits for in its own sentences. The tries to sign a
// release's settle and its tag take the length of their waits from here
// (`release-signature-tries.ts`).
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import { cutText } from "./daemon-text";
import { RECORDS_LEFT_WAITS } from "./session-left";

/** How long after a failed try to commit a word of the person's, a branch's new name, or a change of the route, the daemon tries again, where the options name no time, and after a failed try to sign for a release (`release-signature-tries.ts`). Each further failure doubles the wait, to `WORD_RETRY_MAX_MS` at most. */
export const WORD_RETRY_MS = 60_000;

/** The longest wait between two tries to commit a word of the person's, a branch's new name, or a change of the route, or to sign for a release. */
export const WORD_RETRY_MAX_MS = 60 * 60_000;

/** The failed tries to commit a work item's owed words and its branch's new name, or its change of the route: how many failed one after another, what the last said, as the log holds it and as the lists carry it, when the next is due, by the daemon's clock, and the text of what the commit holds and the branch's head the last one was made at. */
export interface WordTries {
  failures: number;
  said: string;
  why: string;
  due: number;
  text: string;
  head: string | null;
}

/** Which owed commit is tried: `words`, the person's words in the work item's record and the branch's new name in its `routing.md`, or the person's change of its route in its view. */
export type OwedKind = "words" | "route";

/** What runs in the work item when a try of its owed commit is weighed, as the daemon reads it. */
export interface WhatRuns {
  /** Whether the work item's chain runs and holds the try: a change of the route and a branch's new name that the chain commits itself at the top of its turn, and the words it commits before a build, are not held by it. */
  chain: boolean;
  /** Whether a session of the work item is working, in a live pane or headless, or an agent that a pane's session started (`daemon-work-items.ts#WorkItemsSubject.works`). */
  works: boolean;
  /** The stage a pane's session runs in the work item, a broad gate of its worktree among them, or null. */
  paneStage: PaneStage | null;
  /** Whether Owlery did not put back what the chain's last stage left in the records, which the chain's next start looks at first (`session-left.ts#recordsLeft`): it holds both kinds. Absent where the caller asks of no commit into the records. */
  recordsLeft?: boolean;
}

/** What a turn of the pass weighs a try that nothing holds against: the daemon's clock, whether the turn before found the try held and this one finds it free, and the text of what the commit holds and the branch's head as they stand now. */
export interface TryAt {
  now: number;
  released: boolean;
  text: string | null;
  head: string | null;
}

/** What a try that failed leaves to weigh the next against: what git said, the daemon's clock at the failure, the first wait the options name, if any, and the text of what the commit holds and the branch's head the try was made at. */
export interface FailedTry {
  said: string;
  now: number;
  retryMs: number | undefined;
  text: string;
  head: string | null;
}

/**
 * Runs a try of a work item's owed commit and counts it in `running`, by the
 * work item's id, from now until it has ended, a try that throws among them:
 * `running` holds the id while one try of the work item or more has not
 * ended, so a try that ends takes no other's mark away. It gives what the try
 * gives, and throws what it throws.
 */
export async function whileCounted<T>(running: Map<number, number>, id: number, attempt: () => Promise<T>): Promise<T> {
  running.set(id, (running.get(id) ?? 0) + 1);
  try {
    return await attempt();
  } finally {
    const others = (running.get(id) ?? 1) - 1;
    if (others === 0) running.delete(id);
    else running.set(id, others);
  }
}

/** Whether what runs holds a try of the owed commit: a running chain, a working session, an agent it started and records its last stage left each hold both kinds, and a pane's stage or the worktree's broad gate holds a change of the route alone. */
export function tryHeld(kind: OwedKind, runs: WhatRuns): boolean {
  return runs.chain || runs.works || runs.recordsLeft === true || (kind === "route" && runs.paneStage !== null);
}

/** Whether a try that nothing holds is due at a turn of the pass: where no try has failed, where the turn before found it held, where the wait after the last failure is over, and where the file's text or the branch's head is another than at that failure. */
export function tryDue(tried: WordTries | undefined, at: TryAt): boolean {
  return tried === undefined || at.released || at.now >= tried.due || at.text !== tried.text || at.head !== tried.head;
}

/** How long the daemon waits after a try that failed as the `failures`th one after another: the first wait after the first, twice that after the next one, and so on to `WORD_RETRY_MAX_MS`. */
export function waitAfter(failures: number, firstMs = WORD_RETRY_MS): number {
  return Math.min(firstMs * 2 ** (failures - 1), WORD_RETRY_MAX_MS);
}

/** The failed tries after one more: the count grows by one, and the next try is due the wait of `waitAfter` after the failure. */
export function triedAgain(tried: WordTries | undefined, failed: FailedTry): WordTries {
  const failures = (tried?.failures ?? 0) + 1;
  return { failures, said: failed.said, why: failedWhy(failed.said), due: failed.now + waitAfter(failures, failed.retryMs), text: failed.text, head: failed.head };
}

/**
 * What an owed commit waits for, as the lists carry it (`WorkItem.wordOwed`,
 * `WorkItem.routeOwed`): a session where the work item's chain runs or a
 * session of it, or an agent it started, works, and for a change of the route also where a pane's
 * stage stands or the worktree's broad gate runs or waits for its turn; the
 * person's next start of the chain, said as a failed try since it does not end
 * by itself, where the last stage left the records to look at; the
 * last failed try's reason where one failed; and null before the first try
 * has failed. A running chain tries the commit of the words itself
 * (`daemon-word.ts#WordSubject.commitWords`), so a failed try of them is said
 * while it runs. The caller gives null itself where nothing is owed.
 */
export function owedWaits(kind: OwedKind, runs: WhatRuns, tried: Pick<WordTries, "why"> | undefined): WordOwed | null {
  if (runs.chain && kind === "words" && tried !== undefined) return { waits: "retry", why: tried.why };
  if (runs.chain) return { waits: "session", why: kind === "route" ? "a stage of the work item's chain is running" : "the work item's chain is running" };
  if (runs.works) return { waits: "session", why: "a session of the work item, or an agent it started, is working" };
  if (kind === "route" && runs.paneStage !== null) return { waits: "session", why: runs.paneStage.kind === "gate" ? "the worktree's broad gate is running or waits for its turn" : "a pane of the work item is running a stage of its chain" };
  if (runs.recordsLeft === true) return { waits: "retry", why: RECORDS_LEFT_WAITS };
  return tried === undefined ? null : { waits: "retry", why: tried.why };
}

/** Why a commit failed, as the second half of a sentence: the first line that is not empty of what it said, cut at `daemon-text.ts#STATE_TEXT_CHARS`, without the periods and the colon at its end. */
function failedWhy(said: string): string {
  const line = said.split("\n").map((each) => each.trim()).find((each) => each !== "") ?? "git said nothing";
  return cutText(line).replace(/[.:]+$/u, "");
}
