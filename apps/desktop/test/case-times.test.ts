// layer: logic
// The record the reporter `scripts/case-times.mjs` writes of how long each
// case, hook and wait of a run took, to the file `OWLERY_CASE_TIMES` names
// (H1 of issue #1141). Each case hands the reporter the modules vitest
// would, with the meta their processes put on them, and an environment of
// its own, and starts no process. What a test file's process records of its waits and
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

/** A case as vitest hands it inside a module, whose body took `ms` as its process timed it, where Vitest's own duration, which holds its hooks, is longer. */
function testCase(moduleId: string, fullName: string, { state = "passed", ms = 12 as number | null, timeout = 60_000, errors = [] as Errors, meta = {} as Record<string, unknown> } = {}) {
  return {
    type: "test",
    id: `${moduleId}:${fullName}`,
    fullName,
    module: { moduleId },
    options: { timeout },
    meta: () => (ms === null || state === "skipped" ? meta : { bodyMs: ms, ...meta }),
    result: () => ({ state, errors: state === "passed" || state === "failed" ? errors : undefined }),
    diagnostic: () => (state === "skipped" ? undefined : { duration: (ms ?? 0) + 800 }),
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

/** Runs the reporter over a run that ends over `modules`, and gives what it printed. */
function report(env: Record<string, string | undefined>, { modules = [] as unknown[], reason = "passed", loads = [0.5, 1.5] } = {}): string {
  const printed: string[] = [];
  const load = [...loads];
  const reporter = new CaseTimes({ env, write: (text: string) => printed.push(text), load: () => load.shift() ?? -1 });
  reporter.onInit({ config: { root: ROOT } });
  reporter.onTestRunStart();
  reporter.onTestRunEnd(modules as Parameters<CaseTimes["onTestRunEnd"]>[0], [], reason as Parameters<CaseTimes["onTestRunEnd"]>[2]);
  return printed.join("");
}

/** The record the reporter wrote to `path`. */
const record = (path: string) => JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;

const TIMED_OUT = "Test timed out in 300ms.\nIf this is a long-running test, pass a timeout value as the last argument or configure it globally with \"testTimeout\".";

describe("the record of each case's, hook's and wait's time (A2, A3)", () => {
  it("names each case by its file from the run's root and its full name, with the time of its body its process timed, its limit and its state, a cut case with the waits it awaited, and a skipped case and a case whose body never ran with no time", () => {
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
            testCase(`${ROOT}/test/a.test.ts`, "fails in its hook", { state: "failed", ms: null, errors: [{ message: "the hook threw" }] }),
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
        { file: "test/a.test.ts", name: "fails in its hook", ms: null, limitMs: 60_000, state: "failed" },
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

  it("names each run of a hook its process timed by its file, the suite or case it ran for, the suite that holds it, its kind, its place, its time and its state, each full name without the file", () => {
    const target = join(folder(), "cases.json");
    const hook = (of: string | null, at: string | null, kind: string, order: number, ms: number | null, state: string) => ({ of, at, kind, order, ms, state });
    report(
      { OWLERY_CASE_TIMES: target },
      {
        modules: [
          module(`${ROOT}/test/a.test.ts`, [], {
            owleryTimes: {
              waits: [],
              hooks: [
                hook(null, null, "beforeAll", 1, 1_500, "passed"),
                hook("test/a.test.ts > a group > a case", null, "beforeEach", 3, 300, "passed"),
                hook("test/a.test.ts > a group > a case", "test/a.test.ts > a group", "beforeEach", 0, 0, "passed"),
                hook("test/a.test.ts > a group", "test/a.test.ts > a group", "beforeAll", 0, 10_000, "cut"),
                hook("test/a.test.ts > a group > a case", "test/a.test.ts > a group", "afterEach", 0, 2, "failed"),
                hook(null, null, "afterAll", 2, null, "failed"),
              ],
              readings: [],
            },
          }),
        ],
      },
    );
    expect(record(target).hooks).toEqual([
      { file: "test/a.test.ts", ...hook(null, null, "beforeAll", 1, 1_500, "passed") },
      { file: "test/a.test.ts", ...hook("a group > a case", null, "beforeEach", 3, 300, "passed") },
      { file: "test/a.test.ts", ...hook("a group > a case", "a group", "beforeEach", 0, 0, "passed") },
      { file: "test/a.test.ts", ...hook("a group", "a group", "beforeAll", 0, 10_000, "cut") },
      { file: "test/a.test.ts", ...hook("a group > a case", "a group", "afterEach", 0, 2, "failed") },
      { file: "test/a.test.ts", ...hook(null, null, "afterAll", 2, null, "failed") },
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
