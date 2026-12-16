// layer: logic
// How a chain that rests, or that the daemon's end cut, starts again, decided
// from what the chain's start reads (`src/daemon/chain-restart.ts`): whether
// a chain that rests in the state asked is started again, the chain stored
// where a start again is refused, and what a stage the daemon's end cut is
// owed at the next start. Each case gives the functions what the subject
// reads, notes each read a function asks for, and reads what they answer;
// none starts a command or signals a process. The cases that start a chain
// again end to end through a daemon, a cut stage's process group, its ledger
// entry and the order of its close among them, stand in
// `chain-route-change.test.ts`, `chain-judgments.test.ts`,
// `chain-handover-cut.test.ts` and `chain-start.test.ts`.
import { describe, expect, it } from "vitest";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { LEDGER_STAGES, cutEnded, cutEntry, cutStage, restartStopped, restartsFrom, withoutCutPid } from "../src/daemon/chain-restart";
import type { Chain, ChainStage, ChainStageKind } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";

const NOW = Date.UTC(2026, 11, 9, 12);
const STARTED = NOW - 60_000;
/** A stage of the kind given, finished, or as the store's load reads one the daemon's end cut. */
const stage = (kind: ChainStageKind, given: Partial<ChainStage> = {}): ChainStage => ({ kind, round: 1, state: "finished", failure: null, startedAt: STARTED, endedAt: STARTED + 1, ...given }) as ChainStage;
const CUT = stage("fix-pass", { state: "failed", failure: DAEMON_ENDED, endedAt: null, pid: 4321 });
const chain = (state: Chain["state"], stages: ChainStage[] = [stage("round")], extra: Partial<Chain> = {}): Chain => ({ state, says: "The chain says what it did.", stages, since: 1, ...extra });
const ITEM = { workItemId: 7, repo: "/repo", branch: "owlery/cut" };
/** An entry of the ledger for a stage of the kind and round given, started when given. */
const entry = (kind: ChainStageKind, round: number, startedAt: number): LedgerEntry => ({ workItemId: 7, repo: "/repo", branch: "owlery/cut", stage: { role: "crafter", stage: "fix-pass" }, chain: { kind, round }, startedAt, endedAt: startedAt + 1, state: "failed", stopped: "daemon", usage: null });

describe("whether a chain that rests starts again", () => {
  it("starts a parked chain again from a park, and no chain in another state", () => {
    expect(restartsFrom({ chain: chain("parked"), pullRequest: null }, "parked")).toBe(true);
    for (const state of ["running", "stopped", "rested"] as const) expect(restartsFrom({ chain: chain(state), pullRequest: null }, "parked"), state).toBe(false);
    expect([restartsFrom({ chain: null, pullRequest: null }, "parked"), restartsFrom(undefined, "parked")]).toEqual([false, false]);
  });

  it("starts a rested chain again only where it rests at the end of its route and its pull request did not merge", () => {
    const atEnd = chain("rested", [stage("round")], { atEnd: true });
    expect(restartsFrom({ chain: atEnd, pullRequest: null }, "rested")).toBe(true);
    expect(restartsFrom({ chain: atEnd, pullRequest: { state: "open" } }, "rested")).toBe(true);
    expect(restartsFrom({ chain: atEnd, pullRequest: { state: "merged" } }, "rested")).toBe(false);
    expect(restartsFrom({ chain: chain("rested"), pullRequest: null }, "rested")).toBe(false);
    for (const state of ["parked", "stopped", "running"] as const) expect(restartsFrom({ chain: chain(state, [stage("round")], { atEnd: true }), pullRequest: null }, "rested"), state).toBe(false);
  });
});

describe("the chain stored where a start again is refused", () => {
  it("stops it with the sentence of how it started again, the refusal and the daemon's time, and keeps the rest of the chain", () => {
    let read = 0;
    const now = () => (read++, NOW);
    const why = "the folder of work item 7 is gone: /worktrees/cut";
    const rested = chain("rested", [stage("round")], { atEnd: true });
    expect(restartStopped(chain("parked"), "parked", why, now)).toEqual({ ...chain("parked"), state: "stopped", says: "The chain did not go on after the answers. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(restartStopped(rested, "rested", why, now)).toEqual({ ...rested, state: "stopped", says: "The chain did not start again after the change of its route. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(restartStopped(chain("stopped", [CUT]), "cut", why, now)).toEqual({ ...chain("stopped", [CUT]), state: "stopped", says: "The chain did not start again after the daemon's end. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    const held = chain("rested", [stage("round")], { waits: "usage", resumesAt: NOW });
    expect(restartStopped(held, "usage", why, now)).toEqual({ ...held, state: "stopped", says: "The chain did not start again once the usage limit no longer held it. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(read).toBe(4);
  });

  it("stores none where the work item holds no chain, and reads no time", () => {
    let read = 0;
    const now = () => (read++, NOW);
    expect([restartStopped(null, "parked", "no work item 7", now), restartStopped(undefined, "cut", "no work item 7", now)]).toEqual([null, null]);
    expect(read).toBe(0);
  });
});

describe("what a stage the daemon's end cut is owed", () => {
  it("reads the newest stage as cut where the load read it failed with the daemon's end and it has no end", () => {
    expect(cutStage(chain("stopped", [stage("round"), CUT]))).toBe(CUT);
    expect(cutStage(chain("stopped", [CUT, stage("round")]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, failure: "the session failed" }]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, state: "working" }]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, endedAt: NOW }]))).toBeUndefined();
    expect([cutStage(chain("stopped", [])), cutStage(null), cutStage(undefined)]).toEqual([undefined, undefined, undefined]);
  });

  it("asks the end of the stage's process where it stored one, and gives what the end gave; asks nothing where it stored none", async () => {
    const asked: [number, number][] = [];
    const end = (answer: boolean) => (pid: number, startedAt: number) => (asked.push([pid, startedAt]), Promise.resolve(answer));
    expect(await cutEnded(CUT, end(true))).toBe(true);
    expect(await cutEnded(CUT, end(false))).toBe(false);
    const { pid: _pid, ...none } = CUT;
    expect(await cutEnded(none, end(true))).toBe(false);
    expect(asked).toEqual([[4321, STARTED], [4321, STARTED]]);
  });

  it("writes a failed entry stopped by the daemon with no usage, ending at the daemon's time where the process was ended and at its start where none was", () => {
    let read = 0;
    const now = () => (read++, NOW);
    const written = (ended: boolean) => cutEntry(CUT, ITEM, { entries: () => [], ended, now });
    const base = { workItemId: 7, repo: "/repo", branch: "owlery/cut", stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 1 }, startedAt: STARTED, state: "failed", stopped: "daemon", usage: null, account: null, model: null };
    expect(written(true)).toEqual({ ...base, endedAt: NOW });
    expect(read).toBe(1);
    expect(written(false)).toEqual({ ...base, endedAt: STARTED });
    expect(read).toBe(1);
    expect(cutEntry({ ...CUT, kind: "gate" }, ITEM, { entries: () => [], ended: false, now })?.stage).toEqual({ role: null, stage: "gate" });
  });

  it("writes none where the ledger holds an entry of the stage's kind, round and start, or where its kind is the pull request's, and reads the ledger whatever the kind", () => {
    let read = 0;
    const entries = (held: LedgerEntry[]) => () => (read++, held);
    const ended = { ended: true, now: () => NOW };
    expect(cutEntry(CUT, ITEM, { entries: entries([entry("fix-pass", 1, STARTED)]), ...ended })).toBeNull();
    expect(cutEntry(CUT, ITEM, { entries: entries([entry("round", 1, STARTED), entry("fix-pass", 2, STARTED), entry("fix-pass", 1, STARTED + 5)]), ...ended })).not.toBeNull();
    expect(cutEntry({ ...CUT, kind: "pull-request" }, ITEM, { entries: entries([]), ...ended })).toBeNull();
    expect(read).toBe(3);
    expect(LEDGER_STAGES["pull-request"]).toBeUndefined();
  });

  it("gives the chain with the cut stage holding no process id, and no write where the stage stored none or no chain stands", () => {
    const bare = (cut: ChainStage): ChainStage => {
      const { pid: _pid, ...rest } = cut;
      return rest;
    };
    const first = stage("round");
    const now = chain("stopped", [first, CUT]);
    const { pid: _pid, ...withoutPid } = CUT;
    expect(withoutCutPid(now, CUT, bare)).toEqual({ ...now, stages: [first, withoutPid] });
    // The stage is found by itself, not by an equal copy.
    expect(withoutCutPid(chain("stopped", [first, { ...CUT }]), CUT, bare)?.stages[1]).toHaveProperty("pid", 4321);
    expect(withoutCutPid(now, withoutPid as ChainStage, bare)).toBeNull();
    expect([withoutCutPid(null, CUT, bare), withoutCutPid(undefined, CUT, bare)]).toEqual([null, null]);
  });
});
