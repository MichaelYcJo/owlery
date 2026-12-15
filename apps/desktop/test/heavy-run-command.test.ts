// layer: process
// The runner of heavy commands (`chain-command-own-ends.ts#run`) where no
// daemon answers it: a session starts it through the launcher `OWLERY_RUN`
// names, it looks a name up in the worktree's `Heavy commands` and, with no
// daemon listening on the turn socket of the run folder, runs the command at
// once or refuses it; and the socket's other lines, which tell the daemon the
// stage a pane's session runs, written to a socket the case listens on. Each
// case runs the runner in its own process against a run folder no daemon
// listens in, or writes a line to the socket itself; none starts a `Daemon`
// or an agent. The runner against a daemon of its own stands in
// `heavy-run.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { createConnection, createServer, type Socket } from "node:net";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { chainCommand } from "../src/daemon/chain-command";
import { type CommandEnd, USAGE } from "../src/daemon/chain-command-here";
import { RUN_REFUSED, noDaemonSays } from "../src/daemon/chain-command-own-ends";
import { MachineTurns } from "../src/daemon/machine-turns";
import { MARKER } from "../src/shared/protocol-repository";
import { inside } from "../src/daemon/hooks";
import { type StageLine, TURN_SOCKET, TurnServer, takeTurn, tellStage, turnGiver } from "../src/daemon/turn-socket";
import { type Cleanups, NOW, VERSION, commitAll, write } from "./chain-work-item";
import { pause } from "./waits";
import { BUNDLE, commandOn } from "./chain-command-run";
import { temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Writes the records root's config.json of a folder with these heavy commands, and commits it. */
function naming(folder: string, heavy: unknown): void {
  write(folder, "agentory/README.md", `${MARKER}\n`);
  write(folder, "agentory/config.json", `${JSON.stringify({ "Broad gate": "true", "Heavy commands": heavy }, null, 2)}\n`);
  commitAll(folder, "chore: name the heavy commands");
}

/** Runs the runner in a folder, with the run folder, `$OUT` and the variables given in its environment, hands each reading of its command's memory to `memoryRead`, and keeps each line it says on its error output while it runs. */
function runner(folder: string, runDir: string, out: string, args: string[], env: Record<string, string> = {}, memoryRead?: (bytes: number) => void): { end: Promise<CommandEnd>; said: string[] } {
  const said: string[] = [];
  const end = chainCommand(["run", ...args], { cwd: folder, env: { PATH: process.env.PATH, OWLERY_RUN_DIR: runDir, OUT: out, ...env }, bundleDir: BUNDLE, version: VERSION, now: () => NOW, say: (line) => said.push(line), memoryRead });
  return { end, said };
}

describe("the runner of heavy commands", () => {
  it("runs a named command at once where no daemon answers, and says so in one sentence (scenario D)", async () => {
    const on = await commandOn(cleanups);
    naming(on.repo, { test: `sh -c 'printf "%s|" "$@" > "$OUT/test.args"; exit 5' test` });
    const run = runner(on.repo, on.runDir, on.folder, ["test", "--", "one"]);
    expect(await run.end).toEqual({ code: 5, out: "", err: "" });
    expect(run.said).toEqual([noDaemonSays("test")]);
    expect(readFileSync(join(on.folder, "test.args"), "utf8")).toBe("one|");
  });

  it("runs the command without the variable its launcher sets for Electron's Node, as a pane gives the session's environment", async () => {
    const on = await commandOn(cleanups);
    naming(on.repo, { test: 'printf "%s" "${ELECTRON_RUN_AS_NODE-unset}" > "$OUT/test.env"' });
    const run = runner(on.repo, on.runDir, on.folder, ["test"], { ELECTRON_RUN_AS_NODE: "1" });
    expect((await run.end).code).toBe(0);
    expect(readFileSync(join(on.folder, "test.env"), "utf8")).toBe("unset");
  });

  it("refuses with exit code 64 and runs nothing: a name the repository does not hold, with the names it holds, a repository whose key names none, a run with no name, and words not after `--`", async () => {
    const on = await commandOn(cleanups);
    naming(on.repo, { test: 'touch "$OUT/ran"', install: 'touch "$OUT/ran"' });
    const refused = async (args: string[]): Promise<string> => {
      const run = runner(on.repo, on.runDir, on.folder, args);
      const end = await run.end;
      expect(end.code, args.join(" ")).toBe(RUN_REFUSED);
      expect(run.said, args.join(" ")).toEqual([]);
      return end.err;
    };
    expect(RUN_REFUSED).toBe(64);
    expect(await refused(["lint"])).toBe('The repository names no heavy command "lint" under "Heavy commands" of agentory/config.json. It names `test` and `install`.\n');
    expect(await refused([])).toBe(`\`run\` takes the name of a heavy command the repository names.\n${USAGE}`);
    expect(await refused(["test", "a.test.ts"])).toBe(`\`run\` takes the words it adds to the command after \`--\`.\n${USAGE}`);
    naming(on.repo, "pnpm test");
    expect(await refused(["test"])).toBe('The repository names no heavy command "test" under "Heavy commands" of agentory/config.json. It names none.\n');
    expect(existsSync(join(on.folder, "ran"))).toBe(false);
  });

  it("runs a command a root in the earlier form names where the worktree holds no records root, as in a repository whose records have not moved yet, and refuses a name it does not hold with that root's config.json", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
    write(made.repo, "seal/config.json", `${JSON.stringify({ "Broad gate": "true", "Heavy commands": { test: 'touch "$OUT/ran"' } }, null, 2)}\n`);
    commitAll(made.repo, "chore: the plugin's root");
    const run = runner(made.repo, join(made.base, "run"), made.base, ["test"]);
    expect((await run.end).code).toBe(0);
    expect(existsSync(join(made.base, "ran"))).toBe(true);
    const lint = await runner(made.repo, join(made.base, "run"), made.base, ["lint"]).end;
    expect(lint).toEqual({ code: RUN_REFUSED, out: "", err: 'The repository names no heavy command "lint" under "Heavy commands" of seal/config.json. It names `test`.\n' });
  });
});

describe("the stage lines of the turn socket", () => {
  /** Writes one line on a connection of its own to the socket, and gives what the daemon answered once it closed the connection. */
  const wrote = (socketPath: string, line: string): Promise<string> =>
    new Promise((resolve) => {
      let connection!: ReturnType<typeof createConnection>;
      inside(dirname(socketPath), () => {
        connection = createConnection(basename(socketPath));
      });
      let answer = "";
      connection.setEncoding("utf8");
      connection.on("data", (chunk: string) => (answer += chunk));
      connection.on("error", () => connection.destroy());
      connection.on("close", () => resolve(answer));
      connection.write(`${line}\n`);
    });

  it("hands the handler a `stage` and a `stage-ended` line and closes the connection with no answer, and hands it nothing for a line with a field missing or of another kind, whose connection it closes as it closes one whose line is no ask (issue #223)", async () => {
    const on = await commandOn(cleanups);
    const socketPath = join(on.runDir, TURN_SOCKET);
    const told: StageLine[] = [];
    const server = await TurnServer.listen(socketPath, turnGiver(new MachineTurns({ limit: 1 }), { cores: null }), (line) => told.push(line));
    cleanups.push(() => server.close());
    const stage = { is: "stage", folder: on.repo, pane: 7, kind: "round", round: 1, model: "sonnet" };
    expect(await wrote(socketPath, JSON.stringify(stage))).toBe("");
    expect(await wrote(socketPath, JSON.stringify({ ...stage, kind: "fix-pass", round: 2 }))).toBe("");
    expect(await wrote(socketPath, JSON.stringify({ ...stage, kind: "inspection" }))).toBe("");
    expect(await wrote(socketPath, JSON.stringify({ is: "stage-ended", folder: on.repo }))).toBe("");
    expect(told).toEqual([stage, { ...stage, kind: "fix-pass", round: 2 }, { ...stage, kind: "inspection" }, { is: "stage-ended", folder: on.repo }]);
    told.length = 0;
    // A `model` that is missing or is no non-empty string reads as null, and the line is taken: a chain command of an earlier build sends none.
    const { model: _model, ...noModel } = stage;
    for (const line of [noModel, { ...stage, model: "" }, { ...stage, model: 3 }, { ...stage, model: null }]) expect(await wrote(socketPath, JSON.stringify(line)), JSON.stringify(line)).toBe("");
    expect(told).toEqual(Array.from({ length: 4 }, () => ({ ...stage, model: null })));
    told.length = 0;
    const { folder: _folder, ...noFolder } = stage;
    const { pane: _pane, ...noPane } = stage;
    for (const line of [noFolder, noPane, { ...stage, folder: "" }, { ...stage, pane: "7" }, { ...stage, pane: 1.5 }, { ...stage, pane: -1 }, { ...stage, kind: "gate" }, { ...stage, round: 0 }, { ...stage, round: "1" }, { is: "stage-ended" }, { is: "stage-ended", folder: 3 }, { is: "staged", folder: on.repo }]) {
      expect(await wrote(socketPath, JSON.stringify(line)), JSON.stringify(line)).toBe("");
    }
    expect(await wrote(socketPath, "not JSON")).toBe("");
    expect(told).toEqual([]);
    // A fix pass of round 0 is the pass of a batch of the person's line comments before any round (#65, design H9), and a round or an inspection of round 0 is no stage.
    for (const kind of ["round", "inspection"]) expect(await wrote(socketPath, JSON.stringify({ ...stage, kind, round: 0 })), kind).toBe("");
    expect(await wrote(socketPath, JSON.stringify({ ...stage, kind: "fix-pass", round: 0 }))).toBe("");
    expect(told).toEqual([{ ...stage, kind: "fix-pass", round: 0 }]);
  });

  it("refuses an ask at `ready`, which only the daemon's own setup of a ready worktree asks at, by closing the connection with no turn and listing nothing, and gives a turn to the same ask at another place", async () => {
    const on = await commandOn(cleanups);
    const socketPath = join(on.runDir, TURN_SOCKET);
    const turns = new MachineTurns({ limit: 1 });
    const server = await TurnServer.listen(socketPath, turnGiver(turns, { cores: null }));
    cleanups.push(() => server.close());
    const request = { folder: on.repo, name: "install", alone: false };
    expect(await takeTurn(socketPath, { ...request, place: "ready" }, () => {})).toEqual({ held: false, why: "daemon ended" });
    expect(turns.queue()).toEqual([]);
    const taken = await takeTurn(socketPath, { ...request, place: "outside" }, () => {});
    expect(taken.held).toBe(true);
    expect(turns.queue()).toMatchObject([{ name: "install", place: "outside", state: "running" }]);
    if (taken.held) await taken.end({ exitCode: 0, peakMemory: null });
  });

  it("settles a stage line's tell at its wait where the daemon accepts the connection and never reads, so a chain command ends within its bound (issue #223)", async () => {
    const on = await commandOn(cleanups);
    const socketPath = join(on.runDir, TURN_SOCKET);
    const held: Socket[] = [];
    const deaf = createServer({ pauseOnConnect: true }, (socket) => held.push(socket));
    await new Promise<void>((resolve) => inside(dirname(socketPath), () => deaf.listen(basename(socketPath), resolve)));
    cleanups.push(() => {
      for (const socket of held) socket.destroy();
      deaf.close();
    });
    // A line longer than the socket's buffers, which a daemon that never reads leaves unwritten, so only the wait settles the tell.
    // A wait that measures time on purpose: the fact is that the tell's own wait of 300 ms settles it, so a tell still unsettled after 5 s has failed the case.
    const settled = await Promise.race([tellStage(socketPath, { is: "stage-ended", folder: "x".repeat(8_000_000) }, 300).then(() => true), pause(5_000, "a tell that its own wait does not settle").then(() => false)]);
    expect(settled).toBe(true);
  });
});
