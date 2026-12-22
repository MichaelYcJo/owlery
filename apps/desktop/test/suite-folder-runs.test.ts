// layer: process
// The folder of a launcher's run, read from runs of the launcher itself
// (`scripts/test-in-electron.mjs`), each with Electron and vitest over a tree
// of the case's own whose one test file leaves a child running past the run,
// as a case of a suite cut short leaves one: where the run's temporary folder
// stands, what the child's arguments name as the machine's `ps` prints them,
// and that the folder is gone once the launcher has exited. The calls of the
// folder's module stand in `suite-folder.test.ts`, and the ends of a run that
// remove the folder in `suite-environment.test.ts`. A launcher killed and the
// launcher after it, which removes its folder, are read here too; which
// folders that removal takes stands in `suite-folders-left.test.ts`. The
// removal reads the machine's `/tmp`, where another launcher may take a
// folder first, so no case asserts which launcher took one, nor anything of a
// folder it did not make.
import { execFile, execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, type AddressInfo, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { electronAt } from "./electron-stand-in";
import { commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { ownPath } from "./own-repository";
import { until } from "./waits";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

/** The temporary folder of a launcher run handed the person's shared one: the folder `tmp` of a run's folder under `/tmp`, by its real path, named `owlery-suite-`, the id of the launcher's process, a hyphen and the six characters the system picks (H1). */
const RUN_TMP = new RegExp(`^${realpathSync("/tmp")}/owlery-suite-[1-9][0-9]*-[A-Za-z0-9]{6}/tmp$`, "u");

/** The person's shared temporary folder, as a terminal of theirs names it in `TMPDIR`: on macOS the folder `getconf DARWIN_USER_TEMP_DIR` prints, and `/tmp` elsewhere. */
const SHARED = process.platform === "darwin" ? execFileSync("getconf", ["DARWIN_USER_TEMP_DIR"], { encoding: "utf8" }).trim() : "/tmp";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-folder-runs-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** This process's environment without a variable of Owlery's or of this run's vitest, as a plain shell's holds none. */
function plainEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_") && !name.startsWith("VITEST") && name !== "NODE_ENV" && name !== "TEST"));
}

/** The real paths of the person's shared temporary folder, in which a case of a tree leaves nothing. */
const SHARED_REAL = [realpathSync(SHARED), realpathSync("/tmp")];

/** A tree of the case's own that vitest runs in, whose configuration takes its one test file, `name`, of the lines `lines`. It gives the tree. */
function treeOf(name: string, lines: string[]): string {
  const tree = folder();
  mkdirSync(join(tree, "node_modules"));
  symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(tree, "node_modules", "vitest"));
  writeFileSync(join(tree, "vitest.config.mjs"), 'export default { test: { include: ["*.test.mjs"] } };\n');
  writeFileSync(join(tree, name), [...lines, ""].join("\n"));
  return tree;
}

/**
 * A tree whose one case writes its temporary folder into `<out>/tmp.json`
 * and then `<out>/started`, waits until `<out>/go` stands or `out` is gone,
 * and then writes a file into its temporary folder and `<out>/ended`. It
 * gives the tree, whose test file is `waits.test.mjs`.
 */
function waitingTree(out: string): string {
  const at = (name: string): string => JSON.stringify(join(out, name));
  return treeOf("waits.test.mjs", [
    'import { existsSync, writeFileSync } from "node:fs";',
    'import { tmpdir } from "node:os";',
    'import { join } from "node:path";',
    'import { it } from "vitest";',
    'it("waits", async () => {',
    `  writeFileSync(${at("tmp.json")}, JSON.stringify(tmpdir()));`,
    `  writeFileSync(${at("started")}, "");`,
    `  while (existsSync(${JSON.stringify(out)}) && !existsSync(${at("go")})) await new Promise((resolve) => setTimeout(resolve, 20));`,
    '  writeFileSync(join(tmpdir(), "late"), "");',
    `  if (existsSync(${JSON.stringify(out)})) writeFileSync(${at("ended")}, "");`,
    "}, 600_000);",
  ]);
}

/**
 * A tree whose configuration takes its one test file, whose case writes the
 * folders under its temporary folder whose names begin `owlery-suite-`, each
 * with what it holds, into `<out>/seen.json`, and runs `leavingCommand(out)`,
 * so a child it leaves runs while `out` stands. Where its temporary folder is
 * the person's shared one, as under a launcher that hands it on, the case
 * writes only `<out>/tmp.json` and leaves nothing there. The child is ended
 * at the case's end. It gives the tree.
 */
function leavingTree(out: string): string {
  const seen = `Object.fromEntries(readdirSync(tmpdir()).filter((name) => name.startsWith("owlery-suite-")).map((name) => [name, readdirSync(join(tmpdir(), name))]))`;
  const tree = treeOf("leaves.test.mjs", [
    'import { execSync } from "node:child_process";',
    'import { readdirSync, realpathSync, writeFileSync } from "node:fs";',
    'import { tmpdir } from "node:os";',
    'import { join } from "node:path";',
    'import { it } from "vitest";',
    `it("leaves a child", () => {`,
    `  writeFileSync(${JSON.stringify(join(out, "tmp.json"))}, JSON.stringify(tmpdir()));`,
    `  if (${JSON.stringify(SHARED_REAL)}.includes(realpathSync(tmpdir()))) return;`,
    `  writeFileSync(${JSON.stringify(join(out, "seen.json"))}, JSON.stringify(${seen}));`,
    `  execSync(${JSON.stringify(leavingCommand(out))});`,
    "});",
  ]);
  cleanups.push(() => {
    if (existsSync(join(out, "left.json"))) endChild(leftIn(out).child);
  });
  return tree;
}

/** The temporary folder the case of the tree written for `out` was given. */
function tmpOf(out: string): string {
  return JSON.parse(readFileSync(join(out, "tmp.json"), "utf8")) as string;
}

/** The environment a launcher of a case is given: `TMPDIR` set to `tmp`, and the mark of a held turn, so it takes no turn. */
function handing(tmp: string): NodeJS.ProcessEnv {
  return { ...plainEnvironment(), OWLERY_TEST_TURN: "held", TMPDIR: tmp };
}

/** Starts the launcher on the tree's one file, `file`, with the environment `handing(tmp)`, and gives its exit code. */
async function launch(tree: string, tmp: string, file = "leaves.test.mjs"): Promise<number> {
  try {
    await promisify(execFile)(process.execPath, [LAUNCHER, file], { cwd: tree, env: handing(tmp), encoding: "utf8", timeout: 60_000 });
    return 0;
  } catch (error) {
    const failed = error as { code?: number };
    return typeof failed.code === "number" ? failed.code : -1;
  }
}

describe("the folder of a launcher's run", () => {
  it("is, where the launcher was handed the person's shared folder, a folder of its own under `/tmp` whose `tmp` its cases make their files in, named in the arguments of a child a case left, and gone once the launcher has exited (H1, S1, S7)", async () => {
    const out = folder();
    expect(await launch(leavingTree(out), SHARED)).toBe(0);
    expect(tmpOf(out)).toMatch(RUN_TMP);
    const left = leftIn(out);
    expect(left.tmp).toBe(tmpOf(out));
    // The socket path of `hooks.test.ts`, `<tmp>/owlery-hooks-XXXXXX/hooks.sock`, stays within the 103 bytes macOS's `nc` reaches.
    expect(Buffer.byteLength(join(left.tmp, "owlery-hooks-XXXXXX", "hooks.sock"))).toBeLessThanOrEqual(103);
    expect(commandLine(left.child)).toContain(`${dirname(left.tmp)}/`);
    expect(existsSync(dirname(left.tmp))).toBe(false);
  }, 120_000);

  it("is, where the launcher was handed another folder, a folder of its own inside it holding no `tmp`, while the cases keep the folder handed, which a child a case left names, and gone once the launcher has exited (H1, S2)", async () => {
    const out = folder();
    const handed = folder();
    expect(await launch(leavingTree(out), handed)).toBe(0);
    const left = leftIn(out);
    expect(left.tmp).toBe(handed);
    const seen = JSON.parse(readFileSync(join(out, "seen.json"), "utf8")) as Record<string, string[]>;
    expect(Object.keys(seen)).toEqual([expect.stringMatching(/^owlery-suite-[1-9][0-9]*-[A-Za-z0-9]{6}$/u)]);
    expect(Object.values(seen)[0]).not.toContain("tmp");
    expect(commandLine(left.child)).toContain(`${handed}/left.sh`);
    expect(readdirSync(handed).filter((name) => name.startsWith("owlery-suite-"))).toEqual([]);
  }, 120_000);

  it("is a folder of each run's own where two runs handed the shared folder run at once, so neither hands its cases a folder of the other (S4)", async () => {
    const outs = [folder(), folder()];
    const trees = outs.map((out) => leavingTree(out));
    expect(await Promise.all(trees.map((tree) => launch(tree, SHARED)))).toEqual([0, 0]);
    const tmps = outs.map((out) => tmpOf(out));
    expect(tmps).toEqual([expect.stringMatching(RUN_TMP), expect.stringMatching(RUN_TMP)]);
    expect(dirname(tmps[0] ?? "")).not.toBe(dirname(tmps[1] ?? ""));
  }, 120_000);
});

/**
 * Starts the launcher with the environment `handing(tmp)` and a stand-in for
 * vitest that writes `<out>/ended` and exits with 3, and gives the launcher's
 * exit code and id. A module loaded into the launcher first writes into
 * `<out>/read` each folder it lists off the event loop, which its removal of
 * the folders earlier launchers left does, and into `<out>/said` what the file
 * `command` of its run's folder holds as it starts vitest. It holds each
 * removal off the event loop until `<out>/ended` stands, so a launcher that
 * waited for one before it starts vitest starts none and is ended at the time
 * limit. Where `lists` is false it lists none of those folders and answers
 * that each is empty, so a launcher that should begin no removal and does
 * takes nothing. `more` adds to the environment.
 */
async function launchHeld(out: string, tmp: string, { lists, more = {} }: { lists: boolean; more?: NodeJS.ProcessEnv }): Promise<{ code: number | undefined; pid: number | undefined }> {
  const at = (name: string): string => JSON.stringify(join(out, name));
  const hold = join(out, "hold.cjs");
  writeFileSync(
    hold,
    [
      'const fs = require("node:fs");',
      'const promises = require("node:fs/promises");',
      'const children = require("node:child_process");',
      'const { dirname, join } = require("node:path");',
      "const { readdir, rm } = promises;",
      "const { spawn } = children;",
      "promises.readdir = (folder, ...rest) => {",
      `  fs.appendFileSync(${at("read")}, folder + "\\n");`,
      lists ? "  return readdir(folder, ...rest);" : "  return Promise.resolve([]);",
      "};",
      "promises.rm = async (...given) => {",
      `  while (fs.existsSync(${JSON.stringify(out)}) && !fs.existsSync(${at("ended")})) await new Promise((resolve) => setTimeout(resolve, 20));`,
      "  return rm(...given);",
      "};",
      "children.spawn = (command, args, options) => {",
      `  fs.copyFileSync(join(dirname(options.env.OWLERY_TEST_APP), "command"), ${at("said")});`,
      "  return spawn(command, args, options);",
      "};",
      'require("node:module").syncBuiltinESMExports();',
      "",
    ].join("\n"),
  );
  const dist = electronAt(folder(), ': > "$OUT/ended"\nexit 3');
  const launched = promisify(execFile)(process.execPath, ["--require", hold, LAUNCHER, "none"], { env: { ...handing(tmp), ...more, ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OUT: out }, encoding: "utf8", timeout: 60_000 });
  const code = await launched.then(
    () => 0,
    (error: { code?: number }) => error.code,
  );
  return { code, pid: launched.child.pid };
}

/** Whether no process holds the id. */
function gone(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
}

describe("the folder a killed launcher left under `/tmp`", () => {
  it("stands through a later launcher's run while the killed one's vitest runs, which goes on with its files, and is gone once a launcher after that vitest's end has exited (S1, S4 of #1759)", async () => {
    const out = folder();
    const killed = spawn(process.execPath, [LAUNCHER, "waits.test.mjs"], { cwd: waitingTree(out), env: handing(SHARED), stdio: "ignore" });
    cleanups.push(() => void killed.kill("SIGKILL"));
    const ended = new Promise<NodeJS.Signals | null>((resolve) => killed.on("exit", (_code, signal) => resolve(signal)));
    await until(() => (existsSync(join(out, "started")) ? true : undefined), "the case of the launcher that is killed");
    const run = dirname(tmpOf(out));
    cleanups.push(() => rmSync(run, { recursive: true, force: true }));
    // Read as an id before any signal: an empty file would read as 0, and a signal to 0 reaches the case's whole process group.
    const says = readFileSync(join(run, "command"), "utf8");
    expect(says).toMatch(/^[1-9][0-9]*\n$/u);
    const vitest = Number(says);
    let runs = true;
    cleanups.push(() => {
      if (runs) endChild(vitest);
    });
    expect([basename(run).startsWith(`owlery-suite-${String(killed.pid)}-`), commandLine(vitest).includes("waits.test.mjs")]).toEqual([true, true]);
    killed.kill("SIGKILL");
    expect(await ended).toBe("SIGKILL");
    // The later launchers' one case waits for nothing.
    const later = folder();
    writeFileSync(join(later, "go"), "");
    const tree = waitingTree(later);
    expect(await launch(tree, SHARED, "waits.test.mjs")).toBe(0);
    expect([gone(vitest), existsSync(join(run, "tmp"))]).toEqual([false, true]);
    writeFileSync(join(out, "go"), "");
    await until(() => (gone(vitest) ? true : undefined), "the end of the killed launcher's vitest");
    runs = false;
    expect(existsSync(join(out, "ended"))).toBe(true);
    expect(await launch(tree, SHARED, "waits.test.mjs")).toBe(0);
    expect(existsSync(run)).toBe(false);
  }, 120_000);

  it("is removed beside a later launcher's run: the launcher empties its own file `command` before it starts vitest, starts vitest while the removal is held, waits for the removal at vitest's end, and exits with vitest's code (S11, H2 of #1759)", async () => {
    const out = folder();
    // A folder an ended launcher left, which the case makes. Where another launcher of the machine takes it first, this one has nothing to remove and the case holds as well.
    const made = mkdtempSync(join("/tmp", `owlery-suite-${String(spawnSync("/bin/sh", ["-c", "exit 0"]).pid)}-`));
    writeFileSync(join(made, "command"), "none\n");
    const standing = (): string[] => readdirSync("/tmp").filter((name) => name.endsWith(basename(made).slice("owlery-suite-".length)));
    cleanups.push(() => {
      for (const name of standing()) rmSync(join("/tmp", name), { recursive: true, force: true });
    });
    const { code, pid } = await launchHeld(out, SHARED, { lists: true });
    expect([code, existsSync(join(out, "ended")), readFileSync(join(out, "said"), "utf8"), readFileSync(join(out, "read"), "utf8")]).toEqual([3, true, "", "/tmp\n"]);
    expect([existsSync(made), standing().filter((name) => name.startsWith(`owlery-suite-${String(pid)}-`))]).toEqual([false, []]);
  }, 120_000);

  it("is not looked for by a launcher handed another folder, which reads neither `/tmp` nor that folder for one (Scope item 3 of #1759)", async () => {
    const out = folder();
    const { code } = await launchHeld(out, folder(), { lists: false });
    expect([code, existsSync(join(out, "ended")), existsSync(join(out, "read"))]).toEqual([3, true, false]);
  }, 120_000);

  it("is not looked for by a launcher handed the shared folder whose run measures, `OWLERY_TEST_ALONE=1`, and is by one whose run does not", async () => {
    const read = async (more: NodeJS.ProcessEnv): Promise<unknown[]> => {
      const out = folder();
      const { code } = await launchHeld(out, SHARED, { lists: false, more });
      return [code, existsSync(join(out, "ended")), existsSync(join(out, "read"))];
    };
    expect(await read({ OWLERY_TEST_ALONE: "1" })).toEqual([3, true, false]);
    expect(await read({})).toEqual([3, true, true]);
  }, 120_000);
});

describe("a launcher whose run's folder cannot be made", () => {
  it("writes one sentence that says so and why, exits 1, takes no turn of the machine and starts no vitest (S5)", async () => {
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
    const out = folder();
    const file = join(folder(), "a-file");
    writeFileSync(file, "");
    // No mark of a held turn, so a launcher that went on would ask for the machine's turn on the case's port.
    const env = { ...plainEnvironment(), OWLERY_TEST_TURN_PORT: String((server.address() as AddressInfo).port), TMPDIR: file };
    const launched = promisify(execFile)(process.execPath, [LAUNCHER, "leaves.test.mjs"], { cwd: leavingTree(out), env, encoding: "utf8", timeout: 60_000 });
    const ran = await launched.then(
      ({ stderr }) => ({ code: 0, stderr }),
      (error: { code?: number; stderr?: string }) => ({ code: error.code, stderr: error.stderr ?? "" }),
    );
    expect([ran.code, ran.stderr, connections, existsSync(join(out, "tmp.json"))]).toEqual([1, `The launcher ran nothing and took no slot of the machine, since the run's folder was not made in ${file}: ENOTDIR: not a directory, mkdtemp '${file}/owlery-suite-${String(launched.child.pid)}-XXXXXX'.\n`, 0, false]);
  }, 120_000);
});
