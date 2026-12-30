// layer: process
// The listing of the test files that read given paths,
// `scripts/tests-reading.mjs`, which `Tests reading paths` of this
// repository's `agentory/config.json` names and the daemon runs before a
// build or a fix pass. Some cases run the script from the repository's top
// over this repository, the first four reading one run of it the file makes
// once for their paths together and what `readersReached` gives each path
// alone, and others run its listing over a folder of fixture files, whose
// test files in one of them each write a file if they are ever loaded. A
// later group reads the built-app files the listing names for the app's own
// code, the files it names for the maps every test file's setup loads, and the
// line it says for a path that names nothing, and the last reads the files it
// names for a path a project's setup file reaches.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { PATH_READERS, SUITE_READS } from "../../../scripts/suite-reads.mjs";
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

/** The listing's lines for `paths`, from one start of the command over this repository. */
function listingOf(paths: readonly string[]): string[] {
  const ran = spawnSync(process.execPath, [SCRIPT, ...paths], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
  expect(ran.status, ran.stderr).toBe(0);
  return ran.stdout.split("\n").filter((line) => line !== "");
}

let shared: string[] | undefined;

/**
 * The listing's lines for the paths of the first four cases, from one start
 * of the command, which reads the whole import graph, made in this file's
 * process at the first case that reads it and kept in memory for the others.
 * Each reader a case expects of this run for one path is reached by that path
 * alone: `themes.test.ts` by `docs/design.md`, `repository-gate.test.ts` by
 * `scripts/gate.mjs`, and the importers of `record-texts.ts` by
 * `pr-check/lib/small_change.py`. `file-sizes.test.ts` and `citations.test.ts`
 * are reached by several paths of the run, `heavy-runs.ts` among them, so the
 * run shows only that the command prints a reader of `WALK_READERS`, and each
 * path's own walked readers are read through `readersOf`. The window's modules
 * reach the reader of `docs/design.md`, so `press.ts` and `index.html` stand
 * in no run with it.
 */
function sharedListing(): string[] {
  shared ??= listingOf(handed("apps/desktop/src/daemon/heavy-runs.ts", "docs/design.md", "scripts/gate.mjs", "pr-check/lib/small_change.py"));
  return shared;
}

/** The paths whose readers `readersReached` gives the first four cases, each read alone. */
const REACHED = [
  "apps/desktop/scripts/import-closure.mjs",
  "scripts/documents-check.mjs",
  "scripts/file-sizes-notice.mjs",
  "scripts/file-sizes.mjs",
  "scripts/gate-course.mjs",
  "scripts/gate-record.mjs",
  "scripts/gate-load.mjs",
  "pr-check/lib/small_change.py",
  "apps/desktop/role-bundle/templates/records/sdd-round.md",
  "apps/desktop/src/renderer/themes.css",
  "apps/desktop/scripts/settle.mjs",
  "apps/desktop/src/daemon/settle-main.ts",
  "apps/desktop/scripts/test-in-electron.mjs",
  "apps/desktop/vitest.config.mts",
  "apps/desktop/src/shared/protocol.ts",
  "apps/desktop/src/renderer/index.html",
  "apps/desktop/test/fixtures/claude-stream.jsonl",
  "docs/design.md",
  ".github/workflows/check.yml",
  "docs/architecture.md",
];
let reached: Record<string, string[]> | undefined;

/** What `readersReached` gives for `path` alone, a path of `REACHED`. One process of its own reads every path's readers, each module's imports once for them all, and starts no vitest, once in this file's process, and the answers are kept in memory. */
function readersOf(path: string): string[] {
  if (reached === undefined) {
    handed("apps/desktop/src/renderer/index.html", "docs/design.md", ".github/workflows/check.yml", "apps/desktop/vitest.config.mts", "docs/architecture.md");
    const script = `import { readersReached } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nconst cache = new Map();\nconst reached = {};\nfor (const path of ${JSON.stringify(REACHED)}) reached[path] = await readersReached([path], { top: ${JSON.stringify(TOP)}, cache });\nprocess.stdout.write(JSON.stringify(reached));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    reached = JSON.parse(ran.stdout) as Record<string, string[]>;
  }
  const readers = reached[path];
  if (readers === undefined) throw new Error(`${path} is no path of REACHED`);
  return readers;
}

describe("the test files that read given paths", () => {
  it("lists from this repository's top each test file whose imports reach a given path, each one `SUITE_READERS` names for a given document and each one `PATH_READERS` names for a place a given path reaches, each from the top once and sorted (S9 of #472)", () => {
    const lines = sharedListing();
    expect(lines).toContain("apps/desktop/test/heavy-run.test.ts");
    // themes.test.ts opens docs/design.md, which no import names.
    expect(lines).toContain("apps/desktop/test/themes.test.ts");
    // repository-gate.test.ts runs scripts/gate.mjs as a process, which no import names.
    expect(lines).toContain("apps/desktop/test/repository-gate.test.ts");
    expect(lines).toEqual([...new Set(lines)].sort());
    for (const line of lines) expect(existsSync(join(TOP, line)), line).toBe(true);
  });

  it("names for a path of this repository the readers of each place the path is, stands under, or a declared module's imports reach at any depth, and for a path under the check's folder each test file whose imports reach the helper that declares it (S1, S2, S4 and S5)", () => {
    const expected: Record<string, string[]> = {
      // A module a declared script imports, at any depth: the listing's own module, which the gate reaches through its course's literal import.
      "apps/desktop/scripts/import-closure.mjs": ["apps/desktop/test/gate-course.test.ts", "apps/desktop/test/gate-reruns.test.ts", "apps/desktop/test/repository-gate.test.ts", "apps/desktop/test/tests-reading.test.ts"],
      "scripts/documents-check.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/file-sizes-notice.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/file-sizes.mjs": ["apps/desktop/test/repository-gate.test.ts"],
      "scripts/gate-course.mjs": ["apps/desktop/test/gate-course.test.ts", "apps/desktop/test/repository-gate.test.ts"],
      "scripts/gate-record.mjs": ["apps/desktop/test/gate-course.test.ts", "apps/desktop/test/repository-gate.test.ts"],
      "scripts/gate-load.mjs": ["apps/desktop/test/repository-gate.test.ts"],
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
    for (const [path, readers] of Object.entries(expected)) expect(readersOf(path), path).toEqual(expect.arrayContaining(readers));
    // The command expands the helper to each test file whose imports reach it. No other path of the shared run reaches these.
    const lines = sharedListing();
    expect(lines).toEqual(expect.arrayContaining(["apps/desktop/test/decision-record.test.ts", "apps/desktop/test/markdown-walk.test.ts", "apps/desktop/test/routing-declaration.test.ts", "apps/desktop/test/record-blocks.test.ts", "apps/desktop/test/small-change.test.ts", "apps/desktop/test/pr-check-gate.test.ts", "apps/desktop/test/round-record.test.ts"]));
    expect(lines).not.toContain("apps/desktop/test/record-texts.ts");
  });

  it("names the case of the bound on a file's size for a file under each folder of `scripts/file-sizes.mjs` that no import of it reaches, and not for a path outside them (S7 of #532)", () => {
    // The page no module imports, and a fixture no test file imports.
    for (const path of ["apps/desktop/src/renderer/index.html", "apps/desktop/test/fixtures/claude-stream.jsonl"]) expect(readersOf(path), path).toContain("apps/desktop/test/file-sizes.test.ts");
    expect(readersOf("docs/design.md")).not.toContain("apps/desktop/test/file-sizes.test.ts");
    // The case of the maps' rows reads every module of the suite as text.
    expect(readersOf("apps/desktop/test/fixtures/claude-stream.jsonl")).toContain("apps/desktop/test/reader-rows.test.ts");
    // The command prints a reader of `WALK_READERS` end to end: `heavy-runs.ts`, under `apps/desktop/src`, reaches it in the shared run.
    expect(sharedListing()).toContain("apps/desktop/test/file-sizes.test.ts");
  });

  it("names the case of the citations for a path under a folder of `CASE_READS` of `apps/desktop/scripts/citing.mjs` and for a file that list names, and not for a document under `docs` (S10 of #564)", () => {
    // A workflow no module imports, under a folder only the citations case reads, and the configuration, a file the list names, which no test file imports.
    for (const path of [".github/workflows/check.yml", "apps/desktop/vitest.config.mts"]) expect(readersOf(path), path).toContain("apps/desktop/test/citations.test.ts");
    expect(readersOf("docs/architecture.md")).not.toContain("apps/desktop/test/citations.test.ts");
    // The command prints a reader of `WALK_READERS` end to end: `heavy-runs.ts`, under `apps/desktop/src`, reaches it in the shared run.
    expect(sharedListing()).toContain("apps/desktop/test/citations.test.ts");
  });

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
  });

  it("names for a `package.json` the files that read it, the imports of a given module beside it as they are, and no file for one that no file reads (S6 of #561), and leaves no process of its own at work in the process that lists", () => {
    const top = realpathSync(mkdtempSync(join(tmpdir(), "owlery-tests-reading-")));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    const files: Record<string, string> = {
      "package.json": '{ "name": "top" }\n',
      "pkg/package.json": '{ "name": "pkg" }\n',
      "pkg/vitest.config.mjs": 'export default { test: { include: ["test/**/*.test.ts"] } };\n',
      "pkg/src/a.ts": "export const a = 1;\n",
      "pkg/test/a.test.ts": 'import { a } from "../src/a";\nexport const seen = a;\n',
      "pkg/test/b.test.ts": "export const b = 1;\n",
      "pkg/test/c.test.ts": "export const c = 1;\n",
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    // One process lists each group of paths: b.test.ts opens the package's file, which no import names. It prints once no process
    // it started stands, such as the one esbuild drops the types in, and ends at this start's limit with none of it printed.
    const groups = [["pkg/package.json"], ["package.json"], ["package.json", "pkg/package.json", "pkg/src/a.ts"]];
    const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [{ "pkg/package.json": ["pkg/test/b.test.ts"] }], within: {} });
    const script = `import { spawnSync } from "node:child_process";\nimport { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nconst listed = [];\nfor (const paths of ${JSON.stringify(groups)}) listed.push(await testsReading(paths, ${given}));\nwhile (spawnSync("pgrep", ["-P", String(process.pid)]).status === 0) await new Promise((done) => setTimeout(done, 50));\nprocess.stdout.write(JSON.stringify(listed));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    expect(JSON.parse(ran.stdout)).toEqual([["pkg/test/b.test.ts"], [], ["pkg/test/a.test.ts", "pkg/test/b.test.ts"]]);
  });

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
  });

  it("names for a path a change removed each test file whose imports still name it, and where a row still names it, as a place, a reader or the folder it stood under, the files it names for a change of the maps, and none of these for a removed path that nothing names", () => {
    const top = realpathSync(mkdtempSync(join(tmpdir(), "owlery-tests-reading-")));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    const files: Record<string, string> = {
      "scripts/suite-reads.mjs": "export const PATH_READERS = {};\n",
      "pkg/vitest.config.mjs": 'export default { test: { include: ["test/**/*.test.ts"] } };\n',
      "pkg/scripts/run.mjs": 'import "./lib/removed.mjs";\n',
      "pkg/data/x.txt": "a place that stands\n",
      "pkg/test/a.test.ts": 'import { gone } from "../src/gone";\nexport const a = gone;\n',
      "pkg/test/b.test.ts": "export const b = 1;\n",
      "pkg/test/computes.test.ts": "export const c = 1;\n",
      "pkg/test/maps.test.ts": 'import { PATH_READERS } from "../../scripts/suite-reads.mjs";\nexport const maps = PATH_READERS;\n',
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    // One process lists each path alone. b.test.ts runs the script by its path, computes.test.ts stands in the maps' own row, and a row still names a test file, a script and a folder that are gone.
    const groups = ["pkg/src/gone.ts", "pkg/scripts/lib/removed.mjs", "pkg/test/old.test.ts", "pkg/scripts/old.mjs", "pkg/old/x.txt", "pkg/data/removed.txt", "pkg/src/unnamed.ts"];
    const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [{ "pkg/scripts/run.mjs": ["pkg/test/b.test.ts"], "pkg/data": ["pkg/test/old.test.ts"], "pkg/scripts/old.mjs": [], "scripts/suite-reads.mjs": ["pkg/test/computes.test.ts"] }], within: { "pkg/old": [] } });
    const script = `import { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nconst listed = {};\nfor (const path of ${JSON.stringify(groups)}) listed[path] = await testsReading([path], ${given});\nprocess.stdout.write(JSON.stringify(listed));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const maps = ["pkg/test/computes.test.ts", "pkg/test/maps.test.ts"];
    expect(JSON.parse(ran.stdout)).toEqual({
      "pkg/src/gone.ts": ["pkg/test/a.test.ts"],
      "pkg/scripts/lib/removed.mjs": ["pkg/test/b.test.ts"],
      "pkg/test/old.test.ts": maps,
      "pkg/scripts/old.mjs": maps,
      "pkg/old/x.txt": maps,
      // The place stands and its row names no path of it, so the row is owed nothing.
      "pkg/data/removed.txt": [],
      "pkg/src/unnamed.ts": [],
    });
  });
});

describe("the built-app files and the paths that name nothing", () => {
  /** Every built-app file of this repository, from its top. */
  const builtApp = (): string[] => filesByLayer(APP_DIR).app.map((file) => `apps/desktop/${file}`);

  it("names for the maps of `scripts/suite-reads.mjs` the files that import them, that start a script whose imports reach them, and that their own row names, and no built-app file and no file that reads none of them, though the setup of every file loads the maps (S3 of #2061)", () => {
    const lines = listingOf(handed("scripts/suite-reads.mjs"));
    // reader-rows.test.ts imports the maps, chain-gate.test.ts starts the gate, load-rule.test.ts computes what it gives `ownFile`, and suite-turn.test.ts imports a helper that computes what it gives `ownPath`.
    expect(lines).toEqual(expect.arrayContaining(["reader-rows", "chain-gate", "load-rule", "suite-turn"].map((name) => `apps/desktop/test/${name}.test.ts`)));
    expect(builtApp().filter((file) => lines.includes(file))).toEqual([]);
    expect(lines).not.toContain("apps/desktop/test/heavy-run.test.ts");
  });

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
  });

  it("prints alone, on one line, why it failed, and exits with 1, so the first line the daemon quotes in a stage's prompt names the module at fault, for a computed `import()` with no mark and for a module that does not parse, also where a given path names nothing", () => {
    const [gate = ""] = handed("scripts/gate.mjs");
    const module = join(TOP, gate);
    // The command's own process reads this text in place of the gate's, a module a place of the maps names, so no file of the repository changes.
    const failed = (text: string): { status: number | null; stdout: string; lines: string[] } => {
      const preload = `import fs from "node:fs";\nimport { syncBuiltinESMExports } from "node:module";\nconst read = fs.readFileSync;\nfs.readFileSync = (path, ...rest) => (path === ${JSON.stringify(module)} ? ${JSON.stringify(text)} : read(path, ...rest));\nsyncBuiltinESMExports();\n`;
      const ran = spawnSync(process.execPath, ["--import", `data:text/javascript,${encodeURIComponent(preload)}`, SCRIPT, "no/such/path"], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
      // The daemon quotes the first line that is not empty.
      return { status: ran.status, stdout: ran.stdout, lines: ran.stderr.split("\n").filter((line) => line.trim() !== "") };
    };
    const computed = failed("export const later = (name) => import(name);\n");
    expect(computed).toEqual({ status: 1, stdout: "", lines: [expect.stringMatching(/ imports modules the listing .* cannot read: import\(name\)\. Write each specifier as a literal, or mark a computed import\(\) with /u)] });
    expect(computed.lines[0]?.startsWith(`${module} `)).toBe(true);
    const unread = failed("export const = 1;\n");
    expect(unread).toEqual({ status: 1, stdout: "", lines: [expect.stringContaining(`${module}:1:`)] });
  });

  it("names for the app's own `package.json` each test file `PATH_READERS` declares for it and every built-app file, whose run's app folder holds its copy, and no file that reads none of it (S6 of #561)", () => {
    const lines = listingOf(handed("apps/desktop/package.json"));
    const declared = PATH_READERS["apps/desktop/package.json"].filter((file) => file.endsWith(".test.ts"));
    expect(declared).toEqual(expect.arrayContaining(["version-files", "records-place-workflow-text", "korean-receiver"].map((name) => `apps/desktop/test/${name}.test.ts`)));
    expect(lines).toEqual(expect.arrayContaining([...declared, ...builtApp()]));
    expect(lines).not.toContain("apps/desktop/test/heavy-run.test.ts");
  });

  it("reaches the built-app files from each entry `apps/desktop/build.mjs` bundles and from a folder that holds a module of theirs, and not from a path no entry's imports reach (A16)", () => {
    const paths = {
      reached: ["apps/desktop/src/renderer/press.ts", "apps/desktop/src/daemon/heavy-runs.ts", "apps/desktop/src/main/main.ts", "apps/desktop/src/preload/preload.ts", "apps/desktop/src/daemon/chain-main.ts", "apps/desktop/src/renderer", "apps/desktop/src/shared/"],
      unreached: ["docs/design.md", "scripts/gate.mjs", "apps/desktop/test/built-app.ts", "apps/desktop/scripts/layers.mjs"],
    };
    // One process reads every path's answer, each module's imports once for them all, and starts no vitest.
    const all = [...paths.reached, ...paths.unreached];
    const script = `import { builtAppReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nconst cache = new Map();\nconst read = [];\nfor (const path of ${JSON.stringify(all)}) read.push(await builtAppReading([path], { desktop: ${JSON.stringify(APP_DIR)}, top: ${JSON.stringify(TOP)}, cache }));\nprocess.stdout.write(JSON.stringify(read));\n`;
    const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const read = JSON.parse(ran.stdout) as string[][];
    const app = builtApp();
    expect(Object.fromEntries(all.map((path, at) => [path, read[at]]))).toEqual(Object.fromEntries([...paths.reached.map((path) => [path, app]), ...paths.unreached.map((path) => [path, []])]));
  });
});

describe("the files of a project whose setup file a path reaches (A25)", () => {
  it("names every file of a project for a path that is one of its setup or global setup files, that such a file's imports reach at any depth, or a folder that holds one, and no file of a project whose setup files it does not reach, loading none of them", () => {
    const top = realpathSync(mkdtempSync(join(tmpdir(), "owlery-tests-reading-")));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    const marks = join(top, "marks");
    mkdirSync(marks);
    const loaded = (name: string): string => `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(join(marks, name))}, "loaded");\n`;
    // Two projects: `one` loads a setup file that imports a module, and `two` a global setup file. No test file imports either.
    const files: Record<string, string> = {
      "pkg/vitest.config.mjs": 'export default { test: { projects: [{ test: { name: "one", include: ["test/one/*.test.ts"], setupFiles: ["./setup/one.ts"] } }, { test: { name: "two", include: ["test/two/*.test.ts"], globalSetup: ["./setup/global.ts"] } }] } };\n',
      "pkg/setup/one.ts": `import { deep } from "./deep";\n${loaded("one")}export const one = deep;\n`,
      "pkg/setup/deep.ts": `${loaded("deep")}export const deep = 1;\n`,
      "pkg/setup/global.ts": `${loaded("global")}export default function setup() {}\n`,
      "pkg/src/other.ts": "export const other = 1;\n",
      "pkg/test/one/a.test.ts": loaded("a"),
      "pkg/test/one/b.test.ts": `import { other } from "../../src/other";\n${loaded("b")}export const seen = other;\n`,
      "pkg/test/two/c.test.ts": loaded("c"),
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    const listing = (paths: string[]): string => {
      const given = JSON.stringify({ desktop: join(top, "pkg"), top, readers: [], within: {} });
      const script = `import { testsReading } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};\nprocess.stdout.write((await testsReading(${JSON.stringify(paths)}, ${given})).join("\\n"));\n`;
      const ran = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: top, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
      expect(ran.status, ran.stderr).toBe(0);
      return ran.stdout;
    };
    const listed = Object.fromEntries(["pkg/setup/one.ts", "pkg/setup/deep.ts", "pkg/setup/global.ts", "pkg/setup", "pkg/src/other.ts"].map((path) => [path, listing([path])]));
    expect(listed).toEqual({
      "pkg/setup/one.ts": "pkg/test/one/a.test.ts\npkg/test/one/b.test.ts",
      "pkg/setup/deep.ts": "pkg/test/one/a.test.ts\npkg/test/one/b.test.ts",
      "pkg/setup/global.ts": "pkg/test/two/c.test.ts",
      "pkg/setup": "pkg/test/one/a.test.ts\npkg/test/one/b.test.ts\npkg/test/two/c.test.ts",
      // A module a test file imports and no setup file reaches names its importer alone.
      "pkg/src/other.ts": "pkg/test/one/b.test.ts",
    });
    expect(readdirSync(marks)).toEqual([]);
  });

  it("names every file of the layers process, daemon and pty, and no built-app file, for this repository's module that slows the process of those three layers, a setup file of their projects", () => {
    const ran = spawnSync(process.execPath, [SCRIPT, "apps/desktop/test/slowed-process.ts"], { cwd: TOP, env: ownEnvironment(), encoding: "utf8", timeout: 60_000 });
    expect(ran.status, ran.stderr).toBe(0);
    const lines = ran.stdout.split("\n").filter((line) => line !== "");
    const layers = filesByLayer(APP_DIR);
    const fromTop = (files: string[]): string[] => files.map((file) => `apps/desktop/${file}`);
    expect(layers.process).not.toEqual([]);
    expect(layers.daemon).not.toEqual([]);
    expect(layers.pty).not.toEqual([]);
    expect(lines).toEqual(expect.arrayContaining([...fromTop(layers.process), ...fromTop(layers.daemon), ...fromTop(layers.pty)]));
    expect(fromTop(layers.app).filter((file) => lines.includes(file))).toEqual([]);
  });
});
