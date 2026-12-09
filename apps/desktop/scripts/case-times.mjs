// A reporter of the suite, named in `vitest.config.mts` beside vitest's own,
// `test-times.mjs` and `test-failures.mjs`: where the variable
// `OWLERY_CASE_TIMES` names a file, it writes there once, whole, at the run's
// end, how long each case, hook and wait of the run took, as JSON (issue
// #1141):
//
//   {"ended": "passed" | "failed" | "interrupted", "loadAtStart": <1-minute load>, "loadAtEnd": <1-minute load>,
//    "cases": [{"file", "name", "ms", "limitMs", "state": "passed" | "failed" | "cut" | "skipped", "awaiting"?: [{"site", "what", "waitedMs"}]}],
//    "hooks": [{"file", "of", "at", "kind", "order", "ms", "state": "passed" | "failed" | "cut"}],
//    "waits": [{"site", "kind", "boundMs", "calls", "longestMs", "ranOut", "pending"}],
//    "readings": [{"file", "name", "what", "value"}]}
//
// Each `file` is the test file's path from the run's root, as the record of
// `test-times.mjs` names it, and the record holds no field of that record.
// A case's `ms` is its longest try of its body, which the setup file
// `test/running-case.ts` timed and put on its meta, so it is the time its
// limit bounds. A case is `cut` where Vitest ended it at its limit, which its
// error's message says in Vitest's own words, and its `awaiting` is the list
// the same setup file put on its meta. A case with no result, as one a run
// Vitest cancelled never ended, is `skipped`, with no time. The hooks, the
// waits and the readings are what each test file's process recorded
// (`test/recorded-times.ts`) and handed on the file's meta: one entry for
// each run of a hook, which `test/hook-times.ts` timed from its call to its
// settle or its cut, and the waits of all files joined by their site, kind
// and bound. A case's `name`, and each other full name, is the full name with
// no file, which `file` holds. A run a signal ends calls no reporter's end,
// so it writes no record.
//
// It takes the variable out of the process's environment when vitest makes
// it, before vitest builds the environment of the run's workers, so a vitest
// run a case starts writes nothing to this run's file. It blocks nothing:
// whatever fails in it is one printed line and no record, and the run's exit
// stays the run's own. The cases stand in `apps/desktop/test/case-times.test.ts`.
import { writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { relative } from "node:path";

/** The opening of the message of the error Vitest ends a case with at its limit. */
const CASE_CUT = "Test timed out in ";

/**
 * @typedef {{ message: string }} Failure
 * @typedef {{ type: "test", id: string, fullName: string, module: { moduleId: string }, options: { timeout: number | undefined }, meta: () => Record<string, unknown>, result: () => { state: string, errors: readonly Failure[] | undefined }, diagnostic: () => { duration: number } | undefined }} Case
 * @typedef {{ moduleId: string, meta: () => Record<string, unknown>, children: { allTests: () => Iterable<Case> } }} Module
 * @typedef {{ site: string, kind: string, boundMs: number | null, calls: number, longestMs: number | null, ranOut: number, pending: number }} Wait
 * @typedef {{ of: string | null, at: string | null, kind: string, order: number, ms: number | null, state: string }} Hook
 */

export default class CaseTimes {
  /** @param {{ env?: Record<string, string | undefined>, write?: (text: string) => void, load?: () => number }} options */
  constructor({ env = process.env, write = (text) => void process.stderr.write(text), load = () => /** @type {number} */ (loadavg()[0]) } = {}) {
    this.target = env.OWLERY_CASE_TIMES;
    delete env.OWLERY_CASE_TIMES;
    this.write = write;
    this.load = load;
    this.root = process.cwd();
    this.loadAtStart = /** @type {number | null} */ (null);
  }

  /** @param {{ config: { root: string } }} vitest */
  onInit(vitest) {
    this.root = vitest.config.root;
  }

  onTestRunStart() {
    this.loadAtStart = this.load();
  }

  /**
   * @param {readonly Module[]} testModules
   * @param {readonly unknown[]} _unhandledErrors
   * @param {"passed" | "failed" | "interrupted"} reason
   */
  onTestRunEnd(testModules, _unhandledErrors, reason) {
    if (!this.target) return;
    let text;
    try {
      text = `${JSON.stringify(this.recordOf(testModules, reason), null, 2)}\n`;
    } catch (error) {
      this.write(`The case times could not be recorded: ${error instanceof Error ? error.message : String(error)}\n`);
      return;
    }
    try {
      writeFileSync(this.target, text);
    } catch (error) {
      this.write(`The case times could not be written to ${this.target}: ${error instanceof Error ? error.message : String(error)}\n`);
    }
  }

  /**
   * The record of the run over `testModules`, ended for `reason`.
   *
   * @param {readonly Module[]} testModules
   * @param {string} reason
   */
  recordOf(testModules, reason) {
    const fileOf = (/** @type {string} */ moduleId) => relative(this.root, moduleId);
    const cut = (/** @type {readonly Failure[] | undefined} */ errors, /** @type {string} */ opening) => (errors ?? []).some(({ message }) => message.startsWith(opening));
    const cases = [];
    /** @type {Map<string, Wait>} */
    const waits = new Map();
    const readings = [];
    const hooks = [];
    for (const testModule of testModules) {
      const file = fileOf(testModule.moduleId);
      for (const testCase of testModule.children.allTests()) {
        const { state, errors } = testCase.result();
        const bodyMs = testCase.meta().bodyMs;
        const entry = { file, name: testCase.fullName, ms: (state === "passed" || state === "failed") && typeof bodyMs === "number" ? bodyMs : null, limitMs: testCase.options.timeout, state: state === "passed" ? "passed" : state === "failed" ? (cut(errors, CASE_CUT) ? "cut" : "failed") : "skipped" };
        cases.push(entry.state === "cut" ? { ...entry, awaiting: testCase.meta().awaiting ?? [] } : entry);
      }
      const times = /** @type {{ waits?: Wait[], hooks?: Hook[], readings?: { name: string | null, what: string, value: number }[] } | undefined} */ (testModule.meta().owleryTimes);
      // A process names a suite or a case as its task does, with the file in front, which `file` holds and a case's entry leaves out.
      const named = (/** @type {string | null} */ name) => (name?.startsWith(`${file} > `) ? name.slice(file.length + 3) : name);
      for (const hook of times?.hooks ?? []) hooks.push({ file, of: named(hook.of), at: named(hook.at), kind: hook.kind, order: hook.order, ms: hook.ms, state: hook.state });
      for (const wait of times?.waits ?? []) {
        const key = `${wait.site}\0${wait.kind}\0${String(wait.boundMs)}`;
        const joined = waits.get(key);
        if (joined === undefined) waits.set(key, { ...wait });
        else waits.set(key, { ...joined, calls: joined.calls + wait.calls, longestMs: wait.longestMs === null ? joined.longestMs : Math.max(joined.longestMs ?? 0, wait.longestMs), ranOut: joined.ranOut + wait.ranOut, pending: joined.pending + wait.pending });
      }
      for (const reading of times?.readings ?? []) readings.push({ file, ...reading, name: named(reading.name) });
    }
    return { ended: reason, loadAtStart: this.loadAtStart, loadAtEnd: this.load(), cases, hooks, waits: [...waits.values()], readings };
  }
}
