// layer: logic
// The reporter `scripts/test-times.mjs`, which reports after a run each
// layer's times against its file budget, and what set the run's wall time.
// Each case hands the reporter the modules vitest would, with the project
// and the times a case gives them, queues and ends each at the time of a
// clock of its own, with an environment of its own, and reads what it
// printed and what it wrote.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import TestTimes from "../scripts/test-times.mjs";

const ROOT = "/w/owlery/apps/desktop";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-test-times-"));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/**
 * A module as vitest hands it to a reporter, whose times sum to `ms`: the
 * setup of its environment, its preparation, its collection and its setup
 * files take 1 ms each, and its cases and hooks the rest. Its project runs
 * `atOnce` files at once, in the group after the others where it is the
 * built app's, and the module is queued `startMs` after the run starts.
 */
function module(file: string, layer: string, ms: number, startMs = 0, atOnce = layer === "app" ? 3 : 8) {
  return {
    moduleId: `${ROOT}/${file}`,
    project: { name: layer, config: { maxWorkers: atOnce, sequence: { groupOrder: layer === "app" ? 1 : 0 } } },
    diagnostic: () => ({ environmentSetupDuration: 1, prepareDuration: 1, collectDuration: 1, setupDuration: 1, duration: ms - 4 }),
    startMs,
    ms,
  };
}

type Module = ReturnType<typeof module>;

const MODULES = [
  module("test/a.test.ts", "logic", 800),
  module("test/b.test.ts", "logic", 6_200),
  module("test/chain.test.ts", "pty", 575_000, 100),
  module("test/gate.test.ts", "pty", 12_500, 800),
  module("test/menu.test.ts", "app", 40_000, 575_500),
];

/** A reporter whose clock stands where a case sets it, which starts its run at 1 s. */
function reporterOf(env: Record<string, string>, printed: string[]): { reporter: TestTimes; at: (ms: number) => void } {
  let clock = 1_000;
  const reporter = new TestTimes({ env, write: (text: string) => printed.push(text), now: () => clock, cores: 12 });
  reporter.onInit({ config: { root: ROOT } });
  reporter.onTestRunStart();
  return { reporter, at: (ms) => (clock = 1_000 + ms) };
}

/** Each module's queue and end, `[time, act]`, in the order of their times. */
function events(reporter: TestTimes, modules: readonly Module[]): [number, () => void][] {
  return modules.flatMap((one): [number, () => void][] => [
    [one.startMs, () => reporter.onTestModuleQueued(one)],
    [one.startMs + one.ms, () => reporter.onTestModuleEnd(one)],
  ]);
}

/** Runs the reporter over the modules, queued and ended at their times, in a run of `wallMs` by its clock, and gives what it printed. */
async function report(env: Record<string, string>, modules: readonly Module[] = MODULES, wallMs = 616_000): Promise<string> {
  const printed: string[] = [];
  const { reporter, at } = reporterOf(env, printed);
  for (const [time, act] of events(reporter, modules).sort(([a], [b]) => a - b)) {
    at(time);
    act();
  }
  at(wallMs);
  // Vitest also hands the errors no case caught and why the run ended, which the reporter does not read.
  reporter.onTestRunEnd(modules);
  return printed.join("");
}

/** The lines of the table and the account of a run of `MODULES` with no slot wait read. */
const PRINTED = [
  "Test times against each layer's file budget, in a run of 616.0 s (scripts/layers.mjs):",
  "  logic    2 files, 7.0 s in all, the longest 6.2 s, test/b.test.ts; budget 5.0 s a file",
  "  pty      2 files, 587.5 s in all, the longest 575.0 s, test/chain.test.ts; budget 60.0 s a file",
  "  app      1 file, 40.0 s in all, the longest 40.0 s, test/menu.test.ts; budget 100.0 s a file",
  "  past its budget: test/chain.test.ts, 575.0 s of the pty layer's 60.0 s",
  "  past its budget: test/b.test.ts, 6.2 s of the logic layer's 5.0 s",
  "What set the run's 616.0 s (scripts/wall-time.mjs), with no wait for the machine's slots read, since vitest started without the launcher: 0.0 s before its first file, then each group of files that ran together, one after another:",
  "  logic, pty: 575.1 s across, 594.5 s of files 8 at once, a bound of 74.3 s and 500.8 s above it; the last to start test/gate.test.ts at 0.8 s, the longest test/chain.test.ts, 575.0 s",
  "  app: 40.0 s across, 40.0 s of files 3 at once, a bound of 13.3 s and 26.7 s above it; the last to start test/menu.test.ts at 575.5 s, the longest test/menu.test.ts, 40.0 s",
  "",
];

describe("the report of a run's times", () => {
  it("prints each layer's file count, the sum and the longest file, one line for each file past its layer's file budget, and then what set the run's wall time (A2)", async () => {
    expect(await report({})).toBe(PRINTED.join("\n"));
  });

  it("writes the same as JSON to the file OWLERY_TEST_TIMES names, with each file's start and end in the run, its groups, the machine's cores, the counts it ran at, its slot wait and whether it measured (A1)", async () => {
    const file = join(folder(), "times.json");
    await report({ OWLERY_TEST_TIMES: file, OWLERY_TEST_SLOT_WAIT_MS: "1200", OWLERY_TEST_ALONE: "1" });
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({
      wallMs: 616_000,
      cores: 12,
      // The tree's counts on the reporter's 12 cores; each group's count is its project's, which the modules give.
      atOnce: { before: 8, app: 6 },
      alone: true,
      slotWaitMs: 1_200,
      layers: {
        logic: { files: 2, sumMs: 7_000, longestMs: 6_200, longest: "test/b.test.ts" },
        pty: { files: 2, sumMs: 587_500, longestMs: 575_000, longest: "test/chain.test.ts" },
        app: { files: 1, sumMs: 40_000, longestMs: 40_000, longest: "test/menu.test.ts" },
      },
      groups: [
        { layers: ["logic", "pty"], atOnce: 8, startMs: 0, endMs: 575_100, files: 4, sumMs: 594_500, boundMs: 74_313, gapMs: 500_787, lastStart: { file: "test/gate.test.ts", startMs: 800 }, longest: { file: "test/chain.test.ts", startMs: 100, endMs: 575_100 } },
        { layers: ["app"], atOnce: 3, startMs: 575_500, endMs: 615_500, files: 1, sumMs: 40_000, boundMs: 13_333, gapMs: 26_667, lastStart: { file: "test/menu.test.ts", startMs: 575_500 }, longest: { file: "test/menu.test.ts", startMs: 575_500, endMs: 615_500 } },
      ],
      files: [
        { file: "test/chain.test.ts", layer: "pty", ms: 575_000, budgetMs: 60_000, over: true, startMs: 100, endMs: 575_100 },
        { file: "test/menu.test.ts", layer: "app", ms: 40_000, budgetMs: 100_000, over: false, startMs: 575_500, endMs: 615_500 },
        { file: "test/gate.test.ts", layer: "pty", ms: 12_500, budgetMs: 60_000, over: false, startMs: 800, endMs: 13_300 },
        { file: "test/b.test.ts", layer: "logic", ms: 6_200, budgetMs: 5_000, over: true, startMs: 0, endMs: 6_200 },
        { file: "test/a.test.ts", layer: "logic", ms: 800, budgetMs: 5_000, over: false, startMs: 0, endMs: 800 },
      ],
    });
  });

  it("records the counts a run that measures names, no slot wait where the launcher gave no number of milliseconds, a run that did not measure, and a file never queued as starting its time before its end (A1, A5)", async () => {
    const file = join(folder(), "times.json");
    const printed: string[] = [];
    const { reporter, at } = reporterOf({ OWLERY_TEST_TIMES: file, OWLERY_TEST_AT_ONCE: "5,2", OWLERY_TEST_ALONE: "0", OWLERY_TEST_SLOT_WAIT_MS: "soon" }, printed);
    const queued = module("test/a.test.ts", "logic", 3_000, 500, 5);
    // A file that failed as it was loaded, whose queue no event gave.
    const unqueued = module("test/b.test.ts", "logic", 1_000, 0, 5);
    at(500);
    reporter.onTestModuleQueued(queued);
    at(3_500);
    reporter.onTestModuleEnd(unqueued);
    // The queued file ends half a second later than its queue and its time give, so its start is read from its queue and not from its time.
    at(4_000);
    reporter.onTestModuleEnd(queued);
    at(4_500);
    reporter.onTestRunEnd([queued, unqueued]);
    const record = JSON.parse(readFileSync(file, "utf8"));
    expect([record.atOnce, record.alone, record.slotWaitMs, record.files.map(({ startMs, endMs }: { startMs: number; endMs: number }) => [startMs, endMs])]).toEqual([{ before: 5, app: 2 }, false, null, [[500, 4_000], [2_500, 3_500]]]);
    expect(printed.join("").split("\n").find((line) => line.startsWith("What set"))).toBe("What set the run's 4.5 s (scripts/wall-time.mjs), with no wait for the machine's slots read, since vitest started without the launcher: 0.5 s before its first file, then each group of files that ran together, one after another:");
  });

  it("keeps each of two runs at once to its own record (A3)", async () => {
    const [first, second] = [join(folder(), "first.json"), join(folder(), "second.json")];
    const one = reporterOf({ OWLERY_TEST_TIMES: first }, []);
    const two = reporterOf({ OWLERY_TEST_TIMES: second, OWLERY_TEST_SLOT_WAIT_MS: "900" }, []);
    const ones = [module("test/a.test.ts", "logic", 1_000, 0), module("test/c.test.ts", "pty", 2_000, 300)];
    const twos = [module("test/b.test.ts", "process", 1_500, 100), module("test/d.test.ts", "app", 500, 2_000)];
    const both = [...events(one.reporter, ones).map(([time, act]): [number, () => void] => [time, () => (one.at(time), act())]), ...events(two.reporter, twos).map(([time, act]): [number, () => void] => [time, () => (two.at(time), act())])];
    for (const [, act] of both.sort(([a], [b]) => a - b)) act();
    one.at(2_500);
    one.reporter.onTestRunEnd(ones);
    two.at(2_600);
    two.reporter.onTestRunEnd(twos);
    const read = (path: string): { slotWaitMs: number | null; groups: { layers: string[]; startMs: number; endMs: number }[]; files: { file: string }[] } => JSON.parse(readFileSync(path, "utf8"));
    const shape = (path: string): unknown => {
      const { slotWaitMs, groups, files } = read(path);
      return { slotWaitMs, groups: groups.map(({ layers, startMs, endMs }) => [layers, startMs, endMs]), files: files.map(({ file }) => file) };
    };
    expect([shape(first), shape(second)]).toEqual([
      { slotWaitMs: null, groups: [[["logic", "pty"], 0, 2_300]], files: ["test/c.test.ts", "test/a.test.ts"] },
      { slotWaitMs: 900, groups: [[["process"], 100, 1_600], [["app"], 2_000, 2_500]], files: ["test/b.test.ts", "test/d.test.ts"] },
    ]);
  });

  it("writes on GitHub the table and the account to the step summary and one warning annotation for each file past its budget, named from the workspace (A2)", async () => {
    const summary = join(folder(), "summary.md");
    writeFileSync(summary, "what an earlier step wrote\n");
    const printed = await report({ GITHUB_ACTIONS: "true", GITHUB_STEP_SUMMARY: summary, GITHUB_WORKSPACE: "/w/owlery", OWLERY_TEST_SLOT_WAIT_MS: "0" });
    expect(printed.split("\n").filter((line) => line.startsWith("::"))).toEqual([
      "::warning file=apps/desktop/test/chain.test.ts,title=Past its layer's budget::test/chain.test.ts took 575.0 s, past the pty layer's file budget of 60.0 s",
      "::warning file=apps/desktop/test/b.test.ts,title=Past its layer's budget::test/b.test.ts took 6.2 s, past the logic layer's file budget of 5.0 s",
    ]);
    expect(readFileSync(summary, "utf8")).toBe(
      [
        "what an earlier step wrote",
        "### Test times, in a run of 616.0 s",
        "",
        "| Layer | Files | In all | Longest | Budget a file |",
        "|---|---|---|---|---|",
        "| logic | 2 | 7.0 s | 6.2 s, `test/b.test.ts` | 5.0 s |",
        "| pty | 2 | 587.5 s | 575.0 s, `test/chain.test.ts` | 60.0 s |",
        "| app | 1 | 40.0 s | 40.0 s, `test/menu.test.ts` | 100.0 s |",
        "",
        "Past its budget: `test/chain.test.ts` 575.0 s of 60.0 s, `test/b.test.ts` 6.2 s of 5.0 s.",
        "",
        "### What set the run's 616.0 s",
        "",
        "After 0.0 s of waiting for the machine's slots, 0.0 s before its first file, then each group of files that ran together, one after another.",
        "",
        "| Group | Span | Files' sum | At once | Bound | Above the bound | Last to start | Longest |",
        "|---|---|---|---|---|---|---|---|",
        "| logic, pty | 575.1 s | 594.5 s | 8 | 74.3 s | 500.8 s | `test/gate.test.ts` at 0.8 s | `test/chain.test.ts`, 575.0 s |",
        "| app | 40.0 s | 40.0 s | 3 | 13.3 s | 26.7 s | `test/menu.test.ts` at 575.5 s | `test/menu.test.ts`, 40.0 s |",
        "",
      ].join("\n"),
    );
  });

  it("prints the layer `daemon` between `process` and `pty` with its budget of 60 s a file, and names a `daemon` file past it (A4)", async () => {
    const modules = [module("test/a.test.ts", "process", 3_000), module("test/b.test.ts", "daemon", 61_000), module("test/c.test.ts", "daemon", 2_000), module("test/d.test.ts", "pty", 4_000)];
    expect((await report({}, modules, 70_000)).split("\n").slice(0, 6)).toEqual([
      "Test times against each layer's file budget, in a run of 70.0 s (scripts/layers.mjs):",
      "  process  1 file, 3.0 s in all, the longest 3.0 s, test/a.test.ts; budget 60.0 s a file",
      "  daemon   2 files, 63.0 s in all, the longest 61.0 s, test/b.test.ts; budget 60.0 s a file",
      "  pty      1 file, 4.0 s in all, the longest 4.0 s, test/d.test.ts; budget 60.0 s a file",
      "  past its budget: test/b.test.ts, 61.0 s of the daemon layer's 60.0 s",
      "What set the run's 70.0 s (scripts/wall-time.mjs), with no wait for the machine's slots read, since vitest started without the launcher: 0.0 s before its first file, then each group of files that ran together, one after another:",
    ]);
  });

  it("writes nothing for GitHub off GitHub, and prints no line past a budget where every file is within its own", async () => {
    const summary = join(folder(), "summary.md");
    const printed = await report({ GITHUB_STEP_SUMMARY: summary }, [module("test/a.test.ts", "logic", 5_000)], 5_100);
    expect(printed).toBe(
      [
        "Test times against each layer's file budget, in a run of 5.1 s (scripts/layers.mjs):",
        "  logic    1 file, 5.0 s in all, the longest 5.0 s, test/a.test.ts; budget 5.0 s a file",
        "What set the run's 5.1 s (scripts/wall-time.mjs), with no wait for the machine's slots read, since vitest started without the launcher: 0.0 s before its first file, then each group of files that ran together, one after another:",
        "  logic: 5.0 s across, 5.0 s of files 8 at once, a bound of 0.6 s and 4.4 s above it; the last to start test/a.test.ts at 0.0 s, the longest test/a.test.ts, 5.0 s",
        "",
      ].join("\n"),
    );
    expect(() => readFileSync(summary)).toThrow("ENOENT");
  });

  it("never throws, so the run's exit stays its own: a file it cannot write and a module it cannot read each print one line", async () => {
    const unwritable = join(folder(), "no-such-folder", "times.json");
    const printed = await report({ OWLERY_TEST_TIMES: unwritable }, [module("test/a.test.ts", "logic", 800)]);
    expect(printed.split("\n").at(-2)).toMatch(/^The test times could not be written to .*no-such-folder\/times\.json: ENOENT/);
    const broken = { ...module("test/x.test.ts", "logic", 800), diagnostic: () => { throw new Error("no diagnostic"); } };
    expect(await report({}, [broken])).toBe("The test times could not be reported: no diagnostic\n");
  });
});
