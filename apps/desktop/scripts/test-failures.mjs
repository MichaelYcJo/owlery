// A reporter of the suite, named in `vitest.config.mts` beside vitest's own
// and `test-times.mjs`. It records a run's failures twice over, at the run's
// end, and blocks nothing: whatever fails in it is one printed line and no
// record, and the run's exit stays the run's own.
//
// Where the variable `OWLERY_TEST_FAILURES` names a file, it writes there
// once, whole, which test files failed and which of their cases, and which
// test files the run skipped whole, as JSON, for the broad gate
// (`scripts/gate-course.mjs`) to run the failed files once more and name them
// in its line, and to name the skipped ones in the line below it
// (`scripts/gate-skipped.mjs`):
//
//   {"reason": "passed" | "failed" | "interrupted", "unhandled": <count of unhandled errors>,
//    "files": [{"file": "<test file's path from the repository's top>", "cases": ["<full name of each failed case>"]}],
//    "skipped": ["<test file's path from the repository's top>"]}
//
// with one entry of `files` for each test file whose module failed, sorted by
// path, and `cases` empty where the file failed outside a case, as at its
// collection, and one entry of `skipped` for each test file whose module
// vitest gives the state `skipped`, as it does for a file whose every case
// was skipped, sorted by path, in every record whatever `reason` reads.
//
// Where the variable `KEPT_RUN` of `kept-failures.mjs` names the run, as the
// launcher `test-in-electron.mjs` names it, and a file or a case failed or an
// error stood outside every file, it hands `kept-failures.mjs#keep` the same
// files with the message of each error: each failed case's, and each error of
// the file outside a case, at its collection or in a hook, and whether the
// broad gate ran the run, which it did where `OWLERY_TEST_FAILURES` names a
// file (issue #1587). It prints one line that names the kept record, or says
// why none was kept (issue #1517).
//
// It takes both variables out of the process's environment when vitest makes
// it, before vitest builds the environment of the run's workers, so a
// launcher a case of the run starts writes nothing to the gate's file and
// keeps none of its cases in this run's record.
import { realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { keep, KEPT_RUN, runOf } from "./kept-failures.mjs";

/** The repository's top: this file stands in `apps/desktop/scripts`. */
const TOP = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** `path` with each symbolic link of it resolved, or as given where it names nothing on disk. */
function real(/** @type {string} */ path) {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
}

/** The message of an error as vitest hands it on, whole. */
const messageOf = (/** @type {unknown} */ error) => {
  const message = /** @type {{ message?: unknown }} */ (error)?.message;
  return typeof message === "string" ? message : String(error);
};

/**
 * @typedef {{ message?: string }} Failure
 * @typedef {{ fullName: string, result: () => { errors?: readonly Failure[] } }} Case
 * @typedef {{ moduleId: string, state: () => string, errors: () => readonly Failure[], children: { allTests: (state?: "failed") => Iterable<Case>, allSuites: () => Iterable<{ errors: () => readonly Failure[] }> } }} Module
 */

export default class TestFailures {
  /** @param {{ env?: Record<string, string | undefined>, top?: string, write?: (text: string) => void, keep?: typeof keep }} options */
  constructor({ env = process.env, top = TOP, write = (text) => void process.stderr.write(text), keep: keepRun = keep } = {}) {
    this.target = env.OWLERY_TEST_FAILURES;
    delete env.OWLERY_TEST_FAILURES;
    this.run = runOf(env[KEPT_RUN]);
    delete env[KEPT_RUN];
    this.top = real(top);
    this.write = write;
    this.keep = keepRun;
  }

  /**
   * @param {readonly Module[]} testModules
   * @param {readonly unknown[]} unhandledErrors
   * @param {"passed" | "failed" | "interrupted"} reason
   */
  onTestRunEnd(testModules, unhandledErrors, reason) {
    if (!this.target && !this.run) return;
    let failed;
    let skipped;
    try {
      const inState = (/** @type {string} */ state) =>
        testModules
          .filter((testModule) => testModule.state() === state)
          .map((testModule) => ({ file: relative(this.top, real(testModule.moduleId)), testModule }))
          .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
      failed = inState("failed");
      skipped = inState("skipped").map(({ file }) => file);
    } catch (error) {
      this.write(`The test failures could not be recorded: ${messageOf(error)}\n`);
      return;
    }
    if (this.target) this.writeGate(failed, skipped, unhandledErrors, reason);
    if (this.run && (failed.length > 0 || unhandledErrors.length > 0)) this.keepRun(this.run, failed, unhandledErrors, reason);
  }

  /**
   * The gate's record of the `failed` files and the `skipped` ones.
   *
   * @param {{ file: string, testModule: Module }[]} failed
   * @param {string[]} skipped
   * @param {readonly unknown[]} unhandledErrors
   * @param {string} reason
   */
  writeGate(failed, skipped, unhandledErrors, reason) {
    let text;
    try {
      const files = failed.map(({ file, testModule }) => ({ file, cases: [...testModule.children.allTests("failed")].map(({ fullName }) => fullName) }));
      text = `${JSON.stringify({ reason, unhandled: unhandledErrors.length, files, skipped }, null, 2)}\n`;
    } catch (error) {
      this.write(`The test failures could not be recorded: ${messageOf(error)}\n`);
      return;
    }
    try {
      writeFileSync(/** @type {string} */ (this.target), text);
    } catch (error) {
      this.write(`The test failures could not be written to ${this.target}: ${messageOf(error)}\n`);
    }
  }

  /**
   * The kept record of `run`'s `failed` files, with the message of each error.
   *
   * @param {import("./kept-failures.mjs").Run} run
   * @param {{ file: string, testModule: Module }[]} failed
   * @param {readonly unknown[]} unhandledErrors
   * @param {string} reason
   */
  keepRun(run, failed, unhandledErrors, reason) {
    let failures;
    try {
      const files = failed.map(({ file, testModule }) => ({
        file,
        errors: [...testModule.errors(), ...[...testModule.children.allSuites()].flatMap((suite) => suite.errors())].map(messageOf),
        cases: [...testModule.children.allTests("failed")].map((testCase) => ({ name: testCase.fullName, errors: (testCase.result().errors ?? []).map(messageOf) })),
      }));
      failures = { gate: Boolean(this.target), reason, unhandled: unhandledErrors.map(messageOf), files };
    } catch (error) {
      this.write(`The run's failures were not kept: ${messageOf(error)}\n`);
      return;
    }
    const kept = this.keep(run, failures);
    this.write("path" in kept ? `The run's failures are kept in ${kept.path}\n` : `The run's failures were not kept: ${kept.problem}\n`);
  }
}
