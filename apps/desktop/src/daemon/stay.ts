// The stay: the time during which a daemon that is not at work goes on
// because of work that goes on without the person, decided from values alone.
// The idle exit (`daemon-clients.ts#ClientsSubject.checkIdle`) holds what the
// daemon is at work on, a client or an agent among it, and asks here what is
// owed once none of that keeps it. Each wait is said by the subject that owns
// it, from what that subject last read. Nothing of the stay is stored: a
// daemon that starts counts its own.

/** A wait that keeps a daemon that is not at work: a followed pull request whose checks run, or whose head Owlery sent with no read of the watch answered since (`checks`), or a build that waits for the work it is built after (`build`), each with its work item's id; or an act under way (`act`, `acts.ts#Acts.changing`), once however many are. */
export type Wait = { is: "checks" | "build"; workItemId: number } | { is: "act" };

/** How long waits alone keep the daemon, in milliseconds, from the moment it was last at work: six hours, the tree's own bound on checks that do not end (`base-bring-up.ts#CHECKS_LIMIT_MS`), and as long as GitHub lets a job of a runner it hosts run. */
export const STAY_LIMIT_MS = 6 * 60 * 60_000;

/** Why a daemon that is not at work ends by itself: nothing was left to wait for, or waits kept it for as long as they may. */
export type IdleCause = "idle" | "wait limit";

/** What the stay is judged from. */
export interface StayReads {
  /** The waits that stand now. */
  waits: readonly Wait[];
  /** When the daemon was last at work, on the clock of `now`. */
  since: number;
  /** The clock now. It is the system's, which goes on while the Mac sleeps. */
  now: number;
  /** Whether each wait was read again since the limit passed. */
  readAgain: boolean;
}

/**
 * What a daemon that is not at work owes once its idle wait has passed: the
 * end where nothing is waited for, or where a wait still stands after the
 * last read; another idle wait while a wait stands within the limit; and,
 * once the limit has passed, that last read of each wait first, since a Mac
 * that slept past the limit has read none of what ended meanwhile.
 */
export function stayOwes({ waits, since, now, readAgain }: StayReads): { ends: IdleCause } | "stays" | "reads" {
  if (waits.length === 0) return { ends: "idle" };
  if (now - since < STAY_LIMIT_MS) return "stays";
  return readAgain ? { ends: "wait limit" } : "reads";
}
