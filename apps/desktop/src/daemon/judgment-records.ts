// What each judgment of a work item's chain writes into the work item's
// record of decisions, and the commit that carries it: the orchestrator's
// judgment of convergence, Owlery's decision
// that the rounds are not converging, the weighing of a round's open
// `should` findings, a round's settlement, the orchestrator's fold, and its
// ruling on a stage's questions, with the role a ruling's prompt names and
// the round its stage is listed at. Each function takes the values the
// chain's run holds once the session's answer is read
// (`daemon-chain-run.ts#ChainRunSubject`), and gives the writes in their order, each with the sentence the stage stops with where it is not
// written and whether the writes before it are then taken back, and the files
// and the subject of the commit. None of them writes the record, commits, starts a session or
// reads a file: `record-judgment.ts#recordJudgment` makes each write, the
// commit, each take-back and each throw, in their order.
import { join } from "node:path";
import type { Ask } from "./chain/answers";
import { carriedDecided, carriedHeavy } from "./chain/carried";
import { type FindingChain, unconvergedGrounds } from "./chain/finding-chains";
import { type AskedIn, rulingGrounds } from "./chain/inspector-ruling";
import { ORCHESTRATOR, type Ruling, convergenceDecided, foldDecided } from "./chain/judgments";
import { INSPECTION_RULING_SUBJECT, ROUNDS_FOLDER, roundFile } from "./chain/record-names";
import { putOffSteps, settlementDecided, settlementGrounds, settlementHeavy } from "./chain/settlement";
import { weighingDecided } from "./chain/should-weighing";
import { stageRulingGrounds } from "./chain/stage-rulings";
import type { Settled } from "./chain/step";
import { OWLERY_DECIDES } from "./daemon-chain-stage";
import type { RecordSubject } from "./daemon-record";
import { RECORD_FILE } from "./decision-record";
import { stepLeft } from "./judgment-left";
import type { Finding } from "./round-record";

/** A decision as `daemon-record.ts#RecordSubject.decided` takes it. */
export type DecisionWrite = Parameters<RecordSubject["decided"]>[1];

/** A step left for the person as `daemon-record.ts#RecordSubject.leftStep` takes it. */
export type StepWrite = Parameters<RecordSubject["leftStep"]>[1];

/** One write of a judgment, a decision or a step, with the sentence the stage stops with where it is not written, and whether the writes made before it are then taken back. `found` is the id of the block where the record holds it from an earlier run (`judgment-left.ts`): it is then not written, and no failure takes it back. */
export type JudgmentWrite = ({ is: "decision"; decision: DecisionWrite } | { is: "step"; step: StepWrite }) & { unwritten: string; withdraws: boolean; found?: number };

/** What a judgment writes into the record of decisions, in order, and the commit that carries it. A commit that fails leaves the writes in the record. */
export interface JudgmentRecord {
  writes: JudgmentWrite[];
  /** The files the commit carries. */
  files: readonly [string, ...string[]];
  subject: string;
}

/** The ids of the decisions and the steps of a judgment's writes: those `daemon-record.ts#RecordSubject.withdrawn` takes back, or, with those an earlier run wrote, each block of the judgment. */
export interface Written {
  decisions: number[];
  steps: number[];
}

/** The subject of the commit of each judgment after a round, which `chain/record-names.ts#isRecordSubject` reads as a commit of the records alone. */
function afterRoundSubject(round: number): string {
  return `chore: record the orchestrator's judgment after round ${String(round)}`;
}

/** The subject of the commit of a ruling on a build's questions, during the build of the phase. */
function duringBuildSubject(phase: number): string {
  return `chore: record the orchestrator's judgment during the build of phase ${String(phase)}`;
}

/** The orchestrator's judgment of convergence after the round, as `chain/judgments.ts#convergenceOf` read it: a decision of the kind `route` by `orchestrator`. */
export function convergenceRecord(directory: string, round: number, judged: { converging: boolean; grounds: string }): JudgmentRecord {
  return {
    writes: [{ is: "decision", decision: { kind: "route", says: convergenceDecided(round, judged.converging), grounds: judged.grounds, by: ORCHESTRATOR.role }, unwritten: "its judgment was not written into the work item's record of decisions", withdraws: false }],
    files: [join(directory, RECORD_FILE)],
    subject: afterRoundSubject(round),
  };
}

/** Owlery's decision that the rounds are not converging after the round, where open findings of it stand at a chain's third finding: the sentence of the orchestrator's `no`, with each such chain as its grounds, by `owlery`, under the judgments' subject. Where its commit fails, the next start reads it from the worktree's record and goes on to the settlement, whose commit carries it. */
export function unconvergedRecord(directory: string, round: number, chains: readonly FindingChain[]): JudgmentRecord {
  return {
    writes: [{ is: "decision", decision: { kind: "route", says: convergenceDecided(round, false), grounds: unconvergedGrounds(round, chains), by: OWLERY_DECIDES }, unwritten: "Owlery's decision that the review rounds are not converging was not written into the work item's record of decisions", withdraws: false }],
    files: [join(directory, RECORD_FILE)],
    subject: afterRoundSubject(round),
  };
}

/** What a round's settlement or weighing is made of: the round, the findings settled and who settled them, the round's findings as its record holds them, the work item's directory and its folder from the worktree's top, the work item's branch, and the short id of the blob the round's record has at the branch's head (`commit-reads.ts#blobIdAt`), with which the decision's grounds open; and in `left`, where it is given, the text of the record of decisions, null where none stands, with the id of the judgment's decision where the record holds it from an earlier run. */
export interface SettlementGiven {
  directory: string;
  inside: string;
  round: number;
  settled: readonly Settled[];
  by: string;
  findings: readonly Pick<Finding, "number" | "heading">[];
  branch: string;
  blob: string;
  left?: { text: string | null; decision: number | null };
}

/**
 * A round's settlement: one decision of the kind `route` made by `by`, with
 * each finding's value and grounds and the `heavy:` line of the deferred
 * ones; then, for the findings settled `follow-up`, the step that files an
 * issue for each and the step that keeps in the work item's list those that
 * cost a convenience (`chain/settlement.ts#putOffSteps`), each where it names a
 * finding, made by `owlery`, and each taking back what this judgment wrote before it
 * where it is not written. The commit carries the round's record, which
 * takes the close blocks, and the record of decisions, under the
 * judgments' subject. The decision `left` names, and each step for the same findings its
 * text holds, are marked `found`.
 */
export function settlementRecord(given: SettlementGiven): JudgmentRecord {
  return closingRecord(given, { says: settlementDecided(given.round, given.settled), grounds: settlementGrounds(given.round, given.settled, given.blob), heavy: settlementHeavy(given.round, given.settled) }, "its settlement was not written into the work item's record of decisions");
}

/** The weighing of a round's open `should` findings: as `settlementRecord` gives a settlement, with the sentence of a weighing (`chain/should-weighing.ts#weighingDecided`) and no `heavy:` line, since it defers no finding under a heavy decision. */
export function weighingRecord(given: SettlementGiven): JudgmentRecord {
  return closingRecord(given, { says: weighingDecided(given.round, given.settled), grounds: settlementGrounds(given.round, given.settled, given.blob) }, "its weighing was not written into the work item's record of decisions");
}

/** The record of a judgment that closes findings of the round's record: its decision, then the steps for the findings it puts off, and the commit of the round's record and the record of decisions. */
function closingRecord(given: SettlementGiven, decision: Pick<DecisionWrite, "says" | "grounds" | "heavy">, unwritten: string): JudgmentRecord {
  const { directory, inside, round, settled, by, findings, branch, left } = given;
  const { files, keeps } = putOffSteps(round, settled, findings, join(inside, ROUNDS_FOLDER, roundFile(round)), branch);
  const foundDecision = left?.decision ?? null;
  const steps = [
    { step: files, called: "the step that files the follow-up issues" },
    { step: keeps, called: "the step that keeps the findings that cost a convenience" },
  ].flatMap(({ step, called }): JudgmentWrite[] => {
    if (step === null) return [];
    const found = stepLeft(left?.text ?? null, step, foundDecision);
    return [{ is: "step", step: { ...step, by: OWLERY_DECIDES }, unwritten: `${called} was not written into the work item's record of decisions`, withdraws: true, ...(found === null ? {} : { found }) }];
  });
  return {
    writes: [{ is: "decision", decision: { kind: "route", ...decision, by }, unwritten, withdraws: false, ...(foundDecision === null ? {} : { found: foundDecision }) }, ...steps],
    files: [join(directory, ROUNDS_FOLDER, roundFile(round)), join(directory, RECORD_FILE)],
    subject: afterRoundSubject(round),
  };
}

/** The orchestrator's fold of the round's open findings, as `chain/judgments.ts#foldOf` read it: a decision of the kind `fold` by `orchestrator`. */
export function foldRecord(directory: string, round: number, folded: { findings: readonly number[]; grounds: string }): JudgmentRecord {
  return {
    writes: [{ is: "decision", decision: { kind: "fold", says: foldDecided(round, folded.findings), grounds: folded.grounds, by: ORCHESTRATOR.role }, unwritten: "its fold was not written into the work item's record of decisions", withdraws: false }],
    files: [join(directory, RECORD_FILE)],
    subject: afterRoundSubject(round),
  };
}

/** The stage whose answer asked the questions a ruling rules on: a build, a round, a fix pass, the pass of a batch of line comments among them, or the inspection. */
export type Asker = "build" | "round" | "fix-pass" | "inspection";

/** The role of the asking stage, which the ruling's prompt names, and the round the ruling's stage is listed at: round 0 for a build's, since no round has run, whose round is the phase. */
export function rulingStage(asked: Asker, round: number): { by: "proofer" | "crafter" | "inspector"; round: number } {
  return { by: asked === "round" ? "proofer" : asked === "inspection" ? "inspector" : "crafter", round: asked === "build" ? 0 : round };
}

/**
 * The orchestrator's ruling on the questions a stage asked, as
 * `chain/judgments.ts#rulingsOf` read it: for each ruling in order, a step
 * left for the person, the carried question's decision of the kind `route`
 * with `chain/carried.ts#carriedHeavy`'s line for a `defer`, or a decision of
 * the ruling's kind with its `heavy:` line, each by `orchestrator`, and none
 * taken back where a later one is not written. `question` is given for an
 * inspector's question, the run of the inspection that asked it and the blob
 * of `inspection.md`, and each ruling's grounds then open with them (`chain/inspector-ruling.ts#rulingGrounds`).
 * A question of `asks` that the record of decisions holds as a stage's gives
 * its `id`, and the grounds of its ruling open with that
 * (`chain/stage-rulings.ts#stageRulingGrounds`). The commit's subject is the
 * judgment during the build of the phase for a build's questions,
 * `INSPECTION_RULING_SUBJECT` for an inspector's, and the judgment after the
 * round otherwise. No rulings give the commit alone, which carries a ruling
 * an earlier run wrote and did not commit. Where the commit fails, an
 * inspector's question stays owed its ruling, and the next run finds the one
 * written and commits it, and so does a stage's question the record holds
 * (`daemon-ruling.ts#runOwedRuling`).
 */
export function rulingRecord(directory: string, asked: Asker, round: number, rulings: readonly Ruling[], asks: readonly (Pick<Ask, "asks"> & { id?: number })[], question?: AskedIn): JudgmentRecord {
  const unwritten = "its rulings were not written into the work item's record of decisions";
  const grounds = (ruling: Ruling): string => {
    if (question !== undefined) return rulingGrounds(question, ruling.grounds);
    const id = asks[ruling.question - 1]?.id;
    return id === undefined ? ruling.grounds : stageRulingGrounds(id, ruling.grounds);
  };
  const writes = rulings.map((ruling): JudgmentWrite => {
    if (ruling.is === "step") return { is: "step", step: { does: ruling.does, how: ruling.how, grounds: grounds(ruling), by: ORCHESTRATOR.role }, unwritten, withdraws: false };
    if (ruling.is === "defer") return { is: "decision", decision: { kind: "route", says: carriedDecided(asks[ruling.question - 1]?.asks ?? ""), grounds: grounds(ruling), heavy: carriedHeavy(), by: ORCHESTRATOR.role }, unwritten, withdraws: false };
    return { is: "decision", decision: { kind: ruling.is, says: ruling.decided, grounds: grounds(ruling), heavy: ruling.heavy, by: ORCHESTRATOR.role }, unwritten, withdraws: false };
  });
  return {
    writes,
    files: [join(directory, RECORD_FILE)],
    subject: asked === "inspection" ? INSPECTION_RULING_SUBJECT : asked === "build" ? duringBuildSubject(round) : afterRoundSubject(round),
  };
}
