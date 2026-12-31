// How often GitHub ran a workflow again at the heads of a pull request
// (`frame/design.md` H6 of #724): which counts one answer of GitHub about the
// workflow runs of a head gives, which of the counts stored stand after a read
// of the pull request, and how the store reads them. GitHub counts the attempts
// of each run itself (`run_attempt`), so a rerun that failed and started again
// between two reads is counted too. The answers are the ones Owlery reads for
// the checks and for a merge (`run-checks.ts#RunChecks`), and nothing here
// calls `gh`, stores, logs or sends a message.
//
// A count is GitHub's or it is none. An answer that is no whole list of runs
// gives none, and a count stored stands no longer than the runs it counted: a
// check that began at the head since may be one more attempt, which only the
// next answer tells. A new run of a workflow at the same head, as after a pull
// request was closed and opened again, is an attempt of no earlier run, so it
// raises no count.
import type { PullRequest, PullRequestCheck, WorkflowAttempts } from "../shared/protocol-github";
import { isRecord } from "./json-values";

/** How many counts a pull request holds. Past it the heads read the longest ago go whole, but the newest. */
export const ATTEMPTS_KEPT = 20;

/** What of a run says how often GitHub ran it: its workflow's name, and its attempt, or null where the answer gives none. */
interface Attempted {
  name: string;
  attempt: number | null;
}

/** GitHub's `run_attempt` of a run, or null where the answer gives none that reads. */
export const attemptOf = (value: unknown): number | null => (typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null);

/** The workflows of the runs of `head` that GitHub ran more than once, by their names, each with the highest attempt of its runs, in the order of the names. */
export function attemptsAt(head: string, runs: readonly Attempted[]): WorkflowAttempts[] {
  const highest = new Map<string, number>();
  for (const { name, attempt } of runs) if (attempt !== null && attempt > (highest.get(name) ?? 1)) highest.set(name, attempt);
  return [...highest].map(([workflow, count]) => ({ head, workflow, count })).sort((a, b) => (a.workflow < b.workflow ? -1 : 1));
}

/** Whether each check of `list` is a run that `before` listed too, by its name, its address and its start, so none began between the two. */
const beganNone = (list: readonly PullRequestCheck[], before: readonly PullRequestCheck[]): boolean => list.every((check) => before.some((each) => each.name === check.name && each.link === check.link && each.startedAt === check.startedAt));

/**
 * The pull request to store after a read of it, with the counts that stand.
 * `read` holds the counts GitHub gave in that read (`run-checks.ts`), or none,
 * and `stored` is what the read replaces, whose counts count for nothing where
 * it is another pull request. The counts of every other head stand. Those of
 * the read's head are the highest of the two where GitHub gave one, and the
 * stored ones where it gave none and no check began at the head since they
 * were stored. Otherwise the head has none until an answer gives one again,
 * since a count that is too low is worse than none.
 */
export function withAttempts(read: PullRequest, stored: PullRequest | null | undefined): PullRequest {
  const { attempts: given = [], ...rest } = read;
  const kept = stored?.url === read.url ? (stored.attempts ?? []) : [];
  const [here, others] = [kept.filter(({ head }) => head === read.head), kept.filter(({ head }) => head !== read.head)];
  const stands = given.length > 0 || (stored?.head === read.head && beganNone(read.list, stored.list));
  const now = attemptsAt(read.head, [...(stands ? here : []), ...given].map(({ workflow, count }) => ({ name: workflow, attempt: count })));
  const heads = [...new Set(others.map(({ head }) => head))];
  let attempts = [...others, ...now];
  while (attempts.length > ATTEMPTS_KEPT && heads.length > 0) {
    const oldest = heads.shift();
    attempts = attempts.filter(({ head }) => head !== oldest);
  }
  return attempts.length === 0 ? rest : { ...rest, attempts: attempts.slice(0, ATTEMPTS_KEPT) };
}

/** The counts a store holds, each that does not read left out alone, and no field where none is left, as a store of an earlier build holds none. */
export function attemptsRead(value: unknown): Pick<PullRequest, "attempts"> {
  const attempts = (Array.isArray(value) ? (value as unknown[]) : []).flatMap((entry): WorkflowAttempts[] => {
    if (!isRecord(entry) || typeof entry.head !== "string" || typeof entry.workflow !== "string") return [];
    const count = attemptOf(entry.count);
    return count === null || count < 2 ? [] : [{ head: entry.head, workflow: entry.workflow, count }];
  });
  return attempts.length === 0 ? {} : { attempts };
}
