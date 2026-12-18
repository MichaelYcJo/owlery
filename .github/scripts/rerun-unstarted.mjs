// Reruns each job of one completed workflow run attempt that GitHub cancelled
// because no hosted runner took it, and each job of the first attempt of a run
// of `check` whose step `install` failed or ran out its time, and no other job
// of the attempt but those GitHub's call runs again with them: each job that
// needs a job the call reruns, and, where the call reruns the run's failed jobs,
// each other job of the attempt that failed or was cancelled.
// The workflow `.github/workflows/rerun-unstarted.yml` runs it when a run of
// `check` or of `package` completes with a conclusion other than success, and
// hands it the run's values in the environment: RUN_WORKFLOW, the workflow's
// name, RUN_ID, RUN_ATTEMPT, RUN_EVENT, HEAD_BRANCH, HEAD_SHA and
// HEAD_REPOSITORY, beside the runner's GITHUB_REPOSITORY and the token in
// GH_TOKEN.
//
// A job no runner took is rerun where all four hold: GitHub cancelled it, it
// has no step, its runner_id is 0, and one of its annotations is NOT_ACQUIRED.
// A job that a newer push cancelled while it was queued has the first three
// and another annotation. No such job of an attempt numbered CEILING or more is
// rerun. A job whose step `install` failed is rerun only at a run's first
// attempt, so a failure the change caused, such as a broken lockfile, runs
// once more and no further (#719). The runner gives a step that ran out its own
// `timeout-minutes` the result failed, so the one conclusion reads both. A
// job a person cancelled in its install is not rerun. No job of a pull request
// from another repository or whose branch has moved off the run's commit is
// rerun, since its rerun would cancel the newer commit's run.
//
// Where an attempt holds one job to rerun, the command asks GitHub to rerun that
// job, with the jobs that need it. Where it holds two or more, it asks GitHub
// once to rerun the run's failed jobs, since GitHub refuses a second job's rerun
// while the first one's new attempt runs (#1079, #1136). That call runs again
// every job of the attempt that failed or was cancelled, so the line names each
// such job that is not owed a rerun as one the call runs again beside those
// owed.
//
// Each decision that ends the command prints one line and exits 0, a rerun GitHub
// refuses because the run already runs again among them (#1136). A call of gh that
// fails, other than the read of a branch that no longer exists and that refusal, ends
// it at 1 with the call and what gh wrote. Each line also goes to the file
// GITHUB_STEP_SUMMARY names. The command calls gh from the PATH and imports
// nothing outside Node's own modules (apps/desktop/test/rerun-unstarted.test.ts).
import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";

/** GitHub's message on a job no hosted runner took, read from the annotations of such jobs in issue #296. No page of GitHub's documentation read for that issue states it. */
const NOT_ACQUIRED = "The job was not acquired by Runner of type hosted even after multiple attempts";

/** No job of an attempt numbered this or more is rerun, so a run gets at most four reruns from this command. */
const CEILING = 5;

/** The workflow whose first attempt's failed install is rerun. */
const INSTALLING = "check";

/** Whether a job's step named `install` failed, or ran out its own time, which the runner also gives the result failed. */
const installFailed = (job) => Array.isArray(job.steps) && job.steps.some((step) => step.name === "install" && step.conclusion === "failure");

/** A refusal that ends the command at 1, with its line. */
class Refusal extends Error {}

/** Prints a line, and writes it to the run's summary where the runner names one. */
function say(line, stream = process.stdout) {
  stream.write(`${line}\n`);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) appendFileSync(summary, `${line}\n\n`);
}

/** The value of a variable the workflow sets, refused where it is missing or empty. */
function input(name) {
  const value = process.env[name];
  if (value === undefined || value === "") throw new Refusal(`${name} is not set.`);
  return value;
}

/** Runs gh with the arguments, and gives back what it printed and the code it exited with. */
function gh(args) {
  const ran = spawnSync("gh", args, { encoding: "utf8" });
  if (ran.error !== undefined) throw new Refusal(`gh ${args.join(" ")} could not start: ${ran.error.message}`);
  return ran;
}

/** The refusal for a call of gh that exited non-zero. */
function failed(args, ran) {
  return new Refusal(`gh ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
}

/** Whether gh's refusal of a rerun says the run already runs again: GitHub answers a rerun asked while another attempt of the run runs with HTTP 403 and "already running" (#1136). Any other failure is not this one. */
const alreadyRunning = (ran) => ran.status !== 0 && /already running/.test(ran.stderr) && /HTTP 403/.test(ran.stderr);

/** Reads a path of GitHub's API through gh and gives back the JSON it answered. */
function read(path) {
  const args = ["api", path];
  const ran = gh(args);
  if (ran.status !== 0) throw failed(args, ran);
  return JSON.parse(ran.stdout);
}

/** The commit a branch's head stands at, or null where GitHub answers that the branch does not exist. */
function branchHead(repository, branch) {
  const args = ["api", `repos/${repository}/git/ref/heads/${branch.split("/").map(encodeURIComponent).join("/")}`];
  const ran = gh(args);
  if (ran.status === 0) return JSON.parse(ran.stdout).object.sha;
  let answer;
  try {
    answer = JSON.parse(ran.stdout);
  } catch {
    throw failed(args, ran);
  }
  if (answer?.status === "404") return null;
  throw failed(args, ran);
}

/** The conclusions of a job that a rerun of a run's failed jobs runs again. */
const RERUN_BY_FAILED = new Set(["failure", "cancelled", "timed_out"]);

/** A job's name and id, as each line names a job. */
const named = (job) => `job ${job.name} (${job.id})`;

function main() {
  const repository = input("GITHUB_REPOSITORY");
  const workflow = input("RUN_WORKFLOW");
  const run = input("RUN_ID");
  const given = process.env.RUN_ATTEMPT ?? "";
  if (!/^[1-9][0-9]*$/.test(given)) throw new Refusal(`RUN_ATTEMPT is ${JSON.stringify(given)}, which is no attempt's number.`);
  const attempt = Number(given);
  const event = input("RUN_EVENT");
  const where = `attempt ${attempt} of run ${run}`;

  const { jobs } = read(`repos/${repository}/actions/runs/${run}/attempts/${attempt}/jobs?per_page=100`);
  const unplaced = jobs.filter((job) => job.conclusion === "cancelled" && Array.isArray(job.steps) && job.steps.length === 0 && job.runner_id === 0);
  const failedInstall = jobs.filter(installFailed);
  if (unplaced.length === 0 && failedInstall.length === 0) {
    say(`Attempt ${attempt} of run ${run} holds no job that no runner took and none whose step install failed or ran out its time, so nothing is rerun.`);
    return;
  }

  /** Each job to rerun, with the words that say why. */
  const owed = [];
  const neverStarted = [];
  for (const job of unplaced) {
    const messages = read(`repos/${repository}/check-runs/${job.id}/annotations?per_page=100`).map((annotation) => annotation.message);
    if (messages.includes(NOT_ACQUIRED)) {
      neverStarted.push(job);
      continue;
    }
    const listed = messages.length === 0 ? "none" : messages.map((message) => JSON.stringify(message)).join(", ");
    say(`Job ${job.name} (${job.id}) of ${where} was cancelled with no runner and no step, and no annotation says no runner took it, so it is not rerun. Its annotations: ${listed}.`);
  }
  if (neverStarted.length > 0 && attempt >= CEILING) {
    say(`Attempt ${attempt} of run ${run} reached the ceiling of ${CEILING} attempts, so ${neverStarted.map(named).join(" and ")} is not rerun.`);
  } else {
    for (const job of neverStarted) owed.push({ job, why: `which no runner took in ${where}` });
  }

  for (const job of failedInstall) {
    const stopped = `Job ${job.name} (${job.id}) of ${where} failed or ran out its time in its step install`;
    if (workflow !== INSTALLING) say(`${stopped}, and only a run of ${INSTALLING} has its install rerun, so it is not rerun.`);
    else if (attempt !== 1) say(`${stopped}, and only a first attempt's install is rerun, so it is not rerun.`);
    else owed.push({ job, why: `whose step install failed or ran out its time in ${where}` });
  }
  if (owed.length === 0) return;

  // A fork's pull request runs its own workflow files at other events than pull_request too, so the head repository is
  // compared whatever the event. A push or workflow_dispatch run's head repository is this one.
  const from = input("HEAD_REPOSITORY");
  if (from !== repository) {
    say(`Run ${run} is of a pull request from ${from}, not from ${repository}, so nothing is rerun.`);
    return;
  }

  if (event === "pull_request") {
    const branch = input("HEAD_BRANCH");
    const sha = input("HEAD_SHA");
    const head = branchHead(repository, branch);
    if (head !== sha) {
      const stands = head === null ? "no longer exists" : `stands at ${head}`;
      say(`The branch ${branch} ${stands}, and run ${run} ran at ${sha}, so nothing is rerun.`);
      return;
    }
  }

  if (owed.length === 1) {
    const { job, why } = owed[0];
    const args = ["api", "--method", "POST", `repos/${repository}/actions/jobs/${job.id}/rerun`];
    const ran = gh(args);
    if (alreadyRunning(ran)) {
      say(`GitHub did not rerun ${named(job)}, ${why}, because run ${run} already runs again, so the job is left to that attempt.`);
      return;
    }
    if (ran.status !== 0) throw failed(args, ran);
    say(`Asked GitHub to rerun ${named(job)}, ${why}.`);
    return;
  }

  // GitHub gives no call that reruns two chosen jobs, and refuses a second job's rerun while the first one's attempt runs.
  const args = ["api", "--method", "POST", `repos/${repository}/actions/runs/${run}/rerun-failed-jobs`];
  const ran = gh(args);
  if (alreadyRunning(ran)) {
    say(`GitHub did not rerun the failed jobs of run ${run}, for ${owed.map(({ job, why }) => `${named(job)}, ${why}`).join("; ")}, because the run already runs again, so the jobs are left to that attempt.`);
    return;
  }
  if (ran.status !== 0) throw failed(args, ran);
  const owedIds = new Set(owed.map(({ job }) => job.id));
  const beside = jobs.filter((job) => RERUN_BY_FAILED.has(job.conclusion) && !owedIds.has(job.id));
  const rerun = owed.map(({ job, why }) => `${named(job)}, ${why}`).join("; ");
  const also = beside.length === 0 ? "" : ` It runs again beside them ${beside.map(named).join(" and ")}, which failed or was cancelled in ${where} and is not owed a rerun.`;
  say(`Asked GitHub once to rerun the failed jobs of run ${run}, for ${rerun}.${also}`);
}

try {
  main();
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  say(error.message, process.stderr);
  process.exit(1);
}
