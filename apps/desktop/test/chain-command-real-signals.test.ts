// layer: app
// The built chain command, `chain.js` of the run's own build, ended by a real
// interrupt, `SIGTERM` or `SIGHUP`: the entry (`src/daemon/chain-main.ts`)
// hands the process's signals to `gate` and to `run`, so `gate` while its
// check's command runs, and `run` while it waits for its turn on the
// machine, remove the run's folder and end by the same signal. What each
// does at a signal is held in `chain-command-gate-folders.test.ts` and
// `heavy-run-command.test.ts`, over a target that stands in for the process,
// so the cases of both show that the entry makes that hand, and pin none of
// the words the command says. The others hold what a person at the pane
// meets where the check's command left processes: what became of each is
// said before `gate` ends by the signal, a second signal ends it at once, and
// neither an error output nobody reads any more nor a terminal that sends its
// whole process group the signal stops any of it (#1773). Each signal a case
// sends goes through the handle of the program the case started, or, where it
// stands for a terminal's, to the process group that program leads, and goes
// out only once the case has read the state the signal is to meet. No case
// starts the app, a daemon or an agent.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { END_SIGNALS, type EndSignal, signalEndSays } from "../src/daemon/chain-command-signals";
import { GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { MachineTurns } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { cleanups, read } from "./chain-command-cases";
import { commandOn } from "./chain-command-run";
import { clean, givenRound } from "./chain-roles";
import { write } from "./chain-work-item";
import { LEAVES_DEAF, LEFT_AGES, LEFT_TIMES, escaped, leaves, leavesHeld, leftPid } from "./left-processes";
import { runAppDist } from "./run-app";
import { until } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The real path of the folder the built command makes each run's folder in. */
const RUN_FOLDERS = realpathSync(GATE_FOLDER_PARENT);

/** How a program ended: its exit code, or the signal that ended it. */
interface End {
  code: number | null;
  by: NodeJS.Signals | null;
}

/** The built chain command as a case started it. */
interface Started {
  /** The run's folder the program made, once it stands. */
  folder(): string | undefined;
  /** Waits for a state the signal is to meet, and fails at once, with the program's exit and what it printed, where the program ends first. */
  meets<T>(find: () => T | undefined, what: string): Promise<T>;
  /** Sends the program the signal through its handle; where the program has ended already it sends nothing and fails as `meets` does. */
  send(signal: EndSignal): Promise<void>;
  /** Sends the program the signal as `send` does and gives how it ended. */
  endedBy(signal: EndSignal): Promise<End>;
  /** Sends the signal to the process group the program leads, as a terminal does, and gives how the program ended. Only a program started with `held` leads one. */
  groupEndedBy(signal: EndSignal): Promise<End>;
  /** What the program has printed on its two outputs. */
  printed(): string;
  /** Closes the reader of the program's error output, as a closed pane does. */
  unread(): Promise<void>;
}

/** Writes into `out` the module that has the program's reading in place `held` go on until a signal, as `started` states, and gives its path. */
function holding(out: string, held: number): string {
  const file = join(out, "holding.cjs");
  const line = ': > "$OUT/reading"; while [ -d "$OUT" ]; do sleep 0.05; done';
  writeFileSync(
    file,
    `const { prototype } = require("node:child_process").ChildProcess;
const real = prototype.spawn;
let count = 0;
prototype.spawn = function (options) {
  if (options.file === "/bin/ps" && options.args[1].startsWith("-axww") && ++count === ${String(held)}) {
    return real.call(this, { ...options, file: "/bin/sh", args: ["/bin/sh", "-c", ${JSON.stringify(line)}], envPairs: [...options.envPairs, "OUT=" + process.env.OUT] });
  }
  return real.call(this, options);
};
`,
  );
  return file;
}

/**
 * Starts the built chain command with `args` in the command's repository, on
 * the suite's binary as Node, with the case's own home and run folder and
 * `out` as `OUT`. `prefix` is how the name of the run's folder it makes
 * begins. The cleanup ends the program through its handle where it still
 * runs, and then removes the folder the program made where it still stands.
 * Where `held` is given, the program leads a process group of its own, and
 * the `/bin/ps` it starts in place `held`, from 1, among its readings of all
 * processes for what a run left is a stand-in that writes `<out>/reading`
 * and goes on until a signal ends it or `out` is gone.
 */
function started(on: Awaited<ReturnType<typeof commandOn>>, args: string[], prefix: string, out: string, held?: number): Started {
  // A folder a dead process of the same id left is not the program's.
  const before = new Set(readdirSync(RUN_FOLDERS));
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1", HOME: on.folder, OWLERY_RUN_DIR: on.runDir, OWLERY_BASE: "main", OUT: out };
  const preload = held === undefined ? [] : ["-r", holding(out, held)];
  const child: ChildProcess = spawn(process.execPath, [...preload, join(runAppDist(), "chain.js"), ...args], { cwd: on.repo, env, stdio: ["ignore", "pipe", "pipe"], detached: held !== undefined });
  let printed = "";
  for (const stream of [child.stdout, child.stderr]) stream?.setEncoding("utf8").on("data", (text: string) => (printed += text));
  child.once("error", (error) => (printed += error.message));
  let end: End | undefined;
  const closed = new Promise<End>((resolve) => {
    child.once("close", (code, by) => {
      end = { code, by };
      resolve(end);
    });
  });
  const gone = (): boolean => child.exitCode !== null || child.signalCode !== null || end !== undefined;
  const early = async (): Promise<Error> => new Error(`\`${args.join(" ")}\` ended before its signal was sent, with ${JSON.stringify(await closed)}, and printed: ${printed}`);
  const made = new RegExp(`^${prefix}${String(child.pid)}-[A-Za-z0-9]{6}$`, "u");
  const folder = (): string | undefined => {
    const name = readdirSync(RUN_FOLDERS).find((each) => made.test(each) && !before.has(each));
    return name === undefined ? undefined : join(RUN_FOLDERS, name);
  };
  cleanups.push(async () => {
    if (!gone()) child.kill("SIGKILL");
    await closed;
    const left = folder();
    if (left !== undefined) rmSync(left, { recursive: true, force: true });
  });
  const send = async (signal: EndSignal): Promise<void> => {
    if (gone()) throw await early();
    child.kill(signal);
  };
  const ended = (signal: EndSignal): Promise<End> => until(() => end, `the end of \`${args.join(" ")}\` at ${signal}`, { read: () => printed });
  return {
    folder,
    send,
    groupEndedBy: async (signal) => {
      if (gone()) throw await early();
      if (held === undefined || child.pid === undefined) throw new Error("the program leads no process group of its own");
      process.kill(-child.pid, signal);
      return ended(signal);
    },
    printed: () => printed,
    unread: () =>
      new Promise((resolve) => {
        child.stderr?.once("close", () => resolve());
        child.stderr?.destroy();
      }),
    meets: (find, what) =>
      until(async () => {
        if (gone()) throw await early();
        return find();
      }, what, { read: () => printed }),
    endedBy: async (signal) => {
      await send(signal);
      return ended(signal);
    },
  };
}

/** Whether a process of this id stands in the machine's `ps`, which sends it no signal. */
const listed = (pid: string): boolean => spawnSync("ps", ["-o", "pid=", "-p", pid]).status === 0;

/** Starts `gate` in a repository whose records owe the broad gate, over a check's command that leaves a process that goes on at `SIGTERM` in the group of its shell and a detached Node process with a child, and that goes on until a signal. It gives the program and the run's folder once the command left them, with their ids. */
async function leavingGate(): Promise<{ gate: Started; folder: string; deaf: string; held: string; child: string }> {
  const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-signal-case-")));
  cleanups.push(() => rmSync(out, { recursive: true, force: true }));
  const on = await commandOn(cleanups, { gate: `${LEAVES_DEAF}; ${leavesHeld(out)}; : > "$OUT/left"; while [ -d "$OUT" ]; do sleep 0.05; done` });
  await owesGate(on);
  const gate = started(on, ["gate"], GATE_FOLDER_PREFIX, out);
  await gate.meets(() => (existsSync(join(out, "left")) ? true : undefined), "the processes the check's command leaves");
  const folder = await gate.meets(gate.folder, "the run's folder");
  const [deaf, held, child] = ["deaf", "held", "child"].map((name) => leftPid(out, name));
  return { gate, folder, deaf: deaf!, held: held!, child: child! };
}

/** Records round 1 with no finding, so the records owe the broad gate. */
async function owesGate(on: Awaited<ReturnType<typeof commandOn>>): Promise<void> {
  await on.said(["start"]);
  const round = await on.said(["owed"]);
  await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
}

describe("the built chain command at a real signal", () => {
  it("ends the check's command of `gate`, removes the run's folder and ends by the same signal, at an interrupt, `SIGTERM` and `SIGHUP` (S1)", async () => {
    const on = await commandOn(cleanups, { gate: 'echo $$ > "$OUT.shell"; while [ -d "$HOME" ]; do sleep 0.05; done' });
    await owesGate(on);
    for (const signal of END_SIGNALS) {
      const out = join(on.folder, signal);
      const gate = started(on, ["gate"], GATE_FOLDER_PREFIX, out);
      const shell = await gate.meets(() => (existsSync(`${out}.shell`) && readFileSync(`${out}.shell`, "utf8").endsWith("\n") ? readFileSync(`${out}.shell`, "utf8").trim() : undefined), "the id the check's command writes");
      const folder = await gate.meets(gate.folder, "the run's folder");
      expect(listed(shell), signal).toBe(true);
      const end = await gate.endedBy(signal);
      expect({ ...end, commandRuns: listed(shell), folderStands: existsSync(folder) }, signal).toEqual({ code: null, by: signal, commandRuns: false, folderStands: false });
    }
  });

  it("removes the run's folder of `run` while it waits for its turn on the machine and ends by the same signal, and never runs the heavy command, at an interrupt, `SIGTERM` and `SIGHUP` (S2)", async () => {
    const on = await commandOn(cleanups);
    write(on.repo, "agentory/config.json", JSON.stringify({ "Heavy commands": { test: ': > "$OUT.ran"' } }));
    // The case's own turn holds the machine's one place, so the giver keeps the program's ask waiting.
    const turns = new MachineTurns({ limit: 1 });
    turns.ask({ folder: on.repo, name: "hold", place: "outside" });
    const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: null }));
    cleanups.push(() => server.close());
    const waiting = (): boolean => turns.queue().some(({ name, state }) => name === "test" && state === "waiting");
    for (const signal of END_SIGNALS) {
      const out = join(on.folder, signal);
      const run = started(on, ["run", "test"], HEAVY_FOLDER_PREFIX, out);
      await run.meets(() => (waiting() ? true : undefined), "the ask the turn's giver holds");
      const folder = await run.meets(run.folder, "the run's folder");
      const end = await run.endedBy(signal);
      expect({ ...end, commandRan: existsSync(`${out}.ran`), folderStands: existsSync(folder) }, signal).toEqual({ code: null, by: signal, commandRan: false, folderStands: false });
      // The next program's ask is read only once this one's has left the giver.
      await until(() => (waiting() ? undefined : true), "the ended program's ask to leave the giver", { read: () => turns.queue() });
    }
  });

  it("ends the processes the check's command of `gate` left, a detached one among them, and says what became of each after the line of the signal and before it ends by that signal (S4 of #1773)", async () => {
    const { gate, folder, deaf, held, child } = await leavingGate();
    expect(await gate.endedBy("SIGINT")).toEqual({ code: null, by: "SIGINT" });
    const lines = gate.printed().split("\n");
    const at = lines.indexOf(signalEndSays("SIGINT"));
    const left = lines.findIndex((line) => line.startsWith("Once its command had ended, the run left 3 processes running: "));
    expect([at >= 0, left > at], gate.printed()).toEqual([true, true]);
    for (const pid of [held, child]) expect(lines[left]).toMatch(new RegExp(`\\(pid ${pid}, running for ${LEFT_TIMES}`, "u"));
    expect(lines[left]).toMatch(new RegExp(`\\(pid ${deaf}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\)`, "u"));
    expect({ running: [deaf, held, child].filter(listed), folderStands: existsSync(folder) }).toEqual({ running: [], folderStands: false });
  });

  it("ends `gate` at once at a second signal while it waits for a process that goes on at `SIGTERM`, once it has said each process it ended by then, and leaves the folder and that process (S7c, S10 of #1773)", async () => {
    const { gate, folder, deaf, held, child } = await leavingGate();
    await gate.send("SIGTERM");
    // The wait after `SIGTERM` lasts 2 s, and the process that goes on holds it open.
    await gate.meets(() => (listed(held) ? undefined : true), "the end of the detached process");
    expect(await gate.endedBy("SIGHUP")).toEqual({ code: null, by: "SIGHUP" });
    const printed = gate.printed();
    expect(printed).toContain(`${signalEndSays("SIGTERM")}\n`);
    const [sending = ""] = printed.split("\n").filter((line) => line.startsWith("Owlery sends SIGTERM to 3 processes the run left: "));
    for (const pid of [deaf, held, child]) expect(sending).toMatch(new RegExp(`\\(pid ${pid}, running for ${LEFT_AGES}\\)`, "u"));
    expect(printed).not.toMatch(new RegExp(escaped("Once its command had ended"), "u"));
    expect({ deafRuns: listed(deaf), folderStands: existsSync(folder) }).toEqual({ deafRuns: true, folderStands: true });
  });

  it("ends the processes the check's command of `gate` left, removes the run's folder and ends by the signal where nobody reads its error output any more (S9 of #1773)", async () => {
    const { gate, folder, deaf, held, child } = await leavingGate();
    await gate.unread();
    const end = await gate.endedBy("SIGHUP");
    expect({ ...end, running: [deaf, held, child].filter(listed), folderStands: existsSync(folder) }).toEqual({ code: null, by: "SIGHUP", running: [], folderStands: false });
  });

  it("ends what the check's command of `gate` left where a terminal sends its whole process group an interrupt or its hang-up while the ending reads the processes, at each of those readings, and says what became of each (S7 of #1773)", async () => {
    const on = await commandOn(cleanups, { gate: `${leaves("plain")}; ${LEAVES_DEAF}; exit 3` });
    await owesGate(on);
    // The readings: at the run's end, two before `SIGTERM`, the environments and the processes, and two before `SIGKILL`. The runs commit nothing, so they go side by side in one repository.
    await Promise.all(
      [1, 2, 3, 4, 5].map(async (held) => {
        const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-signal-case-")));
        cleanups.push(() => rmSync(out, { recursive: true, force: true }));
        const gate = started(on, ["gate"], GATE_FOLDER_PREFIX, out, held);
        const folder = await gate.meets(gate.folder, "the run's folder");
        await gate.meets(() => (existsSync(join(out, "reading")) ? true : undefined), `reading ${String(held)}`);
        const signal = held % 2 === 0 ? "SIGHUP" : "SIGINT";
        const end = await gate.groupEndedBy(signal);
        const [plain, deaf] = ["plain", "deaf"].map((name) => leftPid(out, name)) as [string, string];
        expect({ ...end, running: [plain, deaf].filter(listed), folderStands: existsSync(folder) }, `reading ${String(held)}: ${gate.printed()}`).toEqual({ code: null, by: signal, running: [], folderStands: false });
        const left = gate.printed().split("\n").filter((line) => line.startsWith("Once its command had ended, the run left 2 processes running: "));
        expect(left).toHaveLength(1);
        expect(left[0]).toMatch(new RegExp(`\\(pid ${plain}, running for ${LEFT_TIMES}.*\\(pid ${deaf}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\)|\\(pid ${deaf}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\).*\\(pid ${plain}, running for ${LEFT_TIMES}`, "u"));
      }),
    );
  });
});
