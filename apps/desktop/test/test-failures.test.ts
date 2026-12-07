// layer: process
// The reporter `scripts/test-failures.mjs`, which writes after a run which
// test files failed, and which of their cases, to the file
// `OWLERY_TEST_FAILURES` names, for the broad gate to run them once more. The
// cases of how it reads a run hand the reporter the modules vitest would and
// an environment of their own. One group starts the launcher over a tree of
// its own, whose configuration names the reporter, and reads the record that
// run wrote and what a case of that run saw.
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import TestFailures from "../scripts/test-failures.mjs";
import { ownPath } from "./own-repository";

const APP_DIR = realpathSync(join(__dirname, ".."));
// The configuration a run below writes names the reporter by this path, inside its text, so the path is taken from `ownPath`.
const REPORTER = realpathSync(ownPath("apps/desktop/scripts/test-failures.mjs", __filename));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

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

describe("a run the launcher starts", () => {
  // The launcher's run of a tree of the case's own, whose configuration names the reporter alone and a link to the tree as the top: one file
  // fails a case inside a group, one fails at its collection, and one passes and writes what it saw of the variable.
  let tree = "";
  let record = "";
  let ran: { code: number; output: string } = { code: 0, output: "" };

  beforeAll(async () => {
    tree = folder();
    record = join(folder(), "record.json");
    mkdirSync(join(tree, "node_modules"));
    symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(tree, "node_modules", "vitest"));
    // The top is given through a symbolic link to the tree, as a repository reached through one is, and vitest names each module by its real path.
    const top = join(folder(), "top");
    symlinkSync(tree, top);
    writeFileSync(join(tree, "vitest.config.mjs"), `export default { test: { include: ["*.test.mjs"], reporters: [[${JSON.stringify(REPORTER)}, { top: ${JSON.stringify(top)} }]] } };\n`);
    writeFileSync(join(tree, "failing.test.mjs"), 'import { describe, expect, it } from "vitest";\ndescribe("a group", () => {\n  it("fails", () => expect(1).toBe(2));\n  it("passes", () => expect(1).toBe(1));\n});\n');
    writeFileSync(join(tree, "broken.test.mjs"), 'throw new Error("broken at its collection");\n');
    writeFileSync(join(tree, "seen.test.mjs"), `import { writeFileSync } from "node:fs";\nimport { it } from "vitest";\nit("writes what it saw", () => writeFileSync(${JSON.stringify(join(tree, "seen"))}, process.env.OWLERY_TEST_FAILURES ?? "no variable"));\n`);
    // The case's own environment holds the mark of a held turn, which the run's launcher gave it, so this launcher takes no turn.
    const env = { ...process.env, OWLERY_TEST_FAILURES: record };
    try {
      const { stdout, stderr } = await promisify(execFile)(process.execPath, [LAUNCHER, "--all"], { cwd: tree, env, encoding: "utf8" });
      ran = { code: 0, output: `${stdout}${stderr}` };
    } catch (error) {
      const failed = error as { code?: number; stdout?: string; stderr?: string };
      ran = { code: typeof failed.code === "number" ? failed.code : -1, output: `${failed.stdout ?? ""}${failed.stderr ?? ""}` };
    }
    // The run took about 2 s on the owner's Mac on 2026-12-01; the bound leaves the rest to a busy runner.
  }, 60_000);

  it("writes each test file that failed, with its failed cases, and no file that passed", () => {
    expect([ran.code, ran.output]).toEqual([1, expect.any(String)]);
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({
      reason: "failed",
      unhandled: 0,
      files: [
        { file: "broken.test.mjs", cases: [] },
        { file: "failing.test.mjs", cases: ["a group > fails"] },
      ],
    });
  });

  it("gives its cases no variable, so a launcher one of them starts writes nothing to the gate's record", () => {
    expect(readFileSync(join(tree, "seen"), "utf8")).toBe("no variable");
  });
});
