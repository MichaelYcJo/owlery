// layer: logic
// How a chain that rests, or that the daemon's end cut, starts again, decided
// from what the chain's start reads (`src/daemon/chain-restart.ts`): whether
// a chain that rests in the state asked is started again, the chain stored
// where a start is refused, which is none while another start runs the chain,
// and what a stage the daemon's end cut is
// owed at the next start. Each case gives the functions what the subject
// reads, notes each read a function asks for, and reads what they answer;
// none starts a command or signals a process. The cases that start a chain
// again end to end through a daemon, a cut stage's process group, its ledger
// entry and the order of its close among them, stand in
// `chain-route-change.test.ts`, `chain-judgments.test.ts`,
// `chain-handover-cut.test.ts`, `chain-route-left.test.ts` and
// `chain-start.test.ts`, and those of two starts at once in
// `chain-start-beside.test.ts`.
import { describe, expect, it } from "vitest";
import { PARKED_SAYS } from "../src/daemon/chain/says";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { BATCH_WAITS, ChainRuns, QUESTIONS_WAIT, StartWaits } from "../src/daemon/chain-start-refusal";
import { LEDGER_STAGES, type RefusedStart, type RestartedFrom, cutEnded, cutEntry, cutStage, refusalStored, restartStopped, restartsFrom, withoutCutLive } from "../src/daemon/chain-restart";
import type { CutEnd } from "../src/daemon/cut-stage-end";
import { restingOnHold } from "../src/daemon/request-hold";
import type { Chain, ChainStage, ChainStageKind } from "../src/shared/protocol-chain";
import type { LoggedUsage } from "../src/daemon/adapters/adapter";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";

const NOW = Date.UTC(2026, 11, 9, 12);
const STARTED = NOW - 60_000;
/** A stage of the kind given, finished, or as the store's load reads one the daemon's end cut. */
const stage = (kind: ChainStageKind, given: Partial<ChainStage> = {}): ChainStage => ({ kind, round: 1, state: "finished", failure: null, startedAt: STARTED, endedAt: STARTED + 1, ...given }) as ChainStage;
const CUT = stage("fix-pass", { state: "failed", failure: DAEMON_ENDED, endedAt: null, pid: 4321 });
const chain = (state: Chain["state"], stages: ChainStage[] = [stage("round")], extra: Partial<Chain> = {}): Chain => ({ state, says: "The chain says what it did.", stages, since: 1, ...extra });
const ITEM = { workItemId: 7, repo: "/repo", branch: "owlery/cut" };
/** An entry of the ledger for a stage of the kind and round given, started when given. */
const entry = (kind: ChainStageKind, round: number, startedAt: number): LedgerEntry => ({ workItemId: 7, repo: "/repo", branch: "owlery/cut", stage: { role: "crafter", stage: "fix-pass" }, chain: { kind, round }, startedAt, endedAt: startedAt + 1, state: "failed", stopped: "daemon", usage: null });
/** The session the cut stage stored, and what a log says of `tokens` tokens and that cost, or none. */
const SESSION = { id: "s-1", account: { id: 3, name: "Work" } };
const usage = (tokens: number, costUsd: number | null): Usage => ({ costUsd, converted: true, models: [{ model: "owl-1", inputTokens: tokens, outputTokens: tokens, cacheReadTokens: tokens, cacheWriteTokens: tokens, costUsd }] });
/** A read of the log that must not be asked. */
const noLog = (): Promise<LoggedUsage | null> => Promise.reject(new Error("no log is read"));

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
    const why = new Error("the folder of work item 7 is gone: /worktrees/cut");
    const rested = chain("rested", [stage("round")], { atEnd: true });
    expect(restartStopped(chain("parked"), "parked", why, now)).toEqual({ ...chain("parked"), state: "stopped", says: "The chain did not go on after the answers. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(restartStopped(rested, "rested", why, now)).toEqual({ ...rested, state: "stopped", says: "The chain did not start again after the change of its route. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(restartStopped(chain("stopped", [CUT]), "cut", why, now)).toEqual({ ...chain("stopped", [CUT]), state: "stopped", says: "The chain did not start again after the daemon's end. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    const held = chain("rested", [stage("round")], { waits: "usage", resumesAt: NOW });
    expect(restartStopped(held, "usage", why, now)).toEqual({ ...held, state: "stopped", says: "The chain did not start again once the usage limit no longer held it. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    const after = chain("rested", [stage("round")], { waits: "prerequisites" });
    // The issues the chain waited for leave it with the wait (#1248, H1).
    expect(restartStopped({ ...after, waitsFor: [{ issue: 12, says: "#12 has not merged" }] }, "prerequisites", why, now)).toEqual({ ...after, state: "stopped", says: "The chain did not start again after its wait for the work its build is built after. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(restartStopped(chain("parked"), "request", why, now)).toEqual({ ...chain("parked"), state: "stopped", says: "The chain did not go on after the answers. The folder of work item 7 is gone: /worktrees/cut.", since: NOW });
    expect(read).toBe(6);
  });

  /** A chain as each way of starting it again finds it, with the marks of the rest it leaves. */
  const LEFT: Record<RestartedFrom, Chain> = {
    parked: chain("parked"),
    rested: chain("rested", [stage("round")], { atEnd: true }),
    cut: chain("stopped", [CUT]),
    usage: chain("rested", [stage("round")], { waits: "usage", resumesAt: NOW }),
    prerequisites: chain("rested", [stage("round")], { waits: "prerequisites" }),
    request: chain("rested", [stage("round")], { waits: "request" }),
  };
  const WAYS = Object.keys(LEFT) as RestartedFrom[];
  const HELD = "The work item waits for its request's answers: Second.";

  it.each(WAYS)("rests a chain started again from `%s` on the request that refuses the start, with the hold's sentence, that wait alone and no other mark, and stops one refused in those words by anything else (#1987, S3 and S5)", (from) => {
    const { stages } = LEFT[from];
    const rests = restartStopped(LEFT[from], from, new StartWaits({ waits: "request", says: HELD }), () => NOW);
    expect(rests).toEqual({ state: "rested", says: HELD, stages, since: NOW, waits: "request" });
    expect(restingOnHold(rests)).toBe(rests);
    expect(restartStopped(LEFT[from], from, new Error(HELD), () => NOW)?.state).toBe("stopped");
  });

  it.each(WAYS)("parks a chain started again from `%s` whose own open questions refuse the start, of its batch or not, with no mark of the rest before it, and stops one refused in those words by anything else (#1941, #1978, #1987 S4)", (from) => {
    const { stages } = LEFT[from];
    for (const says of [BATCH_WAITS, QUESTIONS_WAIT]) {
      expect(restartStopped(LEFT[from], from, new StartWaits({ waits: "questions", says }), () => NOW)).toEqual({ state: "parked", says: PARKED_SAYS, stages, since: NOW });
      expect(restartStopped(LEFT[from], from, new Error(says), () => NOW)?.state).toBe("stopped");
    }
  });

  it("stores none where the work item holds no chain, and reads no time", () => {
    let read = 0;
    const now = () => (read++, NOW);
    expect([restartStopped(null, "parked", new Error("no work item 7"), now), restartStopped(undefined, "cut", new Error("no work item 7"), now)]).toEqual([null, null]);
    expect(read).toBe(0);
  });

  /** Every start whose refusal is stored, with the chain it finds. */
  const FOUND: Record<RefusedStart, Chain | null> = { ...LEFT, creation: null, "usage-held": LEFT.usage, "request-away": LEFT.request };
  const STARTS = Object.keys(FOUND) as RefusedStart[];
  const GONE = new Error("the folder of work item 7 is gone: /worktrees/cut");
  const STANDS = { runs: false, closed: false };

  it.each(STARTS)("stores nothing for the refused start `%s` while another start runs the chain, whatever refused it, nor over the rest of a run that refused it and has ended since, nor over a run the daemon's close ended, which the next daemon goes on with (#2026, S11)", (start) => {
    const none = (stored: Chain | null, refused: Error, daemon: { runs: boolean; closed: boolean }) =>
      refusalStored(stored, start, refused, daemon, () => {
        throw new Error("no time is read where nothing is stored");
      });
    const running = chain("running");
    for (const refused of [new ChainRuns("The chain of work item 7 is already running."), GONE, new StartWaits({ waits: "request", says: HELD }), new StartWaits({ waits: "questions", says: QUESTIONS_WAIT })]) expect(none(running, refused, { runs: true, closed: false }), refused.message).toBeNull();
    expect(none(chain("rested", [stage("round")], { atEnd: true }), new ChainRuns("The chain of work item 7 is already running."), STANDS)).toBeNull();
    expect(none(running, GONE, { runs: false, closed: true })).toBeNull();
    // A chain stored `running` that no run of this daemon holds, as where its start could not write the store, would never leave that state.
    expect(refusalStored(running, start, GONE, STANDS, () => NOW)?.state).toBe(start === "request-away" ? "rested" : "stopped");
  });

  it("stores the refusal of a start while no chain runs as it stood before: a start again as `restartStopped` gives it, a creation's stop also where no chain stands, the refusal alone where the usage limit still holds the chain, and a rest on the request where nothing runs in the work item for now (#2026, S12)", () => {
    for (const start of WAYS) expect(refusalStored(LEFT[start], start, GONE, STANDS, () => NOW), start).toEqual(restartStopped(LEFT[start], start, GONE, () => NOW));
    // The daemon's close keeps no refusal from a chain that did not run.
    expect(refusalStored(LEFT.rested, "rested", GONE, { runs: false, closed: true }, () => NOW)).toEqual(restartStopped(LEFT.rested, "rested", GONE, () => NOW));
    const stopped = { state: "stopped", says: "The chain stopped: the folder of work item 7 is gone: /worktrees/cut.", since: NOW };
    expect(refusalStored(null, "creation", GONE, STANDS, () => NOW)).toEqual({ ...stopped, stages: [] });
    expect(refusalStored(chain("parked"), "creation", GONE, STANDS, () => NOW)).toEqual({ ...stopped, stages: [stage("round")] });
    expect(refusalStored(LEFT.usage, "usage-held", GONE, STANDS, () => NOW)).toEqual({ ...LEFT.usage, state: "stopped", says: GONE.message, since: NOW });
    const says = "The work item waits: the folder of work item 7 is gone: /worktrees/cut.";
    const away = refusalStored(LEFT.request, "request-away", GONE, STANDS, () => NOW);
    expect(away).toEqual({ ...LEFT.request, says });
    expect(refusalStored(LEFT.request, "request-away", `${GONE.message}.`, STANDS, () => NOW)).toEqual(away);
    expect(refusalStored(away, "request-away", GONE, STANDS, () => NOW)).toBeNull();
    expect(refusalStored(chain("parked"), "request-away", GONE.message, STANDS, () => NOW)).toEqual({ ...chain("parked"), state: "rested", waits: "request", says, since: NOW });
    expect((["usage-held", "request-away", "rested"] as const).map((start) => refusalStored(null, start, GONE, STANDS, () => NOW))).toEqual([null, null, null]);
  });
});

describe("what a stage the daemon's end cut is owed", () => {
  it("reads the newest stage as cut where the load read it failed with the daemon's end and it has no end", () => {
    expect(cutStage(chain("stopped", [stage("round"), CUT]))).toBe(CUT);
    expect(cutStage(chain("stopped", [CUT, stage("round")]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, failure: "the session failed" }]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, state: "working" }]))).toBeUndefined();
    expect(cutStage(chain("stopped", [{ ...CUT, endedAt: NOW }]))).toBeUndefined();
    // The clause that names a copy of what was written in a merge leaves the stage cut (#1875's H2).
    const named = { ...CUT, failure: `${DAEMON_ENDED}; Owlery took back its merge of origin/main and keeps for the person a copy of what was written in it, at \`f\`, in \`/run/taken-back/7/1\`` };
    expect(cutStage(chain("stopped", [named]))).toBe(named);
    expect([cutStage(chain("stopped", [])), cutStage(null), cutStage(undefined)]).toEqual([undefined, undefined, undefined]);
  });

  it("asks the end of the stage's process where it stored one, and gives what the end gave; asks nothing where it stored none", async () => {
    const asked: [number, number][] = [];
    const end = (answer: CutEnd) => (pid: number, startedAt: number) => (asked.push([pid, startedAt]), Promise.resolve(answer));
    const [signalled, stood] = [{ signalled: true, stands: null }, { signalled: false, stands: "why it stands" }];
    expect(await cutEnded(CUT, end(signalled))).toBe(signalled);
    expect(await cutEnded(CUT, end(stood))).toBe(stood);
    const { pid: _pid, ...none } = CUT;
    expect(await cutEnded(none, end(signalled))).toEqual({ signalled: false, stands: null });
    expect(asked).toEqual([[4321, STARTED], [4321, STARTED]]);
  });

  it("writes a failed entry stopped by the daemon with no usage for a stage that stored no session, and reads no log, ending at the daemon's time where the process was ended and at its start where none was (S16 of #141)", async () => {
    let read = 0;
    let logs = 0;
    const now = () => (read++, NOW);
    const logged = () => (logs++, noLog());
    const written = (ended: boolean) => cutEntry(CUT, ITEM, { entries: () => [], ended, now, logged });
    const base = { workItemId: 7, repo: "/repo", branch: "owlery/cut", stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 1 }, startedAt: STARTED, state: "failed", stopped: "daemon", usage: null, account: null, model: null };
    expect(await written(true)).toEqual({ ...base, endedAt: NOW });
    expect(read).toBe(1);
    expect(await written(false)).toEqual({ ...base, endedAt: STARTED });
    expect(read).toBe(1);
    expect((await cutEntry({ ...CUT, kind: "gate" }, ITEM, { entries: () => [], ended: false, now, logged }))?.stage).toEqual({ role: null, stage: "gate" });
    expect(logs).toBe(0);
  });

  it("names the session and the account the stage stored and holds what the session's log says it used, a total or the calls of a process that was killed, with the time the process was ended and not the read's (S15 of #141)", async () => {
    const asked: unknown[] = [];
    let clock = NOW;
    const written = (says: LoggedUsage | null, session = { ...SESSION, account: SESSION.account as typeof SESSION.account | null }) =>
      cutEntry({ ...CUT, session }, ITEM, { entries: () => [entry("round", 1, STARTED - 9)], ended: true, now: () => clock, logged: (of) => (asked.push(of), (clock += 5000), Promise.resolve(says)) });
    expect(await written({ of: "conversation", usage: { ...usage(4, 0.4), guessed: true } })).toMatchObject({ session: "s-1", account: SESSION.account, resumed: null, usage: { ...usage(4, 0.4), guessed: true }, endedAt: NOW, state: "failed", stopped: "daemon" });
    expect(await written({ of: "calls", usage: usage(2, null) }, { ...SESSION, account: null })).toMatchObject({ session: "s-1", account: null, usage: usage(2, null) });
    expect(asked).toEqual([SESSION, { ...SESSION, account: null }]);
  });

  it("names the session and holds no usage where its log gives nothing or its read fails (S15 of #141)", async () => {
    for (const logged of [() => Promise.resolve(null), noLog]) expect(await cutEntry({ ...CUT, session: SESSION }, ITEM, { entries: () => [], ended: true, now: () => NOW, logged })).toMatchObject({ session: "s-1", account: SESSION.account, usage: null });
  });

  it("holds the stage's own part of a conversation an earlier entry of the work item names, and names that conversation as the one it went on with (S15 of #141)", async () => {
    const held = [{ ...entry("round", 1, STARTED - 20), session: "s-1", usage: usage(3, 0.3) }, { ...entry("build", 1, STARTED - 10), session: "s-2", usage: usage(1, 0.1) }];
    const written = (says: LoggedUsage) => cutEntry({ ...CUT, session: SESSION }, ITEM, { entries: () => held, ended: true, now: () => NOW, logged: () => Promise.resolve(says) });
    expect(await written({ of: "conversation", usage: usage(5, 0.5) })).toMatchObject({ resumed: "s-1", usage: usage(2, 0.2) });
    // The calls after the newest total are the stage's own.
    expect(await written({ of: "calls", usage: usage(2, null) })).toMatchObject({ resumed: "s-1", usage: usage(2, null) });
  });

  it("writes none where the ledger holds an entry of the stage's kind, round and start, or where its kind is the pull request's, and reads the ledger whatever the kind", async () => {
    let read = 0;
    const entries = (held: LedgerEntry[]) => () => (read++, held);
    const ended = { ended: true, now: () => NOW, logged: noLog };
    expect(await cutEntry(CUT, ITEM, { entries: entries([entry("fix-pass", 1, STARTED)]), ...ended })).toBeNull();
    expect(await cutEntry(CUT, ITEM, { entries: entries([entry("round", 1, STARTED), entry("fix-pass", 2, STARTED), entry("fix-pass", 1, STARTED + 5)]), ...ended })).not.toBeNull();
    expect(await cutEntry({ ...CUT, kind: "pull-request" }, ITEM, { entries: entries([]), ...ended })).toBeNull();
    expect(read).toBe(3);
    expect(LEDGER_STAGES["pull-request"]).toBeUndefined();
  });

  it("gives the chain with the cut stage holding no process id and no session, and no write where the stage stored neither or no chain stands", () => {
    const bare = (cut: ChainStage): ChainStage => {
      const { pid: _pid, session: _session, ...rest } = cut;
      return rest;
    };
    const first = stage("round");
    const now = chain("stopped", [first, CUT]);
    const { pid: _pid, ...withoutPid } = CUT;
    expect(withoutCutLive(now, CUT, bare)).toEqual({ ...now, stages: [first, withoutPid] });
    const named = { ...withoutPid, session: SESSION } as ChainStage;
    expect(withoutCutLive(chain("stopped", [first, named]), named, bare)).toEqual({ ...now, stages: [first, withoutPid] });
    // The stage is found by itself, not by an equal copy.
    expect(withoutCutLive(chain("stopped", [first, { ...CUT }]), CUT, bare)?.stages[1]).toHaveProperty("pid", 4321);
    expect(withoutCutLive(now, withoutPid as ChainStage, bare)).toBeNull();
    expect([withoutCutLive(null, CUT, bare), withoutCutLive(undefined, CUT, bare)]).toEqual([null, null]);
  });
});
