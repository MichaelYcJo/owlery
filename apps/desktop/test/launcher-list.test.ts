// layer: process
// The launcher's list of test files (`scripts/test-in-electron.mjs`): a run
// whose words name no test file runs nothing and exits 1, unless its words
// hold `--all`, which the scripts that run whole layers pass (issue #932).
// Some cases start the launcher itself, with a stand-in for Electron in place
// of vitest that writes what it was given, and one starts it with Electron
// and vitest over a tree of the case's own.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { type AddressInfo, createServer, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

/** How a script of the app's `package.json` starts the launcher, before the launcher's words. */
const LAUNCHED = "node scripts/test-in-electron.mjs";

/** The line the launcher prints where its list of files is empty. */
const EMPTY = "The launcher was given no test file and no --all, so its list of files was empty and it ran nothing: name the test files to run, or add --all to run every file of the projects its words select.";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-launcher-list-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** This process's environment without a variable of Owlery's or of this run's vitest, as a plain shell's holds none. */
function plainEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_") && !name.startsWith("VITEST") && name !== "NODE_ENV" && name !== "TEST"));
}

/** A folder holding a stand-in for Electron where `require("electron")` looks under ELECTRON_OVERRIDE_DIST_PATH, which writes each word it was given on a line of `$OUT/given`. */
function electronStandIn(): string {
  const dist = folder();
  const pathFile = join(dirname(createRequire(import.meta.url).resolve("electron")), "path.txt");
  const electron = join(dist, existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "electron");
  mkdirSync(dirname(electron), { recursive: true });
  standIn(electron, `printf '%s\\n' "$@" > "$OUT/given"`);
  return dist;
}

/** Listens on a free port of the loopback address and counts the connections, so a launcher that asks for the machine's turn there is seen asking. */
async function turnPort(): Promise<{ port: number; connections: () => number }> {
  let connections = 0;
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    connections++;
    sockets.add(socket);
    socket.on("error", () => {});
  });
  await new Promise<void>((resolve) => server.listen({ port: 0, host: "127.0.0.1" }, resolve));
  cleanups.push(
    () =>
      new Promise<void>((resolve) => {
        for (const socket of sockets) socket.destroy();
        server.close(() => resolve());
      }),
  );
  return { port: (server.address() as AddressInfo).port, connections: () => connections };
}

/** Starts the launcher with `words` in `cwd` and the variables of `env`, and gives its exit code and the lines of its error output. */
async function launch(words: string[], env: NodeJS.ProcessEnv, cwd = APP_DIR): Promise<{ code: number; said: string[] }> {
  try {
    const { stderr } = await promisify(execFile)(process.execPath, [LAUNCHER, ...words], { cwd, env, encoding: "utf8", timeout: 60_000 });
    return { code: 0, said: stderr.split("\n").filter((line) => line !== "") };
  } catch (error) {
    const failed = error as { code?: number; stderr?: string };
    return { code: typeof failed.code === "number" ? failed.code : -1, said: (failed.stderr ?? "").split("\n").filter((line) => line !== "") };
  }
}

describe("the launcher's list of files", () => {
  it("runs nothing, takes no turn and exits 1 with one line that says its list was empty and names `--all`, where its words name no test file and hold no `--all` (A14)", async () => {
    const dist = electronStandIn();
    // An option whose value is the word after it names no file by that value, as a run narrowed to a case by its name types it.
    for (const words of [[], ["--project", "app"], ["--project=pty", "--shard=1/3", "--reporter=default"], ["-t", "a case"], ["--reporter", "verbose"], ["--project", "app", "-t", "a case"], ["--bail", "1"]]) {
      const out = folder();
      const turn = await turnPort();
      // No mark of a held turn, so a launcher that went on would ask for the machine's turn on the case's port.
      const ran = await launch(words, { ...plainEnvironment(), ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN_PORT: String(turn.port), OUT: out });
      expect([words, ran.code, ran.said, turn.connections(), existsSync(join(out, "given"))]).toEqual([words, 1, [EMPTY], 0, false]);
    }
  });

  it("gives vitest its words with `--all` taken out, where they hold `--all` or name a test file (A14)", async () => {
    const dist = electronStandIn();
    const rows: [string[], string[]][] = [
      [["test/layers.test.ts"], ["test/layers.test.ts"]],
      [["--all"], []],
      [["--project", "logic", "--all", "--shard=1/3"], ["--project", "logic", "--shard=1/3"]],
      [["--all", "test/layers.test.ts", "--reporter=default"], ["test/layers.test.ts", "--reporter=default"]],
      [["-t", "a case", "test/layers.test.ts"], ["-t", "a case", "test/layers.test.ts"]],
      // Words vitest's reader refuses are vitest's to say, so the launcher hands them on.
      [["--silent", "test/layers.test.ts"], ["--silent", "test/layers.test.ts"]],
    ];
    for (const [words, given] of rows) {
      const out = folder();
      // The mark of a held turn, so no launcher here asks for the machine's turn.
      const ran = await launch(words, { ...plainEnvironment(), ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN: "held", OUT: out });
      const vitest = readFileSync(join(out, "given"), "utf8").split("\n").slice(0, -1);
      expect([words, ran.code, vitest.slice(1)]).toEqual([words, 0, ["run", ...given]]);
      expect(vitest[0]).toBe(join(APP_DIR, "node_modules", "vitest", "vitest.mjs"));
    }
  });

  it("runs the file it is given, every file where it is given `--all`, and none where it is given neither, in Electron with vitest over a tree of the case's own (A14)", async () => {
    // A tree whose configuration takes its two test files, each of which writes a file when it runs.
    const tree = folder();
    const marks = folder();
    mkdirSync(join(tree, "node_modules"));
    symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(tree, "node_modules", "vitest"));
    writeFileSync(join(tree, "vitest.config.mjs"), 'export default { test: { include: ["*.test.mjs"] } };\n');
    for (const name of ["one", "two"]) writeFileSync(join(tree, `${name}.test.mjs`), `import { writeFileSync } from "node:fs";\nimport { it } from "vitest";\nit("runs", () => writeFileSync(\`${join(marks, name)}-\${process.env.RUN}\`, ""));\n`);
    // The case's own environment holds the mark of a held turn, which the run's launcher gave it, so these launchers take no turn.
    const env = (run: string): NodeJS.ProcessEnv => ({ ...plainEnvironment(), OWLERY_TEST_TURN: "held", RUN: run });
    const ran = { one: await launch(["one.test.mjs"], env("one"), tree), all: await launch(["--all"], env("all"), tree), none: await launch([], env("none"), tree) };
    expect([ran.one.code, ran.all.code, ran.none]).toEqual([0, 0, { code: 1, said: [EMPTY] }]);
    expect(["one-one", "two-one", "one-all", "two-all", "one-none", "two-none"].filter((mark) => existsSync(join(marks, mark)))).toEqual(["one-one", "one-all", "two-all"]);
    // Two runs took about 2 s each on the owner's Mac on 2026-12-06; the bound leaves the rest to a busy runner.
  }, 120_000);

  it("runs every file of its layers for the scripts `test`, `test:unit` and `test:app`, which pass `--all`, and runs for every other script of the app that starts it (A14)", async () => {
    const { scripts } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { scripts: Record<string, string> };
    const started = Object.entries(scripts).flatMap(([name, command]) => {
      const at = command.indexOf(LAUNCHED);
      return at === -1 ? [] : [{ name, words: command.slice(at + LAUNCHED.length).split(" ").filter((word) => word !== "") }];
    });
    const whole: Record<string, string[]> = { test: [], "test:unit": ["--project", "logic", "--project", "process", "--project", "pty"], "test:app": ["--project", "app"] };
    expect(started.map(({ name }) => name)).toEqual(expect.arrayContaining(Object.keys(whole)));
    const dist = electronStandIn();
    for (const { name, words } of started) {
      const out = folder();
      const ran = await launch(words, { ...plainEnvironment(), ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN: "held", OUT: out });
      const given = existsSync(join(out, "given")) ? readFileSync(join(out, "given"), "utf8").split("\n").slice(1, -1) : null;
      const expected = whole[name];
      if (expected === undefined) expect([name, ran.code, given], name).toEqual([name, 0, ["run", ...words.filter((word) => word !== "--all")]]);
      else expect([name, words.includes("--all"), ran.code, given], name).toEqual([name, true, 0, ["run", ...expected]]);
    }
  });
});
