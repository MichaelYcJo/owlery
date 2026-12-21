// layer: process
// The folder of a launcher's run, read from runs of the launcher itself
// (`scripts/test-in-electron.mjs`), each with Electron and vitest over a tree
// of the case's own whose one test file leaves a child running past the run,
// as a case of a suite cut short leaves one: where the run's temporary folder
// stands, what the child's arguments name as the machine's `ps` prints them,
// and that the folder is gone once the launcher has exited. The calls of the
// folder's module stand in `suite-folder.test.ts`, and the ends of a run that
// remove the folder in `suite-environment.test.ts`.
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, type AddressInfo, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { ownPath } from "./own-repository";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

/** The temporary folder of a launcher run handed the person's shared one: the folder `tmp` of a run's folder under `/tmp`, by its real path, named `owlery-suite-` and the six characters the system picks (H1). */
const RUN_TMP = new RegExp(`^${realpathSync("/tmp")}/owlery-suite-[A-Za-z0-9]{6}/tmp$`, "u");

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
  const tree = folder();
  mkdirSync(join(tree, "node_modules"));
  symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(tree, "node_modules", "vitest"));
  writeFileSync(join(tree, "vitest.config.mjs"), 'export default { test: { include: ["*.test.mjs"] } };\n');
  const seen = `Object.fromEntries(readdirSync(tmpdir()).filter((name) => name.startsWith("owlery-suite-")).map((name) => [name, readdirSync(join(tmpdir(), name))]))`;
  writeFileSync(
    join(tree, "leaves.test.mjs"),
    [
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
      "",
    ].join("\n"),
  );
  cleanups.push(() => {
    if (existsSync(join(out, "left.json"))) endChild(leftIn(out).child);
  });
  return tree;
}

/** The temporary folder the case of the tree written for `out` was given. */
function tmpOf(out: string): string {
  return JSON.parse(readFileSync(join(out, "tmp.json"), "utf8")) as string;
}

/** Starts the launcher on the tree's one file with `TMPDIR` set to `tmp`, and the mark of a held turn, so it takes no turn, and gives its exit code. */
async function launch(tree: string, tmp: string): Promise<number> {
  try {
    await promisify(execFile)(process.execPath, [LAUNCHER, "leaves.test.mjs"], { cwd: tree, env: { ...plainEnvironment(), OWLERY_TEST_TURN: "held", TMPDIR: tmp }, encoding: "utf8", timeout: 60_000 });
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
    // The socket path of `hooks.test.ts`, `<tmp>/owlery-hooks-XXXXXX/hooks.sock`, is 67 bytes under it, within the 103 macOS's `nc` reaches.
    expect(Buffer.byteLength(join(left.tmp, "owlery-hooks-XXXXXX", "hooks.sock"))).toBe(67);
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
    expect(Object.keys(seen)).toEqual([expect.stringMatching(/^owlery-suite-[A-Za-z0-9]{6}$/u)]);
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
    const ran = await promisify(execFile)(process.execPath, [LAUNCHER, "leaves.test.mjs"], { cwd: leavingTree(out), env, encoding: "utf8", timeout: 60_000 }).then(
      ({ stderr }) => ({ code: 0, stderr }),
      (error: { code?: number; stderr?: string }) => ({ code: error.code, stderr: error.stderr ?? "" }),
    );
    expect([ran.code, ran.stderr, connections, existsSync(join(out, "tmp.json"))]).toEqual([1, `The launcher ran nothing and took no slot of the machine, since the run's folder was not made in ${file}: ENOTDIR: not a directory, mkdtemp '${file}/owlery-suite-XXXXXX'.\n`, 0, false]);
  }, 120_000);
});
