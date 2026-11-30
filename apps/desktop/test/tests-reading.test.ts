// layer: process
// The listing of the test files that read given paths,
// `scripts/tests-reading.mjs`, which `Tests reading paths` of this
// repository's `agentory/config.json` names and the daemon runs before a
// build or a fix pass. One case runs the script from the repository's top
// over this repository, and one runs its listing over a folder of fixture
// files whose test files each write a file if they are ever loaded.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { ownScript } from "./own-repository";

const TOP = join(__dirname, "..", "..", "..");
const SCRIPT = ownScript("apps/desktop/scripts/tests-reading.mjs", __filename);

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The variables of this run but those its vitest set for its worker, so the script's vitest is one of its own. */
function ownEnvironment(): Record<string, string | undefined> {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && name !== "OWLERY_TEST_LAYER" && name !== "NODE_ENV" && name !== "TEST"));
  return { ...env, ELECTRON_RUN_AS_NODE: "1" };
}

describe("the test files that read given paths", () => {
  it("lists from this repository's top each test file whose imports reach a given path, each one `SUITE_READERS` names for a given document and each one `SCRIPT_READERS` names for a given script, each from the top once and sorted (S9 of #472)", () => {
    const ran = spawnSync(process.execPath, [SCRIPT, "apps/desktop/src/daemon/heavy-runs.ts", "docs/design.md", "scripts/gate.mjs"], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const lines = ran.stdout.split("\n").filter((line) => line !== "");
    expect(lines).toContain("apps/desktop/test/heavy-run.test.ts");
    // themes.test.ts opens docs/design.md, which no import names.
    expect(lines).toContain("apps/desktop/test/themes.test.ts");
    // repository-gate.test.ts runs scripts/gate.mjs as a process, which no import names.
    expect(lines).toContain("apps/desktop/test/repository-gate.test.ts");
    expect(lines).toEqual([...new Set(lines)].sort());
    for (const line of lines) expect(existsSync(join(TOP, line)), line).toBe(true);
  }, 60_000);

  it("loads no test module while it lists and writes no file in the package it lists, prints a test file among the given paths and a test file once, and lists nothing for no path (S9 of #472)", () => {
    const top = realpathSync(mkdtempSync(join(tmpdir(), "owlery-tests-reading-")));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    const marks = join(top, "marks");
    mkdirSync(marks);
    // A package's `node_modules`, where vite's default loader of a configuration writes its bundle.
    mkdirSync(join(top, "pkg", "node_modules"), { recursive: true });
    const loaded = (name: string): string => `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(join(marks, name))}, "loaded");\n`;
    const files: Record<string, string> = {
      "pkg/vitest.config.mjs": 'export default { test: { include: ["test/**/*.test.ts"] } };\n',
      "pkg/src/a.ts": "export const a = 1;\n",
      "pkg/src/b.ts": "export const b = 2;\n",
      "pkg/test/a.test.ts": `import { a } from "../src/a";\n${loaded("a")}export const seen = a;\n`,
      "pkg/test/b.test.ts": loaded("b"),
      "pkg/test/c.test.ts": `import { b } from "../src/b";\n${loaded("c")}export const seen = b;\n`,
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    const listing = (paths: string[]): ReturnType<typeof spawnSync> => {
      // Two maps of readers name the document's: b.test.ts, and a.test.ts, which its imports already list.
      const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [{ "docs/x.md": ["pkg/test/b.test.ts"] }, { "docs/x.md": ["pkg/test/a.test.ts"] }] });
      const script = `import { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write((await testsReading(${JSON.stringify(paths)}, ${given})).join("\\n"));\n`;
      return spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    };
    const ran = listing(["pkg/src/a.ts", "docs/x.md", "pkg/test/c.test.ts"]);
    expect(ran.status, String(ran.stderr)).toBe(0);
    expect(String(ran.stdout).split("\n")).toEqual(["pkg/test/a.test.ts", "pkg/test/b.test.ts", "pkg/test/c.test.ts"]);
    const none = listing([]);
    expect(none.status, String(none.stderr)).toBe(0);
    expect(none.stdout).toBe("");
    for (const name of ["a", "b", "c"]) expect(existsSync(join(marks, name)), name).toBe(false);
    expect(readdirSync(join(top, "pkg"), { recursive: true }).sort()).toEqual(["node_modules", "src", "src/a.ts", "src/b.ts", "test", "test/a.test.ts", "test/b.test.ts", "test/c.test.ts", "vitest.config.mjs"]);
  }, 60_000);
});
