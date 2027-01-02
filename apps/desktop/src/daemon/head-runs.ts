// The runs of GitHub's Actions on a pull request's head, and the one judgment
// of which of them ended and passed, for two readers: a merge of Owlery's
// (`headRunsOf`, `frame/design.md` H3 of #918), which `merge-runs.ts` goes on
// from with what else the read says (`RunsRead`, H3 of #2128), and what Owlery
// says of the pull request's checks (`runChecksOf`, H2 of #2128), which
// `run-checks.ts` puts into its list. `statusCheckRollup` lists the checks a
// run has listed so far: GitHub lists a job that needs another only once that
// one has ended, and none of a run it could not start. So the runs are read apart, through the
// person's `gh` for a work item's worktree, with one `gh api` of the runs of
// the commit. Each decides from the answer alone; `readRuns` makes the call for
// them, never throws, and stores nothing.
// `runUnended` makes the same call to say whether a run of the head has still
// to end, for a check GitHub does not list (`merge-holds.ts`), and
// `readRunUnended` for the turn of a base, whose holder lists no check (#1903).
// The answer also says how often GitHub ran each workflow (`workflow-attempts.ts`,
// H6 of #724).
import type { PullRequestCheck, WorkflowAttempts } from "../shared/protocol-github";
import type { GhRead } from "./check-output";
import { attemptOf, attemptsAt } from "./workflow-attempts";

/** How many runs one page of the answer holds at most. */
const PAGE = 100;

/** The states of a run that has ended and passed its workflow: it is `completed`, and concluded as one of these. */
const PASSING: ReadonlySet<unknown> = new Set(["success", "neutral", "skipped"]);

/** Whether nothing of the head's runs holds the merge, or the first that does, with why: one `running`, which ends by itself; one that ended without passing (`failed`), one GitHub starts only once a person approved it among those, marked `approval`; a base changed after GitHub had started runs of the head (`base`, `merge-runs.ts#runsForMerge`); or an answer `unread`. */
export type HeadRuns = { ended: true; why: null } | { ended: false; why: string; reason: "running" | "failed" | "base" | "unread"; approval?: true };

/** What the sentence of a workflow that waits for an approval holds, by which it is told from another hold on a check (`merge-holds.ts#Approvals`). */
const APPROVAL_SAYS = "since GitHub waits for an approval of it";

/** Whether a hold says that a workflow waits for an approval. */
export const saysApproval = (held: string): boolean => held.includes(APPROVAL_SAYS);

/** Why a merge waits where GitHub waits for a person's approval of the workflow named, and what ends that. */
export const approvalSays = (workflow: string): string => `The workflow ${workflow} has not judged the pull request's head, ${APPROVAL_SAYS}, so Owlery does not merge the pull request until it has passed there. Give that approval on GitHub, and Owlery judges the merge again.`;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A time as GitHub gives it, as milliseconds, or null where it is none. */
export function timeOf(value: unknown): number | null {
  const time = typeof value === "string" ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? null : time;
}

/** One run of the answer, with what the decision reads of it. */
interface Run {
  id: number;
  key: string;
  /** Whether the run counts for a pull request of the head (`counts`). */
  counted: boolean;
  /** Whether a pull request's event started it: `pull_request`, `pull_request_target` or an event of its reviews. */
  pulled: boolean;
  /** Whether GitHub names the repository itself as the one the run's branch stands in, and not a fork, nor none, as once a fork was deleted. */
  own: boolean;
  name: string;
  status: string;
  conclusion: string | null;
  /** When the run's last attempt began, as milliseconds, so a rerun of an earlier run is the newest. */
  at: number;
  /** When GitHub created the run, as milliseconds, whatever attempt it is at, or null where it gives no time. */
  created: number | null;
  /** When its last attempt began, as GitHub gives it, or null where it gives none. */
  startedAt: string | null;
  /** The run's address on GitHub, or null where GitHub gives none. */
  link: string | null;
  /** Which attempt of the run the answer gives, its newest, or null where it gives none. */
  attempt: number | null;
}

/** A run as the answer gives it, or null where it lacks a field the decision reads. */
function runOf(entry: unknown): Run | null {
  if (!isRecord(entry) || typeof entry.id !== "number" || typeof entry.status !== "string") return null;
  const workflow = typeof entry.workflow_id === "number" ? String(entry.workflow_id) : null;
  if (workflow === null || typeof entry.event !== "string") return null;
  const [started = null, created = null] = [entry.run_started_at, entry.created_at].map(timeOf);
  const [repository, from] = [entry.repository, entry.head_repository].map((value) => (isRecord(value) && typeof value.id === "number" ? value.id : null));
  return { id: entry.id, key: `${workflow} ${entry.event}`, counted: counts({ event: entry.event, path: entry.path }), pulled: entry.event.startsWith("pull_request"), own: from !== null && from === repository, name: typeof entry.name === "string" && entry.name !== "" ? entry.name : `workflow ${workflow}`, status: entry.status, conclusion: typeof entry.conclusion === "string" ? entry.conclusion : null, at: started ?? created ?? 0, created, startedAt: typeof entry.run_started_at === "string" ? entry.run_started_at : null, link: typeof entry.html_url === "string" ? entry.html_url : null, attempt: attemptOf(entry.run_attempt) };
}

/** The events that start a run whose jobs GitHub shows on the commit and leaves out of a pull request's checks: a person's hand, a call of GitHub's API and a schedule. */
const BESIDE: ReadonlySet<string> = new Set(["workflow_dispatch", "repository_dispatch", "schedule"]);

/**
 * Whether a run of the head counts for its pull request, wherever Owlery says
 * how the checks stand and wherever it merges, as GitHub counts it: the jobs of
 * a run of `BESIDE` stand in no list of the pull request's checks, and hold no
 * merge on GitHub. Of the runs GitHub makes itself (`dynamic`), it lists the
 * ones of code scanning alone, told by their `path`, and not a review or a
 * session of its agent. A run of any other event counts, one GitHub adds later
 * among them, and so does one made by GitHub whose `path` it does not give,
 * since a merge that waits for nothing costs less than one that did not wait.
 */
const counts = ({ event, path }: { event: string; path: unknown }): boolean => !BESIDE.has(event) && (event !== "dynamic" || typeof path !== "string" || path.startsWith("dynamic/github-code-scanning/"));

/** The runs an answer of `gh api` lists that count for a pull request (`counts`), or, as text, why Owlery does not read it: it is no list of runs, a run of it lacks a field the decision reads, or it lists fewer runs than its `total_count` says stand. */
function runsIn(answer: unknown): Run[] | string {
  if (!isRecord(answer) || !Array.isArray(answer.workflow_runs) || typeof answer.total_count !== "number") return "gh api printed no runs Owlery reads";
  const runs: Run[] = [];
  for (const entry of answer.workflow_runs as unknown[]) {
    const run = runOf(entry);
    if (run === null) return "gh api printed a run with no id, workflow, event or status";
    runs.push(run);
  }
  return answer.total_count > runs.length ? `GitHub lists ${String(answer.total_count)} runs of the head and gave ${String(runs.length)}` : runs.filter(({ counted }) => counted);
}

/** Of the runs of each workflow for each event, the one whose last attempt began last, the run created last where two began together. */
function newestOf(runs: readonly Run[]): Run[] {
  const newest = new Map<string, Run>();
  for (const run of runs) {
    const kept = newest.get(run.key);
    if (kept === undefined || run.at > kept.at || (run.at === kept.at && run.id > kept.id)) newest.set(run.key, run);
  }
  return [...newest.values()];
}

/** Whether GitHub starts the run only once a person approved it. */
const waitsForApproval = ({ status, conclusion }: Run): boolean => status === "action_required" || conclusion === "action_required";

/** Whether the run has ended without passing its workflow. */
const failed = ({ status, conclusion }: Run): boolean => status === "completed" && !PASSING.has(conclusion);

/** The hold of a merge where the runs were not read, with why. */
const unreadSays = (detail: string): HeadRuns => ({ ended: false, reason: "unread", why: `Owlery could not read the workflow runs of the pull request's head, so it does not merge it: ${detail}.` });

/**
 * Whether the runs an answer of `gh api repos/{owner}/{repo}/actions/runs?head_sha=<head>`
 * let a merge go, of those that count for a pull request (`counts`). Of the
 * runs of one workflow for one event, the newest is the one whose last attempt
 * began last, the run created last where two began together. It holds the merge until it has ended and passed: it is
 * `completed` and its conclusion is `success`, `neutral` or `skipped`. The
 * sentence names the workflow, its status and its conclusion, and before any
 * other the one whose status or conclusion is `action_required`, which GitHub
 * starts only once a person approved it (H1 of #2016). A run that is `waiting`
 * counts as one that runs, since GitHub gives that status to a wait for a
 * timer too, which ends by itself. An older run holds the merge while it still
 * runs, after every newest one passed, since two pull requests on one commit
 * share its runs and the older can be this one's own (H3 of #2128). What an
 * older one that ended without passing means, `merge-runs.ts` judges. An answer
 * holds the merge too where it lists fewer runs than its `total_count` says
 * stand, and where it is no list of runs.
 */
export function headRunsOf(answer: unknown): HeadRuns {
  const runs = runsIn(answer);
  if (typeof runs === "string") return unreadSays(runs);
  const newest = newestOf(runs);
  const approved = newest.find(waitsForApproval);
  if (approved !== undefined) return { ended: false, reason: "failed", approval: true, why: approvalSays(approved.name) };
  for (const run of newest) {
    if (run.status !== "completed") return { ended: false, reason: "running", why: `The workflow ${run.name} is ${run.status} on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.` };
    if (failed(run)) return { ended: false, reason: "failed", why: `The workflow ${run.name} concluded ${run.conclusion ?? "with none"} on the pull request's head, so Owlery does not merge it until that workflow passes there.` };
  }
  const older = runs.find((run) => run.status !== "completed" && !waitsForApproval(run));
  if (older !== undefined) return { ended: false, reason: "running", why: `An earlier run of the workflow ${older.name} is still ${older.status} on the pull request's head beside a newer one that passed, and it can be this pull request's own, so Owlery judges the merge again once it has ended. Where it hangs, cancel it on GitHub.` };
  return { ended: true, why: null };
}

/** A run that ended without passing, or that waits for a person's approval, while a newer one of its workflow for the same event passed. */
export interface ReplacedRun {
  name: string;
  /** What it concluded, as a sentence says it after "concluded", or null where it waits for an approval. */
  concluded: string | null;
  /** Whether it is of a branch of the repository itself and the newer one of none, as a fork's, so the newer judged another pull request. */
  byFork: boolean;
}

/** The runs of an answer that a newer one of their workflow and event stands before and that did not pass, as GitHub lists them (H3 of #2128). */
function replacedOf(runs: readonly Run[]): ReplacedRun[] {
  const newest = new Map(newestOf(runs).map((run) => [run.key, run]));
  return runs.flatMap((run) => {
    const newer = newest.get(run.key);
    if (newer === undefined || newer === run || !(failed(run) || waitsForApproval(run))) return [];
    return [{ name: run.name, concluded: waitsForApproval(run) ? null : (run.conclusion ?? "with none"), byFork: run.own && !newer.own }];
  });
}

/**
 * The workflow runs of an answer (`headRunsOf`) that Owlery counts among the
 * pull request's checks (H2 of #2128), each as a check of that list, or null
 * where the answer does not read. A run that has not ended is a check that
 * runs, whichever of its workflow it is, since a job GitHub has not listed may
 * still come of it. The newest run of a workflow for an event that ended
 * without passing is a check that failed; an older one is not, since the newer
 * took its place. A run that waits for a person's approval is neither. The
 * check has the workflow's name, the run's address and the time its last
 * attempt began, which tells a run that failed again from its earlier attempt
 * at the same address.
 */
export function runChecksOf(answer: unknown): PullRequestCheck[] | null {
  const runs = runsIn(answer);
  if (typeof runs === "string") return null;
  const newest = new Set(newestOf(runs));
  return runs.flatMap((run): PullRequestCheck[] => {
    const state = waitsForApproval(run) ? null : run.status !== "completed" ? "pending" : newest.has(run) && failed(run) ? "failed" : null;
    return state === null ? [] : [{ name: run.name, state, link: run.link, ...(run.startedAt === null ? {} : { startedAt: run.startedAt }) }];
  });
}

/** What `gh api` prints of the runs of GitHub's Actions on `head`, the newest page of them. It throws where the call fails. */
const runsText = (read: GhRead, head: string): Promise<string> => read("api", `repos/{owner}/{repo}/actions/runs?head_sha=${encodeURIComponent(head)}&per_page=${String(PAGE)}`, []);

/** Whether a workflow run of `head` that counts for a pull request (`counts`) has not ended, whichever workflow and attempt it is of: a run listed with a status other than `completed`. Null where the call fails and where the answer is no whole list of runs, since neither says. */
export async function runUnended(read: GhRead, head: string): Promise<boolean | null> {
  try {
    const runs = runsIn(JSON.parse(await runsText(read, head)) as unknown);
    return typeof runs === "string" ? null : runs.some(({ status }) => status !== "completed");
  } catch {
    return null;
  }
}

/** Whether a workflow run of `head` has not ended (`runUnended`), an answer that does not say counting as such a run. */
export const readRunUnended = async (read: GhRead, head: string): Promise<boolean> => (await runUnended(read, head)) ?? true;

/** One read of the runs of a head, judged for a merge (`headRunsOf`) and as the checks they count for (`runChecksOf`), with what a merge judges beside the runs (`merge-runs.ts#runsForMerge`). */
export interface RunsRead {
  runs: HeadRuns;
  checks: PullRequestCheck[] | null;
  /** The older runs that did not pass (`ReplacedRun`), none where the answer did not read. */
  replaced: readonly ReplacedRun[];
  /** When GitHub created each run that a pull request's event started, as milliseconds, or null where it gives no time of one; none where the answer did not read. */
  begun: readonly (number | null)[];
  /** The workflows GitHub ran more than once at the head (`workflow-attempts.ts#attemptsAt`), none where the answer did not read. */
  attempts: readonly WorkflowAttempts[];
}

/** Reads the runs of GitHub's Actions on `head` through the person's `gh`, with one call. A call that fails gives a hold with its sentence, and no checks. */
export async function readRuns(read: GhRead, head: string): Promise<RunsRead> {
  let text: string;
  try {
    text = await runsText(read, head);
  } catch (error) {
    return { runs: unreadSays(error instanceof Error ? error.message : String(error)), checks: null, replaced: [], begun: [], attempts: [] };
  }
  let answer: unknown;
  try {
    answer = JSON.parse(text) as unknown;
  } catch {
    answer = undefined;
  }
  const listed = runsIn(answer);
  const runs = typeof listed === "string" ? [] : listed;
  return { runs: headRunsOf(answer), checks: runChecksOf(answer), replaced: replacedOf(runs), begun: runs.filter(({ pulled }) => pulled).map(({ created }) => created), attempts: attemptsAt(head, runs) };
}

/** The runs of `head` as `headRunsOf` judges them, for a read that asks for a wait for an approval and merges nothing. */
export const readHeadRuns = async (read: GhRead, head: string): Promise<HeadRuns> => (await readRuns(read, head)).runs;
