// The reading of a job GitHub cancelled because no hosted runner took it:
// which checks of a pull request's head read as running while a rerun of
// their workflow run may still begin, and until when (`frame/design.md` H1 of
// #1079). GitHub cancels such a job after about 15 minutes, and the job that
// needs it fails at once; a repository may run it again, as this one does
// with `.github/scripts/rerun-unstarted.mjs`, which matches the same message.
// `github.ts#viewPullRequestUpdated` reads the annotations through `gh` and
// `pull-request-checks.ts#checksOf` reads the states. This module reads no
// stored state and writes none.
import { repositoryOf } from "./check-output";
import { isRecord, json } from "./json-values";

/** GitHub's message on a job no hosted runner took, the one `.github/scripts/rerun-unstarted.mjs` matches (`test/unplaced-checks.test.ts` holds the two equal). */
export const NOT_ACQUIRED = "The job was not acquired by Runner of type hosted even after multiple attempts";

/** How long after the last check of a workflow run ended its checks wait for a rerun: the reruns `frame/design.md` G6 of #1079 read began 16 to 32 seconds after their run ended, and the command's job has 5 minutes and a wait for its runner. */
export const RERUN_WAIT_MS = 10 * 60_000;

/** The jobs of a head GitHub cancelled for want of a runner, by the id of each one's check run, as read at the daemon's clock `at`, in milliseconds. */
export interface Unplaced {
  jobs: ReadonlySet<string>;
  at: number;
}

/** No job read as one no runner took. */
export const NONE_UNPLACED: Unplaced = { jobs: new Set(), at: 0 };

/** The workflow run and the job an entry's `detailsUrl` names, where it is the address of a job of GitHub's Actions, whose id is its check run's, or null. */
function jobOf(entry: unknown): { run: string; job: string } | null {
  const url = isRecord(entry) ? entry.detailsUrl : undefined;
  const match = typeof url === "string" ? /\/actions\/runs\/(\d+)\/job\/(\d+)(?:[/?#]|$)/u.exec(url) : null;
  return match === null ? null : { run: match[1] ?? "", job: match[2] ?? "" };
}

/** Whether an entry is a check run GitHub concluded `CANCELLED`. */
const cancelled = (entry: unknown): boolean => isRecord(entry) && entry.__typename === "CheckRun" && entry.status === "COMPLETED" && entry.conclusion === "CANCELLED";

/**
 * The workflow runs whose checks may still wait for a rerun at `at`: of the
 * kept entries, each run some check run of which has not completed, and each
 * run whose latest `completedAt` that reads as a time is less than
 * `RERUN_WAIT_MS` before `at`. A run whose completed checks give no such time
 * waits for nothing.
 */
function waitingRuns(kept: readonly unknown[], at: number): ReadonlySet<string> {
  const ended = new Map<string, number>();
  const running = new Set<string>();
  for (const entry of kept) {
    const of = jobOf(entry);
    if (of === null || !isRecord(entry) || entry.__typename !== "CheckRun") continue;
    if (entry.status !== "COMPLETED") running.add(of.run);
    const end = typeof entry.completedAt === "string" ? Date.parse(entry.completedAt) : Number.NaN;
    if (!Number.isNaN(end)) ended.set(of.run, Math.max(ended.get(of.run) ?? end, end));
  }
  return new Set([...running, ...[...ended].flatMap(([run, end]) => (at < end + RERUN_WAIT_MS ? [run] : []))]);
}

/**
 * The jobs whose annotations a read owes: each kept entry GitHub concluded
 * `CANCELLED` whose address is an Actions job's and whose workflow run may
 * still wait for a rerun at `at` (`waitingRuns`), by its check run's id, in
 * the order the entries stand. Past that time such a check reads failed
 * whatever its annotations say, so no read is owed for it.
 */
export function annotationsOwed(kept: readonly unknown[], at: number): string[] {
  const waiting = waitingRuns(kept, at);
  return kept.flatMap((entry) => {
    const of = jobOf(entry);
    return of !== null && cancelled(entry) && waiting.has(of.run) ? [of.job] : [];
  });
}

/**
 * The jobs of the kept entries GitHub cancelled for want of a runner, at the
 * daemon's clock `at`: each job `annotationsOwed` names whose annotations, read
 * through one call of `api` for it, `gh api` with the path and the arguments
 * given (`github.ts#ghCall`), in the pull request's repository, hold one whose
 * message is exactly `NOT_ACQUIRED`. A call that fails, or an answer that is no
 * list, names no job, and an address that names no repository's pull request
 * names none. No call is made where no job is owed a read.
 */
export async function readUnplaced(api: (path: string, args: readonly string[]) => Promise<string>, url: string, kept: readonly unknown[], at: number): Promise<Unplaced> {
  const jobs = new Set<string>();
  const owed = annotationsOwed(kept, at);
  if (owed.length === 0) return { jobs, at };
  let repository: ReturnType<typeof repositoryOf>;
  try {
    repository = repositoryOf(url);
  } catch {
    return { jobs, at };
  }
  const { host, owner, name } = repository;
  for (const job of owed) {
    try {
      const annotations = json(await api(`repos/${owner}/${name}/check-runs/${job}/annotations`, ["--hostname", host]));
      if (Array.isArray(annotations) && annotations.some((annotation) => isRecord(annotation) && annotation.message === NOT_ACQUIRED)) jobs.add(job);
    } catch {
      // Its annotations are not read, and the job reads failed, as GitHub concluded it.
    }
  }
  return { jobs, at };
}

/**
 * The kept entries that read as running for want of a runner (H1): where a
 * workflow run holds a check run `unplaced` names that GitHub concluded
 * `CANCELLED`, and that run may still wait for a rerun at `unplaced.at`
 * (`waitingRuns`), each kept entry of that run. `checksOf` reads each of them
 * that reads failed as pending; a check of another workflow run, or one with
 * no Actions job's address, is none of them.
 */
export function waitingForRerun(kept: readonly unknown[], unplaced: Unplaced): ReadonlySet<unknown> {
  if (unplaced.jobs.size === 0) return new Set();
  const waiting = waitingRuns(kept, unplaced.at);
  const runs = new Set(kept.flatMap((entry) => {
    const of = jobOf(entry);
    return of !== null && cancelled(entry) && unplaced.jobs.has(of.job) && waiting.has(of.run) ? [of.run] : [];
  }));
  return new Set(kept.filter((entry) => runs.has(jobOf(entry)?.run ?? "")));
}
