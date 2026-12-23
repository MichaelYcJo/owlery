// layer: process
// The runner of heavy commands (`chain-command-own-ends.ts#run`) where no
// daemon answers it: a session starts it through the launcher `OWLERY_RUN`
// names, it looks a name up in the worktree's `Heavy commands` and, with no
// daemon listening on the turn socket of the run folder, runs the command at
// once or refuses it; the folder of the command's run, which it removes
// however the command ended, and the signals it keeps meanwhile, driven
// through a target that stands in for the process; and the socket's other
// lines, which tell the daemon the stage a pane's session runs, written to a
// socket the case listens on. Each case runs the runner in its own process
// against a run folder no daemon listens in or one whose turn socket the
// case serves itself, or writes a line to the socket itself; none starts a
// `Daemon` or an agent. The runner against a daemon of its own stands in
// `heavy-run.test.ts`, and a runner in a process of its own that a `SIGKILL`
// ends in `heavy-run-killed.test.ts`.
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createConnection, createServer, type Socket } from "node:net";
import { constants, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { chainCommand } from "../src/daemon/chain-command";
import { type CommandContext, type CommandEnd, USAGE } from "../src/daemon/chain-command-here";
import { RUN_REFUSED, heavyFolderNotMadeSays, noDaemonSays } from "../src/daemon/chain-command-own-ends";
import { END_SIGNALS, type EndSignal, type SignalTarget } from "../src/daemon/chain-command-signals";
import { alive } from "./built-app";
import { commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { removeFolder } from "./remove-folder";
import { MachineTurns } from "../src/daemon/machine-turns";
import { MARKER } from "../src/shared/protocol-repository";
import { inside } from "../src/daemon/hooks";
import { type StageLine, TURN_SOCKET, TurnServer, takeTurn, tellStage, turnGiver } from "../src/daemon/turn-socket";
import { type Cleanups, NOW, VERSION, commitAll, write } from "./chain-work-item";
import { pause, until } from "./waits";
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

/** Runs the runner in a folder, with the run folder, `$OUT` and the variables given in its environment, with the place for its run's folder and the signals' target `more` gives, a place of the case's own and none where it gives none, since the run also removes what earlier runs left in that place, and keeps each line it says on its error output while it runs. */
function runner(folder: string, runDir: string, out: string, args: string[], env: Record<string, string> = {}, more: Pick<CommandContext, "gateFolderParent" | "signalTarget"> = {}): { end: Promise<CommandEnd>; said: string[] } {
  const said: string[] = [];
  const end = chainCommand(["run", ...args], { cwd: folder, env: { PATH: process.env.PATH, OWLERY_RUN_DIR: runDir, OUT: out, ...env }, bundleDir: BUNDLE, version: VERSION, now: () => NOW, say: (line) => said.push(line), gateFolderParent: place(), ...more });
  return { end, said };
}

/** A place for runs' folders of the case's own, by its real path. */
function place(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-heavy-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** A process as the runner's kept signals read it: the listener set on each signal, and each signal raised, with what `parent` held when it was raised. */
function signalTarget(parent: string): SignalTarget & { listeners: Map<EndSignal, () => void>; raised: [EndSignal, string[]][] } {
  const listeners = new Map<EndSignal, () => void>();
  const raised: [EndSignal, string[]][] = [];
  return {
    on: (signal, listener) => void listeners.set(signal, listener),
    off: (signal) => void listeners.delete(signal),
    raise: (signal) => void raised.push([signal, readdirSync(parent)]),
    listeners,
    raised,
  };
}

/** The temporary folder the runner hands a heavy command: the folder `tmp` of a run's folder in `parent`, named `owlery-heavy-`, the id of the case's own process, which runs the runner, a hyphen and the six characters the system picks (H2, H3 of #1620). */
const heavyTmp = (parent: string): RegExp => new RegExp(`^${parent}/owlery-heavy-${String(process.pid)}-[A-Za-z0-9]{6}/tmp$`, "u");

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

describe("the folder of a heavy command's run", () => {
  it("is the command's `TMPDIR`, the folder `tmp` of a folder of the run's own in the place for runs' folders, so a child the command left running names the run's folder in its arguments, and the folder no longer stands once the runner has ended, for `install` as for any name (S8 of #1620)", async () => {
    const on = await commandOn(cleanups);
    naming(on.repo, { install: leavingCommand(on.folder) });
    const parent = place();
    const run = runner(on.repo, on.runDir, on.folder, ["install"], {}, { gateFolderParent: parent });
    expect(await run.end).toEqual({ code: 0, out: "", err: "" });
    expect(run.said).toEqual([noDaemonSays("install")]);
    const left = leftIn(on.folder);
    cleanups.push(() => endChild(left.child));
    expect(left.tmp).toMatch(heavyTmp(parent));
    expect(left.notes).toBeUndefined();
    expect(alive(left.child)).toBe(true);
    expect(commandLine(left.child)).toBe(`/bin/sh ${left.tmp}/left.sh ${on.folder}`);
    expect(existsSync(dirname(left.tmp))).toBe(false);
  });

  it("is removed, with what the command left in it, once the command exits with 0, with another code, or as a program that does not start, and the runner exits with the command's code (S10 of #1620)", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { passes: 'printf "%s" "$TMPDIR" > "$OUT/passes"; touch "$TMPDIR/left"; exit 0', fails: 'printf "%s" "$TMPDIR" > "$OUT/fails"; touch "$TMPDIR/left"; exit 5', missing: 'printf "%s" "$TMPDIR" > "$OUT/missing"; touch "$TMPDIR/left"; a-program-nobody-has' });
    for (const [name, code] of [["passes", 0], ["fails", 5], ["missing", 127]] as const) {
      expect((await runner(on.repo, on.runDir, on.folder, [name], {}, { gateFolderParent: parent }).end).code, name).toBe(code);
      const tmp = readFileSync(join(on.folder, name), "utf8");
      expect(tmp, name).toMatch(heavyTmp(parent));
      expect(existsSync(dirname(tmp)), name).toBe(false);
    }
    expect(readdirSync(parent)).toEqual([]);
  });

  it("is removed once a `SIGTERM` or a `SIGHUP` the runner was sent, and sent on to the command's process, ended the command, and the runner exits with 128 and the signal's number, raising nothing (S10 of #1620)", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { test: 'printf "%s" "$TMPDIR" > "$OUT/$SIGNAL.tmp"; echo $$ > "$OUT/$SIGNAL.shell"; while [ -d "$OUT" ]; do sleep 0.05; done' });
    for (const signal of ["SIGTERM", "SIGHUP"] as const) {
      const target = signalTarget(parent);
      const run = runner(on.repo, on.runDir, on.folder, ["test"], { SIGNAL: signal }, { gateFolderParent: parent, signalTarget: target });
      const shell = join(on.folder, `${signal}.shell`);
      const pid = Number(await until(() => (existsSync(shell) && readFileSync(shell, "utf8").endsWith("\n") ? readFileSync(shell, "utf8") : undefined), "the id the command writes"));
      expect([...target.listeners.keys()]).toEqual(["SIGINT", "SIGTERM", "SIGHUP"]);
      target.listeners.get(signal)?.();
      expect(await run.end).toEqual({ code: 128 + constants.signals[signal], out: "", err: "" });
      expect(alive(pid)).toBe(false);
      expect(existsSync(dirname(readFileSync(join(on.folder, `${signal}.tmp`), "utf8")))).toBe(false);
      expect([target.raised, target.listeners.size, readdirSync(parent)]).toEqual([[], 0, []]);
    }
  });

  it("keeps an interrupt while the command runs, which a terminal sends the command itself, so the runner waits for the command, sends the interrupt on to nothing and exits with the command's code once the folder is removed (S10 of #1620)", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { test: `trap 'touch "$OUT/interrupted"' INT; printf "%s" "$TMPDIR" > "$OUT/tmp"; echo $$ > "$OUT/shell"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done; exit 7` });
    const target = signalTarget(parent);
    const run = runner(on.repo, on.runDir, on.folder, ["test"], {}, { gateFolderParent: parent, signalTarget: target });
    const shell = join(on.folder, "shell");
    await until(() => (existsSync(shell) && readFileSync(shell, "utf8").endsWith("\n") ? true : undefined), "the id the command writes");
    target.listeners.get("SIGINT")?.();
    writeFileSync(join(on.folder, "go"), "");
    expect(await run.end).toEqual({ code: 7, out: "", err: "" });
    expect(existsSync(join(on.folder, "interrupted"))).toBe(false);
    expect(existsSync(dirname(readFileSync(join(on.folder, "tmp"), "utf8")))).toBe(false);
    expect([target.raised, target.listeners.size, readdirSync(parent)]).toEqual([[], 0, []]);
  });

  it("is removed at an interrupt, a `SIGTERM` or a `SIGHUP` that comes while the command waits for its turn, and the runner then ends by the same signal and runs nothing once the turn comes", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { test: 'touch "$OUT/ran"' });
    const socketPath = join(on.runDir, TURN_SOCKET);
    const server = await TurnServer.listen(socketPath, turnGiver(new MachineTurns({ limit: 1 }), { cores: null }));
    cleanups.push(() => server.close());
    const holding = await takeTurn(socketPath, { folder: on.repo, name: "hold", place: "outside", alone: false }, () => {});
    if (!holding.held) throw new Error("the case's own turn was not given");
    const runs: Promise<CommandEnd>[] = [];
    for (const signal of END_SIGNALS) {
      const target = signalTarget(parent);
      const run = runner(on.repo, on.runDir, on.folder, ["test"], {}, { gateFolderParent: parent, signalTarget: target });
      await until(() => (run.said.length > 0 ? true : undefined), "the line the waiting command said", { read: () => run.said });
      expect(run.said[0]).toMatch(/^test waits for the machine \(\d+ ahead\)\.$/u);
      expect(readdirSync(parent)).toEqual([expect.stringMatching(new RegExp(`^owlery-heavy-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"))]);
      target.listeners.get(signal)?.();
      await until(() => (target.raised.length > 0 ? true : undefined), "the signal raised again", { read: () => target.raised });
      expect([target.raised, target.listeners.size]).toEqual([[[signal, []]], 0]);
      runs.push(run.end);
    }
    await holding.end({ exitCode: 0, peakMemory: null });
    expect(await Promise.all(runs)).toEqual(END_SIGNALS.map((signal) => ({ code: 128 + constants.signals[signal], out: "", err: "" })));
    expect(existsSync(join(on.folder, "ran"))).toBe(false);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("is not made for a run the runner refuses, and where it cannot be made the runner runs nothing, asks for no turn and exits with 1 and a sentence that says the run's folder was not made and why (S10, S11 of #1620)", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { test: 'touch "$OUT/ran"' });
    expect((await runner(on.repo, on.runDir, on.folder, ["lint"], {}, { gateFolderParent: parent }).end).code).toBe(RUN_REFUSED);
    expect(readdirSync(parent)).toEqual([]);
    const file = join(parent, "a-file");
    writeFileSync(file, "");
    const run = runner(on.repo, on.runDir, on.folder, ["test"], {}, { gateFolderParent: file });
    const end = await run.end;
    expect([end.code, end.out, run.said]).toEqual([1, "", []]);
    expect(heavyFolderNotMadeSays("test", "why")).toBe("test did not run and asked for no turn on the machine: why.");
    expect(end.err).toMatch(new RegExp(`^test did not run and asked for no turn on the machine: the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-heavy-${String(process.pid)}-XXXXXX'\\.\\n$`, "u"));
    expect(existsSync(join(on.folder, "ran"))).toBe(false);
  });

  it("writes one line naming the folder where its removal failed, and the runner's exit code stays the command's (S10 of #1620)", async () => {
    const on = await commandOn(cleanups);
    const parent = place();
    naming(on.repo, { test: 'printf "%s" "$TMPDIR" > "$OUT/tmp"; mkdir "$TMPDIR/locked"; touch "$TMPDIR/locked/file"; chmod 500 "$TMPDIR/locked"; exit 3' });
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    const end = await runner(on.repo, on.runDir, on.folder, ["test"], {}, { gateFolderParent: parent }).end;
    const tmp = readFileSync(join(on.folder, "tmp"), "utf8");
    // The folder the removal could not take is given its mode back, so the case's place can be removed.
    cleanups.push(() => chmodSync(join(tmp, "locked"), 0o700));
    expect(end).toEqual({ code: 3, out: "", err: "" });
    expect(logged.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringMatching(new RegExp(`^the folder of a heavy command's run, ${dirname(tmp)}, was not removed: `, "u"))]);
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
