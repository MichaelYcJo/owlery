// What a merge of Owlery's waits for of the workflow runs of a pull request's
// head (`frame/design.md` H3 of #2128), judged one way for its merge of a work
// item's pull request (`merge-reads.ts`) and its two merges of a release
// (`release-merge.ts`). `head-runs.ts#headRunsOf` judges the runs themselves.
// Two states no run says by itself hold the merge for the person here. The
// first is a base changed after GitHub had started runs of the head: GitHub
// starts the workflows of a new base at a new commit or a reopening, and not
// at the change. The second is an older run that did not pass while another
// pull request stands on the same commit, since the two share its runs and the
// failed one can be this one's own. A reopening GitHub lists no run for yet
// holds the merge too, for a minute at most and with nobody called. GitHub is asked for the pull requests of
// the commit only where such a run stands and nothing else of the runs holds
// the merge. An answer that does not read holds it as a read that failed. It
// stores nothing and never throws.
import type { GhRead } from "./check-output";
import { joinedWithAnd } from "./daemon-text";
import type { HeadRuns, ReplacedRun, RunsRead } from "./head-runs";
import type { MergeReviews } from "./merge-reviews";

/** How many pull requests one page of the answer holds at most. */
const PAGE = 100;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The hold of a merge whose base was changed after GitHub had started runs of the head. */
const REBASED_SAYS = "The base of the pull request was changed after GitHub had started workflows on its head, and GitHub may not have started each workflow it runs for the new base, so Owlery does not merge the pull request. Close the pull request and open it again, or push a new commit to its branch, and GitHub starts them. Owlery then judges the merge again.";

/**
 * How long a merge waits, as milliseconds, for the first workflow run GitHub
 * creates once a pull request was opened again. The delay is GitHub's own and
 * no answer of it gives one: of the reopenings of public pull requests round 6
 * of #2128 read on 2026-12-30, five had their first run 3 or 4 seconds after,
 * one in the second before, and each its last within 6 seconds. Where no
 * workflow answers a reopening GitHub creates none, so the wait has an end.
 */
export const REOPENED_WAIT_MS = 60_000;

/** The hold of a merge whose pull request was just opened again, while GitHub lists no run it created since. */
const REOPENED_SAYS = "The pull request was opened again less than a minute ago, and GitHub lists no workflow run it started on the head since, so Owlery judges the merge again at a later read.";

/** The hold of a read that did not say what the merge is judged by, with why. */
const unread = (why: string): HeadRuns => ({ ended: false, reason: "unread", why });

/** The words of the run that did not pass, and those of what the person has GitHub do about it. */
const told = ({ name, concluded }: ReplacedRun): { run: string; again: string } =>
  concluded === null
    ? { run: `An earlier run of the workflow ${name} waits for a person's approval on the pull request's head.`, again: "Approve that run on GitHub and have it pass" }
    : { run: `An earlier run of the workflow ${name} concluded ${concluded} on the pull request's head.`, again: `Have GitHub run again each run of ${name} there that did not pass` };

/** The hold of a merge where the newer run, which passed, is of a fork's branch and the earlier of the repository's own: GitHub names no pull request of a fork by its commit, and the newer run judged another pull request than this one. */
function forkSays(replaced: ReplacedRun): string {
  const { run, again } = told(replaced);
  return `${run} The newer one, which passed, is of another repository's branch, so Owlery does not merge the pull request. ${again}, or push a new commit to the pull request's branch, and Owlery judges the merge again.`;
}

/** The hold of a merge where the pull requests of the numbers given are open on the head too. */
function sharedSays(replaced: ReplacedRun, others: readonly number[]): string {
  const { run, again } = told(replaced);
  const [named, one] = [joinedWithAnd(others.map((other) => `#${String(other)}`)), others.length === 1];
  return `${run} A newer one passed, but the pull ${one ? `request ${named} is` : `requests ${named} are`} open on the same commit, and Owlery cannot tell which of ${one ? "the two" : "them"} the earlier run judged, so it does not merge the pull request. ${again}, or close ${named}, and Owlery judges the merge again.`;
}

/** The numbers of the open pull requests whose head is `head`, but for `number`, that an answer of `gh api` for the pull requests of that commit names, or null where it is no list of pull requests, or a full page that names none, since another may stand on the next. */
export function othersOn(answer: unknown, head: string, number: number): number[] | null {
  if (!Array.isArray(answer)) return null;
  const others: number[] = [];
  for (const entry of answer as unknown[]) {
    if (!isRecord(entry) || typeof entry.number !== "number" || typeof entry.state !== "string" || !isRecord(entry.head) || typeof entry.head.sha !== "string") return null;
    if (entry.state === "open" && entry.head.sha === head && entry.number !== number) others.push(entry.number);
  }
  return others.length === 0 && answer.length >= PAGE ? null : others;
}

/** The hold of a run that did not pass where another pull request stands on `head`, asked of GitHub through the person's `gh`. */
async function sharedHold(ask: GhRead, replaced: ReplacedRun, { number, head }: { number: number; head: string }): Promise<HeadRuns> {
  const failed = (detail: string): HeadRuns => unread(`Owlery could not read which pull requests stand on the pull request's head, where an earlier run of the workflow ${replaced.name} did not pass, so it does not merge it: ${detail.replace(/\.+$/u, "")}.`);
  let text: string;
  try {
    text = await ask("api", `repos/{owner}/{repo}/commits/${encodeURIComponent(head)}/pulls?per_page=${String(PAGE)}`, []);
  } catch (error) {
    return failed(error instanceof Error ? error.message : String(error));
  }
  let answer: unknown;
  try {
    answer = JSON.parse(text) as unknown;
  } catch {
    answer = undefined;
  }
  const others = othersOn(answer, head, number);
  if (others === null) return failed("gh api printed no whole list of pull requests Owlery reads");
  return others.length === 0 ? { ended: true, why: null } : { ended: false, reason: "failed", why: sharedSays(replaced, others) };
}

/**
 * What of the workflow runs of `head` holds the merge of the pull request
 * `number`, from one read of them and from the reviews' read, which gives when
 * the base was last changed (`merge-reviews.ts`). In this order: what
 * `headRunsOf` holds; a base changed later than GitHub created a run that a
 * pull request's event started; a reopening less than `REOPENED_WAIT_MS` from
 * `now`, the Mac's clock, where the head has runs of a pull request's event
 * and none GitHub created since; and an older run that did not pass, where the
 * newer is of a fork's branch, or where GitHub names another open pull request
 * whose head is `head`. Where the reviews hold the merge themselves, which is
 * judged before the runs, their read says nothing of the base here. A clock
 * that stands further from GitHub's than that wait makes no merge wait.
 */
export async function runsForMerge(ask: GhRead, { runs, replaced, begun }: RunsRead, reviews: MergeReviews, at: { number: number; head: string }, now: number = Date.now()): Promise<HeadRuns> {
  if (!runs.ended) return runs;
  const rebasedAt = reviews.holds ? undefined : reviews.rebasedAt;
  if (rebasedAt !== undefined) {
    if (begun.some((created) => created !== null && created < rebasedAt)) return { ended: false, reason: "base", why: REBASED_SAYS };
    if (begun.includes(null)) return unread("Owlery could not read when GitHub started the workflow runs of the pull request's head, and the pull request's base was changed, so it does not merge it: gh api printed a run with no time.");
  }
  const reopenedAt = reviews.holds ? undefined : reviews.reopenedAt;
  if (reopenedAt !== undefined && Math.abs(now - reopenedAt) < REOPENED_WAIT_MS && begun.length > 0 && !begun.some((created) => created !== null && created >= reopenedAt)) return { ended: false, reason: "running", why: REOPENED_SAYS };
  const byFork = replaced.find((run) => run.byFork);
  if (byFork !== undefined) return { ended: false, reason: "failed", why: forkSays(byFork) };
  const [first] = replaced;
  return first === undefined ? runs : sharedHold(ask, first, at);
}
