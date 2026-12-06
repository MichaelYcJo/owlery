// layer: pty
// The runner of heavy commands (`chain-command-own-ends.ts#run`), which a
// session starts through the launcher `OWLERY_RUN` names: it looks a name up
// in the worktree's `Heavy commands`, asks the daemon for a turn on the turn
// socket of the run folder (`turn-socket.ts`), and runs the command in its
// turn; and the socket's other lines, which tell the daemon the stage a
// pane's session runs. Each case runs the runner in its own process against
// a daemon of its own, or against a run folder no daemon listens in, or
// writes a line to the socket itself. No case starts an agent.
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createConnection, createServer, type Socket } from "node:net";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { chainCommand } from "../src/daemon/chain-command";
import { type CommandEnd, USAGE } from "../src/daemon/chain-command-here";
import { RUN_REFUSED, daemonEndedSays, noDaemonSays, waitingSays } from "../src/daemon/chain-command-own-ends";
import { type HeavyRun, readHeavyRuns } from "../src/daemon/heavy-runs";
import { MachineTurns } from "../src/daemon/machine-turns";
import { MARKER } from "../src/shared/protocol-repository";
import { inside } from "../src/daemon/hooks";
import { type StageLine, TURN_SOCKET, TurnServer, takeTurn, tellStage, turnGiver } from "../src/daemon/turn-socket";
import { standing } from "./chain-run";
import { type Cleanups, NOW, VERSION, commitAll, write } from "./chain-work-item";
import { pause, until } from "./waits";
import { BUNDLE, commandOn } from "./chain-command-run";
import { branchOf, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A command that marks its start in `$OUT` with its name, waits until a file of that name ending `.go` stands there or `$OUT` is gone, and marks its end. A case that fails before it writes the file removes `$OUT` at its cleanup, and nothing else stops the command. */
const holds = (name: string): string => `touch "$OUT/${name}.started"; while [ -d "$OUT" ] && [ ! -e "$OUT/${name}.go" ]; do sleep 0.05; done; touch "$OUT/${name}.ended"`;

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
  it("runs a named command in its turn: it says it waits while another heavy command holds the turn, its work item carries the wait though the daemon names the worktree through a link, the command starts once the other has ended with each word after `--` as one word, and the runner exits with the command's exit code (scenario C)", async () => {
    const stood = await standing(cleanups, ["Built work"], { linked: true });
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    const worktree = realpathSync(item.worktree);
    expect(worktree).not.toBe(item.worktree);
    const out = stood.made.base;
    naming(worktree, { hold: holds("hold"), test: `sh -c '[ -e "$OUT/hold.ended" ] && printf "%s|" "$@" > "$OUT/test.args"; exit 3' test` });
    const server = await TurnServer.listen(join(stood.runDir, TURN_SOCKET), stood.d.turnGiver());
    cleanups.push(() => server.close());

    const holding = runner(worktree, stood.runDir, out, ["hold"]);
    await until(() => (existsSync(join(out, "hold.started")) ? true : undefined), "the mark that the held command started");
    expect(holding.said).toEqual([]);
    const test = runner(worktree, stood.runDir, out, ["test", "--", "a b", "it's"]);
    await until(() => (test.said.length > 0 ? true : undefined), "a line the waiting test command said", { read: () => test.said });
    expect(test.said).toEqual([waitingSays("test", 0)]);
    expect(await stood.c.until(() => stood.c.workItem(item.id)?.machineWait ?? undefined)).toEqual({ name: "test", since: NOW, ahead: 0 });

    writeFileSync(join(out, "hold.go"), "");
    expect(await holding.end).toEqual({ code: 0, out: "", err: "" });
    expect(await test.end).toEqual({ code: 3, out: "", err: "" });
    expect(readFileSync(join(out, "test.args"), "utf8")).toBe("a b|it's|");
    await stood.c.until(() => (stood.c.workItem(item.id)?.machineWait === null ? true : undefined));
  });

  it("asks in the place the committed records give: a work item whose branch holds a review round's record goes before one still being built, and that before a folder no work item's records name, and tells each that waits its count again only when it changes", async () => {
    const stood = await standing(cleanups, ["Reviewed work", "Built work"]);
    const [reviewed, built] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    const loose = temporaryRepository();
    cleanups.push(loose.remove);
    const out = stood.made.base;
    const appends = 'echo "$(basename "$PWD")" >> "$OUT/order"';
    for (const [index, item] of [reviewed, built].entries()) {
      const directory = `agentory/threads/${String(index + 1)}-work`;
      write(item.worktree, `${directory}/routing.md`, routingText(`${String(index + 1)}-work`, branchOf(item), "2026-11-25"));
      if (item === reviewed) write(item.worktree, `${directory}/trail/rounds/round-1.md`, "# Review round 1\n");
      naming(item.worktree, { mark: appends });
    }
    naming(loose.repo, { mark: appends });
    const giver = stood.d.turnGiver();
    const server = await TurnServer.listen(join(stood.runDir, TURN_SOCKET), giver);
    cleanups.push(() => server.close());

    const held = giver.ask({ folder: out, name: "held", place: "gate" });
    const asked = [];
    for (const folder of [loose.repo, built.worktree, reviewed.worktree]) {
      const run = runner(folder, stood.runDir, out, ["mark"]);
      await until(() => (run.said.length > 0 ? true : undefined), `a line the command in ${folder} said`, { read: () => run.said });
      asked.push(run);
    }
    // Each ask that comes goes before those of a later place, and each runner says so as the count before it grows.
    const [first] = asked as [(typeof asked)[number]];
    await until(() => (first.said.length === 3 ? true : undefined), "three lines the first command said", { read: () => first.said });
    expect(asked.map(({ said }) => said)).toEqual([
      [waitingSays("mark", 0), waitingSays("mark", 1), waitingSays("mark", 2)],
      [waitingSays("mark", 0), waitingSays("mark", 1)],
      [waitingSays("mark", 0)],
    ]);
    // An ask of the last place moves none of those that wait, and none of them says its count again.
    const later = runner(loose.repo, stood.runDir, out, ["mark"]);
    await until(() => (later.said.length > 0 ? true : undefined), "a line the later command said", { read: () => later.said });
    // A wait that measures time on purpose: a command moved by the later ask would have said its count again within it.
    await pause(200, "no count said again");
    expect([...asked, later].map(({ said }) => said.length)).toEqual([3, 2, 1, 1]);
    expect(later.said).toEqual([waitingSays("mark", 3)]);
    (await held.turn)?.end();
    for (const run of [...asked, later]) expect((await run.end).code).toBe(0);
    expect(readFileSync(join(out, "order"), "utf8")).toBe(`${[reviewed.worktree, built.worktree, loose.repo, loose.repo].map((folder) => basename(folder)).join("\n")}\n`);
  });

  it("keeps one line for the run in the run folder's file: its repository, work item and name, when it asked, started and ended, its exit code and the peak memory of the command and what it started, read while the command holds it (scenario I)", async () => {
    const stood = await standing(cleanups, ["Measured work"], { now: Date.now });
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    const out = stood.made.base;
    // The shell starts a child that holds 64 MiB until the case has seen a reading of the memory find it, so no reading's time decides the case. A case that fails before then removes `$OUT` at its cleanup, which ends the hold.
    // The 64 MiB are random and the child writes a byte of each page every 50 ms, so memory pressure finds them neither compressible nor idle, and the resident size the runner reads stays above 64 MiB. Zeroed pages left idle were compressed away within a second on such a machine (#245).
    naming(item.worktree, { hold: `python3 -c "import os, time; b = bytearray(os.urandom(64 * 1024 * 1024)); n = len(b[::4096])\nwhile True: b[::4096] = os.urandom(n); time.sleep(0.05)" & while [ -d "$OUT" ] && [ ! -e "$OUT/hold.go" ]; do sleep 0.05; done; kill $!; exit 4` });
    const server = await TurnServer.listen(join(stood.runDir, TURN_SOCKET), stood.d.turnGiver());
    cleanups.push(() => server.close());
    const asked = Date.now();
    const readings: number[] = [];
    const holding = runner(item.worktree, stood.runDir, out, ["hold"], {}, (bytes) => readings.push(bytes));
    await until(() => (readings.some((bytes) => bytes > 64 * 1024 * 1024) ? true : undefined), "a reading of the held command's memory above 64 MiB", { ms: 50_000, read: () => readings });
    const released = Date.now();
    writeFileSync(join(out, "hold.go"), "");
    expect(await holding.end).toEqual({ code: 4, out: "", err: "" });
    const runs = await until(() => {
      const kept = readHeavyRuns(stood.runDir);
      return kept.length > 0 ? kept : undefined;
    }, "a run the heavy runs' file keeps");
    expect(runs).toEqual([
      {
        repo: stood.made.repo,
        workItemId: item.id,
        folder: item.worktree,
        name: "hold",
        askedAt: expect.any(Number),
        startedAt: expect.any(Number),
        endedAt: expect.any(Number),
        exitCode: 4,
        peakMemory: expect.any(Number),
        load: null,
        highestLoad: null,
        beside: false,
        alone: false,
      },
    ]);
    const [run] = runs as [HeavyRun];
    expect(run.askedAt).toBeGreaterThanOrEqual(asked);
    expect(run.startedAt).toBeGreaterThanOrEqual(run.askedAt);
    expect(run.startedAt).toBeLessThanOrEqual(released);
    expect(run.endedAt).toBeGreaterThanOrEqual(released);
    expect(run.peakMemory).toBeGreaterThan(64 * 1024 * 1024);

    // A command whose connection closes while it holds its turn, before it says how it ended, is kept with no exit code and no peak memory.
    const taken = await takeTurn(join(stood.runDir, TURN_SOCKET), { folder: item.worktree, name: "gone", place: "build", alone: false }, () => {});
    expect(taken.held).toBe(true);
    if (taken.held) expect(await taken.end()).toBeNull();
    const gone = await until(() => readHeavyRuns(stood.runDir)[1], "a second run the heavy runs' file keeps", { read: () => readHeavyRuns(stood.runDir) });
    expect(gone).toMatchObject({ workItemId: item.id, name: "gone", exitCode: null, peakMemory: null });
  });

  it("reads the load the daemon is given only while a heavy command holds or waits for a turn, every reading time apart, and keeps no reading timer while none does", async () => {
    let reads = 0;
    const samples = vi.spyOn(MachineTurns.prototype, "sample");
    try {
      const stood = await standing(cleanups, ["Idle work"], { load: () => (reads++, 1), cores: 4, loadEveryMs: 20 });
      // A wait that measures time on purpose: ten reading times pass within it while no command holds or waits for a turn.
      await pause(200, "ten reading times with no turn asked");
      expect([reads, samples.mock.calls.length]).toEqual([0, 0]);
      const giver = stood.d.turnGiver();
      const held = await giver.ask({ folder: "/elsewhere/held", name: "held", place: "build", alone: false }).turn;
      const waiting = giver.ask({ folder: "/elsewhere/waiting", name: "waiting", place: "build", alone: false });
      await until(() => (reads > 4 ? true : undefined), "more than four reads of the load while a command waits", { read: () => reads });
      held?.end();
      (await waiting.turn)?.end();
      const after = [reads, samples.mock.calls.length];
      // A wait that measures time on purpose: ten reading times pass within it once no command holds or waits for a turn.
      await pause(200, "ten reading times once the turns ended");
      expect([reads, samples.mock.calls.length]).toEqual(after);
    } finally {
      samples.mockRestore();
    }
  });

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

  it("runs the command at once where the daemon ends while the runner waits, and says that it waited and that the daemon ended", async () => {
    const stood = await standing(cleanups, ["Built work"]);
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    const out = stood.made.base;
    naming(item.worktree, { test: 'touch "$OUT/test.ran"' });
    const giver = stood.d.turnGiver();
    const server = await TurnServer.listen(join(stood.runDir, TURN_SOCKET), giver);
    const held = giver.ask({ folder: out, name: "held", place: "gate" });
    const run = runner(item.worktree, stood.runDir, out, ["test"]);
    await until(() => (run.said.length > 0 ? true : undefined), "a line the test command said", { read: () => run.said });
    expect(existsSync(join(out, "test.ran"))).toBe(false);
    await server.close();
    expect(await run.end).toEqual({ code: 0, out: "", err: "" });
    expect(run.said).toEqual([waitingSays("test", 0), daemonEndedSays("test")]);
    expect(existsSync(join(out, "test.ran"))).toBe(true);
    (await held.turn)?.end();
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
    const server = await TurnServer.listen(socketPath, turnGiver(new MachineTurns({ limit: 1 }), { cores: null, load: () => null }), (line) => told.push(line));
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
    const started = Date.now();
    // A wait that measures time on purpose: the fact is that the tell's own wait of 300 ms settles it, so a tell still unsettled after 5 s has failed the case.
    const settled = await Promise.race([tellStage(socketPath, { is: "stage-ended", folder: "x".repeat(8_000_000) }, 300).then(() => true), pause(5_000, "a tell that its own wait does not settle").then(() => false)]);
    expect(settled).toBe(true);
    expect(Date.now() - started).toBeLessThan(1_500);
  });
});
