// The reading of a pull request's checks: what `gh pr view` gives in its
// `statusCheckRollup`, the events of the workflow runs of its head that
// `gh api graphql` gives, the entries that count, the checks they make and the
// pull request's one state of them, and whether the head is inspected
// (`github.ts#viewPullRequest` wires them). This module reads no stored state
// and writes none.
import type { PullRequest, PullRequestCheck } from "../shared/protocol-github";
import { INSPECTION_CHECK } from "./chain/pull-request";
import { repositoryOf } from "./check-output";
import { isRecord, json } from "./json-values";
import { NONE_UNPLACED, type Unplaced, waitingForRerun } from "./unplaced-checks";

/** How many of a pull request's checks the daemon keeps and sends. */
export const CHECKS_KEPT = 50;

/** The states of a status context that is still pending. */
const PENDING_CONTEXTS: ReadonlySet<unknown> = new Set(["PENDING", "EXPECTED"]);

/** A text value, or null where the value is none. */
const textOr = (value: unknown): string | null => (typeof value === "string" ? value : null);

/** The state of a completed check run for each conclusion that has one of its own; every other conclusion, and none, fails it. */
const CONCLUDED: Readonly<Record<string, PullRequestCheck["state"]>> = { SUCCESS: "passed", NEUTRAL: "neutral", SKIPPED: "skipped" };

/** An entry's `startedAt` as `gh` printed it, as the field of a check (`PullRequestCheck`), or no field where the entry gives none as text. */
const startOf = (entry: Record<string, unknown>): Pick<PullRequestCheck, "startedAt"> => (typeof entry.startedAt === "string" ? { startedAt: entry.startedAt } : {});

/**
 * One entry of a `statusCheckRollup` as a check, `place` being its place in
 * the list from 1. A `CheckRun` is named by its `name` and links to its
 * `detailsUrl`; it is pending until its `status` is `COMPLETED`, then passed
 * for the conclusion `SUCCESS`, neutral for `NEUTRAL`, a run that ran and gave
 * no verdict, skipped for `SKIPPED`, a job GitHub left out and that ran
 * nothing, and failed for every other. A `StatusContext` is named by its `context` and links to its
 * `targetUrl`; it is pending for the state `PENDING` or `EXPECTED`, passed
 * for `SUCCESS`, and failed for every other. Each of the two takes its
 * `startedAt` as printed (`startOf`), which for a `StatusContext` is when its
 * newest status was posted. An entry that is neither, or
 * lacks its name or its status or state, is a failed check named by its
 * place, with no link and no start.
 */
function checkOf(entry: unknown, place: number): PullRequestCheck {
  if (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" && typeof entry.status === "string") {
    return { name: entry.name, state: entry.status !== "COMPLETED" ? "pending" : (CONCLUDED[String(entry.conclusion)] ?? "failed"), link: textOr(entry.detailsUrl), ...startOf(entry) };
  }
  if (isRecord(entry) && entry.__typename === "StatusContext" && typeof entry.context === "string" && typeof entry.state === "string") {
    return { name: entry.context, state: PENDING_CONTEXTS.has(entry.state) ? "pending" : entry.state === "SUCCESS" ? "passed" : "failed", link: textOr(entry.targetUrl), ...startOf(entry) };
  }
  return { name: `Check ${String(place)}`, state: "failed", link: null };
}

/**
 * When a check run began, as milliseconds, or `Infinity` where it has not
 * begun: `gh` prints no `startedAt`, or the zero date of a run that waits for
 * a runner, until the run starts, and such a run is newer than every run
 * that began.
 */
function startedAt(entry: Record<string, unknown>): number {
  const at = typeof entry.startedAt === "string" ? Date.parse(entry.startedAt) : Number.NaN;
  return Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? Number.POSITIVE_INFINITY : at;
}

/**
 * The entries of a `statusCheckRollup` that count, each with its place in the
 * list from 1: of the `CheckRun` entries that hold one `name`, one
 * `workflowName` and one event of their workflow run, an empty or absent
 * `workflowName` counting as one value, only the run that began last, the
 * one listed later where two began together (`frame/design.md` H2 of #918).
 * A rerun of a check by a later run of its workflow for the same event
 * replaces the run it reran, and the list of a head holds both; a run of
 * that workflow for another event, as a `push` run beside a `pull_request`
 * run, replaces none. An entry's event is the one `events` gives for the id
 * of the check run its `detailsUrl` ends in, an Actions job's address or the
 * check run's own, as `readCheckEvents` reads them. Where `events` gives no
 * event for one run of a check, no run of that check is dropped. Every other
 * entry stays, in the order GitHub lists them.
 */
export function newestRuns(rollup: readonly unknown[], events: ReadonlyMap<string, string>): { entry: unknown; place: number }[] {
  /** The check a `CheckRun` entry is a run of, by its name and its workflow's, or null for an entry that is none. */
  const checkOfRun = (entry: unknown): string | null => (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" ? JSON.stringify([entry.name, typeof entry.workflowName === "string" ? entry.workflowName : ""]) : null);
  /** The event of the workflow run of a `CheckRun` entry, by the id its address ends in, or undefined where `events` gives none. */
  const eventOf = (entry: unknown): string | undefined => {
    const url = isRecord(entry) ? entry.detailsUrl : undefined;
    const id = typeof url === "string" ? /\/(?:actions\/runs\/\d+\/job|runs)\/(\d+)(?:[/?#]|$)/u.exec(url)?.[1] : undefined;
    return id === undefined ? undefined : events.get(id);
  };
  const unread = new Set(rollup.flatMap((entry) => (eventOf(entry) === undefined ? [checkOfRun(entry)] : [])));
  /** The key of the runs of one check for one event, or null for an entry that stays whatever stands beside it. */
  const keyOf = (entry: unknown): string | null => {
    const check = checkOfRun(entry);
    return check === null || unread.has(check) ? null : JSON.stringify([check, eventOf(entry)]);
  };
  const newest = new Map<string, number>();
  rollup.forEach((entry, index) => {
    const key = keyOf(entry);
    if (key === null) return;
    const kept = newest.get(key);
    if (kept === undefined || startedAt(entry as Record<string, unknown>) >= startedAt(rollup[kept] as Record<string, unknown>)) newest.set(key, index);
  });
  return rollup.flatMap((entry, index) => {
    const key = keyOf(entry);
    return key === null || newest.get(key) === index ? [{ entry, place: index + 1 }] : [];
  });
}

/** The order the kept checks are listed in: the failed ones first, so the first the line names is among the kept, then the pending ones, then the neutral ones and the skipped ones, so the line's count of each is whole wherever the failed, pending, neutral and skipped ones number 50 or fewer. */
const LISTED_FIRST: Record<PullRequestCheck["state"], number> = { failed: 0, pending: 1, neutral: 2, skipped: 3, passed: 4 };

/**
 * A pull request's checks, as `gh pr view` gives them in its
 * `statusCheckRollup`, with the events of their workflow runs `events` gives
 * (`newestRuns`): each entry `newestRuns` keeps read by `checkOf`, and read
 * pending where it reads failed and `unplaced-checks.ts#waitingForRerun`
 * names it for the jobs `unplaced` gives, which no runner took; the
 * result `none` where the list is empty, `failed` where one check failed, `pending` where
 * none failed and one is pending, and `passed` otherwise, a neutral or a
 * skipped check counting with the passed ones. `CHECKS_KEPT` of them are kept,
 * the failed ones first, then the pending, the neutral, the skipped and the
 * passed ones, each kind in the order GitHub lists them, with the count of
 * them all.
 */
export function checksOf(rollup: readonly unknown[], events: ReadonlyMap<string, string>, unplaced: Unplaced = NONE_UNPLACED): Pick<PullRequest, "checks" | "list" | "listCount"> {
  const kept = newestRuns(rollup, events);
  const waiting = waitingForRerun(kept.map(({ entry }) => entry), unplaced);
  const all = kept.map(({ entry, place }): PullRequestCheck => {
    const check = checkOf(entry, place);
    return check.state === "failed" && waiting.has(entry) ? { ...check, state: "pending" } : check;
  });
  const has = (state: PullRequestCheck["state"]): boolean => all.some((check) => check.state === state);
  const checks = all.length === 0 ? "none" : has("failed") ? "failed" : has("pending") ? "pending" : "passed";
  const list = all.map((check, index) => ({ check, index })).sort((a, b) => LISTED_FIRST[a.check.state] - LISTED_FIRST[b.check.state] || a.index - b.index);
  return { checks, list: list.slice(0, CHECKS_KEPT).map(({ check }) => check), listCount: all.length };
}


/**
 * Whether the newest run of the check `INSPECTION_CHECK` in a
 * `statusCheckRollup`, read by its name alone, completed as `SUCCESS`, or a
 * status context of that name is `SUCCESS`. Owlery's check posts `inspection`
 * itself, and GitHub files the posted run under the check suite of one of the
 * head's workflow runs, so two posts at one head can stand under two workflow
 * names and two events, and where `readCheckEvents` reads no event
 * `newestRuns` keeps every run of a check. The newest post is the verdict,
 * whichever of those GitHub files it under: the run that began last, the one
 * listed later where two began together, a run that has not begun being newer
 * than every run that has (`startedAt`). A run that concluded `NEUTRAL`,
 * `SKIPPED` or `FAILURE` after an earlier one concluded `SUCCESS` leaves the
 * head not inspected (`frame/design.md` H2 of #918).
 */
export function inspectedIn(rollup: readonly unknown[]): boolean {
  const newest = rollup.reduce<Record<string, unknown> | undefined>((kept, entry) => (isRecord(entry) && entry.__typename === "CheckRun" && entry.name === INSPECTION_CHECK && (kept === undefined || startedAt(entry) >= startedAt(kept)) ? entry : kept), undefined);
  return (newest?.status === "COMPLETED" && newest.conclusion === "SUCCESS") || rollup.some((entry) => isRecord(entry) && entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK && entry.state === "SUCCESS");
}


/**
 * The event of the workflow run of each check run of a pull request's head,
 * keyed by the check run's id, read where two check runs of the
 * `statusCheckRollup` share a name, the one place an event decides which run
 * counts (`newestRuns`), through one `gh api graphql` of the head's check
 * suites, which `graphql` runs with the arguments given (`github.ts#ghCall`),
 * in the pull request's repository. A call that fails, or an answer
 * that does not read, gives no event, and no run of such a check is dropped.
 */
export async function readCheckEvents(graphql: (args: readonly string[]) => Promise<string>, url: string, head: string, rollup: readonly unknown[]): Promise<ReadonlyMap<string, string>> {
  const events = new Map<string, string>();
  const names = rollup.flatMap((entry) => (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" ? [entry.name] : []));
  if (new Set(names).size < names.length) {
    /** The value at the path of keys, or undefined where a step of it is no record. */
    const at = (from: unknown, ...path: string[]): unknown => path.reduce<unknown>((step, key) => (isRecord(step) ? step[key] : undefined), from);
    try {
      const { host, owner, name } = repositoryOf(url);
      const query = "query($owner:String!,$name:String!,$oid:GitObjectID!){repository(owner:$owner,name:$name){object(oid:$oid){...on Commit{checkSuites(first:100){nodes{workflowRun{event} checkRuns(first:100){nodes{databaseId}}}}}}}}";
      const suites = at(json(await graphql(["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-f", `oid=${head}`, "-f", `query=${query}`])), "data", "repository", "object", "checkSuites", "nodes");
      for (const suite of Array.isArray(suites) ? suites : []) {
        const event = at(suite, "workflowRun", "event");
        const runs = at(suite, "checkRuns", "nodes");
        if (typeof event !== "string" || !Array.isArray(runs)) continue;
        for (const id of runs.map((run) => at(run, "databaseId"))) if (typeof id === "number") events.set(String(id), event);
      }
    } catch {
      // No event is read, and `newestRuns` drops no run of a check whose event it lacks.
    }
  }
  return events;
}
