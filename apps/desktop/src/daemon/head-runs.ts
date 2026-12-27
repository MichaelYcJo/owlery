// The runs of GitHub's Actions on a pull request's head (`frame/design.md` H3
// of #918): whether the newest run of each workflow has ended and passed.
// `statusCheckRollup` lists the checks a run has listed so far, so a run that
// has listed none of its jobs yet is in no list of checks; the runs are read
// apart, through the person's `gh` in a work item's worktree, with one `gh
// api` of the runs of the commit. `headRunsOf` decides from the answer alone;
// `readHeadRuns` makes the call, never throws, and stores nothing.
// `runUnended` makes the same call to say whether a run of the head has still
// to end, for a check GitHub does not list (`merge-holds.ts`), and
// `readRunUnended` for the turn of a base, whose holder lists no check (#1903).
import type { GhRead } from "./check-output";

/** How many runs one page of the answer holds at most. */
const PAGE = 100;

/** The states of a run that has ended and passed its workflow: it is `completed`, and concluded as one of these. */
const PASSING: ReadonlySet<unknown> = new Set(["success", "neutral", "skipped"]);

/** Whether every run read has ended and passed, or the first that holds the merge, with why: it `running`, it ended without passing (`failed`), one GitHub starts only once a person approved it among those, marked `approval`, or the answer `unread`. */
export type HeadRuns = { ended: true; why: null } | { ended: false; why: string; reason: "running" | "failed" | "unread"; approval?: true };

/** Why a merge waits where GitHub waits for a person's approval of what `named` names, as "The workflow check", and what ends that. */
export const approvalSays = (named: string): string => `${named} has not judged the pull request's head, since GitHub waits for an approval of it, so Owlery does not merge the pull request until it has passed there. Give that approval on GitHub, and Owlery judges the merge again.`;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** One run of the answer, with what the decision reads of it. */
interface Run {
  id: number;
  key: string;
  name: string;
  status: string;
  conclusion: string | null;
  /** When the run's last attempt began, as milliseconds, so a rerun of an earlier run is the newest. */
  at: number;
}

/** A run as the answer gives it, or null where it lacks a field the decision reads. */
function runOf(entry: unknown): Run | null {
  if (!isRecord(entry) || typeof entry.id !== "number" || typeof entry.status !== "string") return null;
  const workflow = typeof entry.workflow_id === "number" ? String(entry.workflow_id) : null;
  if (workflow === null || typeof entry.event !== "string") return null;
  const started = [entry.run_started_at, entry.created_at].map((value) => (typeof value === "string" ? Date.parse(value) : Number.NaN)).find((value) => !Number.isNaN(value));
  return { id: entry.id, key: `${workflow} ${entry.event}`, name: typeof entry.name === "string" && entry.name !== "" ? entry.name : `workflow ${workflow}`, status: entry.status, conclusion: typeof entry.conclusion === "string" ? entry.conclusion : null, at: started ?? 0 };
}

/**
 * Whether the runs an answer of `gh api repos/{owner}/{repo}/actions/runs?head_sha=<head>`
 * lists have ended and passed. Of the runs of one workflow for one event,
 * only the one whose last attempt began last is read, the run created last
 * where two began together. A run has ended and passed where it is
 * `completed` and its conclusion is `success`, `neutral` or `skipped`. It
 * holds the merge where a run read has not, naming the workflow, its status
 * and its conclusion, and before any other the one whose status or conclusion
 * is `action_required`, which GitHub starts only once a person approved it
 * (H1 of #2016). A run that is `waiting` counts as one that runs, since GitHub
 * gives that status to a wait for a timer too, which ends by itself. It holds
 * it too where the answer lists fewer runs than its
 * `total_count` says stand, and where it is no list of runs.
 */
export function headRunsOf(answer: unknown): HeadRuns {
  const unread = (detail: string): HeadRuns => ({ ended: false, reason: "unread", why: `Owlery could not read the workflow runs of the pull request's head, so it does not merge it: ${detail}.` });
  if (!isRecord(answer) || !Array.isArray(answer.workflow_runs) || typeof answer.total_count !== "number") return unread("gh api printed no runs Owlery reads");
  const runs: Run[] = [];
  for (const entry of answer.workflow_runs as unknown[]) {
    const run = runOf(entry);
    if (run === null) return unread("gh api printed a run with no id, workflow, event or status");
    runs.push(run);
  }
  if (answer.total_count > runs.length) return unread(`GitHub lists ${String(answer.total_count)} runs of the head and gave ${String(runs.length)}`);
  const newest = new Map<string, Run>();
  for (const run of runs) {
    const kept = newest.get(run.key);
    if (kept === undefined || run.at > kept.at || (run.at === kept.at && run.id > kept.id)) newest.set(run.key, run);
  }
  const approved = [...newest.values()].find(({ status, conclusion }) => status === "action_required" || conclusion === "action_required");
  if (approved !== undefined) return { ended: false, reason: "failed", approval: true, why: approvalSays(`The workflow ${approved.name}`) };
  for (const run of newest.values()) {
    if (run.status !== "completed") return { ended: false, reason: "running", why: `The workflow ${run.name} is ${run.status} on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.` };
    if (!PASSING.has(run.conclusion)) return { ended: false, reason: "failed", why: `The workflow ${run.name} concluded ${run.conclusion ?? "with none"} on the pull request's head, so Owlery does not merge it until that workflow passes there.` };
  }
  return { ended: true, why: null };
}

/** What `gh api` prints of the runs of GitHub's Actions on `head`, the newest page of them. It throws where the call fails. */
const runsText = (read: GhRead, head: string): Promise<string> => read("api", `repos/{owner}/{repo}/actions/runs?head_sha=${encodeURIComponent(head)}&per_page=${String(PAGE)}`, []);

/** Whether a workflow run of `head` has not ended, whichever workflow and attempt it is of: a run listed with a status other than `completed`. Null where the call fails and where the answer is no whole list of runs, since neither says. */
export async function runUnended(read: GhRead, head: string): Promise<boolean | null> {
  try {
    const answer = JSON.parse(await runsText(read, head)) as unknown;
    if (!isRecord(answer) || !Array.isArray(answer.workflow_runs) || typeof answer.total_count !== "number" || answer.total_count > answer.workflow_runs.length) return null;
    const runs = answer.workflow_runs as unknown[];
    return runs.every(isRecord) ? runs.some(({ status }) => status !== "completed") : null;
  } catch {
    return null;
  }
}

/** Whether a workflow run of `head` has not ended (`runUnended`), an answer that does not say counting as such a run. */
export const readRunUnended = async (read: GhRead, head: string): Promise<boolean> => (await runUnended(read, head)) ?? true;

/** Reads the runs of GitHub's Actions on `head` through the person's `gh`, and judges them (`headRunsOf`). A call that fails gives a hold with its sentence. */
export async function readHeadRuns(read: GhRead, head: string): Promise<HeadRuns> {
  let text: string;
  try {
    text = await runsText(read, head);
  } catch (error) {
    return { ended: false, reason: "unread", why: `Owlery could not read the workflow runs of the pull request's head, so it does not merge it: ${error instanceof Error ? error.message : String(error)}.` };
  }
  let answer: unknown;
  try {
    answer = JSON.parse(text) as unknown;
  } catch {
    answer = undefined;
  }
  return headRunsOf(answer);
}

/** The sentence of a workflow run of `head` that GitHub starts only once a person approved it, or null where none is, or where the call says nothing. It lists no check, or one that does not end, so a merge that waits for a check asks for it. */
export async function readApproval(read: GhRead, head: string): Promise<string | null> {
  const runs = await readHeadRuns(read, head);
  return !runs.ended && runs.approval === true ? runs.why : null;
}
