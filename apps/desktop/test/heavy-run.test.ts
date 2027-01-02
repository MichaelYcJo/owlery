// layer: daemon
// The runner of heavy commands (`chain-command-own-ends.ts#run`), which a
// session starts through the launcher `OWLERY_RUN` names: it looks a name up
// in the worktree's `Heavy commands`, asks the daemon for a turn on the turn
// socket of the run folder (`turn-socket.ts`), and runs the command in its
// turn. Each case runs the runner in its own process against a daemon of its
// own. No case starts an agent. The runner where no daemon answers it, and
// the socket's lines that tell the daemon the stage a pane's session runs,
// stand in `heavy-run-command.test.ts`.
import { existsSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { chainCommand } from "../src/daemon/chain-command";
import { type CommandEnd } from "../src/daemon/chain-command-here";
import { daemonEndedSays, waitingSays } from "../src/daemon/chain-command-own-ends";
import { type HeavyRun, readHeavyRuns } from "../src/daemon/heavy-runs";
import { MachineTurns } from "../src/daemon/machine-turns";
import { MARKER } from "../src/shared/protocol-repository";
import { type RunEnd, TURN_SOCKET, TurnServer, takeTurn, turnGiver } from "../src/daemon/turn-socket";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, NOW, VERSION, commitAll, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { pause, until } from "./waits";
import { BUNDLE } from "./chain-command-run";
import { branchOf, temporaryRepository } from "./repositories";
import { world } from "./worlds";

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

/** Runs the runner in a folder, with the run folder, `$OUT` and the variables given in its environment and a place of its own for its run's folder, since the run also removes what earlier runs left in that place, hands each reading of its command's memory to `memoryRead`, and keeps each line it says on its error output while it runs. */
function runner(folder: string, runDir: string, out: string, args: string[], env: Record<string, string> = {}, memoryRead?: (bytes: number) => void): { end: Promise<CommandEnd>; said: string[] } {
  const said: string[] = [];
  const gateFolderParent = realpathSync(mkdtempSync(join(tmpdir(), "owlery-heavy-case-")));
  cleanups.push(() => removeFolder(gateFolderParent));
  const end = chainCommand(["run", ...args], { cwd: folder, env: { PATH: process.env.PATH, OWLERY_RUN_DIR: runDir, OUT: out, ...env }, bundleDir: BUNDLE, version: VERSION, now: () => NOW, say: (line) => said.push(line), memoryRead, gateFolderParent });
  return { end, said };
}

/** The work item `Built work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built", ["Built work"]));
/** The work items `Reviewed work` and `Built work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Reviewed work", "Built work"]));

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
    const stood = await standing(cleanups, ["Reviewed work", "Built work"], { world: pairWork });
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

  it("keeps one line for the run in the run folder's file: its repository, work item and name, when it asked, started and ended, its exit code and the highest reading of its memory, with the field an earlier build reads as null (scenario I, H1 of #2226)", async () => {
    const stood = await standing(cleanups, ["Built work"], { world: builtWork, now: Date.now });
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    const out = stood.made.base;
    // The command runs until the case has seen a reading of its memory, so no reading's time decides the case. A case that fails before then removes `$OUT` at its cleanup, which ends the hold. That a reading counts what the command started stands in `command-memory.test.ts`.
    naming(item.worktree, { hold: `${holds("hold")}; exit 4` });
    const server = await TurnServer.listen(join(stood.runDir, TURN_SOCKET), stood.d.turnGiver());
    cleanups.push(() => server.close());
    const asked = Date.now();
    const readings: number[] = [];
    const holding = runner(item.worktree, stood.runDir, out, ["hold"], {}, (bytes) => readings.push(bytes));
    await until(() => (readings.length > 0 ? true : undefined), "a reading of the held command's memory");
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
        peakFootprint: Math.max(...readings),
        peakMemory: null,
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

    // A command whose connection closes while it holds its turn, before it says how it ended, is kept with no exit code and no peak memory.
    const taken = await takeTurn(join(stood.runDir, TURN_SOCKET), { folder: item.worktree, name: "gone", place: "build", alone: false }, () => {});
    expect(taken.held).toBe(true);
    if (taken.held) expect(await taken.end()).toBeNull();
    const gone = await until(() => readHeavyRuns(stood.runDir)[1], "a second run the heavy runs' file keeps", { read: () => readHeavyRuns(stood.runDir) });
    expect(gone).toMatchObject({ workItemId: item.id, name: "gone", exitCode: null, peakFootprint: null });

    // A chain command of an earlier build says the sum it read as `peakMemory`, which is kept as no reading (H1 of #2226).
    const older = await takeTurn(join(stood.runDir, TURN_SOCKET), { folder: item.worktree, name: "older", place: "build", alone: false }, () => {});
    expect(older.held).toBe(true);
    if (older.held) await older.end({ exitCode: 0, peakMemory: 9 * 1024 ** 3 } as unknown as RunEnd);
    expect(readHeavyRuns(stood.runDir)[2]).toMatchObject({ name: "older", exitCode: 0, peakFootprint: null, peakMemory: null });
  });

  it("reads the load the daemon is given only while a heavy command holds or waits for a turn, every reading time apart, and keeps no reading timer while none does", async () => {
    let reads = 0;
    const samples = vi.spyOn(MachineTurns.prototype, "sample");
    try {
      const stood = await standing(cleanups, ["Built work"], { world: builtWork, load: () => (reads++, 1), cores: 4, loadEveryMs: 20 });
      // Whether the timer starts, stops or stays is `machine-turns.test.ts`'s call of `loadTimerMove`; the case reads the timer the daemon runs.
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

  it("runs the command at once where the daemon ends while the runner waits, and says that it waited and that the daemon ended", async () => {
    const stood = await standing(cleanups, ["Built work"], { world: builtWork });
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
});
