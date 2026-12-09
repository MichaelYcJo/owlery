// layer: logic
// The record the reporter `scripts/case-times.mjs` writes of how long each
// case, hook and wait of a run took, to the file `OWLERY_CASE_TIMES` names
// (H1 of issue #1141). Each case hands the reporter the modules and the
// hooks' reports vitest would, an environment and a clock of its own, and
// starts no process. What a test file's process records of its waits and
// readings, and hands the reporter on the file's meta, stands in
// `apps/desktop/test/waits-calls.test.ts`, and the naming of a cut case's
// waits in `apps/desktop/test/waits.test.ts`.
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import CaseTimes from "../scripts/case-times.mjs";
import { ownPath } from "./own-repository";

// The suite's configuration names the reporter by this path, so the path is taken from `ownPath`.
const REPORTER = realpathSync(ownPath("apps/desktop/scripts/case-times.mjs", __filename));

/** The folder the run's root stands for. */
const ROOT = "/the/app";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-case-times-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

type Errors = { message: string }[];

/** A case as vitest hands it inside a module. */
function testCase(moduleId: string, fullName: string, { state = "passed", ms = 12, timeout = 60_000, errors = [] as Errors, meta = {} as Record<string, unknown> } = {}) {
  return {
    type: "test",
    id: `${moduleId}:${fullName}`,
    fullName,
    module: { moduleId },
    options: { timeout },
    meta: () => meta,
    result: () => ({ state, errors: state === "passed" || state === "failed" ? errors : undefined }),
    diagnostic: () => (state === "skipped" ? undefined : { duration: ms }),
  };
}

/** A module as vitest hands it to a reporter: its path, its cases, its errors and the meta its process attached. */
function module(moduleId: string, cases: ReturnType<typeof testCase>[], meta: Record<string, unknown> = {}, errors: Errors = []) {
  return {
    type: "module",
    id: moduleId,
    moduleId,
    meta: () => meta,
    errors: () => errors,
    children: { allTests: () => cases[Symbol.iterator]() },
  };
}

/** A suite as vitest hands it to a hook's report. */
function suite(moduleId: string, fullName: string, errors: Errors = []) {
  return { type: "suite", id: `${moduleId}>${fullName}`, fullName, module: { moduleId }, errors: () => errors };
}

type Entity = ReturnType<typeof testCase> | ReturnType<typeof module> | ReturnType<typeof suite>;
type Hook = { kind: "start" | "end"; name: string; entity: Entity; at: number };

/** Runs the reporter over a run: its start at 0 ms, each hook's report at its time, and its end over `modules`, and gives what it printed. */
function report(env: Record<string, string | undefined>, { modules = [] as unknown[], hooks = [] as Hook[], reason = "passed", loads = [0.5, 1.5] } = {}): string {
  const printed: string[] = [];
  let now = 0;
  const load = [...loads];
  const reporter = new CaseTimes({ env, write: (text: string) => printed.push(text), now: () => now, load: () => load.shift() ?? -1 });
  reporter.onInit({ config: { root: ROOT } });
  reporter.onTestRunStart();
  for (const hook of hooks) {
    now = hook.at;
    const context = { name: hook.name, entity: hook.entity } as Parameters<CaseTimes["onHookStart"]>[0];
    if (hook.kind === "start") reporter.onHookStart(context);
    else reporter.onHookEnd(context);
  }
  reporter.onTestRunEnd(modules as Parameters<CaseTimes["onTestRunEnd"]>[0], [], reason as Parameters<CaseTimes["onTestRunEnd"]>[2]);
  return printed.join("");
}

/** The record the reporter wrote to `path`. */
const record = (path: string) => JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;

const TIMED_OUT = "Test timed out in 300ms.\nIf this is a long-running test, pass a timeout value as the last argument or configure it globally with \"testTimeout\".";
const HOOK_TIMED_OUT = "Hook timed out in 10000ms.\nIf this is a long-running hook, pass a timeout value as the last argument or configure it globally with \"hookTimeout\".";

describe("the record of each case's, hook's and wait's time (A2, A3)", () => {
  it("names each case by its file from the run's root and its full name, with its time, its limit and its state, a cut case with the waits it awaited, and a skipped case with no time", () => {
    const target = join(folder(), "cases.json");
    const awaiting = [{ site: "test/a.test.ts:12", what: "the window", waitedMs: 290 }];
    const printed = report(
      { OWLERY_CASE_TIMES: target },
      {
        modules: [
          module(`${ROOT}/test/a.test.ts`, [
            testCase(`${ROOT}/test/a.test.ts`, "a group > passes", { ms: 40 }),
            // A case whose own wait ran out failed, though its message says it timed out: only Vitest's sentence of a case's limit cuts it.
            testCase(`${ROOT}/test/a.test.ts`, "a group > fails", { state: "failed", ms: 5, errors: [{ message: "timed out after 30000 ms waiting for the window; the last value read was undefined" }] }),
            testCase(`${ROOT}/test/a.test.ts`, "is cut", { state: "failed", ms: 301, timeout: 300, errors: [{ message: TIMED_OUT }], meta: { awaiting } }),
            testCase(`${ROOT}/test/a.test.ts`, "is skipped", { state: "skipped" }),
          ]),
        ],
        reason: "failed",
      },
    );
    expect(printed).toBe("");
    expect(record(target)).toEqual({
      ended: "failed",
      loadAtStart: 0.5,
      loadAtEnd: 1.5,
      cases: [
        { file: "test/a.test.ts", name: "a group > passes", ms: 40, limitMs: 60_000, state: "passed" },
        { file: "test/a.test.ts", name: "a group > fails", ms: 5, limitMs: 60_000, state: "failed" },
        { file: "test/a.test.ts", name: "is cut", ms: 301, limitMs: 300, state: "cut", awaiting },
        { file: "test/a.test.ts", name: "is skipped", ms: null, limitMs: 60_000, state: "skipped" },
      ],
      hooks: [],
      waits: [],
      readings: [],
    });
  });

  it("names a cut case that awaited no wait with an empty list, and gives a case that has not ended in an interrupted run no time and the state `skipped`", () => {
    const target = join(folder(), "cases.json");
    report(
      { OWLERY_CASE_TIMES: target },
      {
        modules: [module(`${ROOT}/test/b.test.ts`, [testCase(`${ROOT}/test/b.test.ts`, "is cut", { state: "failed", ms: 300, timeout: 300, errors: [{ message: TIMED_OUT }] }), testCase(`${ROOT}/test/b.test.ts`, "never ran", { state: "pending" })])],
        reason: "interrupted",
      },
    );
    expect(record(target)).toMatchObject({
      ended: "interrupted",
      cases: [
        { file: "test/b.test.ts", name: "is cut", ms: 300, limitMs: 300, state: "cut", awaiting: [] },
        { file: "test/b.test.ts", name: "never ran", ms: null, limitMs: 60_000, state: "skipped" },
      ],
    });
  });

  it("times each kind of hook on a file, a suite or a case from its start to its end on the reporter's clock, a hook with no end as cut where its entity's errors hold Vitest's message of a hook's limit, and as failed otherwise", () => {
    const target = join(folder(), "cases.json");
    const a = `${ROOT}/test/a.test.ts`;
    const passes = testCase(a, "a group > passes");
    const cutHook = testCase(a, "a group > its hook is cut", { state: "failed", errors: [{ message: HOOK_TIMED_OUT }] });
    const failedHook = testCase(a, "a group > its hook fails", { state: "failed", errors: [{ message: "the hook threw" }] });
    const group = suite(a, "a group");
    const file = module(a, [passes, cutHook, failedHook], {}, [{ message: HOOK_TIMED_OUT }]);
    report(
      { OWLERY_CASE_TIMES: target },
      {
        modules: [file],
        hooks: [
          { kind: "start", name: "beforeAll", entity: file, at: 100 },
          { kind: "end", name: "beforeAll", entity: file, at: 1_100 },
          { kind: "start", name: "beforeAll", entity: group, at: 1_200 },
          { kind: "end", name: "beforeAll", entity: group, at: 1_250 },
          { kind: "start", name: "beforeEach", entity: passes, at: 1_300 },
          { kind: "end", name: "beforeEach", entity: passes, at: 1_400 },
          // An end whose start the reporter never read is no hook of the record.
          { kind: "end", name: "afterEach", entity: passes, at: 1_450 },
          { kind: "start", name: "afterEach", entity: cutHook, at: 1_500 },
          { kind: "start", name: "beforeEach", entity: failedHook, at: 11_600 },
          { kind: "start", name: "afterAll", entity: file, at: 11_700 },
        ],
      },
    );
    expect(record(target).hooks).toEqual([
      { file: "test/a.test.ts", of: null, kind: "beforeAll", ms: 1_000, state: "passed" },
      { file: "test/a.test.ts", of: "a group", kind: "beforeAll", ms: 50, state: "passed" },
      { file: "test/a.test.ts", of: "a group > passes", kind: "beforeEach", ms: 100, state: "passed" },
      { file: "test/a.test.ts", of: "a group > its hook is cut", kind: "afterEach", ms: null, state: "cut" },
      { file: "test/a.test.ts", of: "a group > its hook fails", kind: "beforeEach", ms: null, state: "failed" },
      { file: "test/a.test.ts", of: null, kind: "afterAll", ms: null, state: "cut" },
    ]);
  });

  it("joins the waits each test file's process recorded by their site, kind and bound, and names each reading with its file and its case's name as the case's own entry names it", () => {
    const target = join(folder(), "cases.json");
    const wait = (site: string, boundMs: number | null, calls: number, longestMs: number | null, ranOut: number, pending: number) => ({ site, kind: "until", boundMs, calls, longestMs, ranOut, pending });
    report(
      { OWLERY_CASE_TIMES: target },
      {
        modules: [
          module(`${ROOT}/test/a.test.ts`, [], { owleryTimes: { waits: [wait("test/built-app.ts:604", null, 3, 400, 0, 1), wait("test/a.test.ts:9", 5_000, 1, null, 1, 0)], readings: [{ name: "test/a.test.ts > a group > a case", what: "a loop's milliseconds", value: 41.5 }, { name: null, what: "a hook's reading", value: 2 }] } }),
          module(`${ROOT}/test/b.test.ts`, [], { owleryTimes: { waits: [wait("test/built-app.ts:604", null, 2, 300, 1, 1)], readings: [] } }),
          module(`${ROOT}/test/c.test.ts`, [], { owleryTimes: { waits: [wait("test/a.test.ts:9", 5_000, 2, null, 2, 0), wait("test/built-app.ts:604", 2_000, 1, 10, 0, 0)], readings: [] } }),
          module(`${ROOT}/test/d.test.ts`, []),
        ],
      },
    );
    expect(record(target)).toMatchObject({
      waits: [wait("test/built-app.ts:604", null, 5, 400, 1, 2), wait("test/a.test.ts:9", 5_000, 3, null, 3, 0), wait("test/built-app.ts:604", 2_000, 1, 10, 0, 0)],
      readings: [
        { file: "test/a.test.ts", name: "a group > a case", what: "a loop's milliseconds", value: 41.5 },
        { file: "test/a.test.ts", name: null, what: "a hook's reading", value: 2 },
      ],
    });
  });

  it("writes nothing and prints nothing where no variable names a file", () => {
    const dir = folder();
    expect(report({}, { modules: [module(join(dir, "x.test.ts"), [testCase(join(dir, "x.test.ts"), "a case")])] })).toBe("");
    expect(readdirSync(dir)).toEqual([]);
  });

  it("never throws, so the run's exit stays its own: a file it cannot write and a module it cannot read each print one line and write no record", () => {
    const unwritable = join(folder(), "no-such-folder", "cases.json");
    expect(report({ OWLERY_CASE_TIMES: unwritable }, { modules: [module(`${ROOT}/test/a.test.ts`, [])] })).toMatch(/^The case times could not be written to .*no-such-folder\/cases\.json: ENOENT[^\n]*\n$/);
    const target = join(folder(), "cases.json");
    const broken = { ...module(`${ROOT}/test/x.test.ts`, []), meta: () => { throw new Error("no meta"); } };
    expect(report({ OWLERY_CASE_TIMES: target }, { modules: [broken] })).toBe("The case times could not be recorded: no meta\n");
    expect(() => readFileSync(target)).toThrow("ENOENT");
  });

  it("takes the variable out of the environment it was given, so a vitest run a case starts, which inherits the run's environment, writes no record over this run's", () => {
    const env: Record<string, string> = { OWLERY_CASE_TIMES: "/the/run/cases.json", PATH: "/bin" };
    new CaseTimes({ env });
    expect(env).toEqual({ PATH: "/bin" });
  });

  it("is a reporter of the suite's configuration, so each run the launcher starts in the app's folder writes it where the variable names a file", async () => {
    const { default: config } = await import("../vitest.config.mjs");
    expect(config.test?.reporters).toContain(REPORTER);
  });
});
