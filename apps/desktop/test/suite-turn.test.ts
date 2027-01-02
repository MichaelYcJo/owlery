// layer: process
// The machine's slots a run of the launcher `scripts/test-in-electron.mjs`
// takes before it starts vitest, one for each file of the layers `process`,
// `daemon`, `pty` and `app` it runs at once, and every slot for a run that
// measures (`scripts/suite-turn.mjs`). The count a run asks and the slots'
// own arms are calls in the case's process, which stand in
// `apps/desktop/test/suite-turn-slots.test.ts`, but for the calls beside a
// launcher's run in the cases of a turn's port it cannot hold.
// Each case that starts the launcher starts it in a process of its own, with
// a turn's port of the case's own, before the slots and the places of the
// line (`suite-ports.ts#freePorts`), an environment that holds no variable of
// Owlery's but the ones the case names, and a stand-in for Electron in place
// of vitest, which marks its start and waits for the case. Its readings of the
// machine show the case's own processes alone (`left-programs.ts#READS_OWN`).
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createConnection, createServer, type Server, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { appFilesAtOnce, atOnceProblem, filesAtOnce, filesByLayer } from "../scripts/layers.mjs";
import { takeSlots } from "../scripts/suite-turn.mjs";
import { electronAt, NAMES_ITS_RUN } from "./electron-stand-in";
import { copyLauncher } from "./launcher-tree";
import { READS_OWN, stillRuns } from "./left-programs";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";
import { APP_DIR, CORES, cleanups, free, freePorts, lineOn, occupy, starts, takesSpare, until, waits, waitsForNext, waitsForSlots } from "./suite-ports";

const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

/** The slots a run of the layers `process`, `daemon` and `pty` alone asks, the configuration's count of files at once. */
const WHOLE = filesAtOnce(CORES);

/** The slots a run of every file asks, the larger of that count and the built-app files' count, at most the cores. */
const ALL = Math.min(Math.max(WHOLE, appFilesAtOnce(CORES)), CORES);

/** The words of a launcher's run of every file of the layer `pty`, which asks `WHOLE` slots; its sentences call it `--project pty`. */
const UNIT = ["--project", "pty", "--all"];

/** Whether a run of `UNIT` leaves a slot free and two of them do not fit together, as on a machine of three cores or more. */
const ROOM = WHOLE < CORES && 2 * WHOLE > CORES;

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-turn-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/**
 * A folder in which a stand-in for Electron stands where `require("electron")`
 * looks under ELECTRON_OVERRIDE_DIST_PATH. The stand-in is one run of
 * vitest named by `$MARK`. It writes in `$OUT` its process id, the mark of
 * a held turn it was given, the slot wait it was given in `<mark>.wait`, the
 * file of a gate's waits it was given in `<mark>.gate`, `none` where none, a
 * file `<mark>.after` where `$AFTER` names a file that stands at its start,
 * and then `<mark>.started`. It waits until
 * `<mark>.go` stands or `$OUT` is gone, writes `<mark>.ended` and exits with
 * `$STATUS`. At `SIGTERM` or `SIGHUP` it writes `<mark>.signalled`, waits
 * for `<mark>.letgo` in the same way, writes `<mark>.ended` and exits with 7.
 */
function electronStandIn(): string {
  return electronAt(
    folder(),
    [
      NAMES_ITS_RUN,
      'mark="$OUT/$MARK"',
      'echo $$ > "$mark.pid"',
      `printf '%s' "\${OWLERY_TEST_TURN-}" > "$mark.turn"`,
      `printf '%s' "\${OWLERY_TEST_SLOT_WAIT_MS-}" > "$mark.wait"`,
      `printf '%s' "\${OWLERY_GATE_WAITS-none}" > "$mark.gate"`,
      'if [ -n "${AFTER-}" ] && [ -e "$OUT/$AFTER" ]; then : > "$mark.after"; fi',
      `trap '[ -d "$OUT" ] && : > "$mark.signalled"; while [ -d "$OUT" ] && [ ! -e "$mark.letgo" ]; do sleep 0.05; done; [ -d "$OUT" ] && : > "$mark.ended"; exit 7' TERM HUP`,
      ': > "$mark.started"',
      'while [ -d "$OUT" ] && [ ! -e "$mark.go" ]; do sleep 0.05; done',
      '[ -d "$OUT" ] && : > "$mark.ended"',
      'exit "${STATUS:-0}"',
    ].join("\n"),
  );
}

/** This process's environment without a variable of Owlery's, as a plain shell's holds none. */
function plainEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_")));
}

type Launched = { child: ChildProcess; said: () => string[]; exit: Promise<{ code: number | null; signal: NodeJS.Signals | null }> };

/** Starts the launcher `launcher` with `words` in `cwd`, on the turn's port `port`, with the stand-in of `dist` as Electron, `$OUT` and `$MARK`, a stand-in for `ioreg` that prints nothing, so what the launcher says does not turn on whether this Mac's screen is locked (`screen-lock.test.ts`), and the variables of `env`. A launcher still running at the case's end is killed. */
function launch(words: string[], { port, dist, out, mark, env = {}, launcher = LAUNCHER, cwd = APP_DIR }: { port: number | string; dist: string; out: string; mark: string; env?: NodeJS.ProcessEnv; launcher?: string; cwd?: string }): Launched {
  const hook = join(folder(), "reads-own.cjs");
  writeFileSync(hook, READS_OWN);
  const unread = folder();
  standIn(join(unread, "ioreg"), "exit 1");
  const child = spawn(process.execPath, ["--require", hook, launcher, ...words], {
    cwd,
    env: { ...plainEnvironment(), PATH: `${unread}:${process.env.PATH ?? ""}`, ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN_PORT: String(port), OUT: out, MARK: mark, ...env },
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

/** A world of launcher runs: a folder `$OUT`, the stand-in for Electron, and a turn's port of the case's own, with free ports after it for each of the machine's slots and each place of the line. */
async function runs(): Promise<{ out: string; dist: string; port: number; marked: (name: string) => boolean }> {
  const out = folder();
  return { out, dist: electronStandIn(), port: await freePorts(CORES), marked: (name) => existsSync(join(out, name)) };
}

/** The process ids of the runs that hold each slot after the turn's port `port`, with undefined for a free one. */
const holdersOf = (port: number): Promise<(number | undefined)[]> => Promise.all(Array.from({ length: CORES }, (_, at) => lineOn(port + 1 + at).then((line) => (line as { pid: number }).pid, () => undefined)));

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

  it("takes no slot and no place in the line for a run of `logic` files alone, with a filter or a bail written as two words too (R12, S1 of #581)", async () => {
    const { out, dist, port, marked } = await runs();
    const held = await occupy(port);
    // A run that took a place would ask every other one who stands there.
    const place = await occupy(port + CORES + 2);
    const [logic = ""] = filesByLayer(APP_DIR).logic;
    for (const [mark, words] of [["a", [logic]], ["b", [logic, "--bail", "1"]], ["c", ["-t", "a case", logic]]] as const) {
      const run = launch([...words], { port, dist, out, mark });
      await until(() => (marked(`${mark}.started`) ? true : undefined));
      expect([words, held.connections(), place.connections(), run.said()]).toEqual([words, 0, 0, []]);
      writeFileSync(join(out, `${mark}.go`), "");
      expect(await run.exit).toEqual({ code: 0, signal: null });
    }
  });

  it("leaves a tree with an unnamed layer to vitest, and starts it in a tree that holds no vitest's reader for the words beside `--all` (S4 of #581)", async () => {
    const { out, dist, port, marked } = await runs();
    // The launcher of a tree whose one test file names no layer.
    const tree = folder();
    const launcher = copyLauncher(join(tree, "scripts"), __filename);
    mkdirSync(join(tree, "test"));
    writeFileSync(join(tree, "test", "unnamed.test.ts"), "export {};\n");
    mkdirSync(join(tree, "node_modules"));
    symlinkSync(join(APP_DIR, "node_modules", "electron"), join(tree, "node_modules", "electron"));
    const held = await occupy(port);
    for (const [mark, words] of [["a", ["--all"]], ["b", ["--all", "unnamed"]]] as const) {
      const run = launch([...words], { port, dist, out, mark, launcher, cwd: tree });
      await until(() => (marked(`${mark}.started`) ? true : undefined));
      expect([words, held.connections(), run.said()]).toEqual([words, 0, []]);
      writeFileSync(join(out, `${mark}.go`), "");
      expect(await run.exit).toEqual({ code: 0, signal: null });
    }
  });

  it("takes no slot and no place in the line inside a run (R12)", async () => {
    const { out, dist, port, marked } = await runs();
    const held = await occupy(port);
    const place = await occupy(port + CORES + 2);
    const run = launch(["--all"], { port, dist, out, mark: "a", env: { OWLERY_TEST_TURN: "held" } });
    await until(() => (marked("a.started") ? true : undefined));
    expect([held.connections(), place.connections(), run.said()]).toEqual([0, 0, []]);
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

  it("tells the gate it runs in how long it waited for its slots, and hands the gate's file to no program it starts, so a launcher a case starts tells nothing (S16 of #2224)", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const holder = await takeSlots({ port, slots: CORES, asked: CORES, holder: { pid: process.pid, folder: APP_DIR, words: ["a holder"] }, say: () => {} });
    cleanups.push(holder.release);
    const waits = join(out, "waits");
    const run = launch([pty], { port, dist, out, mark: "a", env: { OWLERY_GATE_WAITS: waits } });
    await until(() => (run.said().length > 0 ? true : undefined));
    const seen = Date.now();
    holder.release();
    await until(() => (marked("a.started") ? true : undefined));
    const lines = readFileSync(waits, "utf8").split("\n").slice(0, -1).map((line) => line.split(" ").map(Number));
    // The wait had begun when the launcher said so, and it ended after the slots were let go.
    expect([lines[0]?.[0], lines.at(-1)?.[1]]).toEqual([expect.toSatisfy((from: number) => from <= seen), expect.toSatisfy((to: number) => to >= seen)]);
    expect(readFileSync(join(out, "a.gate"), "utf8")).toBe("none");
    writeFileSync(join(out, "a.go"), "");
    expect(await run.exit).toEqual({ code: 0, signal: null });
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
    const port = await freePorts(1);
    const refused = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/pty.test.ts"] }, say: (line) => said.push(line), listen: (server) => server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" })) });
    expect([refused.held, said]).toEqual([0, [`test/pty.test.ts has no place in the line of the runs that wait for the machine: port ${port + 2} could not be bound (EACCES).`, `test/pty.test.ts starts without the machine's slots: port ${port} could not be bound (EACCES).`]]);
  });

  it("holds its slots where another program holds the turn's port (R13, S33 of #2170)", async () => {
    const { out, dist, port, marked } = await runs();
    const other = await occupy(port, (socket) => socket.write("hello\n"));
    const run = launch(["--all"], { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    expect([run.said(), await lineOn(port + 1)]).toEqual([[], expect.objectContaining({ pid: run.child.pid })]);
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
      const own = await freePorts(1);
      const program = await occupy(own, answer);
      const said: string[] = [];
      const taken = await takeSlots({ port: own, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300 });
      cleanups.push(taken.release);
      expect([kind, taken.held, said], kind).toEqual([kind, 1, []]);
      await program.close();
    }
    // A turn's port whose bind is refused as held while nothing listens on it, so each connection is refused.
    const empty = await freePorts(1);
    const said: string[] = [];
    const listen = (server: Server, at: number): void => {
      if (at === empty) server.emit("error", Object.assign(new Error("address in use"), { code: "EADDRINUSE" }));
      else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const taken = await takeSlots({ port: empty, slots: 1, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300, listen });
    cleanups.push(taken.release);
    expect([taken.held, said]).toEqual([1, []]);
  });

  it.skipIf(!ROOM)("starts a run of one file beside a run of the layer's every file, and a second such run says which run holds the slots it waits for, waits, and starts once enough are free (R10)", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const whole = launch(UNIT, { port, dist, out, mark: "a", env: { STATUS: "3" } });
    await until(() => (marked("a.started") ? true : undefined));
    const one = launch([pty], { port, dist, out, mark: "b" });
    await until(() => (marked("b.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "c", env: { STATUS: "4" } });
    await until(() => (second.said().length > 0 ? true : undefined));
    // It can start without the end of the run of one file, so it does not wait for that one.
    const waiting = [expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE))];
    expect([one.said(), second.said(), marked("c.started")]).toEqual([[], waiting, false]);
    writeFileSync(join(out, "a.go"), "");
    expect(await whole.exit).toEqual({ code: 3, signal: null });
    await until(() => (marked("c.started") ? true : undefined));
    expect(second.said()).toEqual([...waiting, expect.stringMatching(starts("--project pty"))]);
    writeFileSync(join(out, "b.go"), "");
    writeFileSync(join(out, "c.go"), "");
    expect([await one.exit, await second.exit, whole.said()]).toEqual([{ code: 0, signal: null }, { code: 4, signal: null }, []]);
  });

  it.skipIf(!ROOM)("holds the turn while it waits for many slots, and a later run of one file starts beside it on a slot it does not need, says so, and where it is killed leaves the slot to the next, while the first takes its own once they free (R11, S8 and S13 of #2223)", async () => {
    const { out, dist, port, marked } = await runs();
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const first = launch(UNIT, { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    const killed = launch([pty], { port, dist, out, mark: "k" });
    await until(() => (marked("k.started") ? true : undefined));
    expect([second.said(), killed.said(), marked("b.started")]).toEqual([[expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE))], [takesSpare(pty, 1, "--project pty")], false]);
    const slot = await until(async () => ((await holdersOf(port)).indexOf(killed.child.pid) + 1 || undefined));
    killed.child.kill("SIGKILL");
    expect(await killed.exit).toEqual({ code: null, signal: "SIGKILL" });
    const later = launch([pty], { port, dist, out, mark: "c" });
    await until(() => (marked("c.started") ? true : undefined));
    expect([(await holdersOf(port))[slot - 1], marked("b.started")]).toEqual([later.child.pid, false]);
    writeFileSync(join(out, "a.go"), "");
    await until(() => (marked("b.started") ? true : undefined));
    const holders = await holdersOf(port);
    expect([holders.filter((pid) => pid === second.child.pid).length, holders.filter((pid) => pid === later.child.pid).length]).toEqual([WHOLE, 1]);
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
    // The waiter may have met the holder before it took its slots: in the line, or while it held the turn.
    const behind = [waits("--project pty", "--project pty"), waitsForNext("--project pty", "--project pty")];
    const said = both[waiter].said();
    expect([both[holder].said(), said.at(-1), said.slice(0, -1).every((line) => behind.some((sentence) => sentence.test(line))), said.length <= 2, marked(`${waiter}.started`)]).toEqual([[], expect.stringMatching(slotsLine), true, true, false]);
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

  it.skipIf(!ROOM)("starts when the holder is killed, once the vitest the holder left running has ended (S23 of #2109)", async () => {
    const { out, dist, port, marked } = await runs();
    const first = launch(UNIT, { port, dist, out, mark: "a" });
    await until(() => (marked("a.started") ? true : undefined));
    const second = launch(UNIT, { port, dist, out, mark: "b" });
    await until(() => (second.said().length > 0 ? true : undefined));
    first.child.kill("SIGKILL");
    expect(await first.exit).toEqual({ code: null, signal: "SIGKILL" });
    await until(() => (marked("b.started") ? true : undefined));
    // The second launcher ended it, and so it did not end by itself.
    expect([marked("a.ended"), stillRuns(Number(readFileSync(join(out, "a.pid"), "utf8")))]).toEqual([false, false]);
    expect(second.said().filter((line) => !line.includes("whose launcher was killed"))).toEqual([expect.stringMatching(waitsForSlots("--project pty", WHOLE, "--project pty", WHOLE)), expect.stringMatching(starts("--project pty"))]);
    writeFileSync(join(out, "b.go"), "");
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

  it.skipIf(!ROOM)("starts the runs that wait in the order they began to, each says how many stand before it, and one that is killed or ended while it waits holds nobody up (#2105)", async () => {
    const { out, dist, port, marked } = await runs();
    const shard = (name: string): string => `--project pty --shard=${name.charCodeAt(0) - 96}/6`;
    const start = (name: string): Launched => launch([...UNIT, shard(name).slice("--project pty ".length)], { port, dist, out, mark: name });
    const holder = start("a");
    await until(() => (marked("a.started") ? true : undefined));
    // Each begins to wait once the one before it has said that it does. The first of them holds the turn while it waits for the slots, and the others stand in the line.
    const waiting: Record<string, Launched> = {};
    for (const name of ["b", "c", "d", "e", "f"]) {
      const run = start(name);
      waiting[name] = run;
      await until(() => (run.said().length > 0 ? true : undefined));
    }
    const said = (name: string): string[] | undefined => waiting[name]?.said();
    expect(["b", "c", "d", "e", "f"].map(said)).toEqual([[expect.stringMatching(waitsForSlots(shard("b"), WHOLE, shard("a"), WHOLE))], ...["c", "d", "e", "f"].map((name, at) => [expect.stringMatching(waits(shard(name), shard("b"), at + 1))])]);
    for (const [name, signal] of [["c", "SIGKILL"], ["e", "SIGTERM"]] as const) {
      waiting[name]?.child.kill(signal);
      expect(await waiting[name]?.exit).toEqual({ code: null, signal });
    }
    writeFileSync(join(out, "a.go"), "");
    expect(await holder.exit).toEqual({ code: 0, signal: null });
    const left = ["b", "d", "f"];
    for (const [at, name] of left.entries()) {
      const later = left.slice(at + 1);
      await until(() => ([name, ...later].some((each) => marked(`${each}.started`)) ? true : undefined));
      // The next run takes the turn and says which run holds its slots, so it stood behind this one until now.
      const [next] = later;
      if (next !== undefined) await until(() => ((said(next)?.length ?? 0) > 1 ? true : undefined));
      expect([name, marked(`${name}.started`), later.map((each) => marked(`${each}.started`))]).toEqual([name, true, later.map(() => false)]);
      if (next !== undefined) expect(said(next)?.[1]).toEqual(expect.stringMatching(waitsForSlots(shard(next), WHOLE, shard(name), WHOLE)));
      writeFileSync(join(out, `${name}.go`), "");
      expect(await waiting[name]?.exit).toEqual({ code: 0, signal: null });
    }
    expect([said("f")?.length, said("f")?.[2]]).toEqual([3, expect.stringMatching(starts(shard("f")))]);
    // No run of the line left a port held.
    await free(...Array.from({ length: CORES + 7 }, (_, at) => port + at));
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
