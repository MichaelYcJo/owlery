// The state of the check a repository names in `Test runner`
// (`test-runner.ts`) at a pull request's head, from the `statusCheckRollup`
// that one `gh pr view` gives with that head: which entries of the list are
// read, and the one state they make, of which `passed` alone lets a merge
// through. It reads the entries on its own and not as the pull request's
// checks are read (`pull-request-checks.ts#newestRuns`), which keeps one of
// two jobs of one workflow run that share a name: a job dropped there may be
// the one that failed. This module reads no stored state and writes none.
import type { TestRunnerCheck } from "../shared/protocol-github";
import { isRecord } from "./json-values";
import { PENDING_CONTEXTS, readHeadSuites, startedAt } from "./pull-request-checks";
import { NONE_UNPLACED, type Unplaced, jobOf, waitingForRerun } from "./unplaced-checks";

/** The workflow and the event of the run of each check run of a head, one text for each pair, by the check run's id. */
export type RunnerRuns = ReadonlyMap<string, string>;

/** The name GitHub lists an entry under: a check run's `name` or a commit status's `context`. */
const nameOf = (entry: unknown): unknown => (isRecord(entry) ? (entry.__typename === "StatusContext" ? entry.context : entry.name) : undefined);

/**
 * The entries of the check `name` that are read: each whose name equals it
 * byte for byte, less each one a rerun replaced. Every entry of a workflow
 * run is replaced where another run of the same workflow and the same event
 * holds an entry of the name and began later, the run being the one an
 * entry's `detailsUrl` names. A run began when the first of its entries of
 * the name began, so a job of an earlier run that started late replaces
 * nothing of a later run. Two jobs of one run are both read, as is an entry
 * whose address names no run, a commit status among them. Where `runs` does
 * not give the workflow and the event of one run of the check, none is
 * replaced, so an earlier failure holds.
 */
function entriesRead(rollup: readonly unknown[], name: string, runs: RunnerRuns): unknown[] {
  const named = rollup.filter((entry) => nameOf(entry) === name).map((entry) => {
    const at = jobOf(entry);
    return { entry, run: at?.run, of: at === null ? undefined : runs.get(at.job), began: startedAt(entry as Record<string, unknown>) };
  });
  if (named.some(({ run, of }) => run !== undefined && of === undefined)) return named.map(({ entry }) => entry);
  /** When a workflow run began, by the first of the check's jobs in it to begin. */
  const runBegan = (run: string | undefined): number => Math.min(...named.filter((each) => each.run === run).map(({ began }) => began));
  // An entry that names no run has no workflow and event either, so it is equal to none that names one.
  return named.filter((one) => !named.some((other) => other.of === one.of && runBegan(other.run) > runBegan(one.run))).map(({ entry }) => entry);
}

/** The state one entry of the check gives: a check run's by its `status` and `conclusion`, a cancelled job that no runner took and whose rerun the watch still waits for (`waits`) being `pending`; a commit status's by its `state`; and `failed` for every value not named here, and for an entry that is neither. */
function stateOf(entry: unknown, waits: (entry: unknown) => boolean): Exclude<TestRunnerCheck["state"], "absent"> {
  if (!isRecord(entry)) return "failed";
  if (entry.__typename === "StatusContext") return entry.state === "SUCCESS" ? "passed" : PENDING_CONTEXTS.has(entry.state) ? "pending" : "failed";
  if (entry.__typename !== "CheckRun" || typeof entry.status !== "string") return "failed";
  if (entry.status !== "COMPLETED") return "pending";
  if (entry.conclusion === "SUCCESS") return "passed";
  if (entry.conclusion === "NEUTRAL") return "neutral";
  if (entry.conclusion === "SKIPPED") return "skipped";
  return waits(entry) ? "pending" : "failed";
}

/**
 * The state of the check `name` at the head whose `statusCheckRollup` is
 * given, with what `readRunnerRuns` read of its runs and the jobs no runner
 * took: `absent` where no entry of the name is read, and otherwise the first
 * of `failed`, `pending`, `neutral` and `skipped` that one entry gives, and
 * `passed` where every one of them passed.
 */
export function testRunnerCheckOf(rollup: readonly unknown[], name: string, runs: RunnerRuns, unplaced: Unplaced = NONE_UNPLACED): TestRunnerCheck {
  const waiting = waitingForRerun(rollup, unplaced);
  const states = entriesRead(rollup, name, runs).map((entry) => stateOf(entry, (each) => waiting.has(each) && unplaced.jobs.has(jobOf(each)?.job ?? "")));
  const state = states.length === 0 ? "absent" : ((["failed", "pending", "neutral", "skipped"] as const).find((each) => states.includes(each)) ?? "passed");
  return { name, state };
}

/**
 * The workflow and the event of each check run of a head, for
 * `testRunnerCheckOf`, read through one `gh api graphql`
 * (`pull-request-checks.ts#readHeadSuites`) only where the entries of the
 * check `name` name two workflow runs or more, the one place a rerun can
 * replace an entry. The workflow is told by its id, since two workflow files
 * can hold one name, which is all the rollup gives. A run whose workflow's id
 * or event does not read, and every run where the call fails, is left out,
 * and then no entry of the check is replaced.
 */
export async function readRunnerRuns(graphql: (args: readonly string[]) => Promise<string>, url: string, head: string, rollup: readonly unknown[], name: string): Promise<RunnerRuns> {
  const runs = new Set(rollup.flatMap((entry) => (nameOf(entry) === name ? [jobOf(entry)?.run] : [])).filter((run) => run !== undefined));
  if (runs.size < 2) return new Map();
  const suites = await readHeadSuites(graphql, url, head, "event workflow{databaseId}");
  return new Map(suites.flatMap(({ run, ids }) => (typeof run.event === "string" && isRecord(run.workflow) && typeof run.workflow.databaseId === "number" ? ids.map((id): [string, string] => [id, JSON.stringify([(run.workflow as Record<string, unknown>).databaseId, run.event])]) : [])));
}

const STATES: readonly unknown[] = ["absent", "failed", "pending", "neutral", "skipped", "passed"];

/** Whether a value is the state of the named check as the store writes it (`PullRequest.testRunner`). */
export function isTestRunnerCheck(value: unknown): value is TestRunnerCheck {
  return isRecord(value) && typeof value.name === "string" && STATES.includes(value.state);
}
