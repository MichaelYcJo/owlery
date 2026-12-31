// layer: daemon
// A work item's chain as the daemon runs it from `Daemon#startChain`, which
// each case calls through its client: a chain run to its rest, the stages it
// starts and the order they wait for the machine and end in, what it reads of
// the worktree and commits between stages, and a chain that starts again from
// the records. Its
// build stage stands in `chain-build.test.ts`, its frame stage in
// `chain-frame.test.ts`, a stage that fails and a start that is refused
// in `chain-start-stopped.test.ts`, and a stage that waits behind a pane of
// the work item in `chain-pane.test.ts`. Every session runs on the fake
// adapter, on a temporary repository, the gate's command is a stand-in the
// case names, and no case starts an agent or a pane. What a turn of the
// chain does, whether it ends, stops or waits between two stages and what
// the step it reads owes, is decided in `src/daemon/chain-turn.ts`, whose
// cases are calls in `chain-turn.test.ts`; the cases here keep the reads,
// the commits, the stages and the rests that only a running daemon shows.
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import type { FakeAdapter } from "../src/daemon/adapters/fake";
import { CHAIN_STAGES_KEPT } from "../src/daemon/chain/store";
import { reviewedSays } from "../src/daemon/chain/says";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import type { MachineReader } from "../src/daemon/machine";
import { declaredBranch } from "../src/daemon/routing-declaration";
import { withAnswer, withQuestion } from "../src/daemon/decision-record-text";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { writeRecordFile } from "../src/daemon/record-writer";
import { readRoundRecord } from "../src/daemon/round-record";
import { BROAD_GATE, type Chain, type ChainStage } from "../src/shared/protocol-chain";
import { clean, closeBlock, commitFix, gateRecord, givenRound, inspectionRecord, noted, proofs, roles, roundRecord, runSection, withOwleryLines } from "./chain-roles";
import { GATE_GIVEN, client, heldGit, stageWorld, standing } from "./chain-run";
import { untilStored } from "./chain-stages";
import { type Cleanups, DIRECTORY, HEADING, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { heldWork } from "./held-work";
import { branchOf, git, traced } from "./repositories";
import { world } from "./worlds";
import { removeFolder } from "./remove-folder";
import { pause, until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The same work item, whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`). */
const givenWork = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN }));
/** The work items `First` and `Second`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["First", "Second"]));

describe("a work item's chain", () => {
  /** A stage as a chain lists one that ended. */
  const ended = (kind: ChainStage["kind"], round: number, headlessId: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId, refusals: 0, gate: null, ...more });
  /** The stage of a broad gate whose command, the stand-in `true`, passed after the round given. */
  const passed = (round: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind: "gate", round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: null, refusals: 0, gate: { command: "true", check: BROAD_GATE, exitCode: 0, output: false }, ...more });
  /** The stage that pushed the cleared branch and opened its pull request at the stand-in for gh, after the round given. */
  const opened = (round: number): ChainStage => ({ kind: "pull-request", round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: null, refusals: 0, gate: null });
  const recordAt = (worktree: string, round: number): string => join(worktree, DIRECTORY, "trail", "rounds", `round-${String(round)}.md`);
  const VERDICT_COMMIT = { subject: "chore: record the inspector's verdict", body: TRAILER, paths: [`${DIRECTORY}/inspection.md`] };

  it("runs two rounds, one fix pass, the broad gate and the inspection: the branch holds, in order, the commit of routing.md, of round 1's record, the crafter's fix, the commit of the closed record, of round 2's record, of the broad gate's run on that record's commit and of the inspector's verdict on that same commit, each of the daemon's with the trailer and the fix pass's with its session's id, each record is the proofer's text unchanged, the verdict block holds the inspector's two lines and the daemon's four, the chain is cleared, each stage's entry of the ledger names the stage's kind and its round, and a second start runs no stage", async () => {
    const answers: string[] = [];
    const proofer = (given: { round: number; heading: string; target: string }): string => {
      answers.push(proofs(given));
      return `I read the branch.\n\n${answers.at(-1) ?? ""}`;
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer }) });
    const a = workItems[0]!;
    const built = head(a.worktree);
    expect(c.workItem(a.id)?.chain).toBeNull();

    expect(await c.startChain(a.id)).toBe("done");
    // Once the chain has started, every client was sent the lists that carry it as running.
    expect(c.messages.some((m) => m.type === "inbox" && m.workItems[0]?.chain?.state === "running")).toBe(true);
    const chain = await c.chain(a.id, "rested");

    const record = (round: number): string => `${DIRECTORY}/trail/rounds/round-${String(round)}.md`;
    expect(commitsAfterMain(a.worktree)).toEqual([
      { subject: "feat: greet", body: "", paths: ["feature.txt"] },
      { subject: "chore: declare the work item's routing", body: TRAILER, paths: [`${DIRECTORY}/routing.md`] },
      { subject: "chore: record review round 1", body: TRAILER, paths: [record(1)] },
      { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
      // The crafter's session named itself `fake-2`, the second session of the case's adapter.
      { subject: "chore: record the fix pass of round 1", body: `${TRAILER}\nAICD-Built-By: fake-2`, paths: [record(1)] },
      { subject: "chore: record review round 2", body: TRAILER, paths: [record(2)] },
      { subject: "chore: record the broad gate's run", body: TRAILER, paths: [`${DIRECTORY}/trail/gate.md`] },
      VERDICT_COMMIT,
    ]);
    expect(git(a.worktree, "log", "-1", "--format=%an <%ae>, %cn <%ce>").trim()).toBe("Owlery Test <test@owlery.invalid>, Owlery Test <test@owlery.invalid>");
    expect(status(a.worktree)).toEqual([]);
    const [routing, first, fix, , second] = git(a.worktree, "log", "--reverse", "--format=%H", `${built}..HEAD`).trim().split("\n") as [string, string, string, string, string];
    expect(git(a.worktree, "show", `${routing}:${DIRECTORY}/routing.md`)).toBe(routingText(NAME, branchOf(a), TODAY));
    // Round 1 read the commit that holds the routing, against the work item's base, and round 2 the commits after that target.
    expect(answers[0]).toBe(roundRecord(HEADING(1), `${routing} against ${a.baseBranch ?? a.baseCommit}`, [1]));
    expect(git(a.worktree, "show", `${first}:${record(1)}`)).toBe(answers[0]);
    const closed = (answers[0] ?? "").replace("finding 1 leaves a sentence with no end.\n", `finding 1 leaves a sentence with no end.\n${closeBlock(`fixed ${fix}`)}`);
    expect(readFileSync(recordAt(a.worktree, 1), "utf8")).toBe(closed);
    const fixed = git(a.worktree, "rev-parse", `${second}~1`).trim();
    expect(answers[1]).toBe(roundRecord(HEADING(2), `${fixed}, fixes ${routing}..${fixed}`, [], ["round-1#1"]));
    expect(readFileSync(recordAt(a.worktree, 2), "utf8")).toBe(answers[1]);

    // The gate ran on the commit of round 2's record, and the verdict names that same commit: no inspection is written for another.
    expect(git(a.worktree, "rev-parse", "HEAD~2").trim()).toBe(second);
    // Its line says that the fix pass, the one session that may write, changed no file git ignores.
    const where = `${RAN_IN_WORKTREE} Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.`;
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toBe(gateRecord(NAME, [[second, a.baseCommit ?? ""]], where));
    // The inspector wrote the target and the verdict, and the daemon who built, who judged, the model and its version: the routing names the session, the fix pass's session is `fake-2`, and the inspector's is `fake-4`.
    const section = runSection({ heading: "## Run 1", target: `${second} against ${a.baseBranch ?? ""}@${git(a.worktree, "rev-parse", a.baseBranch ?? "").trim()}` });
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toBe(inspectionRecord(NAME, [withOwleryLines(section, "the session, fake-2", "fake-4")]));
    const cleared: Chain = { state: "rested", says: "Pull request #1 is open.", since: NOW, stages: [ended("round", 1, 1), ended("fix-pass", 1, 2), ended("round", 2, 3), passed(2), ended("inspection", 2, 4), opened(2)], atEnd: true };
    expect(chain).toEqual(cleared);
    // Each session's entry and the gate's name the chain's stage they are for, and the pull request stage, which is no session, has none.
    const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
    expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([
      [{ role: "proofer", stage: "round" }, { kind: "round", round: 1 }],
      [{ role: "crafter", stage: "fix-pass" }, { kind: "fix-pass", round: 1 }],
      [{ role: "proofer", stage: "round" }, { kind: "round", round: 2 }],
      [{ role: null, stage: "gate" }, { kind: "gate", round: 2 }],
      [{ role: "inspector", stage: "inspection" }, { kind: "inspection", round: 2 }],
    ]);

    // Nothing is owed, so a second start runs no stage and makes no commit.
    const before = c.messages.length;
    const at = head(a.worktree);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.messages.slice(before).some((m) => m.type === "inbox" && m.workItems[0]?.chain?.state === "running") ? true : undefined));
    expect(await c.chain(a.id, "rested")).toEqual(cleared);
    expect(head(a.worktree)).toBe(at);
    expect(c.messages.flatMap((m) => (m.type === "headless" ? [m.headless.id] : [])).every((id) => id <= 4)).toBe(true);
  });

  it("stops before a stage where the committed `Models` row does not read, with the row's sentence and no session started, and once the row reads launches the stage on the model it chooses and names that model in the stage's entry of the ledger, as it launches a role session the view starts (scenarios 7 and 4)", async () => {
    const adapter = roles({ proofer: clean }) as FakeAdapter;
    const { c, d, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const routing = routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing.replace("| Branch |", "| Models | round: gpt |\n| Branch |"));
    commitAll(a.worktree, "chore: declare the work item's routing");

    expect(await c.startChain(a.id)).toBe("done");
    const says = "The routing's row `Models` does not read: `round: gpt`. It names each stage as `<stage>: <model>`, joined by `, `, with a stage of frame, build, round, fix-pass, inspection or judgment and a model of fable, opus, sonnet or haiku.";
    expect(await c.chain(a.id, "stopped")).toEqual({ state: "stopped", says, since: NOW, stages: [] });
    expect(adapter.starts).toEqual([]);
    // A role session the view starts reads the same row, and is refused with the same sentence.
    const JUDGE = { role: "orchestrator", stage: "judgment" } as const;
    await expect(d.startRoleSession(a.id, "Which model?", JUDGE)).rejects.toThrow(says);
    expect(adapter.starts).toEqual([]);

    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }, null, new Map([["round", "sonnet"], ["judgment", "haiku"]])));
    commitAll(a.worktree, "chore: choose the model of the rounds");
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: reviewedSays(1), since: NOW, stages: [ended("round", 1, 1)], atEnd: true });
    expect(adapter.starts.map(({ role, model }) => [role, model])).toEqual([[{ role: "proofer", stage: "round" }, "sonnet"]]);
    const entries = readFileSync(join(runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { stage: unknown; model: unknown });
    expect(entries.map(({ stage, model }) => [stage, model])).toEqual([[{ role: "proofer", stage: "round" }, "sonnet"]]);
    await d.startRoleSession(a.id, "Which model?", JUDGE);
    expect(await c.until(() => adapter.starts[1]?.model)).toBe("haiku");
  });

  it("reads the branch again once the chain rests, and the daemon's close waits for that read, so a case that removes its repository once the close has ended leaves no git at work there", async () => {
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), commitPollMs: 60_000 });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.newCommits === 1 ? true : undefined));
    // The read of the commits a branch holds after its base, which the read of a branch alone makes, waits until the release.
    const held = heldGit(cleanups, made.base, 'case "$*" in *" --diff-merges=first-parent "*) true ;; *) false ;; esac');
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that does not wait for the read resolves well within it.
    await pause(300, "a close that does not wait for the read");
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("starts the sessions that wait for the machine in their order, a stage of a chain that already ran one, then a chain's first stage and a session no chain started, each rank in the order they joined, and counts a stage's start and its entry in the ledger from its session's start (scenarios 6 and 7)", async () => {
    let clock = 1_000;
    // The first two runs are held at their start, so each counts as an agent that runs until the case lets it go.
    const holds = [0, 1].map(() => {
      let resolve = (): void => {};
      const promise = new Promise<void>((done) => (resolve = done));
      return { promise, resolve };
    });
    const { adapter, started } = noted(roles());
    let starts = 0;
    const roleAdapter: RoleAdapter = { ...adapter, start: async (options, listener) => (await holds[starts++]?.promise, adapter.start(options, listener)) };
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { c, d, workItems } = await standing(cleanups, ["First", "Second"], { world: pairWork, roleAdapter, machine, now: () => clock });
    // A case that fails lets its runs go before the daemon closes, which waits for its chains.
    cleanups.push(() => holds.forEach(({ resolve }) => resolve()));
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    /** The sessions of a queue, each by its role and its work item's title. */
    const named = (queue: number[]): string[] =>
      queue.map((id) => {
        const info = c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === id ? [m.headless] : [])).at(-1);
        return `${info?.role?.role ?? "none"} ${info?.workItemId === a.id ? "First" : "Second"}`;
      });
    const queued = (expected: string[]) => c.until(() => c.messages.find((m) => m.type === "machine" && JSON.stringify(named(m.machine.agents.queue)) === JSON.stringify(expected)));

    expect(await c.startChain(a.id)).toBe("done");
    await c.message("machine", (m) => m.machine.agents.running === 1);
    expect(await c.startChain(b.id)).toBe("done");
    await queued(["proofer Second"]);
    // A session no chain started waits at the last rank, behind the first stage that joined before it.
    expect((await d.startRoleSession(b.id, "Which file?", { role: "inspector", stage: "inspection" })).state).toBe("queued");
    await queued(["proofer Second", "inspector Second"]);
    clock = 5_000;
    holds[0]?.resolve();
    // Round 1 of the first chain ended and freed its place, which the second chain's first stage took, so the fix pass waits, before the session that joined before it.
    await queued(["crafter First", "inspector Second"]);
    holds[1]?.resolve();
    await c.chain(a.id, "rested");
    const second = await c.chain(b.id, "rested");
    expect(started.slice(0, 3).map(({ role }) => role?.role)).toEqual(["proofer", "proofer", "crafter"]);
    // The second chain's round waited from 1,000 and started at 5,000: the stage and its entry count from the start.
    expect(second.stages[0]).toMatchObject({ kind: "round", round: 1, startedAt: 5_000 });
    const round = c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === second.stages[0]?.headlessId ? [m.headless] : [])).at(-1);
    expect(round).toMatchObject({ queuedAt: 1_000, startedAt: 5_000 });
    const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: b.id });
    expect(ledger.type === "ledger" ? ledger.entries.find(({ chain }) => chain?.kind === "round")?.startedAt : ledger).toBe(5_000);
  });

  it("goes on with no client connected: the chain is cleared after the client left, the daemon asks for no exit before it rests and holds the Mac awake from the start to the rest with no gap, the display too while the broad gate holds its turn, and a client that connects later is sent the chain in its ready", async () => {
    let idle = 0;
    const holds: string[] = [];
    const { c, d, url, workItems } = await standing(cleanups, ["Cleared work"], {
      world: builtWork,
      roleAdapter: roles(),
      // The daemon stays after the last stage sent the head until the watch has read the pull request once (#2049, S2).
      prPollMs: 50,
      idleExitMs: 1,
      onIdle: () => {
        idle += 1;
        holds.push("asked to exit");
      },
      holdAwake: (_lost, display) => {
        holds.push(display ? "held with the display" : "held");
        return { release: () => void holds.push("released") };
      },
    });
    const a = workItems[0]!;
    // A daemon with no client asks to exit at its start, before the case's client connected: what follows is counted from here.
    idle = 0;
    holds.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    c.socket.close();
    // No client is connected, so the daemon's own request to exit says when the chain has rested, and its store the steps the chain takes until then.
    await untilStored(d, () => (idle === 0 ? undefined : true), "the daemon's own request to exit", () => holds);
    // A hold from the chain's start to its rest, and no exit asked before it: between two stages no session works, git runs for longer than the idle wait of 1 ms, and the hold and the daemon both stood. The broad gate is a heavy command, so for its turn the hold is replaced by one that holds the display too, each release followed at once by the next hold.
    expect(holds).toEqual(["held", "released", "held with the display", "released", "held", "released", "asked to exit"]);
    const later = await client(url, cleanups);
    const ready = await later.message("ready");
    expect(ready.workItems[0]?.chain).toMatchObject({ state: "rested", says: "Pull request #1 is open." });
    expect(ready.workItems[0]?.chain?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
  });

  it("ends each stage's process before the next stage starts: every stage's run is stopped and has exited before the next one's start, the broad gate's command has exited before the inspector's start, and the inspector's run has exited before the chain rests", async () => {
    const { adapter, events } = noted(roles());
    // The gate's command notes its own process, and the case reads whether that process still lives when the inspector starts.
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-inspection-case-")));
    cleanups.push(() => removeFolder(folder));
    const notes = join(folder, "noted");
    const order: string[] = [];
    const watching: RoleAdapter = {
      ...adapter,
      start: (options, listener) => {
        if (options.role?.role === "inspector") {
          let lives = true;
          try {
            process.kill(Number(readFileSync(notes, "utf8").trim()), 0);
          } catch {
            lives = false;
          }
          order.push(`the inspector starts, and the gate's process ${lives ? "lives" : "has exited"}`);
        }
        return adapter.start(options, listener);
      },
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, roleAdapter: watching, gateCommand: 'echo $$ > "$NOTED"; sleep 0.2', gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", NOTED: notes } });
    expect(await c.startChain(workItems[0]!.id)).toBe("done");
    c.until(() => (c.workItem(workItems[0]!.id)?.chain?.state === "rested" ? true : undefined)).then(() => order.push(`the chain rests, after ${events.at(-1) ?? "nothing"}`), () => undefined);
    await c.chain(workItems[0]!.id, "rested");
    expect(events).toEqual(["start proofer 1", "stop proofer 1", "exit proofer 1", "start crafter 2", "stop crafter 2", "exit crafter 2", "start proofer 3", "stop proofer 3", "exit proofer 3", "start inspector 4", "stop inspector 4", "exit inspector 4"]);
    await c.until(() => (order.length === 2 ? true : undefined));
    expect(order).toEqual(["the inspector starts, and the gate's process has exited", "the chain rests, after exit inspector 4"]);
  });

  it("names in round 1's prompt the run of lines a merge of the base dropped, under the merge with its message, as the chain command's `owed` does (A8 and A9 of #825)", async () => {
    const prompts: string[] = [];
    const proofer = (_given: unknown, prompt: string): string => {
      prompts.push(prompt);
      return "I read the branch.";
    };
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer }) });
    const a = workItems[0]!;
    write(made.repo, "base.txt", "from the base\n");
    const merged = commitAll(made.repo, "feat: the base's file");
    git(a.worktree, "merge", "--quiet", "--no-ff", "--no-commit", "main");
    git(a.worktree, "rm", "--quiet", "--force", "base.txt");
    git(a.worktree, "commit", "--quiet", "-m", "Merge main, without base.txt");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    expect(prompts[0]).toContain(`, of \`${merged.slice(0, 7)}\`, whose message reads:\n  > Merge main, without base.txt\n  - \`base.txt\`, line 1, added by \`${merged.slice(0, 7)}\`:\n    | from the base\n`);
  });

  it("lists a stage's session with its prompt and no diff, gives the agent the diff of what the branch changed since it left its base, launches a round as the proofer and a fix pass as the crafter in the worktree, and counts on the stage the calls the role's rule refused", async () => {
    const { adapter, started } = noted(roles({}, { asks: (_prompt, role) => (role?.role === "proofer" ? [{ tool: "Write", action: "write", path: "notes.md", text: "notes.md" }] : []) }));
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    // The base gains a commit after the branch was cut, which is no part of what the branch changed.
    write(made.repo, "on-main.txt", "on main\n");
    commitAll(made.repo, "feat: on main");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(started.map(({ cwd, role }) => [cwd, role])).toEqual([[a.worktree, { role: "proofer", stage: "round" }], [a.worktree, { role: "crafter", stage: "fix-pass" }], [a.worktree, { role: "proofer", stage: "round" }], [a.worktree, { role: "inspector", stage: "inspection" }]]);
    // Each prompt names the worktree the session was launched in, the session's own folder.
    for (const { cwd, prompt } of started) expect(prompt.split("\n")[0]).toContain(`, in its worktree \`${cwd}\`. Every path below is from that worktree's top.`);
    const sessions = c.messages.flatMap((m) => (m.type === "headless" && m.headless.state === "finished" ? [m.headless] : []));
    expect(sessions.map(({ id, workItemId, role }) => [id, workItemId, role?.role])).toEqual([[1, a.id, "proofer"], [2, a.id, "crafter"], [3, a.id, "proofer"], [4, a.id, "inspector"]]);
    // The agent was given the diff of the reviewed commits, and the listed prompt is the same text up to it.
    expect(started[0]?.prompt).toMatch(/\nTheir diff:\n\n(?:[^\n]*\n)*?diff --git a\/feature\.txt b\/feature\.txt\n/u);
    expect(started[0]?.prompt).toContain("+A greeting\n");
    expect(sessions[0]?.prompt).not.toContain("diff --git");
    expect(started[0]?.prompt).not.toContain("on-main.txt");
    // No record of decisions stands, so no prompt of a round names one.
    expect(started[0]?.prompt).not.toContain("decisions.md");
    expect(started[0]?.prompt.startsWith(`${sessions[0]?.prompt ?? "none"}\nTheir diff:`)).toBe(true);
    expect(sessions[0]?.prompt).toContain("- The work item's directory: `agentory/threads/1795388700-cleared-work`\n");
    expect(sessions[0]?.prompt).toContain("The reviewed commits changed these paths:\n- `agentory/threads/1795388700-cleared-work/routing.md`\n- `feature.txt`\n");
    // Round 2 is given the commits after round 1's target: the record's two commits and the fix.
    expect(started[2]?.prompt).toContain("+A greeting.\n");
    expect(started[2]?.prompt).toContain("- Earlier round records: `agentory/threads/1795388700-cleared-work/trail/rounds/round-1.md`\n");
    // The fix pass's agent was given the listed prompt and the paragraph that names its scratch folder (#310).
    expect(started[1]?.prompt.startsWith(`${(sessions[1]?.prompt ?? "none").replace(/\n+$/u, "")}\n\nYour scratch folder is \`${started[1]?.scratch ?? "none"}\`, made new for this session. Your commands write there as well as in the worktree`)).toBe(true);
    // The proofer's write was refused by its grant in each round, and nothing was written.
    expect(chain.stages.map(({ kind, refusals }) => [kind, refusals])).toEqual([["round", 1], ["fix-pass", 0], ["round", 1], ["gate", 0], ["inspection", 0], ["pull-request", 0]]);
    expect(existsSync(join(a.worktree, "notes.md"))).toBe(false);
    // The inspector is given the commit the gate passed on, the records to read, and the diff of what the branch changed since it left its base, as round 1 was: nothing the base gained since.
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const directory = "agentory/threads/1795388700-cleared-work";
    for (const absent of ["decisions.md", "/frame/", "/trail/phases/", "changelog.md"]) expect(sessions[3]?.prompt, absent).not.toContain(absent);
    expect(sessions[3]?.prompt).toContain(`- Your section's heading: \`## Run 1\`\n- Your verdict's target line: \`target: ${gate} against main@${git(a.worktree, "rev-parse", "main").trim()}\`\n- The routing: \`${directory}/routing.md\`\n- The round records, the oldest first: \`${directory}/trail/rounds/round-1.md\`, \`${directory}/trail/rounds/round-2.md\`\n- The broad gate's record: \`${directory}/trail/gate.md\`\n- The issue: `);
    expect(sessions[3]?.prompt).toContain(`The branch changed these paths since it left its base:\n- \`${directory}/routing.md\`\n- \`${directory}/trail/refusals.md\`\n- \`${directory}/trail/rounds/round-1.md\`\n- \`${directory}/trail/rounds/round-2.md\`\n- \`feature.txt\`\n`);
    expect(started[3]?.prompt.startsWith(`${sessions[3]?.prompt ?? "none"}\nTheir diff:\n\ndiff --git a/${directory}/routing.md b/${directory}/routing.md\n`)).toBe(true);
    expect(started[3]?.prompt).toContain("+A greeting.\n");
    expect(started[3]?.prompt).not.toContain("on-main.txt");
    expect(sessions[3]?.prompt).not.toContain("diff --git");
  });

  it("commits no person's word by itself while the chain runs and a round comes next, between two stages too, and commits the work item's record of decisions with the next stage's record", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const { c, d } = stood;
    const a = stood.workItems[0]!;
    const directory = "agentory/threads/1795388700-cleared-work";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-cleared-work", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    expect(status(a.worktree)).toEqual([`?? ${directory}/decisions.md`]);
    const before = commitsAfterMain(a.worktree).length;
    // The chain is held where it reads round 1's diff: it is running, and no session of it works.
    const held = heldGit(cleanups, stood.made.base, 'case "$*" in "diff "*" --name-only "*) true ;; *) false ;; esac');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Start from the release branch." });
    await c.message("done", (m) => m.requestId === 2);
    // A wait that measures time on purpose: a commit of the reversal that did not wait for the chain would start within it.
    await pause(300, "a commit of the reversal that did not wait for the chain");
    held.release();
    // The reversal stands written, and no commit of its own carried it.
    expect([commitsAfterMain(a.worktree).length, status(a.worktree)]).toEqual([before, [`?? ${directory}/decisions.md`]]);
    // Round 1's commit carries the record of decisions with the round's record, and the fix pass's commit the reversal it took in.
    await c.chain(a.id, "rested");
    const commits = commitsAfterMain(a.worktree);
    expect(commits.find(({ subject }) => subject === "chore: record review round 1")).toEqual({ subject: "chore: record review round 1", body: "AICD-Routing: 1795388700-cleared-work", paths: [`${directory}/decisions.md`, `${directory}/trail/rounds/round-1.md`] });
    expect(commits.map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the routing by hand", "chore: record review round 1", "fix: end the greeting", "chore: record the fix pass of round 1", "chore: record review round 2", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    expect(git(a.worktree, "show", `HEAD~5:${directory}/decisions.md`)).toContain("state: reversed\nreversal: Start from the release branch.\n");
    expect(commits.at(-4)?.paths).toEqual([`${directory}/decisions.md`, `${directory}/trail/rounds/round-1.md`]);
    // The verdict's commit holds the inspection alone, a closing record: the record of decisions was committed before the gate.
    expect(commits.at(-1)?.paths).toEqual([`${directory}/inspection.md`]);
    // The inspector's prompt names the record of decisions, which stood when it started.
    expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.role?.role === "inspector" ? [m.headless.prompt] : []))[0]).toContain(`- The decisions and the answers to hold to: \`${directory}/decisions.md\`\n`);
    expect(status(a.worktree)).toEqual([]);
    expect(git(a.worktree, "show", `HEAD:${directory}/decisions.md`)).toMatch(/\nstate: applied [0-9a-f]{40}\nreversal: Start from the release branch\.\n/u);
    // The record of decisions stood when round 1 started, so the round's prompt names it.
    expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.role?.role === "proofer" ? [m.headless.prompt] : []))[0]).toContain(`- The decisions and the answers to hold to: \`${directory}/decisions.md\`\n`);
  });

  it("writes the row of a framer's answer the record owes into the frame's `questions.md` in the next stage's commit, which carries the file too, where the answer waited for the chain (#1034, S8)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const { c } = stood;
    const a = stood.workItems[0]!;
    const directory = "agentory/threads/1795388700-cleared-work";
    const row = "| Q1 | Base | Which base does the work start from? | a person | **main**: the default. **release**: later. | **main** | open |";
    const questions = ["# Questions for the planner: cleared work", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", row, ""].join("\n");
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-cleared-work", branchOf(a), TODAY));
    write(a.worktree, `${directory}/frame/questions.md`, questions);
    const batch = batchAtFrame("", questions, "") ?? "";
    commitAll(a.worktree, "chore: frame the work item");
    // The chain is held where it reads round 1's diff: it is running, and no session of it works.
    const held = heldGit(cleanups, stood.made.base, 'case "$*" in "diff "*" --name-only "*) true ;; *) false ;; esac');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    // The person's answer reaches the record while the chain runs, so no commit of its own carries it.
    write(a.worktree, `${directory}/decisions.md`, withAnswer(batch, 1, "release"));
    held.release();
    await c.chain(a.id, "rested");
    const commits = commitsAfterMain(a.worktree);
    const round = commits.find(({ subject }) => subject === "chore: record review round 1");
    expect(round?.paths).toEqual([`${directory}/decisions.md`, `${directory}/frame/questions.md`, `${directory}/trail/rounds/round-1.md`]);
    expect(git(a.worktree, "show", `HEAD:${directory}/frame/questions.md`)).toBe(questions.replace("| open |", `| answered ${dayOf(Date.now())} by the person: **release** |`));
    expect(status(a.worktree)).toEqual([]);
  });

  it("writes a person's word sent while a stage's commit is under way only once that commit has ended, so the commit, which read the record before the word came, does not stage it, and a later stage's commit carries it (#1034)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const { c, d } = stood;
    const a = stood.workItems[0]!;
    const directory = "agentory/threads/1795388700-cleared-work";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-cleared-work", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    // Round 1's commit, the chain's first, is held at its `git add`, after it read the record.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = add ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Start from the release branch." });
    // A wait that measures time on purpose: a word written without waiting for the stage's commit is answered within it.
    await pause(300, "a word written while a stage's commit holds its `git add`");
    expect(c.messages.some((m) => m.type === "done" && m.requestId === 2)).toBe(false);
    held.release();
    await c.message("done", (m) => m.requestId === 2);
    await c.chain(a.id, "rested");
    const round = git(a.worktree, "log", "-1", "--format=%H", "--fixed-strings", "--grep=chore: record review round 1").trim();
    expect(git(a.worktree, "show", `${round}:${directory}/decisions.md`)).not.toContain("reversal:");
    expect(git(a.worktree, "show", `HEAD:${directory}/decisions.md`)).toContain("reversal: Start from the release branch.\n");
  });

  it("starts no stage where the worktree left the work item's branch between two stages", async () => {
    const { adapter, started } = noted(roles());
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = stood.workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    // Round 1's session has ended, and the chain is held at the commit of its record while the worktree's HEAD is detached.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (held.waiting() ? true : undefined));
    git(a.worktree, "checkout", "--quiet", "--detach");
    held.release();
    expect((await stood.c.chain(a.id, "stopped")).says).toBe(`The chain stopped: the worktree is not on the branch ${a.branch}.`);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
  });

  it("reads round 1 against the commit the branch was cut at where the work item's base branch is gone", async () => {
    const { adapter, started } = noted(roles());
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = stood.workItems[0]!;
    // The run folder as it stands for a work item cut from a branch that was deleted since, read by a second daemon.
    await stood.d.close();
    writeFileSync(join(stood.runDir, "work-items.json"), JSON.stringify([{ ...a, baseBranch: "gone-branch" }]));
    rmSync(join(stood.runDir, "repositories.json"), { force: true });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(givenRound(started[0]?.prompt ?? "").target).toMatch(/^[0-9a-f]{40} against gone-branch$/u);
    expect(started[0]?.prompt).toMatch(/\nTheir diff:\n\n(?:[^\n]*\n)*?diff --git a\/feature\.txt b\/feature\.txt\n/u);
  });

  it("reads round 1 against the commit the branch was cut at where the round block's target line does not take the base branch's name, so the round's record is one the reader takes", async () => {
    const { adapter, started } = noted(roles());
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = stood.workItems[0]!;
    // The run folder as it stands for a work item cut from a branch git allows and the target line's shape does not, read by a second daemon.
    await stood.d.close();
    writeFileSync(join(stood.runDir, "work-items.json"), JSON.stringify([{ ...a, baseBranch: "feat/a+b" }]));
    rmSync(join(stood.runDir, "repositories.json"), { force: true });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(a.baseCommit).toMatch(/^[0-9a-f]{40}$/u);
    expect(givenRound(started[0]?.prompt ?? "").target).toMatch(new RegExp(`^[0-9a-f]{40} against ${a.baseCommit ?? "none"}$`, "u"));
  });

  it("starts only once a commit of a person's word that is under way in the worktree has ended, so round 1's target holds a renamed branch's routing", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const { c } = stood;
    const a = stood.workItems[0]!;
    write(a.worktree, "agentory/threads/1795388700-cleared-work/routing.md", routingText("1795388700-cleared-work", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    // The commit of the routing's new row is held, and the start waits for it.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 1);
    let answer: string | undefined;
    const started = c.startChain(a.id).then((said) => (answer = said));
    await c.until(() => (held.waiting() ? true : undefined));
    // A wait that measures time on purpose: a start that did not wait for the commit would answer within it.
    await pause(300, "a start that did not wait for the commit");
    expect(answer).toBeUndefined();
    held.release();
    expect(await started).toBe("done");
    await c.chain(a.id, "rested");
    expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(2, 4)).toEqual(["chore: name the renamed branch in the work item's routing", "chore: record review round 1"]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("sends every client the lists that carry the chain as running once it has started, before the chain's own first read of the worktree has ended", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const { c, d } = stood;
    const a = stood.workItems[0]!;
    // The start reads whether the worktree can take a commit, and the chain reads it again before its first stage. That second read is held, so the chain itself has told no client anything yet.
    const seen = join(stood.made.base, "seen-one-read");
    const held = heldGit(cleanups, stood.made.base, `[ "$1" = rev-parse ] && [ "$2" = --git-path ] && if [ -e '${seen}' ]; then true; else touch '${seen}'; false; fi`);
    c.messages.length = 0;
    await d.startChain(a.id, true);
    await c.until(() => (held.waiting() ? true : undefined));
    // A wait that measures time on purpose: a chain that told its clients more before its first read ended would have told them within it.
    await pause(200, "more told before the chain's first read ended");
    const chain = c.workItem(a.id)?.chain;
    expect([chain?.state, chain?.says, chain?.stages]).toEqual(["running", "Owlery is reading the work item's records.", []]);
    held.release();
    await c.chain(a.id, "rested");
  });

  it("reads where the worktree stands with one git process at its start and before each stage, the base branch's commit among it: no `symbolic-ref` and no read of the base's commit of its own", async () => {
    // The reads of the counts come once, at the hello, so the one read of the branch the trace holds is the one the chain's rest asks for.
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), commitPollMs: 600_000 });
    const a = stood.workItems[0]!;
    const started = await traced(async () => {
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "rested");
      // The daemon reads the branch once the chain rests, and the watch reads the pull request the chain stored, so it is closed here: its close waits for each git and gh it started, and the trace folder is read and removed after them.
      await stood.d.close();
    });
    const stands = started.filter((args) => args[0] === "rev-parse" && args[1] === "--git-path");
    // The start, the stages and each commit of a record read where the worktree stands, and each read is one process.
    expect(stands.length).toBeGreaterThan(3);
    expect(stands.filter((args) => !args.includes("--symbolic-full-name"))).toEqual([]);
    expect(started.filter((args) => args[0] === "symbolic-ref")).toEqual([]);
    // No process reads the base's commit of its own: the chain reads it through the reads above, and the read of the branch once the chain rests takes it from the read of where the branch stands (`daemon-reads.ts#ReadsSubject.tookOf` and `#builtOf`).
    expect(started.filter((args) => args.join(" ") === "rev-parse --verify --quiet main^{commit}")).toEqual([]);
  });

  it("starts only once a rename of the branch that is under way has ended, so the chain runs on the branch's new name", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const { c } = stood;
    const a = stood.workItems[0]!;
    // The rename is held at git's own rename of the branch, and the start waits behind it.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    let answer: string | undefined;
    const started = c.startChain(a.id).then((said) => (answer = said));
    // A wait that measures time on purpose: a start that did not wait would have answered by now, since its reads of the worktree take a fraction of this.
    await pause(1500, "a start that did not wait");
    expect([answer, c.workItem(a.id)?.chain ?? null]).toEqual([undefined, null]);
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    expect(await started).toBe("done");
    await c.chain(a.id, "rested");
    expect(git(a.worktree, "symbolic-ref", "--short", "HEAD").trim()).toBe("owlery/second-name");
    expect(declaredBranch(git(a.worktree, "show", "HEAD:agentory/threads/1795388700-second-name/routing.md"))).toBe("owlery/second-name");
  });

  it("starts no stage in a work item that was archived between two stages: the chain stops and says so, with the round's record committed", async () => {
    const { adapter, started } = noted(roles());
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { c } = stood;
    const a = stood.workItems[0]!;
    write(a.worktree, "agentory/threads/1795388700-cleared-work/routing.md", routingText("1795388700-cleared-work", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    // Round 1's session has ended, and the chain is held at the commit of its record.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] }, chain: true });
    await c.message("done", (m) => m.requestId === 2);
    held.release();
    const chain = await c.until(() => {
      const found = c.workItem(a.id)?.chain;
      return found?.state === "stopped" ? found : undefined;
    });
    expect(chain.says).toBe(`The chain stopped: work item ${String(a.id)} is archived, restore it first.`);
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record review round 1");
  });

  it("starts a chain stored running again at the daemon's start, from the records, where a closing daemon ended its stage: the stage the load read as failed while the daemon ended stays listed, and the ledger holds no second entry of it (#55, Scope item 8)", async () => {
    // Round 1's session works until the daemon that started it closes.
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { work: heldWork().work }) });
    const a = stood.workItems[0]!;
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    // The daemon ends while round 1's session works, and its run folder holds the chain as running.
    await stood.d.close();
    expect((JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] }).repositories[0]?.workItems[0]?.chain).toMatchObject({ state: "running", says: "Review round 1 is running.", stages: [{ state: "working", headlessId: 1 }] });
    const { adapter, started } = noted(roles());
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    await c.message("ready");
    const rested = await c.chain(a.id, "rested");
    expect(rested.stages.slice(0, 2).map(({ kind, round, state, failure }) => [kind, round, state, failure])).toEqual([["round", 1, "failed", "the daemon ended while the stage ran"], ["round", 1, "finished", null]]);
    expect(started[0]?.role).toEqual({ role: "proofer", stage: "round" });
    const entries = readFileSync(join(stood.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { chain: { kind: string; round: number } | null; state: string; stopped: string | null });
    expect(entries.filter(({ chain }) => chain?.kind === "round" && chain.round === 1).map(({ state, stopped }) => [state, stopped])).toEqual([["failed", "daemon"], ["finished", null]]);
  });

  it("parks a running chain where the record holds an open question at its next step: no stage starts, and the chain says that it waits for the answers", async () => {
    // Round 1's session works until the question is written.
    const session = heldWork();
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { work: session.work }) });
    const a = stood.workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    // A question written during round 1 is read once the round's record is committed, before the fix pass its finding owes. Owlery's own writer writes it, since a text written by hand while the session runs is put back (`chain-session-records.test.ts`).
    writeRecordFile(a.worktree, join(a.worktree, DIRECTORY, "decisions.md"), withQuestion(`# Decisions and questions: ${NAME}\n\n`, { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "proofer", options: [], default: null }));
    session.ends();
    const chain = await stood.c.chain(a.id, "parked");
    expect(chain).toMatchObject({ state: "parked", says: "The chain waits for the answers to the work item's open questions." });
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"]]);
    expect(readRoundRecord(readFileSync(recordAt(a.worktree, 1), "utf8")).findings.map(({ number, close }) => [number, close])).toEqual([[1, null]]);
  });

  it("keeps the newest stages of a chain, as many as the bound: a stage that starts on a chain that holds that many takes the oldest one's place", async () => {
    // Round 3 answers no closed finding, so its record confirms none.
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: (given) => (given.round < 3 ? proofs(given) : roundRecord(given.heading, given.target)) }) });
    const a = stood.workItems[0]!;
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.chain(a.id, "rested");
    await stood.d.close();
    // The run folder as a chain of many starts left it: as many stages as the bound, the oldest numbered 1000.
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] };
    const chain = stored.repositories[0]!.workItems[0]!.chain;
    chain.stages = Array.from({ length: CHAIN_STAGES_KEPT }, (_, index) => ({ ...chain.stages[0]!, round: 1000 + index }));
    writeFileSync(file, JSON.stringify(stored));
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    // A commit after the last round's target that changes a path outside the directory owes a verifying round.
    commitFix(a.worktree);
    expect(await c.startChain(a.id)).toBe("done");
    const after = await c.chain(a.id, "rested");
    expect(after.stages.length).toBe(CHAIN_STAGES_KEPT);
    // The verifying round, the broad gate after it, the inspection and the pull request stage each took the place of the oldest stage kept.
    expect(after.stages.map(({ kind, round }) => (round < 1000 ? `${kind} ${String(round)}` : round))).toEqual([...Array.from({ length: CHAIN_STAGES_KEPT - 4 }, (_, index) => 1004 + index), "round 3", "gate 3", "inspection 3", "pull-request 3"]);
  });
});
