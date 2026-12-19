// The kept records of the suite's runs that failed (issue #1517). The
// launcher `test-in-electron.mjs` hands vitest the run it starts as the value
// of `KEPT_RUN`, and the reporter `test-failures.mjs` hands `keep` the run's
// failures at the run's end, where a file or a case failed or an error stood
// outside every file. `keep` writes the record once, whole, as JSON, to the
// folder `owlery-run-failures` of the clone's shared git folder, which
// `git rev-parse --git-common-dir` names in the folder the launcher was
// started from, so every worktree of the clone keeps its runs in one folder:
//
//   <shared git folder>/owlery-run-failures/<start>-<pid>.json
//   {"started": "<ISO 8601 time of the start>", "head": "<the commit HEAD names at the run's end, or null>",
//    "branch": "<the branch HEAD names at the run's end, or null>",
//    "words": ["<each of the launcher's words>"], "gate": true | false,
//    "reason": "failed" | "interrupted", "unhandled": ["<message>"],
//    "files": [{"file": "<test file's path from the repository's top>", "errors": ["<message>"],
//               "cases": [{"name": "<full name>", "errors": ["<message>"]}]}]}
//
// `<start>` is the run's start in milliseconds since the epoch and `<pid>`
// the launcher's process id, so two runs that end at once each keep their
// own record. `branch` is the short name of the branch HEAD names in the
// folder the launcher was started from, as `git symbolic-ref --quiet --short
// HEAD` prints it there, and null where HEAD names no branch, as on a
// detached HEAD, or git could not say. `gate` is true where the broad gate
// ran the run, which the reporter tells by the file the gate hands it in
// `OWLERY_TEST_FAILURES`, and false otherwise. A record written before issue
// #1587 holds neither field. At each write it removes each record of the folder written
// more than `KEPT_DAYS` days before, and one it cannot remove stays. The
// records stand on the machine that ran the runs. The cases stand in
// `apps/desktop/test/kept-failures.test.ts`, and the run the launcher starts
// in `apps/desktop/test/test-failures.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

/** The variable through which the launcher hands vitest's reporter the run it starts. */
export const KEPT_RUN = "OWLERY_KEPT_RUN";

/** The folder of the shared git folder that holds the kept records. */
export const KEPT_FOLDER = "owlery-run-failures";

/** How many days a kept record stays. */
export const KEPT_DAYS = 14;

/** The name of a kept record. */
const RECORD = /^\d+-\d+\.json$/;

/**
 * @typedef {{ folder: string, started: number, pid: number, words: string[] }} Run
 * @typedef {{ gate: boolean, reason: string, unhandled: string[], files: { file: string, errors: string[], cases: { name: string, errors: string[] }[] }[] }} Failures
 * @typedef {(folder: string, args: string[]) => string} Git
 */

/** `git` run in `folder` with `args`, its output trimmed. */
const runGit = /** @type {Git} */ ((folder, args) => execFileSync("git", ["-C", folder, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim());

/** The value of `KEPT_RUN` for `run`. */
export function keptRun(/** @type {Run} */ run) {
  return JSON.stringify(run);
}

/** The run a value of `KEPT_RUN` names, or null where it names none. */
export function runOf(/** @type {string | undefined} */ value) {
  if (value === undefined) return null;
  try {
    const run = JSON.parse(value);
    const words = Array.isArray(run?.words) && run.words.every((/** @type {unknown} */ word) => typeof word === "string");
    return typeof run?.folder === "string" && Number.isSafeInteger(run.started) && Number.isSafeInteger(run.pid) && words ? /** @type {Run} */ ({ folder: run.folder, started: run.started, pid: run.pid, words: run.words }) : null;
  } catch {
    return null;
  }
}

/** The first line of what a failed command or call said. */
function whyOf(/** @type {unknown} */ error) {
  const said = /** @type {{ stderr?: unknown }} */ (error)?.stderr;
  const text = typeof said === "string" && said.trim() !== "" ? said : error instanceof Error ? error.message : String(error);
  return text.trim().split("\n")[0] ?? "";
}

/**
 * Writes the record of `run`'s `failures` into the kept folder of the clone
 * `run.folder` stands in, at `now`, and removes the folder's records older
 * than `KEPT_DAYS` days. It gives the record's path, or why no record was
 * kept, and never throws.
 *
 * @param {Run} run
 * @param {Failures} failures
 * @param {{ now?: number, git?: Git }} [options]
 * @returns {{ path: string } | { problem: string }}
 */
export function keep(run, failures, { now = Date.now(), git = runGit } = {}) {
  let folder;
  try {
    folder = join(resolve(run.folder, git(run.folder, ["rev-parse", "--git-common-dir"])), KEPT_FOLDER);
  } catch (error) {
    return { problem: `no shared git folder stands for ${run.folder}: ${whyOf(error)}` };
  }
  let head = null;
  try {
    head = git(run.folder, ["rev-parse", "--verify", "--quiet", "HEAD"]) || null;
  } catch {
    // A repository with no commit names none.
  }
  let branch = null;
  try {
    branch = git(run.folder, ["symbolic-ref", "--quiet", "--short", "HEAD"]) || null;
  } catch {
    // A detached HEAD names no branch, and `symbolic-ref --quiet` exits 1 there.
  }
  const path = join(folder, `${run.started}-${run.pid}.json`);
  const record = { started: new Date(run.started).toISOString(), head, branch, words: run.words, gate: failures.gate === true, reason: failures.reason, unhandled: failures.unhandled, files: failures.files };
  try {
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`, { flag: "wx" });
  } catch (error) {
    return { problem: `${path} could not be written: ${whyOf(error)}` };
  }
  removeOld(folder, now);
  return { path };
}

/** Removes each record of `folder` written more than `KEPT_DAYS` days before `now`; one it cannot read or remove stays. */
function removeOld(/** @type {string} */ folder, /** @type {number} */ now) {
  let names;
  try {
    names = readdirSync(folder);
  } catch {
    return;
  }
  for (const name of names.filter((entry) => RECORD.test(entry))) {
    try {
      const path = join(folder, name);
      if (now - statSync(path).mtimeMs > KEPT_DAYS * 24 * 60 * 60 * 1000) rmSync(path);
    } catch {
      // A record that cannot be read or removed stays for a later run.
    }
  }
}
