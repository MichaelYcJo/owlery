// A reporter of the suite, named in `vitest.config.mts` beside vitest's own,
// `test-times.mjs` and `test-failures.mjs`: where the variable
// `OWLERY_CASE_TIMES` names a file, it writes there once, whole, at the run's
// end, how long each case, hook and wait of the run took, as JSON (issue
// #1141):
//
//   {"ended": "passed" | "failed" | "interrupted", "loadAtStart": <1-minute load>, "loadAtEnd": <1-minute load>,
//    "cases": [{"file", "name", "ms", "limitMs", "state": "passed" | "failed" | "cut" | "skipped", "awaiting"?: [{"site", "what", "waitedMs"}]}],
//    "hooks": [{"file", "of", "kind", "ms", "state": "passed" | "failed" | "cut"}],
//    "waits": [{"site", "kind", "boundMs", "calls", "longestMs", "ranOut", "pending"}],
//    "readings": [{"file", "name", "what", "value"}]}
//
// Each `file` is the test file's path from the run's root, as the record of
// `test-times.mjs` names it, and the record holds no field of that record.
// A case is `cut` where Vitest ended it at its limit, which its error's
// message says in Vitest's own words, and its `awaiting` is the list the
// setup file `test/running-case.ts` put on its meta. A case with no result,
// as one an interrupted run never ended, is `skipped`, with no time. A hook's
// time runs from Vitest's report of the start of its kind on a file, a suite
// or a case to its report of their end, on this reporter's clock, and Vitest
// reports no end where one of them failed: such a hook is `cut` where its
// file's, suite's or case's errors hold Vitest's message of a hook's limit,
// and `failed` otherwise. The waits and readings are what each test file's
// process recorded (`test/recorded-times.ts`) and handed on the file's meta,
// the waits of all files joined by their site, kind and bound. A case's
// `name`, and a reading's, is the case's full name with no file, which
// `file` holds.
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

/** The opening of the message of the error Vitest ends a hook with at its limit. */
const HOOK_CUT = "Hook timed out in ";

/**
 * @typedef {{ message: string }} Failure
 * @typedef {{ type: "test", id: string, fullName: string, module: { moduleId: string }, options: { timeout: number | undefined }, meta: () => Record<string, unknown>, result: () => { state: string, errors: readonly Failure[] | undefined }, diagnostic: () => { duration: number } | undefined }} Case
 * @typedef {{ type: "suite", id: string, fullName: string, module: { moduleId: string }, errors: () => readonly Failure[] }} Suite
 * @typedef {{ type: "module", id: string, moduleId: string, meta: () => Record<string, unknown>, errors: () => readonly Failure[], children: { allTests: () => Iterable<Case> } }} Module
 * @typedef {{ name: "beforeAll" | "afterAll" | "beforeEach" | "afterEach", entity: Case | Suite | Module }} HookContext
 * @typedef {{ site: string, kind: string, boundMs: number | null, calls: number, longestMs: number | null, ranOut: number, pending: number }} Wait
 */

export default class CaseTimes {
  /** @param {{ env?: Record<string, string | undefined>, write?: (text: string) => void, now?: () => number, load?: () => number }} options */
  constructor({ env = process.env, write = (text) => void process.stderr.write(text), now = Date.now, load = () => /** @type {number} */ (loadavg()[0]) } = {}) {
    this.target = env.OWLERY_CASE_TIMES;
    delete env.OWLERY_CASE_TIMES;
    this.write = write;
    this.now = now;
    this.load = load;
    this.root = process.cwd();
    this.loadAtStart = /** @type {number | null} */ (null);
    /** Each kind of hook on each file, suite or case, by the entity's id and the kind, with when its start and its end came. @type {Map<string, { context: HookContext, start: number, end: number | null }>} */
    this.hooks = new Map();
  }

  /** @param {{ config: { root: string } }} vitest */
  onInit(vitest) {
    this.root = vitest.config.root;
  }

  onTestRunStart() {
    if (this.target) this.loadAtStart = this.load();
  }

  /** @param {HookContext} context */
  onHookStart(context) {
    this.hooks.set(`${context.entity.id}\0${context.name}`, { context, start: this.now(), end: null });
  }

  /** @param {HookContext} context */
  onHookEnd(context) {
    const hook = this.hooks.get(`${context.entity.id}\0${context.name}`);
    if (hook !== undefined) hook.end = this.now();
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
    for (const testModule of testModules) {
      const file = fileOf(testModule.moduleId);
      for (const testCase of testModule.children.allTests()) {
        const { state, errors } = testCase.result();
        const entry = { file, name: testCase.fullName, ms: state === "passed" || state === "failed" ? (testCase.diagnostic()?.duration ?? null) : null, limitMs: testCase.options.timeout ?? null, state: state === "passed" ? "passed" : state === "failed" ? (cut(errors, CASE_CUT) ? "cut" : "failed") : "skipped" };
        cases.push(entry.state === "cut" ? { ...entry, awaiting: testCase.meta().awaiting ?? [] } : entry);
      }
      const times = /** @type {{ waits?: Wait[], readings?: { name: string | null, what: string, value: number }[] } | undefined} */ (testModule.meta().owleryTimes);
      for (const wait of times?.waits ?? []) {
        const key = `${wait.site}\0${wait.kind}\0${String(wait.boundMs)}`;
        const joined = waits.get(key);
        if (joined === undefined) waits.set(key, { ...wait });
        else waits.set(key, { ...joined, calls: joined.calls + wait.calls, longestMs: wait.longestMs === null ? joined.longestMs : Math.max(joined.longestMs ?? 0, wait.longestMs), ranOut: joined.ranOut + wait.ranOut, pending: joined.pending + wait.pending });
      }
      // A reading names its case as the case's mark does, with the file in front, which `file` holds and a case's entry leaves out.
      for (const reading of times?.readings ?? []) readings.push({ file, ...reading, name: reading.name?.startsWith(`${file} > `) ? reading.name.slice(file.length + 3) : reading.name });
    }
    const hooks = [...this.hooks.values()].map(({ context: { name, entity }, start, end }) => {
      const errors = entity.type === "test" ? entity.result().errors : entity.errors();
      return { file: fileOf(entity.type === "module" ? entity.moduleId : entity.module.moduleId), of: entity.type === "module" ? null : entity.fullName, kind: name, ms: end === null ? null : end - start, state: end !== null ? "passed" : cut(errors, HOOK_CUT) ? "cut" : "failed" };
    });
    return { ended: reason, loadAtStart: this.loadAtStart, loadAtEnd: this.load(), cases, hooks, waits: [...waits.values()], readings };
  }
}
