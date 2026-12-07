// A reporter of the suite, named in `vitest.config.mts` beside vitest's own
// and `test-times.mjs`: where the variable `OWLERY_TEST_FAILURES` names a
// file, it writes there once, whole, at the run's end, which test files
// failed and which of their cases, as JSON, for the broad gate
// (`scripts/gate-course.mjs`) to run them once more and name them in its line:
//
//   {"reason": "passed" | "failed" | "interrupted", "unhandled": <count of unhandled errors>,
//    "files": [{"file": "<test file's path from the repository's top>", "cases": ["<full name of each failed case>"]}]}
//
// with one entry for each test file whose module failed, sorted by path, and
// `cases` empty where the file failed outside a case, as at its collection.
// It takes the variable out of the process's environment when vitest makes
// it, before vitest builds the environment of the run's workers, so a
// launcher a case of the run starts writes nothing to the gate's file. It
// blocks nothing: whatever fails in it is one printed line and no record,
// and the run's exit stays the run's own.
import { realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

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

export default class TestFailures {
  /** @param {{ env?: Record<string, string | undefined>, top?: string, write?: (text: string) => void }} options */
  constructor({ env = process.env, top = TOP, write = (text) => void process.stderr.write(text) } = {}) {
    this.target = env.OWLERY_TEST_FAILURES;
    delete env.OWLERY_TEST_FAILURES;
    this.top = real(top);
    this.write = write;
  }

  /**
   * @param {readonly { moduleId: string, state: () => string, children: { allTests: (state?: "failed") => Iterable<{ fullName: string }> } }[]} testModules
   * @param {readonly unknown[]} unhandledErrors
   * @param {"passed" | "failed" | "interrupted"} reason
   */
  onTestRunEnd(testModules, unhandledErrors, reason) {
    if (!this.target) return;
    let text;
    try {
      const files = testModules
        .filter((testModule) => testModule.state() === "failed")
        .map((testModule) => ({ file: relative(this.top, real(testModule.moduleId)), cases: [...testModule.children.allTests("failed")].map(({ fullName }) => fullName) }))
        .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
      text = `${JSON.stringify({ reason, unhandled: unhandledErrors.length, files }, null, 2)}\n`;
    } catch (error) {
      this.write(`The test failures could not be recorded: ${error instanceof Error ? error.message : String(error)}\n`);
      return;
    }
    try {
      writeFileSync(this.target, text);
    } catch (error) {
      this.write(`The test failures could not be written to ${this.target}: ${error instanceof Error ? error.message : String(error)}\n`);
    }
  }
}
