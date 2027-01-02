// layer: daemon
// The broad gate of a work item's chain, which the daemon runs once the
// rounds settle. Every session runs on the fake adapter, on a temporary
// repository, and no case starts an agent. A failure the chain hands to a
// crafter's pass, and the stops of that hand-over, stand in
// `chain-gate-failures.test.ts`, and the one entry of a run whose daemon
// closes over it in `chain-gate-closed.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { GATE_STOPPED_BEFORE_START, clearedSays, earlierRunSays, gateAgainSays, stoppedSays } from "../src/daemon/chain/says";
import { FAILED_IN_WORKTREE, RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { earlierLeftWords } from "../src/daemon/gate-leftovers";
import { readHeavyRuns } from "../src/daemon/heavy-runs";
import { macStart } from "../src/daemon/cut-stage-end";
import { BROAD_GATE_NAME } from "../src/daemon/machine-turns";
import { BROAD_GATE, type Chain, type ChainStage } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { WHOLE_TO_BRANCH, clean, fixes, gateRecord, noted, roles } from "./chain-roles";
import { GATE_GIVEN, client, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { memoryWasRead } from "./ps-stand-in";
import { recordReading } from "./recorded-times";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { BUNDLE, MODULE_M } from "./chain-command-run";
import { RUN_TMP, aboveRunBlock, commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** This repository's own broad gate, which a case runs as the command of a work item's gate. */
const OWN_GATE = ownPath("scripts/gate.mjs", __filename);

// Each world's work items take the whole chain up to the branch, so a chain of theirs rests at the cleared inspection: what the gate is and writes ends before the pull request stage, whose cases stand in `chain-pull-request.test.ts`.
/** The work item `Cleared work` with its route and its branch's code, built once for the file. */
const builtWork = world(() => stageWorld("built", undefined, { route: WHOLE_TO_BRANCH }));
/** The same work item once its rounds settled, so a chain started on it runs the broad gate first. */
const settledWork = world(() => stageWorld("settled", undefined, { route: WHOLE_TO_BRANCH }));
/** Two work items as `builtWork`'s, `Cleared work` and `Other work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Other work"], { route: WHOLE_TO_BRANCH }));
/** The work item `Cleared work` whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`). */
const givenWork = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN, route: WHOLE_TO_BRANCH }));
/** The same once its rounds settled. */
const givenSettled = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN, route: WHOLE_TO_BRANCH }));
/** The three work items of `givenApart`. */
const APART = ["Cleared work", "Other work", "Third work"];
/** Three work items once their rounds settled, each in a repository of its own, whose broad gate runs the command a case gives. */
const givenApart = world(() => stageWorld("settled", APART, { apart: true, gate: GATE_GIVEN, route: WHOLE_TO_BRANCH }));

// Each gate is a stand-in command the case names, or this repository's own `scripts/gate.mjs` over a stand-in suite.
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
  /** A folder of `out` that a case gives the daemon to make its runs' folders in, so no process another run on the machine left counts among the leftovers of earlier runs a run again names. */
  const runsIn = (out: string): string => {
    const parent = join(out, "runs");
    mkdirSync(parent);
    return parent;
  };
  /** The words of a run again where no process earlier runs left was running. */
  const NONE_LEFT = earlierLeftWords({ left: [] });
  /** How long the child of `SLEEPS` sleeps, which a case's bound reads: a close that waited for the command's own end would take this long from before the command started. */
  const SLEEP_MS = 30_000;
  /** A command that writes its `TMPDIR` into the folder `$OUT` and leaves a folder in it, quietly where it has none, starts a child and waits, and writes both process ids into `$OUT`. */
  const SLEEPS = `echo "$TMPDIR" > "$OUT/tmp"; mkdir "$TMPDIR/left" 2>/dev/null; sleep ${String(SLEEP_MS / 1000)} & echo $! > "$OUT/child"; echo $$ > "$OUT/shell"; wait`;
  /** The run's folder of a command that wrote its `TMPDIR` into `$OUT/<name>`, one line for each run. */
  const runFolders = (out: string, name = "tmp"): string[] =>
    readFileSync(join(out, name), "utf8")
      .trim()
      .split("\n")
      .map((tmp) => dirname(tmp));
  /** The ids of the shell and the child a waiting command wrote, once both stand. */
  async function pidsIn(c: Client, out: string): Promise<number[]> {
    const read = (name: string): string => (existsSync(join(out, name)) ? readFileSync(join(out, name), "utf8") : "");
    await c.until(() => (read("child").includes("\n") && read("shell").includes("\n") ? true : undefined));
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
  /** Commits `value` under `Test runner` of the repository's `config.json` on `main`, the work items' base, which the main checkout stands on. */
  function runnerOnMain(repo: string, value: string): void {
    const file = join(repo, "agentory", "config.json");
    writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), "Test runner": value }, null, 2)}\n`);
    commitAll(repo, "chore: name the check that runs the suite");
  }
  /** Starts the chain again and gives it once it rests in the state, read from the messages after the start alone. */
  async function again(c: Client, id: number, state: Chain["state"]): Promise<Chain> {
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    return c.chain(id, state);
  }

  it("runs the repository's command once the rounds settle and commits a passed run: the record names the head the command ran on against the work item's base commit, the inspector then clears that commit, the run has one entry of the ledger with no usage, which names the gate and its round and the commit the command ran on, and no session, nothing given and no windows, beside one for each session, a second start runs no stage, a later commit of the work item's directory that is no closing record owes the inspection on that commit and no gate and no round, so the gate ran once (S1), and a later change of a source file owes a round, then the gate and the inspection", async () => {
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
    expect(chain).toEqual({ state: "rested", says: clearedSays(1, read), since: NOW, stages: [gateStage(), inspectionStage(1)], atEnd: true });
    // The ledger holds one entry for each stage: the gate, and the inspector's session, which no call of the inspection's own made.
    const ledger = await c.asked({ type: "readLedger", requestId: 20, workItemId: a.id });
    expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, state }) => [stage, state]) : ledger).toEqual([[{ role: null, stage: "gate" }, "finished"], [{ role: "inspector", stage: "inspection" }, "finished"]]);
    expect(await gateEntries(c, a.id, 2)).toEqual([{ workItemId: a.id, repo: made.repo, branch: a.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 1 }, startedAt: NOW, endedAt: NOW, state: "finished", stopped: null, usage: null, account: null, model: null, head: read, session: null, given: null, windows: null, kept: null, resumed: null }]);
    // `true` printed nothing, so nothing is kept.
    expect(await output(c, a.id, 3)).toBe("Owlery keeps no output of a broad gate of work item 1.");

    // The gate holds at the head, where only the closing records follow its commit, and the inspection names that commit.
    expect((await again(c, a.id, "rested")).stages).toEqual(chain.stages);
    expect(commitsAfterMain(a.worktree)).toEqual(commits);
    // A commit that the next one takes back leaves the tree the gate passed on: the two trees are compared, and no commit between them is walked. The head moved, and no gate and no inspection runs.
    write(a.worktree, `${DIRECTORY}/scratch.md`, "A note the person takes back.\n");
    commitAll(a.worktree, "docs: note the work");
    rmSync(join(a.worktree, DIRECTORY, "scratch.md"));
    commitAll(a.worktree, "docs: take the note back");
    expect(kinds(await again(c, a.id, "rested"))).toEqual(kinds(chain));
    expect(subjects(a.worktree).slice(-2)).toEqual(["docs: note the work", "docs: take the note back"]);

    write(a.worktree, `${DIRECTORY}/notes.md`, "A note of the person's.\n");
    const noted = commitAll(a.worktree, "docs: note the work");
    // The note is no path of the gate's input, every path outside the work item's directory where config.json declares none: the inspection is owed on the note's commit, and the gate's record holds its one run.
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"], ["inspection", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[read, base]]));
    expect(subjects(a.worktree).slice(-2)).toEqual(["docs: note the work", "chore: record the inspector's verdict"]);

    write(a.worktree, "feature.txt", "Another greeting\n");
    commitAll(a.worktree, "feat: greet again");
    const third = await again(c, a.id, "rested");
    expect(third.stages.slice(3).map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"]]);
    const second = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(gateRecord(NAME, [[read, base], [second, base]]));
    expect(commitsAfterMain(a.worktree).slice(-3)).toEqual([{ subject: "chore: record review round 2", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-2.md`] }, GATE_COMMIT, INSPECTION_COMMIT]);
    // Each inspection names the newest commit only the closing records followed, and the three sections stand in the order of their runs.
    expect([...readFileSync(join(a.worktree, DIRECTORY, "inspection.md"), "utf8").matchAll(/^(?:## Run \d+|target: [0-9a-f]{40})/gmu)].map(([line]) => line)).toEqual(["## Run 1", `target: ${read}`, "## Run 2", `target: ${noted}`, "## Run 3", `target: ${second}`]);
    expect(await gateEntries(c, a.id, 7)).toHaveLength(2);
  });

  it("stops the chain as before where the command exits with another code under a route with no review round, which hands no failure to a pass: no record of a run or of a failure is written and nothing is committed, the chain's sentence says the code, the gate's stage has failed, what the command printed is kept in the run folder for the user alone and a daemon started later on that folder answers it too, the other work item's chain goes on, and a later start runs the gate again (S9 of #147)", async () => {
    const gate = 'echo "one case failed"; if [ -e passes ]; then exit 0; fi; exit 3';
    const stood = await standing(cleanups, ["Cleared work", "Other work"], { gate, roleAdapter: roles({ proofer: clean }) });
    const { c } = stood;
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    write(b.worktree, `${DIRECTORY.replace("cleared-work", "other-work")}/routing.md`, routingText(NAME.replace("cleared-work", "other-work"), b.branch ?? "", TODAY, null, WHOLE_TO_BRANCH));
    write(b.worktree, "passes", "");
    commitAll(b.worktree, "test: let the gate pass");
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.startChain(b.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const failed = gateStage({ round: 0, state: "failed", failure: `the command exited with code 3${FAILED_IN_WORKTREE}`, gate: { command: gate, exitCode: 3, output: true } });
    expect(stopped).toEqual({ state: "stopped", says: `The broad gate failed: the command exited with code 3${FAILED_IN_WORKTREE}.`, since: NOW, stages: [failed] });
    expect([existsSync(join(a.worktree, GATE_PATH)), existsSync(join(a.worktree, DIRECTORY, "trail", "gate-failures"))]).toEqual([false, false]);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1.slice(0, 2));
    expect(status(a.worktree)).toEqual([]);
    expect(await output(c, a.id, 3)).toEqual({ text: "one case failed\n", cut: false });
    expect(await gateEntries(c, a.id, 4)).toMatchObject([{ stage: { role: null, stage: "gate" }, state: "failed", stopped: null, usage: null }]);
    const file = join(stood.runDir, "gate-output", `${String(a.id)}.txt`);
    expect([readFileSync(file, "utf8"), statSync(file).mode & 0o777, statSync(join(stood.runDir, "gate-output")).mode & 0o777]).toEqual(["one case failed\n", 0o600, 0o700]);
    expect(existsSync(join(stood.runDir, "gate-output", `${String(a.id)}-failure.json`))).toBe(false);

    expect(kinds(await c.chain(b.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"]]);
    expect(await output(c, b.id, 5)).toEqual({ text: "one case failed\n", cut: false });

    expect(kinds(await again(c, a.id, "stopped"))).toEqual([["gate", "failed"], ["gate", "failed"]]);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1.slice(0, 2));
    expect(await output(c, 99, 7)).toBe("no work item 99");

    const later = await client(await stood.start(), cleanups);
    await later.message("ready");
    expect(await output(later, a.id, 8)).toEqual({ text: "one case failed\n", cut: false });
  });

  it("ends the command at a client's stopGate: the shell and the process it started have exited, the chain stops with what ended the run, nothing is committed, the run's entry of the ledger says a request stopped it, and a stopGate where no gate runs is refused", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect((await c.asked({ type: "stopGate", requestId: 9, workItemId: a.id })) as unknown).toEqual({ type: "error", requestId: 9, message: "No broad gate of work item 1 is running." });
    expect(await c.startChain(a.id)).toBe("done");
    // A working gate holds the id of the shell that leads its command's process group (#55, Scope item 8).
    expect(await gateRuns(c, a.id)).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: GATE_GIVEN, exitCode: null, output: false }, pid: expect.any(Number) as number, boot: macStart() ?? undefined }));
    expect(c.workItem(a.id)?.chain).toMatchObject({ state: "running", says: "The broad gate is running." });
    const pids = await pidsIn(c, out);
    expect(await output(c, a.id, 2)).toBe("Owlery keeps no output of a broad gate of work item 1.");
    expect((await c.asked({ type: "stopGate", requestId: 3, workItemId: a.id })).type).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe("The broad gate failed: the command was stopped at a request before it ended.");
    expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "the command was stopped at a request before it ended", gate: { command: GATE_GIVEN, exitCode: null, output: false } }));
    // The run's folder went with what the command left in it before the stage failed (S3 of #604).
    expect(runFolders(out).map(existsSync)).toEqual([false]);
    await gone(pids);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await gateEntries(c, a.id, 4)).toMatchObject([{ state: "failed", stopped: "request", usage: null }]);
    expect((await c.asked({ type: "stopGate", requestId: 5, workItemId: a.id })).type).toBe("error");
    expect((await c.asked({ type: "stopGate", requestId: 6, workItemId: "1" as unknown as number })).type).toBe("error");
  });

  describe("the machine's turn", () => {
    /** A command that writes its `TMPDIR` and marks its start in `$OUT` with its worktree folder's name, waits until a file of that name ending `.go` stands there, and marks its end. */
    const WAITS_ON_A_FILE = 'echo "$TMPDIR" > "$OUT/$(basename "$PWD").tmp"; touch "$OUT/$(basename "$PWD").started"; while [ -d "$OUT" ] && [ ! -e "$OUT/$(basename "$PWD").go" ]; do sleep 0.05; done; touch "$OUT/$(basename "$PWD").ended"';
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
      const stood = await standing(cleanups, APART, { world: givenApart, gateCommand: WAITS_ON_A_FILE, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
      const { c } = stood;
      const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      expect(a.repo).not.toBe(b.repo);
      expect(await c.startChain(a.id)).toBe("done");
      await startsIn(c, out, a.worktree);
      expect(await c.startChain(b.id)).toBe("done");
      expect(await gateWaits(c, b.id)).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: GATE_GIVEN, exitCode: null, output: false, waits: true } }));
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
      // The lists that hold the second gate at work can reach the client after its command's sign.
      const works = await c.until(() => c.workItem(b.id)?.chain?.stages.slice(-1).find((stage) => stage.kind === "gate" && stage.state === "working" && stage.gate?.waits !== true));
      expect(c.workItem(b.id)?.machineWait).toBeNull();
      expect(works).toEqual(gateStage({ state: "working", endedAt: null, gate: { command: GATE_GIVEN, exitCode: null, output: false }, pid: expect.any(Number) as number, boot: macStart() ?? undefined }));
      writeFileSync(mark(out, b.worktree, "go"), "");
      for (const item of [a, b]) {
        expect(kinds(await c.chain(item.id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"]]);
        expect(await gateEntries(c, item.id, item.id + 10)).toMatchObject([{ state: "finished", stopped: null }]);
      }
      // Each gate ran in a folder of its own, and neither stands once its run has ended (S3 and S4 of #604).
      const folders = [a, b].flatMap((item) => runFolders(out, `${basename(item.worktree)}.tmp`));
      expect(new Set(folders).size).toBe(2);
      expect(folders.map(existsSync)).toEqual([false, false]);
    });

    /** A command that fails on its first run in a worktree, once `go` stands in `$OUT`, and passes on every later one, each run leaving a note of its own and a line of its `TMPDIR` in `$OUT/tmps`. */
    const FAILS_ONCE = 'echo "$TMPDIR" >> "$OUT/tmps"; if [ -e "$OUT/$(basename "$PWD").failed" ]; then echo "The second run passed over a file." > "$OWLERY_GATE_NOTES"; exit 0; fi; echo "The first run failed." > "$OWLERY_GATE_NOTES"; touch "$OUT/$(basename "$PWD").failed"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done; exit 3';

    it("runs a broad gate that failed while the machine was over its load once more, alone, once the command that took the turn meanwhile has ended, whatever the load, and records the pass with a sentence that names the earlier run above its run block, each run a stage and an entry of the ledger of its own (scenario F)", async () => {
      const out = outside();
      const load = { now: 9 };
      const read = memoryWasRead(cleanups);
      const stood = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: FAILS_ONCE, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }), load: () => load.now, cores: 4 });
      const { c } = stood;
      const [item] = stood.workItems as [(typeof stood.workItems)[number]];
      expect(await c.startChain(item.id)).toBe("done");
      await c.until(() => (existsSync(join(out, `${basename(item.worktree)}.failed`)) && read() ? true : undefined));
      // A command that asks while the first run runs takes the turn after it, and the second run waits for it to end and for nothing else.
      const other = stood.d.turnGiver().ask({ folder: out, name: "test", place: "build", alone: false });
      writeFileSync(join(out, "go"), "");
      const waiting = await c.until(() => {
        const stages = c.workItem(item.id)?.chain?.stages ?? [];
        return stages.filter((stage) => stage.kind === "gate").length === 2 ? stages : undefined;
      });
      expect(waiting.at(-2)).toEqual(gateStage({ state: "failed", failure: `the command exited with code 3${FAILED_IN_WORKTREE}`, gate: { command: GATE_GIVEN, exitCode: 3, output: false } }));
      expect(waiting.at(-1)).toMatchObject({ kind: "gate", state: "working", gate: { exitCode: null, waits: true } });
      expect(c.workItem(item.id)?.chain?.says).toBe(gateAgainSays(BROAD_GATE, NONE_LEFT));
      const held = await other.turn;
      // A wait that measures time on purpose: the second run holds no turn while the other command does, whatever the load, and a run that took one would have within it.
      await pause(200, "a run that took a turn while another command holds it");
      expect(kinds(c.workItem(item.id)?.chain as Chain).at(-1)).toEqual(["gate", "working"]);
      expect(existsSync(join(item.worktree, GATE_PATH))).toBe(false);
      held?.end();
      expect(kinds(await c.chain(item.id, "rested"))).toEqual([["gate", "failed"], ["gate", "finished"], ["inspection", "finished"]]);
      const record = readFileSync(join(item.worktree, GATE_PATH), "utf8");
      // The second run's note stands between the earlier run's sentence and the run block, and the first run's, which failed, is dropped.
      expect(record).toContain(`\n\n${earlierRunSays({ commit: /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "", ended: "exit code 3", load: 9, cores: 4, beside: 0, left: NONE_LEFT })}\n\nThe second run passed over a file.\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: `);
      expect(record).not.toContain("The first run failed.");
      // The run again for the load had a folder of its own, and neither run's stands, the failed one's among them (S3 and S4 of #604).
      const folders = runFolders(out, "tmps");
      expect(new Set(folders).size).toBe(2);
      expect(folders.map(existsSync)).toEqual([false, false]);
      expect(await gateEntries(c, item.id, 11)).toMatchObject([{ state: "failed" }, { state: "finished" }]);
      // Each run has its line in the runs' file: the first over the load it started at, and the second alone, over the load it started at too: it waited for no load.
      // The first run ended after a reading of its memory had come. The second may end before one does, as a loaded run met (#510), so its memory is not read here.
      expect(readHeavyRuns(stood.runDir).filter((run) => run.name === BROAD_GATE_NAME)).toMatchObject([
        { workItemId: item.id, exitCode: 3, load: 9, beside: false, alone: false, peakFootprint: expect.any(Number) },
        { workItemId: item.id, exitCode: 0, load: 9, beside: false, alone: true },
      ]);
    });

    it("hands a gate that failed with the machine calm to a pass after one run, and stops the chain as before, naming both runs, where the second run, alone, was no failure alone, as one a signal ended (scenarios G and H, S1 and S9 of #147)", async () => {
      const out = outside();
      const load = { now: 1 };
      // The first run in a worktree fails, and a later one is ended by a signal the command sends itself, so it is no failure alone.
      const gate = '[ -e "$OUT/$(basename "$PWD").ran" ] && kill -TERM $$; touch "$OUT/$(basename "$PWD").ran"; exit 3';
      const stood = await standing(cleanups, APART, { world: givenApart, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean, crafter: () => undefined }), load: () => load.now, cores: 4 });
      const { c } = stood;
      const [calm, loaded] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
      expect(await c.startChain(calm.id)).toBe("done");
      const once = await c.chain(calm.id, "stopped");
      expect(kinds(once)).toEqual([["gate", "failed"], ["fix-pass", "failed"]]);
      expect(await gateEntries(c, calm.id, 11)).toHaveLength(1);
      expect(git(calm.worktree, "log", "-1", "--format=%s", "HEAD")).toBe("chore: record failure 1 of a check\n");

      // A load above the cores starts the second run on its turn alone at once.
      load.now = 9;
      expect(await c.startChain(loaded.id)).toBe("done");
      const twice = await c.chain(loaded.id, "stopped");
      // The sentence of two runs is `gate-stage.test.ts`'s call of `lastFailedWhy`; the case reads the one the chain says.
      expect(twice.says).toBe(`The broad gate failed: the command exited with code 3 on its first run, while the machine was over its load and no process left by an earlier run was running, and the signal SIGTERM ended the command on its second, which ran alone, both${FAILED_IN_WORKTREE}.`);
      expect(kinds(twice)).toEqual([["gate", "failed"], ["gate", "failed"]]);
      expect(await gateEntries(c, loaded.id, 12)).toMatchObject([{ state: "failed", stopped: null }, { state: "failed", stopped: null }]);
      // No record of a run or of a failure was written.
      expect(execFileSync("git", ["ls-files", "--others", "--cached", "--", "agentory/threads"], { cwd: loaded.worktree, encoding: "utf8" })).not.toMatch(/trail\/gate\.md|gate-failures/u);
    });

    it("ends the ask of a gate that waits and starts no command, where a stopGate arrives or the worktree's head moves during the wait: neither command runs once the turn frees, no record or ledger entry is written, and each chain stops with what ended its wait", async () => {
      const out = outside();
      const stood = await standing(cleanups, APART, { world: givenApart, gateCommand: WAITS_ON_A_FILE, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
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
      expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: "it was stopped before its command started", gate: { command: GATE_GIVEN, exitCode: null, output: false } }));
      await c.until(() => (c.workItem(moved.id)?.machineWait?.ahead === 0 ? true : undefined));
      expect(c.workItem(stopped.id)?.machineWait).toBeNull();

      const was = head(moved.worktree);
      write(moved.worktree, "feature.txt", "Another greeting\n");
      const now = commitAll(moved.worktree, "feat: greet again");
      writeFileSync(mark(out, a.worktree, "go"), "");
      const stoppedMoved = await c.chain(moved.id, "stopped");
      expect(stoppedMoved.says).toBe(`The broad gate did not run: the worktree's head moved from ${was.slice(0, 7)} to ${now.slice(0, 7)} while Owlery read the records.`);
      expect(stoppedMoved.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", gate: { command: GATE_GIVEN, exitCode: null, output: false } });
      expect(kinds(await c.chain(a.id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"]]);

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
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: gate, gateEnv: env({ OUT: out }), gateLimitMs: 1_000, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const [, shell = 0] = await pidsIn(c, out);
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The broad gate failed: the command reached its time limit and was stopped${FAILED_IN_WORKTREE}.`);
    expect(chain.stages.at(-1)).toEqual(gateStage({ state: "failed", failure: `the command reached its time limit and was stopped${FAILED_IN_WORKTREE}`, gate: { command: GATE_GIVEN, exitCode: 0, output: false } }));
    expect(runFolders(out).map(existsSync)).toEqual([false]);
    await gone([shell]);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    expect(await gateEntries(c, a.id, 2)).toMatchObject([{ state: "failed", stopped: "limit" }]);
  });

  it("leaves out of its time limit the time the command says it waited for the machine, so a gate that ran past the limit beside its wait passes, and the limit of the run before it, which has ended, stops nothing (S12 of #2224)", async () => {
    const out = outside();
    // The first run ends at once with a note the record's reader refuses. The second says in one line that it waits for the next 29 s, and goes on past both runs' limits of 6 s by itself. The 6 s are room for a Mac at work to start the second run's shell and have its line written.
    const gate = `if [ ! -e "$OUT/ran" ]; then : > "$OUT/ran"; echo '\`\`\`aicd' > "$OWLERY_GATE_NOTES"; exit 0; fi; now=$(date +%s); echo "\${now}000 $((now + 29))000" > "$OWLERY_GATE_WAITS"; sleep 7`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: gate, gateEnv: env({ OUT: out }), gateLimitMs: 6_000, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["gate", "failed"], ["gate", "finished"], ["inspection", "finished"]]);
  });

  it("keeps what first stopped a command as what ended it: a stopGate that arrives after the time limit, while the command that ignores the signal is still being ended, changes neither the chain's sentence nor the run's entry of the ledger", async () => {
    const out = outside();
    // The shell replaces itself with a `sleep` that ignores the signal, so only the kill ends the group: a shell that rested on `wait` could see that builtin return and exit 0 on its own (#477).
    const gate = `trap '' TERM; sleep 30 & echo $! > "$OUT/child"; echo $$ > "$OUT/shell"; exec sleep 30`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: gate, gateEnv: env({ OUT: out }), gateLimitMs: 300, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const pids = await pidsIn(c, out);
    // A wait that measures time on purpose: within it the 300 ms limit has passed, and the daemon kills the command's group two seconds after the limit.
    await pause(700, "past the limit, before the kill");
    expect((await c.asked({ type: "stopGate", requestId: 2, workItemId: a.id })).type).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The broad gate failed: the command reached its time limit and was stopped${FAILED_IN_WORKTREE}.`);
    expect(chain.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", gate: { exitCode: null } });
    expect(await gateEntries(c, a.id, 3)).toMatchObject([{ state: "failed", stopped: "limit" }]);
    await gone(pids);
  });

  it("runs no broad gate where the base names the check on GitHub that runs it: the inspector clears the commit of round 1's record, no gate stage, no record, no entry of the ledger and no turn on the machine stands for it, and the work item's inspection reads cleared (acceptance rows 24 and 30 of #1795)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: "exit 1", roleAdapter: roles({ proofer: clean }) });
    const { c, made } = stood;
    const a = stood.workItems[0]!;
    runnerOnMain(made.repo, "suite");
    const read = head(a.worktree);
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["inspection", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toContain(`target: ${read} against `);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(await gateEntries(c, a.id, 2)).toEqual([]);
    expect(readHeavyRuns(stood.runDir)).toEqual([]);
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.inspection?.commit : undefined))).toBe(read);
  });

  it("runs no broad gate under a named check where the route takes no review round and ends at the branch, so no round record names the base: the daemon reads the key at the bases the work item stores (acceptance rows 24 and 28 of #1795)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 1", roleAdapter: roles({}) });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    runnerOnMain(made.repo, "suite");
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["inspection", "finished"]]);
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
  });

  it("runs the broad gate where the base's `Test runner` does not read, and the chain's sentence while the gate waits for its turn and while the command runs says which value it did not read (acceptance row 3 of #1795)", async () => {
    const out = outside();
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    runnerOnMain(made.repo, "");
    const other = await d.turnGiver().ask({ folder: out, name: "test", place: "build", alone: false }).turn;
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.until(() => (c.workItem(a.id)?.chain?.stages.at(-1)?.gate?.waits === true ? c.workItem(a.id)?.chain?.says : undefined))).toMatch(/^The broad gate waits for the machine\. At the work item's base, .* holds an empty string, .*, so Owlery runs the broad gate on this machine\.$/u);
    other?.end();
    await gateRuns(c, a.id);
    expect(await c.until(() => (c.workItem(a.id)?.chain?.stages.at(-1)?.gate?.waits === true ? undefined : c.workItem(a.id)?.chain?.says))).toBe("The broad gate is running. At the work item's base, `Test runner` of `agentory/config.json` holds an empty string, and its value is `local` or the name of one check, as GitHub lists it on a pull request, so Owlery runs the broad gate on this machine.");
    const pids = await pidsIn(c, out);
    expect((await c.asked({ type: "stopGate", requestId: 2, workItemId: a.id })).type).toBe("done");
    await c.chain(a.id, "stopped");
    await gone(pids);
  });

  it("refuses a start where the worktree's config.json names no command under the key: the answer names the key, no session starts and nothing is written", async () => {
    // A key that names an empty command or one of white space alone is refused the same way (`chain-start-refusal.ts#whyNoStart`), which its calls in `chain-start-refusal.test.ts` read.
    const gate = null;
    const { adapter, started } = noted(roles());
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id), JSON.stringify(gate)).toBe('agentory/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository\'s check there, and commit it.');
    expect(started).toEqual([]);
    expect(c.workItem(a.id)?.chain).toBeNull();
    expect(subjects(a.worktree)).toEqual(["feat: greet"]);
    expect(status(a.worktree)).toEqual([]);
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
      // At the ceiling of one round the failed run hands no failure to a pass, so the chain stops after it.
      const stood = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: 'echo ran >> "$OUT/runs"; exit 1', gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), roundsCeiling: 1 });
      const a = stood.workItems[0]!;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "stopped");
      // The chain's read of the commits after the round is held, which it makes once it has read the head, and the worktree moves before the gate starts. A read of the gate's record would not do: the daemon makes one for its lists too, which can still run when the stopped chain is told, and the worktree would then move before the chain read the head.
      const held = heldGit(cleanups, stood.made.base, 'case "$*" in "rev-list "*" --reverse --parents "*) true ;; *) false ;; esac');
      stood.c.messages.length = 0;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.until(() => (held.waiting() ? true : undefined));
      move(a.worktree);
      held.release();
      const chain = await stood.c.chain(a.id, "stopped");
      expect(kinds(chain)).toEqual([["gate", "failed"]]);
      expect(readFileSync(join(out, "runs"), "utf8")).toBe("ran\n");
      return { worktree: a.worktree, says: chain.says };
    };
    const landed = await unstarted((worktree) => void git(worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: land while the records are read"));
    const [after = "", before = ""] = git(landed.worktree, "log", "-2", "--format=%h").trim().split("\n");
    expect(landed.says).toBe(`The broad gate did not run: the worktree's head moved from ${before} to ${after} while Owlery read the records.`);
    const loose = await unstarted((worktree) => write(worktree, "loose.txt", "left by a person\n"));
    expect(loose.says).toBe("The broad gate did not run: the worktree holds a change no commit holds outside the work item's directory, at loose.txt.");
  });

  it("keeps what the newest run printed in place of the run before, and keeps no output of a run that printed nothing; a run that failed alone at the ceiling of rounds is handed to no pass, and the chain stops naming the ceiling (S5 of #147)", async () => {
    const out = outside();
    // The first run prints and fails, the second prints and passes, and the third passes and prints nothing.
    const gate = 'n=$(cat "$OUT/n" 2>/dev/null || echo 0); echo $((n + 1)) > "$OUT/n"; [ "$n" -ge 2 ] || echo "run $((n + 1))"; [ "$n" -ge 1 ]';
    const { c, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), roundsCeiling: 1 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe(`The broad gate failed: the command exited with code 1${FAILED_IN_WORKTREE}, and round 1 is at the ceiling of rounds, 1, or past it, so no fix pass is handed the failure.`);
    expect(existsSync(join(a.worktree, DIRECTORY, "trail", "gate-failures"))).toBe(false);
    expect(await output(c, a.id, 2)).toEqual({ text: "run 1\n", cut: false });
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["gate", "failed"], ["gate", "finished"], ["inspection", "finished"]]);
    expect(await output(c, a.id, 4)).toEqual({ text: "run 2\n", cut: false });
    // A change of a path of the gate's input owes the third run, after a verifying round.
    write(a.worktree, "feature.txt", "Another greeting\n");
    commitAll(a.worktree, "feat: greet again");
    expect((await again(c, a.id, "rested")).stages.at(-2)).toMatchObject({ kind: "gate", state: "finished", gate: { exitCode: 0, output: false } });
    expect(await output(c, a.id, 6)).toBe("Owlery keeps no output of a broad gate of work item 1.");
    expect(existsSync(join(runDir, "gate-output", `${String(a.id)}.txt`))).toBe(false);
  });

  it("gives the command `OWLERY_GATE_NOTES`, a file that does not stand when it starts, in a folder of its own outside the worktree, fails the stage with the reader's sentence where the reader refuses a line of the text a passing run left there, commits the text directly above the run block once the reader takes it, and removes the file and its folder after each run (H3, S8)", async () => {
    const out = outside();
    // The command says in `$OUT` where its notes file is and whether it stood, and writes into it the note `$OUT/note` holds.
    const gate = 'if [ -e "$OWLERY_GATE_NOTES" ]; then echo stood >> "$OUT/stood"; fi; echo "$OWLERY_GATE_NOTES" >> "$OUT/files"; cat "$OUT/note" > "$OWLERY_GATE_NOTES"';
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const base = a.baseCommit ?? "";
    writeFileSync(join(out, "note"), "A note.\n```aicd\n");
    expect(await c.startChain(a.id)).toBe("done");
    const refused = await c.chain(a.id, "stopped");
    expect(refused.says).toBe(stoppedSays("gate", 1, "the notes the broad gate's command left hold a line Owlery cannot read, line 2: the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks"));
    expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
    const at = head(a.worktree);

    writeFileSync(join(out, "note"), "The file `a.test.ts` failed in the whole run and passed alone.\n\n");
    expect(kinds(await again(c, a.id, "rested"))).toEqual([["gate", "failed"], ["gate", "finished"], ["inspection", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(`# Broad gate: ${NAME}\n\nThe file \`a.test.ts\` failed in the whole run and passed alone.\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: ${at} against ${base}\n\`\`\`\n`);
    const files = readFileSync(join(out, "files"), "utf8").trim().split("\n");
    expect(files).toHaveLength(2);
    expect(new Set(files).size).toBe(2);
    for (const file of files) {
      expect(file.startsWith(`${a.worktree}/`) || file.startsWith(`${realpathSync(a.worktree)}/`)).toBe(false);
      expect([existsSync(file), existsSync(dirname(file))]).toEqual([false, false]);
    }
    expect(existsSync(join(out, "stood"))).toBe(false);
  });

  it("runs the command with `TMPDIR` the folder `tmp` of a folder of the run's own under `/tmp`, and `OWLERY_GATE_NOTES` the file `notes.md` of that folder, so a child the command's program left running names the run's folder in its arguments, the committed record names that child, read with the machine's `ps`, directly above the run block, and the folder no longer stands once the stage has ended (S1 and S6 of #604, S1 of #602)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: leavingCommand(out), gateEnv: env(), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"]]);
    const left = leftIn(out);
    cleanups.push(() => endChild(left.child));
    expect(left.tmp).toMatch(RUN_TMP);
    expect(left.notes).toBe(join(dirname(left.tmp), "notes.md"));
    expect(alive(left.child)).toBe(true);
    expect(commandLine(left.child)).toBe(`/bin/sh ${left.tmp}/left.sh ${out}`);
    const named = `Once its command had ended, the run below left 1 process running: \`/bin/sh ${left.tmp}/left.sh ${out}\` (pid ${String(left.child)}, running for `.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    // The child runs with an empty environment, so nothing shows where it comes from; and where a gate runs the suite, the child's arguments name the folder of that run too, since the case's folder stands in it.
    const says = aboveRunBlock(git(a.worktree, "show", `HEAD:${GATE_PATH}`));
    expect(says, says).toMatch(new RegExp(`^${named}[0-9:-]+, [0-9:.]+ of CPU, not ended: (?:nothing shows that the run started it|it belongs to a run that still runs)\\)\\.$`, "u"));
    expect(existsSync(dirname(left.tmp))).toBe(false);
  });

  it("stops the chain before the gate asks for its turn where the run's folder cannot be made, with a sentence that says the folder was not made and why, and the command does not run (S5 of #604)", async () => {
    const out = outside();
    const parent = join(out, "a-file");
    writeFileSync(parent, "");
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: 'touch "$OUT/gate.ran"', gateEnv: env({ OUT: out }), gateFolderParent: parent, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toMatch(new RegExp(`^The broad gate did not run: the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-gate-${String(process.pid)}-XXXXXX'\\.$`, "u"));
    expect(existsSync(join(out, "gate.ran"))).toBe(false);
    expect(subjects(a.worktree)).toEqual(TO_ROUND_1);
  });

  it("commits, where the command is this repository's own `scripts/gate.mjs` over a suite that stands in for its run, the line of the test files the run skipped whole right below the run's line and above the run block, which the reader takes (A7 of #1140)", async () => {
    const out = outside();
    // The suite's `pnpm` stands in: the typecheck passes, and the run of every test file passes and writes the reporter's record of one file skipped whole.
    const bin = join(out, "bin");
    mkdirSync(bin);
    standIn(join(bin, "pnpm"), `if [ "$4" = "test" ]; then printf '%s' '{"reason":"passed","unhandled":0,"files":[],"skipped":["apps/desktop/test/launch.test.ts"]}' > "$OWLERY_TEST_FAILURES"; fi`);
    const gate = `"${process.execPath}" "${OWN_GATE}"`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}`, ELECTRON_RUN_AS_NODE: "1" }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    // The gate's documents' leg reads the README and its Korean twin, and its line of the skipped files reads the app's package.
    for (const readme of ["README.md", "README.ko.md"]) write(a.worktree, readme, "# A title\n");
    write(a.worktree, "apps/desktop/package.json", `${JSON.stringify({ name: "@owlery/desktop", scripts: { "measure:launch": "OWLERY_MEASURE_LAUNCH=1 node scripts/test-in-electron.mjs test/launch.test.ts" } })}\n`);
    commitAll(a.worktree, "feat: the documents and the app's package");
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toMatch(
      new RegExp(
        `^# Broad gate: ${NAME}\\n\\nThe gate at ([0-9a-f]{12}) ran the typecheck and every test file [^\\n]*: passed\\.[^\\n]*\\n` +
          "The run at \\1 skipped 1 test file whole, so what each reaches stays unrun by this run: `apps/desktop/test/launch\\.test\\.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`\\.\\n\\n" +
          `${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: \\1`,
        "u",
      ),
    );
  });

  it("keeps the last characters of a longer output, as many as its bound, and says that the text is cut", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: "printf abcdefghijklmno; exit 1", gateOutputChars: 8, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    expect(await output(c, a.id, 2)).toEqual({ text: "hijklmno", cut: true });
  });

  it("ends a running command where the daemon closes: the close does not wait for the command's own end, the shell and the process it started have exited, nothing is committed or kept, the run's entry of the ledger says the daemon stopped it, the stored stage holds the shell's process id, and the next daemon reads the chain as stopped while the broad gate ran and runs the broad gate again with no second entry of the cut run (#55, Scope item 8)", async () => {
    const out = outside();
    const stood = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    // The command's sleep starts with the chain's gate, so the clock that bounds the close starts before the chain does.
    const started = Date.now();
    expect(await stood.c.startChain(a.id)).toBe("done");
    await gateRuns(stood.c, a.id);
    const pids = await pidsIn(stood.c, out);
    const closing = Date.now();
    await stood.d.close();
    const ended = Date.now();
    recordReading("the milliseconds the daemon's close took with the gate's command running", ended - closing);
    expect(ended - started).toBeLessThan(SLEEP_MS);
    await gone(pids);
    // The cut run removes its folder once its command has ended, and the close does not wait for that removal (S3 of #604).
    const [folder = ""] = runFolders(out);
    await until(() => (existsSync(folder) ? undefined : true), "the cut run's folder removed", { read: () => folder });
    expect((JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] }).repositories[0]?.workItems[0]?.chain).toMatchObject({ state: "running", says: "The broad gate is running.", stages: [{ kind: "gate", state: "working", pid: pids[1] }] });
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
      return chain?.stages.length === 2 && chain.stages[1]?.state === "working" ? chain : undefined;
    });
    expect(again).toMatchObject({ state: "running", says: "The broad gate is running.", stages: [{ kind: "gate", state: "failed", failure: "the daemon ended while the stage ran", gate: { command: GATE_GIVEN, exitCode: null, output: false } }, { kind: "gate", state: "working" }] });
    expect(again.stages[0]).not.toHaveProperty("pid");
    await pidsIn(later, out);
    expect(ledger()).toEqual(entries);
  });

  it("ends a running command where the work item is archived, with what ended it in the chain's sentence, and removes what a work item's gate printed where the work item is deleted", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: SLEEPS, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await gateRuns(c, a.id);
    const pids = await pidsIn(c, out);
    expect((await c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] }, chain: true })).type).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The broad gate failed: the command was ended when the work item was archived.");
    await gone(pids);

    const failing = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: "echo kept; exit 1", roleAdapter: roles({ proofer: clean }) });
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

  it("runs, on a copy of a world whose rounds settled, the command and the environment a case gives the daemon `standing` starts on it, with the copy at its world's stage before the gate, and the world's own command where the case gives none; a case that gives a command on a world that does not run one, with no environment for the gate, or on a world it builds, is refused (A2 of #1045)", async () => {
    const out = outside();
    const given = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: 'echo "$GREETING" > "$OUT/ran"', gateEnv: env({ OUT: out, GREETING: "hello" }), roleAdapter: roles() });
    const a = given.workItems[0]!;
    // The copy holds the commits of its world's stage and no change: the command reached the daemon alone.
    expect([subjects(a.worktree), status(a.worktree)]).toEqual([TO_ROUND_1, []]);
    expect(await given.c.startChain(a.id)).toBe("done");
    const chain = await given.c.chain(a.id, "rested");
    expect(readFileSync(join(out, "ran"), "utf8")).toBe("hello\n");
    expect(chain.stages[0]).toEqual(gateStage({ gate: { command: GATE_GIVEN, exitCode: 0, output: false } }));

    const plain = await standing(cleanups, ["Cleared work"], { world: givenSettled, roleAdapter: roles() });
    const b = plain.workItems[0]!;
    expect(await plain.c.startChain(b.id)).toBe("done");
    expect((await plain.c.chain(b.id, "rested")).stages[0]).toEqual(gateStage({ gate: { command: GATE_GIVEN, exitCode: 0, output: false } }));

    await expect(standing(cleanups, ["Cleared work"], { world: settledWork, gateCommand: "exit 3" })).rejects.toThrow(`A case gives its broad gate's command on a copy of a world whose config.json names ${JSON.stringify(GATE_GIVEN)} under "Broad gate", and this world's names "true": build it with \`gate: GATE_GIVEN\`.`);
    await expect(standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: "exit 3", gateEnv: undefined })).rejects.toThrow("A case that gives its broad gate's command on a copy gives the gate an environment, which the command reaches the gate through, and this one names none.");
    await expect(standing(cleanups, ["Cleared work"], { gateCommand: "exit 3" })).rejects.toThrow("A case that builds its own world gives its broad gate's command as `gate`, which its config.json then names, and `gateCommand` only on a copy of a world.");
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

    it("runs `lint` and then the broad gate as two stages of the kind gate, commits a block for each pass, `lint`'s naming it, and launches the inspection; stops before any command where config.json names no command for `lint`, naming the check and the key; and hands a failure of `lint` to a crafter's pass as it hands the broad gate's, its record and the pass's sentence naming `lint`, and runs `lint` again after the round that read the fix (acceptance rows 2, 3 and 4 of #768, A9 of #147)", async () => {
      const out = outside();
      let watching: Client | undefined;
      let passSays: string | undefined;
      // The pass on `lint`'s failure lets the next run pass, and commits a change of the work for the round to read.
      const crafter = async (cwd: string): Promise<string> => {
        passSays = await watching?.until(() => {
          const says = watching?.workItem(1)?.chain?.says;
          return says?.startsWith("The fix pass") === true ? says : undefined;
        });
        writeFileSync(join(out, `${basename(cwd)}.lint`), "");
        write(cwd, "linted.txt", "linted\n");
        const commit = commitAll(cwd, "fix: let lint pass");
        return ["```aicd", `verdict: fixed ${commit}`, "case: lint ran", "```", ""].join("\n");
      };
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean, crafter }), bundleDir: BUNDLE });
      const { c, made } = stood;
      watching = c;
      const a = stood.workItems[0]!;
      lintOnMain(made.repo, [a.worktree], {});
      expect(await c.startChain(a.id)).toBe("done");
      const unnamed = await c.chain(a.id, "stopped");
      expect(unnamed.says).toBe(`The check lint did not run: the worktree's config.json names no command under "lint" of "Heavy commands", which the check lint of the inspector module runs.`);
      expect(unnamed.stages.filter(({ kind }) => kind === "gate")).toEqual([]);
      expect(existsSync(join(a.worktree, GATE_PATH))).toBe(false);

      lintOnMain(made.repo, [a.worktree], { "Heavy commands": { lint: LINTS } });
      const merged = head(a.worktree);
      const rested = await again(c, a.id, "rested");
      expect(kinds(rested)).toEqual([["round", "finished"], ["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["gate", "finished"], ["inspection", "finished"]]);
      expect(rested.stages[1]).toEqual(gateStage({ round: 1, state: "failed", failure: `the command exited with code 3${FAILED_IN_WORKTREE}`, gate: { command: LINTS, check: "lint", exitCode: 3, output: true } }));
      expect(rested.stages.slice(4, 6).map(({ gate }) => [gate?.command, gate?.check])).toEqual([[LINTS, "lint"], ["true", BROAD_GATE]]);
      expect(passSays).toBe("The fix pass of failure 1 of the check lint is running.");
      expect(git(a.worktree, "show", `${merged}..HEAD`, "--format=", "--", `${DIRECTORY}/trail/gate-failures/failure-1.md`)).toContain(`+check: lint\n+head: ${merged}\n+exit: 3\n`);
      const reviewed = git(a.worktree, "log", "-1", "--format=%H", "--", `${DIRECTORY}/trail/rounds/round-2.md`).trim();
      const [linted, gated] = git(a.worktree, "log", "--format=%H", `${merged}..HEAD`, "--", GATE_PATH).trim().split("\n").reverse();
      expect(runsOf(a.worktree)).toEqual([[reviewed, "lint"], [linted, null]]);
      expect(git(a.worktree, "log", "-1", "--format=%s", gated ?? "")).toBe("chore: record the broad gate's run\n");
      // The inspection is owed on the broad gate's commit, the newest run with no `check:` line, and its prompt names `lint`'s run.
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toContain(`target: ${linted ?? ""} against `);
      expect(await gateEntries(c, a.id, 3)).toMatchObject([{ state: "failed" }, { state: "finished" }, { state: "finished" }]);
      expect(readHeavyRuns(stood.runDir).filter(({ name }) => name === "lint" || name === BROAD_GATE_NAME).map(({ name, exitCode }) => [name, exitCode])).toEqual([["lint", 3], ["lint", 0], [BROAD_GATE_NAME, 0]]);
    });

    it("stops the chain with a sentence that names `lint` where a request stops it, runs it no second time, and runs each work item's `lint` in a turn of its own under the entry's name, neither's run counting for the other (acceptance rows 9 and 12 of #768)", async () => {
      const out = outside();
      const stood = await standing(cleanups, ["Cleared work", "Other work"], { world: pairWork, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), bundleDir: BUNDLE });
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
      await pidsIn(c, out);
      // The other work item's `lint` asks a turn of its own, under the entry's name, and waits for the first's to end.
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.until(() => (c.workItem(b.id)?.chain?.says === `The check lint waits for the machine.${unread}` ? c.workItem(b.id)?.machineWait?.name : undefined))).toBe("lint");
      // A stop before its command starts names the check too, and the chain started again asks the turn again.
      expect((await c.asked({ type: "stopGate", requestId: 3, workItemId: b.id })).type).toBe("done");
      expect((await c.chain(b.id, "stopped")).says).toBe(`The check lint failed: ${GATE_STOPPED_BEFORE_START}.`);
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.until(() => (c.workItem(b.id)?.chain?.says === `The check lint waits for the machine.${unread}` ? true : undefined))).toBe(true);
      expect((await c.asked({ type: "stopGate", requestId: 4, workItemId: a.id })).type).toBe("done");
      expect(kinds(await c.chain(b.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["gate", "finished"], ["inspection", "finished"]]);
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
