// layer: logic
// The machine's slots a run of the launcher takes (`scripts/suite-turn.mjs`),
// called in the case's own process: the count a run asks, by the tree's counts
// and by the counts a run that measures names, the port of the turn, and the
// slots' own arms on ports of the loopback address that the
// case listens on itself. The cases that start the launcher stand in
// `apps/desktop/test/suite-turn.test.ts`.
import { realpathSync } from "node:fs";
import { createConnection, createServer, type Server, type Socket } from "node:net";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { readWords } from "../scripts/launcher-words.mjs";
import { TURN_PORT, slotsAsked, takeSlots, turnPort } from "../scripts/suite-turn.mjs";
import { described, until as untilState } from "./waits";

const APP_DIR = realpathSync(join(__dirname, ".."));

/** The machine's slots, one for each core, which a sentence of `waitsForSlots` names where a case gives no count. */
const CORES = availableParallelism();

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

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

describe("the slots a run asks", () => {
  it("asks one slot for each file of `process`, `daemon`, `pty` and `app` its words select, at most the configuration's count for those layers and the machine's cores, and none for files of `logic` alone, whatever option stands beside a file (R9, R12, R14, #581)", async () => {
    const files = filesByLayer(APP_DIR);
    const ask = async (words: string[], cores = 12): Promise<number> => slotsAsked(await readWords(words), files, APP_DIR, APP_DIR, cores);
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
    // Each option with its value, as one word and as two, before the file and after it, changes no slot (S1 of #581).
    const valued = [["-t", "a case"], ["--testNamePattern", "a case"], ["--bail", "1"], ["--reporter", "default"], ["--shard", "1/3"], ["--retry", "2"]].flatMap(([option = "", value = ""]) => [[option, value], [`${option}=${value}`]]);
    const beside = valued.flatMap((option): [string, string[], number][] => [
      ["S1 of #581", [...option, logic], 0],
      ["S1 of #581", [logic, ...option], 0],
      ["S1 of #581", [...option, pty], 1],
      ["S1 of #581", [pty, ...option], 1],
    ]);
    // Words that name another root, configuration or folder of tests may run files the tree's layers do not hold (S3 of #581).
    const elsewhere = ["--root", "-r", "--config", "-c", "--dir"].flatMap((option): [string, string[], number][] => [
      ["S3 of #581", [option, "test", logic], 8],
      ["S3 of #581", [`${option}=test`, logic], 8],
    ]);
    const rows: [string, string[], number][] = [
      ...beside,
      ...elsewhere,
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
      ["S9", ["--", logic], 8],
      // An option that takes no value leaves the word after it a file (S2 of #581).
      ["S2 of #581", ["--watch", logic], 0],
      ["S2 of #581", ["--no-watch", pty], 1],
      ["S2 of #581", ["--coverage", logic], 0],
      // Words vitest's reader refuses, and a file it takes as an option's value (S3 of #581).
      ["S3 of #581", ["--silent", logic], 8],
      ["S3 of #581", ["-u", logic], 8],
      ["S3 of #581", ["--bail", logic], 8],
      ["S3 of #581", ["--dir=test", "--project=app", app], 6],
    ];
    const asked: [string, string[], number][] = [];
    for (const [row, words] of rows) asked.push([row, words, await ask(words)]);
    expect(asked).toEqual(rows);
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
    expect(await Promise.all(cores.map(async ([count]) => [count, await ask(["--project", "pty"], count), await ask([], count)]))).toEqual(cores);
    expect([await ask(["--project=app"], 2), await ask([pty], 1), await ask([pty, processFile], 1)]).toEqual([2, 1, 1]);
    // No path of the tree holds a capital, so a tree of the case's own reads that the path is lowercased too.
    const capital = { logic: ["test/Logic.test.ts"], process: [], daemon: [], pty: ["test/Terminal.test.ts"], app: [] };
    expect([slotsAsked(await readWords(["terminal"]), capital, APP_DIR, APP_DIR, 12), slotsAsked(await readWords(["logic"]), capital, APP_DIR, APP_DIR, 12)]).toEqual([1, 0]);
  });

  it("asks by the counts a run that measures names, the larger where its files are of both groups (A5)", async () => {
    const files = filesByLayer(APP_DIR);
    const [pty = "", other = ""] = files.pty;
    const [app = ""] = files.app;
    const ask = async (words: string[], before: number, appAtOnce: number): Promise<number> => slotsAsked(await readWords(words), files, APP_DIR, APP_DIR, 12, { before, app: appAtOnce });
    expect(await Promise.all([ask([], 5, 2), ask([], 2, 6), ask(["--project", "pty"], 5, 2), ask(["--project=app"], 5, 2), ask([pty, other, app], 1, 1), ask([pty, other, app], 1, 2), ask([], 12, 12)])).toEqual([5, 6, 5, 2, 1, 2, 12]);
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
