// layer: process
// The listing of the test files that read given paths,
// `scripts/tests-reading.mjs`, which `Tests reading paths` of this
// repository's `agentory/config.json` names and the daemon runs before a
// build or a fix pass. Some cases run the script from the repository's top
// over this repository, and others run its listing over a folder of fixture
// files, whose test files in one of them each write a file if they are ever
// loaded. The last group reads the built-app files the listing names for the
// app's own code, and the line it says for a path that names nothing.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { SUITE_READS } from "../../../scripts/suite-reads.mjs";
import { filesByLayer } from "../scripts/layers.mjs";
import { ownFile, ownPath } from "./own-repository";

const TOP = join(__dirname, "..", "..", "..");
const APP_DIR = join(__dirname, "..");
const SCRIPT = ownPath("apps/desktop/scripts/tests-reading.mjs", __filename);

/** `paths`, paths of this repository from its top that a case hands the listing, each declared for this file's run: a document the suite reads through `ownFile`, and every other place through `ownPath`. */
function handed(...paths: string[]): string[] {
  for (const path of paths) (SUITE_READS.includes(path) ? ownFile : ownPath)(path, __filename);
  return paths;
}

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
  it("lists from this repository's top each test file whose imports reach a given path, each one `SUITE_READERS` names for a given document and each one `PATH_READERS` names for a place a given path reaches, each from the top once and sorted (S9 of #472)", () => {
    const ran = spawnSync(process.execPath, [SCRIPT, ...handed("apps/desktop/src/daemon/heavy-runs.ts", "docs/design.md", "scripts/gate.mjs")], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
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

  it("names for a path of this repository the readers of each place the path is, stands under, or a declared module's imports reach at any depth, and for a path under the check's folder each test file whose imports reach the helper that declares it (S1, S2, S4 and S5)", () => {
    const expected: Record<string, string[]> = {
      // A module a declared script imports, at any depth: the listing's own module, which the gate reaches through its reruns' literal import.
      "apps/desktop/scripts/import-closure.mjs": ["apps/desktop/test/gate-reruns.test.ts", "apps/desktop/test/repository-gate.test.ts", "apps/desktop/test/tests-reading.test.ts"],
      "scripts/documents-check.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/file-sizes-notice.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/file-sizes.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/gate-reruns.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      // A path under a declared folder, with the helper that declares the folder for the test files that import it.
      "pr-check/lib/small_change.py": ["apps/desktop/test/record-blocks.test.ts", "apps/desktop/test/record-texts.ts", "apps/desktop/test/small-change.test.ts", "apps/desktop/test/pr-check.test.ts", "apps/desktop/test/round-record.test.ts"],
      "apps/desktop/role-bundle/templates/records/sdd-round.md": ["apps/desktop/test/round-record.test.ts"],
      "apps/desktop/src/renderer/themes.css": ["apps/desktop/test/appearance.test.ts"],
      "apps/desktop/scripts/settle.mjs": ["apps/desktop/test/settle.test.ts"],
      "apps/desktop/src/daemon/settle-main.ts": ["apps/desktop/test/settle.test.ts"],
      "apps/desktop/scripts/test-in-electron.mjs": ["apps/desktop/test/suite-environment.test.ts", "apps/desktop/test/suite-turn.test.ts"],
      "apps/desktop/vitest.config.mts": ["apps/desktop/test/layers.test.ts"],
      // A path under a place a case reads whole, which `WALK_READERS` gives that case.
      "apps/desktop/src/shared/protocol.ts": ["apps/desktop/test/file-sizes.test.ts", "apps/desktop/test/citations.test.ts"],
    };
    // One process reads every path's readers, and starts no vitest.
    const script = `import { readersReached } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write(JSON.stringify(Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map((path) => [path, readersReached([path], { top: ${JSON.stringify(TOP)} })]))));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const reached = JSON.parse(ran.stdout) as Record<string, string[]>;
    for (const [path, readers] of Object.entries(expected)) expect(reached[path], path).toEqual(expect.arrayContaining(readers));
    // The command expands the helper to each test file whose imports reach it.
    const listed = spawnSync(process.execPath, [SCRIPT, ...handed("pr-check/lib/small_change.py")], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(listed.status, listed.stderr).toBe(0);
    const lines = listed.stdout.split("\n").filter((line) => line !== "");
    expect(lines).toEqual(expect.arrayContaining(["apps/desktop/test/decision-record.test.ts", "apps/desktop/test/markdown-walk.test.ts", "apps/desktop/test/routing-declaration.test.ts", "apps/desktop/test/record-blocks.test.ts", "apps/desktop/test/small-change.test.ts", "apps/desktop/test/pr-check-gate.test.ts", "apps/desktop/test/round-record.test.ts"]));
    expect(lines).not.toContain("apps/desktop/test/record-texts.ts");
  }, 120_000);

  it("names the case of the bound on a file's size for a file under each folder of `scripts/file-sizes.mjs` that no import of it reaches, and not for a path outside them (S7 of #532)", () => {
    const listing = (paths: string[]): string[] => {
      const ran = spawnSync(process.execPath, [SCRIPT, ...paths], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
      expect(ran.status, ran.stderr).toBe(0);
      return ran.stdout.split("\n").filter((line) => line !== "");
    };
    // The page no module imports, and a fixture no test file imports.
    for (const path of [...handed("apps/desktop/src/renderer/index.html"), "apps/desktop/test/fixtures/claude-stream.jsonl"]) expect(listing([path]), path).toContain("apps/desktop/test/file-sizes.test.ts");
    expect(listing(handed("docs/design.md"))).not.toContain("apps/desktop/test/file-sizes.test.ts");
  }, 120_000);

  it("names the case of the citations for a path under a folder of `CASE_READS` of `apps/desktop/scripts/citing.mjs` and for a file that list names, and not for a document under `docs` (S10 of #564)", () => {
    const listing = (paths: string[]): string[] => {
      const ran = spawnSync(process.execPath, [SCRIPT, ...paths], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
      expect(ran.status, ran.stderr).toBe(0);
      return ran.stdout.split("\n").filter((line) => line !== "");
    };
    // A workflow no module imports, under a folder only the citations case reads, and the configuration, a file the list names, which no test file imports.
    for (const path of handed(".github/workflows/check.yml", "apps/desktop/vitest.config.mts")) expect(listing([path]), path).toContain("apps/desktop/test/citations.test.ts");
    expect(listing(handed("docs/architecture.md"))).not.toContain("apps/desktop/test/citations.test.ts");
  }, 180_000);

  it("loads no test module while it lists and writes no file in the package it lists, prints a test file among the given paths and a test file once, and lists nothing for no path (S9 of #472), and names a folder's readers for a path under the folder and not for a path beside it whose name opens with the folder's (S7 of #532)", () => {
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
      "pkg/assets/deep/x.txt": "inside the folder\n",
      "pkg/assets-old/x.txt": "beside the folder, under a name it opens\n",
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    const listing = (paths: string[]): ReturnType<typeof spawnSync> => {
      // Two maps of readers name the document's: b.test.ts, and a.test.ts, which its imports already list. A folder's map names c.test.ts for each path under pkg/assets.
      const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [{ "docs/x.md": ["pkg/test/b.test.ts"] }, { "docs/x.md": ["pkg/test/a.test.ts"] }], within: { "pkg/assets": ["pkg/test/c.test.ts"] } });
      const script = `import { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write((await testsReading(${JSON.stringify(paths)}, ${given})).join("\\n"));\n`;
      return spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    };
    const ran = listing(["pkg/src/a.ts", "docs/x.md", "pkg/test/c.test.ts"]);
    expect(ran.status, String(ran.stderr)).toBe(0);
    expect(String(ran.stdout).split("\n")).toEqual(["pkg/test/a.test.ts", "pkg/test/b.test.ts", "pkg/test/c.test.ts"]);
    const none = listing([]);
    expect(none.status, String(none.stderr)).toBe(0);
    expect(none.stdout).toBe("");
    const inside = listing(["pkg/assets/deep/x.txt"]);
    expect(inside.status, String(inside.stderr)).toBe(0);
    expect(inside.stdout).toBe("pkg/test/c.test.ts");
    const beside = listing(["pkg/assets-old/x.txt"]);
    expect(beside.status, String(beside.stderr)).toBe(0);
    expect(beside.stdout).toBe("");
    for (const name of ["a", "b", "c"]) expect(existsSync(join(marks, name)), name).toBe(false);
    expect(readdirSync(join(top, "pkg"), { recursive: true }).sort()).toEqual(["assets", "assets-old", "assets-old/x.txt", "assets/deep", "assets/deep/x.txt", "node_modules", "src", "src/a.ts", "src/b.ts", "test", "test/a.test.ts", "test/b.test.ts", "test/c.test.ts", "vitest.config.mjs"]);
  }, 60_000);

  it("names a declared module's readers for a module its imports reach at any depth, and no declared file's that is no module, a declared folder's readers for a path under it and not for a path beside it whose name opens with the folder's, and for a helper that declares a place each test file whose imports reach the helper and no other (S1, S2 and S3)", () => {
    const top = realpathSync(mkdtempSync(join(tmpdir(), "owlery-tests-reading-")));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    const files: Record<string, string> = {
      "pkg/vitest.config.mjs": 'export default { test: { include: ["test/**/*.test.ts"] } };\n',
      "pkg/scripts/run.mjs": 'import { mid } from "./lib/mid.mjs";\nexport const run = mid;\n',
      "pkg/scripts/lib/mid.mjs": 'export { deep as mid } from "./deep.mjs";\n',
      "pkg/scripts/lib/deep.mjs": "export const deep = 1;\n",
      "pkg/data/x.txt": "inside the folder\n",
      "pkg/data-old/x.txt": "beside the folder, under a name it opens\n",
      // A declared file that is no module, whose text reads as an import.
      "pkg/notes.txt": 'import "./scripts/lib/deep.mjs";\n',
      "pkg/test/helper.ts": "export const data = 1;\n",
      "pkg/test/a.test.ts": "export const a = 1;\n",
      "pkg/test/b.test.ts": "export const b = 1;\n",
      "pkg/test/d.test.ts": 'import { data } from "./helper";\nexport const d = data;\n',
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    const listing = (paths: string[]): string => {
      // b.test.ts runs the script by its path, and the helper holds the folder's path for the test files that import it.
      const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [{ "pkg/scripts/run.mjs": ["pkg/test/b.test.ts"], "pkg/data": ["pkg/test/helper.ts"], "pkg/notes.txt": ["pkg/test/a.test.ts"] }], within: {} });
      const script = `import { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write((await testsReading(${JSON.stringify(paths)}, ${given})).join("\\n"));\n`;
      const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
      expect(ran.status, ran.stderr).toBe(0);
      return ran.stdout;
    };
    expect(listing(["pkg/scripts/lib/deep.mjs"])).toBe("pkg/test/b.test.ts");
    expect(listing(["pkg/data/x.txt"])).toBe("pkg/test/d.test.ts");
    expect(listing(["pkg/data-old/x.txt"])).toBe("");
  }, 120_000);
});

describe("the built-app files and the paths that name nothing", () => {
  /** Every built-app file of this repository, from its top. */
  const builtApp = (): string[] => filesByLayer(APP_DIR).app.map((file) => `apps/desktop/${file}`);

  it("names every built-app file for a window module only the app's bundle reaches, and says on its error stream, in one line, a given path that names no file or folder of the repository, with what it prints and its exit code as before (A15 and A16)", () => {
    const app = builtApp();
    expect(app).not.toEqual([]);
    // No built-app file imports the window's modules: the case starts the built app, which the bundle holds.
    const ran = spawnSync(process.execPath, [SCRIPT, ...handed("apps/desktop/src/renderer/press.ts"), "no/such/path"], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    const missing = `no/such/path names no file or folder of the repository: each given path is read from its top, ${TOP}.\n`;
    expect([ran.status, ran.stderr]).toEqual([0, missing]);
    const lines = ran.stdout.split("\n").filter((line) => line !== "");
    expect(lines).toEqual(expect.arrayContaining([...app, "apps/desktop/test/press.test.ts"]));
    expect(lines).toEqual([...new Set(lines)].sort());
    const alone = spawnSync(process.execPath, [SCRIPT, "no/such/path"], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect([alone.status, alone.stdout, alone.stderr]).toEqual([0, "", missing]);
  }, 120_000);

  it("reaches the built-app files from each entry `apps/desktop/build.mjs` bundles and from a folder that holds a module of theirs, and not from a path no entry's imports reach (A16)", () => {
    const paths = {
      reached: ["apps/desktop/src/renderer/press.ts", "apps/desktop/src/daemon/heavy-runs.ts", "apps/desktop/src/main/main.ts", "apps/desktop/src/preload/preload.ts", "apps/desktop/src/daemon/chain-main.ts", "apps/desktop/src/renderer", "apps/desktop/src/shared/"],
      unreached: ["docs/design.md", "scripts/gate.mjs", "apps/desktop/test/built-app.ts", "apps/desktop/scripts/layers.mjs"],
    };
    // One process reads every path's answer, and starts no vitest.
    const all = [...paths.reached, ...paths.unreached];
    const script = `import { builtAppReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write(JSON.stringify(${JSON.stringify(all)}.map((path) => builtAppReading([path], { desktop: ${JSON.stringify(APP_DIR)}, top: ${JSON.stringify(TOP)} }))));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const read = JSON.parse(ran.stdout) as string[][];
    const app = builtApp();
    expect(Object.fromEntries(all.map((path, at) => [path, read[at]]))).toEqual(Object.fromEntries([...paths.reached.map((path) => [path, app]), ...paths.unreached.map((path) => [path, []])]));
  }, 60_000);
});
