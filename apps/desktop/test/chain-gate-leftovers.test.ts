// layer: daemon
// The processes a run of the daemon's broad gate left once its command had
// ended (#602): the record of a run that passed names them above its run
// block, the failure of a run that failed names them, and a run again for
// the load names the earlier run's below that run's sentence; and the
// processes earlier runs left, which the chain's sentences of a run again,
// the sentence above its run block and the stop where both runs failed name
// (#603), those of a run of the same daemon whose command has ended among
// them (#1760). Owlery ends each that is shown to come from its run once that
// run has ended, an earlier run's before the second run asks for its turn,
// and the words say what became of it, which a daemon that closes meanwhile
// logs (#1761). Each command leaves a real process, and a case starts a real
// spinning process with parent 1, which the daemon reads with the machine's
// `ps`.
// Every session runs on the fake adapter, on a copy of a world whose broad
// gate runs the command a case gives, and no case starts an agent. The
// words of a child a program leaves in a group of its own stand in
// `chain-gate.test.ts`, which run still runs in `run-makers.test.ts`,
// which processes of a listing are a run's in `gate-leftovers.test.ts`, and
// which of them may be ended, and how, in `leftover-ends.test.ts`.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { GATE_STOPPED_AFTER_END, earlierRunSays, gateAgainSays } from "../src/daemon/chain/says";
import { FAILED_IN_WORKTREE, RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { type ReadProcesses, earlierLeftWords, readProcesses } from "../src/daemon/gate-leftovers";
import { BROAD_GATE, type Chain } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { endChild, leavingCommand, leftIn } from "./left-child";
import { LEAVES_DEAF, LEFT_AGES, LEFT_PROGRAM, LEFT_TIMES, STILL_RAN, escaped, leaves, leavesHeld, leftNamed, leftPid, oneOfTwoEnded, spinsEnded, spinsLeft, spunNamed } from "./left-processes";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { signsThrough } from "./signing-program";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`). */
const givenWork = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN }));

/** Two work items as `givenWork`'s, for a run beside another of the same daemon. */
const twoGivenWorks = world(() => stageWorld("built", ["Cleared work", "Failing work"], { gate: GATE_GIVEN }));

const GATE_PATH = `${DIRECTORY}/trail/gate.md`;

/** A folder outside every worktree, which a command writes into and whose removal ends the processes it left. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}
const env = (more: Record<string, string> = {}): Record<string, string> => ({ PATH: process.env.PATH ?? "/usr/bin:/bin", ...more });
/** A folder of `out` that a case gives the daemon to make its runs' folders in, so only the processes the case leaves count among the leftovers of earlier runs, and no folder of a run of the machine's own stands beside. */
function runsIn(out: string): string {
  const parent = join(out, "runs");
  mkdirSync(parent);
  return parent;
}

/** The pattern of the process a command `leaves` left in `out`, as a paragraph and a clause name it. */
const named = (out: string, name: string): string => leftNamed(out, name);

const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);

describe("the processes a run of the broad gate left", () => {
  it("are named in the record of a run that passed, directly above its run block, where one stands in the group of the command's shell and names no folder, and arguments that hold backticks, a fence, a line break, a tab and a comment's opener are named by a text the record's reader reads, so the stage passes (S2, S5)", async () => {
    const out = outside();
    const odd = ` '\`a\`' '\`\`\`' "$(printf 'l1\\nl2\\tt')" '<!--'`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: leaves("odd", odd), gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    // The machine's `ps` writes a line break and a tab as escapes, and the record holds no backtick of the arguments.
    const item = `${escaped(`\`/usr/bin/perl -e ${LEFT_PROGRAM} ${out} odd 'a' ''' l1`)}[^\`\\t\\n]*l2[^\`\\t\\n]*t <!--\` \\(pid ${leftPid(out, "odd")}, running for ${LEFT_TIMES}`;
    expect(record).toMatch(new RegExp(`\\n\\nOnce its command had ended, the run below left 1 process running: ${item}\\.\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: `, "u"));
  });

  it("are ended where they are shown to come from the run, one in the group of the command's shell and one in a group of its own with its child, and the record of the pass says so of each, while a `tail` a person opened on the run's folder keeps running and is named with why (S4, S5 of #1761)", async () => {
    const out = outside();
    // The command tells the run's folder, leaves its processes and goes on until the case lets it go.
    const gate = `${leaves("group")}; ${leavesHeld(out)}; echo note > "$OWLERY_GATE_NOTES"; echo "$TMPDIR" > "$OUT/tmp"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const tmp = await c.until(() => (existsSync(join(out, "tmp")) && readFileSync(join(out, "tmp"), "utf8").endsWith("\n") ? readFileSync(join(out, "tmp"), "utf8").trim() : undefined));
    const opened = join(dirname(tmp), "notes.md");
    const tail = spawn("/usr/bin/tail", ["-f", opened], { stdio: "ignore" });
    cleanups.push(() => void tail.kill());
    writeFileSync(join(out, "go"), "");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const paragraph = /^Once its command had ended, the run below left 4 processes running: (.*)\.$/mu.exec(git(a.worktree, "show", `HEAD:${GATE_PATH}`))?.[1] ?? "";
    const [group, held, child] = ["group", "held", "child"].map((name) => Number(leftPid(out, name)));
    const ends = Object.fromEntries([...paragraph.matchAll(new RegExp(` \\(pid ([0-9]+), running for ${LEFT_AGES}, ([^)]*)\\)`, "gu"))].map(([, pid = "", end = ""]) => [pid, end]));
    expect(ends).toEqual({ [String(group)]: "ended by Owlery", [String(held)]: "ended by Owlery", [String(child)]: "ended by Owlery", [String(tail.pid)]: "not ended: nothing shows that the run started it" });
    expect(paragraph).toContain(`\`/usr/bin/tail -f ${opened}\` (pid ${String(tail.pid)}, `);
    expect([group!, held!, child!, tail.pid!].map(alive)).toEqual([false, false, false, true]);
  });

  it("are named in the failure of a run that failed, which the stage and the chain's sentence of its stop carry, and nothing is committed (S3)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("failed")}; exit 3`, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    // A route with no review round hands no failure to a pass, so the chain stops on it.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const at = git(a.worktree, "rev-parse", "HEAD").trim();
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const failure = new RegExp(`^the command exited with code 3${FAILED_IN_WORKTREE}, and once its command had ended it left 1 process running: ${named(out, "failed")}$`, "u");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: expect.stringMatching(failure) as string });
    expect(stopped.says).toBe(`The broad gate failed: ${stopped.stages.at(-1)?.failure ?? ""}.`);
    expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(at);
  });

  it("are named in the failure of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed, which the chain's sentence of its stop carries, and nothing is committed (H3, round-1#2)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("refused")}; echo '\`\`\`aicd' > "$OWLERY_GATE_NOTES"`, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
    const failure = new RegExp(`^${escaped(`${reader}, and once its command had ended it left 1 process running: `)}${named(out, "refused")}$`, "u");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: expect.stringMatching(failure) as string });
    expect(stopped.says).toBe(`The broad gate failed: ${stopped.stages.at(-1)?.failure ?? ""}.`);
    // The head holds no record of the gate.
    expect(git(a.worktree, "ls-tree", "--name-only", "HEAD", GATE_PATH).trim()).toBe("");
  });

  it("are named for each run of a gate run again for the load: the earlier run's in its failure and below its sentence, and the run below's above the run block, each naming only its own (S7)", async () => {
    const out = outside();
    // The first run in a worktree leaves `first` and fails, and the second leaves `second` and passes.
    const gate = `if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 0; fi; ${leaves("first")}; exit 3`;
    // The first run's own leftover, which the shell's exit leaves with parent 1, is no leftover of an earlier run.
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(kinds(chain)).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const first = named(out, "first");
    const second = named(out, "second");
    expect(chain.stages[1]?.failure).toMatch(new RegExp(`^the command exited with code 3${FAILED_IN_WORKTREE}, and once its command had ended it left 1 process running: ${first}$`, "u"));
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const earlier = escaped(earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: earlierLeftWords({ left: [] }) }));
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\nOnce its command had ended, the earlier run left 1 process running: ${first}\\.\\n\\nOnce its command had ended, the run below left 1 process running: ${second}\\.\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: `, "u"));
  });

  it("are named, where earlier runs left them, by the chain's sentence while a run again waits for its turn and while it runs, and by the sentence above its run block, each carrying the one reading of the first run's end: how many, the cores and their ids (A1, A2, A13)", async () => {
    const out = outside();
    const parent = runsIn(out);
    const spun = await spinsLeft(cleanups, out, parent);
    // The first run waits for `go1` and fails, and the second marks its start, waits for `go2` and passes.
    const gate = 'if [ -e "$OUT/first.on" ]; then touch "$OUT/second.on"; while [ -d "$OUT" ] && [ ! -e "$OUT/go2" ]; do sleep 0.05; done; exit 0; fi; touch "$OUT/first.on"; while [ -d "$OUT" ] && [ ! -e "$OUT/go1" ]; do sleep 0.05; done; exit 3';
    let reads = 0;
    const read: ReadProcesses = (environments) => {
      reads += 1;
      return readProcesses(environments);
    };
    const stood = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: parent, readProcesses: read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const { c } = stood;
    const a = stood.workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (existsSync(join(out, "first.on")) ? true : undefined));
    // A command that asks while the first run runs takes the turn after it, so the second run waits for it.
    const other = stood.d.turnGiver().ask({ folder: out, name: "test", place: "build", alone: false });
    writeFileSync(join(out, "go1"), "");
    const again = new RegExp(`^${escaped(gateAgainSays(BROAD_GATE, "LEFT")).replace("LEFT", () => `(${spunNamed(spun)})`)}$`, "u");
    const waiting = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.stages.at(-1)?.gate?.waits === true ? chain.says : undefined;
    });
    const words = again.exec(waiting)?.[1];
    expect(waiting).toMatch(again);
    (await other.turn)?.end();
    await c.until(() => (existsSync(join(out, "second.on")) ? true : undefined));
    // The stage that waited is replaced by the one that runs, which holds no `waits`, so the sentence read is the one the daemon gives while the command runs.
    const running = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain && chain.stages.at(-1)?.gate?.waits !== true ? chain : undefined;
    });
    expect(running.stages.at(-1)).toMatchObject({ kind: "gate", state: "working" });
    expect(running.says).toBe(waiting);
    writeFileSync(join(out, "go2"), "");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    // One reading at each run's end and one before a signal to the earlier run's process, whose run cannot be told, so none goes out; and the sentence above the run block carries the first's words.
    expect(reads).toBe(3);
    expect(alive(spun)).toBe(true);
    expect(record).toContain(`\n\n${earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: words ?? "" })}\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: `);
  });

  it("are ended before the second run asks for its turn where their run has ended and their environment shows it, and the chain's sentence while the second waits, the first run's stage and the sentence above the run block name each as ended (S9 of #1761)", async () => {
    const out = outside();
    const parent = runsIn(out);
    const spun = await spinsEnded(cleanups, out, parent);
    // The first run waits for `go1` and fails, and the second passes.
    const gate = 'if [ -e "$OUT/first.on" ]; then exit 0; fi; touch "$OUT/first.on"; while [ -d "$OUT" ] && [ ! -e "$OUT/go1" ]; do sleep 0.05; done; exit 3';
    const stood = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: parent, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const { c } = stood;
    const a = stood.workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (existsSync(join(out, "first.on")) ? true : undefined));
    // A command that asks while the first run runs takes the turn after it, so the second run waits for it.
    const other = stood.d.turnGiver().ask({ folder: out, name: "test", place: "build", alone: false });
    writeFileSync(join(out, "go1"), "");
    const waiting = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.stages.at(-1)?.gate?.waits === true ? chain : undefined;
    });
    expect(alive(spun)).toBe(false);
    const words = new RegExp(`${spunNamed(spun)}, which Owlery ended`, "u").exec(waiting.says)?.[0] ?? "";
    expect(waiting.says).toBe(gateAgainSays(BROAD_GATE, words));
    expect(waiting.stages.at(-2)?.failure).toBe(`the command exited with code 3${FAILED_IN_WORKTREE}, and ${words}`);
    (await other.turn)?.end();
    await c.chain(a.id, "rested");
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    expect(record).toContain(`\n\n${earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: words })}\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: `);
  });

  it("are named in the chain's stop where both runs fail, inside the sentence that names both runs, once and with which Owlery ended, and nothing is committed (A3, S9 of #1761)", async () => {
    const out = outside();
    const parent = runsIn(out);
    const spun = await spinsEnded(cleanups, out, parent);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env({ OUT: out }), gateFolderParent: parent, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const a = workItems[0]!;
    // A route with no review round hands no failure to a pass, so the chain stops on it.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const at = git(a.worktree, "rev-parse", "HEAD").trim();
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(kinds(stopped).slice(-2)).toEqual([
      ["gate", "failed"],
      ["gate", "failed"],
    ]);
    expect(stopped.says).toMatch(new RegExp(`^The broad gate failed: the command exited with code 3 on its first run, while the machine was over its load and ${spunNamed(spun)}, which Owlery ended, and the command exited with code 3 on its second, which ran alone, both${FAILED_IN_WORKTREE}\\.$`, "u"));
    expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(at);
  });

  it("are named where a run of the same daemon left them whose command has ended, while that run's folder still stands and the daemon that made it runs (S2 of #1760)", async () => {
    const out = outside();
    // The first run passes and leaves a child in a group of its own, and each later one fails.
    const gate = `if [ -e "$OUT/left.json" ]; then exit 3; fi; ${leavingCommand(out)}`;
    const held = heldReading();
    let reads = 0;
    // The reading at the first run's end is held, so its folder stands until the case lets it go, and each later one goes on.
    const read: ReadProcesses = (environments) => {
      reads += 1;
      return reads === 1 ? held.read(environments) : readProcesses(environments);
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work", "Failing work"], { world: twoGivenWorks, gateCommand: gate, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), readProcesses: read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const [a, b] = [workItems[0]!, workItems[1]!];
    // A route with no review round hands no failure to a pass, so the chain stops on it.
    write(b.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, b.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(b.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.asked() ? true : undefined));
    const { child, tmp } = leftIn(out);
    cleanups.push(() => endChild(child));
    expect(await c.startChain(b.id)).toBe("done");
    const stopped = await c.chain(b.id, "stopped");
    expect(existsSync(tmp)).toBe(true);
    expect(stopped.says).toMatch(new RegExp(`while the machine was over its load and [12] process(?:es)? left by earlier runs (?:was|were) running, using [0-9.]+ cores \\(pids? (?:[0-9]+ and )?${String(child)}\\b`, "u"));
    held.release();
    await c.chain(a.id, "rested");
  });

  /** A reading of the machine's processes held until the case lets it go, which says once it was asked for. */
  function heldReading(): { read: ReadProcesses; asked: () => boolean; release: () => void } {
    let release = (): void => {};
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    let asked = false;
    return {
      read: async (environments) => {
        asked = true;
        await released;
        return readProcesses(environments);
      },
      asked: () => asked,
      release,
    };
  }

  /** A reading that is the machine's own but for the second, the one before the signals, which is held until the case lets it go. */
  function secondHeld(): ReturnType<typeof heldReading> {
    const held = heldReading();
    let reads = 0;
    return {
      ...held,
      read: (environments) => {
        reads += 1;
        return reads === 2 ? held.read(environments) : readProcesses(environments);
      },
    };
  }

  it("are ended where a stopGate comes while Owlery ends them, and the stage then fails as at a stop, naming each as ended, and no further signal goes out where the daemon closes then (S10 of #1761)", async () => {
    const lines = logged();
    const out = outside();
    const held = secondHeld();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("stopped")}; exit 3`, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), readProcesses: held.read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.asked() ? true : undefined));
    expect((await c.asked({ type: "stopGate", requestId: 7, workItemId: a.id })).type).toBe("done");
    held.release();
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toMatch(new RegExp(`^${escaped(`The broad gate failed: ${GATE_STOPPED_AFTER_END}, and once its command had ended it left 1 process running: `)}${named(out, "stopped")}\\.$`, "u"));
    expect(alive(Number(leftPid(out, "stopped")))).toBe(false);

    const outClosed = outside();
    const parent = runsIn(outClosed);
    const closing = secondHeld();
    const closed = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("closed")}; exit 3`, gateEnv: env({ OUT: outClosed }), gateFolderParent: parent, readProcesses: closing.read, roleAdapter: roles({ proofer: clean }) });
    const b = closed.workItems[0]!;
    expect(await closed.c.startChain(b.id)).toBe("done");
    await closed.c.until(() => (closing.asked() ? true : undefined));
    expect(readdirSync(parent)).toHaveLength(1);
    const close = closed.d.close();
    closing.release();
    await close;
    // The run's folder goes once the ending has given its result.
    await until(() => (readdirSync(parent).length === 0 ? true : undefined), "the removal of the run's folder");
    expect(alive(Number(leftPid(outClosed, "closed")))).toBe(true);
    // No signal went out, so the log names nothing.
    expect(lines().filter((line) => line.startsWith(CLOSED_LEAD))).toEqual([]);
  });

  it("of earlier runs are ended where a stopGate comes while Owlery ends them, and the stage then fails as at a stop, naming each as ended, with no second run, and get no signal where the daemon closes then (S10 of #1761)", async () => {
    const out = outside();
    const parent = runsIn(out);
    const spun = await spinsEnded(cleanups, out, parent);
    const held = secondHeld();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env({ OUT: out }), gateFolderParent: parent, readProcesses: held.read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.asked() ? true : undefined));
    expect((await c.asked({ type: "stopGate", requestId: 7, workItemId: a.id })).type).toBe("done");
    held.release();
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toMatch(new RegExp(`^${escaped(`The broad gate failed: ${GATE_STOPPED_AFTER_END}, and `)}${spunNamed(spun)}, which Owlery ended\\.$`, "u"));
    expect(kinds(stopped)).toEqual([
      ["round", "finished"],
      ["gate", "failed"],
    ]);
    expect(alive(spun)).toBe(false);

    const outClosed = outside();
    const parentClosed = runsIn(outClosed);
    const kept = await spinsEnded(cleanups, outClosed, parentClosed);
    const closing = secondHeld();
    const closed = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env({ OUT: outClosed }), gateFolderParent: parentClosed, readProcesses: closing.read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const b = closed.workItems[0]!;
    expect(await closed.c.startChain(b.id)).toBe("done");
    await closed.c.until(() => (closing.asked() ? true : undefined));
    const close = closed.d.close();
    closing.release();
    await close;
    // The run's folder goes once the ending has given its result.
    await until(() => (readdirSync(parentClosed).length === 0 ? true : undefined), "the removal of the run's folder");
    expect(alive(kept)).toBe(true);
  });

  /** The lines the daemon logs while a case runs. */
  function logged(): () => string[] {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => log.mockRestore());
    return () => log.mock.calls.map(([line]) => String(line));
  }
  /** What a daemon that closed logs of a run of the broad gate, up to what the run left. */
  const CLOSED_LEAD = "the daemon closed before the run of the check broad gate of work item 1 was recorded, and ";

  it("are named in the daemon's log with what became of each where the daemon closes while Owlery ends them, this run's and those of earlier runs alike (S10 of #1761)", async () => {
    const lines = logged();
    const out = outside();
    const own = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("gone")}; ${LEAVES_DEAF}; exit 3`, gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }) });
    expect(await own.c.startChain(own.workItems[0]!.id)).toBe("done");
    // The process tells that `SIGTERM` reached it, so the daemon waits for its end, and `SIGKILL` is still to come.
    await own.c.until(() => (existsSync(join(out, "deaf.told")) && !alive(Number(leftPid(out, "gone"))) ? true : undefined));
    await own.d.close();
    const said = lines().filter((line) => line.startsWith(CLOSED_LEAD));
    expect(said).toHaveLength(1);
    expect(said[0]).toContain(`${CLOSED_LEAD}once its command had ended it left 2 processes running: `);
    expect(said[0]).toMatch(new RegExp(named(out, "gone"), "u"));
    expect(said[0]).toMatch(new RegExp(`\\(pid ${leftPid(out, "deaf")}, running for ${LEFT_AGES}, ${escaped(STILL_RAN)}\\)`, "u"));
    expect(alive(Number(leftPid(out, "deaf")))).toBe(true);

    const outEarlier = outside();
    const parent = runsIn(outEarlier);
    const gone = await spinsEnded(cleanups, outEarlier, parent);
    const deaf = await spinsEnded(cleanups, outEarlier, parent, true);
    const earlier = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env({ OUT: outEarlier }), gateFolderParent: parent, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    expect(await earlier.c.startChain(earlier.workItems[0]!.id)).toBe("done");
    await earlier.c.until(() => (alive(gone) ? undefined : true));
    await earlier.d.close();
    expect(lines().filter((line) => line.startsWith(CLOSED_LEAD)).slice(1)).toEqual([expect.stringMatching(new RegExp(`^${escaped(CLOSED_LEAD)}${oneOfTwoEnded(gone, deaf)}$`, "u"))]);
    expect(alive(deaf)).toBe(true);
  });

  it("are named in the daemon's log where the daemon closes while git commits the record of the run that passed, which is then not committed (S10 of #1761)", async () => {
    const lines = logged();
    const out = outside();
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: leaves("gone"), gateEnv: env({ OUT: out }), gateFolderParent: runsIn(out), roleAdapter: roles({ proofer: clean }), commitCloseWaitMs: 0 });
    const { id, worktree } = workItems[0]!;
    // The signing program holds the commit that follows the gate's command, and lets the round's record through.
    signsThrough(worktree, `if [ -e '${out}/gone.pid' ]; then touch '${out}/held'; while [ -d '${out}' ]; do sleep 0.05; done; fi`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (existsSync(join(out, "held")) ? true : undefined));
    await d.close();
    expect(lines().filter((line) => line.startsWith(CLOSED_LEAD))).toEqual([expect.stringMatching(new RegExp(`^${escaped(CLOSED_LEAD)}once its command had ended it left 1 process running: ${named(out, "gone")}$`, "u"))]);
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record review round 1");
  });

  it("start no run again and commit nothing where a stopGate or the daemon's close comes while the processes at a failed first run's end are read: the stop fails the stage with a sentence that says so, and the close leaves it stored as working (A11)", async () => {
    const held = heldReading();
    const stood = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env(), gateFolderParent: runsIn(outside()), readProcesses: held.read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const { c } = stood;
    const a = stood.workItems[0]!;
    /** The subject of the newest commit of a worktree: the record of round 1 where the gate committed nothing, neither a run nor a failure record. */
    const newest = (worktree: string): string => git(worktree, "log", "-1", "--format=%s").trim();
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.asked() ? true : undefined));
    expect((await c.asked({ type: "stopGate", requestId: 7, workItemId: a.id })).type).toBe("done");
    held.release();
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe("The broad gate failed: it was stopped once its command had ended, while Owlery read the processes it left.");
    expect(kinds(stopped)).toEqual([
      ["round", "finished"],
      ["gate", "failed"],
    ]);
    expect(newest(a.worktree)).toBe("chore: record review round 1");

    const closing = heldReading();
    const closed = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: "exit 3", gateEnv: env(), gateFolderParent: runsIn(outside()), readProcesses: closing.read, roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const b = closed.workItems[0]!;
    expect(await closed.c.startChain(b.id)).toBe("done");
    await closed.c.until(() => (closing.asked() ? true : undefined));
    const close = closed.d.close();
    closing.release();
    await close;
    const entries = readFileSync(join(closed.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { stage: { role: string | null; stage: string }; state: string; stopped: string | null });
    expect(entries.filter(({ stage }) => stage.role === null)).toMatchObject([{ state: "failed", stopped: "daemon" }]);
    // A daemon that closed stores nothing of the chain, so the stage stays stored as working.
    const stored = (JSON.parse(readFileSync(join(closed.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] }).repositories[0]?.workItems[0]?.chain;
    expect(stored && kinds(stored)).toEqual([
      ["round", "finished"],
      ["gate", "working"],
    ]);
    expect(newest(b.worktree)).toBe("chore: record review round 1");
  });
});
