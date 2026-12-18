// Waits on one pull request's checks at one commit, and ends at the first of
// these (#1371):
//
//   node scripts/checks-wait.mjs <pull request> <commit> --until <time> [--repo <[host/]owner/name>]
//
// <pull request> is a number or an address, as `gh pr view` takes either.
// <commit> is 7 to 40 hexadecimal characters, and it is the head where it
// prefixes the head's id. <time> is an ISO 8601 date and time with `Z` or an
// offset, and it is required: the end of the run the wait belongs to, so that
// every wait of one run ends at that run's one end.
//
// Each read takes the pull request's head, its checks in gh's buckets, and the
// head again. Within one read the ends come in this order. Exit 4: the head
// is not <commit>, at either read of it. Exit 1: a check is in `fail` or
// `cancel`, named first where it concluded first. Exit 0: at least one check
// is listed and each is in `pass` or `skipping`. Otherwise, where a check is
// `pending` or none is listed, the next read follows. Exit 3: <time> came
// before a read decided, and a call of gh still out is ended with the wait.
// Exit 2: the wait could not ask or read, and nothing is waited for. Every
// line goes to standard output, and the first opens `checks-wait:`. The command
// writes no file and holds no lock, and it calls gh from the PATH and imports
// nothing outside Node's own modules (apps/desktop/test/checks-wait.test.ts).
//
// It keeps no table of states and no rule for a rerun check of its own: the
// bucket is gh's, and `gh pr checks` lists the newest run of each check. A
// bucket outside gh's five ends the wait at 2 and names the value, so a
// release of gh that renames one never passes a wait.
import { spawn } from "node:child_process";

/** The buckets of `gh pr checks --json bucket`, read from `gh pr checks --help` of gh 2.92.0. */
const BUCKETS = ["pass", "fail", "pending", "skipping", "cancel"];

/** The milliseconds between two reads, which `CHECKS_WAIT_EVERY_MS` sets for a case. Each read makes three calls, so a minute holds 12 at the default, well under the token's 5000 requests an hour. */
const EVERY_MS = Number(process.env.CHECKS_WAIT_EVERY_MS ?? "") || 15_000;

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
  for (let at = 0; at < argv.length; at += 1) {
    const arg = argv[at];
    if (arg === "--until" || arg === "--repo") {
      const value = argv[at + 1];
      if (value === undefined || value.startsWith("--")) throw new Refusal(`${arg} needs a value.`);
      if (arg === "--until") until = value;
      else repo = value;
      at += 1;
    } else if (arg.startsWith("--")) throw new Refusal(`${arg} is no option of this command.`);
    else positional.push(arg);
  }
  if (positional.length !== 2) throw new Refusal("It takes a pull request and a commit: node scripts/checks-wait.mjs <pull request> <commit> --until <time>.");
  const [pull, commit] = positional;
  if (!/^[0-9a-fA-F]{7,40}$/.test(commit)) throw new Refusal(`The commit ${commit} is not 7 to 40 hexadecimal characters.`);
  if (until === undefined) throw new Refusal("--until is required: the end of the run, such as 2026-12-18T15:40:00Z.");
  if (!TIME.test(until) || Number.isNaN(Date.parse(until))) throw new Refusal(`--until ${until} is not an ISO 8601 date and time with Z or an offset.`);
  return { pull, commit: commit.toLowerCase(), until, endsAt: Date.parse(until), repo };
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
 * The head's id of the pull request, read by one call.
 * @param {ReturnType<typeof parse>} given @param {number} deadline
 */
async function head(given, deadline) {
  const args = ["pr", "view", given.pull, "--json", "headRefOid", ...repoArgs(given.repo)];
  const ran = await gh(args, deadline);
  if (ran.timedOut) throw new Bound();
  if (ran.status !== 0) throw new Refusal(`gh ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
  try {
    const oid = JSON.parse(ran.stdout).headRefOid;
    if (typeof oid !== "string" || oid === "") throw new Error("no headRefOid");
    return oid;
  } catch {
    throw new Refusal(`gh ${args.join(" ")} printed an answer that does not read: ${ran.stdout.slice(0, 200)}`);
  }
}

/** One check of gh's list. @typedef {{ bucket: string, workflow: string, name: string, link: string, completedAt: string }} Check */

/**
 * The checks gh lists for the pull request's head, or an empty list where it reports none.
 * @param {ReturnType<typeof parse>} given @param {number} deadline
 * @returns {Promise<Check[]>}
 */
async function checks(given, deadline) {
  const args = ["pr", "checks", given.pull, "--json", "name,workflow,bucket,state,link,completedAt", ...repoArgs(given.repo)];
  const ran = await gh(args, deadline);
  if (ran.timedOut) throw new Bound();
  if (ran.status !== 0) {
    if (/no checks reported/.test(`${ran.stdout}${ran.stderr}`)) return [];
    throw new Refusal(`gh ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
  }
  let listed;
  try {
    listed = JSON.parse(ran.stdout);
    if (!Array.isArray(listed)) throw new Error("not a list");
  } catch {
    throw new Refusal(`gh ${args.join(" ")} printed an answer that does not read: ${ran.stdout.slice(0, 200)}`);
  }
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

/**
 * Decides one read: the end it holds, or null where the wait goes on.
 * @param {Check[]} listed
 * @returns {{ code: number, said: string } | null}
 */
function decide(listed) {
  const bad = listed.filter((check) => check.bucket === "fail" || check.bucket === "cancel").sort((a, b) => (a.completedAt || "~").localeCompare(b.completedAt || "~"));
  if (bad.length > 0) {
    const first = bad[0];
    return { code: 1, said: `${first.bucket === "cancel" ? "a check was cancelled" : "a check failed"}: ${called(first)}, ${first.bucket}${first.link === "" ? "" : ` ${first.link}`}` };
  }
  if (listed.length > 0 && listed.every((check) => check.bucket === "pass" || check.bucket === "skipping")) return { code: 0, said: "every check passed" };
  return null;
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
  /** @type {Check[] | null} The checks of the last read that completed. */
  let last = null;
  let reads = 0;
  const started = Date.now();
  try {
    for (;;) {
      // A bound already past at the start still lets the first read take its calls, for a short grace.
      const deadline = reads === 0 && given.endsAt <= started ? started + FIRST_READ_GRACE_MS : given.endsAt;
      const before = await head(given, deadline);
      if (!before.startsWith(given.commit)) return finish(4, [`${label}: the head moved, it is ${before}, not ${given.commit}.`]);
      const listed = await checks(given, deadline);
      const after = await head(given, deadline);
      if (!after.startsWith(given.commit)) return finish(4, [`${label}: the head moved during the read, it is ${after}, not ${given.commit}.`]);
      last = listed;
      reads += 1;
      const decided = decide(listed);
      if (decided !== null) return finish(decided.code, [`${label}: ${decided.said}.`, ...listed.map(lineOf)]);
      await pause(EVERY_MS, given.endsAt);
      if (Date.now() >= given.endsAt) throw new Bound();
    }
  } catch (error) {
    if (error instanceof Bound) {
      const said = last === null ? "no read completed" : last.length === 0 ? "no check was listed on the commit" : "a check was still running";
      return finish(3, [`${label}: the bound came, ${said}.`, ...(last ?? []).map(lineOf)]);
    }
    if (error instanceof Ended) return finish(error.code, [`${label}: ${error.message}`]);
    throw error;
  }
}

process.exitCode = await main(process.argv.slice(2));
