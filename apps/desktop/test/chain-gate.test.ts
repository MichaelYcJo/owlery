// layer: pty
// The broad gate of a work item's chain, which the daemon runs once the
// rounds settle. Every session runs on the fake adapter, on a temporary
// repository, and no case starts an agent.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GATE_AGAIN_SAYS, GATE_STOPPED_BEFORE_START, earlierRunSays, stoppedSays, twiceFailedWhy } from "../src/daemon/chain/says";
import { readHeavyRuns } from "../src/daemon/heavy-runs";
import { BROAD_GATE_NAME } from "../src/daemon/machine-turns";
import { BROAD_GATE, type Chain, type ChainStage } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { clean, fixes, gateRecord, noted, roles } from "./chain-roles";
import { client, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { BUNDLE, MODULE_M } from "./chain-command-run";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The same work item once its rounds settled, so a chain started on it runs the broad gate first. */
const settledWork = world(() => stageWorld("settled"));

// Each gate is a stand-in command the case names, never a repository's own check.
describe("the broad gate of a work item's chain", () => {
  const ended = (round: number, headlessId: number | null | undefined): ChainStage => ({ kind: "round", round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: headlessId ?? null, refusals: 0, gate: null });
  /** The stage of a broad gate after round 1: one whose command, `true`, passed, with what a case names of another. Its run names its check, the broad gate where the case names none (H6 of #768). */
  const gateStage = (more: Partial<ChainStage> = {}): ChainStage => {
    const stage: ChainStage = { kind: "gate", round: 1, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: null, refusals: 0, gate: { command: "true", exitCode: 0, output: false }, ...more };
    return stage.gate === null ? stage : { ...stage, gate: { check: BROAD_GATE, ...stage.gate } };
  };
  const GATE_PATH = `${DIRECTORY}/trail/gate.md`;
  const GATE_COMMIT = { subject: "chore: record the broad gate's run", body: TRAILER, paths: [GATE_PATH] };
  const INSPECTION_COMMIT = { subject: "chore: record the inspector's verdict", body: TRAILER, paths: [`${DIRECTORY}/inspection.md`] };
  /** The stage of the inspection after round 1, whose inspector's session the daemon numbered as given. */
  const inspectionStage = (headlessId: number): ChainStage => ({ ...ended(1, headlessId), kind: "inspection" });
  /** The subjects of the commits a chain makes up to round 1's record, after the branch's own. */
  const TO_ROUND_1 = ["feat: greet", "chore: declare the work item's routing", "chore: record review round 1"];
  const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
  const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  type Client = Awaited<ReturnType<typeof client>>;

  /** A folder outside every worktree, which a stand-in command writes into. */
  function outside(): string {
    const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-case-")));
    cleanups.push(() => removeFolder(made));
    return made;
  }
  const env = (more: Record<string, string> = {}): Record<string, string> => ({ PATH: process.env.PATH ?? "/usr/bin:/bin", ...more });
  /** A command that starts a child and waits, and writes both process ids into the folder `$OUT`. */
  const SLEEPS = 'sleep 30 & echo $! > "$OUT/child"; echo $$ > "$OUT/shell"; wait';
  /** The ids of the shell and the child a waiting command wrote, once both stand. */
  async function pidsIn(out: string): Promise<number[]> {
    const read = (name: string): string => (existsSync(join(out, name)) ? readFileSync(join(out, name), "utf8") : "");
    await until(() => (read("child").includes("\n") && read("shell").includes("\n") ? true : undefined), "the process ids the command writes", { read: () => [read("child"), read("shell")] });
    return [Number(read("child")), Number(read("shell"))];
  }
  /** Waits until none of the processes runs. */
  const gone = (pids: readonly number[]): Promise<true> => until(() => (pids.some(alive) ? undefined : true), "the command's processes ended", { read: () => pids.filter(alive) });
  /** The work item's entries of the ledger whose stage is the gate. */
  async function gateEntries(c: Client, id: number, requestId: number): Promise<unknown> {
    const answer = await c.asked({ type: "readLedger", requestId, workItemId: id });
    return answer.type === "ledger" ? answer.entries.filter((entry) => entry.stage?.role === null) : answer;
  }
  /** What a `readGateOutput` is answered with: the text and whether it is cut, or the error's sentence. */
  async function output(c: Client, id: number, requestId: number): Promise<unknown> {
    const answer = await c.asked({ type: "readGateOutput", requestId, workItemId: id });
    return answer.type === "gateOutput" ? { text: answer.text, cut: answer.cut } : answer.type === "error" ? answer.message : answer.type;
  }
  /** The chain's newest stage once it is a gate whose command runs. */
  const gateRuns = (c: Client, id: number): Promise<ChainStage> =>
    c.until(() => {
      const stage = c.workItem(id)?.chain?.stages.at(-1);
      return stage?.kind === "gate" && stage.state === "working" ? stage : undefined;
    });
  /** Starts the chain again and gives it once it rests in the state, read from the messages after the start alone. */
  async function again(c: Client, id: number, state: Chain["state"]): Promise<Chain> {
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    return c.chain(id, state);
  }

  it("runs the repository's command once the rounds settle and commits a passed run: the record names the head the command ran on against the work item's base commit, the inspector then clears that commit, the run has one entry of the ledger with no usage, which names the gate and its round and the commit the command ran on, and no session and nothing given, beside one for each session, a second start runs no stage, a later commit of the work item's directory that is no closing record owes the inspection on that commit and no gate and no round, so the gate ran once (S1), and a later change of a source file owes a round, then the gate and the inspection", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const base = a.baseCommit ?? "";
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    const commits = commitsAfterMain(a.worktree);
    expect(commits.slice(2)).toEqual([{ subject: "chore: record review round 1", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-1.md`] }, GATE_COMMIT, INSPECTION_COMMIT]);
    const [, , read = ""] = git(a.worktree, "log", "-3", "--format=%H").trim().split("\n");
    // The command ran on the commit of round 1's record, which was the head, and the run's record is the next commit.
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[read, base]]));
    expect(readFileSync(join(a.worktree, GATE_PATH), "utf8")).toBe(gateRecord(NAME, [[read, base]]));
    expect(status(a.worktree)).toEqual([]);
    expect(chain).toEqual({ state: "rested", says: "Pull request #1 is open.", since: NOW, stages: [gateStage(), inspectionStage(1), { ...gateStage(), kind: "pull-request", gate: null }], atEnd: true });
    // The ledger holds one entry for each stage: the gate, and the inspector's session, which no call of the inspection's own made.
    const ledger = await c.asked({ type: "readLedger", requestId: 20, workItemId: a.id });
    expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, state }) => [stage, state]) : ledger).toEqual([[{ role: null, stage: "gate" }, "finished"], [{ role: "inspector", stage: "inspection" }, "finished"]]);
    expect(await gateEntries(c, a.id, 2)).toEqual([{ workItemId: a.id, repo: made.repo, branch: a.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 1 }, startedAt: NOW, endedAt: NOW, state: "finished", stopped: null, usage: null, account: null, model: null, head: read, session: null, given: null }]);
    // `true` printed nothing, so nothing is kept.
    expect(await output(c, a.id, 3)).toBe("Owlery keeps no output of a broad gate of work item 1.");

    // The gate holds at the head, where only the closing records follow its commit, and the inspection names that commit.
    expect((await again(c, a.id, "rested")).stages).toEqual(chain.stages);
    expect(commitsAfterMain(a.worktree)).toEqual(commits);
    // A commit that the next one takes back leaves the tree the gate passed on: the two trees are compared, and no commit between them is walked. The head moved, so the pull request stage pushes it, and no gate and no inspection runs.
    write(a.worktree, `${DIRECTORY}/scratch.md`, "A note the person takes back.\n");
    commitAll(a.worktree, "docs: note the work");
    rmSync(join(a.worktree, DIRECTORY, "scratch.md"));
    commitAll(a.worktree, "docs: take the note back");
    expect(kinds(await again(c, a.id, "rested"))).toEqual([...kinds(chain), ["pull-request", "finished"]]);
    expect(subjects(a.worktree).slice(-2)).toEqual(["docs: note the work", "docs: take the note back"]);

    write(a.worktree, `${DIRECTORY}/notes.md`, "A note of the person's.\n");
    const noted = commitAll(a.worktree, "docs: note the work");
    // The note is no path of the gate's input, every path outside the work item's directory where config.json declares none: the inspection is owed on the note's commit, and the gate's record holds its one run.
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"], ["pull-request", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[read, base]]));
    expect(subjects(a.worktree).slice(-2)).toEqual(["docs: note the work", "chore: record the inspector's verdict"]);

    write(a.worktree, "feature.txt", "Another greeting\n");
    commitAll(a.worktree, "feat: greet again");
    const third = await again(c, a.id, "rested");
    expect(third.stages.slice(6).map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
    const second = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[read, base], [second, base]]));
    expect(commitsAfterMain(a.worktree).slice(-3)).toEqual([{ subject: "chore: record review round 2", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-2.md`] }, GATE_COMMIT, INSPECTION_COMMIT]);
    // Each inspection names the newest commit only the closing records followed, and the three sections stand in the order of their runs.
    expect([...readFileSync(join(a.worktree, DIRECTORY, "inspection.md"), "utf8").matchAll(/^(?:## Run \d+|target: [0-9a-f]{40})/gmu)].map(([line]) => line)).toEqual(["## Run 1", `target: ${read}`, "## Run 2", `target: ${noted}`, "## Run 3", `target: ${second}`]);
    expect(await gateEntries(c, a.id, 7)).toHaveLength(2);
  });

  it("stops the chain where the command exits with another code: no record is written and nothing is committed, the chain's sentence says the code, the gate's stage has failed, what the command printed is kept in the run folder for the user alone and a daemon started later on that folder answers it too, the other work item's chain goes on, and a later start runs the gate again and no round", async () => {
    const gate = 'echo "one case failed"; if [ -e passes ]; then exit 0; fi; exit 3';
    const stood = await standing(cleanups, ["Cleared work", "Other work"], { gate, roleAdapter: roles({ proofer: clean }) });
    const { c } = stood;
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    write(b.worktree, "passes", "");
    commitAll(b.worktree, "test: let the gate pass");
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.startChain(b.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const failed = gateStage({ state: "failed", failure: "the command exited with code 3", gate: { command: gate, exitCode: 3, output: true } });
    expect(stopped).toEqual({ state: "stopped", says: "The broad gate failed: the command exited with code 3.", since: NOW, stages: [ended(1, stopped.stages[0]?.headlessId), failed] });
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(status(a.worktree)).toEqual([]);
    expect(await output(c, a.id, 3)).toEqual({ text: "one case failed\n", cut: false });
    expect(await gateEntries(c, a.id, 4)).toMatchObject([{ stage: { role: null, stage: "gate" }, state: "failed", stopped: null, usage: null }]);
    const file = join(stood.runDir, "gate-output", `${String(a.id)}.txt`);
    expect([readFileSync(file, "utf8"), statSync(file).mode & 0o777, statSync(join(stood.runDir, "gate-output")).mode & 0o777]).toEqual(["one case failed\n", 0o600, 0o700]);

    expect(kinds(await c.chain(b.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(await output(c, b.id, 5)).toEqual({ text: "one case failed\n", cut: false });

    expect(kinds(await again(c, a.id, "stopped"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "failed"]]);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await output(c, 99, 7)).toBe("no work item 99");

    const later = await client(await stood.start(), cleanups);
    await later.message("ready");
    expect(await output(later, a.id, 8)).toEqual({ text: "one case failed\n", cut: false });
  });

  it("ends the command at a client's stopGate: the shell and the process it started have exited, the chain stops with what ended the run, nothing is committed, the run's entry of the ledger says a request stopped it, and a stopGate where no gate runs is refused", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect((await c.asked({ type: "stopGate", requestId: 9, workItemId: a.id })) as unknown).toEqual({ type: "error", requestId: 9, message: "No broad gate of work item 1 is running." });
    expect(await c.startChain(a.id)).toBe("done");
    // A working gate holds the id of the shell that leads its command's process group (#55, Scope item 8).
    expect(await gateRuns(c, a.id)).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: SLEEPS, exitCode: null, output: false }, pid: expect.any(Number) as number }));
    expect(c.workItem(a.id)?.chain).toMatchObject({ state: "running", says: "The broad gate is running." });
    const pids = await pidsIn(out);
    expect(await output(c, a.id, 2)).toBe("Owlery keeps no output of a broad gate of work item 1.");
    expect((await c.asked({ type: "stopGate", requestId: 3, workItemId: a.id })).type).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe("The broad gate failed: the command was stopped at a request before it ended.");
    expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "the command was stopped at a request before it ended", gate: { command: SLEEPS, exitCode: null, output: false } }));
    await gone(pids);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await gateEntries(c, a.id, 4)).toMatchObject([{ state: "failed", stopped: "request", usage: null }]);
    expect((await c.asked({ type: "stopGate", requestId: 5, workItemId: a.id })).type).toBe("error");
    expect((await c.asked({ type: "stopGate", requestId: 6, workItemId: "1" as unknown as number })).type).toBe("error");
  });

  it("says in the gate's sentence, while its command runs, that it did not read the broad gate's input that config.json declares, and that the input is every path outside the work item's directory (S6)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    write(a.worktree, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": SLEEPS, "Check inputs": { "Broad gate": "src/" } }, null, 2)}\n`);
    commitAll(a.worktree, "chore: name the broad gate's input");
    expect(await c.startChain(a.id)).toBe("done");
    await gateRuns(c, a.id);
    expect(c.workItem(a.id)?.chain).toMatchObject({ state: "running", says: "The broad gate is running. Owlery did not read the broad gate's input: `Broad gate` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone, so it is every path outside the work item's directory." });
    const pids = await pidsIn(out);
    expect((await c.asked({ type: "stopGate", requestId: 3, workItemId: a.id })).type).toBe("done");
    await c.chain(a.id, "stopped");
    await gone(pids);
  });

  describe("the machine's turn", () => {
    /** A command that marks its start in `$OUT` with its worktree folder's name, waits until a file of that name ending `.go` stands there, and marks its end. */
    const WAITS_ON_A_FILE = 'touch "$OUT/$(basename "$PWD").started"; while [ -d "$OUT" ] && [ ! -e "$OUT/$(basename "$PWD").go" ]; do sleep 0.05; done; touch "$OUT/$(basename "$PWD").ended"';
    const mark = (out: string, worktree: string, what: "started" | "go" | "ended"): string => join(out, `${basename(worktree)}.${what}`);
    /** Once the command of the worktree's gate has marked its start. */
    const startsIn = (c: Client, out: string, worktree: string): Promise<true> => c.until(() => (existsSync(mark(out, worktree, "started")) ? true : undefined));
    /** The chain's newest stage once it is a gate that waits for the machine. */
    const gateWaits = (c: Client, id: number): Promise<ChainStage> =>
      c.until(() => {
        const stage = c.workItem(id)?.chain?.stages.at(-1);
        return stage?.kind === "gate" && stage.gate?.waits === true ? stage : undefined;
      });

    it("runs one broad gate at a time across repositories: a gate that asks while another runs is listed as the chain's stage that waits, its chain says so and its work item carries the wait, its command starts once the other's has ended, and each gate then passes with one stage and one entry of the ledger", async () => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work", "Other work"], { apart: true, gate: WAITS_ON_A_FILE, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
      const { c } = stood;
      const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      expect(a.repo).not.toBe(b.repo);
      expect(await c.startChain(a.id)).toBe("done");
      await startsIn(c, out, a.worktree);
      expect(await c.startChain(b.id)).toBe("done");
      expect(await gateWaits(c, b.id)).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: WAITS_ON_A_FILE, exitCode: null, output: false, waits: true } }));
      expect(c.workItem(b.id)?.chain?.says).toBe("The broad gate waits for the machine.");
      expect(c.workItem(b.id)?.machineWait).toEqual({ name: "Broad gate", since: NOW, ahead: 0 });
      expect(c.workItem(a.id)?.machineWait).toBeNull();
      expect(existsSync(mark(out, b.worktree, "started"))).toBe(false);

      // The commit of the first gate's record is held, so the turn has to pass when the command ends and not when the stage does.
      const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
      writeFileSync(mark(out, a.worktree, "go"), "");
      await startsIn(c, out, b.worktree);
      // The turn passed when the first command ended, not before.
      expect(existsSync(mark(out, a.worktree, "ended"))).toBe(true);
      await c.until(() => (held.waiting() ? true : undefined));
      held.release();
      await c.until(() => (c.workItem(b.id)?.machineWait === null ? true : undefined));
      expect(c.workItem(b.id)?.chain?.stages.at(-1)).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: WAITS_ON_A_FILE, exitCode: null, output: false }, pid: expect.any(Number) as number }));
      writeFileSync(mark(out, b.worktree, "go"), "");
      for (const item of [a, b]) {
        expect(kinds(await c.chain(item.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
        expect(await gateEntries(c, item.id, item.id + 10)).toMatchObject([{ state: "finished", stopped: null }]);
      }
    });

    /** A command that fails on its first run in a worktree, once `go` stands in `$OUT`, and passes on every later one, each run leaving a note of its own. */
    const FAILS_ONCE = 'if [ -e "$OUT/$(basename "$PWD").failed" ]; then echo "The second run passed over a file." > "$OWLERY_GATE_NOTES"; exit 0; fi; echo "The first run failed." > "$OWLERY_GATE_NOTES"; touch "$OUT/$(basename "$PWD").failed"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done; exit 3';

    it("runs a broad gate that failed while the machine was over its load once more, alone, once the command that took the turn meanwhile has ended and the load is at or under the cores, and records the pass with a sentence that names the earlier run above its run block, each run a stage and an entry of the ledger of its own (scenario F)", async () => {
      const out = outside();
      const load = { now: 9 };
      const stood = await standing(cleanups, ["Cleared work"], { gate: FAILS_ONCE, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), load: () => load.now, cores: 4, calm: { waitMs: 20_000, pollMs: 20 } });
      const { c } = stood;
      const [item] = stood.workItems as [(typeof stood.workItems)[number]];
      expect(await c.startChain(item.id)).toBe("done");
      await c.until(() => (existsSync(join(out, `${basename(item.worktree)}.failed`)) ? true : undefined));
      // A command that asks while the first run runs takes the turn after it, and the second run waits for it to end and then for the load.
      const other = stood.d.turnGiver().ask({ folder: out, name: "test", place: "build", alone: false });
      writeFileSync(join(out, "go"), "");
      const waiting = await c.until(() => {
        const stages = c.workItem(item.id)?.chain?.stages ?? [];
        return stages.filter((stage) => stage.kind === "gate").length === 2 ? stages : undefined;
      });
      expect(waiting.at(-2)).toEqual(gateStage({ state: "failed", failure: "the command exited with code 3", gate: { command: FAILS_ONCE, exitCode: 3, output: false } }));
      expect(waiting.at(-1)).toMatchObject({ kind: "gate", state: "working", gate: { exitCode: null, waits: true } });
      expect(c.workItem(item.id)?.chain?.says).toBe(GATE_AGAIN_SAYS);
      const held = await other.turn;
      // A wait that measures time on purpose: the second run holds no turn while the other command does, whatever the load, and a run that took one would have within it.
      load.now = 3;
      await pause(200, "a run that took a turn while another command holds it");
      expect(kinds(c.workItem(item.id)?.chain as Chain).at(-1)).toEqual(["gate", "working"]);
      expect(existsSync(join(item.worktree, GATE_PATH))).toBe(false);
      held?.end();
      expect(kinds(await c.chain(item.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
      const record = readFileSync(join(item.worktree, GATE_PATH), "utf8");
      // The second run's note stands between the earlier run's sentence and the run block, and the first run's, which failed, is dropped.
      expect(record).toContain(`\n\n${earlierRunSays({ commit: /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "", ended: "exit code 3", load: 9, cores: 4, beside: 0 })}\n\nThe second run passed over a file.\n\n\`\`\`iadd\nrun: `);
      expect(record).not.toContain("The first run failed.");
      expect(await gateEntries(c, item.id, 11)).toMatchObject([{ state: "failed" }, { state: "finished" }]);
      // Each run has its line in the runs' file: the first over the load it started at, and the second alone, which ends too soon for a reading to be sure.
      // The first run's memory is a number, or null where it ended before the sampler's first read came back: a loaded run met that (#510).
      expect(readHeavyRuns(stood.runDir).filter((run) => run.name === BROAD_GATE_NAME)).toMatchObject([
        { workItemId: item.id, exitCode: 3, load: 9, beside: false, alone: false, peakMemory: expect.toSatisfy((peak: unknown) => peak === null || typeof peak === "number", "a number, or null") },
        { workItemId: item.id, exitCode: 0, load: 3, beside: false, alone: true },
      ]);
    });

    it("stops the chain as before where the gate failed with the machine calm, and names both runs where the second run, alone, failed too (scenarios G and H)", async () => {
      const out = outside();
      const load = { now: 1 };
      const stood = await standing(cleanups, ["Calm work", "Loaded work"], { apart: true, gate: "exit 3", gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), load: () => load.now, cores: 4, calm: { waitMs: 200, pollMs: 20 } });
      const { c } = stood;
      const [calm, loaded] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      expect(await c.startChain(calm.id)).toBe("done");
      const once = await c.chain(calm.id, "stopped");
      expect(once.says).toBe("The broad gate failed: the command exited with code 3.");
      expect(kinds(once)).toEqual([["round", "finished"], ["gate", "failed"]]);
      expect(await gateEntries(c, calm.id, 11)).toHaveLength(1);

      // A load that stays above the cores holds the second run for the calm wait, and the run then fails whatever the load.
      load.now = 9;
      expect(await c.startChain(loaded.id)).toBe("done");
      const twice = await c.chain(loaded.id, "stopped");
      expect(twice.says).toBe(stoppedSays("gate", 1, twiceFailedWhy("the command exited with code 3", "the command exited with code 3")));
      expect(twice.says).toBe("The broad gate failed: the command exited with code 3 on its first run, while the machine was over its load, and the command exited with code 3 on its second, which ran alone.");
      expect(kinds(twice)).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "failed"]]);
      expect(await gateEntries(c, loaded.id, 12)).toMatchObject([{ state: "failed" }, { state: "failed" }]);
      // No gate record was written in either worktree.
      expect(execFileSync("git", ["ls-files", "--others", "--cached", "--", "agentory/threads"], { cwd: loaded.worktree, encoding: "utf8" })).not.toContain("trail/gate.md");
    });

    it("ends the ask of a gate that waits and starts no command, where a stopGate arrives or the worktree's head moves during the wait: neither command runs once the turn frees, no record or ledger entry is written, and each chain stops with what ended its wait", async () => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work", "Stopped work", "Moved work"], { apart: true, gate: WAITS_ON_A_FILE, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
      const { c } = stood;
      const [a, stopped, moved] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      expect(await c.startChain(a.id)).toBe("done");
      await startsIn(c, out, a.worktree);
      expect(await c.startChain(stopped.id)).toBe("done");
      await gateWaits(c, stopped.id);
      expect(await c.startChain(moved.id)).toBe("done");
      await gateWaits(c, moved.id);
      expect(c.workItem(moved.id)?.machineWait).toEqual({ name: "Broad gate", since: NOW, ahead: 1 });

      expect((await c.asked({ type: "stopGate", requestId: 2, workItemId: stopped.id })).type).toBe("done");
      const chain = await c.chain(stopped.id, "stopped");
      expect(chain.says).toBe("The broad gate failed: it was stopped before its command started.");
      expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "it was stopped before its command started", gate: { command: WAITS_ON_A_FILE, exitCode: null, output: false } }));
      await c.until(() => (c.workItem(moved.id)?.machineWait?.ahead === 0 ? true : undefined));
      expect(c.workItem(stopped.id)?.machineWait).toBeNull();

      const was = head(moved.worktree);
      write(moved.worktree, "feature.txt", "Another greeting\n");
      const now = commitAll(moved.worktree, "feat: greet again");
      writeFileSync(mark(out, a.worktree, "go"), "");
      const stoppedMoved = await c.chain(moved.id, "stopped");
      expect(stoppedMoved.says).toBe(`The broad gate did not run: the worktree's head moved from ${was.slice(0, 7)} to ${now.slice(0, 7)} while Owlery read the records.`);
      expect(stoppedMoved.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", gate: { command: WAITS_ON_A_FILE, exitCode: null, output: false } });
      expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);

      for (const item of [stopped, moved]) {
        expect(existsSync(mark(out, item.worktree, "started"))).toBe(false);
        expect(await gateEntries(c, item.id, item.id + 10)).toEqual([]);
        expect(c.workItem(item.id)?.machineWait).toBeNull();
        expect(status(item.worktree)).toEqual([]);
      }
      expect(subjects(stopped.worktree)).toEqual(TO_ROUND_1);
      expect(subjects(moved.worktree)).toEqual([...TO_ROUND_1, "feat: greet again"]);
    });
  });

  it("ends the command at its time limit, and records no run of a command that was stopped whatever it exited with: one that takes the signal and exits with 0 has failed", async () => {
    const out = outside();
    const gate = `trap 'exit 0' TERM; ${SLEEPS}`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, gateEnv: env({ OUT: out }), gateLimitMs: 1_000, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const [, shell = 0] = await pidsIn(out);
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe("The broad gate failed: the command reached its time limit and was stopped.");
    expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "the command reached its time limit and was stopped", gate: { command: gate, exitCode: 0, output: false } }));
    await gone([shell]);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await gateEntries(c, a.id, 2)).toMatchObject([{ state: "failed", stopped: "limit" }]);
  });

  it("keeps what first stopped a command as what ended it: a stopGate that arrives after the time limit, while the command that ignores the signal is still being ended, changes neither the chain's sentence nor the run's entry of the ledger", async () => {
    const out = outside();
    // The shell replaces itself with a `sleep` that ignores the signal, so only the kill ends the group: a shell that rested on `wait` could see that builtin return and exit 0 on its own (#477).
    const gate = `trap '' TERM; sleep 30 & echo $! > "$OUT/child"; echo $$ > "$OUT/shell"; exec sleep 30`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, gateEnv: env({ OUT: out }), gateLimitMs: 300, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const pids = await pidsIn(out);
    // A wait that measures time on purpose: within it the 300 ms limit has passed, and the daemon kills the command's group two seconds after the limit.
    await pause(700, "past the limit, before the kill");
    expect((await c.asked({ type: "stopGate", requestId: 2, workItemId: a.id })).type).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe("The broad gate failed: the command reached its time limit and was stopped.");
    expect(chain.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", gate: { exitCode: null } });
    expect(await gateEntries(c, a.id, 3)).toMatchObject([{ state: "failed", stopped: "limit" }]);
    await gone(pids);
  });

  it("writes no record where the tree moved under a command that exited with 0: one that edited a tracked file, one that left an untracked file, and one during which a commit landed on the branch, each with a sentence that names the path or the two commits", async () => {
    const moved = async (gate: string): Promise<{ worktree: string; chain: Chain }> => {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, roleAdapter: roles({ proofer: clean }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", gate: { command: gate, exitCode: 0 } });
      expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
      expect(git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD").split("\n")).not.toContain(GATE_PATH);
      return { worktree: a.worktree, chain };
    };
    const outsideIt = "The broad gate failed: after the run the worktree holds a change no commit holds outside the work item's directory, at";
    const edited = await moved('echo "A parting" >> feature.txt');
    expect(edited.chain.says).toBe(`${outsideIt} feature.txt.`);
    expect(subjects(edited.worktree)).toEqual(TO_ROUND_1);
    expect((await moved("touch left-behind.txt")).chain.says).toBe(`${outsideIt} left-behind.txt.`);
    const landed = await moved('git commit --quiet --allow-empty -m "chore: land during the gate"');
    const [after = "", before = ""] = git(landed.worktree, "log", "-2", "--format=%h").trim().split("\n");
    expect(landed.chain.says).toBe(`The broad gate failed: the worktree's head moved during the run, from ${before} to ${after}, so the command did not run on one commit.`);
    expect(subjects(landed.worktree)).toEqual([...TO_ROUND_1, "chore: land during the gate"]);
  });

  it("refuses a start where the worktree's config.json names no command under the key, an empty one or one of white space alone: the answer names the key, no session starts and nothing is written", async () => {
    for (const gate of [null, "", " \t"]) {
      const { adapter, started } = noted(roles());
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id), JSON.stringify(gate)).toBe('agentory/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository\'s check there, and commit it.');
      expect(started).toEqual([]);
      expect(c.workItem(a.id)?.chain).toBeNull();
      expect(subjects(a.worktree)).toEqual(["feat: greet"]);
      expect(status(a.worktree)).toEqual([]);
    }
  });

  it("starts no command where the key lost its command on the branch since the start: the chain stops before the gate, and says so", async () => {
    const crafter = (cwd: string, prompt: string): string => {
      const said = fixes(cwd, prompt);
      write(cwd, "agentory/config.json", "{}\n");
      git(cwd, "add", "agentory/config.json");
      git(cwd, "commit", "--quiet", "-m", "chore: name no gate");
      return said;
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe('The broad gate did not run: the worktree\'s config.json names no command under "Broad gate".');
    expect(kinds(chain)).toEqual([["round", "finished"], ["fix-pass", "finished"], ["round", "finished"]]);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
  });

  it("starts no command where the head moved, or a change came to stand outside the work item's directory, while the records were read: the chain says which, and the command did not run", async () => {
    const unstarted = async (move: (worktree: string) => void): Promise<{ worktree: string; says: string }> => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work"], { gate: 'echo ran >> "$OUT/runs"; exit 1', gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
      const a = stood.workItems[0]!;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "stopped");
      // The read of the gate's record at the head is held, and the worktree moves before the gate starts.
      const held = heldGit(cleanups, stood.made.base, 'case "$*" in *trail/gate.md*) true ;; *) false ;; esac');
      stood.c.messages.length = 0;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.until(() => (held.waiting() ? true : undefined));
      move(a.worktree);
      held.release();
      const chain = await stood.c.chain(a.id, "stopped");
      expect(kinds(chain)).toEqual([["round", "finished"], ["gate", "failed"]]);
      expect(readFileSync(join(out, "runs"), "utf8")).toBe("ran\n");
      return { worktree: a.worktree, says: chain.says };
    };
    const landed = await unstarted((worktree) => void git(worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: land while the records are read"));
    const [after = "", before = ""] = git(landed.worktree, "log", "-2", "--format=%h").trim().split("\n");
    expect(landed.says).toBe(`The broad gate did not run: the worktree's head moved from ${before} to ${after} while Owlery read the records.`);
    const loose = await unstarted((worktree) => write(worktree, "loose.txt", "left by a person\n"));
    expect(loose.says).toBe("The broad gate did not run: the worktree holds a change no commit holds outside the work item's directory, at loose.txt.");
  });

  it("counts no run but its own, and keeps what the newest run printed in place of the run before: a run block the worktree holds and no commit does leaves the gate owed, the record the daemon commits is built on the file as the head holds it, and a run that printed nothing leaves no output kept", async () => {
    const out = outside();
    // The first run prints and fails, the second prints and passes, and the third passes and prints nothing.
    const gate = 'n=$(cat "$OUT/n" 2>/dev/null || echo 0); echo $((n + 1)) > "$OUT/n"; [ "$n" -ge 2 ] || echo "run $((n + 1))"; [ "$n" -ge 1 ]';
    const { c, runDir, workItems } = await standing(cleanups, ["Cleared work"], { gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const base = a.baseCommit ?? "";
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The broad gate failed: the command exited with code 1.");
    expect(await output(c, a.id, 2)).toEqual({ text: "run 1\n", cut: false });
    const at = head(a.worktree);
    write(a.worktree, GATE_PATH, `${gateRecord(NAME, [[at, base]])}\nA run the person wrote by hand.\n`);
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[at, base]]));
    expect(readFileSync(join(a.worktree, GATE_PATH), "utf8")).toBe(gateRecord(NAME, [[at, base]]));
    expect(await output(c, a.id, 4)).toEqual({ text: "run 2\n", cut: false });
    // A change of a path of the gate's input owes the third run, after a verifying round.
    write(a.worktree, "feature.txt", "Another greeting\n");
    commitAll(a.worktree, "feat: greet again");
    expect((await again(c, a.id, "rested")).stages.at(-3)).toMatchObject({ kind: "gate", state: "finished", gate: { exitCode: 0, output: false } });
    expect(await output(c, a.id, 6)).toBe("Owlery keeps no output of a broad gate of work item 1.");
    expect(existsSync(join(runDir, "gate-output", `${String(a.id)}.txt`))).toBe(false);
  });

  it("gives the command `OWLERY_GATE_NOTES`, a file that does not stand when it starts, in a folder of its own outside the worktree, fails the stage with the reader's sentence where the reader refuses a line of the text a passing run left there, commits the text directly above the run block once the reader takes it, and removes the file and its folder after each run (H3, S8)", async () => {
    const out = outside();
    // The command says in `$OUT` where its notes file is and whether it stood, and writes into it the note `$OUT/note` holds.
    const gate = 'if [ -e "$OWLERY_GATE_NOTES" ]; then echo stood >> "$OUT/stood"; fi; echo "$OWLERY_GATE_NOTES" >> "$OUT/files"; cat "$OUT/note" > "$OWLERY_GATE_NOTES"';
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const base = a.baseCommit ?? "";
    writeFileSync(join(out, "note"), "A note.\n<!-- hidden -->\n");
    expect(await c.startChain(a.id)).toBe("done");
    const refused = await c.chain(a.id, "stopped");
    expect(refused.says).toBe(stoppedSays("gate", 1, "the notes the broad gate's command left hold a line Owlery cannot read, line 2: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment"));
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    const at = head(a.worktree);

    writeFileSync(join(out, "note"), "The file `a.test.ts` failed in the whole run and passed alone.\n\n");
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(`# Broad gate: ${NAME}\n\nThe file \`a.test.ts\` failed in the whole run and passed alone.\n\n\`\`\`iadd\nrun: ${at} against ${base}\n\`\`\`\n`);
    const files = readFileSync(join(out, "files"), "utf8").trim().split("\n");
    expect(files).toHaveLength(2);
    expect(new Set(files).size).toBe(2);
    for (const file of files) {
      expect(file.startsWith(`${a.worktree}/`) || file.startsWith(`${realpathSync(a.worktree)}/`)).toBe(false);
      expect([existsSync(file), existsSync(dirname(file))]).toEqual([false, false]);
    }
    expect(existsSync(join(out, "stood"))).toBe(false);
  });

  it("says which signal ended a command that no stop ended, and records no run of it", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: "kill -KILL $$", roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe("The broad gate failed: the signal SIGKILL ended the command.");
    expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "the signal SIGKILL ended the command", gate: { command: "kill -KILL $$", exitCode: null, output: false } }));
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await gateEntries(c, a.id, 2)).toMatchObject([{ state: "failed", stopped: null }]);
  });

  it("keeps the last characters of a longer output, as many as its bound, and says that the text is cut", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: "printf abcdefghijklmno; exit 1", gateOutputChars: 8, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    expect(await output(c, a.id, 2)).toEqual({ text: "hijklmno", cut: true });
  });

  it("stops where the reader refuses a line of the gate's record the head holds, with the file and the line, and leaves the file as it is, and runs the gate again where the newest run names a commit the repository does not hold, after which the inspection of the cleared commit holds, since only the closing records changed since it", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const base = a.baseCommit ?? "";
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const file = join(a.worktree, GATE_PATH);
    const unread = `${readFileSync(file, "utf8")}\n<!-- a note of the person's -->\n`;
    writeFileSync(file, unread);
    commitAll(a.worktree, "docs: note the gate");
    const stopped = await again(c, a.id, "stopped");
    expect(stopped.says).toMatch(new RegExp(`^The chain stopped: the reader refuses line 7 of ${DIRECTORY}/trail/gate\\.md: the line begins with \`<!--\``, "u"));
    expect(kinds(stopped)).toEqual([["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    // The first start's inspector, and no session since.
    expect(started).toHaveLength(1);
    expect(readFileSync(file, "utf8")).toBe(unread);
    expect(status(a.worktree)).toEqual([]);

    writeFileSync(file, gateRecord(NAME, [["f".repeat(40), base]]));
    const rewritten = commitAll(a.worktree, "docs: name a run no commit bears");
    const rested = await again(c, a.id, "rested");
    expect(kinds(rested).slice(-3)).toEqual([["pull-request", "finished"], ["gate", "finished"], ["pull-request", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [["f".repeat(40), base], [rewritten, base]]));
    // No round and no inspector ran again: the first start's inspector cleared a commit whose tree differs from the head's in the closing records alone.
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);
  });

  it("ends a running command where the daemon closes: the close does not wait for the command's own end, the shell and the process it started have exited, nothing is committed or kept, the run's entry of the ledger says the daemon stopped it, the stored stage holds the shell's process id, and the next daemon reads the chain as stopped while the broad gate ran and runs the broad gate again with no second entry of the cut run (#55, Scope item 8)", async () => {
    const out = outside();
    const stood = await standing(cleanups, ["Cleared work"], { gate: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    expect(await stood.c.startChain(a.id)).toBe("done");
    await gateRuns(stood.c, a.id);
    const pids = await pidsIn(out);
    const before = Date.now();
    await stood.d.close();
    expect(Date.now() - before).toBeLessThan(5_000);
    await gone(pids);
    expect((JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] }).repositories[0]?.workItems[0]?.chain).toMatchObject({ state: "running", says: "The broad gate is running.", stages: [{ kind: "round" }, { kind: "gate", state: "working", pid: pids[1] }] });
    const ledger = (): { stage: unknown; state: string; stopped: string | null }[] => readFileSync(join(stood.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { stage: unknown; state: string; stopped: string | null });
    const entries = ledger();
    expect(entries.at(-1)).toMatchObject({ stage: { role: null, stage: "gate" }, state: "failed", stopped: "daemon" });
    expect(existsSync(join(stood.runDir, "gate-output"))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out);
    const later = await client(await stood.start(), cleanups);
    await later.message("ready");
    // The next daemon reads the cut run as failed with the daemon's end, and starts the chain again, whose records owe the broad gate.
    const again = await later.until(() => {
      const chain = later.workItem(a.id)?.chain;
      return chain?.stages.length === 3 && chain.stages[2]?.state === "working" ? chain : undefined;
    });
    expect(again).toMatchObject({ state: "running", says: "The broad gate is running.", stages: [{ kind: "round" }, { kind: "gate", state: "failed", failure: "the daemon ended while the stage ran", gate: { command: SLEEPS, exitCode: null, output: false } }, { kind: "gate", state: "working" }] });
    expect(again.stages[1]).not.toHaveProperty("pid");
    await pidsIn(out);
    expect(ledger()).toEqual(entries);
  });

  it("ends a running command where the work item is archived, with what ended it in the chain's sentence, and removes what a work item's gate printed where the work item is deleted", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await gateRuns(c, a.id);
    const pids = await pidsIn(out);
    expect((await c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] }, chain: true })).type).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The broad gate failed: the command was ended when the work item was archived.");
    await gone(pids);

    const failing = await standing(cleanups, ["Cleared work"], { gate: "echo kept; exit 1", roleAdapter: roles({ proofer: clean }) });
    const b = failing.workItems[0]!;
    expect(await failing.c.startChain(b.id)).toBe("done");
    await failing.c.chain(b.id, "stopped");
    const file = join(failing.runDir, "gate-output", `${String(b.id)}.txt`);
    expect(readFileSync(file, "utf8")).toBe("kept\n");
    const loss = await failing.c.asked({ type: "readLoss", requestId: 2, id: b.id });
    expect(loss.type).toBe("workItemLoss");
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await failing.c.asked({ type: "deleteWorkItem", requestId: 3, id: b.id, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(existsSync(file)).toBe(false);
  });

  describe("under a repository's module that names a check beyond the broad gate", () => {
    const LINT = { name: "lint", command: { config: "lint" } };
    /** `lint`'s command: it prints and fails until `$OUT/<worktree's folder>.lint` stands, and passes then. */
    const LINTS = 'echo lint ran; [ -e "$OUT/$(basename "$PWD").lint" ] || exit 3';
    /**
     * Commits on the main checkout `repo` the workflow `mine`, the Owl
     * Chain's naming the module `m`, the module `m` whose checks are `lint`
     * and then the broad gate, and the key `Workflow` with `config`'s keys,
     * and merges the main branch into each worktree.
     */
    function lintOnMain(repo: string, worktrees: readonly string[], config: object): void {
      const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
      write(repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
      write(repo, "agentory/inspectors/m.json", JSON.stringify({ ...MODULE_M, checks: [LINT, ...MODULE_M.checks] }));
      write(repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
      write(repo, "agentory/inspectors/m/record.md", "# The record of m\n");
      const file = join(repo, "agentory", "config.json");
      writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), Workflow: "mine", ...config }, null, 2)}\n`);
      commitAll(repo, "feat: the module m with lint");
      const main = git(repo, "symbolic-ref", "--short", "HEAD").trim();
      for (const worktree of worktrees) git(worktree, "merge", "--quiet", "--no-edit", main);
    }
    /** The runs of the gate's record at the worktree's head, each as its commit and the check its `check:` line names, null for the broad gate's; the work item's directory is the one the head holds under `agentory/threads/`. */
    const runsOf = (worktree: string): [string, string | null][] => [...git(worktree, "show", `HEAD:${git(worktree, "ls-tree", "-d", "--name-only", "HEAD", "agentory/threads/").trim()}/trail/gate.md`).matchAll(/run: ([0-9a-f]+) against [0-9a-f]+\n(?:check: (\S[^\n]*)\n)?/gu)].map((run) => [run[1] ?? "", run[2] ?? null]);

    it("runs `lint` and then the broad gate as two stages of the kind gate, commits a block for each pass, `lint`'s naming it, and launches the inspection; stops before any command where config.json names no command for `lint`, naming the check and the key, and with a sentence that names `lint` where it fails, committing nothing (acceptance rows 2, 3 and 4 of #768)", async () => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work"], { gate: "true", gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), bundleDir: BUNDLE });
      const { c, made } = stood;
      const a = stood.workItems[0]!;
      lintOnMain(made.repo, [a.worktree], {});
      expect(await c.startChain(a.id)).toBe("done");
      const unnamed = await c.chain(a.id, "stopped");
      expect(unnamed.says).toBe(`The check lint did not run: the worktree's config.json names no command under "lint" of "Heavy commands", which the check lint of the inspector module runs.`);
      expect(unnamed.stages.filter(({ kind }) => kind === "gate")).toEqual([]);
      expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);

      lintOnMain(made.repo, [a.worktree], { "Heavy commands": { lint: LINTS } });
      const merged = head(a.worktree);
      const failed = await again(c, a.id, "stopped");
      expect(failed.says).toBe("The check lint failed: the command exited with code 3.");
      expect(failed.stages.at(-1)).toEqual(gateStage({ round: 1, state: "failed", failure: "the command exited with code 3", gate: { command: LINTS, check: "lint", exitCode: 3, output: true } }));
      expect(await output(c, a.id, 2)).toEqual({ text: "lint ran\n", cut: false });
      expect([head(a.worktree), existsSync(join(a.worktree, GATE_PATH))]).toEqual([merged, false]);

      writeFileSync(join(out, `${basename(a.worktree)}.lint`), "");
      const rested = await again(c, a.id, "rested");
      expect(kinds(rested)).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
      expect(rested.stages.slice(2, 4).map(({ gate }) => [gate?.command, gate?.check])).toEqual([[LINTS, "lint"], ["true", BROAD_GATE]]);
      const [linted, gated] = git(a.worktree, "log", "--format=%H", `${merged}..HEAD`, "--", GATE_PATH).trim().split("\n").reverse();
      expect(runsOf(a.worktree)).toEqual([[merged, "lint"], [linted, null]]);
      expect(git(a.worktree, "log", "-1", "--format=%s", gated ?? "")).toBe("chore: record the broad gate's run\n");
      // The inspection is owed on the broad gate's commit, the newest run with no `check:` line, and its prompt names `lint`'s run.
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toContain(`target: ${linted ?? ""} against `);
      expect(await gateEntries(c, a.id, 3)).toMatchObject([{ state: "failed" }, { state: "finished" }, { state: "finished" }]);
      expect(readHeavyRuns(stood.runDir).filter(({ name }) => name === "lint" || name === BROAD_GATE_NAME).map(({ name, exitCode }) => [name, exitCode])).toEqual([["lint", 3], ["lint", 0], [BROAD_GATE_NAME, 0]]);
    });

    it("stops the chain with a sentence that names `lint` where a request stops it, runs it no second time, and runs each work item's `lint` in a turn of its own under the entry's name, neither's run counting for the other (acceptance rows 9 and 12 of #768)", async () => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work", "Other work"], { gate: "true", gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), bundleDir: BUNDLE });
      const { c, made } = stood;
      const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      const waits = `echo lint ran; if [ -e "$OUT/$(basename "$PWD").lint" ]; then exit 0; fi; ${SLEEPS}`;
      // `lint`'s entry of `Check inputs` does not read, and its sentence says so.
      lintOnMain(made.repo, [a.worktree, b.worktree], { "Heavy commands": { lint: waits }, "Check inputs": { lint: "src/" } });
      const unread = " Owlery did not read the check lint's input: `lint` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone, so it is every path outside the work item's directory.";
      writeFileSync(join(out, `${basename(b.worktree)}.lint`), "");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await gateRuns(c, a.id)).toMatchObject({ kind: "gate", state: "working" });
      expect(c.workItem(a.id)?.chain?.says).toBe(`The check lint is running.${unread}`);
      await pidsIn(out);
      // The other work item's `lint` asks a turn of its own, under the entry's name, and waits for the first's to end.
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.until(() => (c.workItem(b.id)?.chain?.says === `The check lint waits for the machine.${unread}` ? c.workItem(b.id)?.machineWait?.name : undefined))).toBe("lint");
      // A stop before its command starts names the check too, and the chain started again asks the turn again.
      expect((await c.asked({ type: "stopGate", requestId: 3, workItemId: b.id })).type).toBe("done");
      expect((await c.chain(b.id, "stopped")).says).toBe(`The check lint failed: ${GATE_STOPPED_BEFORE_START}.`);
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.until(() => (c.workItem(b.id)?.chain?.says === `The check lint waits for the machine.${unread}` ? true : undefined))).toBe(true);
      expect((await c.asked({ type: "stopGate", requestId: 4, workItemId: a.id })).type).toBe("done");
      expect(kinds(await c.chain(b.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The check lint failed: the command was stopped at a request before it ended.");
      expect(kinds(stopped)).toEqual([["round", "finished"], ["gate", "failed"]]);
      expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
      expect(runsOf(b.worktree).map(([, check]) => check)).toEqual(["lint", null]);
      // Each work item's run of `lint` has its own line in the runs' file, from its own worktree.
      expect(readHeavyRuns(stood.runDir).filter(({ name }) => name === "lint").map(({ workItemId, folder }) => [workItemId, folder]).sort()).toEqual([[a.id, a.worktree], [b.id, b.worktree]].sort());
    });
  });
});
