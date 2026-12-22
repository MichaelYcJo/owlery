// layer: app
// The built chain command, `chain.js` of the run's own build, ended by a real
// interrupt, `SIGTERM` or `SIGHUP`: the entry (`src/daemon/chain-main.ts`)
// hands the process's signals to `gate` and to `run`, so `gate` while its
// check's command runs, and `run` while it waits for its turn on the
// machine, remove the run's folder and end by the same signal. What each
// does at a signal is held in `chain-command-gate-folders.test.ts` and
// `heavy-run-command.test.ts`, over a target that stands in for the process,
// so the cases here show that the entry makes that hand, and pin none of the
// words the command says. Each signal a case sends goes through the handle of
// the program the case started, and each of the three goes out only once the
// case has read the state the signal is to meet. No case starts the app, a
// daemon or an agent.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { END_SIGNALS, type EndSignal } from "../src/daemon/chain-command-signals";
import { GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { MachineTurns } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { cleanups, read } from "./chain-command-cases";
import { commandOn } from "./chain-command-run";
import { clean, givenRound } from "./chain-roles";
import { write } from "./chain-work-item";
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
  /** Sends the program the signal through its handle and gives how it ended; where the program has ended already it sends nothing and fails as `meets` does. */
  endedBy(signal: EndSignal): Promise<End>;
}

/**
 * Starts the built chain command with `args` in the command's repository, on
 * the suite's binary as Node, with the case's own home and run folder and
 * `out` as `OUT`. `prefix` is how the name of the run's folder it makes
 * begins. The cleanup ends the program through its handle where it still
 * runs, and then removes the folder the program made where it still stands.
 */
function started(on: Awaited<ReturnType<typeof commandOn>>, args: string[], prefix: string, out: string): Started {
  // A folder a dead process of the same id left is not the program's.
  const before = new Set(readdirSync(RUN_FOLDERS));
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1", HOME: on.folder, OWLERY_RUN_DIR: on.runDir, OWLERY_BASE: "main", OUT: out };
  const child: ChildProcess = spawn(process.execPath, [join(runAppDist(), "chain.js"), ...args], { cwd: on.repo, env, stdio: ["ignore", "pipe", "pipe"] });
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
  return {
    folder,
    meets: (find, what) =>
      until(async () => {
        if (gone()) throw await early();
        return find();
      }, what, { read: () => printed }),
    endedBy: async (signal) => {
      if (gone()) throw await early();
      child.kill(signal);
      return until(() => end, `the end of \`${args.join(" ")}\` at ${signal}`, { read: () => printed });
    },
  };
}

/** Whether a process of this id stands in the machine's `ps`, which sends it no signal. */
const listed = (pid: string): boolean => spawnSync("ps", ["-o", "pid=", "-p", pid]).status === 0;

describe("the built chain command at a real signal", () => {
  it("ends the check's command of `gate`, removes the run's folder and ends by the same signal, at an interrupt, `SIGTERM` and `SIGHUP` (S1)", async () => {
    const on = await commandOn(cleanups, { gate: 'echo $$ > "$OUT.shell"; while [ -d "$HOME" ]; do sleep 0.05; done' });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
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
});
