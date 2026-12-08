// layer: process
// The guard of every layer against a reach of the repository by a path no
// declaration covers, `test/reach-guard.ts`. Its judgment of a path is a pure
// function, held over a folder that stands for the top. Its acts are held by
// fixture files run through the configuration's own projects,
// `vitest.config.mts#projectsOf`, in a vitest of their own, as
// `layers.test.ts` runs them: each fixture case reads or starts what the cases
// below name, and the cases read what each fixture case did from the run's
// JSON report.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, sep } from "node:path";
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
  it("loads the guard as a setup file of the project of each of the five layers", () => {
    const root = folder({ "test/a.test.ts": "// layer: logic\n", "test/b.test.ts": "// layer: process\n", "test/e.test.ts": "// layer: daemon\n", "test/c.test.ts": "// layer: pty\n", "test/d.test.ts": "// layer: app\n" });
    const projects = projectsOf(root);
    expect(projects.map(({ test }) => test?.name)).toEqual(["logic", "process", "daemon", "pty", "app"]);
    for (const { test } of projects) expect(test?.setupFiles, String(test?.name)).toContain(GUARD);
  });
});

/** What one case of a fixture file did, as the fixture run's JSON report gives it, with the name of its file. */
type Ran = { file: string; title: string; status: string; failureMessages: string[] };

/** What a run of fixture files did: each case, and what the run printed. */
type Run = { cases: Ran[]; printed: string };

describe("the refusing arm", () => {
  /** The fixture files' own declarations: this file is a reader of the configuration, and a fixture stands in for the helper `record-texts.ts` of the folder `pr-check` and for `records-place-config.test.ts`, a reader of a document. */
  const declares = [
    `ownPath("apps/desktop/vitest.config.mts", ${JSON.stringify(__filename)})`,
    `ownPath("pr-check", ${JSON.stringify(join(APP_DIR, "test", "record-texts.ts"))})`,
    `ownFile("agentory/config.json", ${JSON.stringify(join(APP_DIR, "test", "records-place-config.test.ts"))})`,
  ];
  const head = (layer: string): string[] => [
    `// layer: ${layer}`,
    'import { existsSync, readFileSync, writeFileSync } from "node:fs";',
    'import { join } from "node:path";',
    'import { expect, it } from "vitest";',
    `import { ownFile, ownPath } from ${JSON.stringify(join(APP_DIR, "test", "own-repository.ts"))};`,
    `const TOP = ${JSON.stringify(TOP)};`,
  ];

  /** Each read of a fixture case of its own, the code that makes it with the path it reads from the top, which no declaration covers. */
  const READS: [string, string][] = [
    ['fs.readFileSync(join(TOP, "README.md"));', "README.md"],
    ['fs.readFileSync(join(TOP, "docs/name.md"), "utf8");', "docs/name.md"],
    ['fs.readdirSync(join(TOP, "docs"));', "docs"],
    ['await readFile(join(TOP, "CLAUDE.md"));', "CLAUDE.md"],
    ['createRequire(import.meta.url)("node:fs").readFileSync(join(TOP, "README.ko.md"));', "README.ko.md"],
    ['fs.closeSync(fs.openSync(join(TOP, "pnpm-workspace.yaml"), "r"));', "pnpm-workspace.yaml"],
    ['fs.copyFileSync(join(TOP, "TRADEMARKS.md"), join(__dirname, "..", "copied"));', "TRADEMARKS.md"],
    ['fs.cpSync(join(TOP, ".worktreesetup"), join(__dirname, "..", "copied-too"));', ".worktreesetup"],
    ['await new Promise((done) => fs.readFile(join(TOP, "package.json"), done));', "package.json"],
    ['fs.readFileSync(pathToFileURL(join(TOP, ".gitignore")));', ".gitignore"],
    ['fs.readdirSync(Buffer.from(join(TOP, "apps")));', "apps"],
    ['fs.globSync("pr-check/lib/*.py", { cwd: TOP });', "pr-check/lib"],
    // The stream opens its file after the call returns, so the refusal reaches the stream's error and not the case.
    ['await new Promise((done) => fs.createReadStream(join(TOP, "LICENSE")).on("error", () => undefined).on("close", done).resume());', "LICENSE"],
    ['fs.opendirSync(join(TOP, "patches")).closeSync();', "patches"],
    ['await new Promise((done) => fs.readdir(join(TOP, "scripts"), done));', "scripts"],
    ['await new Promise<void>((done) => fs.opendir(join(TOP, ".github"), (error, dir) => { dir.closeSync(); done(); }));', ".github"],
    ['await fs.openAsBlob(join(TOP, "pnpm-lock.yaml"));', "pnpm-lock.yaml"],
    ['await new Promise((done) => fs.copyFile(join(TOP, "docs/roadmap.md"), join(__dirname, "..", "copied-3"), done));', "docs/roadmap.md"],
    // The copy hands its refusal to the callback, which the case does not read.
    ['await new Promise((done) => fs.cp(join(TOP, "scripts/gate.mjs"), join(__dirname, "..", "copied-4"), done));', "scripts/gate.mjs"],
    ['await new Promise<void>((done) => fs.open(join(TOP, "docs/testing.md"), (error, fd) => { fs.closeSync(fd); done(); }));', "docs/testing.md"],
    ['await fs.promises.readdir(join(TOP, "agentory"));', "agentory"],
    ['await (await fs.promises.opendir(join(TOP, "pr-check"))).close();', "pr-check"],
    ['await (await fs.promises.open(join(TOP, "docs/architecture.md"), "r")).close();', "docs/architecture.md"],
    ['await fs.promises.copyFile(join(TOP, "scripts/file-sizes.mjs"), join(__dirname, "..", "copied-5"));', "scripts/file-sizes.mjs"],
    ['await fs.promises.cp(join(TOP, "scripts/suite-reads.mjs"), join(__dirname, "..", "copied-6"));', "scripts/suite-reads.mjs"],
    // The case's own code catches the refusal.
    ['try { fs.readFileSync(join(TOP, "docs/design.md")); } catch { /* the case goes on */ }', "docs/design.md"],
  ];

  /** Each start of a fixture case of its own, the code that makes it with the path it names from the top, which no declaration covers: an argument, one relative to the folder the process starts in, a part of a changed environment value, and the command. */
  const STARTS: [string, string][] = [
    ['spawnSync("/bin/cat", [join(TOP, "README.md")]);', "README.md"],
    ['spawnSync("/bin/cat", ["CLAUDE.md"], { cwd: TOP });', "CLAUDE.md"],
    ['execFileSync("/bin/echo", [join(TOP, ".github")]);', ".github"],
    ['await promisify(execFile)("/bin/echo", [join(TOP, "pr-check")]);', "pr-check"],
    ['spawnSync(process.execPath, ["-e", "0"], { env: { ...process.env, OWLERY_NAMED: `/nowhere${delimiter}${join(TOP, "scripts")}` } });', "scripts"],
    ['await ended(exec("true", { env: { ...process.env, OWLERY_NAMED: join(TOP, "patches") } }));', "patches"],
    ['await ended(spawn("/bin/echo", [join(TOP, "README.ko.md")]));', "README.ko.md"],
    ['execSync("true", { env: { ...process.env, OWLERY_NAMED: join(TOP, "agentory") } });', "agentory"],
    ['await ended(fork(join(__dirname, "..", "child.mjs"), [join(TOP, "LICENSE")]));', "LICENSE"],
    ['spawnSync(join(TOP, "apps/desktop/build.mjs"));', "apps/desktop/build.mjs"],
  ];

  /** A fixture file of `cases`, each a case of its own titled with the path it reaches. */
  const each = (cases: [string, string][]): string[] => cases.map(([code, path]) => `it(${JSON.stringify(path)}, async () => { ${code} });`);

  /** A fixture of the pair run one after the other, the first declaring and reading the configuration, the second reading it, each writing its process's id and whether the first had run. */
  const pair = (layer: string): Record<string, string> => ({
    "test/a-declares.test.ts": [...head(layer), `it("declares and reads", () => { readFileSync(${declares[0]}); writeFileSync(join(__dirname, "..", "ran-a"), String(process.pid)); });`, ""].join("\n"),
    "test/b-after.test.ts": [...head(layer), 'it("reads what the other file declared", () => { writeFileSync(join(__dirname, "..", "ran-b"), `${process.pid} ${existsSync(join(__dirname, "..", "ran-a"))}`); readFileSync(join(TOP, "apps/desktop/vitest.config.mts")); });', ""].join("\n"),
  });

  const files: Record<string, string> = {
    "child.mjs": "",
    "test/reads.test.ts": [
      ...head("logic"),
      'import * as fs from "node:fs";',
      'import { readFile } from "node:fs/promises";',
      'import { createRequire } from "node:module";',
      'import { pathToFileURL } from "node:url";',
      ...each(READS),
      'it("opens a file to write, which reads nothing, and fails since it stands", () => {',
      '  expect(() => fs.openSync(join(TOP, "apps/desktop/build.mjs"), "wx")).toThrow("EEXIST");',
      '  expect(() => fs.openSync(join(TOP, "apps/desktop/tsconfig.json"), fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL)).toThrow("EEXIST");',
      "});",
      "",
    ].join("\n"),
    "test/starts.test.ts": [
      ...head("process"),
      'import { execFile, execFileSync, exec, execSync, fork, spawn, spawnSync } from "node:child_process";',
      'import { delimiter } from "node:path";',
      'import { promisify } from "node:util";',
      'const ended = (child: { on: (event: string, then: () => void) => unknown }) => new Promise<void>((done) => { child.on("exit", () => done()); });',
      ...each(STARTS),
      "",
    ].join("\n"),
    // The fixture run's environment holds `OWLERY_INHERITED`, which names the configuration, a path this file does not declare.
    "test/admitted.test.ts": [
      ...head("process"),
      'import * as fs from "node:fs";',
      'import { execFile, spawnSync } from "node:child_process";',
      'import { promisify } from "node:util";',
      'it("reads what it declared, what the suite owns, the top, a path outside it and one that does not exist", () => {',
      `  fs.readdirSync(${declares[1]});`,
      `  fs.readFileSync(${declares[2]});`,
      '  fs.readFileSync(join(TOP, "pr-check/lib/shots.py"));',
      '  fs.readFileSync(join(TOP, "apps/desktop/test/own-repository.ts"));',
      '  fs.readFileSync(join(TOP, "apps/desktop/node_modules/vitest/package.json"));',
      "  fs.readdirSync(TOP);",
      '  fs.readFileSync(join(__dirname, "..", "child.mjs"));',
      '  expect(() => fs.readFileSync(join(TOP, "no-such-file"))).toThrow("ENOENT");',
      "});",
      'it("starts processes that name what it declared, the folder they start in, or a variable they inherit unchanged", async () => {',
      `  for (const place of [${declares[1]}, ${declares[2]}]) spawnSync("/bin/echo", [place]);`,
      "  // The promised form of `execFile` still resolves to an object of the process's output.",
      `  expect((await promisify(execFile)("/bin/echo", [${declares[1]}])).stdout).toBe(\`\${join(TOP, "pr-check")}\\n\`);`,
      '  spawnSync("/bin/ls", [], { cwd: join(TOP, "docs") });',
      '  spawnSync("/bin/ls", ["."], { cwd: join(TOP, "docs") });',
      '  spawnSync("/usr/bin/true", []);',
      '  spawnSync("/usr/bin/true", [], { env: { ...process.env } });',
      "});",
      "",
    ].join("\n"),
    "test/pty.test.ts": [...head("pty"), 'it("pnpm-lock.yaml", () => { readFileSync(join(TOP, "pnpm-lock.yaml")); });', ""].join("\n"),
    ...Object.fromEntries(Object.entries(pair("logic")).map(([name, text]) => [`one/${name}`, text])),
    ...Object.fromEntries(Object.entries(pair("logic")).map(([name, text]) => [`shared/${name}`, text])),
  };

  /** The fixture run of the folder `under` of `root` through the configuration's projects, with `args` on its command line. */
  function run(root: string, under: string, args: string[] = []): Promise<Run> {
    const at = join(root, under);
    writeFileSync(join(at, "vitest.config.mts"), `import { defineConfig } from "vitest/config";\nimport { projectsOf } from ${JSON.stringify(ownPath("apps/desktop/vitest.config.mts", __filename))};\nexport default defineConfig({ test: { projects: projectsOf(${JSON.stringify(at)}) } });\n`);
    mkdirSync(join(at, "node_modules"), { recursive: true });
    symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(at, "node_modules", "vitest"));
    // The fixture run is a vitest of its own, so it is given none of the variables this run's vitest set for its worker.
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && name !== "OWLERY_TEST_LAYER" && name !== "NODE_ENV" && name !== "TEST"));
    // A variable the run inherits, which names a path this file declared and a fixture file does not, and which a start that names no other inherits unchanged.
    const given = { ...env, ELECTRON_RUN_AS_NODE: "1", OWLERY_INHERITED: ownPath("apps/desktop/vitest.config.mts", __filename) };
    const report = join(at, "report.json");
    return new Promise((done) => {
      const child = spawn(process.execPath, [VITEST, "run", "--reporter=json", `--outputFile=${report}`, ...args], { cwd: at, env: given });
      let printed = "";
      child.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
      child.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
      child.on("close", () => {
        const results = existsSync(report) ? (JSON.parse(readFileSync(report, "utf8")) as { testResults: { name: string; assertionResults: Omit<Ran, "file">[] }[] }).testResults : [];
        done({ cases: results.flatMap(({ name, assertionResults }) => assertionResults.map((one) => ({ ...one, file: basename(name) }))), printed });
      });
    });
  }

  /** The fixture file `name` of the folder `under`, from the top, as the guard names a test file. */
  const fromTop = (root: string, name: string): string => relative(TOP, join(root, name)).split(sep).join("/");

  /** The guard's sentence for `file`, a test file from the top, that `act`s `path`. */
  const sentence = (file: string, act: "reads" | "starts a process that names", path: string): string =>
    `${file} ${act} ${path} of this repository, and no place that ownPath or ownFile of apps/desktop/test/own-repository.ts returned in its run is that path or a folder above it. Take the path from ownPath, or from ownFile for a document scripts/suite-reads.mjs names, with the file that takes it among the readers of its place there, so the listing of the test files that read given paths names ${file}.`;

  let root = "";
  let together: Run;
  let apart: Run;
  let shared: Run;

  beforeAll(async () => {
    root = folder(files);
    [together, apart, shared] = await Promise.all([run(root, "."), run(root, "one", ["--maxWorkers=1", "--no-file-parallelism"]), run(root, "shared", ["--no-isolate", "--maxWorkers=1", "--no-file-parallelism"])]);
  }, 120_000);

  /** The case `title` of the fixture file `file` in `ran`. */
  function caseOf(ran: Run, file: string, title: string): Ran {
    const found = ran.cases.find((one) => one.file === file && one.title === title);
    if (found === undefined) throw new Error(`No case ${title} of ${file} ran:\n${ran.printed}`);
    return found;
  }

  /** That the case failed once, with the guard's sentence for its file, `act` and its path. */
  function refused(ran: Ran, file: string, act: "reads" | "starts a process that names", path: string): void {
    expect(ran.status, `${ran.title}: ${ran.failureMessages.join("\n")}`).toBe("failed");
    expect(ran.failureMessages, ran.title).toHaveLength(1);
    expect(ran.failureMessages[0], ran.title).toContain(sentence(file, act, path));
  }

  it("fails a case of every layer that reads a file or lists a folder under the top that no declaration covers, once, with a sentence that names its test file, the path and `ownPath`, though the case's code catches the refusal or never sees it", () => {
    for (const [, path] of READS) refused(caseOf(together, "reads.test.ts", path), fromTop(root, "test/reads.test.ts"), "reads", path);
    // The refusal comes before the act, so no copy was made.
    for (const copy of ["copied", "copied-too", "copied-3", "copied-4", "copied-5", "copied-6"]) expect(existsSync(join(root, copy)), copy).toBe(false);
    refused(caseOf(together, "pty.test.ts", "pnpm-lock.yaml"), fromTop(root, "test/pty.test.ts"), "reads", "pnpm-lock.yaml");
    expect(caseOf(together, "reads.test.ts", "opens a file to write, which reads nothing, and fails since it stands").status).toBe("passed");
  });

  it("fails a case that starts a process whose command, argument, or part of a changed environment value names a path under the top that no declaration covers, a relative one against the folder it starts in", () => {
    for (const [, path] of STARTS) refused(caseOf(together, "starts.test.ts", path), fromTop(root, "test/starts.test.ts"), "starts a process that names", path);
  });

  it("passes a case that reads or starts with a declared place or a path under one, an excluded root, the top, a path outside it or one that does not exist, the folder a process starts in, or a variable it inherits unchanged", () => {
    for (const title of ["reads what it declared, what the suite owns, the top, a path outside it and one that does not exist", "starts processes that name what it declared, the folder they start in, or a variable they inherit unchanged"]) {
      const ran = caseOf(together, "admitted.test.ts", title);
      expect(ran.status, `${title}: ${ran.failureMessages.join("\n")}`).toBe("passed");
    }
  });

  it("admits a declaration only in the test file whose run made it, whether the two files run in two processes or in one", () => {
    for (const [ran, under, processes] of [[apart, "one", 2], [shared, "shared", 1]] as const) {
      expect(caseOf(ran, "a-declares.test.ts", "declares and reads").status, under).toBe("passed");
      refused(caseOf(ran, "b-after.test.ts", "reads what the other file declared"), fromTop(join(root, under), "test/b-after.test.ts"), "reads", "apps/desktop/vitest.config.mts");
      // The second file ran after the first, in the first's process or in another.
      const [b, aRan] = readFileSync(join(root, under, "ran-b"), "utf8").split(" ");
      expect(aRan, under).toBe("true");
      expect(new Set([readFileSync(join(root, under, "ran-a"), "utf8"), b]).size, under).toBe(processes);
    }
  });
});
