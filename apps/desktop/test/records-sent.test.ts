// layer: logic
// What a client is sent of a work item's records, decided from what the
// daemon read of them (`src/daemon/records-sent.ts`): each decision's state
// with its reversal and where it landed, each question and step, the lines
// the reader did not read in the order of their line with the routing's
// after them, a record that cannot be read, the issue and a verdict's reason
// cut; and the records of a work item's inspection sheet, each text cut. Each
// case hands a function what the daemon read, a record as the reader gives
// it from a text built with the record's writers among it; none starts a
// command or reads a file. The daemon's reads of the files, the times store
// and the lists sent stand in `daemon-record-reads.test.ts` and
// `daemon-record-reads-pane.test.ts`, and its reads of the sheet's records at
// the head in `daemon-reads-records.test.ts`.
import { describe, expect, it } from "vitest";
import { refusedLines } from "../src/shared/heavy-decision";
import type { BackRecords } from "../src/shared/protocol-back-records";
import type { Recorded } from "../src/shared/protocol-chain";
import { NOTHING_RECORDED } from "../src/daemon/chain-records";
import { readDecisionRecord, withAnswer, withApplied, withBatchQuestion, withCarried, withDecision, withNoBatch, withQuestion, withReturned, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { NO_BLOCKS, type RecordsRead, backRecordsSent, recordSent, timedBlocks } from "../src/daemon/records-sent";

const FENCE = "```";
/** What a work item with no record, no issue and no records of its chain read as, with no time. */
const NOTHING: RecordsRead = { record: NO_BLOCKS, issue: null, routeUnread: [], recorded: NOTHING_RECORDED, since: new Map() };
/** Each time given to the ids up to ten. */
const AT = (since: number): Map<number, number> => new Map(Array.from({ length: 10 }, (_, index) => [index + 1, since]));

describe("recordSent", () => {
  it("sends a work item with no record, no issue and no records of its chain as nothing", () => {
    expect(recordSent(NOTHING)).toEqual({ decisions: [], questions: [], steps: [], unread: [], issue: null, recorded: NOTHING_RECORDED });
  });

  it("sends each decision as its block stands: an applied one with its commit and a carried one with its home, each with the person's message", () => {
    let text = withDecision(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." });
    text = withCarried(withReversal(withApplied(withReversal(text, 1, "Start from the release branch."), 1, "abc1234"), 2, "Take the phone in."), 2, "#53");
    expect(recordSent({ ...NOTHING, record: readDecisionRecord(text), since: AT(1) }).decisions).toEqual([
      { id: 1, kind: "default", says: "Start from main.", grounds: "The default base.", by: "orchestrator", state: "applied", reversal: "Start from the release branch.", landed: "abc1234", since: 1 },
      { id: 2, kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md.", by: null, state: "carried", reversal: "Take the phone in.", landed: "#53", since: 1 },
    ]);
  });

  it("sends a decision that stands decided with no message and no landing, a reversed one with the person's message and no landing, and a weight only where its block holds one", () => {
    const text = withReversal(withDecision(withDecision("", { kind: "route", decided: "Build it with no framer.", grounds: "One file.", heavy: "A frame later redoes the build." }), { kind: "default", decided: "Start from main.", grounds: "The default base." }), 2, "Frame it first.");
    expect(recordSent({ ...NOTHING, record: readDecisionRecord(text), since: AT(5) }).decisions).toEqual([
      { id: 1, kind: "route", says: "Build it with no framer.", grounds: "One file.", heavy: "A frame later redoes the build.", by: null, state: "decided", reversal: null, landed: null, since: 5 },
      { id: 2, kind: "default", says: "Start from main.", grounds: "The default base.", by: null, state: "reversed", reversal: "Frame it first.", landed: null, since: 5 },
    ]);
  });

  it("sends a reversal a fix pass did not carry out as returned, with the person's message, no landing and why, a field no other state holds (#2048 H6)", () => {
    const reversed = withReversal(withDecision("", { kind: "default", decided: "Leave them unsigned.", grounds: "None asks." }), 1, "Sign them with my key.");
    const sent = (text: string) => recordSent({ ...NOTHING, record: readDecisionRecord(text), since: AT(5) }).decisions.map(({ state, reversal, landed, why }) => ({ state, reversal, landed, why }));
    expect([sent(withReturned(reversed, 1, "No key.")), sent(reversed), sent(withApplied(reversed, 1, "abc1234"))]).toEqual([
      [{ state: "returned", reversal: "Sign them with my key.", landed: null, why: "No key." }],
      [{ state: "reversed", reversal: "Sign them with my key.", landed: null, why: undefined }],
      [{ state: "applied", reversal: "Sign them with my key.", landed: "abc1234", why: undefined }],
    ]);
  });

  it("gives each decision and question the time the times store gave its block, and none where it gave none", () => {
    const text = withQuestion(withDecision(withDecision("", { kind: "route", decided: "R.", grounds: "G." }), { kind: "scope", decided: "S.", grounds: "G." }), { asks: "May it push?", grounds: "A push needs the person." });
    const sent = recordSent({ ...NOTHING, record: readDecisionRecord(text), since: new Map([[1, 100], [3, 300]]) });
    expect([sent.decisions.map(({ id, since }) => [id, since]), sent.questions.map(({ id, since }) => [id, since])]).toEqual([[[1, 100], [2, null]], [[3, 300]]]);
  });

  it("sends a question of the batch with what its answer sets, and a question it was parked with with neither, each with its options as their labels and what they imply, its default and its answer, or none while it is open", () => {
    let text = withBatchQuestion("", { asks: "Which route?", grounds: "The issue names none.", by: "orchestrator", options: [{ label: "whole", implies: "The Owl Chain." }, { label: "direct", implies: "" }], default: "whole", sets: "route" });
    text = withBatchQuestion(text, { asks: "Which base?", grounds: "Two stand." });
    text = withAnswer(withQuestion(text, { asks: "May it push?", grounds: "A push needs the person." }), 3, "yes");
    expect(recordSent({ ...NOTHING, record: readDecisionRecord(text), since: AT(7) }).questions).toEqual([
      { id: 1, asks: "Which route?", grounds: "The issue names none.", by: "orchestrator", asked: "batch", sets: "route", options: [{ label: "whole", implies: "The Owl Chain." }, { label: "direct", implies: "" }], default: "whole", answer: null, since: 7 },
      { id: 2, asks: "Which base?", grounds: "Two stand.", by: null, asked: "batch", sets: null, options: [], default: null, answer: null, since: 7 },
      { id: 3, asks: "May it push?", grounds: "A push needs the person.", by: null, options: [], default: null, answer: "yes", since: 7 },
    ]);
  });

  it("carries the grounds of a `batch: none` block where the record holds one, and no such field where it holds none", () => {
    const none = recordSent({ ...NOTHING, record: readDecisionRecord(withNoBatch("", "The route runs no design stage.")) });
    expect(none.noBatch).toBe("The route runs no design stage.");
    expect("noBatch" in recordSent({ ...NOTHING, record: readDecisionRecord(withDecision("", { kind: "route", decided: "R.", grounds: "G." })) })).toBe(false);
  });

  it("sends each step left for the person with what it does, how, why, who left it and whether it was taken", () => {
    const text = withStepTaken(withStep(withStep("", { does: "Push the tag.", how: "git push origin v1", grounds: "A push leaves the machine.", by: "orchestrator" }), { does: "Read the notes.", how: "Open them.", grounds: "Theirs to read.", by: null }), 1);
    expect(recordSent({ ...NOTHING, record: readDecisionRecord(text) }).steps).toEqual([
      { id: 1, does: "Push the tag.", how: "git push origin v1", grounds: "A push leaves the machine.", by: "orchestrator", state: "taken" },
      { id: 2, does: "Read the notes.", how: "Open them.", grounds: "Theirs to read.", by: null, state: "left" },
    ]);
  });

  it("sends the blocks the reader refuses and the fences it names as not read as unread, in the order of their line, and each `route` block of the routing the reader does not read after them, with `file` naming `routing.md`", () => {
    const record = readDecisionRecord(`${FENCE}iadd x\ndecision: 1 default\n${FENCE}\n\n${FENCE}iadd\n${FENCE}\n`);
    // The reader gives its refusals and its notices apart: the notice stands at the first line, the refusal at the fifth.
    expect([record.refusals.map(({ line }) => line), record.notices.map(({ line }) => line)]).toEqual([[5], [1]]);
    const sent = recordSent({ ...NOTHING, record, routeUnread: [{ line: 2, why: "the route block holds `judged:` alone" }] });
    expect(sent.unread.map(({ line, why, file }) => [line, why.slice(0, 22), file])).toEqual([[1, "not read: ````iadd x` ", undefined], [5, "an empty `aicd` block:", undefined], [2, "the route block holds ", "routing.md"]]);
    expect(sent.unread.slice(0, 2).map((line) => Object.keys(line))).toEqual([["line", "why"], ["line", "why"]]);
    // Each line of decisions.md that was not read holds a merge, and none of the routing (#548, S25).
    expect(refusedLines(sent.unread).map(({ line }) => line)).toEqual([1, 5]);
    expect(sent.decisions).toEqual([]);
  });

  it("sends a record that cannot be read as one unread line that says why, with no decision, no question and no step, the routing's unread lines after it", () => {
    const sent = recordSent({ ...NOTHING, record: { cannotRead: "decisions.md is not a plain file" }, routeUnread: [{ line: 7, why: "two route blocks" }] });
    expect(sent).toEqual({ decisions: [], questions: [], steps: [], unread: [{ line: 1, why: "the record cannot be read: decisions.md is not a plain file" }, { line: 7, why: "two route blocks", file: "routing.md" }], issue: null, recorded: NOTHING_RECORDED });
  });

  it("sends the issue as read", () => {
    const issue = { number: 7, title: "Start from an issue", url: "https://github.com/owner/project/issues/7" };
    expect(recordSent({ ...NOTHING, issue }).issue).toEqual(issue);
  });

  it("cuts a verdict's reason at 2000 characters, and sends the chain's records with no verdict, or with a verdict that says nothing, as they read", () => {
    const A = "a".repeat(40);
    const withheld: Recorded = { framed: true, rounds: 3, gate: A, verdict: { is: "withheld", commit: A, says: "가".repeat(2001) } };
    expect(recordSent({ ...NOTHING, recorded: withheld }).recorded).toEqual({ ...withheld, verdict: { is: "withheld", commit: A, says: "가".repeat(2000) } });
    const cleared: Recorded = { framed: true, rounds: 1, gate: A, verdict: { is: "cleared", commit: A, says: null } };
    expect(recordSent({ ...NOTHING, recorded: cleared }).recorded).toEqual(cleared);
    expect(recordSent({ ...NOTHING, recorded: { ...cleared, verdict: null } }).recorded).toEqual({ ...cleared, verdict: null });
  });
});

describe("timedBlocks", () => {
  it("gives the times store each decision and question of a record with its state, and no step, and nothing of a record that cannot be read", () => {
    const text = withStep(withAnswer(withQuestion(withReversal(withDecision("", { kind: "route", decided: "R.", grounds: "G." }), 1, "No."), { asks: "Q?", grounds: "G." }), 2, "yes"), { does: "D.", how: "H.", grounds: "G.", by: null });
    expect(timedBlocks(readDecisionRecord(text))).toEqual([{ id: 1, state: "reversed" }, { id: 2, state: "answered" }]);
    expect(timedBlocks({ cannotRead: "decisions.md is a link" })).toEqual([]);
  });
});

describe("backRecordsSent", () => {
  const LONG = "x".repeat(2001);
  const CUT = "x".repeat(2000);
  const A = "a".repeat(40);
  /** The records of a sheet with nothing in them, at the head `A`. */
  const EMPTY: BackRecords = { head: A, record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] };

  it("cuts each text of the inspection's record, of the check the base names, of the commit that lapsed it, of each finding and of each stage left at 2000 characters, and sends every other field as read", () => {
    const records: BackRecords = {
      head: A,
      record: { commit: LONG, branch: LONG, base: LONG, item: LONG, gate: LONG, rounds: 3, builtBy: [LONG, "crafter"], inspectedBy: LONG, model: LONG, rules: LONG },
      testRunner: LONG,
      lapsedBy: { commit: A, subject: LONG },
      rounds: [{ round: 1, target: A, findings: [{ number: 1, says: LONG, severity: LONG, places: [{ path: LONG, lines: LONG }], close: { verdict: "fixed", commit: A, home: LONG, answer: LONG }, reopens: { round: 1, finding: 2 }, regression: null }], confirms: [{ round: 1, finding: 3 }], unread: 2 }],
      refusals: [{ kind: "round", round: 1, rule: "ruling 2" }],
      unreadRefusals: 4,
      left: [{ kind: "round", round: 1, paths: [LONG], read: LONG }],
    };
    expect(backRecordsSent(records)).toEqual({
      head: A,
      record: { commit: CUT, branch: CUT, base: CUT, item: CUT, gate: CUT, rounds: 3, builtBy: [CUT, "crafter"], inspectedBy: CUT, model: CUT, rules: CUT },
      testRunner: CUT,
      lapsedBy: { commit: A, subject: CUT },
      rounds: [{ round: 1, target: A, findings: [{ number: 1, says: CUT, severity: CUT, places: [{ path: CUT, lines: CUT }], close: { verdict: "fixed", commit: A, home: CUT, answer: CUT }, reopens: { round: 1, finding: 2 }, regression: null }], confirms: [{ round: 1, finding: 3 }], unread: 2 }],
      refusals: [{ kind: "round", round: 1, rule: "ruling 2" }],
      unreadRefusals: 4,
      left: [{ kind: "round", round: 1, paths: [CUT], read: CUT }],
    });
  });

  it("sends each earlier inspection the head's records hold, with the subject of the commit that lapsed it cut at 2000 characters and that commit made outside the chain, and each name and answer of what came back on its way back cut the same (#72, H5)", () => {
    const subject = `fix: ${"가".repeat(3000)}`;
    const earlier: NonNullable<BackRecords["earlier"]> = [
      {
        run: 1,
        commit: A,
        lapsedBy: { commit: "b".repeat(40), subject, outsideChain: true },
        wayBack: ["b".repeat(40), "c".repeat(40)],
        cameBack: [
          { kind: "check", name: LONG, batch: 1, close: "fixed", commit: "c".repeat(40), answer: null },
          { kind: "comment", name: null, batch: 1, close: "rejected", commit: null, answer: LONG },
        ],
      },
      { run: 2, commit: "b".repeat(40), lapsedBy: null, wayBack: [], cameBack: [] },
    ];
    expect(backRecordsSent({ ...EMPTY, earlier }).earlier).toEqual([
      {
        run: 1,
        commit: A,
        lapsedBy: { commit: "b".repeat(40), subject: `fix: ${"가".repeat(1995)}`, outsideChain: true },
        wayBack: ["b".repeat(40), "c".repeat(40)],
        cameBack: [
          { kind: "check", name: CUT, batch: 1, close: "fixed", commit: "c".repeat(40), answer: null },
          { kind: "comment", name: null, batch: 1, close: "rejected", commit: null, answer: CUT },
        ],
      },
      { run: 2, commit: "b".repeat(40), lapsedBy: null, wayBack: [], cameBack: [] },
    ]);
  });

  it("sends a record that clears nothing, no lapse, no earlier inspection where the records name none, an open finding and a record's empty texts as read", () => {
    expect(backRecordsSent(EMPTY)).toEqual(EMPTY);
    expect("earlier" in backRecordsSent(EMPTY)).toBe(false);
    const open: BackRecords = {
      ...EMPTY,
      record: { commit: A, branch: null, base: A, item: "1-x", gate: null, rounds: 1, builtBy: [], inspectedBy: null, model: null, rules: null },
      rounds: [{ round: 1, target: null, findings: [{ number: 1, says: "S.", severity: "must", places: [{ path: "a.ts", lines: null }], close: null, reopens: null, regression: { round: 1, finding: null } }], confirms: [], unread: 0 }],
      left: [{ kind: "gate", round: null, paths: [], read: null }],
    };
    expect(backRecordsSent(open)).toEqual(open);
  });
});
