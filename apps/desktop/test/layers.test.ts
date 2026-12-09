// layer: process
// The layer line each test file opens with, the guards that hold it, and how
// many files of each layer run at once. The configuration reads the line
// through `scripts/layers.mjs#filesByLayer`, and the guards' cases run the
// configuration's own projects, through `vitest.config.mts#projectsOf`, over a
// folder of fixture files in a vitest of their own, and read what each
// fixture case did from its JSON report.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { appFilesAtOnce, atOnceProblem, countsAtOnce, filesAtOnce, filesByLayer, LAYERS, layerOf } from "../scripts/layers.mjs";
import { projectsOf } from "../vitest.config.mjs";
import { ownPath } from "./own-repository";

const APP_DIR = join(__dirname, "..");
const VITEST = join(APP_DIR, "node_modules", "vitest", "vitest.mjs");
const STARTERS = ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"];

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder that stands for an app's folder, with the files given written under it. */
function appFolder(files: Record<string, string>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-layers-")));
  cleanups.push(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe("the layer line", () => {
  it("is read in one spelling, `// layer: ` and one of the five names, and in no other", () => {
    for (const layer of LAYERS) expect(layerOf(`// layer: ${layer}`)).toBe(layer);
    expect(LAYERS).toEqual(["logic", "process", "daemon", "pty", "app"]);
    for (const line of ["//layer: logic", "// layer:logic", "// layer: Logic", "// Layer: pty", "// layer: logic ", " // layer: logic", "// layer: unit", "// layer: logic\r", "/* layer: logic */", "// layer: app, pty", "// layer: Daemon", "// layer: daemons", ""]) expect(layerOf(line)).toBeNull();
  });

  it("puts each test file of the folder `test` in the layer its first line names, in its subfolders too, and reads no file that is no test file", () => {
    const root = appFolder({
      "test/a.test.ts": "// layer: logic\nimport {} from 'vitest';\n",
      "test/b.test.ts": "// layer: app\n",
      "test/c.test.ts": "// layer: process\n// layer: app\n",
      "test/inner/d.test.ts": "// layer: pty\n",
      "test/e.test.ts": "// layer: daemon\n",
      "test/helper.ts": "export {};\n",
      "test/fixtures/stand-in": "#!/bin/sh\n",
    });
    expect(filesByLayer(root)).toEqual({ logic: ["test/a.test.ts"], process: ["test/c.test.ts"], daemon: ["test/e.test.ts"], pty: ["test/inner/d.test.ts"], app: ["test/b.test.ts"] });
  });

  it("stops, naming each test file whose first line is no layer line and the five lines it reads", () => {
    const root = appFolder({
      "test/named.test.ts": "// layer: logic\n",
      "test/second.test.ts": "// What these cases hold.\n// layer: logic\n",
      "test/empty.test.ts": "",
      "test/inner/unit.test.ts": "// layer: unit\n",
    });
    let message = "";
    try {
      filesByLayer(root);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toBe(
      "These test files open with no layer line: test/empty.test.ts, test/inner/unit.test.ts, test/second.test.ts. A test file's first line names its layer, and is one of `// layer: logic`, `// layer: process`, `// layer: daemon`, `// layer: pty` and `// layer: app`. docs/testing.md *The layers* says what a case of each layer may do.",
    );
  });
});

describe("the count of files at once", () => {
  it("gives the projects `logic`, `process`, `daemon` and `pty` one count, two thirds of the cores rounded and never under 1, and the built-app files half the cores rounded and never under three, in a group after theirs, on a machine of any count of cores: 2 and 3 on the hosted runner's 3 cores, and 8 and 6 on the owner's 12 (R14, A6)", () => {
    const counts: [number, number, number][] = [
      [1, 1, 3],
      [2, 1, 3],
      [3, 2, 3],
      [4, 3, 3],
      [8, 5, 4],
      [9, 6, 5],
      [10, 7, 5],
      [12, 8, 6],
      [16, 11, 8],
    ];
    // An environment that names no counts, so a run that measures at counts of its own runs this case as any other run.
    const ofProjects = (cores?: number): Record<string, { maxWorkers: unknown; groupOrder: unknown }> => Object.fromEntries(projectsOf(APP_DIR, cores, {}).map(({ test }) => [test?.name, { maxWorkers: test?.maxWorkers, groupOrder: test?.sequence?.groupOrder }]));
    const given = (count: number, app: number): Record<string, { maxWorkers: unknown; groupOrder: unknown }> => ({ logic: { maxWorkers: count, groupOrder: undefined }, process: { maxWorkers: count, groupOrder: undefined }, daemon: { maxWorkers: count, groupOrder: undefined }, pty: { maxWorkers: count, groupOrder: undefined }, app: { maxWorkers: app, groupOrder: 1 } });
    expect(counts.map(([cores]) => [cores, ofProjects(cores)])).toEqual(counts.map(([cores, count, app]) => [cores, given(count, app)]));
    // The configuration a run loads takes the machine's own cores, and two loads of it take one count.
    const own = given(filesAtOnce(availableParallelism()), appFilesAtOnce(availableParallelism()));
    expect([ofProjects(), ofProjects()]).toEqual([own, own]);
    expect([countsAtOnce({}, 12), countsAtOnce({}, 3)]).toEqual([{ before: 8, app: 6 }, { before: 2, app: 3 }]);
  });

  it("takes the counts a run that measures names in `OWLERY_TEST_AT_ONCE`, two whole numbers from 1 to the machine's cores, and names the variable and its form for any other value (A5)", () => {
    const ofProjects = (env: NodeJS.ProcessEnv, cores = 12): Record<string, unknown> => Object.fromEntries(projectsOf(APP_DIR, cores, env).map(({ test }) => [test?.name, test?.maxWorkers]));
    expect(ofProjects({ OWLERY_TEST_AT_ONCE: "5,2" })).toEqual({ logic: 5, process: 5, daemon: 5, pty: 5, app: 2 });
    expect(ofProjects({ OWLERY_TEST_AT_ONCE: "12,1" })).toEqual({ logic: 12, process: 12, daemon: 12, pty: 12, app: 1 });
    expect(ofProjects({ OWLERY_TEST_AT_ONCE: "1,1" }, 1)).toEqual({ logic: 1, process: 1, daemon: 1, pty: 1, app: 1 });
    expect([countsAtOnce({ OWLERY_TEST_AT_ONCE: "6,4" }, 12), atOnceProblem({}, 12), atOnceProblem({ OWLERY_TEST_AT_ONCE: "12,12" }, 12)]).toEqual([{ before: 6, app: 4 }, null, null]);
    for (const value of ["", "5", "5,", ",2", "0,2", "5,0", "13,2", "5,13", "5;2", "5,2,1", " 5,2", "5, 2", "a,b", "2.5,2", "-1,2"]) {
      const problem = `OWLERY_TEST_AT_ONCE holds ${JSON.stringify(value)}, and a run takes it only as <n>,<m>: two whole numbers from 1 to the machine's 12 cores, the files at once of the layers before the built app and the built-app files at once (scripts/layers.mjs).`;
      expect(atOnceProblem({ OWLERY_TEST_AT_ONCE: value }, 12), value).toBe(problem);
      expect(() => projectsOf(APP_DIR, 12, { OWLERY_TEST_AT_ONCE: value }), value).toThrow(problem);
    }
  });
});

/** What one case of a fixture file did, as the fixture run's JSON report gives it. */
type Ran = { status: string; failureMessages: string[] };

describe("the guards of the layers", () => {
  /** Each fixture case by its title. */
  const ran = new Map<string, Ran>();
  /** What the fixture run printed, for a case whose fixture did not run. */
  let printed = "";

  beforeAll(() => {
    const builtApp = JSON.stringify(join(APP_DIR, "test", "built-app"));
    const daemonRun = JSON.stringify(join(APP_DIR, "test", "daemon-run"));
    const repositories = JSON.stringify(join(APP_DIR, "test", "repositories"));
    const root = appFolder({
      // A package of the fixture's own, which vitest leaves to Node to load, as it does each package of `node_modules`.
      "node_modules/starts-a-process/package.json": JSON.stringify({ name: "starts-a-process", type: "module", exports: "./index.js" }),
      "node_modules/starts-a-process/index.js": 'import { execFileSync } from "node:child_process";\nexport const run = () => execFileSync("/usr/bin/true");\n',
      "test/logic.test.ts": [
        "// layer: logic",
        'import * as imported from "node:child_process";',
        'import { createRequire } from "node:module";',
        'import { spawn as spawnPty } from "node-pty";',
        'import { run } from "starts-a-process";',
        'import { beforeAll, describe, it } from "vitest";',
        `import { buildApp } from ${builtApp};`,
        'const required = createRequire(import.meta.url)("node:child_process");',
        `for (const name of ${JSON.stringify(STARTERS)}) {`,
        '  it(`imported ${name}`, () => { imported[name]("/usr/bin/true", [], () => {}); });',
        '  it(`required ${name}`, () => { required[name]("/usr/bin/true", [], () => {}); });',
        "}",
        'it("a package Node loads", () => { run(); });',
        // Twice, as a case whose code tries a command more than once does.
        'it("logic: a process whose throw its code catches", () => { for (const _ of [1, 2]) { try { imported.execFileSync("/usr/bin/true"); } catch {} } });',
        'it("logic: a pty", () => { spawnPty("/bin/echo", [], {}); });',
        'it("logic: a pty whose throw its code catches", () => { try { spawnPty("/bin/echo", [], {}); } catch {} });',
        'it("logic: the built app", () => { buildApp(); });',
        // A group whose setup starts a process, which the guard refuses before any case of the group runs, then a case of another group.
        'describe("logic: a group whose setup starts a process", () => { beforeAll(() => { imported.execFileSync("/usr/bin/true"); }); it("logic: a case of that group", () => {}); });',
        'it("logic: a case after a group whose setup was refused", () => {});',
        "",
      ].join("\n"),
      "test/process.test.ts": [
        "// layer: process",
        'import { execFileSync } from "node:child_process";',
        'import { spawn as spawnPty } from "node-pty";',
        'import { expect, it } from "vitest";',
        `import { buildApp } from ${builtApp};`,
        'it("process: git", () => { expect(execFileSync("git", ["--version"], { encoding: "utf8" })).toMatch(/^git version /); });',
        'it("process: a pty", () => { spawnPty("/bin/echo", [], {}); });',
        'it("process: a pty whose throw its code catches", () => { try { spawnPty("/bin/echo", [], {}); } catch {} });',
        'it("process: the built app", () => { buildApp(); });',
        "",
      ].join("\n"),
      "test/daemon.test.ts": [
        "// layer: daemon",
        'import { writeFileSync } from "node:fs";',
        'import { join } from "node:path";',
        'import { spawn as spawnPty } from "node-pty";',
        'import { it } from "vitest";',
        `import { buildApp } from ${builtApp};`,
        `import { cleanups, client, daemon } from ${daemonRun};`,
        `import { temporaryRepository } from ${repositories};`,
        'it("daemon: a daemon and its client", async () => { const { url } = await daemon(); const c = await client(url); await c.message("ready"); });',
        'it("daemon: a pty", () => { spawnPty("/bin/echo", [], {}); });',
        'it("daemon: a pty whose throw its code catches", () => { try { spawnPty("/bin/echo", [], {}); } catch {} });',
        // The daemon catches the throw of the setup pane's start, and records a failed setup, and the throw of the session pane's, which it answers with an `error`; the case reads either answer and asserts nothing else.
        "it(\"daemon: a creation whose setup runs a command\", async () => {",
        "  const made = temporaryRepository();",
        "  cleanups.push(made.remove);",
        '  writeFileSync(join(made.repo, ".worktreesetup"), "true");',
        "  const { url } = await daemon({ worktreesRoot: made.root });",
        "  const c = await client(url);",
        '  await c.message("ready");',
        '  c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Set up", kind: "shell", cols: 80, rows: 24, setupCommand: "true" });',
        '  await c.until(() => c.messages.find((m) => (m.type === "workItemCreated" || m.type === "error") && m.requestId === 1));',
        "});",
        'it("daemon: the built app", () => { buildApp(); });',
        "",
      ].join("\n"),
      "test/pty.test.ts": [
        "// layer: pty",
        'import { it } from "vitest";',
        `import { BuiltApp, buildApp } from ${builtApp};`,
        'it("pty: the built app", () => { buildApp(); });',
        // A start the guard does not stop fails at once on the folder it is to write, so no app starts.
        'it("pty: a start of the built app", async () => { await BuiltApp.start({}, { writeRun: () => { throw new Error("the start went on"); } }); });',
        "",
      ].join("\n"),
    });
    // The configuration names the folder it reads, whose name is known once it stands.
    writeFileSync(join(root, "vitest.config.mts"), `import { defineConfig } from "vitest/config";\nimport { projectsOf } from ${JSON.stringify(ownPath("apps/desktop/vitest.config.mts", __filename))};\nexport default defineConfig({ test: { projects: projectsOf(${JSON.stringify(root)}) } });\n`);
    // The packages the configuration and the fixture files import are the app's.
    for (const name of ["vitest", "node-pty"]) symlinkSync(join(APP_DIR, "node_modules", name), join(root, "node_modules", name));
    // The fixture run is a vitest of its own, so it is given none of the variables this run's vitest set for its worker.
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && name !== "OWLERY_TEST_LAYER" && name !== "NODE_ENV" && name !== "TEST"));
    const report = join(root, "report.json");
    const run = spawnSync(process.execPath, [VITEST, "run", "--reporter=json", `--outputFile=${report}`], { cwd: root, env: { ...env, ELECTRON_RUN_AS_NODE: "1" }, encoding: "utf8", timeout: 60_000 });
    printed = `${run.stdout}\n${run.stderr}`;
    const results = (JSON.parse(readFileSync(report, "utf8")) as { testResults: { assertionResults: ({ title: string } & Ran)[] }[] }).testResults;
    for (const { assertionResults } of results) for (const { title, status, failureMessages } of assertionResults) ran.set(title, { status, failureMessages });
  }, 60_000);

  /** The case of that title, which has to have failed, and the first line of its failure. */
  function failure(title: string): string {
    const one = ran.get(title);
    expect(one, `the fixture run printed:\n${printed}`).toBeDefined();
    expect(one?.status, title).toBe("failed");
    return one?.failureMessages[0]?.split("\n")[0] ?? "";
  }

  it("makes each starter of `node:child_process` throw in a case of a `logic` file, imported, required or reached through a package Node loads, with the sentence that names `process`", () => {
    for (const name of STARTERS) {
      for (const how of ["imported", "required"]) expect(failure(`${how} ${name}`)).toBe(`Error: A case of a \`logic\` file started a process with ${name}. A file whose cases start git or another process opens with \`// layer: process\`.`);
    }
    expect(failure("a package Node loads")).toBe("Error: A case of a `logic` file started a process with execFileSync. A file whose cases start git or another process opens with `// layer: process`.");
  });

  it("fails a case of a `logic` file whose start of a process threw where the case's code caught the throw, naming the sentence once, adds no second failure to a case whose throw was not caught, and fails no case for a start refused outside it (A1)", () => {
    const sentence = "A case of a `logic` file started a process with execFileSync. A file whose cases start git or another process opens with `// layer: process`.";
    const caught = "logic: a process whose throw its code catches";
    expect(failure(caught)).toBe(`Error: ${sentence}`);
    // The case's code caught two throws of one sentence.
    expect(ran.get(caught)?.failureMessages[0]?.split(sentence).length, caught).toBe(2);
    for (const name of STARTERS) {
      for (const how of ["imported", "required"]) expect(ran.get(`${how} ${name}`)?.failureMessages.length, `${how} ${name}`).toBe(1);
    }
    expect(ran.get("a package Node loads")?.failureMessages.length).toBe(1);
    // A start refused in a group's setup, outside every case, fails no case of another group.
    expect(ran.get("logic: a case after a group whose setup was refused")?.status, printed).toBe("passed");
  });

  it("lets a case of a `process` file start git and a case of a `daemon` file start a daemon and connect to it, and makes node-pty's `spawn` throw in a case of a `logic`, a `process` or a `daemon` file with the sentence that names `pty`", () => {
    expect(ran.get("process: git")?.status, printed).toBe("passed");
    expect(ran.get("daemon: a daemon and its client")?.status, printed).toBe("passed");
    for (const layer of ["logic", "process", "daemon"]) expect(failure(`${layer}: a pty`)).toBe(`Error: A case of a \`${layer}\` file started a pty. A file whose cases start a pane or a pty opens with \`// layer: pty\`.`);
    // A throw the case did not catch fails it once, and the guard's end of the case adds no second failure of the same sentence.
    for (const layer of ["logic", "process", "daemon"]) expect(ran.get(`${layer}: a pty`)?.failureMessages.length, layer).toBe(1);
  });

  it("fails a case of a `logic`, a `process` or a `daemon` file whose pty's start threw where the case's code or the daemon caught the throw, as the daemon catches the setup pane's start of a creation, naming the sentence once (A2)", () => {
    const sentence = (layer: string): string => `A case of a \`${layer}\` file started a pty. A file whose cases start a pane or a pty opens with \`// layer: pty\`.`;
    for (const layer of ["logic", "process", "daemon"]) expect(failure(`${layer}: a pty whose throw its code catches`), layer).toBe(`Error: ${sentence(layer)}`);
    // The creation's setup pane and its session pane each threw, and the daemon caught both.
    const creation = "daemon: a creation whose setup runs a command";
    expect(failure(creation)).toBe(`Error: ${sentence("daemon")}`);
    expect(ran.get(creation)?.failureMessages[0]?.split(sentence("daemon")).length, creation).toBe(2);
  });

  it("makes `buildApp` and `BuiltApp.start` throw in a case of any layer but `app`, with the sentence that names `app`", () => {
    for (const layer of ["logic", "process", "daemon", "pty"]) expect(failure(`${layer}: the built app`)).toBe(`Error: A case of a \`${layer}\` file started the built app with buildApp. A file whose cases start the built app opens with \`// layer: app\`.`);
    expect(failure("pty: a start of the built app")).toBe("Error: A case of a `pty` file started the built app with BuiltApp.start. A file whose cases start the built app opens with `// layer: app`.");
  });
});
