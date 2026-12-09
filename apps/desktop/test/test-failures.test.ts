// layer: process
// The reporter `scripts/test-failures.mjs`, which writes after a run which
// test files failed, and which of their cases, to the file
// `OWLERY_TEST_FAILURES` names, for the broad gate to run them once more. The
// cases of how it reads a run, which hand the reporter the modules vitest
// would and an environment of their own, stand in
// `apps/desktop/test/test-failures-record.test.ts`. The group here starts the
// launcher over a tree of its own, whose configuration names the reporter,
// and reads the record that run wrote and what a case of that run saw.
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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
