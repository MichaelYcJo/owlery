// layer: logic
// What the gate's stage decides from the values its subject read
// (`src/daemon/gate-stage.ts`): the sentence of a check's input not read, the
// stage and the sentence of a gate that waits for its turn and of one whose
// command runs, whether the head is read again and whether the command starts
// once the ask ends, the stop kept where two arrive and the one a run reads
// where a stop came after its command's end, the stage as it ends with what
// its ledger entry names, and the chain's sentence after one run or two, with what stops the
// hand-over of a failure, and the note of a rejected failure. Each case calls the
// decision with the values it is given. The subject that reads those values
// and runs the command, the turn, the ledger and the record in their order
// stands in `chain-gate.test.ts` and `daemon-gate.test.ts`.
import { describe, expect, it } from "vitest";
import { gateEnded, gateFailedSays, gateInputUnread, gateRereadOwed, gateRereadRefused, gateRunsSays, gateUnstarted, gateUnstartedStage, gateWaiting, lastFailedWhy, rejectedNoteSays, runnerUnread, stopKept, stopRead } from "../src/daemon/gate-stage";
import { FAILED_IN_WORKTREE } from "../src/daemon/gate-where";
import { BROAD_GATE, type ChainStage } from "../src/shared/protocol-chain";

const UNREAD = "`agentory/config.json` holds no `Check inputs`";
/** The words of what earlier runs left that a second run is given. */
const LEFT = "2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8)";

describe("what the gate's stage decides", () => {
  it("names why the broad gate's input or a check's own was not read, and none for a check the standing holds no line of", () => {
    const standing = { gateInputUnread: UNREAD, beyond: [{ name: "lint", inputUnread: "its key names no path" }, { name: "types", inputUnread: null }] };
    expect([gateInputUnread(standing, BROAD_GATE), gateInputUnread(standing, "lint"), gateInputUnread(standing, "types"), gateInputUnread(standing, "e2e")]).toEqual([UNREAD, "its key names no path", null, null]);
    expect(gateInputUnread({ ...standing, gateInputUnread: null }, BROAD_GATE)).toBeNull();
  });

  it("names why the base's `Test runner` did not read for a run of the broad gate alone, and none where it read (acceptance row 3 of #1795)", () => {
    const standing = { testRunnerUnread: "At the work item's base, the key holds a number" };
    expect([runnerUnread(standing, BROAD_GATE), runnerUnread(standing, "lint"), runnerUnread({ testRunnerUnread: null }, BROAD_GATE)]).toEqual([standing.testRunnerUnread, null, null]);
  });

  it("lists a gate whose turn did not come at once as a stage that waits with no command started, says that a first run waits for the machine and a second runs once more, alone, with what earlier runs left inside that sentence, each with its input's sentence, and lists none where the turn came at once (A2)", () => {
    const run = { round: 2, command: `run ${"x".repeat(2_100)}`, check: BROAD_GATE, startedAt: 7, earlierLeft: null, unread: null };
    expect(gateWaiting(false, run)).toBeNull();
    const first = gateWaiting(true, run);
    expect(first?.stage).toEqual({ kind: "gate", round: 2, state: "working", failure: null, startedAt: 7, endedAt: null, headlessId: null, refusals: 0, gate: { command: run.command.slice(0, 2_000), check: BROAD_GATE, exitCode: null, output: false, waits: true } });
    expect(first?.says).toBe("The broad gate waits for the machine.");
    expect(gateWaiting(true, { ...run, check: "lint", earlierLeft: LEFT, unread: "its key names no path." })?.says).toBe("The check lint failed while the machine was over its load, and runs once more, alone; 2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8). Owlery did not read the check lint's input: its key names no path, so it is every path outside the work item's directory.");
  });

  it("says while a command runs that a first run runs, and that a second runs once more, alone, with what earlier runs left inside that sentence, each with its input's sentence (A2)", () => {
    expect(gateRunsSays(BROAD_GATE, null, null)).toBe("The broad gate is running.");
    expect(gateRunsSays(BROAD_GATE, LEFT, null)).toBe("The broad gate failed while the machine was over its load, and runs once more, alone; 2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8).");
    expect(gateRunsSays("lint", "no process left by an earlier run was running", UNREAD)).toBe("The check lint failed while the machine was over its load, and runs once more, alone; no process left by an earlier run was running. Owlery did not read the check lint's input: `agentory/config.json` holds no `Check inputs`, so it is every path outside the work item's directory.");
  });

  it("reads the head again only for a gate that waited, whose turn came and that no stop reached, and starts its command only where the turn came and no stop arrived, failing it before its start otherwise", () => {
    expect([gateRereadOwed(true, true, false), gateRereadOwed(false, true, false), gateRereadOwed(true, false, false), gateRereadOwed(true, true, true)]).toEqual([true, false, false, false]);
    const before = { failure: "it was stopped before its command started", says: "The broad gate failed: it was stopped before its command started." };
    const turn = { load: 2 };
    expect([gateUnstarted(turn, false, BROAD_GATE), gateUnstarted(null, false, BROAD_GATE), gateUnstarted(turn, true, BROAD_GATE), gateUnstarted(null, true, BROAD_GATE)]).toEqual([{ turn }, before, before, before]);
    expect(gateUnstarted(null, false, "lint")).toEqual({ ...before, says: "The check lint failed: it was stopped before its command started." });
    expect(gateRereadRefused("the worktree's head moved from aaaaaaa to bbbbbbb while Owlery read the records.", "lint")).toEqual({ failure: "the worktree's head moved from aaaaaaa to bbbbbbb while Owlery read the records", says: "The check lint did not run: the worktree's head moved from aaaaaaa to bbbbbbb while Owlery read the records." });
  });

  it("fails the stage that waited with no command run, waiting no more, with the command and the check it would have run", () => {
    const listed: ChainStage = { kind: "gate", round: 1, state: "working", failure: null, startedAt: 3, endedAt: null, headlessId: null, refusals: 0, gate: { command: "exit 0", check: "lint", exitCode: null, output: false, waits: true } };
    expect(gateUnstartedStage(listed, "it was stopped before its command started", 9, `pnpm ${"y".repeat(2_100)}`, "lint")).toEqual({ ...listed, state: "failed", failure: "it was stopped before its command started", endedAt: 9, gate: { command: `pnpm ${"y".repeat(1_995)}`, check: "lint", exitCode: null, output: false } });
  });

  it("keeps the first stop where two arrive, and the one that arrives where none stands", () => {
    const limit = { by: "limit", why: "the command reached its time limit and was stopped" } as const;
    const request = { by: "request", why: "the command was stopped at a request before it ended" } as const;
    expect([stopKept(null, request), stopKept(limit, request), stopKept(request, limit)]).toEqual([request, limit, request]);
  });

  it("reads the stop that stood when the command ended, and where a stop came only while the processes at its end were read, a sentence that says so, so the run commits nothing and runs nothing once more (A11)", () => {
    const request = { by: "request", why: "the command was stopped at a request before it ended" } as const;
    expect([stopRead(null, null), stopRead(request, request), stopRead(null, request)]).toEqual([null, request.why, "it was stopped once its command had ended, while Owlery read the processes it left"]);
  });

  it("ends a run finished with no failure and failed with one, with its exit code and its output kept, and names in its ledger entry the state and what stopped it, or nothing", () => {
    const run = { command: "exit 3", check: BROAD_GATE, exitCode: null, output: false };
    const working: ChainStage = { kind: "gate", round: 1, state: "working", failure: null, startedAt: 3, endedAt: null, headlessId: null, refusals: 0, gate: run };
    expect(gateEnded(working, run, null, 9, 0, true, null)).toEqual({ stage: { ...working, state: "finished", failure: null, endedAt: 9, gate: { ...run, exitCode: 0, output: true } }, state: "finished", stopped: null });
    expect(gateEnded(working, run, "the command reached its time limit and was stopped", 9, null, false, { by: "limit", why: "the command reached its time limit and was stopped" })).toEqual({ stage: { ...working, state: "failed", failure: "the command reached its time limit and was stopped", endedAt: 9, gate: { ...run, exitCode: null, output: false } }, state: "failed", stopped: "limit" });
  });

  it("names how the run read last failed, the first run's alone or both runs' where a second ran, with what earlier runs left at the first run's end (A3) and, once, with where the command ran (S18 of #2028), and stops the chain as before with that sentence alone, naming the check", () => {
    const first = { failure: `the command exited with code 3${FAILED_IN_WORKTREE}`, bare: "the command exited with code 3", where: FAILED_IN_WORKTREE, again: { says: "The first run failed while the machine was over its load.", left: LEFT } };
    expect(lastFailedWhy({ ...first, again: null }, null)).toBe("the command exited with code 3 in the work item's worktree, with the files there that git ignores");
    expect(lastFailedWhy(first, { ...first, bare: "the command exited with code 4", again: null })).toBe("the command exited with code 3 on its first run, while the machine was over its load and 2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8), and the command exited with code 4 on its second, which ran alone, both in the work item's worktree, with the files there that git ignores");
    // A second run whose command did not start ran nowhere, so the words stand with the first run alone.
    expect(lastFailedWhy(first, { failure: "the command did not start: E", bare: "the command did not start: E", where: "", again: null })).toBe("the command exited with code 3 in the work item's worktree, with the files there that git ignores, on its first run, while the machine was over its load and 2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8), and the command did not start: E on its second, which ran alone");
    expect(gateFailedSays(BROAD_GATE, "the command exited with code 3", { is: "as before" })).toBe("The broad gate failed: the command exited with code 3.");
    expect(gateFailedSays("lint", "the command exited with code 3.", { is: "as before" })).toBe("The check lint failed: the command exited with code 3.");
  });

  it("stops the chain where the hand-over of a failure stops, naming the check, the failure record by its path from the work item's directory and why: each case that repeats, a rejection, an open record that moved, and the ceiling of rounds (S3 and S5 of #147)", () => {
    const failure = { number: 2, check: "lint", head: "a".repeat(40), exit: 3, path: "agentory/threads/1-x/trail/gate-failures/failure-2.md", close: null, holds: true, passedSince: false };
    const failed = "the command exited with code 3";
    expect(gateFailedSays("lint", failed, { is: "repeat", failure, cases: ["test/a.test.ts", "b > c"] })).toBe("The check lint failed: the command exited with code 3, and what it printed or the notes it left hold again `test/a.test.ts` and `b > c`, which the fix pass of failure 2 named when it closed that failure fixed, at `trail/gate-failures/failure-2.md`.");
    expect(gateFailedSays(BROAD_GATE, failed, { is: "rejected", failure })).toBe("The broad gate failed: the command exited with code 3, and the fix pass of failure 2 rejected that failure, at `trail/gate-failures/failure-2.md`.");
    expect(gateFailedSays(BROAD_GATE, failed, { is: "moved", failure })).toBe("The broad gate failed: the command exited with code 3, and failure 2, which no fix pass has closed, no longer holds at the head, at `trail/gate-failures/failure-2.md`.");
    expect(gateFailedSays(BROAD_GATE, failed, { is: "ceiling", round: 6, ceiling: 6 })).toBe("The broad gate failed: the command exited with code 3, and round 6 is at the ceiling of rounds, 6, or past it, so no fix pass is handed the failure.");
  });

  it("notes a passed run under the failure record its check's pass rejected, by its path from the work item's directory (H4 of #147)", () => {
    expect(rejectedNoteSays({ number: 3 })).toBe("The fix pass of failure 3 of this check, `trail/gate-failures/failure-3.md`, rejected that failure: it made no change of the work for it. The run below passed on a tree that record still holds.");
  });
});
