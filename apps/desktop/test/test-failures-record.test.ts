// layer: logic
// The record the reporter `scripts/test-failures.mjs` writes of a run's
// failures, and of the files it skipped whole (#1140), to the file
// `OWLERY_TEST_FAILURES` names, and the failures with
// their messages it hands `scripts/kept-failures.mjs#keep` for the run the
// launcher names (issue #1517). Each case hands the
// reporter the modules vitest would and an environment of its own, and
// starts no process. The run the launcher starts, and what a case of that
// run saw, stand in `apps/desktop/test/test-failures.test.ts`.
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { keptRun } from "../scripts/kept-failures.mjs";
import TestFailures from "../scripts/test-failures.mjs";
import { ownPath } from "./own-repository";

const APP_DIR = realpathSync(join(__dirname, ".."));
// The suite's configuration names the reporter by this path, so the path is taken from `ownPath`.
const REPORTER = realpathSync(ownPath("apps/desktop/scripts/test-failures.mjs", __filename));

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-test-failures-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A case as vitest hands it inside a module: its full name, the names of the suites above it and its own joined by ` > `. */
const testCase = (fullName: string) => ({ fullName });

/** A module as vitest hands it to a reporter: its path, its state, and the cases `allTests("failed")` gives. */
function module(moduleId: string, state: string, failed: string[] = []) {
  return {
    moduleId,
    state: () => state,
    children: { allTests: (wanted?: string) => (wanted === "failed" ? failed.map(testCase) : [])[Symbol.iterator]() },
  };
}

type Modules = Parameters<TestFailures["onTestRunEnd"]>[0];

/** Runs the reporter over `modules`, as vitest ends a run, and gives what it printed. */
function report(options: ConstructorParameters<typeof TestFailures>[0], modules: unknown[], unhandled: unknown[], reason: string): string {
  const printed: string[] = [];
  const reporter = new TestFailures({ ...options, write: (text: string) => printed.push(text) });
  reporter.onTestRunEnd(modules as Modules, unhandled as Parameters<TestFailures["onTestRunEnd"]>[1], reason as Parameters<TestFailures["onTestRunEnd"]>[2]);
  return printed.join("");
}

describe("the record of a run's failures", () => {
  it("names each test file whose module failed from the repository's top, sorted, with its failed cases, and each test file whose module vitest skipped whole, sorted, beside the run's reason and its count of unhandled errors", () => {
    const record = join(folder(), "record.json");
    const printed = report(
      { env: { OWLERY_TEST_FAILURES: record } },
      [
        module(join(APP_DIR, "test", "c.test.ts"), "failed", ["the group > its case", "a case of its own"]),
        module(join(APP_DIR, "test", "f.test.ts"), "skipped"),
        module(join(APP_DIR, "test", "a.test.ts"), "passed"),
        module(join(APP_DIR, "test", "d.test.ts"), "skipped"),
        module(join(APP_DIR, "test", "b.test.ts"), "failed"),
      ],
      [new Error("an error no case caught")],
      "interrupted",
    );
    expect(printed).toBe("");
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({
      reason: "interrupted",
      unhandled: 1,
      files: [
        { file: "apps/desktop/test/b.test.ts", cases: [] },
        { file: "apps/desktop/test/c.test.ts", cases: ["the group > its case", "a case of its own"] },
      ],
      skipped: ["apps/desktop/test/d.test.ts", "apps/desktop/test/f.test.ts"],
    });
  });

  it("names the files skipped whole in the record of a run that passed, and an empty list where the run skipped none (#1140)", () => {
    const record = join(folder(), "record.json");
    report({ env: { OWLERY_TEST_FAILURES: record } }, [module(join(APP_DIR, "test", "a.test.ts"), "passed"), module(join(APP_DIR, "test", "launch.test.ts"), "skipped")], [], "passed");
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({ reason: "passed", unhandled: 0, files: [], skipped: ["apps/desktop/test/launch.test.ts"] });
    report({ env: { OWLERY_TEST_FAILURES: record } }, [module(join(APP_DIR, "test", "a.test.ts"), "passed")], [], "passed");
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({ reason: "passed", unhandled: 0, files: [], skipped: [] });
  });

  it("writes nothing and prints nothing where no variable names a file", () => {
    const dir = folder();
    expect(report({ env: {}, top: dir }, [module(join(dir, "x.test.ts"), "failed", ["a case"])], [], "failed")).toBe("");
    expect(readdirSync(dir)).toEqual([]);
  });

  it("never throws, so the run's exit stays its own: a file it cannot write and a module it cannot read each print one line and write no record", () => {
    const unwritable = join(folder(), "no-such-folder", "record.json");
    const printed = report({ env: { OWLERY_TEST_FAILURES: unwritable } }, [module(join(APP_DIR, "test", "a.test.ts"), "failed")], [], "failed");
    expect(printed).toMatch(/^The test failures could not be written to .*no-such-folder\/record\.json: ENOENT[^\n]*\n$/);
    const record = join(folder(), "record.json");
    const broken = { moduleId: join(APP_DIR, "test", "x.test.ts"), state: () => { throw new Error("no state"); } };
    expect(report({ env: { OWLERY_TEST_FAILURES: record } }, [broken], [], "failed")).toBe("The test failures could not be recorded: no state\n");
    expect(() => readFileSync(record)).toThrow("ENOENT");
  });

  it("takes the variable out of the environment it was given, so a launcher a case of the run starts writes no record of its own to the gate's file", () => {
    const env: Record<string, string> = { OWLERY_TEST_FAILURES: "/the/gate/record.json", PATH: "/bin" };
    new TestFailures({ env });
    expect(env).toEqual({ PATH: "/bin" });
  });

  it("is a reporter of the suite's configuration, so each run the launcher starts in the app's folder writes it", async () => {
    const { default: config } = await import("../vitest.config.mjs");
    expect(config.test?.reporters).toContain(REPORTER);
  });
});

describe("the run's failures it keeps", () => {
  const RUN = { folder: "/the/worktree", started: 1_797_602_923_000, pid: 4242, words: ["--project", "app", "--all"] };
  const failure = (message: string) => ({ message });

  /** A module as vitest hands it, with the messages of its errors outside a case, its suites' and its failed cases'. */
  function failing(moduleId: string, state: string, own: string[], suites: string[][], cases: [string, string[]][]) {
    return {
      moduleId,
      state: () => state,
      errors: () => own.map(failure),
      children: {
        allTests: (wanted?: string) => (wanted === "failed" ? cases.map(([fullName, errors]) => ({ fullName, result: () => ({ state: "failed", errors: errors.map(failure) }) })) : [])[Symbol.iterator](),
        allSuites: () => suites.map((errors) => ({ errors: () => errors.map(failure) }))[Symbol.iterator](),
      },
    };
  }

  /** Runs the reporter with the run named, as the launcher names it, and gives what it handed `keep` and what it printed. */
  function kept(modules: unknown[], unhandled: unknown[], reason: string, answer: { path: string } | { problem: string } = { path: "/the/kept/record.json" }, env: Record<string, string> = {}) {
    const handed: unknown[][] = [];
    const printed = report({ env: { ...env, OWLERY_KEPT_RUN: keptRun(RUN) }, keep: ((...args: unknown[]) => (handed.push(args), answer)) as never }, modules, unhandled, reason);
    return { handed, printed };
  }

  it("hands `keep` each failed file from the repository's top, sorted, with each error outside a case and each failed case's messages, and the unhandled errors' messages, and prints the record's path", () => {
    const { handed, printed } = kept(
      [
        failing(join(APP_DIR, "test", "c.test.ts"), "failed", [], [["beforeAll of a group failed"], []], [["a group > its case", ["expected 1 to be 2", "and a second error"]]]),
        failing(join(APP_DIR, "test", "a.test.ts"), "passed", [], [], []),
        failing(join(APP_DIR, "test", "b.test.ts"), "failed", ["broken at its collection"], [], []),
      ],
      [failure("an error no case caught"), "a thrown string"],
      "failed",
    );
    expect(handed).toEqual([
      [
        RUN,
        {
          gate: false,
          reason: "failed",
          unhandled: ["an error no case caught", "a thrown string"],
          files: [
            { file: "apps/desktop/test/b.test.ts", errors: ["broken at its collection"], cases: [] },
            { file: "apps/desktop/test/c.test.ts", errors: ["beforeAll of a group failed"], cases: [{ name: "a group > its case", errors: ["expected 1 to be 2", "and a second error"] }] },
          ],
        },
      ],
    ]);
    expect(printed).toBe("The run's failures are kept in /the/kept/record.json\n");
  });

  it("keeps a run whose only failure is an unhandled error, and keeps nothing and prints nothing for a run that passed", () => {
    expect(kept([failing(join(APP_DIR, "test", "a.test.ts"), "passed", [], [], [])], [failure("an error no case caught")], "failed").handed).toEqual([[RUN, { gate: false, reason: "failed", unhandled: ["an error no case caught"], files: [] }]]);
    expect(kept([failing(join(APP_DIR, "test", "a.test.ts"), "passed", [], [], [])], [], "passed")).toEqual({ handed: [], printed: "" });
  });

  it("prints why no record was kept, and still writes the gate's record, whose shape keeps no message", () => {
    const record = join(folder(), "record.json");
    const { printed } = kept([failing(join(APP_DIR, "test", "c.test.ts"), "failed", [], [], [["its case", ["expected 1 to be 2"]]])], [], "failed", { problem: "no shared git folder stands for /x: fatal: not a git repository" }, { OWLERY_TEST_FAILURES: record });
    expect(printed).toBe("The run's failures were not kept: no shared git folder stands for /x: fatal: not a git repository\n");
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({ reason: "failed", unhandled: 0, files: [{ file: "apps/desktop/test/c.test.ts", cases: ["its case"] }], skipped: [] });
  });

  it("says the broad gate ran the run where the gate's variable names a file, and not where the variable is empty (issue #1587)", () => {
    const record = join(folder(), "record.json");
    const modules = () => [failing(join(APP_DIR, "test", "c.test.ts"), "failed", [], [], [["its case", ["expected 1 to be 2"]]])];
    const gate = (env: Record<string, string>) => kept(modules(), [], "failed", undefined, env).handed.map(([, failures]) => (failures as { gate: unknown }).gate);
    expect([gate({ OWLERY_TEST_FAILURES: record }), gate({ OWLERY_TEST_FAILURES: "" })]).toEqual([[true], [false]]);
  });

  it("takes the run's variable out of the environment it was given, so a launcher a case of the run starts keeps nothing in this run's record", () => {
    const env: Record<string, string> = { OWLERY_KEPT_RUN: keptRun(RUN), PATH: "/bin" };
    new TestFailures({ env });
    expect(env).toEqual({ PATH: "/bin" });
  });
});
