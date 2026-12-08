// layer: process
// The machine's slots a run of the launcher `scripts/test-in-electron.mjs`
// takes before it starts vitest, one for each file of the layers `process`,
// `daemon`, `pty` and `app` it runs at once, and every slot for a run that
// measures (`scripts/suite-turn.mjs`). The count a run asks and the slots'
// own arms are calls in the case's process.
// Each case that starts the launcher starts it in a process of its own, with
// a turn's port of the case's own and the slots after it, an environment that
// holds no variable of Owlery's but the ones the case names, and a stand-in
// for Electron in place of vitest, which marks its start and waits for the
// case.
import { type ChildProcess, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createConnection, createServer, type Server, type Socket } from "node:net";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { appFilesAtOnce, atOnceProblem, filesAtOnce, filesByLayer } from "../scripts/layers.mjs";
import { TURN_PORT, slotsAsked, takeSlots, turnPort } from "../scripts/suite-turn.mjs";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";
import { described, until as untilState } from "./waits";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

/** The machine's slots, one for each core, which a launcher the case starts counts. */
const CORES = availableParallelism();

/** The slots a run of the layers `process`, `daemon` and `pty` alone asks, the configuration's count of files at once. */
const WHOLE = filesAtOnce(CORES);

/** The slots a run of every file asks, the larger of that count and the built-app files' count, at most the cores. */
const ALL = Math.min(Math.max(WHOLE, appFilesAtOnce(CORES)), CORES);

/** The words of a launcher's run of every file of the layer `pty`, which asks `WHOLE` slots; its sentences call it `--project pty`. */
const UNIT = ["--project", "pty", "--all"];

/** Whether a run of `UNIT` leaves a slot free and two of them do not fit together, as on a machine of three cores or more. */
const ROOM = WHOLE < CORES && 2 * WHOLE > CORES;

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-turn-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** Gives `find`'s answer once it gives one, and names the find's source where it never does. */
const until = <T>(find: () => T | undefined | Promise<T | undefined>): Promise<T> => untilState(find, described(find));

/**
 * The first of `count` ports of the loopback address in a row that nothing
 * listened on a moment ago, for the case's own turn and slots. They stand
 * above the machine's own turn and slots and under the range a system hands
 * out for outgoing connections, so no run of the suite and no client socket
 * holds one by chance.
 */
async function freePorts(count: number): Promise<number> {
  for (let attempt = 0; attempt < 50; attempt++) {
    const first = 28_000 + Math.floor(Math.random() * (4_000 - count));
    const servers: Server[] = [];
    let free = true;
    for (let port = first; port < first + count && free; port++) {
      const server = createServer();
      free = await new Promise<boolean>((resolve) => {
        server.once("error", () => resolve(false));
        server.listen({ port, host: "127.0.0.1", exclusive: true }, () => resolve(true));
      });
      if (free) servers.push(server);
    }
    await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
    if (free) return first;
  }
  throw new Error(`No ${count} ports in a row were free in 50 attempts.`);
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

/** Resolves once nothing listens on any of `ports`, each of which the case then binds and lets go. */
async function free(...ports: number[]): Promise<void> {
  for (const port of ports) await (await occupy(port)).close();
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
 * a held turn it was given, the slot wait it was given in `<mark>.wait`, a
 * file `<mark>.after` where `$AFTER` names a file that stands at its start,
 * and then `<mark>.started`. It waits until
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
      `printf '%s' "\${OWLERY_TEST_SLOT_WAIT_MS-}" > "$mark.wait"`,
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

/** The sentence a run of `what` that asks `asked` of `slots` slots says when the run of `holder` holds `count` of them. */
const waitsForSlots = (what: string, asked: number, holder: string, count: number, slots = CORES): RegExp => withClock(`${what} waits for ${asked} of the machine's ${slots} slots: ${holder} in ${APP_DIR} holds ${count} of them since `, ".");

/** The sentence a run of `what` says when it starts after a wait. */
const starts = (what: string): RegExp => new RegExp(`^${what.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} starts after \\d+ s of waiting for the machine\\.$`, "u");

/** A world of launcher runs: a folder `$OUT`, the stand-in for Electron, and a turn's port of the case's own, with free ports after it for each of the machine's slots and one more. */
async function runs(): Promise<{ out: string; dist: string; port: number; marked: (name: string) => boolean }> {
  const out = folder();
  return { out, dist: electronStandIn(), port: await freePorts(CORES + 2), marked: (name) => existsSync(join(out, name)) };
}

describe("the slots a run asks", () => {
  it("asks one slot for each file of `process`, `daemon`, `pty` and `app` its words select, at most the configuration's count for those layers and the machine's cores, and none for files of `logic` alone (R9, R12, R14)", () => {
    const files = filesByLayer(APP_DIR);
    const ask = (words: string[], cores = 12): number => slotsAsked(words, files, APP_DIR, APP_DIR, cores);
    const [logic = "", second = ""] = files.logic;
    const [processFile = ""] = files.process;
    // A `pty` file, and a `daemon` file, whose name no other path of a file that takes a slot holds.
    const slotted = [...files.process, ...files.daemon, ...files.pty, ...files.app];
    const alone = (of: string[]): string => of.find((file) => slotted.filter((other) => other.includes(file.slice("test/".length))).length === 1) ?? "";
    const pty = alone(files.pty);
    const daemonFile = alone(files.daemon);
    const name = pty.slice("test/".length);
    const [app = ""] = files.app;
    expect([logic, second, processFile, daemonFile, pty, app].every((file) => file !== ""), "the tree holds files of each layer").toBe(true);
    const rows: [string, string[], number][] = [
      ["S1", [], 8],
      ["S2", [pty], 1],
      ["S2", [processFile], 1],
      ["S2", [logic, pty], 1],
      ["S2", [pty, processFile], 2],
      ["S2", [daemonFile], 1],
      ["S2", [daemonFile, pty, processFile], 3],
      ["S3", [app], 1],
      ["S3", [pty, app], 2],
      ["S4", [logic], 0],
      ["S4", [logic, second], 0],
      ["S5", [name], 1],
      ["S5", [pty.toUpperCase()], 1],
      ["S5", [`./${pty}`], 1],
      ["S5", [`${pty}:12`], 1],
      ["S5", [join(APP_DIR, pty)], 1],
      ["S5", [join(APP_DIR, "test")], 8],
      ["S5", [APP_DIR.slice(0, -2)], 8],
      ["S5", [`./${logic}`, `${processFile}:3`], 1],
      ["S6", ["no-test-file-holds-this-word"], 0],
      ["S7", ["--project", "logic", "--project", "process"], 8],
      ["S7", ["--project=logic"], 0],
      ["S7", ["--project", "pty"], 8],
      ["S7", ["--project", "daemon"], Math.min(files.daemon.length, 8)],
      ["S7", [daemonFile, "--project", "pty"], 0],
      ["S7", ["--project=app"], 6],
      ["S7", ["--project", "logic", "--project", "pty"], 8],
      ["S7", ["--project", "unit"], 8],
      ["S7", ["--project"], 8],
      ["S7", [pty, "--project", "logic"], 0],
      ["S7", [app, "--project=app"], 1],
      ["S8", ["--reporter=default", logic], 0],
      ["S8", ["--shard=1/3", logic], 0],
      ["S8", ["--shard=1/3", pty], 1],
      ["S8", ["--reporter=default"], 8],
      ["S9", ["-t", "a case", logic], 8],
      ["S9", ["--watch", logic], 8],
      ["S9", ["--", logic], 8],
    ];
    expect(rows.map(([row, words]) => [row, words, ask(words)])).toEqual(rows);
    // The count of a run of every file follows the cores as the configuration's does, the built-app files' count where it is larger, and never more than the cores.
    const cores: [number, number, number][] = [
      [1, 1, 1],
      [2, 1, 2],
      [3, 2, 3],
      [4, 3, 3],
      [8, 5, 5],
      [10, 7, 7],
      [12, 8, 8],
      [16, 11, 11],
    ];
    expect(cores.map(([count]) => [count, ask(["--project", "pty"], count), ask([], count)])).toEqual(cores);
    expect([ask(["--project=app"], 2), ask([pty], 1), ask([pty, processFile], 1)]).toEqual([2, 1, 1]);
    // No path of the tree holds a capital, so a tree of the case's own reads that the path is lowercased too.
    const capital = { logic: ["test/Logic.test.ts"], process: [], daemon: [], pty: ["test/Terminal.test.ts"], app: [] };
    expect([slotsAsked(["terminal"], capital, APP_DIR, APP_DIR, 12), slotsAsked(["logic"], capital, APP_DIR, APP_DIR, 12)]).toEqual([1, 0]);
  });

  it("asks by the counts a run that measures names, the larger where its files are of both groups (A5)", () => {
    const files = filesByLayer(APP_DIR);
    const [pty = "", other = ""] = files.pty;
    const [app = ""] = files.app;
    const ask = (words: string[], before: number, appAtOnce: number): number => slotsAsked(words, files, APP_DIR, APP_DIR, 12, { before, app: appAtOnce });
    expect([ask([], 5, 2), ask([], 2, 6), ask(["--project", "pty"], 5, 2), ask(["--project=app"], 5, 2), ask([pty, other, app], 1, 1), ask([pty, other, app], 1, 2), ask([], 12, 12)]).toEqual([5, 6, 5, 2, 1, 2, 12]);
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
  it("names the holder of the turn its line names, with the time it took the turn, and says how long it waited once it holds its slots, which answer with its line, and the turn's port is free (R9)", async () => {
    const port = await freePorts(3);
    const since = new Date(2026, 10, 30, 9, 5, 7).getTime();
    // The holder closes the first two connections after its line, so the run that waits asks the same holder again, and names it once.
    let answered = 0;
    const holder = await occupy(port, (socket) => {
      socket.write(`${JSON.stringify({ is: "suite-turn", pid: 4242, folder: "/a/worktree/apps/desktop", words: [], since })}\n`);
      if (answered++ < 2) socket.end();
    });
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"] }, say: (line) => said.push(line) });
    // A third connection comes once the second's line has been read.
    await until(() => (holder.connections() > 2 ? true : undefined));
    expect(said).toEqual(["test/a.test.ts --shard=1/2 waits for the machine: the whole suite in /a/worktree/apps/desktop holds the turn since 09:05:07."]);
    await holder.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect([taken.held, said.length, said[1]]).toEqual([1, 2, expect.stringMatching(starts("test/a.test.ts --shard=1/2"))]);
    expect(await lineOn(port + 1)).toEqual({ is: "suite-turn", pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"], since: expect.any(Number) });
    // It lets the turn's port go once it holds its slots, and holds no slot it did not ask for.
    await free(port, port + 2);
  });

  it("waits for the slots a run of its own process holds, says which run holds how many, and takes them when that run lets them go (R10)", async () => {
    const port = await freePorts(3);
    const first = await takeSlots({ port, slots: 2, asked: 2, holder: { pid: 1, folder: APP_DIR, words: [] }, say: () => {} });
    const said: string[] = [];
    const second = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["--shard=2/2"] }, say: (line) => said.push(line) });
    await until(() => (said.length > 0 ? true : undefined));
    first.release();
    const taken = await second;
    cleanups.push(taken.release);
    expect([first.held, taken.held, said]).toEqual([2, 1, [expect.stringMatching(waitsForSlots("--shard=2/2", 1, "the whole suite", 2, 2)), expect.stringMatching(starts("--shard=2/2"))]]);
  });

  it("starts at once beside runs that leave it room, and names each run that holds what it waits for, once (R10)", async () => {
    const port = await freePorts(4);
    const said: Record<string, string[]> = { one: [], two: [], three: [] };
    const take = (name: string, pid: number, asked: number, words: string[]): ReturnType<typeof takeSlots> => takeSlots({ port, slots: 3, asked, holder: { pid, folder: APP_DIR, words }, say: (line) => said[name]?.push(line) });
    const one = await take("one", 1, 1, ["test/one.test.ts"]);
    const two = await take("two", 2, 1, ["test/two.test.ts"]);
    cleanups.push(two.release);
    const three = take("three", 3, 2, []);
    await until(() => (said.three?.length === 2 ? true : undefined));
    expect([one.held, two.held, said.one, said.two, said.three]).toEqual([1, 1, [], [], [expect.stringMatching(waitsForSlots("the whole suite", 2, "test/one.test.ts", 1, 3)), expect.stringMatching(waitsForSlots("the whole suite", 2, "test/two.test.ts", 1, 3))]]);
    one.release();
    const taken = await three;
    cleanups.push(taken.release);
    expect([taken.held, said.three?.length, said.three?.[2]]).toEqual([2, 3, expect.stringMatching(starts("the whole suite"))]);
  });

  it("holds the turn while it waits for many slots, so a later run that asks fewer waits until it has taken them (R11)", async () => {
    const port = await freePorts(4);
    const first = await takeSlots({ port, slots: 3, asked: 2, holder: { pid: 1, folder: APP_DIR, words: ["test/first.test.ts"] }, say: () => {} });
    const order: string[] = [];
    const said: Record<string, string[]> = { second: [], third: [] };
    const take = (name: string, pid: number, asked: number): ReturnType<typeof takeSlots> =>
      takeSlots({ port, slots: 3, asked, holder: { pid, folder: APP_DIR, words: [`test/${name}.test.ts`] }, say: (line) => said[name]?.push(line) }).then((taken) => {
        order.push(name);
        cleanups.push(taken.release);
        return taken;
      });
    const second = take("second", 2, 2);
    await until(() => (said.second?.length === 1 ? true : undefined));
    const third = take("third", 3, 1);
    await until(() => (said.third?.length === 1 ? true : undefined));
    expect([order, said.second, said.third]).toEqual([[], [expect.stringMatching(waitsForSlots("test/second.test.ts", 2, "test/first.test.ts", 2, 3))], [expect.stringMatching(waits("test/third.test.ts", "test/second.test.ts"))]]);
    first.release();
    expect([(await second).held, (await third).held, order]).toEqual([2, 1, ["second", "third"]]);
    expect(said.third).toEqual([expect.stringMatching(waits("test/third.test.ts", "test/second.test.ts")), expect.stringMatching(starts("test/third.test.ts"))]);
  });

  it("starts without its slots where a slot's port is held by a program that is no run of this suite, or cannot be bound, and lets go what it took (R13)", async () => {
    const port = await freePorts(3);
    const other = await occupy(port + 2, (socket) => socket.write("hello\n"));
    const said: string[] = [];
    const taken = await takeSlots({ port, slots: 2, asked: 2, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300 });
    expect([taken.held, said]).toEqual([0, [`the whole suite starts without the machine's slots: port ${port + 2} is held by a program that is no run of this suite.`]]);
    await free(port, port + 1);
    await other.close();
    // A slot's bind the system refuses with a code of its own, made by the listen the case gives.
    const refusedSaid: string[] = [];
    const listen = (server: Server, at: number): void => {
      if (at === port + 1) server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" }));
      else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const refused = await takeSlots({ port, slots: 2, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/pty.test.ts"] }, say: (line) => refusedSaid.push(line), listen });
    expect([refused.held, refusedSaid]).toEqual([0, [`test/pty.test.ts starts without the machine's slots: port ${port + 1} could not be bound (EACCES).`]]);
    await free(port);
  });
});

describe("the launcher's slots", () => {
  it("holds one slot for a file of `process`, `daemon` or `pty`, lets the turn's port go, and says nothing (R9)", async () => {
    const files = filesByLayer(APP_DIR);
    for (const file of [files.process[0] ?? "", files.daemon[0] ?? "", files.pty[0] ?? ""]) {
      const { out, dist, port, marked } = await runs();
      const run = launch([file], { port, dist, out, mark: "a", env: { STATUS: "5" } });
      await until(() => (marked("a.started") ? true : undefined));
      expect([file, await lineOn(port + 1)]).toEqual([file, { is: "suite-turn", pid: run.child.pid, folder: APP_DIR, words: [file], since: expect.any(Number) }]);
      await free(port, port + 2);
      writeFileSync(join(out, "a.go"), "");
      expect(await run.exit).toEqual({ code: 5, signal: null });
      expect(run.said()).toEqual([]);
    }
  });

  it("holds the configuration's count for a run of every file, and frees each slot when its process ends (R9, R14)", async () => {
    const { out, dist, port, marked } = await runs();
    const run = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const slots = Array.from({ length: ALL }, (_, at) => port + 1 + at);
    expect(await Promise.all(slots.map((slot) => lineOn(slot)))).toEqual(slots.map(() => ({ is: "suite-turn", pid: run.child.pid, folder: APP_DIR, words: [], since: expect.any(Number) })));
    await free(port, port + ALL + 1);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    await free(...slots);
  });

  it("takes no slot for a run of `logic` files alone (R12)", async () => {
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
    for (const script of ["test-in-electron.mjs", "suite-turn.mjs", "layers.mjs", "installed-electron.mjs"]) cpSync(ownPath(`apps/desktop/scripts/${script}`, __filename), join(tree, "scripts", script));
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

  it("takes no slot inside a run (R12)", async () => {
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

  it("gives vitest the time it waited for its slots, in milliseconds, for the reporter's record (A1)", async () => {
    const { out, dist, port, marked } = await runs();
    // A run of `logic` files alone takes no slot, and still gives the time it spent finding so.
    const [logic = ""] = filesByLayer(APP_DIR).logic;
    for (const [mark, words] of [["a", ["--all"]], ["b", [logic]]] as const) {
      const run = launch([...words], { port, dist, out, mark });
      await until(() => (marked(`${mark}.started`) ? true : undefined));
      expect([mark, readFileSync(join(out, `${mark}.wait`), "utf8")]).toEqual([mark, expect.stringMatching(/^[0-9]+$/u)]);
      writeFileSync(join(out, `${mark}.go`), "");
      expect(await run.exit).toEqual({ code: 0, signal: null });
    }
  });

  it("holds every slot of the machine for a run that measures, of `logic` files alone too, and a run started meanwhile waits for it and says so (A4)", async () => {
    const { out, dist, port, marked } = await runs();
    const files = filesByLayer(APP_DIR);
    const [logic = ""] = files.logic;
    const [pty = ""] = files.pty;
    const alone = launch([logic], { port, dist, out, mark: "a", env: { OWLERY_TEST_ALONE: "1" } });
    await until(() => (marked("a.started") ? true : undefined));
    const slots = Array.from({ length: CORES }, (_, at) => port + 1 + at);
    expect(await Promise.all(slots.map((slot) => lineOn(slot)))).toEqual(slots.map(() => ({ is: "suite-turn", pid: alone.child.pid, folder: APP_DIR, words: [logic], since: expect.any(Number) })));
    const later = launch([pty], { port, dist, out, mark: "b" });
    await until(() => (later.said().length > 0 ? true : undefined));
    expect([marked("b.started"), later.said()]).toEqual([false, [expect.stringMatching(waitsForSlots(pty, 1, logic, CORES))]]);
    writeFileSync(join(out, "a.go"), "");
    expect(await alone.exit).toEqual({ code: 0, signal: null });
    await until(() => (marked("b.started") ? true : undefined));
    writeFileSync(join(out, "b.go"), "");
    expect([await later.exit, later.said()]).toEqual([{ code: 0, signal: null }, [expect.stringMatching(waitsForSlots(pty, 1, logic, CORES)), expect.stringMatching(starts(pty))]]);
  });

  it("holds the counts a run names, and ends with 1 before it takes a slot or starts vitest where they are no counts, naming the variable and its form (A5)", async () => {
    const { out, dist, port, marked } = await runs();
    const run = launch(["--all"], { port, dist, out, mark: "a", env: { OWLERY_TEST_AT_ONCE: "1,1" } });
    await until(() => (marked("a.started") ? true : undefined));
    expect(await lineOn(port + 1)).toMatchObject({ is: "suite-turn", pid: run.child.pid });
    await free(port, port + 2);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    const held = await occupy(port);
    const refused = launch(["--all"], { port, dist, out, mark: "b", env: { OWLERY_TEST_AT_ONCE: "0,3" } });
    expect([await refused.exit, refused.said(), held.connections(), marked("b.started")]).toEqual([{ code: 1, signal: null }, [atOnceProblem({ OWLERY_TEST_AT_ONCE: "0,3" }, CORES)], 0, false]);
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
    expect(await lineOn(port + 1)).toMatchObject({ is: "suite-turn", pid: run.child.pid });
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    expect([asked, run.said()]).toEqual([0, []]);
  });

  it("starts without its slots where the turn's port cannot be bound (R13)", async () => {
    const { out, dist, marked } = await runs();
    // The launcher's own run, whose variable names no port.
    const run = launch(["--all"], { port: "not-a-port", dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect(run.said()).toEqual(["the whole suite starts without the machine's slots: port not-a-port could not be bound (ERR_SOCKET_BAD_PORT)."]);
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
    // A bind the system refuses with a code of its own, made by the listen the case gives.
    const said: string[] = [];
    const port = await freePorts(2);
    const refused = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/pty.test.ts"] }, say: (line) => said.push(line), listen: (server) => server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" })) });
    expect([refused.held, said]).toEqual([0, [`test/pty.test.ts starts without the machine's slots: port ${port} could not be bound (EACCES).`]]);
  });

  it("starts without its slots where another program holds the turn's port (R13)", async () => {
    const { out, dist, port, marked } = await runs();
    const other = await occupy(port, (socket) => socket.write("hello\n"));
    const run = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect(run.said()).toEqual([`the whole suite starts without the machine's slots: port ${port} is held by a program that is no run of this suite.`]);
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
      const own = await freePorts(2);
      const program = await occupy(own, answer);
      const said: string[] = [];
      const taken = await takeSlots({ port: own, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300 });
      expect([kind, taken.held, said], kind).toEqual([kind, 0, [`the whole suite starts without the machine's slots: port ${own} is held by a program that is no run of this suite.`]]);
      await program.close();
    }
    // A port whose bind is refused as held while nothing listens on it, so each connection is refused.
    const empty = await freePorts(2);
    const said: string[] = [];
    const taken = await takeSlots({ port: empty, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300, listen: (server) => server.emit("error", Object.assign(new Error("address in use"), { code: "EADDRINUSE" })) });
    expect([taken.held, said]).toEqual([0, [`the whole suite starts without the machine's slots: port ${empty} is held by a program that is no run of this suite.`]]);
  });

  it.skipIf(!ROOM)("starts a run of one file beside a run of the layer's every file, and a second such run says which runs hold the slots it waits for, waits, and starts once enough are free (R10)", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const whole = launch(UNIT, { port, dist, out, mark: "a", env: { STATUS: "3" } });
    await until(() => (marked("a.started") ? true : undefined));
    const one = launch([pty], { port, dist, out, mark: "b" });
    await until(() => (marked("b.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "c", env: { STATUS: "4" } });
    await until(() => (second.said().length > 1 ? true : undefined));
    const waiting = [expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE)), expect.stringMatching(waitsForSlots("--project pty", WHOLE, pty, 1))];
    expect([one.said(), second.said(), marked("c.started")]).toEqual([[], waiting, false]);
    writeFileSync(join(out, "a.go"), "");
    expect(await whole.exit).toEqual({ code: 3, signal: null });
    await until(() => (marked("c.started") ? true : undefined));
    expect(second.said()).toEqual([...waiting, expect.stringMatching(starts("--project pty"))]);
    writeFileSync(join(out, "b.go"), "");
    writeFileSync(join(out, "c.go"), "");
    expect([await one.exit, await second.exit, whole.said()]).toEqual([{ code: 0, signal: null }, { code: 4, signal: null }, []]);
  });

  it.skipIf(!ROOM)("holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const first = launch(UNIT, { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    // The run of one file marks whether the second run had started when it started.
    const later = launch([pty], { port, dist, out, mark: "c", env: { AFTER: "b.started" } });
    await until(() => (later.said().length > 0 ? true : undefined));
    expect([second.said(), later.said(), marked("c.started")]).toEqual([[expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE))], [expect.stringMatching(waits(pty, "--project pty"))], false]);
    writeFileSync(join(out, "a.go"), "");
    await until(() => (marked("c.started") ? true : undefined));
    expect([marked("c.after"), later.said()]).toEqual([true, [expect.stringMatching(waits(pty, "--project pty")), expect.stringMatching(starts(pty))]]);
    for (const mark of ["b", "c"]) writeFileSync(join(out, `${mark}.go`), "");
    expect([await first.exit, await second.exit, await later.exit]).toEqual([
      { code: 0, signal: null },
      { code: 0, signal: null },
      { code: 0, signal: null },
    ]);
  });

  it.skipIf(!ROOM)("of the runs started together, one holds its slots and the other waits for them", async () => {
    const { out, dist, port, marked } = await runs();
    const both = { a: launch(UNIT, { port, dist, out, mark: "a", env: { STATUS: "3" } }), b: launch(UNIT, { port, dist, out, mark: "b", env: { STATUS: "4" } }) };
    const holder = await until(() => (marked("a.started") ? "a" : marked("b.started") ? "b" : undefined));
    const waiter = holder === "a" ? "b" : "a";
    const slotsLine = waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE);
    await until(() => (both[waiter].said().some((line) => slotsLine.test(line)) ? true : undefined));
    // The waiter may have met the holder while it held the turn, before it took its slots.
    const said = both[waiter].said();
    expect([both[holder].said(), said.at(-1), said.slice(0, -1).every((line) => waits("--project pty", "--project pty").test(line)), said.length <= 2, marked(`${waiter}.started`)]).toEqual([[], expect.stringMatching(slotsLine), true, true, false]);
    writeFileSync(join(out, `${holder}.go`), "");
    await until(() => (marked(`${waiter}.started`) ? true : undefined));
    writeFileSync(join(out, `${waiter}.go`), "");
    expect([await both.a.exit, await both.b.exit]).toEqual([
      { code: 3, signal: null },
      { code: 4, signal: null },
    ]);
  });

  it.skipIf(process.platform !== "darwin" || !ROOM)("waits for a holder whose own setup takes longer than a line's wait", async () => {
    const { out, dist, port, marked } = await runs();
    // An `xcrun` that answers after 3 s, longer than the 2 s a run waits for a line, before /usr/bin/git on PATH, so the holder's setup runs it.
    const bin = folder();
    standIn(join(bin, "xcrun"), "sleep 3\nexit 1");
    const first = launch(UNIT, { port, dist, out, mark: "a", env: { PATH: `${bin}:/usr/bin:/bin` } });
    // A connection the holder accepts on its first slot, whose line the case does not wait for.
    await until(
      () =>
        new Promise<true | undefined>((resolve) => {
          const socket = createConnection({ port: port + 1, host: "127.0.0.1" });
          socket.on("connect", () => {
            socket.destroy();
            resolve(true);
          });
          socket.on("error", () => resolve(undefined));
        }),
    );
    const second = launch(UNIT, { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    const waiting = expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE));
    expect([second.said(), marked("b.started")]).toEqual([[waiting], false]);
    writeFileSync(join(out, "a.go"), "");
    expect(await first.exit).toEqual({ code: 0, signal: null });
    await until(() => (marked("b.started") ? true : undefined));
    expect(second.said()).toEqual([waiting, expect.stringMatching(starts("--project pty"))]);
    writeFileSync(join(out, "b.go"), "");
    expect(await second.exit).toEqual({ code: 0, signal: null });
    expect(first.said()).toEqual([]);
  });

  it.skipIf(!ROOM)("starts when the holder is killed, whatever the holder left running", async () => {
    const { out, dist, port, marked } = await runs();
    const first = launch(UNIT, { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    first.child.kill("SIGKILL");
    expect(await first.exit).toEqual({ code: null, signal: "SIGKILL" });
    await until(() => (marked("b.started") ? true : undefined));
    // The first run's vitest still runs.
    const firstVitest = Number(readFileSync(join(out, "a.pid"), "utf8"));
    expect([marked("a.ended"), process.kill(firstVitest, 0)]).toEqual([false, true]);
    expect(second.said()).toEqual([expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE)), expect.stringMatching(starts("--project pty"))]);
    writeFileSync(join(out, "a.go"), "");
    writeFileSync(join(out, "b.go"), "");
    await until(() => (marked("a.ended") ? true : undefined));
    expect(await second.exit).toEqual({ code: 0, signal: null });
  });

  it.skipIf(!ROOM)("ends vitest before the slots free, at a signal the launcher reads", async () => {
    for (const signal of ["SIGTERM", "SIGHUP"] as const) {
      const { out, dist, port, marked } = await runs();
      // The first run's folder is made in a folder of the case's own.
      const temporary = folder();
      const first = launch(UNIT, { port, dist, out, mark: "a", env: { TMPDIR: temporary } });
      await until(() => (marked("a.started") ? true : undefined));
      // The second run's vitest marks whether the first's had ended when it started.
      const second = launch(UNIT, { port, dist, out, mark: "b", env: { AFTER: "a.ended" } });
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

  it.skipIf(!ROOM)("of the runs that wait, the one that holds the turn names the holder of the slots, the other names it, and each takes the slots in turn", async () => {
    const { out, dist, port, marked } = await runs();
    const shard = { a: "--project pty --shard=1/3", b: "--project pty --shard=2/3", c: "--project pty --shard=3/3" };
    const holder = launch([...UNIT, "--shard=1/3"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const waiting = { b: launch([...UNIT, "--shard=2/3"], { port, dist, out, mark: "b" }), c: launch([...UNIT, "--shard=3/3"], { port, dist, out, mark: "c" }) };
    await until(() => (waiting.b.said().length > 0 && waiting.c.said().length > 0 ? true : undefined));
    const next = waitsForSlots(shard.b, WHOLE, shard.a, WHOLE).test(waiting.b.said()[0] ?? "") ? "b" : "c";
    const last = next === "b" ? "c" : "b";
    expect([waiting[next].said(), waiting[last].said()]).toEqual([[expect.stringMatching(waitsForSlots(shard[next], WHOLE, shard.a, WHOLE))], [expect.stringMatching(waits(shard[last], shard[next]))]]);
    writeFileSync(join(out, "a.go"), "");
    expect(await holder.exit).toEqual({ code: 0, signal: null });
    await until(() => (marked(`${next}.started`) ? true : undefined));
    await until(() => (waiting[last].said().length > 1 ? true : undefined));
    expect([marked(`${last}.started`), waiting[last].said()]).toEqual([false, [expect.stringMatching(waits(shard[last], shard[next])), expect.stringMatching(waitsForSlots(shard[last], WHOLE, shard[next], WHOLE))]]);
    writeFileSync(join(out, `${next}.go`), "");
    await until(() => (marked(`${last}.started`) ? true : undefined));
    expect(waiting[next].said()).toEqual([expect.stringMatching(waitsForSlots(shard[next], WHOLE, shard.a, WHOLE)), expect.stringMatching(starts(shard[next]))]);
    expect(waiting[last].said()).toEqual([expect.stringMatching(waits(shard[last], shard[next])), expect.stringMatching(waitsForSlots(shard[last], WHOLE, shard[next], WHOLE)), expect.stringMatching(starts(shard[last]))]);
    writeFileSync(join(out, `${last}.go`), "");
    expect([await waiting.b.exit, await waiting.c.exit]).toEqual([
      { code: 0, signal: null },
      { code: 0, signal: null },
    ]);
  });

  it.skipIf(!ROOM)("leaves nothing where a waiting run is ended", async () => {
    const { out, dist, port, marked } = await runs();
    const holder = launch(UNIT, { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    // An interrupt from the terminal, and a caller's end, each end a run that waits, and its run's folder, made before the wait in a folder of the case's own, is gone.
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      const temporary = folder();
      const waiter = launch(UNIT, { port, dist, out, mark: `b-${signal}`, env: { TMPDIR: temporary } });
      await until(() => (waiter.said().length > 0 ? true : undefined));
      waiter.child.kill(signal);
      expect(await waiter.exit, signal).toEqual({ code: null, signal });
      expect([signal, marked(`b-${signal}.started`), readdirSync(temporary)]).toEqual([signal, false, []]);
    }
    writeFileSync(join(out, "a.go"), "");
    expect(await holder.exit).toEqual({ code: 0, signal: null });
    // The turn's port and every slot are free, and a run that starts now holds its slots at once and says nothing.
    await free(...Array.from({ length: CORES + 1 }, (_, at) => port + at));
    const after = launch(["--all"], { port, dist, out, mark: "c" });
    await until(() => (marked("c.started") ? true : undefined));
    writeFileSync(join(out, "c.go"), "");
    expect(await after.exit).toEqual({ code: 0, signal: null });
    expect(after.said()).toEqual([]);
  });

  it("frees the turn and the slots where vitest cannot be started", async () => {
    const { out, port } = await runs();
    // An Electron that is not there, and a folder of the case's own for the run's folder.
    const nothing = folder();
    const temporary = folder();
    const run = launch(["--all"], { port, dist: nothing, out, mark: "a", env: { TMPDIR: temporary } });
    expect(await run.exit).toEqual({ code: 1, signal: null });
    expect([readdirSync(temporary), run.said()]).toEqual([[], []]);
    await free(...Array.from({ length: ALL + 1 }, (_, at) => port + at));
  });
});
