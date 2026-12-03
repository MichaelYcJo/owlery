// layer: process
// The guard of every layer against a reach of the repository by a path no
// declaration covers, `test/reach-guard.ts`, in its recording arm. Its
// judgment of a path is a pure function, held over a folder that stands for
// the top. Its acts are held by fixture files run through the configuration's
// own projects, `vitest.config.mts#projectsOf`, in a vitest of their own, as
// `layers.test.ts` runs them: each fixture reads or starts what the cases
// below name, and the cases read the lines the guard appended and what each
// fixture case did from the run's JSON report.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { projectsOf } from "../vitest.config.mjs";
import { ownPath } from "./own-repository";
import { reachOf } from "./reach-guard";

const APP_DIR = join(__dirname, "..");
const TOP = join(APP_DIR, "..", "..");
const VITEST = join(APP_DIR, "node_modules", "vitest", "vitest.mjs");
const GUARD = join(APP_DIR, "test", "reach-guard.ts");

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder, with the files given written under it. */
function folder(files: Record<string, string>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-reach-guard-")));
  cleanups.push(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe("the judgment of a path", () => {
  const top = folder({
    "a.txt": "",
    "docs/x.md": "",
    "sub/inner/x.txt": "",
    "sub-old/x.txt": "",
    "node_modules/p/x.js": "",
    "apps/desktop/node_modules/p/x.js": "",
    "apps/desktop/dist/x.js": "",
    "apps/desktop/test/x.ts": "",
    ".git/HEAD": "",
  });
  const judged = (target: string, declared: string[] = [], base = top): string | null => reachOf(target, { top, base, declared, exists: existsSync });

  it("names a path that exists under the top, from the top with `/` between names, whether given absolute or relative to the folder it resolves against", () => {
    expect(judged(join(top, "a.txt"))).toBe("a.txt");
    expect(judged(join(top, "docs"))).toBe("docs");
    expect(judged("x.md", [], join(top, "docs"))).toBe("docs/x.md");
    expect(judged("../a.txt", [], join(top, "docs"))).toBe("a.txt");
  });

  it("names no path that is the top itself, stands outside it, or does not exist", () => {
    expect(judged(top)).toBeNull();
    expect(judged(".")).toBeNull();
    expect(judged(join(top, ".."))).toBeNull();
    expect(judged(tmpdir())).toBeNull();
    expect(judged(join(top, "gone.txt"))).toBeNull();
  });

  it("names no path under a `node_modules` folder, wherever it stands, nor under `.git`, `apps/desktop/dist` or `apps/desktop/test`", () => {
    for (const path of ["node_modules/p/x.js", "apps/desktop/node_modules/p/x.js", "apps/desktop/dist/x.js", "apps/desktop/dist", "apps/desktop/test/x.ts", ".git/HEAD", ".git"]) expect(judged(join(top, path)), path).toBeNull();
    expect(judged(join(top, "apps/desktop"))).toBe("apps/desktop");
  });

  it("names no path that is a declared place or stands under one, and names a path beside a declared folder whose name opens with the folder's", () => {
    const declared = [join(top, "sub"), join(top, "a.txt")];
    expect(judged(join(top, "sub"), declared)).toBeNull();
    expect(judged(join(top, "sub", "inner", "x.txt"), declared)).toBeNull();
    expect(judged(join(top, "a.txt"), declared)).toBeNull();
    expect(judged(join(top, "sub-old", "x.txt"), declared)).toBe("sub-old/x.txt");
  });
});

describe("the configuration", () => {
  it("loads the guard as a setup file of the project of each of the four layers", () => {
    const root = folder({ "test/a.test.ts": "// layer: logic\n", "test/b.test.ts": "// layer: process\n", "test/c.test.ts": "// layer: pty\n", "test/d.test.ts": "// layer: app\n" });
    const projects = projectsOf(root);
    expect(projects.map(({ test }) => test?.name)).toEqual(["logic", "process", "pty", "app"]);
    for (const { test } of projects) expect(test?.setupFiles, String(test?.name)).toContain(GUARD);
  });
});

/** What one case of a fixture file did, as the fixture run's JSON report gives it. */
type Ran = { title: string; status: string; failureMessages: string[] };

/** What a run of fixture files did: each case, what the run printed, and the lines of its file of reaches, or null where it wrote none. */
type Run = { cases: Ran[]; printed: string; lines: string[] | null };

describe("the recording arm", () => {
  /** The fixture files' own declarations: this file is a reader of the configuration, and a fixture stands in for the helper `record-texts.ts` of the folder `pr-check` and for `records-place-config.test.ts`, a reader of a document. */
  const declares = [
    `ownPath("apps/desktop/vitest.config.mts", ${JSON.stringify(__filename)})`,
    `ownPath("pr-check", ${JSON.stringify(join(APP_DIR, "test", "record-texts.ts"))})`,
    `ownFile("agentory/config.json", ${JSON.stringify(join(APP_DIR, "test", "records-place-config.test.ts"))})`,
  ];
  const head = (layer: string): string[] => [
    `// layer: ${layer}`,
    'import { join } from "node:path";',
    'import { expect, it } from "vitest";',
    `import { ownFile, ownPath } from ${JSON.stringify(join(APP_DIR, "test", "own-repository.ts"))};`,
    `const TOP = ${JSON.stringify(TOP)};`,
  ];
  /** A fixture that reads the same file 200 times, a little apart, so the two that do run at once. */
  const many = [...head("logic"), 'import { readFileSync } from "node:fs";', 'it("reads many times", () => { for (let i = 0; i < 200; i += 1) { readFileSync(join(TOP, "LICENSE")); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2); } });', ""].join("\n");
  const files: Record<string, string> = {
    "child.mjs": "",
    "test/reads.test.ts": [
      ...head("logic"),
      'import * as fs from "node:fs";',
      'import { readFile } from "node:fs/promises";',
      'import { createRequire } from "node:module";',
      'import { pathToFileURL } from "node:url";',
      'it("reads under the top", async () => {',
      '  fs.readFileSync(join(TOP, "README.md"));',
      '  fs.readFileSync(join(TOP, "docs/name.md"), "utf8");',
      '  fs.readdirSync(join(TOP, "docs"));',
      '  await readFile(join(TOP, "CLAUDE.md"));',
      '  createRequire(import.meta.url)("node:fs").readFileSync(join(TOP, "README.ko.md"));',
      '  fs.closeSync(fs.openSync(join(TOP, "pnpm-workspace.yaml"), "r"));',
      '  fs.copyFileSync(join(TOP, "TRADEMARKS.md"), join(__dirname, "..", "copied"));',
      '  fs.cpSync(join(TOP, ".worktreesetup"), join(__dirname, "..", "copied-too"));',
      '  await new Promise((done) => fs.readFile(join(TOP, "package.json"), done));',
      '  fs.readFileSync(pathToFileURL(join(TOP, ".gitignore")));',
      '  fs.readdirSync(Buffer.from(join(TOP, "apps")));',
      '  fs.globSync("pr-check/lib/*.py", { cwd: TOP });',
      '  await new Promise((done) => fs.createReadStream(join(TOP, "LICENSE")).on("close", done).resume());',
      '  fs.opendirSync(join(TOP, "patches")).closeSync();',
      '  await new Promise((done) => fs.readdir(join(TOP, "scripts"), done));',
      '  await new Promise<void>((done) => fs.opendir(join(TOP, ".github"), (error, dir) => { dir.closeSync(); done(); }));',
      '  await fs.openAsBlob(join(TOP, "pnpm-lock.yaml"));',
      '  await new Promise((done) => fs.copyFile(join(TOP, "docs/roadmap.md"), join(__dirname, "..", "copied-3"), done));',
      '  await new Promise((done) => fs.cp(join(TOP, "scripts/gate.mjs"), join(__dirname, "..", "copied-4"), done));',
      '  await new Promise<void>((done) => fs.open(join(TOP, "docs/testing.md"), (error, fd) => { fs.closeSync(fd); done(); }));',
      '  await fs.promises.readdir(join(TOP, "agentory"));',
      '  await (await fs.promises.opendir(join(TOP, "pr-check"))).close();',
      '  await (await fs.promises.open(join(TOP, "docs/architecture.md"), "r")).close();',
      '  await fs.promises.copyFile(join(TOP, "scripts/file-sizes.mjs"), join(__dirname, "..", "copied-5"));',
      '  await fs.promises.cp(join(TOP, "scripts/suite-reads.mjs"), join(__dirname, "..", "copied-6"));',
      "});",
      'it("opens a file to write, which reads nothing, and fails since it stands", () => {',
      '  expect(() => fs.openSync(join(TOP, "apps/desktop/build.mjs"), "wx")).toThrow("EEXIST");',
      '  expect(() => fs.openSync(join(TOP, "apps/desktop/tsconfig.json"), fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL)).toThrow("EEXIST");',
      "});",
      'it("reads what it declared, what the suite owns, the top, and nothing under it", () => {',
      `  fs.readFileSync(${declares[0]});`,
      `  fs.readdirSync(${declares[1]});`,
      `  fs.readFileSync(${declares[2]});`,
      '  fs.readFileSync(join(TOP, "apps/desktop/vitest.config.mts"));',
      '  fs.readFileSync(join(TOP, "pr-check/lib/shots.py"));',
      '  fs.readFileSync(join(TOP, "apps/desktop/test/own-repository.ts"));',
      '  fs.readFileSync(join(TOP, "apps/desktop/node_modules/vitest/package.json"));',
      '  fs.readdirSync(TOP);',
      '  fs.readFileSync(join(__dirname, "..", "child.mjs"));',
      '  expect(() => fs.readFileSync(join(TOP, "no-such-file"))).toThrow();',
      "});",
      "",
    ].join("\n"),
    "test/starts.test.ts": [
      ...head("process"),
      'import { execFile, execFileSync, exec, execSync, fork, spawn, spawnSync } from "node:child_process";',
      'import { delimiter } from "node:path";',
      'import { promisify } from "node:util";',
      'const ended = (child: { on: (event: string, then: () => void) => unknown }) => new Promise<void>((done) => { child.on("exit", () => done()); });',
      'it("starts processes that name paths under the top", async () => {',
      '  spawnSync("/bin/cat", [join(TOP, "README.md")]);',
      '  spawnSync("/bin/cat", ["CLAUDE.md"], { cwd: TOP });',
      '  execFileSync("/bin/echo", [join(TOP, ".github")]);',
      '  const { stdout } = await promisify(execFile)("/bin/echo", [join(TOP, "pr-check")]);',
      '  expect(stdout).toBe(`${join(TOP, "pr-check")}\\n`);',
      '  spawnSync(process.execPath, ["-e", "0"], { env: { ...process.env, OWLERY_NAMED: `/nowhere${delimiter}${join(TOP, "scripts")}` } });',
      '  await ended(exec("true", { env: { ...process.env, OWLERY_NAMED: join(TOP, "patches") } }));',
      '  await ended(spawn("/bin/echo", [join(TOP, "README.ko.md")]));',
      '  execSync("true", { env: { ...process.env, OWLERY_NAMED: join(TOP, "agentory") } });',
      '  await ended(fork(join(__dirname, "..", "child.mjs"), [join(TOP, "LICENSE")]));',
      "});",
      'it("starts processes that name what it declared, the folder they start in, or an inherited variable", () => {',
      `  for (const place of [${declares.join(", ")}]) spawnSync("/bin/echo", [place]);`,
      '  spawnSync("/bin/ls", [], { cwd: join(TOP, "docs") });',
      '  spawnSync("/bin/ls", ["."], { cwd: join(TOP, "docs") });',
      '  spawnSync("/usr/bin/true", []);',
      "});",
      "",
    ].join("\n"),
    "test/pty.test.ts": [...head("pty"), 'import { readFileSync } from "node:fs";', 'it("reads in the layer pty", () => { readFileSync(join(TOP, "pnpm-lock.yaml")); });', ""].join("\n"),
    "test/many-a.test.ts": many,
    "test/many-b.test.ts": many,
    // A fixture run one at a time, one file declaring what the other reads.
    "one/test/declares.test.ts": [...head("logic"), 'import { readFileSync } from "node:fs";', `it("declares and reads", () => { readFileSync(${declares[0]}); });`, ""].join("\n"),
    "one/test/after.test.ts": [...head("logic"), 'import { readFileSync } from "node:fs";', 'it("reads what the other file declared", () => { readFileSync(join(TOP, "apps/desktop/vitest.config.mts")); });', ""].join("\n"),
    // A fixture run with the variable unset.
    "unset/test/unset.test.ts": [
      ...head("logic"),
      'import * as fs from "node:fs";',
      'it("reads with no guard", () => {',
      '  fs.readFileSync(join(TOP, "README.md"));',
      '  expect(String(fs.readFileSync)).not.toContain("note(");',
      "});",
      "",
    ].join("\n"),
  };

  /** The fixture run of the folder `under` of `root` through the configuration's projects, with `reaches` as `OWLERY_REACHES`, or the variable unset where it is null. */
  function run(root: string, under: string, reaches: string | null, args: string[] = []): Promise<Run> {
    const at = join(root, under);
    writeFileSync(join(at, "vitest.config.mts"), `import { defineConfig } from "vitest/config";\nimport { projectsOf } from ${JSON.stringify(ownPath("apps/desktop/vitest.config.mts", __filename))};\nexport default defineConfig({ test: { projects: projectsOf(${JSON.stringify(at)}) } });\n`);
    mkdirSync(join(at, "node_modules"), { recursive: true });
    symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(at, "node_modules", "vitest"));
    // The fixture run is a vitest of its own, so it is given none of the variables this run's vitest set for its worker, nor this run's own file of reaches.
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && name !== "OWLERY_TEST_LAYER" && name !== "NODE_ENV" && name !== "TEST" && name !== "OWLERY_REACHES"));
    // A variable the run inherits, which a start that names no other inherits unchanged.
    const given = { ...env, ELECTRON_RUN_AS_NODE: "1", OWLERY_INHERITED: join(TOP, "docs"), ...(reaches === null ? {} : { OWLERY_REACHES: reaches }) };
    const report = join(at, "report.json");
    return new Promise((done) => {
      const child = spawn(process.execPath, [VITEST, "run", "--reporter=json", `--outputFile=${report}`, ...args], { cwd: at, env: given });
      let printed = "";
      child.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
      child.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
      child.on("close", () => {
        const results = existsSync(report) ? (JSON.parse(readFileSync(report, "utf8")) as { testResults: { assertionResults: Ran[] }[] }).testResults : [];
        const lines = reaches !== null && existsSync(reaches) ? readFileSync(reaches, "utf8").split("\n").slice(0, -1) : null;
        done({ cases: results.flatMap(({ assertionResults }) => assertionResults), printed, lines });
      });
    });
  }

  /** The fixture file `name` of the folder `under`, from the top, as the guard names a test file. */
  const fromTop = (root: string, name: string): string => relative(TOP, join(root, name)).split(sep).join("/");

  let root = "";
  let together: Run;
  let oneAtATime: Run;
  let unset: Run;

  beforeAll(async () => {
    root = folder(files);
    [together, oneAtATime, unset] = await Promise.all([run(root, ".", join(root, "reaches.tsv")), run(root, "one", join(root, "one-reaches.tsv"), ["--maxWorkers=1", "--no-file-parallelism"]), run(root, "unset", null)]);
  }, 120_000);

  /** The paths the fixture `reads.test.ts` reads and `starts.test.ts` names in a start, from the top, which no declaration covers. */
  const READ = [
    ...["README.md", "docs", "CLAUDE.md", "README.ko.md", "pnpm-workspace.yaml", "TRADEMARKS.md", ".worktreesetup", "package.json", ".gitignore", "apps", "pr-check/lib", "LICENSE", "patches"],
    ...["scripts", ".github", "pnpm-lock.yaml", "docs/roadmap.md", "scripts/gate.mjs", "docs/testing.md", "agentory", "pr-check", "docs/architecture.md", "scripts/file-sizes.mjs", "scripts/suite-reads.mjs", "docs/name.md"],
  ];
  const STARTED = ["README.md", "CLAUDE.md", ".github", "pr-check", "scripts", "patches", "README.ko.md", "LICENSE", "agentory"];

  /** Each case of `ran`, which has to have passed. */
  function passed(ran: Run, count: number): void {
    expect(ran.cases.length, ran.printed).toBe(count);
    for (const one of ran.cases) expect(one.status, `${one.title}: ${one.failureMessages.join("\n")}`).toBe("passed");
  }

  it("appends one line of a test file, `read` and the path from the top for each read of a file or a folder no declaration covers, in every layer, and lets the case go on", () => {
    passed(together, 8);
    const reads = fromTop(root, "test/reads.test.ts");
    const lines = new Set(together.lines);
    for (const path of READ) expect(lines, path).toContain(`${reads}\tread\t${path}`);
    expect(lines).toContain(`${fromTop(root, "test/pty.test.ts")}\tread\tpnpm-lock.yaml`);
  });

  it("appends one line of a test file, `start` and the path for each start whose command, argument or changed environment value names a path no declaration covers, relative ones against the folder it starts in", () => {
    const starts = fromTop(root, "test/starts.test.ts");
    const lines = new Set(together.lines);
    for (const path of STARTED) expect(lines, path).toContain(`${starts}\tstart\t${path}`);
  });

  it("appends nothing for a declared place or a path under one, an excluded root, the top, a path outside it or one that does not exist, the folder a process starts in, or a variable it inherits unchanged", () => {
    const named = new Set((together.lines ?? []).filter((line) => !line.includes("many-")));
    const expected = new Set([
      ...READ.map((path) => `${fromTop(root, "test/reads.test.ts")}\tread\t${path}`),
      ...STARTED.map((path) => `${fromTop(root, "test/starts.test.ts")}\tstart\t${path}`),
      `${fromTop(root, "test/pty.test.ts")}\tread\tpnpm-lock.yaml`,
    ]);
    expect([...named].sort()).toEqual([...expected].sort());
  });

  it("appends whole lines from two test files that run at once", () => {
    const shape = /^[^\t\n]+\t(read|start)\t[^\t\n]+$/;
    for (const line of together.lines ?? []) expect(line).toMatch(shape);
    for (const name of ["test/many-a.test.ts", "test/many-b.test.ts"]) expect((together.lines ?? []).filter((line) => line === `${fromTop(root, name)}\tread\tLICENSE`).length, name).toBeGreaterThanOrEqual(200);
  });

  it("declares a place for the test file whose run returned it, and for no other file of the run", () => {
    passed(oneAtATime, 2);
    // A read can open its file through another wrapped function, so the same line may stand more than once.
    expect([...new Set(oneAtATime.lines)]).toEqual([`${fromTop(join(root, "one"), "test/after.test.ts")}\tread\tapps/desktop/vitest.config.mts`]);
  });

  it("wraps nothing and writes nothing where `OWLERY_REACHES` is unset", () => {
    passed(unset, 1);
    expect(unset.lines).toBeNull();
    expect(existsSync(join(root, "unset", "reaches.tsv"))).toBe(false);
  });
});
