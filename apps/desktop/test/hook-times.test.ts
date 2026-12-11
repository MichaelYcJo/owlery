// layer: process
// The setup file `hook-times.ts`, which times each hook of a test file in
// the file's own process for the run's record of times (issue #1141), read
// in a run of a fixture file under the configuration's own projects in a
// vitest of its own (`fixture-projects.ts`). The fixture's last hook writes
// what its process recorded of its hooks. The reporter that joins the
// records of a run stands in `apps/desktop/test/case-times.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARGIN_MS, runUnderProjects, VITEST_HOOK_MS, type FixtureRun } from "./fixture-projects";
import { recordReading, type HookRecord } from "./recorded-times";
import { CASE_MS } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("each hook timed in its test file's own process (H1 `hooks`)", () => {
  let run: FixtureRun;
  /** How long the fixture's file-level `beforeAll` blocks its process. */
  const BLOCKS_MS = 400;
  /** How long the fixture's file-level `beforeEach` awaits. */
  const AWAITS_MS = 60;
  /** The limit of the fixture's hook that never settles. */
  const CUT_MS = 200;
  /** The limit of the fixture's hook whose cleanup never settles, which Vitest gives the cleanup too. */
  const CLEANUP_MS = 250;
  /** How far the fixture's case that fakes the clock moves it. */
  const MOVED_MS = 60_000;
  /**
   * The fixture run's timeout: past the limits of its six cases, under `CASE_MS`, and of the 35 runs of hooks and
   * cleanups at most that run in turn under `VITEST_HOOK_MS`: the two `beforeAll`s of the setup files and the three hooks
   * they give each case, the fixture's `beforeAll`, `afterAll` and `beforeEach` of each case, the hooks of its five
   * suites, and the cleanup of one of them.
   */
  const RUN_MS = 6 * CASE_MS + 35 * VITEST_HOOK_MS + MARGIN_MS;
  /** What the fixture's process recorded of its hooks. */
  let hooks: HookRecord[] = [];

  beforeAll(() => {
    run = runUnderProjects(
      {
        "hooks.test.ts": [
          "// layer: process",
          'import { writeFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { afterAll, afterEach, beforeAll, beforeEach, describe, it, vi } from "vitest";',
          "const blockFor = (ms: number): void => { const end = Date.now() + ms; while (Date.now() < end); };",
          `beforeAll(() => blockFor(${BLOCKS_MS}));`,
          `beforeEach(() => new Promise((resolve) => setTimeout(resolve, ${AWAITS_MS})));`,
          'afterAll(() => writeFileSync(join(process.env.FIXTURE_OUT ?? "", "hooks"), JSON.stringify((globalThis as Record<symbol, { hooks: unknown }>)[Symbol.for("owlery.recordedTimes")]?.hooks)));',
          'it("at the file", () => undefined);',
          'describe("nested", () => {',
          "  beforeEach(() => undefined);",
          '  it("nested case", () => undefined);',
          "});",
          'describe("cut", () => {',
          `  beforeAll(() => new Promise(() => undefined), ${CUT_MS});`,
          '  it("never runs", () => undefined);',
          "});",
          'describe("throws", () => {',
          '  beforeEach(() => { throw new Error("the hook threw"); });',
          '  it("fails in its hook", () => undefined);',
          "});",
          'describe("cleans up", () => {',
          `  beforeAll(() => () => new Promise(() => undefined), ${CLEANUP_MS});`,
          '  it("runs before the cleanup", () => undefined);',
          "});",
          'describe("fakes the clock", () => {',
          "  beforeEach(() => { vi.useFakeTimers(); });",
          "  afterEach(() => { vi.useRealTimers(); });",
          `  it("moves the clock", () => { vi.advanceTimersByTime(${MOVED_MS}); });`,
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
      { timeout: RUN_MS },
    );
    try {
      hooks = JSON.parse(readFileSync(join(run.out, "hooks"), "utf8")) as HookRecord[];
    } catch {
      // The run wrote no record, which the assertions name with what it printed.
    }
    // The hook encloses the fixture run's timeout.
  }, RUN_MS + MARGIN_MS);

  /** The runs of hooks held by the suite `at` of the fixture's file, null for the file, of `kind`. */
  const held = (at: string | null, kind: HookRecord["kind"]) => hooks.filter((hook) => hook.at === (at === null ? null : `test/hooks.test.ts > ${at}`) && hook.kind === kind);
  /** Of `runs`, the runs of the hook registered last, the fixture's own where the setup files hold hooks of the same kind before it. */
  const last = (runs: HookRecord[]) => runs.filter((hook) => hook.order === Math.max(...runs.map(({ order }) => order)));

  it("times a hook that blocks its process whole, and a hook that awaits, at each case it runs for, and times no hook of its own", () => {
    const [blocks] = last(held(null, "beforeAll"));
    expect(blocks, run.printed).toMatchObject({ of: null, at: null, kind: "beforeAll", state: "passed" });
    expect(blocks?.ms, run.printed).toBeGreaterThanOrEqual(BLOCKS_MS - 5);
    expect(Number.isInteger(blocks?.ms), run.printed).toBe(true);
    expect(held(null, "beforeAll").map(({ order }) => order), run.printed).not.toContain(0);
    const awaits = last(held(null, "beforeEach")).filter(({ of }) => of === "test/hooks.test.ts > at the file");
    expect(awaits.map(({ state }) => state), run.printed).toEqual(["passed"]);
    expect(awaits[0]?.ms, run.printed).toBeGreaterThanOrEqual(AWAITS_MS - 5);
  });

  it("gives a case's `beforeEach` held by its suite and the one held by the file an entry each, each named by the suite that holds it and its place among that suite's hooks of its kind", () => {
    const ofNested = hooks.filter(({ of, kind }) => of === "test/hooks.test.ts > nested > nested case" && kind === "beforeEach");
    expect(ofNested.filter(({ at }) => at === "test/hooks.test.ts > nested").map(({ order, state }) => ({ order, state })), run.printed).toEqual([{ order: 0, state: "passed" }]);
    expect(last(held(null, "beforeEach")).filter(({ of }) => of === "test/hooks.test.ts > nested > nested case").map(({ state }) => state), run.printed).toEqual(["passed"]);
  });

  it("names a hook Vitest ended at its limit cut, with its time to the cut, and a hook that threw failed", () => {
    const [cut] = held("cut", "beforeAll");
    expect(cut, run.printed).toMatchObject({ of: "test/hooks.test.ts > cut", order: 0, state: "cut" });
    expect(cut?.ms, run.printed).toBeGreaterThanOrEqual(CUT_MS - 5);
    expect(Number.isInteger(cut?.ms), run.printed).toBe(true);
    expect(held("throws", "beforeEach").map(({ of, state, ms }) => ({ of, state, timed: typeof ms === "number" })), run.printed).toEqual([{ of: "test/hooks.test.ts > throws > fails in its hook", state: "failed", timed: true }]);
  });

  it("keeps the limit Vitest gave a hook for the cleanup the hook gives back, which it does not time", () => {
    expect(held("cleans up", "beforeAll").map(({ state }) => state), run.printed).toEqual(["passed"]);
    expect(run.printed).toContain(`Hook timed out in ${CLEANUP_MS}ms`);
  });

  it("times a hook on the process's own clock, which a case's fake timers do not move, so a hook that fakes the clock and one that puts it back each read their own time", () => {
    const runs = [...held("fakes the clock", "beforeEach"), ...held("fakes the clock", "afterEach")];
    expect(runs.map(({ kind, state }) => ({ kind, state })), run.printed).toEqual([{ kind: "beforeEach", state: "passed" }, { kind: "afterEach", state: "passed" }]);
    for (const { kind, ms } of runs) {
      expect(ms, `${kind}: ${run.printed}`).toBeGreaterThanOrEqual(0);
      recordReading(`the milliseconds the ${kind} hook took around the fixture's case that moves the faked clock, on the process's own clock`, ms as number);
      // A hook timed on the faked clock would read the whole move, so the bound is the move itself.
      expect(ms, `${kind}: ${run.printed}`).toBeLessThan(MOVED_MS);
    }
  });
});
