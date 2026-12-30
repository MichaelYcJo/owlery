// Waits on one pull request's checks at one commit, and ends at the first of
// these (#1371):
//
//   node scripts/checks-wait.mjs <pull request> <commit> --until <time> --check <name> [--check <name> ...] [--repo <[host/]owner/name>]
//
// <pull request> is a number or an address, as `gh pr view` takes either.
// <commit> is 7 to 40 hexadecimal characters, and it is the head where it
// prefixes the head's id. <time> is an ISO 8601 date and time with `Z` or an
// offset, and it is required: the end of the run the wait belongs to, so that
// every wait of one run ends at that run's one end. <name> is a check the wait
// stands on, by the name GitHub lists it under, a job's or a status's, and at
// least one is required, so no wait passes on a list its caller did not name:
// a workflow that GitHub never started on the commit has no run to wait for
// and no check to miss (#2128).
//
// Each read takes the pull request's head, the workflow runs GitHub lists for
// that head, the head's checks in gh's buckets, and the head again. GitHub
// makes a job that needs another only once that one has ended, so a check can
// be missing from a list whose every check passed, and the workflow run that
// has not ended is what says that one may still come (#2128). The runs are read
// before the checks, so the checks of a run read as ended are all in the list.
//
// Within one read the ends come in this order. Exit 4: the head is not
// <commit>, at either read of it. Exit 1: a check is in `fail` or `cancel`,
// named first where it concluded first; or no check is, and a workflow run
// ended without passing; or nothing is left to wait for and a named check is
// listed with no pass, since a check that was skipped judged nothing. Exit 0:
// each named check is listed with a pass, every other listed check is in `pass`
// or `skipping`, and no workflow run has still to end or waits for a person's
// approval. Otherwise the next read follows. Exit 3: <time> came
// before a read decided, and a call of gh still out is ended with the wait; the
// first line says what the last read stood on. Exit 2: the wait could not ask
// or read, and nothing is waited for. Every line goes to standard output, and
// the first opens `checks-wait:`. The command writes no file and holds no lock,
// and it calls gh from the PATH and imports nothing outside Node's own modules
// (apps/desktop/test/checks-wait.test.ts).
//
// A check's bucket is gh's, and `gh pr checks` lists the newest run of each
// check. A bucket outside gh's five ends the wait at 2 and names the value, so
// a release of gh that renames one never passes a wait. Which workflow run
// counts is this command's own rule. Of the runs of one workflow for one event,
// the one whose last attempt began last counts, as for the daemon's merges
// (apps/desktop/src/daemon/head-runs.ts), and so does each older one that still
// runs, since two pull requests can stand on one commit and the newer run may be
// the other one's.
import { spawn } from "node:child_process";

/** The buckets of `gh pr checks --json bucket`, read from `gh pr checks --help` of gh 2.92.0. */
const BUCKETS = ["pass", "fail", "pending", "skipping", "cancel"];

/** The milliseconds between two reads, which `CHECKS_WAIT_EVERY_MS` sets for a case. Each read makes four calls, so a minute holds 16 at the default, well under the token's 5000 requests an hour. */
const EVERY_MS = Number(process.env.CHECKS_WAIT_EVERY_MS ?? "") || 15_000;

/** The conclusions of a workflow run that has ended and passed. */
const PASSING = ["success", "neutral", "skipped"];

/** How many workflow runs one page of GitHub's answer holds at most. */
const RUNS_PAGE = 100;

/** How long the first read's calls may run past a bound that has already passed, so a wait started late still reads once. */
const FIRST_READ_GRACE_MS = 20_000;

/** The date-time form of `--until`: a date, a time, and `Z` or an offset. */
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;

/** An end of the wait that is no check's result, with its code. */
class Ended extends Error {
  /** @param {number} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** The wait could not ask or read. */
class Refusal extends Ended {
  /** @param {string} message */
  constructor(message) {
    super(2, message);
  }
}

/**
 * The values the arguments give, or a refusal naming what is wrong with them.
 * @param {string[]} argv
 */
function parse(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {string | undefined} */
  let until;
  /** @type {string | undefined} */
  let repo;
  /** @type {string[]} */
  const awaited = [];
  for (let at = 0; at < argv.length; at += 1) {
    const arg = argv[at];
    if (arg === "--until" || arg === "--repo" || arg === "--check") {
      const value = argv[at + 1];
      if (!value || value.startsWith("--")) throw new Refusal(`${arg} needs a value.`);
      if (arg === "--until") until = value;
      else if (arg === "--check") awaited.push(value);
      else repo = value;
      at += 1;
    } else if (arg.startsWith("--")) throw new Refusal(`${arg} is no option of this command.`);
    else positional.push(arg);
  }
  if (positional.length !== 2) throw new Refusal("It takes a pull request and a commit: node scripts/checks-wait.mjs <pull request> <commit> --until <time> --check <name>.");
  const [pull, commit] = positional;
  if (!/^[0-9a-fA-F]{7,40}$/.test(commit)) throw new Refusal(`The commit ${commit} is not 7 to 40 hexadecimal characters.`);
  if (until === undefined) throw new Refusal("--until is required: the end of the run, such as 2026-12-18T15:40:00Z.");
  if (!TIME.test(until) || Number.isNaN(Date.parse(until))) throw new Refusal(`--until ${until} is not an ISO 8601 date and time with Z or an offset.`);
  if (awaited.length === 0) throw new Refusal("--check is required, once for each check the wait stands on, by the name GitHub lists it under, such as --check check --check inspection.");
  return { pull, commit: commit.toLowerCase(), until, endsAt: Date.parse(until), repo, awaited };
}

/**
 * Runs gh with the arguments. It ends the call at `deadline` (a time in ms) and gives `{ timedOut: true }`.
 * @param {string[]} args
 * @param {number} deadline
 * @returns {Promise<{ timedOut: boolean, status: number | null, stdout: string, stderr: string }>}
 */
function gh(args, deadline) {
  return new Promise((resolve, reject) => {
    const child = spawn("gh", args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
    const timer = setTimeout(
      () => {
        timedOut = true;
        child.kill("SIGKILL");
      },
      Math.max(0, deadline - Date.now()),
    );
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(new Refusal(`gh ${args.join(" ")} could not start: ${error.message}`));
    });
    child.on("close", (status) => {
      clearTimeout(timer);
      resolve({ timedOut, status, stdout, stderr });
    });
  });
}

/** Thrown where the bound came while a call was out. */
class Bound extends Error {}

/**
 * The `--repo` arguments of a call.
 * @param {string | undefined} repo
 */
const repoArgs = (repo) => (repo === undefined ? [] : ["--repo", repo]);

/**
 * Runs one call of gh and gives what it printed, read as JSON. A call that ends otherwise than at 0, or prints no JSON, is a refusal, unless `instead` gives its answer.
 * @param {string[]} args
 * @param {number} deadline
 * @param {(ran: { stdout: string, stderr: string }) => unknown} [instead] The answer of a call that ended otherwise than at 0, or undefined where it is a refusal.
 * @returns {Promise<{ answer: any, unread: (why?: string) => Refusal }>}
 */
async function ask(args, deadline, instead = () => undefined) {
  const ran = await gh(args, deadline);
  if (ran.timedOut) throw new Bound();
  const unread = (why = ran.stdout.slice(0, 200)) => new Refusal(`gh ${args.join(" ")} printed an answer that does not read: ${why}`);
  if (ran.status !== 0) {
    const answer = instead(ran);
    if (answer === undefined) throw new Refusal(`gh ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
    return { answer, unread };
  }
  try {
    return { answer: JSON.parse(ran.stdout), unread };
  } catch {
    throw unread();
  }
}

/** The head's id of the pull request, and the repository it stands in, as its address names it. @typedef {{ oid: string, host: string, repository: string }} Head */

/**
 * The pull request's head, read by one call. The repository comes from the pull request's address, so it is the right one where the pull request was named by an address or by `--repo`, whatever folder the command runs in.
 * @param {ReturnType<typeof parse>} given @param {number} deadline
 * @returns {Promise<Head>}
 */
async function head(given, deadline) {
  const { answer, unread } = await ask(["pr", "view", given.pull, "--json", "headRefOid,url", ...repoArgs(given.repo)], deadline);
  const oid = answer?.headRefOid;
  const address = /^https?:\/\/([^/]+)\/([^/]+\/[^/]+)\/pull\/\d+/.exec(String(answer?.url ?? ""));
  if (typeof oid !== "string" || oid === "" || address === null) throw unread();
  return { oid, host: address[1], repository: address[2] };
}

/** One workflow run of the commit: `at` is when its last attempt began, in ms. @typedef {{ id: number, key: string, name: string, status: string, conclusion: string, link: string, at: number }} Run */

/**
 * The workflow runs GitHub lists for the head that count: of those of one workflow for one event the newest, and each older one that has still to end. An answer that leaves a run out is a refusal, since the run left out may be the one that has not ended.
 * @param {Head} of @param {number} deadline
 * @returns {Promise<Run[]>}
 */
async function workflowRuns(of, deadline) {
  const { answer, unread } = await ask(["api", "--hostname", of.host, `repos/${of.repository}/actions/runs?head_sha=${of.oid}&per_page=${RUNS_PAGE}`], deadline);
  if (!Array.isArray(answer?.workflow_runs) || typeof answer.total_count !== "number") throw unread();
  const listed = answer.workflow_runs;
  if (answer.total_count > listed.length) throw new Refusal(`GitHub counts ${answer.total_count} workflow runs of ${of.oid} and listed ${listed.length}, so the wait cannot tell whether one has still to end.`);
  /** @type {Map<string, Run>} */
  const newest = new Map();
  /** @type {Run[]} */
  const going = [];
  for (const entry of listed) {
    const at = Date.parse(entry?.run_started_at ?? entry?.created_at ?? "");
    if (typeof entry?.id !== "number" || typeof entry.workflow_id !== "number" || typeof entry.event !== "string" || typeof entry.status !== "string" || Number.isNaN(at)) {
      throw unread("a workflow run with no id, workflow, event, status or time");
    }
    const run = { id: entry.id, key: `${entry.workflow_id} ${entry.event}`, name: String(entry.name || `workflow ${entry.workflow_id}`), status: entry.status, conclusion: String(entry.conclusion ?? ""), link: String(entry.html_url ?? ""), at };
    if (unended(run)) going.push(run);
    const kept = newest.get(run.key);
    if (kept === undefined || run.at > kept.at || (run.at === kept.at && run.id > kept.id)) newest.set(run.key, run);
  }
  return [...new Set([...newest.values(), ...going])];
}

/** Whether GitHub starts the run only once a person approved it. @param {Run} run */
const waitsForApproval = (run) => run.status === "action_required" || run.conclusion === "action_required";

/** Whether the run has still to end by itself. @param {Run} run */
const unended = (run) => !waitsForApproval(run) && run.status !== "completed";

/** Whether the run ended without passing. @param {Run} run */
const endedBadly = (run) => !waitsForApproval(run) && run.status === "completed" && !PASSING.includes(run.conclusion);

/** The runs a line names, each by its workflow, where it stands and its address. @param {Run[]} runs */
const named = (runs) => runs.map((run) => `${run.name}, ${run.conclusion || run.status}${run.link === "" ? "" : ` ${run.link}`}`).join(", ");

/** One check of gh's list. @typedef {{ bucket: string, workflow: string, name: string, link: string, completedAt: string }} Check */

/**
 * The checks gh lists for the pull request's head, or an empty list where it reports none.
 * @param {ReturnType<typeof parse>} given @param {number} deadline
 * @returns {Promise<Check[]>}
 */
async function checks(given, deadline) {
  const { answer: listed, unread } = await ask(["pr", "checks", given.pull, "--json", "name,workflow,bucket,state,link,completedAt", ...repoArgs(given.repo)], deadline, (ran) => (/no checks reported/.test(`${ran.stdout}${ran.stderr}`) ? [] : undefined));
  if (!Array.isArray(listed)) throw unread();
  return listed.map((entry) => {
    if (!BUCKETS.includes(entry.bucket)) throw new Refusal(`gh gave the check ${entry.workflow} / ${entry.name} the bucket ${JSON.stringify(entry.bucket)}, which is none of ${BUCKETS.join(", ")}.`);
    return { bucket: entry.bucket, workflow: String(entry.workflow ?? ""), name: String(entry.name ?? ""), link: String(entry.link ?? ""), completedAt: concludedAt(entry.completedAt) };
  });
}

/** The time a check concluded, or "" where it has not: gh prints the zero date `0001-01-01T00:00:00Z` for a check still running. @param {unknown} value */
const concludedAt = (value) => {
  const at = Date.parse(String(value ?? ""));
  return Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? "" : String(value);
};

/** A check by its workflow and its name. @param {Check} check */
const called = (check) => (check.workflow === "" ? check.name : `${check.workflow} / ${check.name}`);

/** The indented line of a check of the last read. @param {Check} check */
const lineOf = (check) => `  ${check.bucket} ${called(check)}${check.completedAt === "" ? "" : ` concluded ${check.completedAt}`}`;

/** The named checks the read did not list. @param {Check[]} listed @param {string[]} awaited */
const unlisted = (listed, awaited) => awaited.filter((name) => !listed.some((check) => check.name === name));

/**
 * Decides one read: the end it holds, or null where the wait goes on. `awaited` are the names the wait stands on.
 * @param {Check[]} listed @param {Run[]} runs @param {string[]} awaited
 * @returns {{ code: number, said: string } | null}
 */
function decide(listed, runs, awaited) {
  const bad = listed.filter((check) => check.bucket === "fail" || check.bucket === "cancel").sort((a, b) => (a.completedAt || "~").localeCompare(b.completedAt || "~"));
  if (bad.length > 0) {
    const first = bad[0];
    return { code: 1, said: `${first.bucket === "cancel" ? "a check was cancelled" : "a check failed"}: ${called(first)}, ${first.bucket}${first.link === "" ? "" : ` ${first.link}`}` };
  }
  const failed = runs.filter(endedBadly);
  if (failed.length > 0) return { code: 1, said: `a workflow ended without passing: ${named(failed)}` };
  if (runs.some((run) => unended(run) || waitsForApproval(run))) return null;
  if (unlisted(listed, awaited).length > 0 || listed.some((check) => check.bucket === "pending")) return null;
  const unjudged = listed.filter((check) => awaited.includes(check.name) && !listed.some((other) => other.name === check.name && other.bucket === "pass"));
  if (unjudged.length > 0) return { code: 1, said: `a named check did not pass: ${unjudged.map((check) => `${called(check)}, ${check.bucket}${check.link === "" ? "" : ` ${check.link}`}`).join(", ")}` };
  return { code: 0, said: runs.length === 0 ? "every check passed, and GitHub lists no workflow run of the commit" : "every check passed" };
}

/** What the last read stood on, for the line of a wait whose bound came. @param {Check[]} listed @param {Run[]} runs @param {string[]} awaited */
function stoodOn(listed, runs, awaited) {
  const approvals = runs.filter(waitsForApproval);
  const running = runs.filter(unended);
  const said = [];
  const missing = unlisted(listed, awaited);
  if (listed.length === 0) said.push("no check was listed on the commit");
  else if (missing.length > 0) said.push(`GitHub did not list on the commit: ${missing.join(", ")}`);
  if (listed.some((check) => check.bucket === "pending")) said.push("a check was still running");
  if (approvals.length > 0) said.push(`a workflow waits for a person's approval on GitHub: ${named(approvals)}`);
  if (running.length > 0) said.push(`a workflow had not ended: ${named(running)}`);
  return said.join("; ");
}

/** Waits `ms`, or until `limit` where that comes first. @param {number} ms @param {number} limit */
const pause = (ms, limit) => new Promise((resolve) => setTimeout(resolve, Math.max(0, Math.min(ms, limit - Date.now()))));

/** Prints the lines and gives the code. @param {number} code @param {string[]} lines */
function finish(code, lines) {
  process.stdout.write(`${lines.join("\n")}\n`);
  return code;
}

/** Runs the wait and gives the exit code. @param {string[]} argv */
async function main(argv) {
  let given;
  try {
    given = parse(argv);
  } catch (error) {
    if (error instanceof Ended) return finish(2, [`checks-wait: ${error.message}`]);
    throw error;
  }
  const label = `checks-wait: ${given.pull} at ${given.commit}, until ${given.until}`;
  /** @type {{ listed: Check[], runs: Run[] } | null} The checks and the workflow runs of the last read that completed. */
  let last = null;
  let reads = 0;
  const started = Date.now();
  try {
    for (;;) {
      // A bound already past at the start still lets the first read take its calls, for a short grace.
      const deadline = reads === 0 && given.endsAt <= started ? started + FIRST_READ_GRACE_MS : given.endsAt;
      const before = await head(given, deadline);
      if (!before.oid.startsWith(given.commit)) return finish(4, [`${label}: the head moved, it is ${before.oid}, not ${given.commit}.`]);
      const runs = await workflowRuns(before, deadline);
      const listed = await checks(given, deadline);
      const after = await head(given, deadline);
      if (!after.oid.startsWith(given.commit)) return finish(4, [`${label}: the head moved during the read, it is ${after.oid}, not ${given.commit}.`]);
      last = { listed, runs };
      reads += 1;
      const decided = decide(listed, runs, given.awaited);
      if (decided !== null) return finish(decided.code, [`${label}: ${decided.said}.`, ...listed.map(lineOf)]);
      await pause(EVERY_MS, given.endsAt);
      if (Date.now() >= given.endsAt) throw new Bound();
    }
  } catch (error) {
    if (error instanceof Bound) {
      const said = last === null ? "no read completed" : stoodOn(last.listed, last.runs, given.awaited);
      return finish(3, [`${label}: the bound came, ${said}.`, ...(last?.listed ?? []).map(lineOf)]);
    }
    if (error instanceof Ended) return finish(error.code, [`${label}: ${error.message}`]);
    throw error;
  }
}

process.exitCode = await main(process.argv.slice(2));
