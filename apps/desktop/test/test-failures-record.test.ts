// layer: logic
// The record the reporter `scripts/test-failures.mjs` writes of a run's
// failures to the file `OWLERY_TEST_FAILURES` names. Each case hands the
// reporter the modules vitest would and an environment of its own, and
// starts no process. The run the launcher starts, and what a case of that
// run saw, stand in `apps/desktop/test/test-failures.test.ts`.
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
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
  it("names each test file whose module failed from the repository's top, sorted, with its failed cases, beside the run's reason and its count of unhandled errors", () => {
    const record = join(folder(), "record.json");
    const printed = report(
      { env: { OWLERY_TEST_FAILURES: record } },
      [
        module(join(APP_DIR, "test", "c.test.ts"), "failed", ["the group > its case", "a case of its own"]),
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
    });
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
