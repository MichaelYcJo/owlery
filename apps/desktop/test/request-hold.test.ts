// layer: logic
// How a request holds the chains of its work items, decided from what the
// chain's start reads (`src/daemon/request-hold.ts`): the hold's sentence,
// what a request's turn writes again or starts, the chain a refused start of
// the turn stores, who leaves a request at a stop and at the daemon's start,
// who takes one at the read of its record, and whether a stage that builds is owed the batch first. Each case gives
// the functions what the subject reads, notes each read a function asks for,
// and reads what they answer; none starts a command. The cases that run a
// request end to end through a daemon, its starts in turn, its store writes
// and the leave before a client reads the lists among them, stand in
// `chain-start-stopped.test.ts`, `chain-handover.test.ts` and
// `chain-handover-cut.test.ts`.
import { describe, expect, it } from "vitest";
import { type BatchItem, requestBatch } from "../src/shared/batch";
import type { Chain } from "../src/shared/protocol-chain";
import { NOTHING_RECORDED } from "../src/daemon/chain-records";
import { recordSent } from "../src/daemon/records-sent";
import { readDecisionRecord, withAnswer, withBatchQuestion, withQuestion } from "../src/daemon/decision-record-text";
import { batchOwed, heldAgain, heldRecord, holdSays, leavesAtStart, leavesAtStop, needsWord, restingOnHold, startsAtTurn, takesRequest, turnHolds, turnStopped } from "../src/daemon/request-hold";

const NOW = Date.UTC(2026, 11, 9, 12);
const REQUEST = 4;
const STAGE = { kind: "frame", round: 0, state: "finished", failure: null, headlessId: 1, startedAt: 1, endedAt: 2 } as unknown as Chain["stages"][number];
const RESTING: Chain = { state: "rested", says: "The work item waits for its request's other work items to be framed: Second.", stages: [STAGE], since: 1, waits: "request" };
const PARKED: Chain = { state: "parked", says: "The work item waits for the answers of its batch.", stages: [STAGE], since: 1 };
/** A work item of the request as `batch.ts#requestBatch` reads one: framing, holding an open question of its batch, or holding a batch with every question answered. */
const item = (id: number, batch: "framing" | "open" | "answered"): BatchItem => ({
  id,
  archivedAt: null,
  request: REQUEST,
  noBatch: null,
  questions: batch === "framing" ? [] : [{ asked: "batch", answer: batch === "open" ? null : "Whole Owl Chain" }],
});
const others = (...items: BatchItem[]) => requestBatch(items, REQUEST);
const TITLES: Record<number, string> = { 2: "Second", 3: "Third", 5: "Fifth" };
/** The titles a sentence reads, each noted in `read` by its id. */
const titles = (read: number[]) => (id: number): string => (read.push(id), TITLES[id] ?? String(id));
const ROUTE = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }], default: "Whole Owl Chain" };
const PARK = { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "crafter" };

describe("the hold's sentence", () => {
  it("names each other work item that holds an open question of its batch, and reads their titles alone, in the batch's order", () => {
    const read: number[] = [];
    expect(holdSays(others(item(5, "open"), item(2, "open"), item(3, "framing")), titles(read))).toBe("The work item waits for its request's answers: Second and Fifth.");
    expect(read).toEqual([2, 5]);
  });

  it("names each that holds no batch yet where none holds an open question, and gives none where every other holds its batch with no open question", () => {
    const read: number[] = [];
    expect(holdSays(others(item(2, "framing"), item(3, "answered"), item(5, "framing")), titles(read))).toBe("The work item waits for its request's other work items to be framed: Second and Fifth.");
    expect(read).toEqual([2, 5]);
    expect(holdSays(others(item(2, "answered")), titles(read))).toBeNull();
    expect(holdSays(others(), titles(read))).toBeNull();
    expect(read).toEqual([2, 5]);
  });

  it("gives none for a work item handed over in no request, and reads no title", () => {
    const read: number[] = [];
    expect(holdSays(null, titles(read))).toBeNull();
    expect(read).toEqual([]);
  });
});

describe("a request's turn", () => {
  it("holds its work items while one of them holds no batch yet or a question of the batch stands open, and no longer once neither holds", () => {
    expect(turnHolds(others(item(2, "framing"), item(3, "answered")))).toBe(true);
    expect(turnHolds(others(item(2, "open"), item(3, "answered")))).toBe(true);
    expect(turnHolds(others(item(2, "answered"), item(3, "answered")))).toBe(false);
  });

  it("reads a chain as resting on the hold only where it rests and waits for its request", () => {
    expect(restingOnHold(RESTING)).toBe(RESTING);
    const { waits: _waits, ...rested } = RESTING;
    expect([restingOnHold(rested), restingOnHold({ ...PARKED, waits: "request" }), restingOnHold(null), restingOnHold(undefined)]).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("writes again, while the batch holds, a chain that rests on the hold whose sentence changed, and reads the sentence only for such a chain", () => {
    let asked = 0;
    const says = (now: string | null) => () => (asked++, now);
    expect(heldAgain(RESTING, says("The work item waits for its request's answers: Second."))).toEqual({ ...RESTING, says: "The work item waits for its request's answers: Second." });
    expect(heldAgain(RESTING, says(RESTING.says))).toBeNull();
    expect(heldAgain(RESTING, says(null))).toBeNull();
    expect(asked).toBe(3);
    expect(heldAgain(undefined, says("The work item waits for its request's answers: Second."))).toBeNull();
    expect(asked).toBe(3);
  });

  it("starts a parked chain whose record holds no open question without asking whether it rests, and otherwise one that rests on the hold", () => {
    const answered = readDecisionRecord(withAnswer(withBatchQuestion("", ROUTE), 1, "Whole Owl Chain"));
    const open = readDecisionRecord(withQuestion("", PARK));
    let asked = 0;
    const resting = (chain: Chain | undefined) => () => (asked++, chain);
    expect(startsAtTurn(PARKED, answered, resting(undefined))).toBe(true);
    expect(startsAtTurn(PARKED, null, resting(undefined))).toBe(true);
    expect(asked).toBe(0);
    // A parked chain whose record holds an open question starts only where it also rests on the hold, which it cannot.
    expect(startsAtTurn(PARKED, open, resting(undefined))).toBe(false);
    expect(startsAtTurn(RESTING, open, resting(RESTING))).toBe(true);
    expect(startsAtTurn({ ...PARKED, state: "stopped" }, answered, resting(undefined))).toBe(false);
    expect(startsAtTurn(undefined, undefined, resting(undefined))).toBe(false);
    expect(asked).toBe(4);
  });

  it("stores a chain whose start the turn made is refused as stopped with the sentence after the answers, its stages and the daemon's time, and stores none where the work item holds no chain", () => {
    let clock = 0;
    const now = () => (clock++, NOW);
    expect(turnStopped(PARKED, "the folder of work item 3 is gone: /worktrees/third", now)).toEqual({ state: "stopped", says: "The chain did not go on after the answers. The folder of work item 3 is gone: /worktrees/third.", stages: [STAGE], since: NOW });
    expect(clock).toBe(1);
    expect(turnStopped(null, "no work item 3", now)).toBeNull();
    expect(turnStopped(undefined, "no work item 3", now)).toBeNull();
    expect(clock).toBe(1);
  });
});

describe("who leaves a request", () => {
  type Held = { item: { id: number; archivedAt: number | null; chain: Pick<Chain, "state"> | null; request: number | null } };
  const held = (item: Partial<Held["item"]> = {}): Held => ({ item: { id: 7, archivedAt: null, chain: { state: "stopped" }, request: REQUEST, ...item } });

  it("leaves at a stop where the work item names a request and holds no batch; reads the work item only for a chain that stops, and its batch only where it names a request", () => {
    const read: string[] = [];
    const reads = (found: Held | undefined, holds: boolean) => ({ held: () => (read.push("held"), found), holds: () => (read.push("holds"), holds) });
    expect(leavesAtStop({ state: "stopped" }, reads(held(), false))).toBe(true);
    expect(leavesAtStop({ state: "stopped" }, reads(held(), true))).toBe(false);
    expect(read).toEqual(["held", "holds", "held", "holds"]);
    expect(leavesAtStop({ state: "stopped" }, reads(held({ request: null }), false))).toBe(false);
    expect(leavesAtStop({ state: "stopped" }, reads(undefined, false))).toBe(false);
    expect(read).toEqual(["held", "holds", "held", "holds", "held", "held"]);
    for (const state of ["running", "parked", "rested"] as const) expect(leavesAtStop({ state }, reads(held(), false))).toBe(false);
    expect(read).toHaveLength(6);
  });

  it("leaves at the daemon's start a stopped work item another of the store names the request of, that holds no batch; keeps it where it is archived, not stopped, in no request, cut by the daemon's end or alone, reading no further", () => {
    const read: string[] = [];
    const reads = (cut: boolean, shared: boolean, holds: boolean) => ({ cut: () => (read.push("cut"), cut), shared: () => (read.push("shared"), shared), holds: () => (read.push("holds"), holds) });
    expect(leavesAtStart(held(), reads(false, true, false))).toBe(true);
    expect(read).toEqual(["cut", "shared", "holds"]);
    read.length = 0;
    expect(leavesAtStart(held(), reads(false, true, true))).toBe(false);
    expect(leavesAtStart(held(), reads(false, false, false))).toBe(false);
    expect(leavesAtStart(held(), reads(true, true, false))).toBe(false);
    expect(read).toEqual(["cut", "shared", "holds", "cut", "shared", "cut"]);
    read.length = 0;
    expect(leavesAtStart(held({ archivedAt: 1 }), reads(false, true, false))).toBe(false);
    expect(leavesAtStart(held({ chain: { state: "parked" } }), reads(false, true, false))).toBe(false);
    expect(leavesAtStart(held({ chain: null }), reads(false, true, false))).toBe(false);
    expect(leavesAtStart(held({ request: null }), reads(false, true, false))).toBe(false);
    expect(read).toEqual([]);
  });

  it("reads from what the lists carry of a record the questions the reader gives of its text, each but its line, so an open one of the batch and an open one that parks stay apart (#1922, H2)", () => {
    const record = readDecisionRecord(withAnswer(withQuestion(withBatchQuestion(withBatchQuestion("", ROUTE), { ...PARK, by: undefined }), PARK), 1, "Whole Owl Chain"));
    const listed = recordSent({ record, issue: null, routeUnread: [], recorded: NOTHING_RECORDED, since: new Map() }).questions;
    expect(record.questions.map(({ asked, state }) => [asked, state.is])).toEqual([["batch", "answered"], ["batch", "open"], ["park", "open"]]);
    expect(heldRecord(listed)).toEqual({ questions: record.questions.map(({ line: _line, ...question }) => question) });
  });

  it("needs a word of the person's in a work item that holds no batch or an open question of it, and none in one whose batch is answered or asked nothing (#1922, Q3 and Q4)", () => {
    expect([item(2, "framing"), item(2, "open"), item(2, "answered"), { ...item(2, "framing"), noBatch: "The framer left no question." }].map(needsWord)).toEqual([true, true, false, false]);
  });

  it("gives a request of its own at the read of a record to a work item in none whose record holds an open question of the batch, and none to one that is archived or stands in a request, nor for a question that parks or an answered one (#1978, N5 and N6)", () => {
    const open = [{ asked: "batch" as const, answer: null }];
    expect(takesRequest({ archivedAt: null, request: null }, open)).toBe(true);
    expect(takesRequest({ archivedAt: null, request: REQUEST }, open)).toBe(false);
    expect(takesRequest({ archivedAt: 1, request: null }, open)).toBe(false);
    for (const questions of [[], [{ asked: "park" as const, answer: null }], [{ asked: "batch" as const, answer: "Whole Owl Chain" }]]) expect(takesRequest({ archivedAt: null, request: null }, questions)).toBe(false);
  });

  it("owes a work item its batch before a stage that builds where it names a request and holds no batch, and reads its batch only where it names one", () => {
    let asked = 0;
    const holds = (value: boolean) => () => (asked++, value);
    expect(batchOwed({ request: REQUEST }, holds(false))).toBe(true);
    expect(batchOwed({ request: REQUEST }, holds(true))).toBe(false);
    expect(batchOwed({ request: null }, holds(false))).toBe(false);
    expect(asked).toBe(2);
  });
});
