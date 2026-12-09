// layer: logic
// What the gate's stage decides from the values its subject read
// (`src/daemon/gate-stage.ts`): the sentence of a check's input not read, the
// stage and the sentence of a gate that waits for its turn, whether the head
// is read again and whether the command starts once the ask ends, the stop
// kept where two arrive, the stage as it ends with what its ledger entry
// names, and the chain's sentence after one run or two. Each case calls the
// decision with the values it is given. The subject that reads those values
// and runs the command, the turn, the ledger and the record in their order
// stands in `chain-gate.test.ts` and `daemon-gate.test.ts`.
import { describe, expect, it } from "vitest";
import { gateAfterFirst, gateAfterSecond, gateEnded, gateInputUnread, gateRereadOwed, gateRereadRefused, gateUnstarted, gateUnstartedStage, gateWaiting, stopKept } from "../src/daemon/gate-stage";
import { BROAD_GATE, type ChainStage } from "../src/shared/protocol-chain";

const UNREAD = "`agentory/config.json` holds no `Check inputs`";

describe("what the gate's stage decides", () => {
  it("names why the broad gate's input or a check's own was not read, and none for a check the standing holds no line of", () => {
    const standing = { gateInputUnread: UNREAD, beyond: [{ name: "lint", inputUnread: "its key names no path" }, { name: "types", inputUnread: null }] };
    expect([gateInputUnread(standing, BROAD_GATE), gateInputUnread(standing, "lint"), gateInputUnread(standing, "types"), gateInputUnread(standing, "e2e")]).toEqual([UNREAD, "its key names no path", null, null]);
    expect(gateInputUnread({ ...standing, gateInputUnread: null }, BROAD_GATE)).toBeNull();
  });

  it("lists a gate whose turn did not come at once as a stage that waits with no command started, says that a first run waits for the machine and a second runs once more, alone, each with its input's sentence, and lists none where the turn came at once", () => {
    const run = { round: 2, command: `run ${"x".repeat(2_100)}`, check: BROAD_GATE, startedAt: 7, earlier: null, unread: null };
    expect(gateWaiting(false, run)).toBeNull();
    const first = gateWaiting(true, run);
    expect(first?.stage).toEqual({ kind: "gate", round: 2, state: "working", failure: null, startedAt: 7, endedAt: null, headlessId: null, refusals: 0, gate: { command: run.command.slice(0, 2_000), check: BROAD_GATE, exitCode: null, output: false, waits: true } });
    expect(first?.says).toBe("The broad gate waits for the machine.");
    expect(gateWaiting(true, { ...run, check: "lint", earlier: "The broad gate failed while the machine was over its load.", unread: "its key names no path." })?.says).toBe("The check lint failed while the machine was over its load, and runs once more, alone. Owlery did not read the check lint's input: its key names no path, so it is every path outside the work item's directory.");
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

  it("ends a run finished with no failure and failed with one, with its exit code and its output kept, and names in its ledger entry the state and what stopped it, or nothing", () => {
    const run = { command: "exit 3", check: BROAD_GATE, exitCode: null, output: false };
    const working: ChainStage = { kind: "gate", round: 1, state: "working", failure: null, startedAt: 3, endedAt: null, headlessId: null, refusals: 0, gate: run };
    expect(gateEnded(working, run, null, 9, 0, true, null)).toEqual({ stage: { ...working, state: "finished", failure: null, endedAt: 9, gate: { ...run, exitCode: 0, output: true } }, state: "finished", stopped: null });
    expect(gateEnded(working, run, "the command reached its time limit and was stopped", 9, null, false, { by: "limit", why: "the command reached its time limit and was stopped" })).toEqual({ stage: { ...working, state: "failed", failure: "the command reached its time limit and was stopped", endedAt: 9, gate: { ...run, exitCode: null, output: false } }, state: "failed", stopped: "limit" });
  });

  it("stops the chain after a first run that failed and is owed no second, with its failure, runs a second given the first's sentence where one is owed, and names both runs where the second failed too", () => {
    expect(gateAfterFirst(BROAD_GATE, { failure: "the command exited with code 3", again: null })).toEqual({ stops: "The broad gate failed: the command exited with code 3." });
    expect(gateAfterFirst("lint", { failure: "the command exited with code 3", again: null })).toEqual({ stops: "The check lint failed: the command exited with code 3." });
    const first = { failure: "the command exited with code 3", again: "The first run failed while the machine was over its load." };
    expect(gateAfterFirst("lint", first)).toEqual({ again: "The first run failed while the machine was over its load." });
    expect(gateAfterSecond("lint", first, null)).toBeNull();
    expect(gateAfterSecond("lint", first, { failure: "the command exited with code 4", again: null })).toMatch(/^The check lint failed: /u);
    expect(gateAfterSecond(BROAD_GATE, first, { failure: "the command exited with code 4", again: null })).toBe("The broad gate failed: the command exited with code 3 on its first run, while the machine was over its load, and the command exited with code 4 on its second, which ran alone.");
  });
});
