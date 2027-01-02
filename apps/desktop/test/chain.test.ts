// layer: logic
// The order of a work item's chain: the step it owes, what it does before a
// fix pass, and the order after the person's change of the route in the work
// item's view. Each case calls the order's functions with the values it is
// given, and starts no process. The chain the daemon runs from
// `Daemon#startChain` stands in
// `chain-start.test.ts`, `chain-start-stopped.test.ts`, `chain-build.test.ts`,
// `chain-frame.test.ts` and `chain-route-change.test.ts`. The prompts the
// chain writes stand in `chain-prompts.test.ts`, the orchestrator's answers
// and prompts in `chain-orchestrator.test.ts`, the reading of a stage's answer
// in `chain-answers.test.ts`, the routing a first start writes in
// `chain-routing.test.ts` and the chain as the store keeps it in
// `chain-store.test.ts`. The judgments, the broad gate, the inspection and the
// pull request stage stand in `chain-judgments.test.ts`,
// `chain-judgments-route.test.ts`, `chain-gate.test.ts`,
// `chain-inspection.test.ts` and `chain-pull-request.test.ts`.
import { describe, expect, it } from "vitest";
import { roundBase } from "../src/daemon/chain/standing";
import { clearedSays, passOverSays, reviewedSays } from "../src/daemon/chain/says";
import { ROUNDS_CEILING, UNDECIDED_CEILING, type Standing, type Fold, type Settlement, gateBefore, inspectionBefore, failedPass, passedBefore, stepOwed } from "../src/daemon/chain/step";
import { carriedDecided, carriedHeavy, carriedOf } from "../src/daemon/chain/carried";
import { settlementDecided } from "../src/daemon/chain/own-lines";
import { settlementStands, settlementsOf } from "../src/daemon/chain/settlement";
import { changedInView, routingText, judgedRoutingText, JUDGED_ROWS } from "../src/daemon/chain/routing";
import { routeRows } from "../src/daemon/routing-declaration";
import type { StageQuestion } from "../src/daemon/decision-record-text";
import { readRoundRecord } from "../src/daemon/round-record";
import type { Verdict } from "../src/daemon/inspection-records";
import type { LapsedPath } from "../src/daemon/commit-reads";
import type { SmallChange } from "../src/daemon/small-change";
import type { ChainStage } from "../src/shared/protocol-chain";
import { closeBlock, closedRecord, round, roundRecord } from "./chain-roles";
import { recurrencesOf } from "../src/daemon/chain/recurrences";
import { FIX_CLASS_SECTION, fixPassPrompt, RECURRING_UNIT_SECTION } from "../src/daemon/chain/prompts";
import { A, B, DIRECTORY, HEADING, NAME, TODAY } from "./chain-work-item";

const HEAD = "c".repeat(40);

const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };
/** A count of the commits after the last record's target that is small, and one over the bound by its paths. */
const SMALL: SmallChange = { paths: ["feature.txt"], lines: 2, small: true, notices: [], why: null, bound: 50 };
const OVER: SmallChange = { ...SMALL, paths: ["feature.txt", "src/a.ts"], lines: 4, small: false };
/** A verdict block as the order reads one. */
function verdict(is: Verdict["is"], commit = A, confirms: string[] = []): Verdict {
  return { target: `${commit} against main`, commit, base: "main", confirms, is, says: is === "cleared" ? null : "The changelog names a file the tree does not hold.", builtBy: ["the session"], inspectedBy: "s-2", model: "fake", rules: "owlery 0.0.2", workflow: "owl-chain", inspector: "owl-chain", line: 12, end: 19 };
}

const REVERSAL = { id: 3, decided: "Start from main.", message: "Start from the release branch." };

describe("the step a chain owes", () => {
  it("is round 1, on the branch against its base, where no round record stands", () => {
    expect(stepOwed(NOTHING)).toEqual({ is: "round", round: 1, target: `${HEAD} against main`, from: null });
    expect(stepOwed({ ...NOTHING, base: A })).toEqual({ is: "round", round: 1, target: `${HEAD} against ${A}`, from: null });
    // A base whose name the line does not take is named by the commit the standing holds in its place.
    expect(stepOwed({ ...NOTHING, base: "release/1.0+rc", named: A })).toEqual({ is: "round", round: 1, target: `${HEAD} against ${A}`, from: null });
    // A reversal is taken in by a fix pass, which answers a record, so it waits for round 1.
    expect(stepOwed({ ...NOTHING, reversals: [REVERSAL] })).toMatchObject({ is: "round", round: 1 });
  });

  it("names round 1's base as the work item's base branch where the round block's target line takes the name, and otherwise as the commit the branch was cut at, or the head where the work item records none", () => {
    for (const taken of ["main", "release/v0.0.2", "feat/41-review_rounds", "기준"]) expect(roundBase(taken, A, HEAD), taken).toBe(taken);
    // Git allows each of these names, and the target line's shape takes none of them.
    for (const refused of ["feat/a+b", "user@fix", "fix#41", "a,b", "wip!", "ends-"]) {
      expect(roundBase(refused, A, HEAD), refused).toBe(A);
      expect(readRoundRecord(roundRecord(HEADING(1), `${HEAD} against ${refused}`)).refusals, refused).not.toEqual([]);
      expect(readRoundRecord(roundRecord(HEADING(1), `${HEAD} against ${roundBase(refused, A, HEAD)}`)).refusals, refused).toEqual([]);
    }
    expect(roundBase(null, A, HEAD)).toBe(A);
    expect(roundBase("feat/a+b", null, HEAD)).toBe(HEAD);
    expect(roundBase(null, null, HEAD)).toBe(HEAD);
  });

  it("is parked where the record holds an open question, whatever else the records say", () => {
    for (const rounds of [[], [round(1, closedRecord(1, `${A} against main`, { 1: null }))], [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))]]) {
      expect(stepOwed({ ...NOTHING, rounds, openQuestion: true, reversals: [REVERSAL] })).toEqual({ is: "parked" });
    }
  });

  it("is the ruling where the head's record holds a stage's question with no ruling, before the park and every other step, on the questions of the stage that asked the first of them alone (#1969, Q3)", () => {
    const asked = (id: number, stage: StageQuestion["at"]["stage"], number: number): StageQuestion => ({ id, asks: `Question ${String(id)}?`, grounds: "The frame names none.", by: stage === "round" ? "proofer" : "crafter", at: { stage, number }, options: [], default: null, line: 5 });
    const unruledQuestions = [asked(2, "round", 1), asked(3, "fix-pass", 1), asked(5, "round", 2), asked(6, "round", 1)];
    const step = { is: "ruling", at: { stage: "round", number: 1 }, asks: [unruledQuestions[0], unruledQuestions[3]] };
    for (const more of [{}, { openQuestion: true }, { left: { judged: null } }, { planning: "framer" as const }, { rounds: [round(1, closedRecord(1, `${A} against main`, { 1: null }))], reversals: [REVERSAL] }]) {
      expect(stepOwed({ ...NOTHING, ...more, unruledQuestions }), JSON.stringify(more)).toEqual(step);
    }
    expect(stepOwed({ ...NOTHING, unruledQuestions: unruledQuestions.slice(1) })).toMatchObject({ at: { stage: "fix-pass", number: 1 }, asks: [{ id: 3 }] });
  });

  it("is a fix pass on the last record where it holds a finding with no close block, with the numbers of the open ones and the reversals that stand", () => {
    const rounds = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}`, 2: null, 3: null }))];
    expect(stepOwed({ ...NOTHING, rounds })).toEqual({ is: "fix-pass", round: 1, open: [2, 3], reversals: [] });
    expect(stepOwed({ ...NOTHING, rounds, reversals: [REVERSAL] })).toEqual({ is: "fix-pass", round: 1, open: [2, 3], reversals: [REVERSAL] });
    // Only the last record's findings are read: round 1's open finding owes nothing once round 2 stands.
    const later = [round(1, closedRecord(1, `${A} against main`, { 1: null })), round(2, closedRecord(2, `${B}, fixes ${A}..${B}`, { 1: null }))];
    expect(stepOwed({ ...NOTHING, rounds: later })).toEqual({ is: "fix-pass", round: 2, open: [1], reversals: [] });
  });

  it("is a fix pass for the reversals alone where a decision stands reversed and no finding is open", () => {
    const rounds = [round(1, closedRecord(1, `${A} against main`, {}))];
    expect(stepOwed({ ...NOTHING, rounds, reversals: [REVERSAL] })).toEqual({ is: "fix-pass", round: 1, open: [], reversals: [REVERSAL] });
    // A reversal is read before the closed findings: the verifying round then reads the commits of both passes.
    const closed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))];
    expect(stepOwed({ ...NOTHING, rounds: closed, reversals: [REVERSAL] })).toMatchObject({ is: "fix-pass", round: 1, open: [] });
  });

  it("is a verifying round on the commits after the last target where the last record holds a rejected finding or a merge after its target has a resolution that changed a path outside the work item's directory or cannot be read, whatever the count, or the record holds a fixed finding or a commit after its target changed such a path, and those commits are not small by the count of `Small change` (S2, S3)", () => {
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))];
    // No count read, and each count that is not small: two files, the bound reached, a binary file, a key that will not read.
    for (const count of [null, OVER, { ...SMALL, lines: 50, small: false }, { ...SMALL, why: "`logo.png` holds a change whose lines git does not count", small: false }, { ...OVER, paths: [], lines: 0, why: "`Small change` will not read", bound: null }]) {
      expect(stepOwed({ ...NOTHING, rounds: fixed, count }), JSON.stringify(count)).toEqual(verifying);
    }
    const rejected = [round(1, closedRecord(1, `${A} against main`, { 1: "rejected", 2: `fixed ${B}` }))];
    expect(stepOwed({ ...NOTHING, rounds: rejected })).toEqual(verifying);
    expect(stepOwed({ ...NOTHING, rounds: rejected, count: SMALL })).toEqual(verifying);
    const none = [round(1, closedRecord(1, `${A} against main`, {}))];
    expect(stepOwed({ ...NOTHING, rounds: none, changed: [`${DIRECTORY}/trail/rounds/round-1.md`, "src/a.ts"] })).toEqual(verifying);
    // A merge after the target whose resolution changed a path outside the directory, or cannot be read, owes the round as a commit of the branch's own does (H3); a path inside the directory does not.
    expect(stepOwed({ ...NOTHING, rounds: none, resolved: [{ merge: B, paths: ["src/a.ts"], why: null }] })).toEqual(verifying);
    expect(stepOwed({ ...NOTHING, rounds: none, resolved: [{ merge: B, paths: [], why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" }] })).toEqual(verifying);
    // A folder whose name opens with the directory's is outside it.
    expect(stepOwed({ ...NOTHING, rounds: none, changed: [`${DIRECTORY}-other/routing.md`] })).toEqual(verifying);
    // The round's number follows the last record's, and its range opens at that record's target as written.
    const second = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` })), round(4, closedRecord(4, `${B.slice(0, 7)}, fixes ${A}..${B}`, { 2: "rejected" }))];
    expect(stepOwed({ ...NOTHING, rounds: second })).toEqual({ is: "round", round: 5, target: `${HEAD}, fixes ${B.slice(0, 7)}..${HEAD}`, from: B.slice(0, 7) });
  });

  it("is a verifying round where a merge after the last target has a resolution a party wrote, outside the work item's directory or unread, though the commits after that target are small by count: the count leaves merges out, and the inspection confirms no close for a resolution (S8)", () => {
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    const wrote = { merge: B, paths: ["src/a.ts"], why: null };
    const unread = { merge: B, paths: [], why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" };
    // A small fix pass on a fixed finding, then the merge, as #536's S12 history: the inspection would otherwise confirm the fix alone.
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))];
    const small = { ...NOTHING, rounds: fixed, count: SMALL, changed: ["feature.txt"], gateCommit: HEAD, inspected: HEAD };
    expect(stepOwed(small)).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: ["round-1#1"] });
    for (const resolution of [wrote, unread]) expect(stepOwed({ ...small, resolved: [resolution] }), JSON.stringify(resolution)).toEqual(verifying);
    // A small commit no finding names, and a records-only fix, owe no round alone and owe it beside such a merge.
    const none = [round(1, closedRecord(1, `${A} against main`, {}))];
    expect(stepOwed({ ...NOTHING, rounds: none, changed: ["src/a.ts"], count: SMALL, resolved: [wrote] })).toEqual(verifying);
    expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1], count: SMALL, resolved: [unread] })).toEqual(verifying);
    // A confirmation that stands does not take the merge's place: the cleared verdict confirmed the fix, and the resolution came after it.
    expect(stepOwed({ ...small, resolved: [wrote], verdicts: [verdict("cleared", HEAD, ["round-1#1"])], clearedCommit: HEAD, verdictCommit: HEAD, sinceCleared: [] })).toEqual(verifying);
  });

  it("is a verifying round under `Inspection` `none` where the last record holds a fixed finding, a records-only fix among them, or a commit after its target changed a path outside the work item's directory, whatever the count, since no inspection confirms a close in that round's place", () => {
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    const reviewed = { ...NOTHING, inspection: "none" as const };
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))];
    expect(stepOwed({ ...reviewed, rounds: fixed, count: SMALL })).toEqual(verifying);
    expect(stepOwed({ ...reviewed, rounds: fixed, recordsOnly: [1] })).toEqual(verifying);
    expect(stepOwed({ ...reviewed, rounds: fixed, recordsOnly: [1], count: SMALL })).toEqual(verifying);
    const none = [round(1, closedRecord(1, `${A} against main`, { 2: "deferred #9" }))];
    expect(stepOwed({ ...reviewed, rounds: none, changed: ["src/a.ts"], count: SMALL })).toEqual(verifying);
    // A record with no fixed finding whose commits stayed in the directory owes no round, and the review ends.
    expect(stepOwed({ ...reviewed, rounds: none, changed: [`${DIRECTORY}/decisions.md`], count: SMALL })).toEqual({ is: "reviewed", round: 1 });
  });

  it("is a verifying round where the head holds a batch of the person's line comments that the last record's target does not, whatever the count and wherever its closes changed paths, since no inspection confirms a comment's close; the round of the way back then leaves its findings to a fix pass and a later round as every round does (acceptance rows 3 and 4 of #66, Scope item 4)", () => {
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    const batch = `${DIRECTORY}/trail/comments/batch-1.md`;
    const cleared = { verdicts: [verdict("cleared", A)], clearedCommit: A, verdictCommit: A, gateCommit: HEAD, inspected: HEAD };
    const none = [round(1, closedRecord(1, `${A} against main`, {}))];
    // A pass that closed every comment with a small fix, and one that answered each in words and changed only the batch's record.
    const small = { ...NOTHING, ...cleared, rounds: none, changed: ["feature.txt", batch], count: SMALL };
    const words = { ...NOTHING, ...cleared, rounds: none, changed: [batch] };
    expect(stepOwed({ ...small, batchesAfter: [batch] })).toEqual(verifying);
    expect(stepOwed({ ...words, batchesAfter: [batch] })).toEqual(verifying);
    // Under `Inspection` `none` the batch owes the round where its closes changed the records alone, which owe no round otherwise.
    expect(stepOwed({ ...words, batchesAfter: [batch], inspection: "none" })).toEqual(verifying);
    expect(stepOwed({ ...words, inspection: "none" })).toEqual({ is: "reviewed", round: 1 });
    // Without the batch, the small fix is the inspection's, and a change of the records alone owes no round.
    expect(stepOwed(small)).toMatchObject({ is: "inspection", round: 1 });
    expect(stepOwed(words)).toMatchObject({ is: "inspection", round: 1 });
    // A comment with no close owes the batch's pass first.
    expect(stepOwed({ ...small, batchesAfter: [batch], comments: { batch: 1, open: [2] } })).toEqual({ is: "comments", batch: 1, open: [2] });
    // Round 2's target holds the batch, so the batch owes no round after it: a finding round 2 left open owes its fix pass, and its fix owes round 3 where it is not small and the inspection's confirmation where it is.
    const found = [...none, round(2, closedRecord(2, `${HEAD}, fixes ${A}..${HEAD}`, { 1: null }))];
    expect(stepOwed({ ...small, rounds: found })).toEqual({ is: "fix-pass", round: 2, open: [1], reversals: [] });
    const fixedThere = [...none, round(2, closedRecord(2, `${HEAD.slice(0, 7)}, fixes ${A}..${HEAD.slice(0, 7)}`, { 1: `fixed ${B}` }))];
    expect(stepOwed({ ...small, rounds: fixedThere, count: OVER })).toMatchObject({ is: "round", round: 3, from: HEAD.slice(0, 7) });
    expect(stepOwed({ ...small, rounds: fixedThere })).toMatchObject({ is: "inspection", owed: ["round-2#1"] });
  });

  it("owes no verifying round after a last fix pass small by count: the gate, then the inspection naming each finding closed fixed, then cleared where the newest verdict on that commit confirms each (S1, S7)", () => {
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}`, 2: `fixed ${B}`, 3: "deferred #9" }))];
    const small = { ...NOTHING, rounds: fixed, count: SMALL, changed: ["feature.txt", `${DIRECTORY}/trail/rounds/round-1.md`] };
    expect(stepOwed(small)).toEqual({ is: "gate", round: 1, head: HEAD, check: "broad gate" });
    const gated = { ...small, gateCommit: HEAD, inspected: HEAD };
    expect(stepOwed(gated)).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: ["round-1#1", "round-1#2"] });
    expect(stepOwed({ ...gated, verdicts: [verdict("cleared", HEAD, ["round-1#1", "round-1#2"])], clearedCommit: HEAD, verdictCommit: HEAD, sinceCleared: [] })).toEqual({ is: "cleared", round: 1, at: HEAD });
    // S7: a commit no finding names, as a person's fix after a withheld verdict, is the inspection's where it is small, and the round's where it is not.
    const none = [round(1, closedRecord(1, `${A} against main`, {}))];
    expect(stepOwed({ ...NOTHING, rounds: none, changed: ["src/a.ts"], count: SMALL, gateCommit: HEAD, inspected: HEAD })).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: [] });
    expect(stepOwed({ ...NOTHING, rounds: none, changed: ["src/a.ts"], count: OVER })).toMatchObject({ is: "round", round: 2 });
  });

  it("owes the verifying round where the newest verdict on the commit the inspection is owed on, or a cleared one the head keeps, reads cleared or withheld and leaves a finding owed a confirmation unconfirmed, and the inspection again where it confirms each or asks (S4, S9)", () => {
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}`, 2: `fixed ${B}` }))];
    const gated = { ...NOTHING, rounds: fixed, count: SMALL, gateCommit: HEAD, inspected: HEAD, verdictCommit: HEAD };
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    expect(stepOwed({ ...gated, verdicts: [verdict("withheld", HEAD, ["round-1#1"])] })).toEqual(verifying);
    expect(stepOwed({ ...gated, verdicts: [verdict("withheld", HEAD)] })).toEqual(verifying);
    // A cleared verdict that confirms no close, as a pane's session may write one, owes the round too, on its commit and on one the head keeps.
    expect(stepOwed({ ...gated, verdicts: [verdict("cleared", HEAD, ["round-1#2"])], clearedCommit: HEAD })).toEqual(verifying);
    expect(stepOwed({ ...gated, verdictCommit: A, verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: lapsedAt(`${DIRECTORY}/inspection.md`) })).toEqual(verifying);
    // A withheld verdict that confirms each close withholds for another reason: the inspection is owed again, and an undecided one owes its ruling and the inspection.
    expect(stepOwed({ ...gated, verdicts: [verdict("withheld", HEAD, ["round-1#1", "round-1#2"])] })).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 2, owed: ["round-1#1", "round-1#2"] });
    expect(stepOwed({ ...gated, verdicts: [verdict("undecided", HEAD)] })).toMatchObject({ is: "inspection", run: 2 });
    // A verdict on another commit is no inspection of this one, so it owes the inspection, whatever it confirms.
    expect(stepOwed({ ...gated, verdictCommit: A, verdicts: [verdict("withheld", A)] })).toMatchObject({ is: "inspection", run: 2 });
    expect(stepOwed({ ...gated, verdictCommit: A, verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: lapsedAt("feature.txt") })).toMatchObject({ is: "inspection", run: 2 });
  });

  it("owes no confirmation of a records-only fix, and no round where it is the only fix: a confirms line is owed for each other fixed finding (S5)", () => {
    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}`, 2: `fixed ${B}` }))];
    expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1, 2], gateCommit: HEAD, inspected: HEAD })).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: [] });
    expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1], count: SMALL, gateCommit: HEAD, inspected: HEAD })).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: ["round-1#2"] });
    expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1], count: OVER })).toMatchObject({ is: "round", round: 2 });
    expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1, 2], gateCommit: HEAD, inspected: HEAD, verdictCommit: HEAD, verdicts: [verdict("cleared", HEAD)], clearedCommit: HEAD, sinceCleared: [] })).toEqual({ is: "cleared", round: 1, at: HEAD });
  });

  const SETTLED = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` })), round(2, closedRecord(2, `${B}, fixes ${A}..${B}`, {}, ["round-1#1"]))];
  const CLOSING = [`${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/inspection.md`, `${DIRECTORY}/trail/refusals.md`];
  /** Where an inspection lapsed at each path given, as the head's content there moved. */
  const lapsedAt = (...paths: string[]): LapsedPath[] => paths.map((path) => ({ path, on: "head" }));

  it("is the broad gate, on the branch's head, where the last record holds no finding to answer, every commit after its target changed the work item's directory alone, and the gate does not hold at the head: no run stands, or a path of the gate's input that is no closing record differs between the gate's commit and the head", () => {
    const gate = { is: "gate", round: 2, head: HEAD, check: "broad gate" };
    expect(stepOwed({ ...NOTHING, rounds: SETTLED })).toEqual(gate);
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, changed: [`${DIRECTORY}/trail/rounds/round-2.md`, `${DIRECTORY}/decisions.md`] })).toEqual(gate);
    // A deferred finding owes the next round nothing.
    expect(stepOwed({ ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: "deferred #12" }))] })).toEqual({ is: "gate", round: 1, head: HEAD, check: "broad gate" });
    // A run on an earlier commit, and a later commit that changed a source file, which a round has read.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: ["feature.txt"] })).toEqual(gate);
    // A path of the gate's input that is no closing record, where the declaration names the work item's directory: a decision, a round's record and the routing.
    for (const path of [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/trail/rounds/round-2.md`, `${DIRECTORY}/routing.md`]) {
      expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: [...CLOSING, path] }), path).toEqual(gate);
    }
    // A closing record is a file of this work item's directory, at its own path.
    for (const path of ["trail/gate.md", "inspection.md", `${DIRECTORY}-other/trail/gate.md`, `${DIRECTORY}/frame/inspection.md`, `${DIRECTORY}/trail/gate.md.orig`, `${DIRECTORY}/trail/refusals`, `agentory/threads/other/inspection.md`]) {
      expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: [path] }), path).toEqual(gate);
    }
    // A merge of the base after the gate's commit that left the head's tree as the gate read it, and the base's content of a path out of it: no inspection of the gate's commit can hold at the head.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, droppedSinceGate: ["shared.txt"], verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: lapsedAt("shared.txt") })).toEqual(gate);
  });

  it("is the inspection, on the gate's commit where only the closing records follow it, where the gate holds at the head and the newest verdict block is no inspection of that commit: no verdict stands, the newest reads withheld or undecided, or it clears another commit, and the run is one more than the verdicts that stand", () => {
    const inspection = { is: "inspection", round: 2, commit: HEAD, run: 1, owed: [] };
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD })).toEqual(inspection);
    // The inspection is on the gate's commit, whatever closing record the head holds after it.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING })).toEqual({ ...inspection, commit: A });
    for (const path of CLOSING) expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: [path] }), path).toEqual({ ...inspection, commit: A });
    // The directory as the order holds it may end with a slash.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, directory: `${DIRECTORY}/`, gateCommit: A, inspected: A, sinceGate: CLOSING })).toEqual({ ...inspection, commit: A });
    // A verdict that withheld or asked leaves the inspection owed, as the next run.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld")] })).toEqual({ ...inspection, commit: A, run: 2 });
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld"), verdict("undecided")] })).toEqual({ ...inspection, commit: A, run: 3 });
    // An inspection of a commit other than the gate's is no inspection of this gate.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD, verdicts: [verdict("cleared", A)], clearedCommit: A })).toEqual({ ...inspection, run: 2 });
  });

  it("is the inspection with no run of the broad gate where the base names the check that runs it, then cleared, and the round comes first as without the name (acceptance rows 24 and 28 of #1795)", () => {
    const named = { ...NOTHING, testRunner: "suite", rounds: SETTLED, inspected: A };
    expect(stepOwed(named)).toEqual({ is: "inspection", round: 2, commit: A, run: 1, owed: [] });
    expect(stepOwed({ ...named, verdictCommit: A, verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: lapsedAt(...CLOSING) })).toEqual({ is: "cleared", round: 2, at: A });
    expect(stepOwed({ ...named, rounds: [] })).toMatchObject({ is: "round", round: 1 });
    expect(stepOwed({ ...named, changed: ["feature.txt"] })).toMatchObject({ is: "round", round: 3 });
    // A route that takes no review round owes the inspection after round 0, and one that takes no inspection rests at its rounds.
    expect(stepOwed({ ...named, rounds: [], review: "straight to the PR" })).toMatchObject({ is: "inspection", round: 0 });
    expect(stepOwed({ ...named, inspection: "none" })).toEqual({ is: "reviewed", round: 2 });
  });

  it("is cleared at the gate's commit where the gate holds at the head and the newest verdict block clears that commit", () => {
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld"), verdict("cleared", A)], clearedCommit: A, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: A });
    // The gate's commit is the cleared commit, and a merge after it that cannot be read still lapses the inspection: the order reads what follows a cleared commit at a cleared head too.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: [{ path: null, on: "unread", merge: B, why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" }] })).toEqual({ is: "inspection", round: 2, commit: A, run: 2, owed: [] });
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD, verdicts: [verdict("cleared", HEAD)], clearedCommit: HEAD, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: HEAD });
  });

  it("is cleared at the commit the newest verdict block clears where the gate holds at a later commit, a merge of the base's, and no path that is no closing record and no merge whose resolution cannot be read lapsed the inspection between the cleared commit and the head, and is the inspection on the gate's commit where one did", () => {
    const kept = { ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD, verdicts: [verdict("cleared", A)], clearedCommit: A };
    expect(stepOwed({ ...kept, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: A });
    expect(stepOwed({ ...kept, sinceCleared: lapsedAt(...CLOSING) })).toEqual({ is: "cleared", round: 2, at: A });
    for (const path of ["feature.txt", `${DIRECTORY}/decisions.md`, `${DIRECTORY}-other/inspection.md`]) expect(stepOwed({ ...kept, sinceCleared: lapsedAt(...CLOSING, path) }), path).toEqual({ is: "inspection", round: 2, commit: HEAD, run: 2, owed: [] });
    // A path a merge's resolution changed, and a merge whose resolution cannot be read, which has no path (S3, S5).
    expect(stepOwed({ ...kept, sinceCleared: [...lapsedAt(...CLOSING), { path: "feature.txt", on: "resolution", merge: B }] })).toEqual({ is: "inspection", round: 2, commit: HEAD, run: 2, owed: [] });
    expect(stepOwed({ ...kept, sinceCleared: [...lapsedAt(...CLOSING), { path: null, on: "unread", merge: B, why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" }] })).toEqual({ is: "inspection", round: 2, commit: HEAD, run: 2, owed: [] });
    // Under `Review` `straight to the PR` too.
    expect(stepOwed({ ...kept, review: "straight to the PR", sinceCleared: [] })).toEqual({ is: "cleared", round: 0, at: A });
  });

  it("owes the inspection and no gate on a commit after the gate's that changed no path of the gate's input, and names that commit, and owes the gate where a commit changed one: a decision committed after a cleared commit is read by the inspector, a source file by the gate first, and a closing record is never input (S1, S2, S7)", () => {
    // S1: the gate passed at A and was cleared there; a decision's commit, B, changed no path of the input, so the inspection is owed on B as the next run, and `cleared` names B once its verdict clears it.
    const decided = { ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: B, sinceGate: [], verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: lapsedAt(`${DIRECTORY}/decisions.md`) };
    expect(stepOwed(decided)).toEqual({ is: "inspection", round: 2, commit: B, run: 2, owed: [] });
    expect(stepOwed({ ...decided, verdicts: [verdict("cleared", A), verdict("cleared", B)], clearedCommit: B, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: B });
    // S2: the same head where the commit changed a path of the input owes the gate, whatever inspection stands.
    expect(stepOwed({ ...decided, sinceGate: ["src/a.ts"] })).toEqual({ is: "gate", round: 2, head: HEAD, check: "broad gate" });
    // S7: a declaration that names the records root selects the gate's own record, which the gate holds across.
    expect(stepOwed({ ...decided, sinceGate: [`${DIRECTORY}/trail/gate.md`] })).toEqual({ is: "inspection", round: 2, commit: B, run: 2, owed: [] });
    // An inspection that stands is not read where no run of the gate does.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, verdicts: [verdict("cleared", A)], clearedCommit: A })).toEqual({ is: "gate", round: 2, head: HEAD, check: "broad gate" });
  });

  it("is what the rounds owe before any gate, whether or not the gate holds: an open question parks, a reversed decision owes its fix pass, and a change outside the work item's directory owes a verifying round", () => {
    for (const gate of [{ gateCommit: null, sinceGate: [] }, { gateCommit: HEAD, inspected: HEAD, sinceGate: [] }, { gateCommit: A, inspected: A, sinceGate: ["feature.txt"] }, { gateCommit: HEAD, inspected: HEAD, sinceGate: [], verdicts: [verdict("cleared", HEAD)], clearedCommit: HEAD }]) {
      expect(stepOwed({ ...NOTHING, ...gate, rounds: SETTLED, openQuestion: true })).toEqual({ is: "parked" });
      expect(stepOwed({ ...NOTHING, ...gate, rounds: SETTLED, reversals: [REVERSAL] })).toMatchObject({ is: "fix-pass", round: 2 });
      expect(stepOwed({ ...NOTHING, ...gate, rounds: SETTLED, changed: ["feature.txt"] })).toMatchObject({ is: "round", round: 3 });
      expect(stepOwed({ ...NOTHING, ...gate })).toMatchObject({ is: "round", round: 1 });
    }
  });

  it("follows the inspection alone under `Review` `straight to the PR`: no round is owed and no round record is read, so the gate comes first, then the inspection, then `cleared`, each after round 0, and an open question still parks", () => {
    const alone = { ...NOTHING, review: "straight to the PR" as const };
    expect(stepOwed(alone)).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
    // A record that would owe a fix pass or a verifying round, a reversal and a change outside the directory are no step of this route.
    const open = [round(1, closedRecord(1, `${A} against main`, { 1: null }))];
    for (const more of [{ rounds: open }, { rounds: SETTLED, changed: ["feature.txt"] }, { reversals: [REVERSAL] }]) expect(stepOwed({ ...alone, ...more })).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: ["feature.txt"] })).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING })).toEqual({ is: "inspection", round: 0, commit: A, run: 1, owed: [] });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld")] })).toEqual({ is: "inspection", round: 0, commit: A, run: 2, owed: [] });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: [] })).toEqual({ is: "cleared", round: 0, at: A });
    expect(stepOwed({ ...alone, rounds: open, openQuestion: true })).toEqual({ is: "parked" });
  });

  it("follows the review alone under `Inspection` `none`: the rounds and fix passes are owed as under the whole chain, except that a small last fix pass and a records-only fix still owe their verifying round, and where the whole chain would owe the gate the step is `reviewed` with the last round, whatever gate's run or verdict stands", () => {
    const reviewed = { ...NOTHING, inspection: "none" as const };
    expect(stepOwed(reviewed)).toEqual(stepOwed(NOTHING));
    const open = [round(1, closedRecord(1, `${A} against main`, { 1: null }))];
    expect(stepOwed({ ...reviewed, rounds: open })).toEqual({ is: "fix-pass", round: 1, open: [1], reversals: [] });
    expect(stepOwed({ ...reviewed, rounds: SETTLED, changed: ["feature.txt"] })).toMatchObject({ is: "round", round: 3 });
    expect(stepOwed({ ...reviewed, rounds: SETTLED, reversals: [REVERSAL] })).toMatchObject({ is: "fix-pass", round: 2 });
    for (const gate of [{}, { gateCommit: HEAD, inspected: HEAD }, { gateCommit: A, inspected: A, sinceGate: ["feature.txt"] }, { gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("cleared", A)], clearedCommit: A }]) {
      expect(stepOwed({ ...reviewed, ...gate, rounds: SETTLED })).toEqual({ is: "reviewed", round: 2 });
    }
    expect(stepOwed({ ...reviewed, rounds: SETTLED, openQuestion: true })).toEqual({ is: "parked" });
    // A routing that skips the rounds and takes no inspection owes nothing at all.
    expect(stepOwed({ ...reviewed, review: "straight to the PR" })).toEqual({ is: "reviewed", round: 0 });
  });

  it("says where a chain rests at the step `reviewed`, and where an inspection cleared a route with no review round", () => {
    expect(reviewedSays(2)).toBe("Review round 2 left nothing open. The work item's route takes no inspection, so the chain ends here.");
    expect(reviewedSays(0)).toBe("The work item's route takes no review round and no inspection, so the chain ends here.");
    expect(clearedSays(2, A)).toBe("The inspector cleared aaaaaaa, after round 2.");
    expect(clearedSays(0, A)).toBe("The inspector cleared aaaaaaa, with no review round.");
  });

  /** A judgment of the route as the routing's block holds it, of the commit `read` or of nothing built. */
  const judgment = (read: string | null) => ({ judged: { day: "2026-11-29", read, by: "orchestrator" as const, grounds: "One heading's words change." } });

  it("is the orchestrator's judgment of the route where the routing leaves it to the orchestrator and its block holds no judgment, before round 1, a fix pass and the gate, and after the question that parks, whether or not the branch holds a build", () => {
    const left = { ...NOTHING, left: { judged: null } };
    expect(stepOwed(left)).toEqual({ is: "route", built: false });
    expect(stepOwed({ ...left, built: true })).toEqual({ is: "route", built: true });
    const open = [round(1, closedRecord(1, `${A} against main`, { 1: null }))];
    for (const more of [{ rounds: open }, { rounds: SETTLED }, { rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING }, { review: "straight to the PR" as const }, { inspection: "none" as const }, { reversals: [REVERSAL] }]) {
      expect(stepOwed({ ...left, ...more }), JSON.stringify(more)).toEqual({ is: "route", built: false });
    }
    expect(stepOwed({ ...left, openQuestion: true })).toEqual({ is: "parked" });
  });

  it("is the orchestrator's judgment again where it chose the inspection alone with nothing built and the branch now holds a build, and otherwise what the judged rows owe: a judgment that read the head, or that kept the review rounds, stands", () => {
    const alone = { ...NOTHING, review: "straight to the PR" as const };
    expect(stepOwed({ ...alone, left: judgment(null), built: true })).toEqual({ is: "route", built: true });
    expect(stepOwed({ ...alone, left: judgment(null), built: true, openQuestion: true })).toEqual({ is: "parked" });
    expect(stepOwed({ ...alone, left: judgment(null), built: false })).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
    expect(stepOwed({ ...alone, left: judgment(A), built: true })).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
    expect(stepOwed({ ...NOTHING, left: judgment(null), built: true })).toEqual({ is: "round", round: 1, target: `${HEAD} against main`, from: null });
    // A routing with no block is the person's, or one written before the judgment, and owes what its rows owe.
    expect(stepOwed({ ...alone, built: true })).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
  });

  it("follows each judged route by the rows `JUDGED_ROWS` writes: direct with nothing built is judged again once the branch holds a build, and on the build owes `reviewed` at round 0; the review alone with nothing built is not judged again, and owes round 1, then `reviewed`; a routing the person chose owes no judgment under any rows", () => {
    const rowsOf = (route: keyof typeof JUDGED_ROWS) => ({ ...NOTHING, ...JUDGED_ROWS[route] });
    expect(stepOwed({ ...rowsOf("direct"), left: judgment(null), built: true })).toEqual({ is: "route", built: true });
    expect(stepOwed({ ...rowsOf("direct"), left: judgment(null), built: false })).toEqual({ is: "reviewed", round: 0 });
    expect(stepOwed({ ...rowsOf("direct"), left: judgment(A), built: true })).toEqual({ is: "reviewed", round: 0 });
    // A round record a judgment of direct finds is no step of its rows.
    expect(stepOwed({ ...rowsOf("direct"), left: judgment(A), built: true, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: null }))] })).toEqual({ is: "reviewed", round: 0 });
    expect(stepOwed({ ...rowsOf("review"), left: judgment(null), built: true })).toEqual({ is: "round", round: 1, target: `${HEAD} against main`, from: null });
    expect(stepOwed({ ...rowsOf("review"), left: judgment(A), built: true, rounds: SETTLED })).toEqual({ is: "reviewed", round: 2 });
    for (const route of ["whole", "inspection", "review", "direct"] as const) {
      for (const built of [false, true]) expect(stepOwed({ ...rowsOf(route), built }).is, `${route}, built ${String(built)}`).not.toBe("route");
    }
  });

  it("owes the judgment again once the branch holds a build where the batch's answer took a direct judged with nothing built, since an answer that names the route the rows hold leaves the routing and its block as they stand (scenario 6)", () => {
    const left = routingText(NAME, "owlery/cleared-work", TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    const rows = routeRows(judgedRoutingText(left, { route: "direct", grounds: "One line of the README changes.", look: null }, null, TODAY));
    if (rows === null) throw new Error("the judged routing declares no route");
    const kept = { ...NOTHING, review: rows.review, inspection: rows.inspection, left: rows.left };
    expect(stepOwed({ ...kept, built: true })).toEqual({ is: "route", built: true });
    expect(stepOwed({ ...kept, built: false })).toEqual({ is: "reviewed", round: 0 });
  });

  it("is the frame where the routing names a framer and the branch holds no round record, no frame and no build, and the rest `framed` once a frame stands; after the question that parks and the judgment of the route, and before round 1 under every route (scenarios 9 and 10 of #52)", () => {
    const framer = { ...NOTHING, planning: "framer" as const };
    expect(stepOwed(framer)).toEqual({ is: "frame" });
    expect(stepOwed({ ...framer, framed: true })).toEqual({ is: "framed" });
    for (const more of [{ review: "straight to the PR" as const }, { inspection: "none" as const }, { reversals: [REVERSAL] }]) {
      expect(stepOwed({ ...framer, ...more }), JSON.stringify(more)).toEqual({ is: "frame" });
      expect(stepOwed({ ...framer, framed: true, ...more }), JSON.stringify(more)).toEqual({ is: "framed" });
    }
    expect(stepOwed({ ...framer, openQuestion: true })).toEqual({ is: "parked" });
    expect(stepOwed({ ...framer, left: { judged: null } })).toEqual({ is: "route", built: false });
    expect(stepOwed({ ...framer, left: judgment(null) })).toEqual({ is: "frame" });
    // A branch that holds a build, or a round record, reads as it did, whether or not a frame stands: the frame is never asked for after the build.
    const first = { is: "round", round: 1, target: `${HEAD} against main`, from: null };
    for (const framed of [false, true]) expect(stepOwed({ ...framer, framed, built: true }), String(framed)).toEqual(first);
    expect(stepOwed({ ...framer, rounds: SETTLED })).toEqual(stepOwed({ ...NOTHING, rounds: SETTLED }));
    // A routing whose planner is the session, or that names none, owes no frame.
    for (const planning of ["the session" as const, null]) expect(stepOwed({ ...NOTHING, planning }), String(planning)).toEqual(first);
  });

  it("is the build of the plan's first open phase where the routing names a crafter and no round record stands, round 1 once every phase is closed, `unplanned` where no plan stands and nothing is built, and #52's `framed` where the routing names the session; after the question that parks, the judgment of the route and the frame, and before the judgment of a route that skipped the rounds, which waits for the last phase (scenario 10 of #54)", () => {
    const phases = (...open: boolean[]) => open.map((each, index) => ({ phase: index + 1, open: each, commit: each ? null : "0123abcd" }));
    const crafter = { ...NOTHING, planning: "framer" as const, implementation: "crafter" as const, framed: true, phases: phases(true, true) };
    const first = { is: "round", round: 1, target: `${HEAD} against main`, from: null };
    expect(stepOwed(crafter)).toEqual({ is: "build", phase: 1, of: 2, last: false });
    expect(stepOwed({ ...crafter, phases: phases(false, true), built: true })).toEqual({ is: "build", phase: 2, of: 2, last: true });
    expect(stepOwed({ ...crafter, phases: phases(false, false), built: true })).toEqual(first);
    // A phase handed to an issue is closed, and the first open phase after it is owed.
    expect(stepOwed({ ...crafter, phases: [{ phase: 1, open: false, commit: null }, { phase: 2, open: true, commit: null }, { phase: 3, open: true, commit: null }] })).toEqual({ is: "build", phase: 2, of: 3, last: false });
    expect(stepOwed({ ...crafter, framed: false, phases: null })).toEqual({ is: "frame" });
    expect(stepOwed({ ...crafter, phases: null })).toEqual({ is: "unplanned" });
    expect(stepOwed({ ...crafter, planning: "the session", framed: false, phases: null })).toEqual({ is: "unplanned" });
    // A branch built with no plan reads as it did.
    expect(stepOwed({ ...crafter, phases: null, built: true })).toEqual(first);
    // A round record ends the build, whatever the plan says.
    expect(stepOwed({ ...crafter, rounds: SETTLED })).toEqual(stepOwed({ ...NOTHING, rounds: SETTLED }));
    for (const implementation of ["the session" as const, null]) expect(stepOwed({ ...crafter, implementation }), String(implementation)).toEqual({ is: "framed" });
    expect(stepOwed({ ...crafter, openQuestion: true })).toEqual({ is: "parked" });
    expect(stepOwed({ ...crafter, left: { judged: null } })).toEqual({ is: "route", built: false });
    // A route judged on nothing built that skips the rounds is judged again once every phase is built, so its judgment reads the whole build.
    const skipped = { ...crafter, review: "straight to the PR" as const, left: judgment(null), built: true };
    expect(stepOwed({ ...skipped, phases: phases(false, true) })).toEqual({ is: "build", phase: 2, of: 2, last: true });
    expect(stepOwed({ ...skipped, phases: phases(false, false) })).toEqual({ is: "route", built: true });
  });

  it("is the pass of the person's line comments on the batch the records name, with its open comments, after the question that parks, the judgment of the route and the frame, and before the build, every round, fix pass, gate and inspection; and once no batch holds an open comment, the step the records owe without one (acceptance row 8)", () => {
    const comments = { batch: 2, open: [1, 3] };
    const pass = { is: "comments", batch: 2, open: [1, 3] };
    const phases = [{ phase: 1, open: true, commit: null }];
    const before: Partial<Standing>[] = [
      {},
      { built: true },
      { planning: "framer", implementation: "crafter", framed: true, phases },
      { planning: "framer", framed: true },
      { rounds: [round(1, closedRecord(1, `${A} against main`, { 1: null }))] },
      { rounds: SETTLED },
      { rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING },
      { review: "straight to the PR", built: true },
      { inspection: "none", rounds: SETTLED },
      { rounds: SETTLED, reversals: [REVERSAL] },
      { left: judgment(A), built: true },
    ];
    for (const more of before) {
      expect(stepOwed({ ...NOTHING, ...more, comments }), JSON.stringify(more)).toEqual(pass);
      expect(stepOwed({ ...NOTHING, ...more }).is, JSON.stringify(more)).not.toBe("comments");
    }
    expect(stepOwed({ ...NOTHING, comments, openQuestion: true })).toEqual({ is: "parked" });
    expect(stepOwed({ ...NOTHING, comments, left: { judged: null } })).toEqual({ is: "route", built: false });
    expect(stepOwed({ ...NOTHING, comments, planning: "framer" })).toEqual({ is: "frame" });
  });
});

describe("what a chain does before a fix pass", () => {
  const stage = (kind: ChainStage["kind"], round: number, state: ChainStage["state"] = "finished"): ChainStage => ({ kind, round, state, failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
  /** A run of the daemon's chain, which settles, and one of the chain command in a pane, which does not and whose session judges convergence itself. */
  const RUN = { judged: false, first: false, settles: true, earlier: 0 };
  const PANE = { judged: true, first: false, settles: false, earlier: 0 };
  /** The records of a work item the routing names no framer of, with no judgment, settlement or fold. */
  const RECORDS: NonNullable<Parameters<typeof gateBefore>[4]> = { planning: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [] };
  const settlement = (round: number): Settlement => ({ id: 4, round, settled: [{ finding: 1, settles: "fix", grounds: "The code says so." }] });

  it("asks no judgment before the fix pass of round 1, and the orchestrator's before the fix pass of round 2 and of each later round below the ceiling", () => {
    expect(ROUNDS_CEILING).toBe(6);
    expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 1, open: [1] }, [], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 1), stage("fix-pass", 1), stage("round", 2)], 6, RUN)).toBe("judgment");
    expect(gateBefore({ round: 5, open: [1] }, [stage("round", 5)], 6, RUN)).toBe("judgment");
    // A daemon that holds no stage of the chain asks too: nothing says that anybody judged.
    expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN)).toBe("judgment");
  });

  it("asks no judgment where an open finding of the round is at a chain's third finding, in the daemon's chain: Owlery records that the rounds are not converging itself, and the settlement follows; a pane is asked as before, and nothing changes once the decision or a settlement stands (#801 scenarios 1, 2 and 13)", () => {
    const chained = { ...RECORDS, atThird: [{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }] };
    const stages = [stage("round", 3)];
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, RUN, chained)).toBe("chained");
    // A chain of two asks the judgment.
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, RUN, RECORDS)).toBe("judgment");
    // Once the decision is recorded, the settlement is owed and no judgment is asked; once the settlement stands, nothing more.
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, RUN, { ...chained, unconverged: [3] })).toBe("settlement");
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, RUN, { ...chained, unconverged: [3], settlements: [settlement(3)] })).toBe("none");
    // A judgment answered yes for this run, the ceiling and a pane are read as before.
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, { ...RUN, judged: true }, chained)).toBe("none");
    expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, RUN, chained)).toBe("settlement");
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, PANE, chained)).toBe("none");
    // A run that settles nothing records no decision of Owlery's: it is asked the judgment, whatever the chains.
    expect(gateBefore({ round: 3, open: [1] }, stages, 6, { ...PANE, judged: false }, chained)).toBe("judgment");
  });

  it("weighs a round's open `should` findings before the judgment of convergence and the fold, once for each round, in the daemon's chain alone, and none where a settlement or its reasons end the rounds (#1790 S1, S4, S6)", () => {
    const graded = { ...RECORDS, shoulds: [2] };
    const weighed = (round: number) => ({ id: 5, round, settled: [{ finding: 2, settles: "fix" as const, grounds: "One line." }] });
    const FRAMED = { ...graded, planning: "framer" as const, framed: true };
    for (const round of [1, 2, 5]) {
      expect(gateBefore({ round, open: [1, 2] }, [stage("round", round)], 6, RUN, graded), String(round)).toBe("weighing");
      expect(gateBefore({ round, open: [2] }, [stage("round", round)], 6, RUN, FRAMED), String(round)).toBe("weighing");
    }
    // Once it stands, what follows is owed as it was: the judgment, the fold and the pass, on what it left open.
    expect(gateBefore({ round: 1, open: [1, 2] }, [stage("round", 1)], 6, RUN, { ...graded, weighings: [weighed(1)] })).toBe("none");
    expect(gateBefore({ round: 1, open: [1, 2] }, [stage("round", 1)], 6, RUN, { ...FRAMED, weighings: [weighed(1)] })).toBe("fold");
    expect(gateBefore({ round: 2, open: [1, 2] }, [stage("round", 2)], 6, RUN, { ...graded, weighings: [weighed(2)] })).toBe("judgment");
    // A weighing after an earlier round is no settlement and answers nothing of this one.
    expect(gateBefore({ round: 2, open: [2] }, [stage("round", 2)], 6, RUN, { ...graded, weighings: [weighed(1)] })).toBe("weighing");
    // A round with no open `should`, a second pass on the record, a pane and a fold an earlier build made with no weighing owe none.
    expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, RECORDS)).toBe("none");
    expect(gateBefore({ round: 1, open: [2] }, [stage("round", 1), stage("fix-pass", 1)], 6, RUN, graded)).toBe("none");
    expect(gateBefore({ round: 1, open: [2] }, [stage("round", 1)], 6, PANE, graded)).toBe("none");
    expect(gateBefore({ round: 1, open: [2] }, [stage("round", 1)], 6, RUN, { ...FRAMED, folds: [{ round: 1, findings: [], grounds: "None." }] })).toBe("none");
    // The third finding of a chain, a `no`, an earlier settlement and the ceiling settle the round.
    const third = { ...graded, atThird: [{ finding: 2, findings: ["round-1#1", "round-2#1", "round-3#2"], counts: 3 }] };
    expect(gateBefore({ round: 3, open: [1, 2] }, [stage("round", 3)], 6, RUN, third)).toBe("chained");
    const ending: [number, Partial<typeof graded> & Partial<Pick<Standing, "unconverged" | "settlements">>][] = [[3, { unconverged: [3] }], [3, { settlements: [settlement(2)] }], [6, {}], [7, {}]];
    for (const [round, more] of ending) expect(gateBefore({ round, open: [1, 2] }, [stage("round", round)], 6, RUN, { ...graded, ...more }), JSON.stringify([round, more])).toBe("settlement");
    expect(gateBefore({ round: 6, open: [1, 2] }, [stage("round", 6)], 6, RUN, { ...graded, settlements: [settlement(6)] })).toBe("none");
  });

  it("asks no judgment of convergence where every finding the weighing left open is a `should`, in the daemon's chain alone, and still owes the fold and what a chain's third finding owes (#1790 Scope 4)", () => {
    const weighings = [{ id: 5, round: 2, settled: [{ finding: 2, settles: "fix" as const, grounds: "One line." }] }];
    const graded = { ...RECORDS, shoulds: [2, 3], weighings };
    const stages = [stage("round", 2)];
    expect(gateBefore({ round: 2, open: [2, 3] }, stages, 6, RUN, graded)).toBe("none");
    expect(gateBefore({ round: 2, open: [2] }, stages, 6, RUN, { ...graded, planning: "framer", framed: true })).toBe("fold");
    // One open finding of another severity is judged as before.
    expect(gateBefore({ round: 2, open: [1, 2] }, stages, 6, RUN, graded)).toBe("judgment");
    expect(gateBefore({ round: 2, open: [2] }, stages, 6, RUN, { ...graded, atThird: [{ finding: 2, findings: ["round-1#1", "round-1#2", "round-2#2"], counts: 3 }] })).toBe("chained");
    // A run that does not settle weighs nothing, so it is asked as before.
    expect(gateBefore({ round: 2, open: [2] }, stages, 6, { ...PANE, judged: false }, graded)).toBe("judgment");
  });

  it("carries the person's reversal of a weighing to the fix pass, with no finding open and nothing more to weigh (#1790 S12)", () => {
    const rounds = [round(1, closedRecord(1, `${A} against main`, { 1: "deferred decision 3" }))];
    const step = stepOwed({ ...NOTHING, rounds, reversals: [REVERSAL] });
    expect(step).toEqual({ is: "fix-pass", round: 1, open: [], reversals: [REVERSAL] });
    const weighings = [{ id: 3, round: 1, settled: [{ finding: 1, settles: "follow-up" as const, grounds: "Two files." }] }];
    expect(gateBefore({ round: 1, open: [] }, [stage("round", 1)], 6, RUN, { ...RECORDS, weighings })).toBe("none");
    // Unreversed, the round it sent on owes no fix pass and no further round.
    expect(stepOwed({ ...NOTHING, rounds })).toEqual({ is: "gate", round: 1, head: HEAD, check: "broad gate" });
  });

  it("asks nothing more once this run's judgment after that round was answered yes, and asks again where the judgment that was answered followed another round", () => {
    const stages = [stage("round", 2), stage("judgment", 2)];
    expect(gateBefore({ round: 2, open: [1] }, stages, 6, { ...RUN, judged: true })).toBe("none");
    // A judgment the stages hold is no answer to this run.
    expect(gateBefore({ round: 2, open: [1] }, stages, 6, RUN)).toBe("judgment");
  });

  it("takes no person's start as the answer to a judgment the stages hold: a `no` an earlier build recorded stops nothing now, and the judgment is asked again (#538, Alternatives row 10a)", () => {
    const first = { ...RUN, first: true };
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, first, RECORDS)).toBe("judgment");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2, "failed")], 6, first, RECORDS)).toBe("judgment");
    // A ruling on a stage's questions is no judgment of convergence, whichever of the two the chain's last stage is.
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("ruling", 2)], 6, first, RECORDS)).toBe("judgment");
    expect(gateBefore({ round: 3, open: [1] }, [stage("judgment", 2)], 6, first, RECORDS)).toBe("judgment");
  });

  it("follows a `no` on convergence with the settlement of that round, and asks neither again once it stands (#538 scenario 1)", () => {
    const no = { ...RECORDS, unconverged: [2] };
    expect(gateBefore({ round: 2, open: [1, 2] }, [stage("round", 2), stage("judgment", 2)], 6, RUN, no)).toBe("settlement");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2), stage("judgment", 2)], 6, RUN, { ...no, settlements: [settlement(2)] })).toBe("none");
    // A `no` after another round answers nothing of this one.
    expect(gateBefore({ round: 3, open: [1] }, [stage("round", 3)], 6, RUN, { ...RECORDS, unconverged: [1] })).toBe("judgment");
    // A pane's session stops at its own `no`, so the chain command asks no settlement.
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 6, PANE, no)).toBe("none");
  });

  it("settles each later round below the ceiling once a settlement stands after an earlier round, and asks no judgment of convergence (#538 scenario 2)", () => {
    const settled = { ...RECORDS, settlements: [settlement(2)] };
    expect(gateBefore({ round: 3, open: [1] }, [stage("round", 3)], 6, RUN, settled)).toBe("settlement");
    expect(gateBefore({ round: 5, open: [1] }, [stage("round", 5)], 6, RUN, settled)).toBe("settlement");
    expect(gateBefore({ round: 3, open: [1] }, [stage("round", 3)], 6, RUN, { ...settled, settlements: [settlement(2), settlement(3)] })).toBe("none");
    // A settlement after a later round says nothing of an earlier one.
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 6, RUN, { ...RECORDS, settlements: [settlement(3)] })).toBe("judgment");
  });

  it("settles the round at the ceiling and each round after it with no judgment and no person's start, whatever this run was answered, where a pane's chain command stops there for the person's word (#538 scenarios 3, 4 and 17)", () => {
    for (const run of [RUN, { ...RUN, judged: true }, { ...RUN, first: true }]) {
      expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, run, RECORDS), JSON.stringify(run)).toBe("settlement");
      expect(gateBefore({ round: 7, open: [1] }, [stage("round", 7)], 6, run, RECORDS), JSON.stringify(run)).toBe("settlement");
    }
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 2, RUN, RECORDS)).toBe("settlement");
    // A ceiling of 1 settles the open findings before the first fix pass.
    expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 1, RUN, RECORDS)).toBe("settlement");
    expect(gateBefore({ round: 5, open: [1] }, [stage("round", 5)], 6, RUN, RECORDS)).toBe("judgment");
    // The settlement of the ceiling's round stands, so its fix pass follows.
    expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6), stage("judgment", 6)], 6, RUN, { ...RECORDS, settlements: [settlement(6)] })).toBe("none");
    // The chain command's arm: the ceiling stops the fix pass, and the person's word for the round passes it.
    expect(gateBefore({ round: 6, open: [1] }, [], 6, PANE)).toBe("ceiling");
    expect(gateBefore({ round: 7, open: [1] }, [], 6, PANE)).toBe("ceiling");
    expect(gateBefore({ round: 6, open: [1] }, [], 6, { ...PANE, first: true })).toBe("none");
    expect(gateBefore({ round: 5, open: [1] }, [], 6, PANE)).toBe("none");
  });

  it("reads a settlement from the record of decisions as standing only where the head's record of its round closes what it rejects and defers, so a chain cut before the settlement's commit asks it again and one cut after it does not (#538 scenario 9)", () => {
    const decided = { id: 4, kind: "route" as const, decided: settlementDecided(6, [{ finding: 1, settles: "reject" }, { finding: 2, settles: "defer" }, { finding: 3, settles: "fix" }]), grounds: "round-6#1: It does not hold.; round-6#2: No policy settles it.; round-6#3: The code says how." };
    const [read] = settlementsOf([decided]);
    expect(read).toEqual({ id: 4, round: 6, settled: [{ finding: 1, settles: "reject", grounds: "It does not hold." }, { finding: 2, settles: "defer", grounds: "No policy settles it." }, { finding: 3, settles: "fix", grounds: "The code says how." }] });
    const target = `${B}, fixes ${A}..${B}`;
    const cut = round(6, closedRecord(6, target, { 1: null, 2: null, 3: null }));
    const committed = round(6, closedRecord(6, target, { 1: "rejected", 2: "deferred decision 4", 3: null }));
    expect(settlementStands(read!, cut.findings)).toBe(false);
    expect(settlementStands(read!, committed.findings)).toBe(true);
    // A deferred close that names another decision is not this settlement's.
    expect(settlementStands(read!, round(6, closedRecord(6, target, { 1: "rejected", 2: "deferred decision 5", 3: null })).findings)).toBe(false);
    const stands = (findings: typeof cut.findings): Settlement[] => [read!].filter((each) => settlementStands(each, findings));
    expect(gateBefore({ round: 6, open: [1, 2, 3] }, [stage("round", 6), stage("judgment", 6)], 6, RUN, { ...RECORDS, settlements: stands(cut.findings) })).toBe("settlement");
    expect(gateBefore({ round: 6, open: [3] }, [stage("round", 6), stage("judgment", 6)], 6, RUN, { ...RECORDS, settlements: stands(committed.findings) })).toBe("none");
  });

  it("asks nothing and stops nothing before a fix pass on a record that holds no open finding, which takes in a reversal alone", () => {
    expect(gateBefore({ round: 2, open: [] }, [stage("round", 2)], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 6, open: [] }, [stage("round", 6)], 6, RUN)).toBe("none");
  });

  describe("on a work item whose routing names a framer (#55, Scope item 7, scenario 6)", () => {
    const FRAMED: NonNullable<Parameters<typeof gateBefore>[4]> = { ...RECORDS, planning: "framer", framed: true };
    const fold = (round: number, findings: number[]): Fold => ({ round, findings, grounds: "Finding 1 needs a record the frame does not hold." });

    it("owes the orchestrator's fold before the fix pass on a round that left a finding open, after the judgment of convergence where both are owed, and none where the routing names no framer, the head holds no design, the round left nothing open or no frame is given", () => {
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, FRAMED)).toBe("fold");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 6, RUN, FRAMED)).toBe("judgment");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, { ...RUN, judged: true }, FRAMED)).toBe("fold");
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, { ...FRAMED, planning: "the session" })).toBe("none");
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, { ...FRAMED, framed: false })).toBe("none");
      expect(gateBefore({ round: 1, open: [] }, [stage("round", 1)], 6, RUN, FRAMED)).toBe("none");
      // The chain command gives no frame: a pane's session judges the fold itself.
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN)).toBe("none");
      // The settlement at the ceiling comes before the fold, which then reads the findings it left to fix (#538 scenario 1).
      expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, RUN, FRAMED)).toBe("settlement");
      expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6), stage("judgment", 6)], 6, RUN, { ...FRAMED, settlements: [settlement(6)] })).toBe("fold");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, RUN, { ...FRAMED, unconverged: [2] })).toBe("settlement");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, RUN, { ...FRAMED, unconverged: [2], settlements: [settlement(2)] })).toBe("fold");
    });

    it("asks no second fold and no second judgment of convergence for a round the record holds a fold of, owes the reframe where that fold folded findings and the design holds no `Reframed` line after that round, and none once it holds one", () => {
      expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN, { ...FRAMED, folds: [fold(2, [])] })).toBe("none");
      const folded = { ...FRAMED, folds: [fold(2, [1])] };
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, RUN, folded)).toBe("reframe");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2), stage("frame", 2, "failed")], 6, { ...RUN, first: true }, folded)).toBe("reframe");
      expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN, { ...folded, reframed: [2] })).toBe("none");
      // A fold or a reframe after another round answers nothing of this one.
      expect(gateBefore({ round: 3, open: [1] }, [], 6, { ...RUN, judged: true }, { ...folded, reframed: [2] })).toBe("fold");
      expect(gateBefore({ round: 3, open: [1] }, [], 6, RUN, { ...folded, folds: [fold(2, [1]), fold(3, [1])], reframed: [2] })).toBe("reframe");
      // A fix pass that finished on the record passes the gate whole.
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("fix-pass", 2)], 6, RUN, folded)).toBe("none");
    });

    it("asks no second judgment of convergence after a round whose yes the record holds, as a chain the daemon's end cut during the fold starts again, and owes the fold, or nothing where the routing names no framer (round 1 of #55, finding 6)", () => {
      const cut = [stage("round", 2), stage("judgment", 2), stage("judgment", 2, "failed")];
      expect(gateBefore({ round: 2, open: [1] }, cut, 6, RUN, { ...FRAMED, converged: [2] })).toBe("fold");
      expect(gateBefore({ round: 2, open: [1] }, cut, 6, RUN, { ...FRAMED, planning: "the session", converged: [2] })).toBe("none");
      // A yes after another round answers nothing of this one.
      expect(gateBefore({ round: 3, open: [1] }, [stage("round", 3)], 6, RUN, { ...FRAMED, converged: [2] })).toBe("judgment");
    });
  });

  it("asks nothing and stops nothing before a second fix pass on one record, which a fix pass that finished after the round's own stage makes it", () => {
    const asked = [stage("round", 2), stage("judgment", 2), stage("fix-pass", 2), stage("ruling", 2)];
    expect(passedBefore(asked, 2)).toBe(true);
    expect(gateBefore({ round: 2, open: [1] }, asked, 6, RUN)).toBe("none");
    expect(gateBefore({ round: 2, open: [1] }, asked, 2, RUN)).toBe("none");
    // A pass that failed is none, and neither is the pass of an earlier round or of an earlier record of that number.
    expect(passedBefore([stage("round", 2), stage("fix-pass", 2, "failed")], 2)).toBe(false);
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("fix-pass", 2, "failed")], 2, RUN, RECORDS)).toBe("settlement");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("fix-pass", 2, "failed")], 2, PANE)).toBe("ceiling");
    expect(passedBefore([stage("round", 1), stage("fix-pass", 1), stage("round", 2)], 2)).toBe(false);
    expect(passedBefore([stage("fix-pass", 2), stage("round", 2)], 2)).toBe(false);
    expect(passedBefore([stage("fix-pass", 2), stage("judgment", 3)], 2)).toBe(false);
    expect(passedBefore([], 2)).toBe(false);
  });

  it("gives the next pass the sentence its round's last fix pass failed with, past a judgment that stands between the two, and none where that pass finished, belongs to an earlier record or the round holds no pass (#869 S10)", () => {
    const failed = (round: number, failure: string): ChainStage => ({ ...stage("fix-pass", round, "failed"), failure });
    expect(failedPass([stage("round", 2), failed(2, "its answer closes finding 1 twice")], 2)).toBe("its answer closes finding 1 twice");
    // The restart judges convergence before it passes again, and the judgment does not hide the failure.
    expect(failedPass([stage("round", 2), failed(2, "the first"), stage("judgment", 2)], 2)).toBe("the first");
    // The clause that names a copy of what was written in a merge is the person's, and no agent's command reads the copy (#1875's H2).
    expect(failedPass([stage("round", 2), failed(2, "the first; Owlery took back its merge of origin/main and keeps for the person a copy of what was written in it, at `f`, in `/run/taken-back/7/1`")], 2)).toBe("the first");
    // So is the clause in the sentence a pass that made no merge failed with, whose reason the next pass needs.
    expect(failedPass([stage("round", 2), failed(2, "the merge was still under way, and Owlery took it back and keeps for the person a copy of what was written in it, at `f`, in `/run/taken-back/7/1`; the crafter's answer gives as its reason: the greetings disagree")], 2)).toBe("the merge was still under way, and Owlery took it back; the crafter's answer gives as its reason: the greetings disagree");
    // The newest pass of the round is the one read.
    expect(failedPass([stage("round", 2), failed(2, "the first"), failed(2, "the second")], 2)).toBe("the second");
    expect(failedPass([stage("round", 2), failed(2, "the first"), stage("fix-pass", 2)], 2)).toBeNull();
    expect(failedPass([stage("round", 1), failed(1, "of round 1"), stage("round", 2)], 2)).toBeNull();
    expect(failedPass([failed(2, "of the earlier record"), stage("round", 2)], 2)).toBeNull();
    expect(failedPass([stage("round", 2)], 2)).toBeNull();
    expect(failedPass([], 0)).toBeNull();
    // A frame stage's is the sentence of the newest frame stage of its round, 0 before any round, which a fix pass never reads.
    const unframed: ChainStage = { ...stage("frame", 0, "failed"), failure: "the plan does not read" };
    expect([failedPass([stage("route", 0), unframed], 0, "frame"), failedPass([unframed], 0), failedPass([unframed, stage("frame", 0)], 0, "frame"), failedPass([unframed, stage("round", 1), stage("judgment", 1)], 1, "frame")]).toEqual(["the plan does not read", null, null, null]);
    // Neither is told the command that is the person's to run (#2066).
    const loose = "the worktree holds a change no commit holds outside the frame/ folder, at sub/x.o. It stands in the submodule sub: commit it there";
    for (const kind of ["fix-pass", "frame"] as const) expect(failedPass([{ ...stage(kind, 0, "failed"), failure: `${loose}.${passOverSays("sub", "sub")}`.replace(/\.$/u, "") }], 0, kind)).toBe(loose);
  });
});

describe("what a chain does at the step `inspection`", () => {
  const asks = (...is: Verdict["is"][]): Pick<Standing, "verdicts" | "unruled" | "carried"> => ({ verdicts: is.map((each) => verdict(each)), unruled: false, carried: [] });
  const CEILING = UNDECIDED_CEILING;
  const DAEMON = { settles: true };

  it("runs the inspector, offering all three verdicts, while the inspection holds no more undecided verdicts than the ceiling of rulings, a verdict that withheld or cleared counting for none of them (#538 scenario 12)", () => {
    expect(CEILING).toBe(2);
    expect(inspectionBefore(asks(), CEILING, DAEMON)).toEqual({ is: "inspect", carried: null });
    expect(inspectionBefore(asks("withheld", "undecided"), CEILING, DAEMON)).toEqual({ is: "inspect", carried: null });
    expect(inspectionBefore(asks("undecided", "cleared", "undecided"), CEILING, DAEMON)).toEqual({ is: "inspect", carried: null });
  });

  it("owes the newest undecided verdict's ruling before another inspection where no ruling follows it, with `defer` offered once the inspection holds more undecided verdicts than the ceiling, and its run and question as the verdict names them (#538 scenarios 13 and 16)", () => {
    const unruled = (...is: Verdict["is"][]) => ({ ...asks(...is), unruled: true });
    expect(inspectionBefore(unruled("undecided"), CEILING, DAEMON)).toEqual({ is: "ruling", run: 1, question: "The changelog names a file the tree does not hold.", defers: false });
    expect(inspectionBefore(unruled("withheld", "undecided", "undecided"), CEILING, DAEMON)).toMatchObject({ is: "ruling", run: 3, defers: false });
    expect(inspectionBefore(unruled("undecided", "undecided", "undecided"), CEILING, DAEMON)).toMatchObject({ is: "ruling", run: 3, defers: true });
    expect(inspectionBefore(unruled("undecided", "undecided", "undecided"), 5, DAEMON)).toMatchObject({ is: "ruling", defers: false });
    // A ruling is owed to an undecided newest verdict alone, whatever the flag says of an older one.
    expect(inspectionBefore(unruled("undecided", "withheld"), CEILING, DAEMON)).toEqual({ is: "inspect", carried: null });
  });

  it("offers the inspector `cleared` and `withheld` alone, with each question carried to the person named, once the inspection holds more undecided verdicts than the ceiling and the newest is ruled on (#538 scenario 14)", () => {
    const carried = [{ id: 3, question: "Does run 3 read the frame as the build does?" }];
    expect(inspectionBefore({ ...asks("undecided", "undecided", "undecided"), carried }, CEILING, DAEMON)).toEqual({ is: "inspect", carried });
    expect(inspectionBefore({ ...asks("undecided", "undecided", "undecided"), carried: [] }, CEILING, DAEMON)).toEqual({ is: "inspect", carried: [] });
    expect(inspectionBefore({ ...asks("undecided", "undecided", "undecided"), carried }, 3, DAEMON)).toEqual({ is: "inspect", carried: null });
  });

  it("keeps a pane's chain as it is: the inspector offered all three verdicts and no ruling owed, whatever the standing holds (#538, Alternatives row 11a)", () => {
    const carried = [{ id: 3, question: "Does run 3 read the frame as the build does?" }];
    const PANE = { settles: false };
    expect(inspectionBefore({ ...asks("undecided", "undecided", "undecided"), unruled: true, carried }, CEILING, PANE)).toEqual({ is: "inspect", carried: null });
  });
});

describe("the questions a record of decisions carries to the person", () => {
  const route = { id: 3, kind: "route" as const, decided: carriedDecided("Does run 3 read the frame as the build does?") };

  it("reads each decision of the kind `route` whose sentence opens as the daemon writes a carried question, in the record's order, with the question that follows, and none of another kind, another sentence or no question (#538 scenario 14)", () => {
    expect(carriedOf([route, { ...route, id: 5, decided: carriedDecided("May both stand?") }])).toEqual([{ id: 3, question: "Does run 3 read the frame as the build does?" }, { id: 5, question: "May both stand?" }]);
    expect(carriedOf([{ ...route, kind: "chosen" }, { ...route, decided: "The inspector's question is answered: yes." }, { ...route, decided: carriedDecided("") }, { ...route, decided: `A ruling that says: ${carriedDecided("May both stand?")}` }])).toEqual([]);
    expect(carriedOf([])).toEqual([]);
    expect(carriedHeavy()).toBe("The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it.");
  });
});

describe("the order after the person's change of the route in the work item's view", () => {
  /** The standing of a branch nothing is built on, under the rows a routing reads as. */
  const standingOf = (text: string): Standing => {
    const rows = routeRows(text);
    if (rows === null) throw new Error("the routing reads as no route");
    return { ...NOTHING, review: rows.review, inspection: rows.inspection, left: rows.left, planning: rows.planning };
  };

  it("owes the orchestrator's judgment after a change to a route left to it, and none after a change from a judged one to the inspection alone, whose block goes (#393 scenario 30)", () => {
    const whole = routingText(NAME, "feature", TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY });
    expect(stepOwed(standingOf(whole))).toMatchObject({ is: "round", round: 1 });
    const left = changedInView(whole, { route: "left", destination: "pull-request" }, "The orchestrator reads the diff.", TODAY);
    expect(routeRows(left)?.left).toEqual({ judged: null });
    expect(stepOwed(standingOf(left))).toEqual({ is: "route", built: false });
    const judged = judgedRoutingText(left, { route: "inspection", grounds: "One file of copy.", look: null }, null, TODAY);
    expect(routeRows(judged)?.left?.judged).not.toBeNull();
    const inspection = changedInView(judged, { route: "inspection", destination: "pull-request" }, "The person reads the copy.", TODAY);
    expect([routeRows(inspection)?.left, inspection.includes("```iadd\nroute:")]).toEqual([null, false]);
    expect(stepOwed(standingOf(inspection))).toEqual({ is: "gate", round: 0, head: HEAD, check: "broad gate" });
  });
});

describe("a fix pass after a settlement (#538, with S17)", () => {
  const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
  /** Round 1 after its settlement deferred finding 1 and the fix pass closed finding 2 `fixed`. */
  const left = (close: string): Standing["rounds"] => [round(1, closedRecord(1, `${A} against main`, { 1: "deferred decision 4", 2: close }))];

  it("owes the gate and the inspection, naming the finding left to fix alone and not the one deferred, and no round, where the pass is small by count; and the round where the pass is over the bound or the settlement rejected a finding, whatever the count (S17)", () => {
    const rounds = left(`fixed ${B}`);
    const small = { ...NOTHING, rounds, count: SMALL, changed: ["feature.txt", `${DIRECTORY}/decisions.md`, `${DIRECTORY}/trail/rounds/round-1.md`] };
    expect(stepOwed(small)).toEqual({ is: "gate", round: 1, head: HEAD, check: "broad gate" });
    const gated = { ...small, gateCommit: HEAD, inspected: HEAD };
    expect(stepOwed(gated)).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: ["round-1#2"] });
    expect(stepOwed({ ...gated, verdicts: [verdict("cleared", HEAD, ["round-1#2"])], clearedCommit: HEAD, verdictCommit: HEAD, sinceCleared: [] })).toEqual({ is: "cleared", round: 1, at: HEAD });
    // Over the bound the pass owes the round, which is round 2 as after any round.
    expect(stepOwed({ ...small, count: OVER })).toEqual(verifying);
    expect(stepOwed({ ...small, count: null })).toEqual(verifying);
    // The settlement's `reject` closes a finding `rejected`, which owes the round whatever the count.
    expect(stepOwed({ ...small, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: "rejected", 2: `fixed ${B}` }))] })).toEqual(verifying);
  });
});

describe("a hand resolution after a settlement (#538 scenario 19, with #536's H3)", () => {
  const stage = (kind: ChainStage["kind"], round: number): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
  const RUN = { judged: false, first: false, settles: true, earlier: 0 };
  const EDITED = { merge: B, paths: ["src/a.ts"], why: null };
  const UNREAD = { merge: B, paths: [], why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" };
  /** The records of round `at` after its settlement closed every open finding `deferred`, as the settlement of a round past the ceiling leaves them. */
  const settledAt = (at: number): Standing["rounds"] => [round(at, closedRecord(at, `${A} against main`, { 1: "deferred decision 4", 2: "deferred decision 4" }))];
  const settlement = (at: number): Settlement => ({ id: 4, round: at, settled: [{ finding: 1, settles: "defer", grounds: "No policy settles it." }, { finding: 2, settles: "defer", grounds: "No policy settles it." }] });

  it("owes a verifying round after the last round's settlement, at the ceiling and past it, where a merge's resolution changed a path outside the work item's directory or cannot be read, and the broad gate where none did", () => {
    for (const at of [ROUNDS_CEILING, ROUNDS_CEILING + 1]) {
      const rounds = settledAt(at);
      // The settlement's own commit changes the work item's directory alone, so the broad gate follows it.
      expect(stepOwed({ ...NOTHING, rounds, changed: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/trail/rounds/round-${String(at)}.md`] }), String(at)).toEqual({ is: "gate", round: at, head: HEAD, check: "broad gate" });
      // A merge git made, whose resolution holds nothing of a party's, owes no round.
      expect(stepOwed({ ...NOTHING, rounds }), String(at)).toEqual({ is: "gate", round: at, head: HEAD, check: "broad gate" });
      for (const resolved of [[EDITED], [UNREAD]]) {
        expect(stepOwed({ ...NOTHING, rounds, resolved }), JSON.stringify(resolved)).toEqual({ is: "round", round: at + 1, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A });
      }
    }
  });

  it("counts the round the resolution owes toward the ceiling: it is settled once it leaves a finding open, whichever round it is, and the pass and the judgment are not owed once that settlement stands (the values it offers stand in chain-settlement.test.ts)", () => {
    const stages = (at: number): ChainStage[] => [stage("round", at)];
    // The round after round 5's settlement is the ceiling's, and the round after the ceiling's settlement is past it.
    for (const at of [ROUNDS_CEILING, ROUNDS_CEILING + 1]) {
      const owed = stepOwed({ ...NOTHING, rounds: settledAt(at - 1), resolved: [EDITED] });
      expect(owed, String(at)).toMatchObject({ is: "round", round: at });
      const records = { planning: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [settlement(at - 1)], shoulds: [], weighings: [], atThird: [] };
      // The round the resolution owed leaves a finding open, and no settlement of its own round stands.
      expect(gateBefore({ round: at, open: [1] }, stages(at), ROUNDS_CEILING, RUN, records), String(at)).toBe("settlement");
      // Once that settlement stands, the pass and the judgment are not owed.
      expect(gateBefore({ round: at, open: [1] }, stages(at), ROUNDS_CEILING, RUN, { ...records, settlements: [...records.settlements, settlement(at)] }), String(at)).toBe("none");
    }
  });
});

describe("the units a fix pass's open findings recur in (#543)", () => {
  const TARGET = `${A} against main`;
  /** A round's record whose findings are numbered as given, each finding given a line beside its own, and each given a verdict closed. */
  const record = (number: number, findings: number[], lines: Record<number, string> = {}, verdicts: Record<number, string> = {}): ReturnType<typeof round> => {
    // The findings stand in the order given, which a case gives out of their numbers' order.
    let text = roundRecord(HEADING(number), TARGET, findings);
    for (const [finding, verdict] of Object.entries(verdicts)) text = text.replace(`finding ${finding} leaves a sentence with no end.\n`, `finding ${finding} leaves a sentence with no end.\n${closeBlock(verdict)}`);
    for (const [finding, line] of Object.entries(lines)) text = text.replace(`evidence: read \`feature.txt:${finding}\``, `evidence: read \`feature.txt:${finding}\`\n${line}`);
    return round(number, text);
  };
  const ROUND_1 = record(1, [2, 4], {}, { 2: `fixed ${B}`, 4: `fixed ${B}` });

  it("gives an open finding whose recurs line names an earlier finding that finding as its unit's earlier one, and one with no such line nothing, a regression line alone among them (S1, S3)", () => {
    expect(recurrencesOf([ROUND_1, record(2, [1, 2], { 1: "recurs: round-1#4" })], 2, [1, 2])).toEqual([{ finding: 1, earlier: ["round-1#4"], unread: null }]);
    // The proofer judged the regression to stand in another unit, or the record predates the line.
    expect(recurrencesOf([ROUND_1, record(2, [1], { 1: "regression: round-1#4" })], 2, [1])).toEqual([]);
    expect(recurrencesOf([ROUND_1, record(2, [1])], 2, [1])).toEqual([]);
    expect(recurrencesOf([ROUND_1], 1, [2, 4])).toEqual([]);
  });

  it("follows each earlier finding's own recurs line back, whatever its close, and names the unit's findings oldest first (S2)", () => {
    const rounds = [ROUND_1, record(2, [3], { 3: "regression: round-1#4\nrecurs: round-1#4" }, { 3: "rejected" }), record(3, [1], { 1: "regression: round-2#3\nrecurs: round-2#3" })];
    expect(recurrencesOf(rounds, 3, [1])).toEqual([{ finding: 1, earlier: ["round-1#4", "round-2#3"], unread: null }]);
  });

  it("names each open finding that recurs in the order of their numbers, two in one unit each with its earlier findings, and no finding the settlement closed, while an earlier finding counts whatever its close (S10, S11)", () => {
    const rounds = [ROUND_1, record(2, [3], { 3: "recurs: round-1#4" }, { 3: "deferred #9" }), record(3, [4, 1, 2], { 4: "recurs: round-2#3", 1: "recurs: round-2#3", 2: "recurs: round-1#2" }, { 2: "rejected" })];
    expect(recurrencesOf(rounds, 3, [1, 4])).toEqual([
      { finding: 1, earlier: ["round-1#4", "round-2#3"], unread: null },
      { finding: 4, earlier: ["round-1#4", "round-2#3"], unread: null },
    ]);
  });

  it("stops a chain at a line that names no finding an earlier record holds, a round not earlier than the line's own, or a round no record holds, and still names the finding with the earlier findings reached before it (S5)", () => {
    // Another finding of the line's own round is no earlier finding (`at < from`). This stands before the self-reference arm below, which loops where that guard is gone.
    expect(recurrencesOf([ROUND_1, record(2, [1, 2], { 1: "recurs: round-2#2" })], 2, [1, 2])).toEqual([{ finding: 1, earlier: [], unread: "round-2#2" }]);
    // An earlier record committed outside the daemon's writer that names a later round stops the chain at that line, since each step lowers the bound (`from = at`). This stands before the cycle below, which loops where that step is gone.
    expect(recurrencesOf([record(1, [4], { 4: "recurs: round-2#5" }), record(2, [3, 5], { 3: "recurs: round-1#4" }), record(3, [1], { 1: "recurs: round-2#3" })], 3, [1])).toEqual([{ finding: 1, earlier: ["round-1#4", "round-2#3"], unread: "round-2#5" }]);
    // Two earlier records that name each other end the chain at the second visit.
    expect(recurrencesOf([record(1, [4], { 4: "recurs: round-2#3" }), record(2, [3], { 3: "recurs: round-1#4" }), record(3, [1], { 1: "recurs: round-2#3" })], 3, [1])).toEqual([{ finding: 1, earlier: ["round-1#4", "round-2#3"], unread: "round-2#3" }]);
    for (const [line, unread] of [["recurs: round-1#9", "round-1#9"], ["recurs: round-2#1", "round-2#1"], ["recurs: round-5#1", "round-5#1"]] as const) {
      expect(recurrencesOf([ROUND_1, record(2, [1], { 1: line })], 2, [1]), line).toEqual([{ finding: 1, earlier: [], unread }]);
    }
    // Round 2 was never written, and round 3's earlier finding names a finding of round 1 that record does not hold.
    expect(recurrencesOf([ROUND_1, record(3, [3], { 3: "recurs: round-2#1" })], 3, [3])).toEqual([{ finding: 3, earlier: [], unread: "round-2#1" }]);
    expect(recurrencesOf([ROUND_1, record(2, [3], { 3: "recurs: round-1#7" }), record(3, [1], { 1: "recurs: round-2#3" })], 3, [1])).toEqual([{ finding: 1, earlier: ["round-2#3"], unread: "round-1#7" }]);
  });

  const DIRECTORY_GIVEN = { round: 2, worktree: "/repos/owlery-wt-2", directory: DIRECTORY, reversals: [], drafts: [], runs: { directory: DIRECTORY, since: { commit: HEAD, stage: null }, runs: [], unread: [], tests: null, fast: null } };

  it("has the fix pass's prompt name each such finding, its unit's earlier findings oldest first, how many findings the unit holds, that the pass owes the unit's whole class and the section of fix-pass.md that says how, below the open findings (S1, H2)", () => {
    const recurring = recurrencesOf([ROUND_1, record(2, [3], { 3: "recurs: round-1#4" }), record(3, [1, 2, 5], { 1: "recurs: round-2#3", 5: "recurs: round-1#9" })], 3, [1, 2, 5]);
    const lines = fixPassPrompt({ ...DIRECTORY_GIVEN, round: 3, open: [1, 2, 5], recurring }).shown.split("\n");
    // The line of the section that holds each fix to its class stands between the open findings and the recurring ones (S5 of #700's first work item).
    expect(lines.slice(3, 8)).toEqual([
      "- Its open findings: 1, 2 and 5",
      `- For each fix you make, the pass owes, by \`skills/implement/fix-pass.md\` *${FIX_CLASS_SECTION}*, the list of what a replaced mechanism handled, the case that opens a race's window, and the close of each surviving mutant, each where you judge that the fix replaces a mechanism, fixes a race or leaves a mutant that survives`,
      `- The open findings whose \`recurs:\` line says they stand in a function or a method an earlier finding of the work item named. For each, the pass owes the unit's whole class, and not the coordinate the finding names, by \`skills/implement/fix-pass.md\` *${RECURRING_UNIT_SECTION}*:`,
      "  - finding 1: the unit's earlier findings are `round-1#4` and `round-2#3`, so the unit holds 3 findings",
      "  - finding 5: the unit's earlier findings the records hold: none. Its chain stops at `round-1#9`, which no earlier record holds, so the records show 1 of the unit's findings",
    ]);
    expect(fixPassPrompt({ ...DIRECTORY_GIVEN, open: [1], recurring: [{ finding: 1, earlier: ["round-1#4"], unread: null }] }).shown).toContain("\n  - finding 1: the unit's earlier finding is `round-1#4`, so the unit holds 2 findings\n- The decisions and the answers to hold to:");
  });

  it("gives a fix pass whose open findings carry no recurs line the prompt it gave before, line for line (S4)", () => {
    const before = fixPassPrompt({ ...DIRECTORY_GIVEN, open: [1, 2] });
    expect(fixPassPrompt({ ...DIRECTORY_GIVEN, open: [1, 2], recurring: recurrencesOf([ROUND_1, record(2, [1, 2], { 1: "regression: round-1#4" })], 2, [1, 2]) })).toEqual(before);
    expect(before.shown).not.toContain("recurs");
  });
});
