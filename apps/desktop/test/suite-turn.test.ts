// layer: process
// The machine's turn a run of the launcher `scripts/test-in-electron.mjs`
// takes before it starts vitest, where its words can select a `pty` or
// built-app file (`scripts/suite-turn.mjs`). The sort and the turn's own
// arms are calls in the case's process. Each case that starts the launcher
// starts it in a process of its own, with a port of the case's own, an
// environment that holds no variable of Owlery's but the ones the case
// names, and a stand-in for Electron in place of vitest, which marks its
// start and waits for the case.
import { type ChildProcess, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { type AddressInfo, createConnection, createServer, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { TURN_PORT, heavyRun, takeTurn, turnPort } from "../scripts/suite-turn.mjs";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-turn-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** Gives `find`'s answer once it gives one, and throws after 30 s, which leaves room for a busy runner. */
async function until<T>(find: () => T | undefined): Promise<T> {
  const end = Date.now() + 30_000;
  for (;;) {
    const found = find();
    if (found !== undefined) return found;
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/** A port of the loopback address nothing listened on a moment ago, for the case's own turn. */
async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen({ port: 0, host: "127.0.0.1" }, resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

/** Listens on `port` of the loopback address, hands each connection to `answer`, and counts the connections; `close` lets the port go. */
async function occupy(port: number, answer: (socket: Socket) => void = () => {}): Promise<{ connections: () => number; close: () => Promise<void> }> {
  let connections = 0;
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    connections++;
    sockets.add(socket);
    socket.on("error", () => {});
    answer(socket);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen({ port, host: "127.0.0.1" }, resolve);
  });
  let closed: Promise<void> | undefined;
  const close = (): Promise<void> => {
    closed ??= new Promise<void>((resolve) => {
      for (const socket of sockets) socket.destroy();
      server.close(() => resolve());
    });
    return closed;
  };
  cleanups.push(close);
  return { connections: () => connections, close };
}

/** The first line whoever listens on `port` writes to a connection, read as JSON. */
function lineOn(port: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ port, host: "127.0.0.1" });
    let text = "";
    socket.setEncoding("utf8");
    socket.on("error", reject);
    socket.on("data", (chunk: string) => {
      text += chunk;
      if (!text.includes("\n")) return;
      socket.destroy();
      resolve(JSON.parse(text.slice(0, text.indexOf("\n"))));
    });
  });
}

/**
 * A folder in which a stand-in for Electron stands where `require("electron")`
 * looks under ELECTRON_OVERRIDE_DIST_PATH: the package's path.txt where that
 * stands, and `electron` where it does not. The stand-in is one run of
 * vitest named by `$MARK`. It writes in `$OUT` its process id, the mark of
 * a held turn it was given, a file `<mark>.after` where `$AFTER` names a file
 * that stands at its start, and then `<mark>.started`. It waits until
 * `<mark>.go` stands or `$OUT` is gone, writes `<mark>.ended` and exits with
 * `$STATUS`. At `SIGTERM` or `SIGHUP` it writes `<mark>.signalled`, waits
 * for `<mark>.letgo` in the same way, writes `<mark>.ended` and exits with 7.
 */
function electronStandIn(): string {
  const dist = folder();
  const pathFile = join(dirname(createRequire(import.meta.url).resolve("electron")), "path.txt");
  const electron = join(dist, existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "electron");
  mkdirSync(dirname(electron), { recursive: true });
  standIn(
    electron,
    [
      'mark="$OUT/$MARK"',
      'echo $$ > "$mark.pid"',
      `printf '%s' "\${OWLERY_TEST_TURN-}" > "$mark.turn"`,
      'if [ -n "${AFTER-}" ] && [ -e "$OUT/$AFTER" ]; then : > "$mark.after"; fi',
      `trap '[ -d "$OUT" ] && : > "$mark.signalled"; while [ -d "$OUT" ] && [ ! -e "$mark.letgo" ]; do sleep 0.05; done; [ -d "$OUT" ] && : > "$mark.ended"; exit 7' TERM HUP`,
      ': > "$mark.started"',
      'while [ -d "$OUT" ] && [ ! -e "$mark.go" ]; do sleep 0.05; done',
      '[ -d "$OUT" ] && : > "$mark.ended"',
      'exit "${STATUS:-0}"',
    ].join("\n"),
  );
  return dist;
}

/** This process's environment without a variable of Owlery's, as a plain shell's holds none. */
function plainEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_")));
}

type Launched = { child: ChildProcess; said: () => string[]; exit: Promise<{ code: number | null; signal: NodeJS.Signals | null }> };

/** Starts the launcher `launcher` with `words` in `cwd`, on the turn's port `port`, with the stand-in of `dist` as Electron, `$OUT` and `$MARK`, and the variables of `env`. A launcher still running at the case's end is killed. */
function launch(words: string[], { port, dist, out, mark, env = {}, launcher = LAUNCHER, cwd = APP_DIR }: { port: number | string; dist: string; out: string; mark: string; env?: NodeJS.ProcessEnv; launcher?: string; cwd?: string }): Launched {
  const child = spawn(process.execPath, [launcher, ...words], {
    cwd,
    env: { ...plainEnvironment(), ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN_PORT: String(port), OUT: out, MARK: mark, ...env },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let err = "";
  child.stderr?.setEncoding("utf8").on("data", (chunk: string) => {
    err += chunk;
  });
  const exit = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => child.on("exit", (code, signal) => resolve({ code, signal })));
  cleanups.push(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGKILL");
      await exit;
    }
  });
  return { child, said: () => err.split("\n").filter((line) => line !== ""), exit };
}

/** The pattern of a whole line that holds `before`, a time of the clock, and `after`. */
function withClock(before: string, after: string): RegExp {
  const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return new RegExp(`^${escape(before)}\\d{2}:\\d{2}:\\d{2}${escape(after)}$`, "u");
}

/** The sentence a run of `what` says when the run of `holder` holds the turn. */
const waits = (what: string, holder: string): RegExp => withClock(`${what} waits for the machine: ${holder} in ${APP_DIR} holds the turn since `, ".");

/** The sentence a run of `what` says when it starts after a wait. */
const starts = (what: string): RegExp => new RegExp(`^${what.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} starts after \\d+ s of waiting for the machine\\.$`, "u");

/** A world of launcher runs: a folder `$OUT`, the stand-in for Electron, and a port of the case's own. */
async function runs(): Promise<{ out: string; dist: string; port: number; marked: (name: string) => boolean }> {
  const out = folder();
  return { out, dist: electronStandIn(), port: await freePort(), marked: (name) => existsSync(join(out, name)) };
}

describe("the sort of a run", () => {
  it("sorts a run by its words", () => {
    const files = filesByLayer(APP_DIR);
    const sort = (words: string[]): boolean => heavyRun(words, files, APP_DIR, APP_DIR);
    const [logic = "", second = ""] = files.logic;
    const [processFile = ""] = files.process;
    const [pty = ""] = files.pty;
    const [app = ""] = files.app;
    expect([logic, second, processFile, pty, app].every((file) => file !== ""), "the tree holds files of each layer").toBe(true);
    // The word of W5 is held by the paths of files of the layer `pty` and of a lighter one.
    const gate = [...files.logic, ...files.process, ...files.pty, ...files.app].filter((file) => file.includes("gate"));
    expect([gate.some((file) => files.pty.includes(file)), gate.some((file) => files.process.includes(file) || files.logic.includes(file))]).toEqual([true, true]);
    const rows: [string, string[], boolean][] = [
      ["W1", [], true],
      ["W2", [pty], true],
      ["W2", [logic, pty], true],
      ["W3", [app], true],
      ["W4", [logic], false],
      ["W4", [logic, processFile, second], false],
      ["W5", ["gate"], true],
      ["W5", [pty.toUpperCase()], true],
      ["W5", [`./${pty}`], true],
      ["W5", [`${pty}:12`], true],
      ["W5", [join(APP_DIR, pty)], true],
      ["W5", [join(APP_DIR, "test")], true],
      ["W5", [APP_DIR.slice(0, -2)], true],
      ["W5", [`./${logic}`, `${processFile}:3`], false],
      ["W6", ["no-test-file-holds-this-word"], false],
      ["W7", ["--project", "logic", "--project", "process"], false],
      ["W7", ["--project=logic", "--project=process"], false],
      ["W7", ["--project", "pty"], true],
      ["W7", ["--project=app"], true],
      ["W7", ["--project", "logic", "--project", "pty"], true],
      ["W7", ["--project", "unit"], true],
      ["W7", ["--project"], true],
      ["W7", [pty, "--project", "logic"], false],
      ["W8", ["--reporter=default", logic], false],
      ["W8", ["--shard=1/3", logic], false],
      ["W8", ["--shard=1/3", pty], true],
      ["W8", ["--reporter=default"], true],
      ["W9", ["-t", "a case", logic], true],
      ["W9", ["--watch", logic], true],
      ["W9", ["--", logic], true],
    ];
    expect(rows.map(([row, words]) => [row, words, sort(words)])).toEqual(rows);
    // No path of the tree holds a capital, so a tree of the case's own reads that the path is lowercased too.
    const capital = { logic: ["test/Logic.test.ts"], process: [], pty: ["test/Terminal.test.ts"], app: [] };
    expect([heavyRun(["terminal"], capital, APP_DIR, APP_DIR), heavyRun(["logic"], capital, APP_DIR, APP_DIR)]).toEqual([true, false]);
  });
});

describe("the port of the turn", () => {
  it("is the constant where no variable names one, the variable's where it holds a port number, and none where it holds anything else", () => {
    expect(TURN_PORT).toBe(27474);
    expect(turnPort({})).toBe(TURN_PORT);
    expect([turnPort({ OWLERY_TEST_TURN_PORT: "31234" }), turnPort({ OWLERY_TEST_TURN_PORT: "1" }), turnPort({ OWLERY_TEST_TURN_PORT: "65535" })]).toEqual([31234, 1, 65535]);
    for (const value of ["", "0", "65536", "not-a-port", "12.5", " 31234", "31234 ", "-1", "0x10", "123456"]) expect(turnPort({ OWLERY_TEST_TURN_PORT: value }), value).toBeNull();
  });
});

describe("a run that waits", () => {
  it("names the holder its line names, with the time it took the turn, and says how long it waited once the holder has let the port go", async () => {
    const port = await freePort();
    const since = new Date(2026, 10, 30, 9, 5, 7).getTime();
    // The holder closes the first two connections after its line, so the run that waits asks the same holder again, and names it once.
    let answered = 0;
    const holder = await occupy(port, (socket) => {
      socket.write(`${JSON.stringify({ is: "suite-turn", pid: 4242, folder: "/a/worktree/apps/desktop", words: [], since })}\n`);
      if (answered++ < 2) socket.end();
    });
    const said: string[] = [];
    const turn = takeTurn({ port, holder: { pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"] }, say: (line) => said.push(line) });
    // A third connection comes once the second's line has been read.
    await until(() => (holder.connections() > 2 ? true : undefined));
    expect(said).toEqual(["test/a.test.ts --shard=1/2 waits for the machine: the whole suite in /a/worktree/apps/desktop holds the turn since 09:05:07."]);
    await holder.close();
    const taken = await turn;
    cleanups.push(taken.release);
    expect([taken.held, said.length, said[1]]).toEqual([true, 2, expect.stringMatching(starts("test/a.test.ts --shard=1/2"))]);
    expect(await lineOn(port)).toEqual({ is: "suite-turn", pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"], since: expect.any(Number) });
  });

  it("takes the turn a run of its own process lets go", async () => {
    const port = await freePort();
    const first = await takeTurn({ port, holder: { pid: 1, folder: APP_DIR, words: [] }, say: () => {} });
    const said: string[] = [];
    const second = takeTurn({ port, holder: { pid: 2, folder: APP_DIR, words: ["--shard=2/2"] }, say: (line) => said.push(line) });
    await until(() => (said.length > 0 ? true : undefined));
    first.release();
    const taken = await second;
    cleanups.push(taken.release);
    expect([first.held, taken.held, said]).toEqual([true, true, [expect.stringMatching(waits("--shard=2/2", "the whole suite")), expect.stringMatching(starts("--shard=2/2"))]]);
  });
});

describe("the launcher's turn", { timeout: 60_000 }, () => {
  it("holds a free turn and says nothing", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const run = launch([pty], { port, dist, out, mark: "a", env: { STATUS: "5" } });
    await until(() => (marked("a.started") ? true : undefined));
    expect(await lineOn(port)).toEqual({ is: "suite-turn", pid: run.child.pid, folder: APP_DIR, words: [pty], since: expect.any(Number) });
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 5, signal: null });
    expect(run.said()).toEqual([]);
  });

  it("takes no turn for a light run", async () => {
    const { out, dist, port, marked } = await runs();
    const held = await occupy(port);
    const [logic = ""] = filesByLayer(APP_DIR).logic;
    const run = launch([logic], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect([held.connections(), run.said()]).toEqual([0, []]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
  });

  it("leaves a tree with an unnamed layer to vitest", async () => {
    const { out, dist, port, marked } = await runs();
    // The launcher of a tree whose one test file names no layer.
    const tree = folder();
    for (const script of ["test-in-electron.mjs", "suite-turn.mjs", "layers.mjs"]) cpSync(ownPath(`apps/desktop/scripts/${script}`, __filename), join(tree, "scripts", script));
    mkdirSync(join(tree, "test"));
    writeFileSync(join(tree, "test", "unnamed.test.ts"), "export {};\n");
    mkdirSync(join(tree, "node_modules"));
    symlinkSync(join(APP_DIR, "node_modules", "electron"), join(tree, "node_modules", "electron"));
    const held = await occupy(port);
    const run = launch(["--all"], { port, dist, out, mark: "a", launcher: join(tree, "scripts", "test-in-electron.mjs"), cwd: tree });
    await until(() => (marked("a.started") ? true : undefined));
    expect([held.connections(), run.said()]).toEqual([0, []]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
  });

  it("takes no turn inside a run", async () => {
    const { out, dist, port, marked } = await runs();
    const held = await occupy(port);
    const run = launch(["--all"], { port, dist, out, mark: "a", env: { OWLERY_TEST_TURN: "held" } });
    await until(() => (marked("a.started") ? true : undefined));
    expect([held.connections(), run.said()]).toEqual([0, []]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
  });

  it("gives vitest the mark of a held turn", async () => {
    const { out, dist, port, marked } = await runs();
    const run = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect(readFileSync(join(out, "a.turn"), "utf8")).toBe("held");
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
  });

  it("asks no daemon: a pane's variables change nothing", async () => {
    const { out, dist, port, marked } = await runs();
    // A run folder in which a daemon's turn socket listens, as the runner's and the gate's commands name one.
    const runDir = folder();
    let asked = 0;
    const daemon = createServer((socket) => {
      asked++;
      socket.destroy();
    });
    await new Promise<void>((resolve) => daemon.listen(join(runDir, "turns.sock"), resolve));
    cleanups.push(() => new Promise<void>((resolve) => daemon.close(() => resolve())));
    const run = launch(["test/pty.test.ts"], { port, dist, out, mark: "a", env: { OWLERY_RUN: join(runDir, "owlery-run"), OWLERY_RUN_DIR: runDir, OWLERY_CHAIN: join(runDir, "owlery-chain") } });
    await until(() => (marked("a.started") ? true : undefined));
    expect(await lineOn(port)).toMatchObject({ is: "suite-turn", pid: run.child.pid });
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    expect([asked, run.said()]).toEqual([0, []]);
  });

  it("starts without the turn where the port cannot be bound", async () => {
    const { out, dist, marked } = await runs();
    // The launcher's own run, whose variable names no port.
    const run = launch(["--all"], { port: "not-a-port", dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect(run.said()).toEqual(["the whole suite starts without the machine's turn: port not-a-port could not be bound (ERR_SOCKET_BAD_PORT)."]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    // A bind the system refuses with a code of its own, made by the listen the case gives.
    const said: string[] = [];
    const port = await freePort();
    const refused = await takeTurn({ port, holder: { pid: process.pid, folder: APP_DIR, words: ["test/pty.test.ts"] }, say: (line) => said.push(line), listen: (server) => server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" })) });
    expect([refused.held, said]).toEqual([false, [`test/pty.test.ts starts without the machine's turn: port ${port} could not be bound (EACCES).`]]);
  });

  it("starts without the turn where another program holds the port", async () => {
    const { out, dist, port, marked } = await runs();
    const other = await occupy(port, (socket) => socket.write("hello\n"));
    const run = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect(run.said()).toEqual([`the whole suite starts without the machine's turn: port ${port} is held by a program that is no run of this suite.`]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    await other.close();
    // A program that writes a line of JSON that is no holder's, one that writes nothing, and one that closes each connection with no line.
    const answers: [string, (socket: Socket) => void][] = [
      ["another line", (socket) => socket.write(`${JSON.stringify({ is: "another-turn", pid: 1, folder: "/", words: [], since: 0 })}\n`)],
      ["nothing", () => {}],
      ["a close", (socket) => socket.destroy()],
    ];
    for (const [kind, answer] of answers) {
      const own = await freePort();
      const program = await occupy(own, answer);
      const said: string[] = [];
      const turn = await takeTurn({ port: own, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300 });
      expect([kind, turn.held, said], kind).toEqual([kind, false, [`the whole suite starts without the machine's turn: port ${own} is held by a program that is no run of this suite.`]]);
      await program.close();
    }
    // A port whose bind is refused as held while nothing listens on it, so each connection is refused.
    const empty = await freePort();
    const said: string[] = [];
    const turn = await takeTurn({ port: empty, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300, listen: (server) => server.emit("error", Object.assign(new Error("address in use"), { code: "EADDRINUSE" })) });
    expect([turn.held, said]).toEqual([false, [`the whole suite starts without the machine's turn: port ${empty} is held by a program that is no run of this suite.`]]);
  });

  it("waits for the run that holds the turn, says whose it is, and starts when that run has ended", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const first = launch([pty], { port, dist, out, mark: "a", env: { STATUS: "3" } });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(["--all"], { port, dist, out, mark: "b", env: { STATUS: "4" } });
    await until(() => (second.said().length > 0 ? true : undefined));
    expect(second.said()).toEqual([expect.stringMatching(waits("the whole suite", pty))]);
    expect(marked("b.started")).toBe(false);
    writeFileSync(join(out, "a.go"), "");
    expect(await first.exit).toEqual({ code: 3, signal: null });
    await until(() => (marked("b.started") ? true : undefined));
    expect(second.said()).toEqual([expect.stringMatching(waits("the whole suite", pty)), expect.stringMatching(starts("the whole suite"))]);
    writeFileSync(join(out, "b.go"), "");
    expect(await second.exit).toEqual({ code: 4, signal: null });
    expect(first.said()).toEqual([]);
  });

  it("of the runs started together, one holds the turn and the other waits for it", async () => {
    const { out, dist, port, marked } = await runs();
    const both = { a: launch(["--all"], { port, dist, out, mark: "a", env: { STATUS: "3" } }), b: launch(["--all"], { port, dist, out, mark: "b", env: { STATUS: "4" } }) };
    const holder = await until(() => (marked("a.started") ? "a" : marked("b.started") ? "b" : undefined));
    const waiter = holder === "a" ? "b" : "a";
    await until(() => (both[waiter].said().length > 0 ? true : undefined));
    expect([both[holder].said(), both[waiter].said(), marked(`${waiter}.started`)]).toEqual([[], [expect.stringMatching(waits("the whole suite", "the whole suite"))], false]);
    writeFileSync(join(out, `${holder}.go`), "");
    await until(() => (marked(`${waiter}.started`) ? true : undefined));
    writeFileSync(join(out, `${waiter}.go`), "");
    expect([await both.a.exit, await both.b.exit]).toEqual([
      { code: 3, signal: null },
      { code: 4, signal: null },
    ]);
  });

  it.skipIf(process.platform !== "darwin")("waits for a holder whose own setup takes longer than a line's wait", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    // An `xcrun` that answers after 3 s, longer than the 2 s a run waits for a line, before /usr/bin/git on PATH, so the holder's setup runs it.
    const bin = folder();
    standIn(join(bin, "xcrun"), "sleep 3\nexit 1");
    const first = launch([pty], { port, dist, out, mark: "a", env: { PATH: `${bin}:/usr/bin:/bin` } });
    // A connection the holder accepts, whose line the case does not wait for.
    for (;;) {
      const accepted = await new Promise<boolean>((resolve) => {
        const socket = createConnection({ port, host: "127.0.0.1" });
        socket.on("connect", () => {
          socket.destroy();
          resolve(true);
        });
        socket.on("error", () => resolve(false));
      });
      if (accepted) break;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    const second = launch(["--all"], { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    expect([second.said(), marked("b.started")]).toEqual([[expect.stringMatching(waits("the whole suite", pty))], false]);
    writeFileSync(join(out, "a.go"), "");
    expect(await first.exit).toEqual({ code: 0, signal: null });
    await until(() => (marked("b.started") ? true : undefined));
    expect(second.said()).toEqual([expect.stringMatching(waits("the whole suite", pty)), expect.stringMatching(starts("the whole suite"))]);
    writeFileSync(join(out, "b.go"), "");
    expect(await second.exit).toEqual({ code: 0, signal: null });
    expect(first.said()).toEqual([]);
  });

  it("starts when the holder is killed, whatever the holder left running", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const first = launch([pty], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(["--all"], { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    first.child.kill("SIGKILL");
    expect(await first.exit).toEqual({ code: null, signal: "SIGKILL" });
    await until(() => (marked("b.started") ? true : undefined));
    // The first run's vitest still runs.
    const firstVitest = Number(readFileSync(join(out, "a.pid"), "utf8"));
    expect([marked("a.ended"), process.kill(firstVitest, 0)]).toEqual([false, true]);
    expect(second.said()).toEqual([expect.stringMatching(waits("the whole suite", pty)), expect.stringMatching(starts("the whole suite"))]);
    writeFileSync(join(out, "a.go"), "");
    writeFileSync(join(out, "b.go"), "");
    await until(() => (marked("a.ended") ? true : undefined));
    expect(await second.exit).toEqual({ code: 0, signal: null });
  });

  it("ends vitest before the turn frees, at a signal the launcher reads", async () => {
    for (const signal of ["SIGTERM", "SIGHUP"] as const) {
      const { out, dist, port, marked } = await runs();
      // The first run's folder is made in a folder of the case's own.
      const temporary = folder();
      const first = launch(["--all"], { port, dist, out, mark: "a", env: { TMPDIR: temporary } });
      await until(() => (marked("a.started") ? true : undefined));
      // The second run's vitest marks whether the first's had ended when it started.
      const second = launch(["--all"], { port, dist, out, mark: "b", env: { AFTER: "a.ended" } });
      await until(() => (second.said().length > 0 ? true : undefined));
      first.child.kill(signal);
      await until(() => (marked("a.signalled") ? true : undefined));
      // The folder stands while the first's vitest still runs.
      expect([signal, readdirSync(temporary).length]).toEqual([signal, 1]);
      writeFileSync(join(out, "a.letgo"), "");
      expect(await first.exit, signal).toEqual({ code: 7, signal: null });
      await until(() => (marked("b.started") ? true : undefined));
      expect([signal, marked("b.after")]).toEqual([signal, true]);
      writeFileSync(join(out, "b.go"), "");
      expect(await second.exit, signal).toEqual({ code: 0, signal: null });
    }
  });

  it("of the runs that wait, one takes the turn and the others name the new holder", async () => {
    const { out, dist, port, marked } = await runs();
    const holder = launch(["--all", "--shard=1/3"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const waiting = { b: launch(["--all", "--shard=2/3"], { port, dist, out, mark: "b" }), c: launch(["--all", "--shard=3/3"], { port, dist, out, mark: "c" }) };
    await until(() => (waiting.b.said().length > 0 && waiting.c.said().length > 0 ? true : undefined));
    expect([waiting.b.said(), waiting.c.said()]).toEqual([[expect.stringMatching(waits("--shard=2/3", "--shard=1/3"))], [expect.stringMatching(waits("--shard=3/3", "--shard=1/3"))]]);
    writeFileSync(join(out, "a.go"), "");
    expect(await holder.exit).toEqual({ code: 0, signal: null });
    const next = await until(() => (marked("b.started") ? "b" : marked("c.started") ? "c" : undefined));
    const last = next === "b" ? "c" : "b";
    const shard = { b: "--shard=2/3", c: "--shard=3/3" };
    await until(() => (waiting[last].said().length > 1 ? true : undefined));
    expect([marked(`${last}.started`), waiting[last].said()]).toEqual([false, [expect.stringMatching(waits(shard[last], "--shard=1/3")), expect.stringMatching(waits(shard[last], shard[next]))]]);
    writeFileSync(join(out, `${next}.go`), "");
    await until(() => (marked(`${last}.started`) ? true : undefined));
    expect(waiting[next].said()).toEqual([expect.stringMatching(waits(shard[next], "--shard=1/3")), expect.stringMatching(starts(shard[next]))]);
    expect(waiting[last].said()).toEqual([expect.stringMatching(waits(shard[last], "--shard=1/3")), expect.stringMatching(waits(shard[last], shard[next])), expect.stringMatching(starts(shard[last]))]);
    writeFileSync(join(out, `${last}.go`), "");
    expect([await waiting.b.exit, await waiting.c.exit]).toEqual([
      { code: 0, signal: null },
      { code: 0, signal: null },
    ]);
  });

  it("leaves nothing where a waiting run is ended", async () => {
    const { out, dist, port, marked } = await runs();
    const holder = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    // An interrupt from the terminal, and a caller's end, each end a run that waits, and its run's folder, made before the wait in a folder of the case's own, is gone.
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      const temporary = folder();
      const waiter = launch(["--all"], { port, dist, out, mark: `b-${signal}`, env: { TMPDIR: temporary } });
      await until(() => (waiter.said().length > 0 ? true : undefined));
      waiter.child.kill(signal);
      expect(await waiter.exit, signal).toEqual({ code: null, signal });
      expect([signal, marked(`b-${signal}.started`), readdirSync(temporary)]).toEqual([signal, false, []]);
    }
    writeFileSync(join(out, "a.go"), "");
    expect(await holder.exit).toEqual({ code: 0, signal: null });
    // The port is free, and a run that starts now holds it at once and says nothing.
    await (await occupy(port)).close();
    const after = launch(["--all"], { port, dist, out, mark: "c" });
    await until(() => (marked("c.started") ? true : undefined));
    writeFileSync(join(out, "c.go"), "");
    expect(await after.exit).toEqual({ code: 0, signal: null });
    expect(after.said()).toEqual([]);
  });

  it("frees the turn where vitest cannot be started", async () => {
    const { out, port } = await runs();
    // An Electron that is not there, and a folder of the case's own for the run's folder.
    const nothing = folder();
    const temporary = folder();
    const run = launch(["--all"], { port, dist: nothing, out, mark: "a", env: { TMPDIR: temporary } });
    expect(await run.exit).toEqual({ code: 1, signal: null });
    expect([readdirSync(temporary), run.said()]).toEqual([[], []]);
    await (await occupy(port)).close();
  });
});
