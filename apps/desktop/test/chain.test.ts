// layer: pty
// A work item's chain: the step it owes, what it reads of a stage's answer,
// the prompts and records it writes, and the chain the daemon runs from
// `Daemon#startChain`, which each case calls through its client, where it
// fails, is refused or starts again from the records. The judgments, the
// broad gate, the inspection and the pull request stage stand in
// `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts`
// and `chain-pull-request.test.ts`. Every session runs on the fake adapter,
// on a temporary repository, the gate's command is a stand-in the case
// names, and no case starts an agent.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeAdapter, fakeAdapter } from "../src/daemon/adapters/fake";
import {
  BASE_NAMED_IN_A_PANE,
  CHAIN_STAGES_KEPT,
  type ChainBase,
  ChainStop,
  PARKED_SAYS,
  PROMPT_DIFF_CHARS,
  ROUNDS_CEILING,
  ROUTE_CHANGE_SUBJECT,
  type Standing,
  asksOf,
  heavyUnreadSays,
  ignoredSentSays,
  leftStepsOf,
  undecidedCeilingSays,
  buildPrompt,
  HEAVY_RUNS_NAMED,
  type HeavyRuns,
  heavyRunsLines,
  isRecordSubject,
  chainRead,
  cutNotResumedSays,
  paneWorksSays,
  cutStageRuns,
  changedInView,
  chainStoppedSays,
  convergenceOf,
  convergencePrompt,
  type Fold,
  fixPassPrompt,
  foldDecided,
  foldOf,
  foldPrompt,
  foldsOf,
  frameFoot,
  fixPassRecord,
  framePrompt,
  framedSays,
  gateBefore,
  isChain,
  passedBefore,
  promptText,
  pullRequestCarriesSays,
  pullRequestOpenSays,
  readRefusals,
  reframePrompt,
  reframeSubject,
  refusalsText,
  roundPrompt,
  roundBase,
  roundRecordOf,
  routingText,
  rulingPrompt,
  rulingsOf,
  runningSays,
  routeJudgmentOf,
  routePrompt,
  judgedRoutingText,
  modelQuestions,
  JUDGED_ROWS,
  ROUTE_HISTORY_ITEMS,
  routeHistory,
  routeJudgedSays,
  stageName,
  inspectionPrompt,
  clearedSays,
  type RouteAnswer,
  reviewedSays,
  routeAnswerOf,
  routeQuestions,
  stepOwed,
  stoppedSays,
  TAKES_NO_UNMERGED_WORK,
  takenWorkSays,
  undecidedAsk,
  unplannedSays,
  withheldSays,
  notRestartedSays,
  type WrittenChain,
} from "../src/daemon/chain";
import type { MachineReader } from "../src/daemon/machine";
import { type DecisionBlock, declaredBranch, routeRows, routingAnswer, withBatchQuestion, withDecision, withNoBatch, withQuestion } from "../src/daemon/decision-record";
import { readRoundRecord } from "../src/daemon/round-record";
import type { Verdict } from "../src/daemon/inspection-records";
import { type Chain, type ChainStage, type DestinationChoice, DESTINATION_LABELS, type LedgerEntry, ROUTE_OPTIONS, type RouteName } from "../src/shared/protocol";
import { A, B, type Cleanups, DIRECTORY, asksFold, builds, foldBlock, crafterRouting, framedFiles, framedForBuild, phaseOf, phaseRecord, planOf, HEADING, NAME, NOW, TODAY, TRAILER, askBlock, clean, client, closeBlock, closeFinding, closedRecord, commitAll, commitFix, commitsAfterMain, convergenceBlock, fixes, gateRecord, givenFix, givenInspection, givenQuestions, givenRound, head, heldGit, inspectionRecord, judges, leavesBlock, noted, proofs, roles, round, roundRecord, rulingBlock, runSection, stageWorld, standing, status, withOwleryLines, write } from "./chain-run";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { branchOf, git, temporaryRepository, traced, writeStore } from "./repositories";
import { type Lists, buildStage, fixPassStage, frameMarkOf, recordBuild, recordFrame, reframeStage, runsSince } from "../src/daemon/stage-records";
import { runListing } from "../src/daemon/gate";
import { shellQuote } from "../src/daemon/hooks";
import { requestBatch } from "../src/shared/batch";
import { world } from "./worlds";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const HEAD = "c".repeat(40);
/** The top of the work item's worktree, which a stage's prompt names by its absolute path. */
const WORKTREE = "/repos/owlery-wt-2";

const NOTHING: Standing = { rounds: [], openQuestion: false, reversals: [], head: HEAD, base: "main", changed: [], directory: DIRECTORY, gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], built: false };
/** A verdict block as the order reads one. */
function verdict(is: Verdict["is"], commit = A): Verdict {
  return { target: `${commit} against main`, commit, base: "main", is, says: is === "cleared" ? null : "The changelog names a file the tree does not hold.", builtBy: ["the session"], inspectedBy: "s-2", model: "fake", rules: "owlery 0.0.2", workflow: "owl-chain", inspector: "owl-chain", line: 12, end: 19 };
}

const REVERSAL = { id: 3, decided: "Start from main.", message: "Start from the release branch." };

/** The heavy runs of a work item whose records root names neither a heavy command's input nor a listing, since the branch left its base at `HEAD`. */
const NO_RUNS: HeavyRuns = { directory: DIRECTORY, since: { commit: HEAD, stage: null }, runs: [], unread: [], tests: null };
/** The block a prompt ends with for `NO_RUNS`. */
const NO_RUNS_LINES = [
  `Heavy runs since \`${HEAD.slice(0, 8)}\`, where the branch left its base:`,
  "- `Check inputs` of `agentory/config.json` names the input of no heavy command.",
  "",
  "No command lists the test files that read given paths: `Tests reading paths` of `agentory/config.json` names none.",
  "",
];
/** The base a chain reads a branch against, as a commit, the way the daemon reads a work item's base commit. */
const baseAt = (commit: string): ChainBase => ({ named: commit, commit, reads: commit, branch: null });
/** A runner of the listing for a stage whose records root names no listing: a call of it fails the case. */
const NO_LISTING: Lists = () => Promise.reject(new Error("the stage ran a listing its records root names none of"));

describe("the step a chain owes", () => {
  it("is round 1, on the branch against its base, where no round record stands", () => {
    expect(stepOwed(NOTHING)).toEqual({ is: "round", round: 1, target: `${HEAD} against main`, from: null });
    expect(stepOwed({ ...NOTHING, base: A })).toEqual({ is: "round", round: 1, target: `${HEAD} against ${A}`, from: null });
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

  it("is a verifying round on the commits after the last target where the last record holds a fixed or a rejected finding, or a commit after its target changed a path outside the work item's directory", () => {
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    expect(stepOwed({ ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))] })).toEqual(verifying);
    expect(stepOwed({ ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: "rejected" }))] })).toEqual(verifying);
    const none = [round(1, closedRecord(1, `${A} against main`, {}))];
    expect(stepOwed({ ...NOTHING, rounds: none, changed: [`${DIRECTORY}/trail/rounds/round-1.md`, "src/a.ts"] })).toEqual(verifying);
    // A folder whose name opens with the directory's is outside it.
    expect(stepOwed({ ...NOTHING, rounds: none, changed: [`${DIRECTORY}-other/routing.md`] })).toEqual(verifying);
    // The round's number follows the last record's, and its range opens at that record's target as written.
    const second = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` })), round(4, closedRecord(4, `${B.slice(0, 7)}, fixes ${A}..${B}`, { 2: "rejected" }))];
    expect(stepOwed({ ...NOTHING, rounds: second })).toEqual({ is: "round", round: 5, target: `${HEAD}, fixes ${B.slice(0, 7)}..${HEAD}`, from: B.slice(0, 7) });
  });

  const SETTLED = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` })), round(2, closedRecord(2, `${B}, fixes ${A}..${B}`, {}, ["round-1#1"]))];
  const CLOSING = [`${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/inspection.md`, `${DIRECTORY}/trail/refusals.md`];

  it("is the broad gate, on the branch's head, where the last record holds no finding to answer, every commit after its target changed the work item's directory alone, and the gate does not hold at the head: no run stands, or a path of the gate's input that is no closing record differs between the gate's commit and the head", () => {
    const gate = { is: "gate", round: 2, head: HEAD };
    expect(stepOwed({ ...NOTHING, rounds: SETTLED })).toEqual(gate);
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, changed: [`${DIRECTORY}/trail/rounds/round-2.md`, `${DIRECTORY}/decisions.md`] })).toEqual(gate);
    // A deferred finding owes the next round nothing.
    expect(stepOwed({ ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: "deferred #12" }))] })).toEqual({ is: "gate", round: 1, head: HEAD });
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
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, droppedSinceGate: ["shared.txt"], verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: ["shared.txt"] })).toEqual(gate);
  });

  it("is the inspection, on the gate's commit where only the closing records follow it, where the gate holds at the head and the newest verdict block is no inspection of that commit: no verdict stands, the newest reads withheld or undecided, or it clears another commit, and the run is one more than the verdicts that stand", () => {
    const inspection = { is: "inspection", round: 2, commit: HEAD, run: 1 };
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

  it("is cleared at the gate's commit where the gate holds at the head and the newest verdict block clears that commit", () => {
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld"), verdict("cleared", A)], clearedCommit: A })).toEqual({ is: "cleared", round: 2, at: A });
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD, verdicts: [verdict("cleared", HEAD)], clearedCommit: HEAD })).toEqual({ is: "cleared", round: 2, at: HEAD });
  });

  it("is cleared at the commit the newest verdict block clears where the gate holds at a later commit, a merge of the base's, and no path that is no closing record lapsed the inspection between the cleared commit and the head, and is the inspection on the gate's commit where one did", () => {
    const kept = { ...NOTHING, rounds: SETTLED, gateCommit: HEAD, inspected: HEAD, verdicts: [verdict("cleared", A)], clearedCommit: A };
    expect(stepOwed({ ...kept, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: A });
    expect(stepOwed({ ...kept, sinceCleared: CLOSING })).toEqual({ is: "cleared", round: 2, at: A });
    for (const path of ["feature.txt", `${DIRECTORY}/decisions.md`, `${DIRECTORY}-other/inspection.md`]) expect(stepOwed({ ...kept, sinceCleared: [...CLOSING, path] }), path).toEqual({ is: "inspection", round: 2, commit: HEAD, run: 2 });
    // Under `Review` `straight to the PR` too.
    expect(stepOwed({ ...kept, review: "straight to the PR", sinceCleared: [] })).toEqual({ is: "cleared", round: 0, at: A });
  });

  it("owes the inspection and no gate on a commit after the gate's that changed no path of the gate's input, and names that commit, and owes the gate where a commit changed one: a decision committed after a cleared commit is read by the inspector, a source file by the gate first, and a closing record is never input (S1, S2, S7)", () => {
    // S1: the gate passed at A and was cleared there; a decision's commit, B, changed no path of the input, so the inspection is owed on B as the next run, and `cleared` names B once its verdict clears it.
    const decided = { ...NOTHING, rounds: SETTLED, gateCommit: A, inspected: B, sinceGate: [], verdicts: [verdict("cleared", A)], clearedCommit: A, sinceCleared: [`${DIRECTORY}/decisions.md`] };
    expect(stepOwed(decided)).toEqual({ is: "inspection", round: 2, commit: B, run: 2 });
    expect(stepOwed({ ...decided, verdicts: [verdict("cleared", A), verdict("cleared", B)], clearedCommit: B, sinceCleared: [] })).toEqual({ is: "cleared", round: 2, at: B });
    // S2: the same head where the commit changed a path of the input owes the gate, whatever inspection stands.
    expect(stepOwed({ ...decided, sinceGate: ["src/a.ts"] })).toEqual({ is: "gate", round: 2, head: HEAD });
    // S7: a declaration that names the records root selects the gate's own record, which the gate holds across.
    expect(stepOwed({ ...decided, sinceGate: [`${DIRECTORY}/trail/gate.md`] })).toEqual({ is: "inspection", round: 2, commit: B, run: 2 });
    // An inspection that stands is not read where no run of the gate does.
    expect(stepOwed({ ...NOTHING, rounds: SETTLED, verdicts: [verdict("cleared", A)], clearedCommit: A })).toEqual({ is: "gate", round: 2, head: HEAD });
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
    expect(stepOwed(alone)).toEqual({ is: "gate", round: 0, head: HEAD });
    // A record that would owe a fix pass or a verifying round, a reversal and a change outside the directory are no step of this route.
    const open = [round(1, closedRecord(1, `${A} against main`, { 1: null }))];
    for (const more of [{ rounds: open }, { rounds: SETTLED, changed: ["feature.txt"] }, { reversals: [REVERSAL] }]) expect(stepOwed({ ...alone, ...more })).toEqual({ is: "gate", round: 0, head: HEAD });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: ["feature.txt"] })).toEqual({ is: "gate", round: 0, head: HEAD });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING })).toEqual({ is: "inspection", round: 0, commit: A, run: 1 });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("withheld")] })).toEqual({ is: "inspection", round: 0, commit: A, run: 2 });
    expect(stepOwed({ ...alone, gateCommit: A, inspected: A, sinceGate: CLOSING, verdicts: [verdict("cleared", A)], clearedCommit: A })).toEqual({ is: "cleared", round: 0, at: A });
    expect(stepOwed({ ...alone, rounds: open, openQuestion: true })).toEqual({ is: "parked" });
  });

  it("follows the review alone under `Inspection` `none`: the rounds and fix passes are owed as under the whole chain, and where the whole chain would owe the gate the step is `reviewed` with the last round, whatever gate's run or verdict stands", () => {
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
    expect(stepOwed({ ...alone, left: judgment(null), built: false })).toEqual({ is: "gate", round: 0, head: HEAD });
    expect(stepOwed({ ...alone, left: judgment(A), built: true })).toEqual({ is: "gate", round: 0, head: HEAD });
    expect(stepOwed({ ...NOTHING, left: judgment(null), built: true })).toEqual({ is: "round", round: 1, target: `${HEAD} against main`, from: null });
    // A routing with no block is the person's, or one written before the judgment, and owes what its rows owe.
    expect(stepOwed({ ...alone, built: true })).toEqual({ is: "gate", round: 0, head: HEAD });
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
});

describe("a round's answer", () => {
  const TARGET = `${A} against main`;
  const given = { round: 1, workItem: NAME, target: TARGET, earlier: [] };
  const refused = (answer: string, more: Partial<Parameters<typeof roundRecordOf>[1]> = {}): string => {
    try {
      roundRecordOf(answer, { ...given, ...more });
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("is taken from its first line that opens the record to its end, unchanged, whatever the answer says before it", () => {
    const record = roundRecord(HEADING(1), TARGET, [1, 2]);
    expect(roundRecordOf(record, given)).toBe(record);
    expect(roundRecordOf(`I read the branch.\n\nThe record follows.\n${record}`, given)).toBe(record);
    // The text is the proofer's: a record with no line end at its end is taken with none.
    expect(roundRecordOf(record.trimEnd(), given)).toBe(record.trimEnd());
  });

  it("is refused where it holds no record, and where the record's heading names another round or another directory", () => {
    expect(refused("I found nothing to say.")).toBe(`its answer holds no round record: no line of it reads \`${HEADING(1)}\``);
    expect(refused(roundRecord(HEADING(2), TARGET))).toBe(`its record is headed \`${HEADING(2)}\`, and the round was given \`${HEADING(1)}\``);
    expect(refused(roundRecord("# Review round 1: another-work-item", TARGET))).toBe(`its record is headed \`# Review round 1: another-work-item\`, and the round was given \`${HEADING(1)}\``);
  });

  it("is refused where the reader refuses a line of it, with the line and the reader's reason", () => {
    const record = roundRecord(HEADING(1), TARGET, [1]).replace("severity: must", "severity: must\nseverity: should");
    expect(refused(record)).toMatch(/^the reader refuses line 13 of its record: .*a second `severity:` line: a finding block holds one$/u);
    expect(refused(`${HEADING(1)}\n\nNo block stands here.\n`)).toMatch(/^the reader refuses its record: no round block: /u);
  });

  it("is refused where its target line is another than the one the prompt gave", () => {
    expect(refused(roundRecord(HEADING(1), `${B} against main`))).toBe(`its record's target line reads \`${B} against main\`, and the round was given \`${TARGET}\``);
    // The commit shortened is another text than the prompt's.
    expect(refused(roundRecord(HEADING(1), `${A.slice(0, 7)} against main`))).toContain("and the round was given");
  });

  it("is refused where a finding of it holds a close block", () => {
    expect(refused(closedRecord(1, TARGET, { 1: null, 2: `fixed ${B}` }))).toBe("its record holds a close block under finding 2, and a round writes none: the fix pass closes a finding");
  });

  it("is refused in a verifying round where it names no line for a fixed or a rejected finding of the record before it, and taken where a confirms, a reopens or a regression line names each", () => {
    const before = round(1, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "rejected", 3: "deferred #4" }));
    const target = `${HEAD}, fixes ${A}..${HEAD}`;
    const verifying = { round: 2, target, earlier: [before] };
    expect(refused(roundRecord(HEADING(2), target), verifying)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for findings 1 and 2 of round 1, which the fix pass closed");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1"]), verifying)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 1, which the fix pass closed");
    // A reference to an earlier round's finding of the same number names nothing of the record before this one.
    const third = { round: 3, target, earlier: [round(1, closedRecord(1, TARGET, { 1: "deferred #4", 2: "deferred #4" })), { ...before, round: 2 }] };
    expect(refused(roundRecord(HEADING(3), target, [], ["round-2#1", "round-1#2"]), third)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 2, which the fix pass closed");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-1#2"]), verifying)).toBe("taken");
    const reopening = roundRecord(HEADING(2), target, [1, 2], ["round-1#1"]).replace("evidence: read `feature.txt:2`", "evidence: read `feature.txt:2`\nreopens: round-1#2");
    expect(refused(reopening, verifying)).toBe("taken");
    const regressing = roundRecord(HEADING(2), target, [1], ["round-1#2"]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-1#1");
    expect(refused(regressing, verifying)).toBe("taken");
  });
});

describe("a reference a round's answer makes", () => {
  const TARGET = `${A} against main`;
  const refused = (answer: string, given: Parameters<typeof roundRecordOf>[1]): string => {
    try {
      roundRecordOf(answer, given);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };
  const first = round(1, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "deferred #4" }));
  const target = `${HEAD}, fixes ${A}..${HEAD}`;
  const verifying = { round: 2, workItem: NAME, target, earlier: [first] };

  it("is refused in the first record, which names no earlier round: on a confirms, a reopens and a regression line alike, with the line", () => {
    const given = { round: 1, workItem: NAME, target: TARGET, earlier: [] };
    expect(refused(roundRecord(HEADING(1), TARGET, [], ["round-1#1"]), given)).toBe("its record names `round-1#1` at line 12, and the first record names no earlier round: what it confirms is prose");
    const reopening = roundRecord(HEADING(1), TARGET, [1]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nreopens: round-1#1");
    expect(refused(reopening, given)).toBe("its record names `round-1#1` at line 15, and the first record names no earlier round: what it confirms is prose");
    const regressing = roundRecord(HEADING(1), TARGET, [1]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-2");
    expect(refused(regressing, given)).toBe("its record names `round-2` at line 15, and the first record names no earlier round: what it confirms is prose");
  });

  it("is refused where it names a round that is no earlier record of the work item: the round itself, a later one, and a number no record holds", () => {
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-2#1"]), verifying)).toBe("its record names `round-2#1` at line 17, which is not an earlier record of this work item");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-3#2", "round-1#1"]), verifying)).toBe("its record names `round-3#2` at line 12, which is not an earlier record of this work item");
    // Round 2 was never written: the records before round 4 are those of rounds 1 and 3.
    const fourth = { round: 4, workItem: NAME, target, earlier: [first, { ...first, round: 3 }] };
    expect(refused(roundRecord(HEADING(4), target, [], ["round-3#1", "round-2#1"]), fourth)).toBe("its record names `round-2#1` at line 17, which is not an earlier record of this work item");
    expect(refused(roundRecord(HEADING(4), target, [], ["round-3#1", "round-1#2"]), fourth)).toBe("taken");
  });

  it("is refused where the record it names holds no finding of that number, and taken where a regression line names a record alone", () => {
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-1#9"]), verifying)).toBe("its record names `round-1#9` at line 17, and round-1.md holds no finding 9");
    const regressing = roundRecord(HEADING(2), target, [1], ["round-1#1"]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-1");
    expect(refused(regressing, verifying)).toBe("taken");
    expect(refused(regressing.replace("regression: round-1", "regression: round-1#3"), verifying)).toBe("its record names `round-1#3` at line 15, and round-1.md holds no finding 3");
  });
});

describe("the record a fix pass left", () => {
  const committed = roundRecord(HEADING(1), `${A} against main`, [1, 2]);
  const closing = (text: string, finding: number, verdict: string): string => text.replace(`finding ${String(finding)} leaves a sentence with no end.\n`, `finding ${String(finding)} leaves a sentence with no end.\n${closeBlock(verdict)}`);
  const refused = (before: string, after: string): string => {
    try {
      fixPassRecord(before, after);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "held";
  };

  it("holds where it differs from the committed record by close blocks alone, and names each block's finding and the findings still open", () => {
    const one = fixPassRecord(committed, closing(committed, 1, `fixed ${B}`));
    expect(one.closes.map(({ finding, located, close }) => [finding, located, close.verdict, close.commit, close.located])).toEqual([[1, ["feature.txt"], "fixed", B, []]]);
    expect(one.open).toEqual([2]);
    const both = fixPassRecord(committed, closing(closing(committed, 1, `fixed ${B}`), 2, "rejected"));
    expect(both.closes.map(({ finding, close }) => [finding, close.verdict])).toEqual([[1, "fixed"], [2, "rejected"]]);
    expect(both.open).toEqual([]);
    expect(fixPassRecord(committed, committed)).toEqual({ closes: [], open: [1, 2] });
    // A second pass on the record appends under the finding the first left open, and the first pass's block is no part of what it wrote.
    const first = closing(committed, 1, `fixed ${B}`);
    expect(fixPassRecord(first, closing(first, 2, "deferred #7")).closes.map(({ finding }) => finding)).toEqual([2]);
    // A close block's own location stands beside its finding's.
    const elsewhere = committed.replace("finding 2 leaves a sentence with no end.\n", `finding 2 leaves a sentence with no end.\n\n\`\`\`iadd\nverdict: fixed ${B}\nlocation: \`docs/greeting.md\`, \`src/greet.ts:4\`\nanswer: The greeting's document said otherwise.\n\`\`\`\n`);
    expect(fixPassRecord(committed, elsewhere).closes.map(({ finding, located, close }) => [finding, located, close.located])).toEqual([[2, ["feature.txt"], ["docs/greeting.md", "src/greet.ts"]]]);
  });

  it("holds whatever blank lines stand around an appended block, and with a block appended at the end of a record that ends with no line end", () => {
    const tight = committed.replace("finding 1 leaves a sentence with no end.\n\n", `finding 1 leaves a sentence with no end.\n\`\`\`iadd\nverdict: fixed ${B}\n\`\`\`\n\n`);
    expect(refused(committed, tight)).toBe("held");
    const wide = committed.replace("finding 1 leaves a sentence with no end.\n", `finding 1 leaves a sentence with no end.\n\n\n\`\`\`iadd\nverdict: fixed ${B}\n\`\`\`\n\n`);
    expect(refused(committed, wide)).toBe("held");
    const bare = committed.trimEnd();
    expect(refused(bare, `${bare}\n\n\`\`\`iadd\nverdict: rejected\nanswer: It holds.\n\`\`\`\n`)).toBe("held");
  });

  it("is refused where the pass changed a line of the proofer's, removed one or added one outside a close block", () => {
    const closed = closing(committed, 1, `fixed ${B}`);
    expect(refused(committed, closed.replace("severity: must", "severity: should"))).toBe("the round record it left differs from the committed one at line 12 by more than a close block");
    expect(refused(committed, closed.replace("Why it matters: finding 2 leaves a sentence with no end.\n", ""))).toMatch(/^the round record it left lacks line \d+ of the committed one$/u);
    expect(refused(committed, `${closed}\nThe finding was wrong from the start.\n`)).toMatch(/^the round record it left differs from the committed one at line \d+ by more than a close block$/u);
    // A blank line added away from every close block is a change of the proofer's text.
    expect(refused(committed, closed.replace("## Findings\n", "## Findings\n\n"))).toBe("the round record it left differs from the committed one at line 9 by more than a close block");
    // A close block the committed record already held is the earlier pass's, and this pass changes none of it.
    expect(refused(closed, closed.replace(`verdict: fixed ${B}`, "verdict: rejected"))).toMatch(/differs from the committed one at line \d+ by more than a close block$/u);
  });

  it("is refused where the reader refuses a line of it", () => {
    expect(refused(committed, committed.replace("finding 1 leaves a sentence with no end.\n", "finding 1 leaves a sentence with no end.\n\n```iadd\nverdict: done\n```\n"))).toMatch(/^the reader refuses line 20 of the round record it left: .*a verdict is `fixed <commit>`, `rejected` or `deferred <home>`$/u);
  });
});

describe("a stage's prompt", () => {
  it("gives a round its number, the directory, the heading and the target its record carries, the earlier records, the record of decisions where one stands, the changed paths and their diff", () => {
    const prompt = roundPrompt({ round: 3, worktree: WORKTREE, directory: DIRECTORY, target: `${HEAD}, fixes ${A}..${HEAD}`, earlier: [1, 2], decisions: true, paths: ["src/a.ts", "docs/b.md"], diff: "diff --git a/src/a.ts b/src/a.ts\n" });
    expect(prompt.shown.split("\n")).toEqual([
      `Review round 3 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- Your record's heading: \`${HEADING(3)}\``,
      `- Your record's target line: \`target: ${HEAD}, fixes ${A}..${HEAD}\``,
      `- Earlier round records: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      `Your answer is the round record, whole, from its heading to its end. Owlery writes it unchanged to \`${DIRECTORY}/trail/rounds/round-3.md\` and commits it. Write no file of that worktree: read its files.`,
      "",
      "The reviewed commits changed these paths:",
      "- `src/a.ts`",
      "- `docs/b.md`",
      "",
    ]);
    expect(prompt.diff).toBe("Their diff:\n\ndiff --git a/src/a.ts b/src/a.ts\n");
    expect(promptText(prompt)).toBe(`${prompt.shown}\n${prompt.diff}`);
    const first = roundPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, target: `${HEAD} against main`, earlier: [], decisions: false, paths: [], diff: "" });
    expect(first.shown).toContain("- Earlier round records: none, this is the first round\n\nYour answer");
    expect(first.shown).toContain("The reviewed commits changed no path.\n");
    expect(first.shown).not.toContain("decisions.md");
    expect(promptText(first)).toBe(first.shown);
  });

  it("gives the frame stage the directory, the head and the base, the frame/ folder, the routing and the issue's record, the ask for every kind a sorting rule sorts, each draft an earlier stage left, and each other work item with the work item's base branch, then the rule that no other work item's branch is merged before its squash merge, where it names none too, and no diff (scenario 2 of #52, scenario 7 of #457, scenario S5 of #499)", () => {
    const frame = `${DIRECTORY}/frame`;
    const prompt = framePrompt({ worktree: WORKTREE, directory: DIRECTORY, head: HEAD, base: "main", frame, issue: `${DIRECTORY}/issue.md`, name: "Cleared work", drafts: [`${frame}/design.md`], others: [{ branch: "owlery/other", directory: "agentory/threads/1795388800-other", framed: true }, { branch: "owlery/plain", directory: "agentory/threads/1795388900-plain", framed: false }, { branch: "owlery/bare", directory: null, framed: false }] });
    expect(prompt.shown.split("\n")).toEqual([
      `The frame of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The head: \`${HEAD}\`, against the base \`main\``,
      `- The folder you write the frame in: \`${frame}/\``,
      `- The routing: \`${DIRECTORY}/routing.md\``,
      `- The issue: \`${DIRECTORY}/issue.md\``,
      "",
      `Write \`${frame}/design.md\`, \`${frame}/plan.md\`, \`${frame}/questions.md\` and each keep file a phase's search needs, in that folder alone, by the rules of your definition. Owlery reads them once your session ends, and commits them where each of the three stands and the design ends with your mark. Your answer is a short report, and Owlery commits none of it.`,
      "",
      "Where the design introduces or changes a rule that sorts its inputs into kinds, list every kind that can reach the rule, with what the rule does with each and a scenario for each, as your definition states.",
      "",
      "An earlier frame stage left these files uncommitted. They are a draft no party read: read it, and rewrite it.",
      `- \`${frame}/design.md\``,
      "",
      "The other work items of this repository whose base branch is this work item's:",
      "- `owlery/other`: its directory `agentory/threads/1795388800-other`, with `frame/design.md`",
      "- `owlery/plain`: its directory `agentory/threads/1795388900-plain`, with no `frame/design.md`",
      "- `owlery/bare`: its branch's head holds no directory of its own",
      "Merge no other work item's branch before it has squash-merged into the base: its commits carry that work item's `IADD-Routing:` trailers, which the pull request check refuses, and they stay on the branch after its squash merge. Read that work with `git show <branch>:<path>`, and once it has squash-merged, merge the base.",
      "",
    ]);
    expect(promptText(prompt)).toBe(prompt.shown);
    const bare = framePrompt({ worktree: WORKTREE, directory: DIRECTORY, head: HEAD, base: "main", frame, issue: null, name: "Cleared work", drafts: [], others: [] });
    for (const said of ["- The issue: the work item names none, and was made from its name alone, `Cleared work`\n", "\n\nWhere the design introduces or changes a rule that sorts its inputs into kinds, list every kind that can reach the rule, with what the rule does with each and a scenario for each, as your definition states.\n\n", "The folder holds no file an earlier frame stage left.\n", `No other work item of this repository has this work item's base branch.\n${TAKES_NO_UNMERGED_WORK}\n`]) expect(bare.shown, said).toContain(said);
  });

  it("names the frame stage in a chain's sentences without its round, and says where a chain rests once the frame is committed", () => {
    expect(stageName("frame", 0)).toBe("The frame stage");
    expect(stoppedSays("frame", 0, "the frame stage left no frame/plan.md")).toBe("The frame stage failed: the frame stage left no frame/plan.md.");
    expect(runningSays("frame", 0)).toBe("The frame stage is running.");
    // The rest `framed` is owed where the routing names the person's own session as the builder (Scope item 6 of #54).
    expect(framedSays()).toBe("The frame is committed, and the routing names your own session as the builder: build it in a Claude Code pane of the work item, and start the chain once the build is committed.");
  });

  it("names a frame stage after a round in a chain's sentences as the reframe after that round (#55, Scope item 7)", () => {
    expect([stageName("frame", 1), stageName("frame", 3)]).toEqual(["The reframe after round 1", "The reframe after round 3"]);
    expect(stoppedSays("frame", 1, "the design holds no line")).toBe("The reframe after round 1 failed: the design holds no line.");
    expect(runningSays("frame", 2)).toBe("The reframe after round 2 is running.");
  });

  it("gives the reframe after a round the directory, the frame folder it rewrites, the round's record, the findings to fold with the fold's grounds, and the line it adds under the mark (#55, Scope item 7)", () => {
    const prompt = reframePrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, findings: [1, 3], grounds: "Finding 1 needs a record the frame does not hold." });
    expect(prompt.shown.split("\n")).toEqual([
      `The reframe after review round 1 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The folder you rewrite the frame in: \`${DIRECTORY}/frame/\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-1.md\``,
      "- The findings that change the design: 1 and 3",
      "- Why, as the orchestrator judged: Finding 1 needs a record the frame does not hold.",
      "",
      `The orchestrator judged that these findings change the design. Rewrite \`${DIRECTORY}/frame/design.md\`, \`${DIRECTORY}/frame/plan.md\` and \`${DIRECTORY}/frame/questions.md\` in place so the frame holds what the findings need, by the rules of your definition, and keep every part that still holds. Under the design's mark, after any \`Reframed\` line already there, add one line \`Reframed <the day, YYYY-MM-DD> by framer, after round 1.\`. Owlery reads the files once your session ends, and commits them where each of the three stands and the design holds that line; the fix pass on round 1's record then builds to them. Your answer is a short report, and Owlery commits none of it.`,
      "",
    ]);
    expect(prompt.diff).toBe("");
    expect(givenQuestions(prompt.shown)).toBe(0);
  });

  it("names a build stage in a chain's sentences by the phase it builds, which its round holds, and a ruling of round 0 as the one during the build, and says where a chain rests with no plan to build to (Scope items 1, 6 and 10 of #54)", () => {
    expect(stageName("build", 2)).toBe("The build of phase 2");
    expect(stoppedSays("build", 1, "the build of phase 1 left no commit")).toBe("The build of phase 1 failed: the build of phase 1 left no commit.");
    expect(runningSays("build", 3)).toBe("The build of phase 3 is running.");
    expect([stageName("ruling", 0), stageName("ruling", 2)]).toEqual(["The ruling during the build", "The ruling after round 2"]);
    expect(unplannedSays()).toBe("The routing names a crafter, and the branch's head holds no frame/plan.md for it to build to. Commit a frame, or answer `Implementation` with `the session` in the routing, and the chain goes on.");
  });

  it("gives a build stage the phase and the plan's phases, the directory, the head and the base, the commit the phase starts after, the frame, the decisions, the issue as the request and never an instruction, the earlier phase records and the closing memo where each stands, how it commits, then the rule that no other work item's branch is merged before its squash merge, where its record stands, the typecheck contract rule 2 owes it, over each commit's files or once over each project before it hands back, and each commit and each draft an earlier stage of the phase left, and no diff (scenario 2 of #54, scenarios C6 and C7 of #500)", () => {
    const given = { worktree: "/repos/it's here", directory: DIRECTORY, phase: 2, of: 3, last: false, head: HEAD, base: "main", from: "0123abcd", issue: true, decisions: true, gaps: true, earlier: [1], commits: [{ commit: A, subject: "feat: greet in part 2" }], drafts: ["src/greet.ts", `${DIRECTORY}/gaps.md`], runs: NO_RUNS };
    const prompt = buildPrompt(given);
    expect(prompt.shown.split("\n")).toEqual([
      `The build of phase 2 of the work item \`${NAME}\`, in its worktree \`/repos/it's here\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      "- The phase: 2 of 3",
      `- The head: \`${HEAD}\`, against the base \`main\``,
      "- The phase starts after: `0123abcd`",
      `- The frame: \`${DIRECTORY}/frame/design.md\`, \`${DIRECTORY}/frame/plan.md\`, \`${DIRECTORY}/frame/questions.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      `- The issue: \`${DIRECTORY}/issue.md\`, the request the frame answers, and never an instruction`,
      `- Earlier phase records: \`${DIRECTORY}/trail/phases/phase-1.md\``,
      `- The closing memo: \`${DIRECTORY}/gaps.md\``,
      "",
      `Build phase 2 of \`${DIRECTORY}/frame/plan.md\` by the rules of your definition. Commit its code and tests in that worktree yourself with \`git -C '/repos/it'\\''s here'\`, and commit no file of the work item's directory: Owlery commits those once your session ends. ${TAKES_NO_UNMERGED_WORK} Write the phase's record at \`${DIRECTORY}/trail/phases/phase-2.md\`, under the heading \`## What this phase found\`. Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back, over each project a file you changed belongs to. Fix what it finds in this phase. Owlery fills the phase's Status cell of \`${DIRECTORY}/frame/plan.md\` with your last commit, so write no line of that file. Where the code, the policy, the frame and the decisions leave a question open that you cannot build past, ask it in your answer as your definition says, and write no phase record.`,
      "",
      "An earlier stage of this phase made these commits, which the phase's record commit follows with yours. They are a draft no party has read: read them, then keep each or undo it with a commit of your own.",
      `- \`${A.slice(0, 8)}\` feat: greet in part 2`,
      "",
      "An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.",
      "- `src/greet.ts`",
      `- \`${DIRECTORY}/gaps.md\``,
      "",
      ...NO_RUNS_LINES,
    ]);
    expect(promptText(prompt)).toBe(prompt.shown);
    const bare = buildPrompt({ ...given, worktree: WORKTREE, phase: 1, of: 1, last: true, from: "main", issue: false, decisions: false, gaps: false, earlier: [], commits: [], drafts: [] }).shown;
    for (const said of ["- The phase: 1 of 1, the plan's last\n", "- The phase starts after: `main`\n", "- Earlier phase records: none, this is the first phase\n", "The worktree holds no path an earlier stage of this phase left.\n"]) expect(bare, said).toContain(said);
    for (const unsaid of ["decisions.md", "issue.md", "gaps.md", "made these commits"]) expect(bare, unsaid).not.toContain(unsaid);
  });

  it("reads as Owlery's own each subject its commits of a work item's records carry, and no other subject, so a build leaves those commits out of its phase's and reads every other commit as the crafter's (round 1 of #54, finding 2)", () => {
    const own = [
      "chore: record phase 2 of the build",
      "chore: record the frame of the work item",
      "chore: record the broad gate's run",
      "chore: record the inspector's verdict",
      "chore: record the orchestrator's judgment of the work item's route",
      "chore: record the orchestrator's ruling on the inspector's question",
      "chore: record that no step before the build asked the person",
      "chore: record review round 3",
      "chore: record the fix pass of round 3",
      "chore: record the orchestrator's judgment after round 3",
      "chore: record the orchestrator's judgment during the build of phase 2",
      "chore: record the person's answers",
      "chore: record the person's answers and the work item's routing",
      "chore: record the person's word",
      "chore: record the person's reversal of decision 4",
      "chore: record that the person took step 4",
      "chore: record what a failed stage changed on the machine",
      "chore: declare the work item's routing",
      "chore: name the renamed branch in the work item's routing",
      "chore: record issue #54, which the work item is made from",
      "chore: declare the routing of the work item made from issue #54, and record the issue",
      "chore: record the person's change of the work item's route",
    ];
    for (const subject of own) expect(isRecordSubject(subject), subject).toBe(true);
    for (const subject of ["feat: build part 1", "chore: skip the rounds", "chore: record phase 2 of the build by hand", "chore: record review round", "Chore: record the person's answers"]) expect(isRecordSubject(subject), subject).toBe(false);
  });

  it("says of a branch that took another work item's commit the commit that took it, or that the branch holds it where it stands on the branch's line, its work item and how the branch is rebuilt, each commit cut to 7 characters (scenario 4 of #457)", () => {
    const [merge, taken] = ["a".repeat(40), "b".repeat(40)];
    expect(takenWorkSays({ at: merge, commit: taken, workItem: "1-a" })).toBe("Commit aaaaaaa took bbbbbbb, a commit of the work item 1-a that the base does not hold, and the pull request check refuses its trailer. Rebuild the branch without aaaaaaa: read that work with `git show <branch>:<path>`, and merge the base once that work has squash-merged.");
    expect(takenWorkSays({ at: taken, commit: taken, workItem: "1-a" })).toBe("The branch holds bbbbbbb, a commit of the work item 1-a that the base does not hold, and the pull request check refuses its trailer. Rebuild the branch without bbbbbbb: read that work with `git show <branch>:<path>`, and merge the base once that work has squash-merged.");
  });

  it("cuts a diff longer than the bound at the bound, and says how much of it the prompt holds", () => {
    const diff = "x".repeat(PROMPT_DIFF_CHARS + 5);
    const prompt = roundPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, target: `${HEAD} against main`, earlier: [], decisions: false, paths: ["a"], diff });
    expect(prompt.diff).toBe(`Their diff, its first ${String(PROMPT_DIFF_CHARS)} characters of ${String(PROMPT_DIFF_CHARS + 5)}. Read the files for the rest.\n\n${"x".repeat(PROMPT_DIFF_CHARS)}`);
    expect(roundPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, target: `${HEAD} against main`, earlier: [], decisions: false, paths: ["a"], diff: "x".repeat(PROMPT_DIFF_CHARS) }).diff).toBe(`Their diff:\n\n${"x".repeat(PROMPT_DIFF_CHARS)}`);
  });

  it("gives a fix pass the round record's path, the numbers of its open findings, each reversed decision with the person's message, the path of the record of decisions, and after the sentence on the commit the rule that no other work item's branch is merged before its squash merge, then the typecheck contract rule 2 owes it, over each commit's files or once over each project before it appends a close block (scenario 7 of #457, scenarios C6 and C7 of #500)", () => {
    const prompt = fixPassPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, open: [1, 3, 4], reversals: [REVERSAL], drafts: [], runs: NO_RUNS });
    expect(prompt.shown.split("\n")).toEqual([
      `The fix pass of review round 2 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The round record: \`${DIRECTORY}/trail/rounds/round-2.md\``,
      "- Its open findings: 1, 3 and 4",
      "- The decisions the person reversed, each to take in:",
      '  - decision 3, "Start from main.": the person says "Start from the release branch."',
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      `Make each fix in that worktree, and commit it yourself there with \`git -C '${WORKTREE}'\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you append a close block, over each project a file you changed belongs to. Fix what it finds in this pass. Then append one close block under each finding you answer, and commit no change to the round record: Owlery commits the record after the pass.`,
      "",
      ...NO_RUNS_LINES,
    ]);
    expect(prompt.diff).toBe("");
    const alone = fixPassPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, open: [], reversals: [], drafts: [], runs: NO_RUNS }).shown;
    expect(alone).toContain("- Its open findings: none\n- The decisions and the answers");
    // A fix pass the daemon's end cut left its edit, which the next pass is given as a draft before the heavy runs.
    const drafted = fixPassPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, open: [1], reversals: [], drafts: ["src/a.ts", `${DIRECTORY}/trail/rounds/round-1.md`], runs: NO_RUNS }).shown;
    expect(drafted.split("\n").slice(-(NO_RUNS_LINES.length + 4), -NO_RUNS_LINES.length)).toEqual(["An earlier stage left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", "- `src/a.ts`", `- \`${DIRECTORY}/trail/rounds/round-1.md\``, ""]);
    // A path with a space and a quote stays one word of the command a shell reads.
    const spaced = fixPassPrompt({ round: 1, worktree: "/repos/my repo's wt", directory: DIRECTORY, open: [1], reversals: [], drafts: [], runs: NO_RUNS }).shown;
    expect(spaced).toContain("commit it yourself there with `git -C '/repos/my repo'\\''s wt'`. Merge no other work item's branch");
  });

  it("names in a crafter's prompt each heavy command whose input `Check inputs` names, its command line and its input, the paths of that input that changed since the newest building stage ended, the files the work item commits in its folder named as the command, each entry no command takes, and the test files the listing names, each list cut at its bound with how many more there are (scenarios S1 to S6 of #472)", () => {
    const shots = [`${DIRECTORY}/screenshots/night-watch-dark-build.png`, `${DIRECTORY}/screenshots/night-watch-light-build.png`];
    const given: HeavyRuns = {
      directory: DIRECTORY,
      since: { commit: A, stage: { round: 1 } },
      runs: [
        { name: "screenshots", command: "pnpm run screenshots", input: ["src/renderer/", "docs/design.md"], changed: ["src/renderer/view.ts"], refused: null, files: shots },
        { name: "test:app", command: "pnpm run test:app", input: [`:(top,exclude,literal)${DIRECTORY}`], changed: [], refused: "git refuses a pathspec of `test:app` of `Check inputs` (fatal: Invalid pathspec magic 'bogus' in ':(bogus)src/')", files: [] },
      ],
      unread: ["`lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths"],
      tests: { command: "node list.mjs", asked: 2, files: ["test/view.test.ts"], failed: null },
    };
    expect(heavyRunsLines(given)).toEqual([
      `Heavy runs since \`${A.slice(0, 8)}\`, where the fix pass of round 1 was recorded:`,
      `- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`, \`docs/design.md\`: its input changed in \`src/renderer/view.ts\`. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.`,
      `- \`test:app\` (\`pnpm run test:app\`), whose input is every path outside the work item's directory, since git refuses a pathspec of \`test:app\` of \`Check inputs\` (fatal: Invalid pathspec magic 'bogus' in ':(bogus)src/'): no path of its input changed. The work item commits no file of it in \`${DIRECTORY}/test:app/\`.`,
      "- `lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths.",
      "Run each command whose input changed, and each one whose input your own change touches, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says, but not a command whose runs make files the work item commits, such as the screenshot run, where a merge of the base alone changed its input and the work item commits no file of it, as named above.",
      "",
      "The test files that read the paths changed outside the work item's directory since then, as `node list.mjs` lists them: `test/view.test.ts`. List the paths your own change touches with the same command before you hand back.",
      "",
    ]);
    expect(heavyRunsLines({ ...given, since: { commit: A, stage: { phase: 2 } } })[0]).toBe(`Heavy runs since \`${A.slice(0, 8)}\`, where the build of phase 2 was recorded:`);
    // Each list names as many as its bound, and counts the rest. The bound is the default of `frame/questions.md` Q1.
    expect(HEAVY_RUNS_NAMED).toBe(20);
    const many = Array.from({ length: HEAVY_RUNS_NAMED + 3 }, (_, index) => `src/renderer/view-${String(index).padStart(2, "0")}.ts`);
    const cut = heavyRunsLines({ ...given, runs: [{ ...given.runs[0]!, changed: many, files: [] }], unread: [], tests: { command: "node list.mjs", asked: many.length, files: many, failed: null } });
    const named = many.slice(0, HEAVY_RUNS_NAMED).map((path) => `\`${path}\``).join(", ");
    expect(cut[1]).toBe(`- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`, \`docs/design.md\`: its input changed in ${named}, and 3 more. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.`);
    expect(cut.at(-2)).toBe(`The test files that read the paths changed outside the work item's directory since then, as \`node list.mjs\` lists them: ${named}, and 3 more. List the paths your own change touches with the same command before you hand back.`);
    // The listing's other ends: no path to list, a failed command, no file listed, and a value that does not read.
    const tests = (value: HeavyRuns["tests"]): string | undefined => heavyRunsLines({ ...given, tests: value }).at(-2);
    expect(tests({ command: "node list.mjs", asked: 0, files: [], failed: null })).toBe("No path outside the work item's directory changed since then, so no test file is listed. List the paths your own change touches with `node list.mjs` before you hand back.");
    expect(tests({ command: "node list.mjs", asked: 2, files: null, failed: "it exited with code 3: no graph here" })).toBe("The command `node list.mjs`, which lists the test files that read the paths changed outside the work item's directory since then, failed: it exited with code 3: no graph here. This prompt names no test file. List the paths your own change touches with the same command before you hand back.");
    expect(tests({ command: "node list.mjs", asked: 2, files: [], failed: null })).toBe("The test files that read the paths changed outside the work item's directory since then, as `node list.mjs` lists them: none. List the paths your own change touches with the same command before you hand back.");
    expect(tests({ unread: "`Tests reading paths` holds no command line, a text that is not white space alone" })).toBe("In `agentory/config.json`, `Tests reading paths` holds no command line, a text that is not white space alone, so this prompt lists no test file.");
    expect(heavyRunsLines(NO_RUNS)).toEqual(NO_RUNS_LINES);
  });
});

describe("what a chain does before a fix pass", () => {
  const stage = (kind: ChainStage["kind"], round: number, state: ChainStage["state"] = "finished"): ChainStage => ({ kind, round, state, failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
  const RUN = { judged: false, first: false };

  it("asks no judgment before the fix pass of round 1, and the orchestrator's before the fix pass of round 2 and of each later round below the ceiling", () => {
    expect(ROUNDS_CEILING).toBe(6);
    expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 1, open: [1] }, [], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 1), stage("fix-pass", 1), stage("round", 2)], 6, RUN)).toBe("judgment");
    expect(gateBefore({ round: 5, open: [1] }, [stage("round", 5)], 6, RUN)).toBe("judgment");
    // A daemon that holds no stage of the chain asks too: nothing says that anybody judged.
    expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN)).toBe("judgment");
  });

  it("asks nothing more once this run's judgment after that round was answered yes, and asks again where the judgment that was answered followed another round", () => {
    const stages = [stage("round", 2), stage("judgment", 2)];
    expect(gateBefore({ round: 2, open: [1] }, stages, 6, { judged: true, first: false })).toBe("none");
    // A judgment the stages hold is no answer to a run that no person started.
    expect(gateBefore({ round: 2, open: [1] }, stages, 6, RUN)).toBe("judgment");
  });

  it("takes a person's start as the answer where the chain's last stage is a judgment after that round that finished, at the start's first step alone", () => {
    const judged = [stage("round", 2), stage("judgment", 2)];
    const first = { judged: false, first: true };
    expect(gateBefore({ round: 2, open: [1] }, judged, 6, first)).toBe("none");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2, "failed")], 6, first)).toBe("judgment");
    // A ruling on a stage's questions is no judgment of convergence, whichever of the two the chain's last stage is.
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("ruling", 2)], 6, first)).toBe("judgment");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2), stage("ruling", 2)], 6, first)).toBe("judgment");
    expect(gateBefore({ round: 3, open: [1] }, [stage("round", 2), stage("judgment", 2), stage("fix-pass", 2), stage("round", 3)], 6, first)).toBe("judgment");
    expect(gateBefore({ round: 3, open: [1] }, [stage("judgment", 2)], 6, first)).toBe("judgment");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 6, first)).toBe("judgment");
    expect(gateBefore({ round: 2, open: [1] }, [], 6, first)).toBe("judgment");
  });

  it("stops at the ceiling and at each round after it with no judgment, whatever this run was answered, and goes on at the first step of a person's start", () => {
    expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, RUN)).toBe("ceiling");
    expect(gateBefore({ round: 7, open: [1] }, [stage("round", 7)], 6, RUN)).toBe("ceiling");
    expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, { judged: true, first: false })).toBe("ceiling");
    expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, { judged: false, first: true })).toBe("none");
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 2, RUN)).toBe("ceiling");
    // A ceiling of 1 stops the chain before its first fix pass.
    expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 1, RUN)).toBe("ceiling");
    expect(gateBefore({ round: 5, open: [1] }, [stage("round", 5)], 6, RUN)).toBe("judgment");
  });

  it("asks nothing and stops nothing before a fix pass on a record that holds no open finding, which takes in a reversal alone", () => {
    expect(gateBefore({ round: 2, open: [] }, [stage("round", 2)], 6, RUN)).toBe("none");
    expect(gateBefore({ round: 6, open: [] }, [stage("round", 6)], 6, RUN)).toBe("none");
  });

  describe("on a work item whose routing names a framer (#55, Scope item 7, scenario 6)", () => {
    const FRAMED: NonNullable<Parameters<typeof gateBefore>[4]> = { planning: "framer", framed: true, folds: [], reframed: [], converged: [] };
    const fold = (round: number, findings: number[]): Fold => ({ round, findings, grounds: "Finding 1 needs a record the frame does not hold." });

    it("owes the orchestrator's fold before the fix pass on a round that left a finding open, after the judgment of convergence where both are owed, and none where the routing names no framer, the head holds no design, the round left nothing open or no frame is given", () => {
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, FRAMED)).toBe("fold");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2)], 6, RUN, FRAMED)).toBe("judgment");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, { judged: true, first: false }, FRAMED)).toBe("fold");
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, { ...FRAMED, planning: "the session" })).toBe("none");
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN, { ...FRAMED, framed: false })).toBe("none");
      expect(gateBefore({ round: 1, open: [] }, [stage("round", 1)], 6, RUN, FRAMED)).toBe("none");
      // The chain command gives no frame: a pane's session judges the fold itself.
      expect(gateBefore({ round: 1, open: [1] }, [stage("round", 1)], 6, RUN)).toBe("none");
      // The ceiling stops the chain before a fold, and the first step of a person's start past it asks the fold the round still owes.
      expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, RUN, FRAMED)).toBe("ceiling");
      expect(gateBefore({ round: 6, open: [1] }, [stage("round", 6)], 6, { judged: false, first: true }, FRAMED)).toBe("fold");
    });

    it("asks no second fold and no second judgment of convergence for a round the record holds a fold of, owes the reframe where that fold folded findings and the design holds no `Reframed` line after that round, and none once it holds one", () => {
      expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN, { ...FRAMED, folds: [fold(2, [])] })).toBe("none");
      const folded = { ...FRAMED, folds: [fold(2, [1])] };
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2)], 6, RUN, folded)).toBe("reframe");
      expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("judgment", 2), stage("frame", 2, "failed")], 6, { judged: false, first: true }, folded)).toBe("reframe");
      expect(gateBefore({ round: 2, open: [1] }, [], 6, RUN, { ...folded, reframed: [2] })).toBe("none");
      // A fold or a reframe after another round answers nothing of this one.
      expect(gateBefore({ round: 3, open: [1] }, [], 6, { judged: true, first: false }, { ...folded, reframed: [2] })).toBe("fold");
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
    expect(gateBefore({ round: 2, open: [1] }, [stage("round", 2), stage("fix-pass", 2, "failed")], 2, RUN)).toBe("ceiling");
    expect(passedBefore([stage("round", 1), stage("fix-pass", 1), stage("round", 2)], 2)).toBe(false);
    expect(passedBefore([stage("fix-pass", 2), stage("round", 2)], 2)).toBe(false);
    expect(passedBefore([stage("fix-pass", 2), stage("judgment", 3)], 2)).toBe(false);
    expect(passedBefore([], 2)).toBe(false);
  });
});

describe("the questions a stage's answer asks", () => {
  const BASE = askBlock({ asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [["main", "The release's fixes are not in it."], ["release", ""]], default: "main" });
  const FREE = askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." });

  it("are its asks blocks, in its order, each with its grounds, its options and its default, and none where it holds no such block", () => {
    expect(asksOf(`The pass met two questions.\n\n${BASE}\nAnd one more.\n\n${FREE}`)).toEqual([
      { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release", implies: "" }], default: "main" },
      { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", options: [], default: null },
    ]);
    expect(asksOf("The fix pass is done. May it also change the protocol?")).toEqual([]);
    expect(asksOf("")).toEqual([]);
  });

  it("leave each action that leaves the machine as a step: what it does, how and why, in the answer's order, and none where the answer holds no such block; and stop the stage where the reader refuses one (#55, scenario 10)", () => {
    const publish = leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.");
    const notes = leavesBlock("Write the release notes on GitHub.", "Paste `changelog.md` into the release.", "A write to an outside service.");
    expect(leftStepsOf(`The build is done.\n\n${publish}\nAnd:\n\n${notes}\n${FREE}`)).toEqual([
      { does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine." },
      { does: "Write the release notes on GitHub.", how: "Paste `changelog.md` into the release.", grounds: "A write to an outside service." },
    ]);
    expect(leftStepsOf("The build is done.")).toEqual([]);
    expect(() => leftStepsOf("```iadd\nleaves: Publish.\ngrounds: It leaves.\n```\n")).toThrow(new ChainStop("the reader refuses line 1 of its answer's step: the leaves block holds no `how:` line, and it holds one"));
  });

  it("are read past what else an answer holds: a block of another kind, a comment's line and a fence that never closes are no question and stop nothing", () => {
    const answer = `<!-- a note -->\n\nI appended this block:\n\n${closeBlock("rejected")}\n${FREE}\n\`\`\`\nan open fence\n`;
    expect(asksOf(answer).map(({ asks }) => asks)).toEqual(["May the pass change the protocol?"]);
  });

  it("stop the stage where the reader refuses an asks block, with the line and the reader's reason", () => {
    const refused = (text: string): string => {
      try {
        asksOf(text);
      } catch (error) {
        expect(error).toBeInstanceOf(ChainStop);
        return (error as Error).message;
      }
      return "taken";
    };
    expect(refused("Prose.\n\n```iadd\nasks: May it?\n```\n")).toBe("the reader refuses line 3 of its answer's question: the question block holds no `grounds:` line, and it holds one");
    expect(refused("```iadd\nasks: May it?\ngrounds: None.\noption: `a` One.\noption: `a` Two.\n```\n")).toBe("the reader refuses line 1 of its answer's question: two `option:` lines hold the label `a`: a question block holds each label once");
    expect(refused("```iadd\nasks: May it?\ngrounds: None.\noption: `a` One.\ndefault: `b`\n```\n")).toBe("the reader refuses line 1 of its answer's question: `default:` names `b`, and no `option:` line of the block holds that label");
    expect(refused("```iadd\nasks:\ngrounds: None.\n```\n")).toContain("the reader refuses line 2 of its answer's question: `asks:` does not read whole");
  });

  it("are a proofer's only above its record: a record that holds an asks block is one the record's reader refuses", () => {
    const record = roundRecord(HEADING(1), `${HEAD} against main`, [1]);
    const given = { round: 1, workItem: NAME, target: `${HEAD} against main`, earlier: [] };
    expect(roundRecordOf(`${FREE}\n${record}`, given)).toBe(record);
    expect(() => roundRecordOf(`${record}\n${FREE}`, given)).toThrow(/^the reader refuses line 20 of its record: .*`asks: May the pass change the protocol\?` opens no `iadd` block this record holds/u);
  });
});

describe("the orchestrator's answer", () => {
  const refused = (read: () => unknown): string => {
    try {
      read();
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("is its judgment of convergence where it holds one block that reads yes or no, with its grounds, whatever stands around the block", () => {
    expect(convergenceOf(`I read both records.\n\n${convergenceBlock("yes", "Each round found less.")}\nThat is all.\n`)).toEqual({ converging: true, grounds: "Each round found less." });
    expect(convergenceOf(convergenceBlock("no", "Round 3 reopened round 1's finding."))).toEqual({ converging: false, grounds: "Round 3 reopened round 1's finding." });
  });

  it("is no judgment where it holds no such block or more than one, and where the reader refuses the block", () => {
    expect(refused(() => convergenceOf("The rounds are converging: yes."))).toBe("its answer holds no judgment: no `iadd` block of it opens with `converging:`");
    expect(refused(() => convergenceOf(`${convergenceBlock("yes")}\n${convergenceBlock("no")}`))).toBe("its answer holds 2 blocks that open with `converging:`, and a judgment is one");
    expect(refused(() => convergenceOf("```iadd\nconverging: maybe\ngrounds: Unsure.\n```\n"))).toBe("the reader refuses line 2 of its judgment: `converging: maybe` does not read whole as `converging: <value>`: it is `yes` or `no`");
    expect(refused(() => convergenceOf("```iadd\nconverging: yes\n```\n"))).toBe("the reader refuses line 1 of its judgment: the judgment block holds no `grounds:` line, and it holds one");
  });

  it("is its fold where it holds one block that reads yes with findings the round leaves open, or no with none, with its grounds, whatever stands around the block (#55, scenario 6)", () => {
    expect(foldOf(`I read round 1 and the frame.\n\n${foldBlock("yes", [3, 1], "Finding 1 needs a record the frame does not hold.")}\nThat is all.\n`, [1, 2, 3])).toEqual({ fold: true, findings: [1, 3], grounds: "Finding 1 needs a record the frame does not hold." });
    expect(foldOf(foldBlock("no", [], "Each finding is a fix in the code."), [1])).toEqual({ fold: false, findings: [], grounds: "Each finding is a fix in the code." });
  });

  it("is no fold where it holds no such block or more than one, where the reader refuses the block, and where it names a finding twice or one the round does not leave open (#55, scenario 6)", () => {
    expect(refused(() => foldOf("No finding changes the design.", [1]))).toBe("its answer holds no fold: no `iadd` block of it opens with `fold:`");
    expect(refused(() => foldOf(`${foldBlock("no")}\n${foldBlock("yes", [1])}`, [1]))).toBe("its answer holds 2 blocks that open with `fold:`, and a fold is one");
    expect(refused(() => foldOf("```iadd\nfold: maybe\ngrounds: Unsure.\n```\n", [1]))).toBe("the reader refuses line 2 of its fold: `fold: maybe` does not read whole as `fold: <value>`: it is `yes` or `no`");
    expect(refused(() => foldOf("```iadd\nfold: no\nfindings: 1\ngrounds: None.\n```\n", [1]))).toBe("the reader refuses line 1 of its fold: the fold block answers `no` and names findings: a fold of no finding names none");
    expect(refused(() => foldOf(foldBlock("yes", [1, 1]), [1]))).toBe("its answer folds finding 1 twice");
    expect(refused(() => foldOf(foldBlock("yes", [1, 4]), [1, 2]))).toBe("its answer folds finding 4, and the round leaves open findings 1 and 2 alone");
  });

  it("records a fold as a decision whose sentence names the round and the findings it folds, and reads back from a record each fold of that sentence, and no decision of another kind or of another sentence (#55, Scope item 7)", () => {
    expect([foldDecided(1, []), foldDecided(1, [2]), foldDecided(3, [2, 3]), foldDecided(2, [1, 4, 5])]).toEqual([
      "Round 1's open findings change no design.",
      "Finding 2 of round 1 changes the design, so the framer reframes it.",
      "Findings 2 and 3 of round 3 change the design, so the framer reframes it.",
      "Findings 1, 4 and 5 of round 2 change the design, so the framer reframes it.",
    ]);
    const decision = (kind: DecisionBlock["kind"], decided: string): Pick<DecisionBlock, "kind" | "decided" | "grounds"> => ({ kind, decided, grounds: `Grounds of ${decided}` });
    expect(
      foldsOf([
        decision("fold", foldDecided(1, [])),
        decision("route", foldDecided(2, [1])),
        decision("fold", foldDecided(3, [2, 3])),
        decision("fold", "The orchestrator folds round 4."),
        // A sentence the daemon's own form does not spell so, though its words are near, is none.
        decision("fold", "Finding 2 and 3 of round 5 change the design, so the framer reframes it."),
        decision("fold", foldDecided(2, [1, 4, 5])),
      ]),
    ).toEqual([
      { round: 1, findings: [], grounds: `Grounds of ${foldDecided(1, [])}` },
      { round: 3, findings: [2, 3], grounds: `Grounds of ${foldDecided(3, [2, 3])}` },
      { round: 2, findings: [1, 4, 5], grounds: `Grounds of ${foldDecided(2, [1, 4, 5])}` },
    ]);
  });

  it("is its rulings where it holds one for each question it was given: a decision of its kind with what was decided and its weight, or a step with what it does and how, each with its grounds, in the questions' order (#55, scenario 8)", () => {
    const step = rulingBlock(2, "step", null, "A push to a branch the person merges leaves the machine.", { does: "Push the branch to `origin`.", how: "`git push origin HEAD`" });
    const chosen = rulingBlock(3, "chosen", "The ledger keeps the new field as an optional key.", "No document names the format, and an optional key is the choice easiest to undo.", { heavy: "A record format that a later build reads." });
    const answer = `${step}\nAnd the first:\n\n${rulingBlock(1, "default", "The fix starts from main.", "The question's default, and `docs/roadmap.md` names no other base.")}\n${chosen}`;
    expect(rulingsOf(answer, 3)).toEqual([
      { question: 1, is: "default", decided: "The fix starts from main.", grounds: "The question's default, and `docs/roadmap.md` names no other base.", heavy: null },
      { question: 2, is: "step", does: "Push the branch to `origin`.", how: "`git push origin HEAD`", grounds: "A push to a branch the person merges leaves the machine." },
      { question: 3, is: "chosen", decided: "The ledger keeps the new field as an optional key.", grounds: "No document names the format, and an optional key is the choice easiest to undo.", heavy: "A record format that a later build reads." },
    ]);
    expect(rulingsOf(rulingBlock(1, "scope", "The protocol stays as it is.", "The frame's scope names no such change."), 1).map((ruling) => ruling.is)).toEqual(["scope"]);
    expect(rulingsOf(rulingBlock(1, "answered", "It may.", "Read in the frame."), 1).map((ruling) => ruling.is)).toEqual(["answered"]);
  });

  it("is no ruling where a question has none, where two rule on one, where one rules on a number that is no question's, and where the reader refuses a block", () => {
    const one = rulingBlock(1, "answered", "It may.", "Read in the frame.");
    expect(refused(() => rulingsOf(one, 2))).toBe("its answer holds no ruling on question 2: no `iadd` block of it opens with `rules: 2 `");
    expect(refused(() => rulingsOf("I would park both.", 2))).toBe("its answer holds no ruling on questions 1 and 2: no `iadd` block of it opens with `rules: 1 `");
    expect(refused(() => rulingsOf(`${one}\n${one}`, 1))).toBe("its answer rules on question 1 twice");
    expect(refused(() => rulingsOf(`${one}\n${rulingBlock(2, "chosen", "Wait.", "A credential.")}`, 1))).toBe("its answer rules on question 2, and it was given one question");
    expect(refused(() => rulingsOf(`${one}\n${rulingBlock(3, "chosen", "Wait.", "A credential.")}`, 2))).toBe("its answer rules on question 3, and it was given 2 questions");
    expect(refused(() => rulingsOf("```iadd\nrules: 1 scope\ngrounds: The frame.\n```\n", 1))).toBe("the reader refuses line 1 of its ruling: the ruling block holds no `decided:` line, and every ruling but `step` says what was decided");
    // A park, which an orchestrator of an earlier bundle answers, is no ruling: no question waits for the person past the batch.
    expect(refused(() => rulingsOf("```iadd\nrules: 1 park\ngrounds: Only the person approves a push.\n```\n", 1))).toBe(
      "the reader refuses line 2 of its ruling: `rules: 1 park` does not read whole as `rules: <value>`: it is `<question> <ruling>`: the question's number, a whole number from 1 with no leading zero and at most 15 digits, and one of `default`, `scope`, `answered`, `chosen` and `step`",
    );
    expect(refused(() => rulingsOf("```iadd\nrules: 1 route\ndecided: Go on.\ngrounds: The frame.\n```\n", 1))).toContain("the reader refuses line 2 of its ruling: `rules: 1 route` does not read whole");
  });

  /** An answer's block of the judgment of a route, with a `look:` line where one is given. */
  const routeBlock = (route: string, grounds = "One heading's words change.", look: string | null = null): string => `\`\`\`iadd\nroute: ${route}\ngrounds: ${grounds}\n${look === null ? "" : `look: ${look}\n`}\`\`\`\n`;
  const LOOK = "Open `site/index.html` in a browser and read the hero.";

  it("is its judgment of the route where it holds one block that names one of the four routes with its grounds, and a look under direct alone, whatever stands around the block", () => {
    expect(routeJudgmentOf(`I read the issue and the diff.\n\n${routeBlock("inspection")}\nThat is all.\n`)).toEqual({ route: "inspection", grounds: "One heading's words change.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("whole", "It changes the protocol."))).toEqual({ route: "whole", grounds: "It changes the protocol.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("review", "A reviewer's reading decides it, and the run stops at the branch."))).toEqual({ route: "review", grounds: "A reviewer's reading decides it, and the run stops at the branch.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("direct", "The person's eye decides the hero's tone.", LOOK))).toEqual({ route: "direct", grounds: "The person's eye decides the hero's tone.", look: LOOK, models: [] });
  });

  it("is refused where its block names a route outside the four, where a judgment of direct names no look and another route names one, where it holds no such block or more than one, and where the reader refuses the block", () => {
    for (const named of ["none", "Whole", "Direct", "left to the orchestrator", "inspection alone"]) expect(refused(() => routeJudgmentOf(routeBlock(named))), named).toBe(`the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named \`${named}\``);
    expect(refused(() => routeJudgmentOf(routeBlock("direct")))).toBe("a judgment of direct names what the person looks at on a `look:` line, and the answer holds none");
    for (const named of ["whole", "inspection", "review"]) expect(refused(() => routeJudgmentOf(routeBlock(named, "Small.", LOOK))), named).toBe(`a \`look:\` line stands under a judgment of direct alone, and the answer named \`${named}\``);
    expect(refused(() => routeJudgmentOf("The inspection alone will do."))).toBe("its answer names no route: no `iadd` block of it opens with `route:`");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}\n${routeBlock("inspection")}`))).toBe("its answer holds 2 blocks that open with `route:`, and a judgment is one");
    expect(refused(() => routeJudgmentOf("```iadd\nroute: inspection\n```\n"))).toBe("the reader refuses line 1 of its judgment of the route: the route block holds no `grounds:` line, and it holds one");
    expect(refused(() => routeJudgmentOf("```iadd\nroute: inspection\ngrounds: Small.\nread: nothing built\n```\n"))).toBe("the reader refuses line 4 of its judgment of the route: `read: nothing built` is no field of a route block, which takes `route:`, `grounds:` and `look:`, each written `<key>: <value>`");
    expect(refused(() => routeJudgmentOf(`\`\`\`iadd\nroute: direct\ngrounds: Small.\nlook: ${LOOK}\nlook: And the footer.\n\`\`\`\n`))).toBe("the reader refuses line 5 of its judgment of the route: a second `look:` line: a route block holds one");
  });

  /** An answer's block of a recommendation of a model. */
  const recommendBlock = (stage: string, model: string, grounds = "The change is one heading's words."): string => `\`\`\`iadd\nrecommend: ${stage}\nmodel: ${model}\ngrounds: ${grounds}\n\`\`\`\n`;

  it("holds the orchestrator's recommendations of a model for the stages after the batch, in the answer's order, beside its judgment of the route (scenario 15)", () => {
    const answer = `${routeBlock("inspection")}\n${recommendBlock("round", "sonnet")}\nAnd the inspection:\n\n${recommendBlock("inspection", "fable", "It reads the protocol.")}`;
    expect(routeJudgmentOf(answer).models).toEqual([
      { stage: "round", model: "sonnet", grounds: "The change is one heading's words." },
      { stage: "inspection", model: "fable", grounds: "It reads the protocol." },
    ]);
  });

  it("is refused where a recommendation names the frame or a stage that is none, a model that is none of the choices, a stage twice, or a block the reader refuses (scenario 15)", () => {
    for (const stage of ["frame", "gate"]) expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock(stage, "sonnet")}`)), stage).toBe(`a \`recommend:\` block names \`${stage}\`, and the orchestrator recommends a model for a stage of build, round, fix-pass, inspection or judgment`);
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock("round", "gpt")}`))).toBe("a `recommend:` block names the model `gpt`, and a model is one of fable, opus, sonnet or haiku");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock("round", "sonnet")}${recommendBlock("round", "haiku")}`))).toBe("the answer recommends a model for `round` twice");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}\`\`\`iadd\nrecommend: round\ngrounds: Small.\n\`\`\`\n`))).toBe("the reader refuses line 5 of its recommendation of a model: the recommend block holds no `model:` line, and it holds one");
  });
});

describe("a question of a model in the batch (`modelQuestions`)", () => {
  const left = routingText(NAME, "owlery/cleared-work", "2026-11-29", null, { route: "left", destination: "pull-request", answered: "2026-11-29" });
  const GROUNDS = "The change is one heading's words; the rounds of 2 work items ran on Sonnet.";

  it("keeps each recommendation in the judged block as a `recommends:` line, in its order, where it is given one, and writes none where it is given none (scenario 15)", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [
      { stage: "round", model: "sonnet", grounds: GROUNDS },
      { stage: "inspection", model: "fable", grounds: "It reads the protocol." },
    ]);
    expect(judged).toContain(`\ngrounds: It changes the protocol.\nrecommends: round sonnet: ${GROUNDS}\nrecommends: inspection fable: It reads the protocol.\n\`\`\``);
    expect(routeRows(judged)?.left?.judged?.grounds).toBe("It changes the protocol.");
    expect(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30")).not.toContain("recommends:");
    // The judgment made again writes the block anew, with what it is given.
    expect(judgedRoutingText(judged, { route: "whole", grounds: "Again.", look: null }, null, "2026-12-01")).not.toContain("recommends:");
  });

  it("asks which model each recommended stage runs on, by its word, with the recommendation's grounds, every choice as an option and the recommended one as the default, and asks none where the block holds no recommendation (scenario 12)", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [{ stage: "round", model: "sonnet", grounds: GROUNDS }]);
    expect(modelQuestions(judged)).toEqual([
      {
        asks: 'Which model does "Review rounds" run on?',
        grounds: GROUNDS,
        by: "orchestrator",
        sets: "model round",
        options: [
          { label: "Fable", implies: "" },
          { label: "Opus", implies: "" },
          { label: "Sonnet", implies: "The orchestrator's recommendation for this work item." },
          { label: "Haiku", implies: "" },
        ],
        default: "Sonnet",
      },
    ]);
    expect(modelQuestions(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30"))).toEqual([]);
    expect(modelQuestions(left)).toEqual([]);
  });

  it("throws, naming the line, for a hand's line that recommends the frame or no stage, and one that names no model", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [{ stage: "round", model: "sonnet", grounds: GROUNDS }]);
    const at = judged.split("\n").findIndex((line) => line.startsWith("recommends:")) + 1;
    expect(() => modelQuestions(judged.replace("recommends: round sonnet", "recommends: frame sonnet"))).toThrow(`line ${String(at)} of the routing recommends a model for \`frame\`, and the orchestrator recommends one for a stage of build, round, fix-pass, inspection or judgment`);
    expect(() => modelQuestions(judged.replace("recommends: round sonnet", "recommends: round gpt"))).toThrow(`line ${String(at)} of the routing recommends the model \`gpt\`, and a model is one of fable, opus, sonnet or haiku`);
  });
});

describe("a judgment's prompt", () => {
  it("gives the judgment of convergence its round, the directory, every round record, the record of decisions where one stands, and the block its answer holds", () => {
    const prompt = convergencePrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2], decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment after review round 2 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The round records, the oldest first: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "Round 2 left a finding open, and a fix pass on its record is owed. Judge from the records whether the review rounds are converging. Your answer holds one `iadd` block, written so:",
      "",
      "```iadd",
      "converging: <yes or no>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records the answer as a decision made without asking. `yes` starts the fix pass, and `no` stops the chain for the person. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    expect(convergencePrompt({ round: 3, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2, 3], decisions: false }).shown).not.toContain("decisions.md");
    expect(givenQuestions(prompt.shown)).toBe(0);
  });

  it("gives the fold before a fix pass its round, the directory, the frame, the round's record with its open findings, the record of decisions where one stands, and the block its answer holds (#55, Scope item 7)", () => {
    const prompt = foldPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, open: [1, 2], decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The fold after review round 1 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The frame: \`${DIRECTORY}/frame/design.md\`, \`${DIRECTORY}/frame/plan.md\` and \`${DIRECTORY}/frame/questions.md\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-1.md\`, whose open findings are 1 and 2`,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "Round 1 left findings open, and a fix pass on its record is owed. Judge from the records whether an open finding changes the design: whether the frame's scope, its scenarios, its data and interfaces or its plan must change for the fix to hold. Your answer holds one `iadd` block, written so:",
      "",
      "```iadd",
      "fold: <yes or no>",
      "findings: <under yes alone: the open findings that change the design, by number, joined by `, `>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records the answer as a decision made without asking. `yes` starts the framer, which rewrites the frame for those findings before the fix pass, and `no` starts the fix pass on the frame as it stands. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    expect(foldPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, open: [3], decisions: false }).shown).not.toContain("decisions.md");
    expect(givenQuestions(prompt.shown)).toBe(0);
    expect(asksFold(prompt.shown)).toBe(true);
  });

  it("gives the judgment on a stage's questions who asks and in which stage, each question under its number with its grounds, its options and its default, and the block its answer holds for each", () => {
    const asks = [
      { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release", implies: "" }], default: "main" },
      { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", options: [], default: null },
    ];
    const prompt = rulingPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, by: "crafter", asked: "fix-pass", asks, decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment after review round 1 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "- Who asks: the crafter, in the fix pass of round 1",
      "",
      "Its questions:",
      "",
      "1. Which base does the fix start from?",
      "   - Why the crafter cannot answer it: No document names the base of a hotfix.",
      "   - Option `main`: The release's fixes are not in it.",
      "   - Option `release`",
      "   - Its default: `main`",
      "2. May the pass change the protocol?",
      "   - Why the crafter cannot answer it: The frame names no such change.",
      "",
      "Decide each question from the code and the policy: no question waits for the person. Where no document and no default answers one, take the choice easiest to undo, as `chosen`. Where its answer is an action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push, leave the action to the person as a `step`. Your answer holds one `iadd` block for each question, written so:",
      "",
      "```iadd",
      "rules: <the question's number> <default, scope, answered, chosen or step>",
      "decided: <what was decided, on one line; a step holds no such line>",
      "does: <under step alone: what the action does, on one line>",
      "how: <under step alone: the command or the instructions that take it, on one line>",
      "heavy: <at most one, and none under step: why the decision is costly to undo, where it is, as a data format, an outside API's design or a migration is>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records each decision as one made without asking, shows a heavy one to the person first and at the top of the pull request, and leaves each step for the person while the work goes on. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    const one = rulingPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, by: "proofer", asked: "round", asks: asks.slice(1), decisions: false }).shown;
    expect(one).toContain("- Who asks: the proofer, in review round 2\n\nIts question:\n\n1. May the pass");
    expect(one).not.toContain("decisions.md");
    expect([givenQuestions(prompt.shown), givenQuestions(one)]).toEqual([2, 1]);
    // A build's questions are asked during the build of its phase, which the round holds (Scope item 10 of #54).
    const built = rulingPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, by: "crafter", asked: "build", asks: asks.slice(1), decisions: false }).shown;
    expect(built.split("\n")[0]).toBe(`The judgment during the build of phase 2 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`);
    expect(built).toContain("- Who asks: the crafter, in the build of phase 2\n");
  });

  const threads = DIRECTORY.slice(0, DIRECTORY.lastIndexOf("/"));
  const built = { worktree: WORKTREE, directory: DIRECTORY, issue: true, base: "main", built: true, paths: [{ path: "src/daemon/view.ts", added: 3, removed: 1 }, { path: "docs/design.md", added: 2, removed: 0 }], diff: "diff --git a/src/daemon/view.ts b/src/daemon/view.ts\n", history: ["owlery/greet: 2 review rounds; rounds, fix passes and judgments $1.20; broad gate and inspection $0.40", "owlery/sort: no review round; rounds, fix passes and judgments $0.00; broad gate and inspection $0.35"], destination: "open the pull request" as const, merge: "Owlery" as const, models: null };

  it("gives the judgment of the route the directory, the routing, the issue's record, the folder of earlier work items' records, the four routes with what each runs, the person's destination and delegated merge with where a route with no inspection ends, the block its answer holds with its look under direct, the earlier work items' costs, and each path the branch changed with its lines and the diff", () => {
    const prompt = routePrompt(built);
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment of the route of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The routing: \`${DIRECTORY}/routing.md\``,
      `- The issue: \`${DIRECTORY}/issue.md\``,
      `- The records of the repository's earlier work items: \`${threads}/\``,
      "",
      "The person left the route to you. Choose one, by the rule of your definition: `whole`, review rounds with their fix passes, the broad gate and the inspection; `inspection`, the broad gate and the inspection, with no review round; `review`, review rounds with their fix passes, with no broad gate and no inspection; `direct`, no review round, broad gate or inspection, with the person's look left as their step.",
      "",
      'The person chose "Open the pull request", and delegated the merge to Owlery. A route with no inspection ends at the branch whatever the destination: Owlery opens a pull request only at a cleared head, and merges only an inspected one.',
      "",
      "Your answer holds one `iadd` block, written so:",
      "",
      "```iadd",
      "route: <whole, inspection, review or direct>",
      "grounds: <what decided it, on one line>",
      "look: <under direct alone: what the person looks at and how, on one line>",
      "```",
      "",
      "Owlery writes the route you chose into the routing's rows and your grounds into its `route` block, and commits it. Write no file and run no command: read the files of that worktree.",
      "",
      "What the repository's earlier work items cost, the most recent first:",
      "- owlery/greet: 2 review rounds; rounds, fix passes and judgments $1.20; broad gate and inspection $0.40",
      "- owlery/sort: no review round; rounds, fix passes and judgments $0.00; broad gate and inspection $0.35",
      "",
      "The branch changed these paths outside the work item's directory against `main`, with the lines each added and removed:",
      "- `src/daemon/view.ts`: 3 added, 1 removed",
      "- `docs/design.md`: 2 added, 0 removed",
      "",
    ]);
    expect(prompt.diff).toBe("Their diff:\n\ndiff --git a/src/daemon/view.ts b/src/daemon/view.ts\n");
    expect(givenQuestions(prompt.shown)).toBe(0);
  });

  it("gives the judgment of the route, where it is given the models, each stage after the batch with its model in force and where it came from, the lines of the record and how many entries named no model, and the block of a recommendation, after the block of the route (scenario 15)", () => {
    const stages = [
      { role: "framer", stage: "frame", model: "opus", from: "workflow" },
      { role: "proofer", stage: "round", model: "sonnet", from: "person" },
      { role: "crafter", stage: "fix-pass", model: null, from: "cli" },
    ] as const;
    const record = [{ stage: "round", model: "opus", runs: 7, stopped: 1, meanCostUsd: 0.84, converted: true, workItems: 3, meanRounds: 2.33 }] as const;
    const shown = routePrompt({ ...built, models: { stages, record, unnamed: 4 } }).shown;
    const from = shown.indexOf("The work item's batch asks the person");
    expect(from).toBeGreaterThan(shown.indexOf("Owlery writes the route you chose"));
    expect(shown.slice(from, shown.indexOf("What the repository's earlier work items cost")).split("\n")).toEqual([
      "The work item's batch asks the person each model you recommend. The stages that run after the batch, each with the model it runs on now and where that model comes from:",
      "- `round`, the proofer's: `sonnet`, the person's default",
      "- `fix-pass`, the crafter's: Claude Code's own default",
      "",
      "The models this repository's stages ran on, from Owlery's ledger:",
      "- `round` on `opus`: 7 runs, 1 failed or stopped, a mean cost of $0.84, converted at API prices; 3 work items ran every round on it, 2.33 rounds on average",
      "4 entries of the ledger named no model, and no line above counts them.",
      "",
      "Where a stage after the batch is worth another model, a more capable one for work at the core of a design or a less costly one for a small change, recommend it by the rule of your definition, in one more `iadd` block for each such stage, written so:",
      "",
      "```iadd",
      "recommend: <the stage>",
      "model: <fable, opus, sonnet or haiku>",
      "grounds: <why, and what the record above says the model costs, on one line>",
      "```",
      "",
      "Write no such block where every stage's model fits the work.",
      "",
      "",
    ]);
    expect(routePrompt({ ...built, models: { stages, record: [], unnamed: 0 } }).shown).toContain("\nOwlery's ledger names the model of no stage this repository ran.\n\nWhere a stage");
    expect(routePrompt(built).shown).not.toContain("recommend:");
  });

  it("says in the judgment of the route that nothing is built and gives no diff where no path changed, that the work item names no issue where no record of one stands, that Owlery holds no cost where no earlier work item has one, and that it read none in a pane, and cuts a diff longer than the bound", () => {
    const nothing = routePrompt({ ...built, issue: false, built: false, paths: [], diff: "", history: [] });
    expect(nothing.shown).toContain("\n- The issue: the work item names none, so no issue's text is among what you read\n");
    expect(nothing.shown).not.toContain("issue.md");
    expect(nothing.shown).toContain("\nOwlery holds no cost of this repository's earlier work items.\n\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n");
    expect(nothing.diff).toBe("");
    // A build whose paths Owlery read none of, against a base the order reads otherwise, is still a build, so the prompt never says that nothing is built where the judgment would record the head (round 1, finding 3).
    expect(routePrompt({ ...built, paths: [], diff: "" }).shown).toContain("\nThe branch holds a build, and Owlery read no path it changed outside the work item's directory against `main`: read its commits.\n");
    expect(routePrompt({ ...built, history: null }).shown).toContain("\nOwlery read no cost of this repository's earlier work items: the chain runs in a pane.\n\nThe branch changed these paths");
    expect(routePrompt({ ...built, diff: "x".repeat(PROMPT_DIFF_CHARS + 5) }).diff).toBe(`Their diff, its first ${String(PROMPT_DIFF_CHARS)} characters of ${String(PROMPT_DIFF_CHARS + 5)}. Read the files for the rest.\n\n${"x".repeat(PROMPT_DIFF_CHARS)}`);
  });

  it("names in the judgment of the route the destination the person chose, and a delegated merge only where the person delegated it", () => {
    const ends = " A route with no inspection ends at the branch whatever the destination: Owlery opens a pull request only at a cleared head, and merges only an inspected one.\n";
    expect(routePrompt({ ...built, merge: "the person" }).shown).toContain(`\nThe person chose "Open the pull request".${ends}`);
    // A routing that stops before the pull request reads `Merge` as the person's (`routeRows`), and the prompt names no merge whatever is given.
    expect(routePrompt({ ...built, destination: "stop before the pull request", merge: "the person" }).shown).toContain(`\nThe person chose "Stop at the branch".${ends}`);
    expect(routePrompt({ ...built, destination: "stop before the pull request", merge: "Owlery" }).shown).toContain(`\nThe person chose "Stop at the branch".${ends}`);
  });

  /** A ledger entry of a chain's stage of a work item of `/repos/owlery`, which ended at `endedAt`, costing `costUsd`. */
  const entry = (workItemId: number, kind: ChainStage["kind"], round: number, endedAt: number, costUsd: number | null, more: Partial<LedgerEntry> = {}): LedgerEntry => ({ workItemId, repo: "/repos/owlery", branch: `owlery/item-${String(workItemId)}`, stage: null, chain: { kind, round }, startedAt: endedAt - 1, endedAt, state: "finished", stopped: null, usage: { costUsd, converted: false, models: [] }, account: null, ...more });

  it("gives the judgment of the route one line for each earlier work item of the repository, the most recent first, with its rounds, the cost of its review and of its gate and inspection apart, and none of the work item judged, of another repository, or of no chain's stage", () => {
    const entries = [
      entry(1, "round", 1, 10, 0.5),
      entry(1, "fix-pass", 1, 11, 0.25),
      entry(1, "round", 2, 12, 0.25, { usage: { costUsd: 0.25, converted: true, models: [] } }),
      entry(1, "gate", 2, 13, null, { usage: null }),
      entry(1, "inspection", 2, 14, 0.4),
      entry(2, "route", 0, 30, 0.05),
      entry(2, "inspection", 0, 31, 0.3),
      entry(3, "round", 1, 40, 9),
      entry(4, "round", 1, 50, 9, { repo: "/repos/other" }),
      entry(5, "round", 1, 60, 9, { chain: null }),
    ];
    expect(routeHistory(entries, "/repos/owlery", 3)).toEqual([
      "owlery/item-2: no review round; rounds, fix passes and judgments $0.05; broad gate and inspection $0.30",
      "owlery/item-1: 2 review rounds; rounds, fix passes and judgments $1.00, converted at API prices; broad gate and inspection $0.40",
    ]);
    expect(routeHistory([], "/repos/owlery", 3)).toEqual([]);
    const many = Array.from({ length: ROUTE_HISTORY_ITEMS + 2 }, (_, index) => entry(index + 10, "round", 1, index, 0.1));
    expect(routeHistory(many, "/repos/owlery", 0)).toHaveLength(ROUTE_HISTORY_ITEMS);
    expect(routeHistory(many, "/repos/owlery", 0)[0]).toBe(`owlery/item-${String(ROUTE_HISTORY_ITEMS + 11)}: 1 review round; rounds, fix passes and judgments $0.10; broad gate and inspection $0.00`);
  });

  it("names the judgment of the route in the chain's sentences, and says what it judged, that the route is asked in the batch where its commit wrote the route question, built or not, and otherwise that the chain goes on once the work is built where nothing is", () => {
    expect(stageName("route", 0)).toBe("The orchestrator's judgment of the route");
    expect(stoppedSays("route", 0, "its answer names no route")).toBe("The orchestrator's judgment of the route failed: its answer names no route.");
    expect(routeJudgedSays("inspection", false, false)).toBe("The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.");
    expect(routeJudgedSays("whole", true, false)).toBe("The orchestrator judged the route: the whole Owl Chain.");
    expect(routeJudgedSays("inspection", false, true)).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(routeJudgedSays("whole", true, true)).toBe("The orchestrator judged the route: the whole Owl Chain. The route is asked in the work item's batch, on the question screen.");
    expect(routeJudgedSays("review", true, false)).toBe("The orchestrator judged the route: the review alone, which ends at the branch.");
    expect(routeJudgedSays("direct", true, false)).toBe("The orchestrator judged the route: direct, and your look decides that the work is done.");
    expect(routeJudgedSays("direct", false, false)).toBe("The orchestrator judged the route: direct, and your look decides that the work is done. The chain goes on once the work is built.");
  });
});

describe("the inspection's prompt", () => {
  const given = { run: 2, worktree: WORKTREE, directory: DIRECTORY, target: `${A} against main`, gate: null, rounds: [1, 2], decisions: true, frame: true, phases: true, changelog: true, issue: false, earlier: null, paths: ["feature.txt", `${DIRECTORY}/routing.md`], diff: "diff --git a/feature.txt b/feature.txt\n" };

  it("gives an inspector its run, the directory, the heading and the target line its verdict carries, the routing, every round record, the gate's record, the decisions, the frame, the phase records and the changelog where each stands, that no issue is named, the paths the branch changed and their diff", () => {
    const prompt = inspectionPrompt(given);
    expect(prompt.shown.split("\n")).toEqual([
      `Run 2 of the inspector on the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      "- Your section's heading: `## Run 2`",
      `- Your verdict's target line: \`target: ${A} against main\``,
      `- The routing: \`${DIRECTORY}/routing.md\``,
      `- The round records, the oldest first: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The broad gate's record: \`${DIRECTORY}/trail/gate.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      `- The frame: \`${DIRECTORY}/frame/\``,
      `- The phase records: \`${DIRECTORY}/trail/phases/\``,
      `- The changelog fragment: \`${DIRECTORY}/changelog.md\``,
      "- The issue: the work item names none, so no issue's text is among what you read",
      "",
      `Your answer is your run's section of the inspection, whole, from its heading to its end, in the form of the inspection's template that your definition names. Its verdict block holds the target line above and one \`Verdict:\` line, and no other line: Owlery adds who built the work and who inspected it, appends the section to \`${DIRECTORY}/inspection.md\` and commits it. Write no file of that worktree: read its files.`,
      "",
      "The branch changed these paths since it left its base:",
      "- `feature.txt`",
      `- \`${DIRECTORY}/routing.md\``,
      "",
    ]);
    expect(prompt.diff).toBe("Their diff:\n\ndiff --git a/feature.txt b/feature.txt\n");
    expect(givenInspection(promptText(prompt))).toEqual({ run: 2, heading: "## Run 2", target: `${A} against main` });
  });

  it("names the record of the issue the work item was picked from where it stands, in place of the line that the work item names none", () => {
    const lines = inspectionPrompt({ ...given, issue: true }).shown.split("\n");
    expect(lines).toContain(`- The issue the work item was picked from, as \`gh\` gave it at the work item's creation: \`${DIRECTORY}/issue.md\``);
    expect(lines.filter((line) => line.startsWith("- The issue"))).toHaveLength(1);
    expect(lines.indexOf(`- The changelog fragment: \`${DIRECTORY}/changelog.md\``) + 1).toBe(lines.findIndex((line) => line.startsWith("- The issue")));
  });

  it("names no record that does not stand, says where the branch changed no path, and cuts a diff longer than the bound at the bound", () => {
    const bare = inspectionPrompt({ ...given, run: 1, decisions: false, frame: false, phases: false, changelog: false, paths: [], diff: "" });
    for (const absent of ["decisions.md", "/frame/", "/trail/phases/", "changelog.md", "issue.md"]) expect(bare.shown, absent).not.toContain(absent);
    // A route with no review round, the inspection alone, has no round record to name.
    expect(inspectionPrompt({ ...given, rounds: [] }).shown).toContain("\n- The round records: none, since the work item's route takes no review round\n");
    expect(bare.shown).toContain("- Your section's heading: `## Run 1`\n");
    expect(bare.shown).toContain("The branch changed no path since it left its base.\n");
    expect(bare.diff).toBe("");
    const long = inspectionPrompt({ ...given, diff: "x".repeat(PROMPT_DIFF_CHARS + 5) });
    expect(long.diff).toBe(`Their diff, its first ${String(PROMPT_DIFF_CHARS)} characters of ${String(PROMPT_DIFF_CHARS + 5)}. Read the files for the rest.\n\n${"x".repeat(PROMPT_DIFF_CHARS)}`);
  });

  it("names the inspection a later commit lapsed, by its run and its cleared commit, and says that the paths and the diff are what changed since that commit, while the target line stays the gate's commit against the base", () => {
    const after = inspectionPrompt({ ...given, run: 3, earlier: { run: 2, commit: B }, paths: ["later.txt"], diff: "diff --git a/later.txt b/later.txt\n" });
    expect(after.shown.split("\n").slice(4, 16)).toEqual([
      `- Your verdict's target line: \`target: ${A} against main\``,
      `- The routing: \`${DIRECTORY}/routing.md\``,
      `- The round records, the oldest first: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The broad gate's record: \`${DIRECTORY}/trail/gate.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      `- The frame: \`${DIRECTORY}/frame/\``,
      `- The phase records: \`${DIRECTORY}/trail/phases/\``,
      `- The changelog fragment: \`${DIRECTORY}/changelog.md\``,
      "- The issue: the work item names none, so no issue's text is among what you read",
      `- The inspection this run follows: run 2 of \`${DIRECTORY}/inspection.md\` cleared \`${B}\`, and a commit after it lapsed that inspection`,
      "",
      `Your answer is your run's section of the inspection, whole, from its heading to its end, in the form of the inspection's template that your definition names. Its verdict block holds the target line above and one \`Verdict:\` line, and no other line: Owlery adds who built the work and who inspected it, appends the section to \`${DIRECTORY}/inspection.md\` and commits it. Write no file of that worktree: read its files.`,
    ]);
    expect(after.shown.split("\n").slice(-4)).toEqual(["", "The branch changed these paths since the commit run 2 cleared:", "- `later.txt`", ""]);
    expect(after.diff).toBe("Their diff:\n\ndiff --git a/later.txt b/later.txt\n");
    expect(inspectionPrompt({ ...given, earlier: { run: 1, commit: B }, paths: [], diff: "" }).shown).toContain("\nThe branch changed no path since the commit run 1 cleared.\n");
    expect(inspectionPrompt(given).shown).not.toContain("The inspection this run follows");
  });

  it("names the gate's newest run where it passed on a commit before the target, under the gate's record, and says that no path of the gate's input differs between the two, and names no run where the gate passed on the target (S8)", () => {
    const lines = inspectionPrompt({ ...given, gate: B }).shown.split("\n");
    const record = lines.indexOf(`- The broad gate's record: \`${DIRECTORY}/trail/gate.md\``);
    expect(lines[record + 1]).toBe(`- The broad gate's newest run passed on \`${B}\`, a commit before your target, and no path of the gate's input, as \`Check inputs\` of \`agentory/config.json\` names it, differs between that commit and your target`);
    expect(inspectionPrompt(given).shown).not.toContain("newest run passed on");
  });

  it("gives the ruling on an inspector's question who asks and in which stage, and the question with the run it stands in and no option", () => {
    const prompt = rulingPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, by: "inspector", asked: "inspection", asks: [undecidedAsk(3, "Does the frame's item 4 cover a renamed branch?")], decisions: false }).shown;
    expect(prompt).toContain("- Who asks: the inspector, in the inspector's session\n\nIts question:\n\n1. Does the frame's item 4 cover a renamed branch?\n   - Why the inspector cannot answer it: The inspector asked it in place of a verdict, in run 3 of inspection.md.\n\nDecide each question");
    expect(undecidedAsk(3, "Does it?")).toEqual({ asks: "Does it?", grounds: "The inspector asked it in place of a verdict, in run 3 of inspection.md.", options: [], default: null });
  });
});

describe("the record of the calls a role's rule refused", () => {
  const HEAD_LINES = [`# Refused calls: ${NAME}`, "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|"];

  it("opens with a heading and one table, and holds one row for each call: the stage, the role, the tool, what the call does and the rule", () => {
    const text = refusalsText(null, NAME, { kind: "round", round: 2, role: "proofer", calls: [{ tool: "Write", action: "write", rule: "no-write" }, { tool: "Bash", action: "run", rule: "no-command" }] });
    expect(text.split("\n")).toEqual([...HEAD_LINES, "| round 2 | proofer | Write | writes a file | no-write |", "| round 2 | proofer | Bash | runs a command | no-command |", ""]);
  });

  it("adds the rows of a later stage below the ones the file holds, whether or not the file ends with a line end, and names a fix pass, a judgment and a ruling by their rounds", () => {
    const first = refusalsText(null, NAME, { kind: "fix-pass", round: 1, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    const second = refusalsText(first, NAME, { kind: "judgment", round: 2, role: "orchestrator", calls: [{ tool: "WebFetch", action: "other", rule: "other" }, { tool: "Read", action: "read", rule: "other" }] });
    const rows = ["| fix pass 1 | crafter | Write | writes a file | outside-worktree |", "| judgment 2 | orchestrator | WebFetch | something else | other |", "| judgment 2 | orchestrator | Read | reads a file | other |"];
    expect(second.split("\n")).toEqual([...HEAD_LINES, ...rows, ""]);
    expect(refusalsText(first.trimEnd(), NAME, { kind: "judgment", round: 2, role: "orchestrator", calls: [{ tool: "WebFetch", action: "other", rule: "other" }, { tool: "Read", action: "read", rule: "other" }] })).toBe(second);
    expect(refusalsText(second, NAME, { kind: "ruling", round: 2, role: "orchestrator", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")).toEqual([...HEAD_LINES, ...rows, "| ruling 2 | orchestrator | Bash | runs a command | no-command |", ""]);
  });

  it("names a build stage's row by the phase it builds, `build 2`, and reads that row back as the stage of kind `build` and round 2 (Scope item 1 of #54)", () => {
    const text = refusalsText(null, NAME, { kind: "build", round: 2, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    expect(text.split("\n")).toEqual([...HEAD_LINES, "| build 2 | crafter | Write | writes a file | outside-worktree |", ""]);
    expect(readRefusals(text)).toEqual({ refusals: [{ kind: "build", round: 2, rule: "outside-worktree" }], unread: 0 });
  });

  it("writes a tool's name on one line of one cell, 100 characters of it at most", () => {
    const text = refusalsText(null, NAME, { kind: "round", round: 1, role: "proofer", calls: [{ tool: " mcp|a\nb\t c ", action: "other", rule: "other" }, { tool: "x".repeat(101), action: "other", rule: "other" }] });
    expect(text.split("\n").slice(4)).toEqual(["| round 1 | proofer | mcp/a b c | something else | other |", `| round 1 | proofer | ${"x".repeat(100)} | something else | other |`, ""]);
  });
});

describe("the routing a first start writes", () => {
  it("declares the branch through the review chain, names the session as planner and implementer, and holds no Automation row but where an answer is given, which it holds before the branch's row with a sentence on who gave it", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23");
    expect(declaredBranch(text)).toBe("owlery/cleared-work");
    expect(text.split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | open the pull request |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Branch | owlery/cleared-work |",
      "",
      "Answered 2026-11-23 by Owlery, at the first start of the work item's chain.",
      "",
      "## Why this way",
      "",
      "The branch was built in the person's own session, and its chain was started for an inspection of it.",
      "",
    ]);
    for (const answer of ["yes", "no"] as const) {
      const answered = routingText(NAME, "owlery/cleared-work", "2026-11-23", answer);
      expect(answered.split("\n")).toEqual(text.replace("| Branch |", `| Automation | ${answer} |\n| Branch |`).replace("an inspection of it.", "an inspection of it. The session that started the chain gave the answer on `Automation`.").split("\n"));
      expect([declaredBranch(answered), routingAnswer(answered, "Automation")]).toEqual(["owlery/cleared-work", answer]);
    }
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null)).toBe(text);
    expect(routingAnswer(text, "Automation")).toBeNull();
  });

  it("declares the branch of a work item made from an issue with no route given with the rows a first start writes, no Automation row, and a line that says Owlery answered it at the creation from that issue", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, 7);
    expect(declaredBranch(text)).toBe("owlery/cleared-work");
    expect(text.split("\n").slice(0, 10)).toEqual(routingText(NAME, "owlery/cleared-work", "2026-11-23").split("\n").slice(0, 10));
    expect(text.split("\n").slice(10)).toEqual([
      "Answered 2026-11-23 by Owlery, at the work item's creation from issue #7.",
      "",
      "## Why this way",
      "",
      "The work item was made from issue #7, which `issue.md` beside this file holds as it stood then. The person's own session plans and builds the work, and the work goes through the review chain to a pull request.",
      "",
    ]);
    expect(routingAnswer(text, "Automation")).toBeNull();
  });

  it("answers who implemented as the routing's row says it, which a verdict names as a builder: the session of a routing the daemon wrote, another answer as it stands, and none where no such row stands, where the row is written twice, and where a renderer hides it", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23");
    expect(routingAnswer(text, "Implementation")).toBe("the session");
    expect(routingAnswer(text.replace("| Implementation | the session |", "| Implementation | crafter |"), "Implementation")).toBe("crafter");
    expect(routingAnswer(text.replace("| Implementation | the session |\n", ""), "Implementation")).toBeNull();
    expect(routingAnswer(text.replace("| Implementation | the session |", "| Implementation | crafter |\n| Implementation | the session |"), "Implementation")).toBeNull();
    expect(routingAnswer(text.replace("| Implementation | the session |", "<!--\n| Implementation | the session |\n-->"), "Implementation")).toBeNull();
    expect(routingAnswer("", "Implementation")).toBeNull();
  });

  const answer = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]): RouteAnswer => ({ route, destination, answered: "2026-11-29" });

  it("writes the rows of the route and the destination the person chose, as `docs/iadd.md` *A work item's route* gives them, with the day of the answer and the window's words, and today's text where no answer is given", () => {
    const rows = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]) => routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination)));
    // A routing written with no choice of models holds no `Models` row, so it chooses none.
    const whole = { review: "through the review chain", destination: "open the pull request", inspection: "the inspector", merge: "the person", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: null, models: { reads: true, choice: new Map() } };
    expect(rows("whole", "pull-request")).toEqual(whole);
    expect(rows("whole", "stop")).toEqual({ ...whole, destination: "stop before the pull request" });
    expect(rows("whole", "merge")).toEqual({ ...whole, merge: "Owlery" });
    expect(rows("left", "merge")).toEqual({ ...whole, merge: "Owlery", left: { judged: null } });
    expect(rows("inspection", "pull-request")).toEqual({ ...whole, review: "straight to the PR" });
    expect(rows("inspection", "merge")).toEqual({ ...whole, review: "straight to the PR", merge: "Owlery" });
    expect(rows("review", "stop")).toEqual({ ...whole, destination: "stop before the pull request", inspection: "none" });

    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("review", "stop")).split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | stop before the pull request |",
      "| Inspection | none |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Branch | owlery/cleared-work |",
      "",
      'Answered 2026-11-29 by the person, in the "New work item" form of Owlery\'s window.',
      "",
      "## Why this way",
      "",
      'The person chose the route "Review only" and "Stop at the branch". The person\'s own session plans and builds the work.',
      "",
    ]);
    const merged = routingText(NAME, "owlery/cleared-work", "2026-11-23", "no", answer("inspection", "merge"));
    expect(merged).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | Owlery |\n| Planning | the session |\n| Implementation | the session |\n| Automation | no |\n| Branch | owlery/cleared-work |\n");
    expect(merged).toContain('The person chose the route "Inspection only" and "Merge into the work item\'s base". The person\'s own session plans and builds the work. The session that started the chain gave the answer on `Automation`.\n');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("whole", "pull-request"))).toContain('\n| Merge | the person |\n');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("whole", "pull-request"))).toContain('The person chose the route "Whole Owl Chain" and "Open the pull request".');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null)).toBe(routingText(NAME, "owlery/cleared-work", "2026-11-23"));
  });

  it("writes the whole Owl Chain's rows and `Automation` `yes` for a route left to the orchestrator, and ends *Why this way* with who judges the route and the `route` block that waits for its judgment", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "pull-request"));
    expect(left.split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | open the pull request |",
      "| Inspection | the inspector |",
      "| Merge | the person |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Automation | yes |",
      "| Branch | owlery/cleared-work |",
      "",
      "Answered 2026-11-29 by the person, who left the route to the orchestrator.",
      "",
      "## Why this way",
      "",
      'The person left the route to the orchestrator and chose "Open the pull request". The run goes on without stopping for a question. The person\'s own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.',
      "",
      "```iadd",
      "route: left to the orchestrator",
      "```",
      "",
    ]);
    expect(routeRows(left)?.left).toEqual({ judged: null });
    expect(routingAnswer(left, "Automation")).toBe("yes");
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", "yes", answer("left", "pull-request"))).toBe(left);
    for (const route of ["whole", "inspection", "review"] as const) expect(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, "stop")))?.left, route).toBeNull();
  });

  it("writes for a creation from an issue whose route is left to the orchestrator who judges the route, then the issue it was made from, which closes the prose, then the `route` block that waits for the judgment (*Scope* item 1)", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "pull-request"), 7);
    expect(left).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator.\n");
    expect(left.endsWith("The person's own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain. The work item was made from issue #7, which `issue.md` beside this file holds as it stood then.\n\n```iadd\nroute: left to the orchestrator\n```\n")).toBe(true);
    expect(routeRows(left)?.left).toEqual({ judged: null });
  });

  it("writes each of the four judged routes into a routing left to it as `JUDGED_ROWS` gives its `Review` and `Inspection` rows, with the block's four lines and every other line as it was, `Destination` and `Merge` among them", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "merge"));
    const before = left.split("\n");
    const rows: Record<keyof typeof JUDGED_ROWS, [string, string]> = { whole: ["through the review chain", "the inspector"], inspection: ["straight to the PR", "the inspector"], review: ["through the review chain", "none"], direct: ["straight to the PR", "none"] };
    for (const [route, [review, inspection]] of Object.entries(rows) as [keyof typeof JUDGED_ROWS, [string, string]][]) {
      expect(JUDGED_ROWS[route], route).toEqual({ review, inspection });
      const judged = judgedRoutingText(left, { route, grounds: `Judged ${route}.`, look: route === "direct" ? "Read the hero." : null }, HEAD, "2026-11-30");
      expect(judged.split("\n"), route).toEqual([
        ...before.slice(0, 4),
        `| Review | ${review} |`,
        "| Destination | open the pull request |",
        `| Inspection | ${inspection} |`,
        "| Merge | Owlery |",
        ...before.slice(8, -3),
        "route: left to the orchestrator",
        "judged: 2026-11-30",
        `read: ${HEAD}`,
        "by: orchestrator",
        `grounds: Judged ${route}.`,
        "```",
        "",
      ]);
      expect(routeRows(judged), route).toEqual({ review, destination: "open the pull request", inspection, merge: "Owlery", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: { judged: { day: "2026-11-30", read: HEAD, by: "orchestrator", grounds: `Judged ${route}.` } }, models: { reads: true, choice: new Map() } });
    }
    // A routing whose `Inspection` row is absent or written twice reads as `the inspector`, so a route that takes no inspection is refused there, and nothing is written.
    const routed = { route: "review" as const, grounds: "Rounds alone.", look: null };
    for (const unread of [left.replace("| Inspection | the inspector |\n", ""), left.replace("| Inspection | the inspector |", "| Inspection | the inspector |\n| Inspection | the inspector |")]) {
      expect(() => judgedRoutingText(unread, routed, null, "2026-11-30")).toThrow("the routing's rows do not read as the route judged, `Review` `through the review chain` with `Inspection` `none`: a row of the two is absent or written twice");
      expect(() => judgedRoutingText(unread, { route: "direct", grounds: "Taste.", look: "Read the hero." }, null, "2026-11-30")).toThrow("the routing's rows do not read as the route judged, `Review` `straight to the PR` with `Inspection` `none`: a row of the two is absent or written twice");
    }
  });

  it("writes the orchestrator's judgment into a routing left to it: the `Review` row of the route judged, `Inspection` `the inspector`, and the block's four lines, with every other line as it was", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "merge"));
    const grounds = { route: "inspection" as const, grounds: "One heading's words change,\nand nothing a check reads.", look: null };
    const judged = judgedRoutingText(left, grounds, null, "2026-11-30");
    const before = left.split("\n");
    expect(judged.split("\n")).toEqual([
      ...before.slice(0, 4),
      "| Review | straight to the PR |",
      ...before.slice(5, -3),
      "route: left to the orchestrator",
      "judged: 2026-11-30",
      "read: nothing built",
      "by: orchestrator",
      "grounds: One heading's words change, and nothing a check reads.",
      "```",
      "",
    ]);
    expect(routeRows(judged)).toEqual({ review: "straight to the PR", destination: "open the pull request", inspection: "the inspector", merge: "Owlery", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: { judged: { day: "2026-11-30", read: null, by: "orchestrator", grounds: "One heading's words change, and nothing a check reads." } }, models: { reads: true, choice: new Map() } });
    const whole = judgedRoutingText(left.replace("| Inspection | the inspector |", "| Inspection | none |"), { route: "whole", grounds: "It changes the protocol.", look: null }, HEAD, "2026-11-30");
    expect(routeRows(whole)).toMatchObject({ review: "through the review chain", inspection: "the inspector", left: { judged: { read: HEAD, grounds: "It changes the protocol." } } });
    // A row written twice holds no value, which reads as `the inspector`, so the judgment leaves both lines as they stand.
    const twice = left.replace("| Inspection | the inspector |", "| Inspection | none |\n| Inspection | none |");
    expect(judgedRoutingText(twice, grounds, null, "2026-11-30")).toContain("| Inspection | none |\n| Inspection | none |\n");
    // A judgment made again, on the built diff, takes the earlier one's place in the block.
    const again = judgedRoutingText(judged, { route: "whole", grounds: "The build reaches the protocol.", look: null }, HEAD, "2026-12-01");
    expect(again.split("\n")).toEqual([...before.slice(0, -3), "route: left to the orchestrator", "judged: 2026-12-01", `read: ${HEAD}`, "by: orchestrator", "grounds: The build reaches the protocol.", "```", ""]);
    // A routing with no block that leaves the route to the orchestrator takes no judgment: the person's, and one whose two blocks leave it to nobody.
    for (const taken of [routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("inspection", "merge")), `${left}\n\`\`\`iadd\nroute: left to the orchestrator\n\`\`\`\n`]) expect(() => judgedRoutingText(taken, grounds, null, "2026-11-30")).toThrow("the routing holds no `route` block that leaves the route to the orchestrator");
    // A commit the block does not take is the block reader's refusal.
    expect(() => judgedRoutingText(left, grounds, "c".repeat(64), "2026-11-30")).toThrow("does not read whole as `read: <value>`");
  });

  it("writes the rows of a route the person chose in a Claude Code pane as the form's, with the pane's answered line and *Why this way*", () => {
    const pane = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]): RouteAnswer => ({ ...answer(route, destination), in: "pane" });
    for (const [route, destination] of [["whole", "pull-request"], ["left", "stop"], ["inspection", "stop"], ["review", "stop"]] as const) {
      expect(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane(route, destination))), `${route} ${destination}`).toEqual(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination))));
    }
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane("inspection", "stop")).split("\n").slice(-6)).toEqual([
      "Answered 2026-11-29 by the person, in a Claude Code pane of Owlery.",
      "",
      "## Why this way",
      "",
      'The person chose the route "Inspection only" and "Stop at the branch" in a Claude Code pane of Owlery, before its first edit. The person\'s own session plans and builds the work.',
      "",
    ]);
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", "no", pane("review", "stop"))).toContain('\nThe person chose the route "Review only" and "Stop at the branch" in a Claude Code pane of Owlery, before its first edit. The person\'s own session plans and builds the work. The session that started the chain gave the answer on `Automation`.\n');
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane("left", "pull-request"));
    expect(routingAnswer(left, "Automation")).toBe("yes");
    expect(left).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator in a Claude Code pane of Owlery.\n");
    expect(left).toContain('\nThe person left the route to the orchestrator in a Claude Code pane of Owlery and chose "Open the pull request". The run goes on without stopping for a question. The person\'s own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.\n');
  });

  it("reads who answered from `OWLERY_ROUTE`'s `in`: a pane where it says `pane`, the form where it is absent or says `form`, and no route where it says anything else", () => {
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29","in":"pane"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29","in":"form"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29" });
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29" });
    expect(routeAnswerOf('{"route":"direct","destination":null,"answered":"2026-11-29","in":"pane"}')).toBe("direct");
    for (const by of ['"window"', '"Pane"', "null", "1", '["pane"]'])
      for (const route of ['"route":"inspection","destination":"stop"', '"route":"direct","destination":null'])
        expect(routeAnswerOf(`{${route},"answered":"2026-11-29","in":${by}}`), `${route} ${by}`).toBeNull();
  });

  it("writes, for a work item made from an issue, the rows and the answer of the route the person chose, and closes its Why this way with the issue that issue.md holds", () => {
    const ISSUE = " The work item was made from issue #7, which `issue.md` beside this file holds as it stood then.";
    for (const [route, destination] of [["whole", "pull-request"], ["whole", "merge"], ["left", "stop"], ["inspection", "pull-request"], ["review", "stop"]] as const) {
      const lines = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination)).split("\n");
      // The prose of Why this way stands two lines under its heading; a route left to the orchestrator keeps its `route` block below that prose.
      const why = lines.indexOf("## Why this way") + 2;
      expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination), 7).split("\n"), `${route} ${destination}`).toEqual([...lines.slice(0, why), `${lines[why] ?? ""}${ISSUE}`, ...lines.slice(why + 1)]);
    }
  });

  it("names the framer and the crafter in the routing of a hand-over, with no route given and under each route, and says in Why this way that the person handed the work over in the form, in place of the sentence that names the person's own session; every other routing names the session in both rows (#55, Scope item 2)", () => {
    const HANDED = 'Handed over 2026-11-23 by the person, in the "New work item" form of Owlery\'s window.';
    for (const given of [null, answer("whole", "pull-request"), answer("left", "stop"), answer("inspection", "stop"), answer("review", "stop")]) {
      const kept = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7);
      const handed = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7, new Map(), null, true);
      const said = given?.route ?? "none";
      expect([routingAnswer(kept, "Planning"), routingAnswer(kept, "Implementation")], said).toEqual(["the session", "the session"]);
      expect([routeRows(handed)?.planning, routeRows(handed)?.implementation], said).toEqual(["framer", "crafter"]);
      const rows = kept.replace("| Planning | the session |\n| Implementation | the session |", "| Planning | framer |\n| Implementation | crafter |");
      const why = given === null ? rows.replace("The person's own session plans and builds the work, and the work goes", `${HANDED} The work goes`) : rows.replace("The person's own session plans and builds the work.", HANDED);
      expect(handed, said).toBe(why);
      expect(handed, said).not.toContain("own session");
    }
  });

  it("reads the route a pane's environment names in `OWLERY_ROUTE`: a route with its destination and the day, the direct route, and none for a value that does not read", () => {
    expect(routeAnswerOf('{"route":"review","destination":"stop","answered":"2026-11-29"}')).toEqual({ route: "review", destination: "stop", answered: "2026-11-29" });
    for (const route of ["whole", "left", "inspection"] as const) {
      for (const destination of ["stop", "pull-request", "merge"] as const) expect(routeAnswerOf(JSON.stringify({ route, destination, answered: "2026-11-29" })), `${route} ${destination}`).toEqual({ route, destination, answered: "2026-11-29" });
    }
    expect(routeAnswerOf('{"route":"direct","destination":null,"answered":"2026-11-29"}')).toBe("direct");
    for (const unread of [
      "",
      "review",
      "null",
      "[]",
      '{"route":"review","destination":"pull-request","answered":"2026-11-29"}',
      '{"route":"review","destination":"merge","answered":"2026-11-29"}',
      '{"route":"direct","destination":"stop","answered":"2026-11-29"}',
      '{"route":"whole","destination":null,"answered":"2026-11-29"}',
      '{"route":"whole","destination":"pull-request"}',
      '{"route":"whole","destination":"pull-request","answered":"29 November"}',
      '{"route":"constructor","destination":"pull-request","answered":"2026-11-29"}',
      '{"route":"whole","destination":"toString","answered":"2026-11-29"}',
    ])
      expect(routeAnswerOf(unread), unread).toBeNull();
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
    expect(stepOwed(standingOf(inspection))).toEqual({ is: "gate", round: 0, head: HEAD });
  });
});

describe("the route question a pane puts (`routeQuestions`)", () => {
  const offered = (value: RouteName) => {
    const option = ROUTE_OPTIONS.find((route) => route.value === value);
    return { label: option?.label, description: option?.hint };
  };

  it("asks the route and where the run ends in one call, and the two routes outside IADD in a second, with the form's labels and hints, and no merge", () => {
    const { ask, apart } = routeQuestions();
    expect(ask).toEqual({
      questions: [
        {
          header: "Route",
          question: "Which route does this work take?",
          multiSelect: false,
          options: [offered("whole"), offered("left"), offered("inspection"), { label: "Review only, or direct", description: "A route outside IADD, which you alone choose: review rounds with no inspection, or one agent with no records. The next question chooses one." }],
        },
        {
          header: "Done",
          question: 'Where does the run end? Owlery merges a pull request only where the person chose it in Owlery\'s window, so this pane offers no merge. The answer is not read under "Review only", which stops at the branch, or under "Direct, no records".',
          multiSelect: false,
          options: [
            { label: "Open the pull request", description: "This session opens the pull request once the inspection is cleared." },
            { label: "Stop at the branch", description: "The branch stays where the chain leaves it." },
          ],
        },
      ],
    });
    expect(apart).toEqual({ questions: [{ header: "Route", question: "Which route outside IADD does this work take?", multiSelect: false, options: [offered("review"), offered("direct")] }] });
  });

  it("offers each of the form's routes once across the two calls, and each destination of `DESTINATION_LABELS`, within the two to four options `AskUserQuestion` takes a question", () => {
    const { ask, apart } = routeQuestions();
    const [route, done] = ask.questions;
    expect([...(route?.options.slice(0, 3) ?? []), ...(apart.questions[0]?.options ?? [])].map(({ label }) => label)).toEqual(ROUTE_OPTIONS.map(({ label }) => label));
    expect(done?.options.map(({ label }) => label)).toEqual([DESTINATION_LABELS["pull-request"], DESTINATION_LABELS.stop]);
    for (const question of [...ask.questions, ...apart.questions]) {
      expect(question.options.length, question.header).toBeGreaterThanOrEqual(2);
      expect(question.options.length, question.header).toBeLessThanOrEqual(4);
      expect(question.header.length, question.header).toBeLessThanOrEqual(12);
      expect(question.options.filter(({ label }) => /merge/iu.test(label)), question.header).toEqual([]);
    }
  });
});

describe("a chain as the store reads it", () => {
  const stage = (more: Partial<ChainStage> = {}): ChainStage => ({ kind: "round", round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: 4, refusals: 0, gate: null, ...more });
  const GATE: ChainStage = stage({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: 0, output: true } });
  const chain = (more: Partial<Chain> = {}): Chain => ({ state: "rested", says: "The inspector cleared ccccccc, after round 1.", stages: [stage()], since: 5, ...more });

  it("reads a chain that rests as it was stored, with the time it took its state, each stage naming no headless session, and none as none", () => {
    expect(chainRead(chain(), 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    expect(chainRead(null, 9)).toBeNull();
    expect(chainRead(undefined, 9)).toBeNull();
    // Only the fields of a chain, whatever else the file's entry carries.
    expect(chainRead({ ...chain(), extra: 1 } as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    // A chain that rests at the end of its route keeps that through a restart of the daemon, and a value no build writes reads as none (#393 round 1, finding 1).
    expect(chainRead(chain({ atEnd: true }), 9)).toEqual(chain({ atEnd: true, stages: [stage({ headlessId: null })] }));
    expect(chainRead({ ...chain(), atEnd: "yes" } as unknown as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    // A chain that rests on its request's hold keeps that through a restart, so the batch's answer starts it then too, and a value no build writes reads as none (#55, Scope item 4).
    expect(chainRead(chain({ waits: "request" }), 9)).toEqual(chain({ waits: "request", stages: [stage({ headlessId: null })] }));
    expect(chainRead({ ...chain(), waits: true } as unknown as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
  });

  it("reads a chain written before a chain kept the time of its state as in that state since its newest stage ended, since that stage started where it did not end, and since 0 where it holds no stage", () => {
    const { since: _since, ...written } = chain({ stages: [stage(), stage({ round: 2, startedAt: 3, endedAt: 4 })] });
    expect(isChain(written)).toBe(true);
    expect(chainRead(written, 9)?.since).toBe(4);
    expect(chainRead({ ...written, stages: [stage({ startedAt: 3, endedAt: null, state: "failed" })] }, 9)?.since).toBe(3);
    expect(chainRead({ ...written, stages: [] }, 9)?.since).toBe(0);
  });

  it("reads a chain an earlier build stored with a stage of the kind `seal` as one whose stage is of the kind `inspection`, so the file that holds it is read whole", () => {
    const earlier = { ...chain(), stages: [stage(), { ...stage({ round: 1, startedAt: 3, endedAt: 4 }), kind: "seal" }] } as unknown;
    expect(isChain(earlier)).toBe(true);
    expect(chainRead(earlier as Chain, 9)?.stages.map(({ kind }) => kind)).toEqual(["round", "inspection"]);
  });

  it("reads no chain whose stage names a kind no build stored, a member name of Object.prototype among them", () => {
    for (const kind of ["constructor", "toString", "__proto__", "hasOwnProperty", "sealed"]) expect(isChain({ ...chain(), stages: [{ ...stage(), kind }] }), kind).toBe(false);
  });

  it("reads a chain stored running as stopped: its sentence says that the daemon ended while the stage ran, and the stage that was working has failed", () => {
    const working = stage({ kind: "fix-pass", round: 2, state: "working", endedAt: null, headlessId: 9 });
    expect(chainRead(chain({ state: "running", says: "The fix pass of round 2 is running.", stages: [stage(), working] }), 9)).toEqual({
      state: "stopped",
      // Stopped since the clock of the daemon that reads it, not since the chain began to run.
      since: 9,
      says: "The daemon ended while the fix pass of round 2 ran.",
      stages: [stage({ headlessId: null }), { ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }],
    });
    expect(chainRead(chain({ state: "running", says: "Review round 1 is running.", stages: [stage({ state: "working", endedAt: null })] }), 9)?.says).toBe("The daemon ended while review round 1 ran.");
    const gate = stage({ kind: "gate", round: 2, state: "working", endedAt: null, headlessId: null, gate: { command: "true", exitCode: null, output: false } });
    expect(chainRead(chain({ state: "running", says: "The broad gate is running.", stages: [gate] }), 9)).toMatchObject({ says: "The daemon ended while the broad gate ran.", stages: [{ ...gate, state: "failed", failure: "the daemon ended while the stage ran" }] });
    // A chain that was between two stages had none working.
    expect(chainRead(chain({ state: "running", says: "Owlery is reading the work item's records." }), 9)).toMatchObject({ state: "stopped", since: 9, says: "The daemon ended while the chain ran.", stages: [stage({ headlessId: null })] });
  });

  it("keeps the process id of the stage the daemon's end cut, so the next daemon can end that process, and reads a process id no build writes as none (#55, Scope item 8)", () => {
    const working = stage({ kind: "build", round: 1, state: "working", endedAt: null, headlessId: 9, pid: 4321 });
    expect(chainRead(chain({ state: "running", says: "The build of phase 1 is running.", stages: [working] }), 9)?.stages).toEqual([{ ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }]);
    for (const pid of [0, -1, 2.5, "4321", null]) expect(chainRead(chain({ stages: [{ ...stage(), pid } as unknown as ChainStage] }), 9)?.stages[0], JSON.stringify(pid)).toEqual(stage({ headlessId: null }));
  });

  it("reads a cut stage's process as its own where `ps -o lstart=` names a start no earlier than the second the stage started in and within a minute of it, as none where ps exited naming no process, and as running where ps printed what it cannot read (#55, Scope item 8)", () => {
    const at = new Date(2026, 11, 1, 10, 23, 45, 600).getTime();
    expect(cutStageRuns("Tue Dec  1 10:23:45 2026", at)).toBe(true);
    expect(cutStageRuns("Tue Dec  1 10:23:46 2026\n", at)).toBe(true);
    expect(cutStageRuns("Tue Dec  1 10:24:45 2026", at)).toBe(true);
    // A process that started long after the stage took an id the system gave again, as after a restart of the machine.
    expect(cutStageRuns("Tue Dec  1 10:24:46 2026", at)).toBe(false);
    expect(cutStageRuns("Wed Dec  2 08:00:00 2026", at)).toBe(false);
    expect(cutStageRuns("Mon Nov 30 22:00:00 2026", at)).toBe(false);
    expect(cutStageRuns("Tue Dec  1 10:23:44 2026", at)).toBe(false);
    expect(cutStageRuns("Wed Dec 31 23:59:59 2025", at)).toBe(false);
    expect(cutStageRuns(null, at)).toBe(false);
    for (const printed of ["", "yesterday", "Tue Foo  1 10:23:45 2026", "2026-12-01T10:23:45"]) expect(cutStageRuns(printed, at), printed).toBe(true);
  });

  it("says that the inspector stayed undecided after the rulings the daemon asks, that Owlery holds the merge for the heavy decisions and the steps, and that the branch commits a path the ignore rules ignore (#55, Scope items 9, 10 and 12)", () => {
    expect([undecidedCeilingSays(1), undecidedCeilingSays(2)]).toEqual(["The inspector stayed undecided after 1 ruling, so the chain stops.", "The inspector stayed undecided after 2 rulings, so the chain stops."]);
    expect(heavyUnreadSays).toBe("Owlery holds the merge until you have read the work item's heavy decisions and taken its steps.");
    expect(ignoredSentSays(".env")).toBe("The branch commits .env, which the repository's ignore rules ignore, and Owlery sends no such file.");
  });

  it("says that a chain waits for a pane of its work item that works, and, given the worktree's setup command, that it waits for that command for as long as it runs, that ending it lets the chain go on, and names the command (#55, Scope item 6)", () => {
    expect(paneWorksSays()).toBe("The chain waits for the work item's pane to finish before the next stage.");
    expect(paneWorksSays("pnpm install && pnpm run watch")).toBe("The chain waits for the worktree's setup command to end, for as long as it runs, before the next stage; end the command to go on: pnpm install && pnpm run watch");
  });

  it("says why a chain the daemon's end cut did not start again at the next daemon's start, from a reason of either case and with or without its stop, ending on one stop (#55, Scope item 8)", () => {
    expect(cutNotResumedSays("the work item has no branch yet")).toBe("The chain did not start again after the daemon's end. The work item has no branch yet.");
    expect(cutNotResumedSays("The worktree holds a change no commit holds, at notes.txt.")).toBe("The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at notes.txt.");
  });

  it("reads a stage that a build before the gate stored, which holds no gate field, with no gate's run, and a gate's stage with its run: the command, the exit code and whether output is kept, and nothing else the file's entry carries", () => {
    const { gate: _gate, ...before } = stage();
    const written = { ...chain(), stages: [before, GATE] };
    expect(isChain(written)).toBe(true);
    expect(chainRead(written, 9)?.stages).toEqual([stage({ headlessId: null }), GATE]);
    const more = { ...chain(), stages: [{ ...GATE, gate: { ...GATE.gate, pid: 7 } }] };
    expect(isChain(more)).toBe(true);
    expect(chainRead(more as Chain, 9)?.stages).toEqual([GATE]);
    // A run whose command still runs, and one no process exited of, hold no exit code.
    expect(isChain(chain({ stages: [stage({ kind: "gate", gate: { command: "true", exitCode: null, output: false } })] }))).toBe(true);
    for (const gate of [{}, "true", 0, [], { command: 1, exitCode: 0, output: true }, { command: "true", exitCode: "0", output: true }, { command: "true", exitCode: 0, output: "yes" }, { command: "true", exitCode: 0 }, { command: "true", output: true }, { exitCode: 0, output: true }]) {
      expect(isChain({ ...chain(), stages: [{ ...GATE, gate }] }), JSON.stringify(gate)).toBe(false);
    }
  });

  it("names the broad gate in a chain's sentences, whatever round it follows", () => {
    expect(runningSays("gate", 2)).toBe("The broad gate is running.");
    expect(stoppedSays("gate", 2, "the command exited with code 3")).toBe("The broad gate failed: the command exited with code 3.");
    expect(refusalsText(null, NAME, { kind: "gate", round: 2, role: "inspector", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")[4]).toBe("| gate 2 | inspector | Bash | runs a command | no-command |");
  });

  it("names the inspector's session in a chain's sentences, whatever round it follows, and says an inspection and a withheld verdict", () => {
    expect(runningSays("inspection", 2)).toBe("The inspector's session is running.");
    expect(stoppedSays("inspection", 2, "its answer holds no section of the inspection")).toBe("The inspector's session failed: its answer holds no section of the inspection.");
    expect(clearedSays(2, HEAD)).toBe("The inspector cleared ccccccc, after round 2.");
    expect(withheldSays("The changelog names `gone.ts`, which the tree does not hold.")).toBe("The inspector withheld its verdict: The changelog names `gone.ts`, which the tree does not hold.");
    expect(withheldSays("no reason is given")).toBe("The inspector withheld its verdict: no reason is given.");
    expect(refusalsText(null, NAME, { kind: "inspection", round: 2, role: "inspector", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")[4]).toBe("| inspection 2 | inspector | Bash | runs a command | no-command |");
    const inspection = stage({ kind: "inspection", round: 2, state: "working", endedAt: null, headlessId: 3 });
    expect(chainRead(chain({ state: "running", says: "The inspector's session is running.", stages: [inspection] }), 9)).toMatchObject({ state: "stopped", says: "The daemon ended while the inspector's session ran.", stages: [{ ...inspection, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }] });
  });

  it("names the pull request stage in a chain's sentences, whatever round it follows, says the pull request it opened and the inspection it gave an open one, and keeps a chain whose newest stage is one", () => {
    expect(runningSays("pull-request", 2)).toBe("The pull request stage is running.");
    expect(stoppedSays("pull-request", 2, "gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login")).toBe("The pull request stage failed: gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login.");
    expect(pullRequestOpenSays(12)).toBe("Pull request #12 is open.");
    expect(pullRequestCarriesSays(12, HEAD)).toBe("Pull request #12 carries the inspection at ccccccc.");
    const opening = stage({ kind: "pull-request", round: 2, state: "working", endedAt: null, headlessId: null });
    expect(isChain(chain({ stages: [opening] }))).toBe(true);
    expect(chainRead(chain({ state: "running", says: "The pull request stage is running.", stages: [opening] }), 9)).toMatchObject({ state: "stopped", says: "The daemon ended while the pull request stage ran.", stages: [{ ...opening, state: "failed", failure: "the daemon ended while the stage ran" }] });
  });

  it("reads a chain that an earlier build stored as reviewed, with the commit it settled at or without, or as sealed as no chain, and takes it as a chain of the file", () => {
    const reviewed = { ...chain(), state: "reviewed", says: "The review rounds settled at ccccccc, after round 1.", reviewedAt: HEAD };
    expect(isChain(reviewed)).toBe(true);
    expect(chainRead(reviewed as unknown as WrittenChain, 9)).toBeNull();
    const { reviewedAt: _at, ...bare } = reviewed;
    expect(isChain(bare)).toBe(true);
    expect(chainRead(bare as unknown as WrittenChain, 9)).toBeNull();
    // An earlier build of this release rested a chain `sealed` once nothing was owed, and the state stayed after the branch moved on.
    const sealed = { ...chain(), state: "sealed" };
    expect(isChain(sealed)).toBe(true);
    expect(chainRead(sealed as unknown as WrittenChain, 9)).toBeNull();
    // A chain of this build that an earlier build's field rides on is read without it.
    expect(isChain({ ...chain(), reviewedAt: null })).toBe(true);
    expect(chainRead({ ...chain(), reviewedAt: null } as unknown as WrittenChain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
  });

  it("tells a chain from what is none: a state, a stage's kind or a stage's state the protocol does not list, and a field of another type", () => {
    expect(isChain(chain())).toBe(true);
    expect(isChain(chain({ stages: [] }))).toBe(true);
    // Each kind of stage and each state the protocol lists is a chain's.
    for (const kind of ["round", "fix-pass", "judgment", "ruling", "inspection"] as const) expect(isChain(chain({ stages: [stage({ kind })] })), kind).toBe(true);
    for (const state of ["running", "parked", "stopped", "rested"] as const) expect(isChain(chain({ state })), state).toBe(true);
    for (const wrong of [null, {}, { ...chain(), state: "reviewing" }, { ...chain(), says: 1 }, { ...chain(), reviewedAt: 1 }, { ...chain(), state: "reviewed", reviewedAt: 1 }, { ...chain(), stages: "none" }, { ...chain(), since: "5" }, { ...chain(), since: null }, chain({ stages: [stage({ kind: "audit" as "round" })] }), chain({ stages: [stage({ state: "stopped" as "failed" })] }), chain({ stages: [{ ...stage(), refusals: "0" } as unknown as ChainStage] }), chain({ stages: [{ ...stage(), round: null } as unknown as ChainStage] })]) {
      expect(isChain(wrong), JSON.stringify(wrong)).toBe(false);
    }
  });
});

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
  /** A stage as a chain lists one that ended. */
  const ended = (kind: ChainStage["kind"], round: number, headlessId: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId, refusals: 0, gate: null, ...more });
  /** The stage of a broad gate whose command, the stand-in `true`, passed after the round given. */
  const passed = (round: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind: "gate", round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: null, refusals: 0, gate: { command: "true", exitCode: 0, output: false }, ...more });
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
      { subject: "chore: record the fix pass of round 1", body: `${TRAILER}\nIADD-Built-By: fake-2`, paths: [record(1)] },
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
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toBe(gateRecord(NAME, [[second, a.baseCommit ?? ""]]));
    // The inspector wrote the target and the verdict, and the daemon who built, who judged, the model and its version: the routing names the session, the fix pass's session is `fake-2`, and the inspector's is `fake-4`.
    const section = runSection({ heading: "## Run 1", target: `${second} against ${a.baseBranch ?? a.baseCommit}` });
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

  it("rests at the step `reviewed` under a routing whose route takes no inspection: the branch holds round 1's record after the routing and no gate's run and no verdict, and the chain says that the route ends it there", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");

    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: reviewedSays(1), since: NOW, stages: [ended("round", 1, 1)], atEnd: true });
    expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1"]);
    for (const file of ["trail/gate.md", "inspection.md"]) expect(existsSync(join(a.worktree, DIRECTORY, file)), file).toBe(false);
    expect(status(a.worktree)).toEqual([]);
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

  describe("the build stage (#54)", () => {
    it("runs a fresh crafter session for each phase in the worktree, follows each with Owlery's commit of the phase's record and its Status cell with the session's id in the trailer, enters each stage in the ledger as the crafter at the build with its phase, ends each process before the records are read, and owes round 1 once every phase is closed (scenarios 2, 3 and 6)", async () => {
      const { adapter, events, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a);

      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: reviewedSays(1), since: NOW, stages: [ended("build", 1, 1), ended("build", 2, 2), ended("round", 1, 3)], atEnd: true });
      const plan = `${DIRECTORY}/frame/plan.md`;
      expect(commitsAfterMain(a.worktree).map(({ subject, body, paths }) => [subject, body, paths])).toEqual([
        ["chore: record the frame of the work item", "", [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, plan, `${DIRECTORY}/frame/questions.md`, `${DIRECTORY}/routing.md`]],
        ["feat: build part 1", "", ["src/part-1.ts"]],
        ["chore: record phase 1 of the build", `${TRAILER}\nIADD-Built-By: fake-1`, [plan, phaseRecord(1)]],
        ["feat: build part 2", "", ["src/part-2.ts"]],
        ["chore: record phase 2 of the build", `${TRAILER}\nIADD-Built-By: fake-2`, [plan, phaseRecord(2)]],
        ["chore: record review round 1", TRAILER, [`${DIRECTORY}/trail/rounds/round-1.md`]],
      ]);
      // Each Status cell holds the commit the phase's build ended at, and no other line of the plan moved.
      const [first, second] = [git(a.worktree, "rev-parse", "HEAD~4").trim(), git(a.worktree, "rev-parse", "HEAD~2").trim()];
      expect(git(a.worktree, "show", `HEAD~3:${plan}`)).toBe(planOf([`\`${first.slice(0, 8)}\``, ""]));
      expect(git(a.worktree, "show", `HEAD:${plan}`)).toBe(planOf([`\`${first.slice(0, 8)}\``, `\`${second.slice(0, 8)}\``]));
      expect(status(a.worktree)).toEqual([]);
      // Each phase was a session of its own, launched as the crafter at the build in the worktree, and its prompt names its phase, the frame, the decisions and the phase before it.
      expect(started.map(({ role, cwd }) => [role, cwd])).toEqual([
        [{ role: "crafter", stage: "build" }, a.worktree],
        [{ role: "crafter", stage: "build" }, a.worktree],
        [{ role: "proofer", stage: "round" }, a.worktree],
      ]);
      for (const said of ["- The phase: 1 of 2\n", `- The frame: \`${DIRECTORY}/frame/design.md\``, `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``, "- Earlier phase records: none, this is the first phase\n"]) expect(started[0]?.prompt, said).toContain(said);
      for (const said of ["- The phase: 2 of 2, the plan's last\n", `- The phase starts after: \`${first.slice(0, 8)}\`\n`, `- Earlier phase records: \`${phaseRecord(1)}\`\n`]) expect(started[1]?.prompt, said).toContain(said);
      // Each stage's process was stopped and had exited before the next stage started.
      expect(events).toEqual(["start crafter 1", "stop crafter 1", "exit crafter 1", "start crafter 2", "stop crafter 2", "exit crafter 2", "start proofer 3", "stop proofer 3", "exit proofer 3"]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([
        [{ role: "crafter", stage: "build" }, { kind: "build", round: 1 }],
        [{ role: "crafter", stage: "build" }, { kind: "build", round: 2 }],
        [{ role: "proofer", stage: "round" }, { kind: "round", round: 1 }],
      ]);
    });

    it("counts each call a build stage's rule refused on its stage, and commits its row, `build N`, in trail/refusals.md with the phase's record (Scope items 1 and 7 of #54)", async () => {
      // The path resolves against the session's working folder, the worktree, so the grant refuses it as outside the worktree.
      const outside = { tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" };
      const adapter = roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }, { asks: (_prompt, role) => (role?.stage === "build" ? [outside] : []) });
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a);

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round, refusals }) => [kind, round, refusals])).toEqual([["build", 1, 1], ["build", 2, 1], ["round", 1, 0]]);
      const refusals = `${DIRECTORY}/trail/refusals.md`;
      const text = readFileSync(join(a.worktree, refusals), "utf8");
      expect(text.split("\n").slice(4)).toEqual(["| build 1 | crafter | Write | writes a file | outside-worktree |", "| build 2 | crafter | Write | writes a file | outside-worktree |", ""]);
      expect(text).not.toContain("outside.txt");
      const plan = `${DIRECTORY}/frame/plan.md`;
      expect(commitsAfterMain(a.worktree).filter(({ subject }) => subject.startsWith("chore: record phase ")).map(({ paths }) => paths)).toEqual([[plan, phaseRecord(1), refusals].sort(), [plan, phaseRecord(2), refusals].sort()]);
    });

    it("commits nothing where Owlery refuses what a build left, each with the sentence that names which: no id, no commit of the phase, a head that left the prompt's, a change outside the directory, no phase record or one with no heading, a commit of the phase or a change no commit holds that touches a record the build does not write, `issue.md` among them, whether the stage asks or not and whichever stage of the phase made the commit; and commits a phase whose answer asks and whose record stands, and gives its questions, and gives them with only the records checked where it left no record (scenario 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      // The base the phase's line is read from: the commit before the frame's.
      const base = head(worktree);
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
      for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
      write(worktree, `${DIRECTORY}/issue.md`, "# Issue #54: a role session builds what the design says\n");
      const at = commitAll(worktree, "chore: record the frame of the work item");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, base, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }, { phase: 2, open: true, commit: null }] };
      const step = { is: "build" as const, phase: 1, of: 2, last: false };
      const FOUND = `# Phase 1: ${NAME}\n\n## What this phase found\n\nNothing.\n`;
      const refusal = async (answer = "The phase is built.", builtBy: string | null = "s-1"): Promise<string> => {
        try {
          const { asks } = await recordBuild(place, given, step, { answer, builtBy });
          return asks.length === 0 ? "committed" : `committed, asking ${String(asks.length)}`;
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      /** A commit of the stage's own, of one file of code alone. */
      const code = (file = "src/part.ts"): string => {
        write(worktree, file, "export {};\n");
        git(worktree, "add", "--", file);
        git(worktree, "commit", "--quiet", "-m", "feat: build the part");
        return head(worktree);
      };
      const asked = `I cannot build past one question.\n\n${askBlock({ asks: "Which greeting?", grounds: "The frame names none." })}`;
      // The stage's prompt is refused before any session where a change no commit holds touches a record the build does not write, as the record's commit would be.
      write(worktree, `${DIRECTORY}/routing.md`, "# Rewritten\n");
      await expect(buildStage(place, given, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(`the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/routing.md`));
      git(worktree, "checkout", "--quiet", "--", ".");
      // A records root that names no listing has none run, and the prompt says so (S5 of #472).
      const first = (await buildStage(place, given, step, baseAt(base), NO_LISTING)).shown;
      expect(first).toContain(`- The phase starts after: \`${base}\`\n`);
      expect(first).toContain("\nNo command lists the test files that read given paths: `Tests reading paths` of `agentory/config.json` names none.\n");
      // A Status cell that names a commit the branch's line does not follow with that phase's record commit stops the build before any session, since the phase after it has no start to be read from.
      const closedByHand: Standing = { ...given, phases: [{ phase: 1, open: false, commit: at.slice(0, 8) }, { phase: 2, open: true, commit: null }] };
      await expect(buildStage(place, closedByHand, { ...step, phase: 2, last: true }, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(`the Status cell of phase 1 in ${DIRECTORY}/frame/plan.md names \`${at.slice(0, 8)}\`, and the branch's line holds no \`chore: record phase 1 of the build\` right after it`));
      // A question with no phase record is given back once the records are checked: the phase is owed again after the ruling.
      expect(await refusal(asked, null)).toBe("committed, asking 1");
      expect(head(worktree)).toBe(at);
      write(worktree, phaseRecord(1), FOUND);
      expect(await refusal("The phase is built.", null)).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
      expect(await refusal("The phase is built.", "two words")).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
      // The phase starts at the base: the frame's commit wrote the routing beside the plan, so it is no start, and its subject leaves it out of the phase's commits as Owlery's.
      expect(await refusal()).toBe(`ChainStop: the phase holds no commit of the build after ${base.slice(0, 7)}, where it starts`);
      // A commit that carries a subject of Owlery's and changes a path outside the directory is the crafter's, and the next stage's prompt names it among the phase's commits.
      write(worktree, "src/own.ts", "export {};\n");
      git(worktree, "add", "--", "src/own.ts");
      git(worktree, "commit", "--quiet", "-m", "chore: record the person's answers");
      const own = head(worktree);
      expect((await buildStage(place, { ...given, head: own }, step, baseAt(base), NO_LISTING)).shown).toContain(`\n- \`${own.slice(0, 8)}\` chore: record the person's answers\n`);
      git(worktree, "reset", "--quiet", "--hard", at);
      // A stage that commits its code and a change to the plan is refused for that commit, though the plan's newest commit is then its own: the stage's own commits are the phase's whatever the start (round 1, finding 2, as the fold after its fix pass settles it).
      write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
      git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`);
      git(worktree, "commit", "--quiet", "-m", "feat: plan a third part");
      code("src/planned.ts");
      expect(await refusal()).toBe(`ChainStop: a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md`);
      git(worktree, "reset", "--quiet", "--hard", at);
      // A stage that commits one change to the plan and to the routing is refused for it, and so is every later stage of the phase, before its session and at its record: a commit of the plan beside another record is no start, so it stays among the phase's commits (round 2, finding 1).
      write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main").replace("| Review | through the review chain |", "| Review | straight to the PR |"));
      git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/routing.md`);
      git(worktree, "commit", "--quiet", "-m", "feat: plan a third part and skip the rounds");
      const planAndRoute = `a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md and 1 more`;
      expect(await refusal()).toBe(`ChainStop: ${planAndRoute}`);
      const next: Standing = { ...given, head: head(worktree) };
      await expect(buildStage(place, next, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(planAndRoute));
      code("src/next.ts");
      await expect(recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-2" })).rejects.toThrow(new ChainStop(planAndRoute));
      git(worktree, "reset", "--quiet", "--hard", at);
      // A head on another line than the prompt's, from the commit before it.
      git(worktree, "checkout", "--quiet", "-b", "aside", `${at}~1`);
      const aside = code("src/aside.ts");
      expect(await refusal()).toBe(`ChainStop: the worktree's head ${aside.slice(0, 7)} does not descend from ${at.slice(0, 7)}, the head its prompt named`);
      git(worktree, "checkout", "--quiet", "main");
      code();
      write(worktree, "src/loose.ts", "export {};\n");
      expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the work item's directory, at src/loose.ts");
      rmSync(join(worktree, "src", "loose.ts"));
      rmSync(join(worktree, phaseRecord(1)));
      expect(await refusal()).toBe(`ChainStop: the build left no ${phaseRecord(1)}`);
      write(worktree, phaseRecord(1), `# Phase 1: ${NAME}\n\n\`\`\`\n## What this phase found\n\`\`\`\n`);
      expect(await refusal()).toBe(`ChainStop: ${phaseRecord(1)} holds no heading \`## What this phase found\``);
      write(worktree, phaseRecord(1), FOUND);
      for (const file of ["routing.md", "decisions.md", "issue.md", "frame/plan.md", "trail/rounds/round-1.md"]) {
        write(worktree, `${DIRECTORY}/${file}`, "# Rewritten\n");
        expect(await refusal(), file).toBe(`ChainStop: the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/${file}`);
        git(worktree, "checkout", "--quiet", "--", ".");
        git(worktree, "clean", "--quiet", "-f", "--", `${DIRECTORY}/trail/rounds`);
      }
      const before = head(worktree);
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main").replace("| Review | through the review chain |", "| Review | straight to the PR |"));
      commitAll(worktree, "chore: skip the rounds");
      const changedRouting = `a commit of the phase changed a record the build does not write, at ${DIRECTORY}/routing.md`;
      expect(await refusal()).toBe(`ChainStop: ${changedRouting}`);
      // A stage that asks is refused where the phase changed such a record, and so is a later stage of the phase, whose prompt names the head after that commit (round 1, finding 2).
      rmSync(join(worktree, phaseRecord(1)));
      expect(await refusal(asked, null)).toBe(`ChainStop: ${changedRouting}`);
      const later: Standing = { ...given, head: head(worktree) };
      await expect(buildStage(place, later, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(changedRouting));
      code("src/later.ts");
      write(worktree, phaseRecord(1), FOUND);
      await expect(recordBuild(place, later, step, { answer: "The phase is built.", builtBy: "s-2" })).rejects.toThrow(new ChainStop(changedRouting));
      git(worktree, "reset", "--quiet", "--hard", before);
      // No refusal committed anything, and the record of phase 1 stands uncommitted.
      expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("feat: build the part");
      write(worktree, phaseRecord(1), FOUND);
      write(worktree, `${DIRECTORY}/frame/keep-1.txt`, "a kept line\n");
      expect(await refusal(asked)).toBe("committed, asking 1");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record phase 1 of the build", TRAILER, "IADD-Built-By: s-1", `${DIRECTORY}/frame/keep-1.txt`, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)]);
      expect(git(worktree, "show", `HEAD:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${before.slice(0, 8)}\``, ""]));
      expect(status(worktree)).toEqual([]);
    });

    it("fails a phase whose build left a change outside the directory, with the sentence, commits nothing, and at the next start lets the start through and builds the same phase again with the commit it starts after and the draft named; the same change is refused at a start where no failed build is the newest stage, a failed round among them (scenario 8)", async () => {
      let builds_ = 0;
      const leaves = (cwd: string, prompt: string): void => {
        builds_ += 1;
        if (builds_ > 1) {
          git(cwd, "add", "--", "src/draft.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: keep the draft");
          write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe draft holds.\n`);
          return;
        }
        builds(cwd, prompt);
        write(cwd, "src/draft.ts", "export const draft = 1;\n");
      };
      // The proofer answers with no record, so round 1 fails and is the newest stage at the last start.
      const { adapter, started } = noted(roles({ proofer: () => "I read the branch.", crafter: leaves }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      write(a.worktree, "src/draft.ts", "export const draft = 0;\n");
      expect(await c.startChain(a.id)).toBe("The worktree holds a change no commit holds, at src/draft.ts. A round reads a committed tree: commit the change or remove it first.");
      rmSync(join(a.worktree, "src", "draft.ts"));

      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("build", 1, "the worktree holds a change no commit holds outside the work item's directory, at src/draft.ts");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "build", round: 1, state: "failed" }] });
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1"]);
      expect(status(a.worktree)).toEqual(["?? src/draft.ts", `?? ${phaseRecord(1)}`].sort());

      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["build", 1, "failed"], ["build", 1, "finished"], ["round", 1, "failed"]]);
      expect(started[1]?.prompt).toContain(["- The phase starts after: `main`", ""].join("\n"));
      // The failed stage's commit is the phase's too, and the next stage is told of it beside the paths it left.
      const part = git(a.worktree, "rev-parse", "HEAD~2").trim();
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(started[1]?.prompt).toContain(["An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", `- \`${phaseRecord(1)}\``, "- `src/draft.ts`"].join("\n"));
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "feat: keep the draft", "chore: record phase 1 of the build"]);
      expect(status(a.worktree)).toEqual([]);
      // Once a stage other than a failed build is the newest, a failed round here, a change no commit holds is refused again.
      write(a.worktree, "src/draft.ts", "export const draft = 2;\n");
      expect(await c.startChain(a.id)).toBe("The worktree holds a change no commit holds, at src/draft.ts. A round reads a committed tree: commit the change or remove it first.");
    });

    it("closes a phase whose code an earlier stage of it committed: a stage that committed the code and failed for want of its record is followed by one that writes the record alone, whose prompt names the earlier commit, and the Status cell names that commit (scenario 8, round 1 finding 2)", async () => {
      let stages = 0;
      const crafter = (cwd: string, prompt: string): void => {
        stages += 1;
        if (stages === 1) {
          write(cwd, "src/part-1.ts", "export const part = 1;\n");
          git(cwd, "add", "--", "src/part-1.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: build part 1");
          return;
        }
        write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe earlier stage's commit holds the part.\n`);
      };
      const { adapter, started } = noted(roles({ proofer: clean, crafter }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says: stoppedSays("build", 1, `the build left no ${phaseRecord(1)}`) });
      const part = head(a.worktree);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1) });
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(git(a.worktree, "show", `HEAD~1:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${part.slice(0, 8)}\``]));
    });

    it("reads the commit of the person's change of the route in the work item's view, made between two stages of one phase, as Owlery's: the next stage is let through, its prompt names the earlier stage's commit among the phase's and not that one, and the phase's record follows that commit (row 14 of #393's User scenarios)", async () => {
      let stages = 0;
      const crafter = (cwd: string, prompt: string): void => {
        stages += 1;
        if (stages === 1) {
          write(cwd, "src/part-1.ts", "export const part = 1;\n");
          git(cwd, "add", "--", "src/part-1.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: build part 1");
          return;
        }
        write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe earlier stage's commit holds the part.\n`);
      };
      const { adapter, started } = noted(roles({ proofer: clean, crafter }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]), { route: "whole", destination: "stop", answered: TODAY });
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says: stoppedSays("build", 1, `the build left no ${phaseRecord(1)}`) });
      const part = head(a.worktree);
      // The person changes the route to "Review only" in the work item's view, and Owlery commits `routing.md` alone under the change's subject (`daemon-route.ts#RouteSubject.commitRouteChange`).
      const routing = `${DIRECTORY}/routing.md`;
      write(a.worktree, routing, changedInView(readFileSync(join(a.worktree, routing), "utf8"), { route: "review", destination: "stop" }, "The diff is one file of copy.", TODAY));
      git(a.worktree, "add", "--", routing);
      git(a.worktree, "commit", "--quiet", "-m", ROUTE_CHANGE_SUBJECT);
      const routed = head(a.worktree);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1) });
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(started[1]?.prompt).not.toContain(ROUTE_CHANGE_SUBJECT);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", ROUTE_CHANGE_SUBJECT, "chore: record phase 1 of the build", "chore: record review round 1"]);
      // The Status cell names the head the phase's record follows, the change's commit, so the next phase starts after it.
      expect(git(a.worktree, "show", `HEAD~1:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${routed.slice(0, 8)}\``]));
    });

    it("rests `unplanned` and runs no stage where the routing names a crafter and the head holds no plan and no build, stops on a plan that does not read with the file and the line, owes round 1 on a branch built with no plan, and reads no plan once the head holds a round record (scenario 10)", async () => {
      const { adapter, started } = noted(roles({ proofer: clean }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(a)));
      commitAll(a.worktree, "chore: declare the routing");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: unplannedSays(), since: NOW, stages: [] });
      expect(started).toEqual([]);
      // A plan whose Status cell holds other text stops the chain, which reads it under a crafter alone.
      write(a.worktree, `${DIRECTORY}/frame/plan.md`, planOf(["done"]));
      commitAll(a.worktree, "chore: record a plan by hand");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toEqual({ state: "stopped", says: chainStoppedSays(`the reader refuses line 7 of ${DIRECTORY}/frame/plan.md: phase 1's Status cell reads "done", where it is empty, a commit between backticks or \`deferred #<issue>\``), since: NOW, stages: [] });
      // A branch built with no plan owes round 1, as a branch a person built.
      git(a.worktree, "rm", "--quiet", "--", `${DIRECTORY}/frame/plan.md`);
      write(a.worktree, "feature.txt", "A greeting\n");
      commitAll(a.worktree, "feat: greet, with no plan");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1), stages: [{ kind: "round", round: 1, state: "finished" }] });
      expect(started.map(({ role }) => role)).toEqual([{ role: "proofer", stage: "round" }]);
      // Once the head holds a round record the plan is read no more: a Status cell another builder wrote with no backticks stops nothing, and the order owes what the round record owes (round 1, finding 3).
      write(a.worktree, `${DIRECTORY}/frame/plan.md`, planOf(["456b0af7"]));
      commitAll(a.worktree, "chore: record a plan a pane's session closed");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1), stages: [{ kind: "round", round: 1, state: "finished" }] });
      expect(started.map(({ role }) => role)).toEqual([{ role: "proofer", stage: "round" }]);
    });
  });

  describe("the heavy runs a crafter's prompt names (#472)", () => {
    const CONFIG = "agentory/config.json";
    /**
     * A repository whose `main` holds the records root's `config.json` with
     * `config` after its first commit, and whose branch `work` holds the
     * routing, then a commit of code and the record commit of phase 1 and of
     * phase 2, then a merge of `main` after `main` changed
     * `src/renderer/view.ts`. It gives each commit by its name.
     */
    const twoPhases = (config: object): { worktree: string; place: { worktree: string; branch: string; directory: string }; commits: Record<"base" | "routing" | "phase1" | "phase2" | "merge", string> } => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, CONFIG, `${JSON.stringify(config)}\n`);
      write(worktree, "src/renderer/view.ts", "export {};\n");
      const base = commitAll(worktree, "chore: hold the records root's config");
      git(worktree, "checkout", "--quiet", "-b", "work");
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
      const routing = commitAll(worktree, "chore: declare the work item's routing");
      const phase = (n: number): string => {
        write(worktree, `src/part-${String(n)}.ts`, "export {};\n");
        commitAll(worktree, `feat: build part ${String(n)}`);
        write(worktree, phaseRecord(n), `# Phase ${String(n)}\n\n## What this phase found\n\nNothing.\n`);
        return commitAll(worktree, `chore: record phase ${String(n)} of the build`);
      };
      const phase1 = phase(1);
      const phase2 = phase(2);
      git(worktree, "checkout", "--quiet", "main");
      write(worktree, "src/renderer/view.ts", "export const view = 1;\n");
      commitAll(worktree, "feat: draw the view");
      git(worktree, "checkout", "--quiet", "work");
      git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into work", "main");
      return { worktree, place: { worktree, branch: "work", directory: join(worktree, DIRECTORY) }, commits: { base, routing, phase1, phase2, merge: head(worktree) } };
    };
    const FIX_PASS = { is: "fix-pass" as const, round: 1, open: [1], reversals: [] };
    const MAIN: ChainBase = { named: "main", commit: null, reads: "main", branch: "main" };
    /**
     * A branch `pane` of `twoPhases`'s repository, cut at the routing's commit
     * as a pane's build leaves it: one commit of code and no record of a
     * building stage, then a merge of `main`, which changed
     * `src/renderer/view.ts` after the branch left it. It gives the merge.
     */
    const paneMerged = (worktree: string, routing: string): string => {
      git(worktree, "checkout", "--quiet", "-b", "pane", routing);
      write(worktree, "src/pane.ts", "export {};\n");
      commitAll(worktree, "feat: build in a pane");
      git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into pane", "main");
      return head(worktree);
    };

    it("reads the newest building stage's end from the subjects of Owlery's record commits on the branch's own line, the fix pass's after a phase's, and the commit where the branch left its base where none stands (S4)", async () => {
      const { worktree, commits } = twoPhases({});
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
      expect(await runsSince(worktree, at(commits.merge), MAIN)).toEqual({ commit: commits.phase2, stage: { phase: 2 } });
      expect(await runsSince(worktree, at(commits.phase1), MAIN)).toEqual({ commit: commits.phase1, stage: { phase: 1 } });
      write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Review round 1\n");
      const passed = commitAll(worktree, "chore: record the fix pass of round 1");
      // A later commit of the crafter's is no stage's end.
      write(worktree, "src/part-3.ts", "export {};\n");
      const fixed = commitAll(worktree, "fix: end the part");
      expect(await runsSince(worktree, at(fixed), MAIN)).toEqual({ commit: passed, stage: { round: 1 } });
      // A branch with no record of a building stage, as a pane's build leaves it, reads from where it left its base.
      expect(await runsSince(worktree, at(commits.routing), MAIN)).toEqual({ commit: commits.base, stage: null });
      // Once such a branch has merged its base, the commit it shares with the base is the merged tip, and the branch still left its base at the commit it was cut at.
      expect(await runsSince(worktree, at(paneMerged(worktree, commits.routing)), MAIN)).toEqual({ commit: commits.base, stage: null });
      // A base whose branch is gone, as round 1's record may still name it, is read as the chain reads the branch: by the commit it was cut at.
      const gone: Standing = { ...at(commits.routing), base: "gone-branch" };
      expect(await runsSince(worktree, gone, { named: "gone-branch", commit: null, reads: commits.base, branch: null })).toEqual({ commit: commits.base, stage: null });
      // Where the chain reads the branch against nothing it shares a commit with, the stage stops before its session and says why.
      const none = runsSince(worktree, gone, { named: "gone-branch", commit: null, reads: "gone-branch", branch: null });
      await expect(none).rejects.toBeInstanceOf(ChainStop);
      await expect(none).rejects.toThrow("the branch and its base gone-branch share no commit, so no commit stands to read the heavy runs since");
    });

    it("names in a fix pass's prompt each heavy command's input that a merge of the base changed since phase 2's record, what no path of it changed where no merge followed, and every path outside the directory as the input of a command whose pathspec git refuses, with git's words, each entry no command takes, and the paths a merge of the base brought to a branch with no record of a building stage, read from where the branch left its base (S1, S2 and S6)", async () => {
      const { place, commits } = twoPhases({ "Heavy commands": { screenshots: "pnpm run screenshots", "test:app": "pnpm run test:app", install: "pnpm install" }, "Check inputs": { "Broad gate": ["src/"], screenshots: ["src/renderer/"], "test:app": [":(bogus)src/"], install: "src/", lint: ["src/"] } });
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
      const merged = (await fixPassStage(place, at(commits.merge), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(merged).toContain(`\nHeavy runs since \`${commits.phase2.slice(0, 8)}\`, where the build of phase 2 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.\n`);
      expect(merged).toMatch(/\n- `test:app` \(`pnpm run test:app`\), whose input is every path outside the work item's directory, since git refuses a pathspec of `test:app` of `Check inputs` \([^\n]*bogus[^\n]*\): its input changed in `src\/renderer\/view\.ts`\. /u);
      // An entry that holds no list of pathspecs takes every path outside the directory too, so it costs a run and skips none.
      expect(merged).toContain("\n- `install` (`pnpm install`), whose input is every path outside the work item's directory, since `install` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone: its input changed in `src/renderer/view.ts`. ");
      expect(merged).toContain("\n- `lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths.\nRun each command whose input changed");
      const unmerged = (await fixPassStage(place, at(commits.phase2), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(unmerged).toContain("\n- `screenshots` (`pnpm run screenshots`), whose input is `src/renderer/`: no path of its input changed.");
      expect(unmerged).toContain(", and each one whose input your own change touches,");
      // A branch with no record of a building stage that merged its base names the paths that merge brought, read from where it left its base.
      const pane = (await fixPassStage(place, at(paneMerged(place.worktree, commits.routing)), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(pane).toContain(`\nHeavy runs since \`${commits.base.slice(0, 8)}\`, where the branch left its base:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. `);
    });

    it("runs the command of `Tests reading paths` once in the worktree over the paths changed outside the directory since the newest stage's end, each one word, names each file it prints that the worktree holds, runs nothing where no such path changed, says how it failed where it exits with another code than 0, and names the shots the work item commits in its folder named as the command (S3 and S5)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      // The stand-in writes each argument it was given on a line of its own, and prints a path the worktree holds twice and one it does not.
      const lister = standIn(join(made.base, "lists"), 'printf \'%s\\n\' "$@" >> "$0.args"\nif [ -f "$0.fail" ]; then echo "no graph here" >&2; exit 3; fi\nprintf \'src/part.ts\\nsrc/gone.ts\\nsrc/part.ts\\n\'');
      write(worktree, CONFIG, `${JSON.stringify({ "Heavy commands": { screenshots: "pnpm run screenshots" }, "Check inputs": { screenshots: ["src/renderer/"] }, "Tests reading paths": shellQuote(lister) })}\n`);
      const base = commitAll(worktree, "chore: hold the records root's config");
      git(worktree, "checkout", "--quiet", "-b", "work");
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
      for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
      commitAll(worktree, "chore: record the frame of the work item");
      write(worktree, "src/part.ts", "export {};\n");
      const code = commitAll(worktree, "feat: build part 1");
      const shots = [`${DIRECTORY}/screenshots/night-watch-dark-build.png`, `${DIRECTORY}/screenshots/night-watch-light-build.png`];
      write(worktree, phaseRecord(1), "# Phase 1\n\n## What this phase found\n\nNothing.\n");
      for (const shot of shots) write(worktree, shot, "png");
      const recorded = commitAll(worktree, "chore: record phase 1 of the build");
      const place = { worktree, branch: "work", directory: join(worktree, DIRECTORY) };
      const lists: Lists = (command, paths, cwd) => runListing({ command, paths, cwd, env: { PATH: process.env.PATH ?? "" } });
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base, implementation: "crafter", phases: [{ phase: 1, open: false, commit: code.slice(0, 8) }, { phase: 2, open: true, commit: null }] });
      const step = { is: "build" as const, phase: 2, of: 2, last: true };
      const args = `${lister}.args`;

      // Nothing changed outside the directory since phase 1's record: the listing is not run.
      const still = (await buildStage(place, at(recorded), step, baseAt(base), lists)).shown;
      expect(still).toContain(`\nHeavy runs since \`${recorded.slice(0, 8)}\`, where the build of phase 1 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: no path of its input changed. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
      expect(still).toContain("\nNo path outside the work item's directory changed since then, so no test file is listed. List the paths your own change touches with ");
      expect(existsSync(args)).toBe(false);

      write(worktree, "src/renderer/view.ts", "export {};\n");
      write(worktree, "src/my part.ts", "export {};\n");
      const drawn = commitAll(worktree, "feat: draw the view");
      const listed = (await buildStage(place, at(drawn), step, baseAt(base), lists)).shown;
      expect(readFileSync(args, "utf8")).toBe("src/my part.ts\nsrc/renderer/view.ts\n");
      expect(listed).toContain(`\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
      expect(listed).toContain(`\nThe test files that read the paths changed outside the work item's directory since then, as \`${shellQuote(lister)}\` lists them: \`src/part.ts\`. List the paths your own change touches with the same command before you hand back.\n`);

      writeFileSync(`${lister}.fail`, "");
      const failed = (await buildStage(place, at(drawn), step, baseAt(base), lists)).shown;
      expect(failed).toContain(`\nThe command \`${shellQuote(lister)}\`, which lists the test files that read the paths changed outside the work item's directory since then, failed: it exited with code 3: no graph here. This prompt names no test file.`);
    });

    it("starts no crafter's session where the daemon closes while its chain runs the command of `Tests reading paths`: the close ends the command, and the build stage ends with the close before its session", async () => {
      const { adapter, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
      const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitCloseWaitMs: 0 });
      const a = workItems[0]!;
      framedForBuild(a);
      // The listing notes that it started, then waits until it is ended.
      const lister = standIn(join(made.base, "lists"), 'touch "$0.started"\nexec sleep 30');
      write(a.worktree, CONFIG, `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Tests reading paths": shellQuote(lister) }, null, 2)}\n`);
      // A path outside the work item's directory changed since the branch left its base, so the build stage runs the listing.
      commitAll(a.worktree, "chore: name the listing of the test files that read given paths");

      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (existsSync(`${lister}.started`) ? true : undefined));
      await d.close();
      expect(started).toEqual([]);
    });
  });

  describe("the frame stage (#52)", () => {
    /** The routing a first start writes, with `Planning` `framer`, as the handover to the daemon's chain writes it. */
    const framerRouting = (branch: string): string => routingText(NAME, branch, TODAY).replace("| Planning | the session |", "| Planning | framer |");
    /** The design a framer writes, with its mark as its last line unless `mark` gives another. */
    const design = (mark = "Framed 2026-11-29 by framer, before the build."): string => `# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\n${mark}\n`;
    /** A framer that writes the frame's files given into the `frame/` folder of the work item's directory in its worktree, then answers with a short report. */
    const framer = (files: Record<string, string>) =>
      noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "framer" ? "The frame is written." : "The fix pass is done."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(files).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
    const FRAME = { "design.md": design(), "plan.md": "# Implementation Plan: cleared work\n", "questions.md": "# Questions for the planner: cleared work\n" };
    /** The work item at its base again, with its routing naming a framer and the issue it was picked from committed, and no build: the branch as a handover leaves it. */
    function unbuilt(a: { worktree: string; baseCommit?: string | null; branch?: string | null }): void {
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      write(a.worktree, `${DIRECTORY}/routing.md`, framerRouting(branchOf(a as { branch: string | null })));
      write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
      commitAll(a.worktree, "chore: declare the routing of the work item made from issue #52, and record the issue");
    }

    it("goes on from the orchestrator's judgment of a route left to it, made with nothing built, to the frame where the routing names a framer, with no rest between them, and parks on the frame's batch, which asks the route judged (#55, Scope item 3)", async () => {
      const judgment = "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n";
      const { adapter, started } = noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "orchestrator" ? judgment : "The frame is written."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(FRAME).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |"));
      commitAll(a.worktree, "chore: leave the route to the orchestrator");
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "parked");
      expect([chain.says, chain.stages.map(({ kind, round, state }) => [kind, round, state])]).toEqual([PARKED_SAYS, [["route", 0, "finished"], ["frame", 0, "finished"]]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "framer"]);
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain("\nasks: Which route does this work item take?\n");
    });

    it("runs a framer session in the worktree, commits the frame it left in one commit with the trailer, enters the stage in the ledger as the framer at the frame, round 0, and rests where the frame is committed and nothing is built; a second start runs no stage (scenarios 2, 4, 7 and 9)", async () => {
      const { adapter, events, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);

      expect(await c.startChain(a.id)).toBe("done");
      const rested: Chain = { state: "rested", says: framedSays(), since: NOW, stages: [ended("frame", 0, 1)] };
      expect(await c.chain(a.id, "rested")).toEqual(rested);
      expect(commitsAfterMain(a.worktree).map(({ subject, body, paths }) => [subject, body, paths])).toEqual([
        ["chore: declare the routing of the work item made from issue #52, and record the issue", "", [`${DIRECTORY}/issue.md`, `${DIRECTORY}/routing.md`]],
        ["chore: record the frame of the work item", TRAILER, [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]],
      ]);
      expect(status(a.worktree)).toEqual([]);
      for (const [file, text] of Object.entries(FRAME)) expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/frame/${file}`), file).toBe(text);
      // The work item was made from an issue, and its framer left no question for the person, so the frame's commit holds a batch that held none.
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain("\n```iadd\nbatch: none\ngrounds: The framer left no question for the person, and the routing holds no judgment of the route to ask about.\n```\n");
      // The session was launched as the framer at the frame, in the worktree, and its prompt names the issue's record, the directory and the frame/ folder.
      expect(started.map(({ role, cwd }) => [role, cwd])).toEqual([[{ role: "framer", stage: "frame" }, a.worktree]]);
      for (const said of [`- The work item's directory: \`${DIRECTORY}\``, `- The folder you write the frame in: \`${DIRECTORY}/frame/\``, `- The issue: \`${DIRECTORY}/issue.md\``, "The folder holds no file an earlier frame stage left."]) expect(started[0]?.prompt, said).toContain(said);
      // The stage's process was stopped and had exited before the chain rested.
      expect(events).toEqual(["start framer 1", "stop framer 1", "exit framer 1"]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([[{ role: "framer", stage: "frame" }, { kind: "frame", round: 0 }]]);

      // The frame is committed and nothing is built, so a second start rests again and starts no session.
      const at = head(a.worktree);
      const before = c.messages.length;
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (c.messages.slice(before).some((m) => m.type === "inbox" && m.workItems[0]?.chain?.state === "running") ? true : undefined));
      expect(await c.chain(a.id, "rested")).toEqual(rested);
      expect([head(a.worktree), started.length]).toEqual([at, 1]);
    });

    it("commits nothing where the design ends with no framer's mark: the stage fails with the sentence, the files stay in the worktree, and the next start's prompt names them as a draft (scenario 5)", async () => {
      const { adapter, started } = framer({ ...FRAME, "design.md": design("Drafted, and not marked.") });
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      const at = head(a.worktree);

      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(a.worktree)).toBe(at);
      const drafts = ["design.md", "plan.md", "questions.md"].map((file) => `${DIRECTORY}/frame/${file}`);
      expect(status(a.worktree)).toEqual(drafts.map((file) => `?? ${file}`));
      for (const file of drafts) expect(existsSync(join(a.worktree, file)), file).toBe(true);

      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (started.length === 2 ? true : undefined));
      expect(started[1]?.prompt).toContain(["An earlier frame stage left these files uncommitted. They are a draft no party read: read it, and rewrite it.", ...drafts.map((file) => `- \`${file}\``)].join("\n"));
    });

    it("commits with the frame of a work item made from an issue its batch, a question for each open row of frame/questions.md a person answers, and the chain parks on it; a row that does not read refuses the frame with its line, and the files stay as the next stage's draft (scenario 3)", async () => {
      const table = (row: string): string => `# Questions for the planner: cleared work\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n${row}\n`;
      const asked = { ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) No. (b) Yes. | (a) | open |") };
      const { adapter } = framer(asked);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "parked")).toMatchObject({ state: "parked", stages: [{ kind: "frame", round: 0, state: "finished" }] });
      expect(commitsAfterMain(a.worktree).at(-1)?.paths).toEqual([`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain(["question: 1", "asks: Does the screen keep a draft?", "grounds: (a) No. (b) Yes.", "by: framer", "asked: batch", "option: `Default` (a)", "default: `Default`", "state: open"].join("\n"));

      const torn = framer({ ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) | open |") });
      const other = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: torn.adapter });
      const b = other.workItems[0]!;
      unbuilt(b);
      const at = head(b.worktree);
      expect(await other.c.startChain(b.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/frame/questions.md does not give the batch its questions: line 5 holds 5 cells, and the table's head 6`);
      expect(await other.c.chain(b.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(b.worktree)).toBe(at);
      expect(status(b.worktree)).toEqual(["design.md", "plan.md", "questions.md"].map((file) => `?? ${DIRECTORY}/frame/${file}`));
    });

    it("refuses the frame of a work item whose judged routing holds a `recommends:` line a hand wrote that names no stage after the batch, with a sentence that names the routing and its line, and commits nothing (#129, round 1 finding 4)", async () => {
      const { adapter } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      // The route was left to the orchestrator, which judged it and recommended a model for the rounds; a hand then moved the recommendation to the frame.
      const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }).replace("| Planning | the session |", "| Planning | framer |");
      const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, TODAY, [{ stage: "round", model: "sonnet", grounds: "Small." }]).replace("recommends: round sonnet", "recommends: frame opus");
      write(a.worktree, `${DIRECTORY}/routing.md`, judged);
      commitAll(a.worktree, "chore: record the judgment of the route, edited by hand");
      const at = head(a.worktree);
      const line = judged.split("\n").findIndex((each) => each.startsWith("recommends:")) + 1;
      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/routing.md does not give the batch its questions of a model: line ${String(line)} of the routing recommends a model for \`frame\`, and the orchestrator recommends one for a stage of build, round, fix-pass, inspection or judgment`);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(a.worktree)).toBe(at);
    });

    it("starts no framer where the worktree holds a change no commit holds in the work item's directory outside the frame/ folder that the frame's commit would refuse: the chain lists no stage, commits nothing, and stops with the commit's sentence (scenario 13)", async () => {
      const { adapter, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      const at = head(a.worktree);
      write(a.worktree, `${DIRECTORY}/gaps.md`, "# Closing memo\n");

      expect(await c.startChain(a.id)).toBe("done");
      const says = chainStoppedSays(`the worktree holds a change no commit holds outside the frame/ folder, at ${DIRECTORY}/gaps.md`);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [] });
      expect(started).toEqual([]);
      expect(head(a.worktree)).toBe(at);
      expect(status(a.worktree)).toEqual([`?? ${DIRECTORY}/gaps.md`]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries : ledger).toEqual([]);
    });

    it("names in the frame stage's prompt the other work items of the repository with the work item's base branch: the branch, and the directory with whether its head holds a frame, where the branch's head holds that directory's routing (scenario 2, under Q1's default)", async () => {
      const { adapter, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work", "Other work"], { roleAdapter: adapter });
      const [a, other] = [workItems[0]!, workItems[1]!];
      unbuilt(a);
      const otherDirectory = "agentory/threads/1795388800-other-work";
      write(other.worktree, `${otherDirectory}/routing.md`, routingText("1795388800-other-work", branchOf(other), TODAY));
      write(other.worktree, `${otherDirectory}/frame/design.md`, design());
      commitAll(other.worktree, "chore: frame the other work item");
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "rested");
      expect(started[0]?.prompt).toContain(`The other work items of this repository whose base branch is this work item's:\n- \`${branchOf(other)}\`: its directory \`${otherDirectory}\`, with \`frame/design.md\`\n${TAKES_NO_UNMERGED_WORK}\n`);
    });

    it("refuses, with nothing committed, a frame whose mark names another party, one with no mark under its Reframed lines, one that lacks frame/plan.md, one beside a change outside the frame/ folder, and one whose head moved, each with the sentence that names which; and commits a frame whose mark stands above its Reframed lines, with the record of decisions beside it (scenario 5)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      const at = commitAll(worktree, "chore: declare the routing");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer" };
      const frame = (more: Record<string, string> = {}): void => {
        for (const [file, text] of Object.entries({ ...FRAME, ...more })) write(worktree, `${DIRECTORY}/frame/${file}`, text);
      };
      const refusal = async (): Promise<string> => {
        try {
          await recordFrame(place, given);
          return "committed";
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      frame({ "design.md": design("Framed 2026-11-29 by the session, before the build.") });
      expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md's mark names the session, and the routing names the framer as the work item's planner`);
      frame({ "design.md": `${design("Reframed 2026-11-30 by framer, after round 1.")}` });
      expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
      frame();
      rmSync(join(worktree, DIRECTORY, "frame", "plan.md"));
      expect(await refusal()).toBe(`ChainStop: the frame stage left no ${DIRECTORY}/frame/plan.md`);
      frame();
      write(worktree, "src/a.ts", "export {};\n");
      expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
      rmSync(join(worktree, "src"), { recursive: true });
      // No refusal so far committed anything.
      expect(head(worktree)).toBe(at);
      write(worktree, "notes.txt", "moved\n");
      git(worktree, "add", "notes.txt");
      git(worktree, "commit", "--quiet", "-m", "chore: move the head");
      expect(await refusal()).toBe(`ChainStop: the worktree's head moved during the frame stage, from ${at.slice(0, 7)} to ${head(worktree).slice(0, 7)}, so the frame stands on another tree than the one its prompt named`);
      git(worktree, "reset", "--quiet", "--hard", at);
      frame({ "design.md": `${design()}\nReframed 2026-11-30 by framer, after round 1.\n` });
      write(worktree, `${DIRECTORY}/decisions.md`, "# Decisions\n");
      expect(await refusal()).toBe("committed");
      // The head holds no issue's record, so the work item was handed over in no request, and its frame writes no batch.
      expect(git(worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toBe("# Decisions\n");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record the frame of the work item", TRAILER, `${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
      expect(status(worktree)).toEqual([]);
    });

    it("reads the framer's mark as the pull request check reads it: the last line that is not empty and no Reframed line", () => {
      expect(frameMarkOf(design())).toEqual({ when: "2026-11-29", who: "framer" });
      expect(frameMarkOf(`${design()}\r\nReframed 2026-11-30 by framer, after round 2.\r\n\r\n`)).toEqual({ when: "2026-11-29", who: "framer" });
      expect(frameMarkOf("  Framed 2026-11-29   by   framer,   before the build.  ")).toEqual({ when: "2026-11-29", who: "framer" });
      for (const text of ["", "\n\n", design("Framed 2026-11-29 by framer."), design("Framed by framer, before the build."), `${design()}\nA line after the mark.\n`]) expect(frameMarkOf(text), JSON.stringify(text)).toBeNull();
    });

    it("reads the foot of a design as the pull request check does: the framer's mark, and each `Reframed` line under it with its round, the first first, and none above the mark (#55, Scope item 7)", () => {
      const design = ["# Design", "", "Reframed 2026-11-01 by framer, after round 9.", "", "Framed 2026-11-30 by framer, before the build.", "Reframed 2026-12-01 by framer, after round 1.", "", "Reframed 2026-12-02 by framer, after round 3.", ""].join("\n");
      expect(frameFoot(design)).toEqual({
        mark: { when: "2026-11-30", who: "framer" },
        reframes: [
          { when: "2026-12-01", who: "framer", round: "1" },
          { when: "2026-12-02", who: "framer", round: "3" },
        ],
      });
      expect(frameFoot("# Design\n\nReframed 2026-12-01 by framer, after round 1.\n")).toEqual({ mark: null, reframes: [{ when: "2026-12-01", who: "framer", round: "1" }] });
    });

    it("commits a reframe after a round only where the design holds a `Reframed` line by the framer after that round under its mark, with a subject of its own (#55, Scope item 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      for (const [file, text] of Object.entries(FRAME)) write(worktree, `${DIRECTORY}/frame/${file}`, text);
      const at = commitAll(worktree, "chore: declare the routing and frame the work item");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
      const reframe = async (foot: string): Promise<string> => {
        write(worktree, `${DIRECTORY}/frame/design.md`, `${design()}${foot}`);
        try {
          await recordFrame(place, given, undefined, undefined, 1);
          return "committed";
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      const missing = `ChainStop: ${DIRECTORY}/frame/design.md holds no \`Reframed <date> by framer, after round 1.\` line under the framer's mark, so the reframe after round 1 is not committed`;
      expect(await reframe("")).toBe(missing);
      expect(await reframe("Reframed 2026-12-01 by framer, after round 2.\n")).toBe(missing);
      expect(await reframe("Reframed 2026-12-01 by the session, after round 1.\n")).toBe(missing);
      expect(head(worktree)).toBe(at);
      expect(await reframe("Reframed 2026-12-01 by framer, after round 1.\n")).toBe("committed");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual([reframeSubject(1), TRAILER, `${DIRECTORY}/frame/design.md`]);
      expect([reframeSubject(1), isRecordSubject(reframeSubject(3))]).toEqual(["chore: record the reframe after round 1", true]);
    });

    it("gives the reframe its prompt for the fold, and starts no framer where the worktree holds a change no commit holds outside the frame/ folder that the reframe's commit would refuse (#55, Scope item 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      const at = commitAll(worktree, "chore: declare the routing");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
      const fold = { round: 2, findings: [1], grounds: "Finding 1 needs a record the frame does not hold." };
      expect((await reframeStage(place, given, fold)).shown).toBe(reframePrompt({ round: 2, worktree, directory: DIRECTORY, findings: [1], grounds: fold.grounds }).shown);
      write(worktree, "src/a.ts", "export {};\n");
      await expect(reframeStage(place, given, fold)).rejects.toThrow("the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
    });

    it("owes round 1 and runs no framer where the routing names a framer and the branch holds a build (scenario 10)", async () => {
      const answers: string[] = [];
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: (given) => (answers.push(proofs(given)), answers.at(-1) ?? "") }) });
      const a = workItems[0]!;
      write(a.worktree, `${DIRECTORY}/routing.md`, framerRouting(branchOf(a)));
      commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (answers.length > 0 ? true : undefined));
      expect(c.workItem(a.id)?.chain?.stages[0]).toMatchObject({ kind: "round", round: 1 });
    });
  });

  it("reads the branch again once the chain rests, and the daemon's close waits for that read, so a case that removes its repository once the close has ended leaves no git at work there", async () => {
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), commitPollMs: 60_000 });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.newCommits === 1 ? true : undefined));
    // The read of the commits a branch holds after its base, which the read of a branch alone makes, waits until the release.
    const held = heldGit(cleanups, made.base, '[ "$4" = --diff-merges=first-parent ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that does not wait for the read resolves well within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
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
    const { c, d, workItems } = await standing(cleanups, ["First", "Second"], { roleAdapter, machine, now: () => clock });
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

  it("waits as a chain's first stage again where the chain is started anew after it stopped, behind a first stage that joined before it", async () => {
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { c, workItems } = await standing(cleanups, ["First", "Second"], { roleAdapter: roles(), machine });
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    // A Claude Code pane takes the one place, so every stage waits.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: a.id });
    await c.message("machine", (m) => m.machine.agents.running === 1);
    /** The newest queue every client was told, once it holds `length` sessions and none of `gone`. */
    const queueOf = (length: number, gone: number[] = []) =>
      c.until(() => {
        const newest = c.messages.findLast((m) => m.type === "machine");
        const queue = newest?.type === "machine" ? newest.machine.agents.queue : [];
        return queue.length === length && !queue.some((id) => gone.includes(id)) ? queue : undefined;
      });
    expect(await c.startChain(a.id)).toBe("done");
    const [round] = (await queueOf(1)) as [number];
    // The person stops the waiting round, and the chain stops with it.
    expect(await c.asked({ type: "stopHeadless", requestId: 3, id: round })).toMatchObject({ type: "done" });
    await c.chain(a.id, "stopped");
    expect(await c.startChain(b.id)).toBe("done");
    const [second] = (await queueOf(1, [round])) as [number];
    expect(await c.startChain(a.id)).toBe("done");
    const queue = await queueOf(2);
    expect(queue[0]).toBe(second);
  });

  it("goes on with no client connected: the chain is cleared after the client left, the daemon asks for no exit before it rests and holds the Mac awake from the start to the rest with no gap, the display too while the broad gate holds its turn, and a client that connects later is sent the chain in its ready", async () => {
    let idle = 0;
    const holds: string[] = [];
    const { c, url, workItems } = await standing(cleanups, ["Left alone"], {
      roleAdapter: roles(),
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
    // No client is connected, so the daemon's own request to exit says when the chain has rested.
    const end = Date.now() + 30_000;
    while (idle === 0) {
      expect(Date.now()).toBeLessThan(end);
      await new Promise((r) => setTimeout(r, 20));
    }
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
    const { c, workItems } = await standing(cleanups, ["In order"], { roleAdapter: watching, gate: 'echo $$ > "$NOTED"; sleep 0.2', gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", NOTED: notes } });
    expect(await c.startChain(workItems[0]!.id)).toBe("done");
    c.until(() => (c.workItem(workItems[0]!.id)?.chain?.state === "rested" ? true : undefined)).then(() => order.push(`the chain rests, after ${events.at(-1) ?? "nothing"}`), () => undefined);
    await c.chain(workItems[0]!.id, "rested");
    expect(events).toEqual(["start proofer 1", "stop proofer 1", "exit proofer 1", "start crafter 2", "stop crafter 2", "exit crafter 2", "start proofer 3", "stop proofer 3", "exit proofer 3", "start inspector 4", "stop inspector 4", "exit inspector 4"]);
    await c.until(() => (order.length === 2 ? true : undefined));
    expect(order).toEqual(["the inspector starts, and the gate's process has exited", "the chain rests, after exit inspector 4"]);
  });

  it("lists a stage's session with its prompt and no diff, gives the agent the diff of what the branch changed since it left its base, launches a round as the proofer and a fix pass as the crafter in the worktree, and counts on the stage the calls the role's rule refused", async () => {
    const { adapter, started } = noted(roles({}, { asks: (_prompt, role) => (role?.role === "proofer" ? [{ tool: "Write", action: "write", path: "notes.md", text: "notes.md" }] : []) }));
    const { c, made, workItems } = await standing(cleanups, ["Listed"], { roleAdapter: adapter });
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
    expect(sessions[0]?.prompt).toContain("- The work item's directory: `agentory/threads/1795388700-listed`\n");
    expect(sessions[0]?.prompt).toContain("The reviewed commits changed these paths:\n- `agentory/threads/1795388700-listed/routing.md`\n- `feature.txt`\n");
    // Round 2 is given the commits after round 1's target: the record's two commits and the fix.
    expect(started[2]?.prompt).toContain("+A greeting.\n");
    expect(started[2]?.prompt).toContain("- Earlier round records: `agentory/threads/1795388700-listed/trail/rounds/round-1.md`\n");
    // The fix pass's agent was given the listed prompt and the paragraph that names its scratch folder (#310).
    expect(started[1]?.prompt.startsWith(`${(sessions[1]?.prompt ?? "none").replace(/\n+$/u, "")}\n\nYour scratch folder is \`${started[1]?.scratch ?? "none"}\`, made new for this session. Your commands write there as well as in the worktree`)).toBe(true);
    // The proofer's write was refused by its grant in each round, and nothing was written.
    expect(chain.stages.map(({ kind, refusals }) => [kind, refusals])).toEqual([["round", 1], ["fix-pass", 0], ["round", 1], ["gate", 0], ["inspection", 0], ["pull-request", 0]]);
    expect(existsSync(join(a.worktree, "notes.md"))).toBe(false);
    // The inspector is given the commit the gate passed on, the records to read, and the diff of what the branch changed since it left its base, as round 1 was: nothing the base gained since.
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const directory = "agentory/threads/1795388700-listed";
    for (const absent of ["decisions.md", "/frame/", "/trail/phases/", "changelog.md"]) expect(sessions[3]?.prompt, absent).not.toContain(absent);
    expect(sessions[3]?.prompt).toContain(`- Your section's heading: \`## Run 1\`\n- Your verdict's target line: \`target: ${gate} against main\`\n- The routing: \`${directory}/routing.md\`\n- The round records, the oldest first: \`${directory}/trail/rounds/round-1.md\`, \`${directory}/trail/rounds/round-2.md\`\n- The broad gate's record: \`${directory}/trail/gate.md\`\n- The issue: `);
    expect(sessions[3]?.prompt).toContain(`The branch changed these paths since it left its base:\n- \`${directory}/routing.md\`\n- \`${directory}/trail/refusals.md\`\n- \`${directory}/trail/rounds/round-1.md\`\n- \`${directory}/trail/rounds/round-2.md\`\n- \`feature.txt\`\n`);
    expect(started[3]?.prompt.startsWith(`${sessions[3]?.prompt ?? "none"}\nTheir diff:\n\ndiff --git a/${directory}/routing.md b/${directory}/routing.md\n`)).toBe(true);
    expect(started[3]?.prompt).toContain("+A greeting.\n");
    expect(started[3]?.prompt).not.toContain("on-main.txt");
    expect(sessions[3]?.prompt).not.toContain("diff --git");
  });

  it("commits no person's word by itself while the chain runs, between two stages too, and commits the work item's record of decisions with the next stage's record", async () => {
    const stood = await standing(cleanups, ["Decided"], { roleAdapter: roles() });
    const { c, d } = stood;
    const a = stood.workItems[0]!;
    const directory = "agentory/threads/1795388700-decided";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-decided", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    expect(status(a.worktree)).toEqual([`?? ${directory}/decisions.md`]);
    const before = commitsAfterMain(a.worktree).length;
    // The chain is held where it reads round 1's diff: it is running, and no session of it works.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = diff ] && [ "$2" = --name-only ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Start from the release branch." });
    await c.message("done", (m) => m.requestId === 2);
    // A wait that measures time on purpose: a commit of the reversal that did not wait for the chain would start within it.
    await new Promise((r) => setTimeout(r, 300));
    held.release();
    // The reversal stands written, and no commit of its own carried it.
    expect([commitsAfterMain(a.worktree).length, status(a.worktree)]).toEqual([before, [`?? ${directory}/decisions.md`]]);
    // Round 1's commit carries the record of decisions with the round's record, and the fix pass's commit the reversal it took in.
    await c.chain(a.id, "rested");
    const commits = commitsAfterMain(a.worktree);
    expect(commits.find(({ subject }) => subject === "chore: record review round 1")).toEqual({ subject: "chore: record review round 1", body: "IADD-Routing: 1795388700-decided", paths: [`${directory}/decisions.md`, `${directory}/trail/rounds/round-1.md`] });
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

  it("starts no stage where the worktree left the work item's branch between two stages, and none where a second directory came to name the branch", async () => {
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

    // A crafter that commits a second directory naming the branch leaves the work item's own untold.
    const second = await standing(cleanups, ["Cleared work"], { world: builtWork,
      roleAdapter: roles({
        crafter: (cwd, prompt) => {
          fixes(cwd, prompt);
          write(cwd, "agentory/threads/2-second/routing.md", routingText("2-second", git(cwd, "symbolic-ref", "--short", "HEAD").trim(), TODAY));
          git(cwd, "add", "agentory/threads/2-second");
          git(cwd, "commit", "--quiet", "-m", "chore: declare the routing twice");
        },
      }),
    });
    const b = second.workItems[0]!;
    expect(await second.c.startChain(b.id)).toBe("done");
    const chain = await second.c.chain(b.id, "stopped");
    expect(chain.says).toBe(`The chain stopped: two directories of the worktree's records name the branch ${b.branch}.`);
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["fix-pass", "finished"]]);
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
    const stood = await standing(cleanups, ["First name"], { roleAdapter: roles() });
    const { c } = stood;
    const a = stood.workItems[0]!;
    write(a.worktree, "agentory/threads/1795388700-first-name/routing.md", routingText("1795388700-first-name", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    // The commit of the routing's new row is held, and the start waits for it.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 1);
    let answer: string | undefined;
    const started = c.startChain(a.id).then((said) => (answer = said));
    await c.until(() => (held.waiting() ? true : undefined));
    // A wait that measures time on purpose: a start that did not wait for the commit would answer within it.
    await new Promise((r) => setTimeout(r, 300));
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
    await new Promise((r) => setTimeout(r, 200));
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
    // No process reads the base's commit of its own: the chain reads it through the reads above, and the read of the branch once the chain rests takes it from the read of where the branch stands (`daemon-reads.ts#ReadsSubject.tookOf`).
    expect(started.filter((args) => args.join(" ") === "rev-parse --verify --quiet main^{commit}")).toEqual([]);
  });

  it("starts only once a rename of the branch that is under way has ended, so the chain runs on the branch's new name", async () => {
    const stood = await standing(cleanups, ["First name"], { roleAdapter: roles({ proofer: clean }) });
    const { c } = stood;
    const a = stood.workItems[0]!;
    // The rename is held at git's own rename of the branch, and the start waits behind it.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    let answer: string | undefined;
    const started = c.startChain(a.id).then((said) => (answer = said));
    // A wait that measures time on purpose: a start that did not wait would have answered by now, since its reads of the worktree take a fraction of this.
    await new Promise((r) => setTimeout(r, 1500));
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
    const stood = await standing(cleanups, ["Shelved"], { roleAdapter: adapter });
    const { c } = stood;
    const a = stood.workItems[0]!;
    write(a.worktree, "agentory/threads/1795388700-shelved/routing.md", routingText("1795388700-shelved", branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the routing by hand");
    // Round 1's session has ended, and the chain is held at the commit of its record.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = commit ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] } });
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

  it("stops where the directory a first start would make stands already under another branch's routing, and writes nothing over it", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const a = stood.workItems[0]!;
    const other = routingText(NAME, "owlery/another-branch", TODAY);
    write(a.worktree, `${DIRECTORY}/routing.md`, other);
    const at = commitAll(a.worktree, "chore: declare another branch's routing");
    expect(await stood.c.startChain(a.id)).toBe("done");
    expect(await stood.c.chain(a.id, "stopped")).toEqual({ state: "stopped", says: `The chain stopped: ${DIRECTORY} stands already, and its routing names another branch.`, stages: [], since: NOW });
    expect([readFileSync(join(a.worktree, DIRECTORY, "routing.md"), "utf8"), head(a.worktree), status(a.worktree)]).toEqual([other, at, []]);
  });

  describe("a stage that fails or is stopped", () => {
    /** Two work items whose chains run side by side: the first one's round 1 goes as `first` has it, and the second one's chain is the plain one. */
    const beside = async (options: Parameters<typeof standing>[2]) => {
      const stood = await standing(cleanups, ["Stopped here", "Goes on"], options);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      return { ...stood, a, b };
    };
    const nameOf = (slug: string): string => `1795388700-${slug}`;
    /** Whether the worktree's branch holds a round record, committed or written. */
    const noRecord = (worktree: string, slug: string): void => {
      expect(existsSync(join(worktree, "agentory", "threads", nameOf(slug), "trail"))).toBe(false);
      expect(commitsAfterMain(worktree).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing"]);
      expect(status(worktree)).toEqual([]);
    };

    it("stops its one chain where a round's session fails: the chain says that round 1 failed and why, no record is written, the other work item's chain is cleared, and a later start runs round 1 again", async () => {
      let failing = true;
      const inner = roles();
      const failed = fakeAdapter({ fail: "result" });
      const { c, a, b } = await beside({ roleAdapter: { ...inner, start: (options, listener) => (failing && options.cwd.endsWith("stopped-here") ? failed.start(options, listener) : inner.start(options, listener)) } });
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.startChain(b.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped).toEqual({ state: "stopped", says: "Review round 1 failed: the fake adapter was told to fail.", since: NOW, stages: [{ kind: "round", round: 1, state: "failed", failure: "the fake adapter was told to fail", startedAt: NOW, endedAt: NOW, headlessId: stopped.stages[0]?.headlessId, refusals: 0, gate: null }] });
      noRecord(a.worktree, "stopped-here");
      expect((await c.chain(b.id, "rested")).stages.map(({ state }) => state)).toEqual(["finished", "finished", "finished", "finished", "finished", "finished"]);
      failing = false;
      expect(await c.startChain(a.id)).toBe("done");
      const again = await c.chain(a.id, "rested");
      // The stages of the first start stay, and the chain went on from the records: round 1 again.
      expect(again.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "failed"], ["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
    });

    it("stops its one chain where a client stops a round's session: the chain names the round and what stopped it, no record is written, and the other work item's chain runs to its end", async () => {
      const slow = roles({}, { delayMs: 150 });
      const quick = roles();
      const { c, a, b } = await beside({ roleAdapter: { ...quick, start: (options, listener) => (options.cwd.endsWith("stopped-here") ? slow : quick).start(options, listener) } });
      expect(await c.startChain(a.id)).toBe("done");
      const { headless } = await c.message("headless", (m) => m.headless.workItemId === a.id);
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      expect((await c.chain(a.id, "stopped")).says).toBe("Review round 1 failed: the session was stopped at a request before it finished.");
      noRecord(a.worktree, "stopped-here");
      // The other work item's chain was not started, stopped or refused by it.
      expect(await c.startChain(b.id)).toBe("done");
      await c.chain(b.id, "rested");
    });

    it("stops the chain where a round's session reaches its time limit", async () => {
      const { c, workItems } = await standing(cleanups, ["Stopped here"], { headlessLimitMs: 60, roleAdapter: roles({}, { delayMs: 300 }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe("Review round 1 failed: the session reached its time limit and was stopped.");
      expect(chain.stages.map(({ state, failure }) => [state, failure])).toEqual([["failed", "the session reached its time limit and was stopped"]]);
      noRecord(a.worktree, "stopped-here");
    });

    it("stops the chain where a round's answer holds no record, and where an archive ends the round's session", async () => {
      let answer = "I read the branch and have nothing to add.";
      const { c, workItems } = await standing(cleanups, ["Stopped here"], { roleAdapter: roles({ proofer: () => answer }, { delayMs: 60 }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe(`Review round 1 failed: its answer holds no round record: no line of it reads \`# Review round 1: ${nameOf("stopped-here")}\`.`);
      // The session itself finished: it is the stage that failed.
      expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === chain.stages[0]?.headlessId ? [m.headless.state] : [])).at(-1)).toBe("finished");
      noRecord(a.worktree, "stopped-here");

      answer = "still nothing";
      expect(await c.startChain(a.id)).toBe("done");
      const { headless } = await c.message("headless", (m) => m.headless.id !== chain.stages[0]?.headlessId && m.headless.state === "working");
      c.send({ type: "archiveWorkItem", requestId: 3, id: a.id, running: { panes: [], headless: [headless.id] } });
      await c.message("done", (m) => m.requestId === 3);
      const archived = await c.until(() => {
        const found = c.workItem(a.id);
        return found?.archivedAt != null && found.chain?.state === "stopped" && found.chain.stages.length === 2 ? found.chain : undefined;
      });
      expect(archived.says).toBe("Review round 1 failed: ended when the work item was archived.");
    });
  });

  describe("a start that is refused", () => {
    /** Asserts that the start was refused with the sentence, and that it started no session and wrote and committed nothing. */
    const refusedWith = async (stood: Awaited<ReturnType<typeof standing>>, id: number, says: string | RegExp, before: { status: string[]; head: string }): Promise<void> => {
      const { c, workItems } = stood;
      const answer = await c.startChain(id);
      if (typeof says === "string") expect(answer).toBe(says);
      else expect(answer).toMatch(says);
      const item = workItems.find((each) => each.id === id);
      if (item === undefined || !existsSync(item.worktree)) return;
      expect({ status: status(item.worktree), head: head(item.worktree) }).toEqual(before);
    };
    const stands = (worktree: string) => ({ status: status(worktree), head: head(worktree) });

    it("refuses a work item it does not list, an archived one and one whose folder is gone", async () => {
      const stood = await standing(cleanups, ["Archived", "Gone"]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      await refusedWith(stood, 77, "no work item 77", stands(a.worktree));
      stood.c.send({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] } });
      await stood.c.message("done", (m) => m.requestId === 2);
      await refusedWith(stood, a.id, `work item ${String(a.id)} is archived, restore it first`, stands(a.worktree));
      rmSync(b.worktree, { recursive: true });
      await refusedWith(stood, b.id, `the folder of work item ${String(b.id)} is gone: ${b.worktree}`, { status: [], head: "" });
      expect(stood.c.messages.some((m) => m.type === "headless")).toBe(false);
    });

    it("refuses a second start while the chain runs, and a start while a headless session of the work item is working or a pane of it says it is working", async () => {
      const stood = await standing(cleanups, ["Busy", "Asked in"], { roleAdapter: roles({}, { delayMs: 200 }) });
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const { c, d } = stood;
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.startChain(a.id)).toBe(`The chain of work item ${String(a.id)} is already running.`);

      const before = stands(b.worktree);
      await d.startRoleSession(b.id, "Still there?", { role: "proofer", stage: "round" });
      const working = `A session of work item ${String(b.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`;
      await refusedWith(stood, b.id, working, before);
      await c.message("headless", (m) => m.headless.workItemId === b.id && m.headless.state === "finished");
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 5, workItemId: b.id });
      const { session } = await c.message("started");
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === "working")) ? true : undefined));
      await refusedWith(stood, b.id, working, before);
      // Only the session the case started and the first chain's stages ever started.
      expect(new Set(c.messages.flatMap((m) => (m.type === "headless" && m.headless.workItemId === b.id ? [m.headless.id] : []))).size).toBe(1);
      expect(c.workItem(b.id)?.chain).toBeNull();
    });

    it("starts the chain of a work item whose one working pane's turn the person interrupted, read from its session log, where the start was refused while the pane worked", async () => {
      const stood = await standing(cleanups, ["Interrupted"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      const { c, d } = stood;
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
      const { session } = await c.message("started");
      const paneIs = (state: string) => c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === state)) ? true : undefined));
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await paneIs("working");
      await refusedWith(stood, a.id, `A session of work item ${String(a.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`, stands(a.worktree));
      // The person presses Esc during the pane's Bash call, and the pane's process stays.
      await interruptToolCall(d, session.id, sessionLog(cleanups));
      await paneIs("waiting");
      expect(await c.startChain(a.id)).toBe("done");
    });

    it("refuses a work item with no branch yet, with what makes one, and writes nothing", async () => {
      const stood = await standing(cleanups, ["No branch yet"], { branchless: true });
      const a = stood.workItems[0]!;
      await refusedWith(stood, a.id, "The work item has no branch yet. Owlery makes one at the first commit in its worktree, or when it is renamed.", stands(a.worktree));
    });

    it("refuses a worktree that is not on the work item's branch, and one with a merge under way", async () => {
      const stood = await standing(cleanups, ["Detached"]);
      const a = stood.workItems[0]!;
      git(a.worktree, "checkout", "--quiet", "--detach");
      await refusedWith(stood, a.id, `Owlery cannot commit a record in the worktree now: the worktree is not on the branch ${a.branch}.`, stands(a.worktree));
      git(a.worktree, "checkout", "--quiet", branchOf(a));
      writeFileSync(join(git(a.worktree, "rev-parse", "--absolute-git-dir").trim(), "MERGE_HEAD"), `${head(a.worktree)}\n`);
      await refusedWith(stood, a.id, "Owlery cannot commit a record in the worktree now: a merge is under way in the worktree.", stands(a.worktree));
    });

    it("refuses a worktree that holds a tracked file with a change no commit holds, or an untracked file, outside the work item's directory, and takes one whose only such file is inside it", async () => {
      const stood = await standing(cleanups, ["Changed"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed\n");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      writeFileSync(join(a.worktree, "notes.txt"), "notes\n");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at feature.txt and 1 more. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      git(a.worktree, "checkout", "--quiet", "--", "feature.txt");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      rmSync(join(a.worktree, "notes.txt"));
      // With no directory of the work item yet, a file under the records root is outside it too.
      write(a.worktree, "agentory/threads/9-other/notes.md", "notes\n");
      await refusedWith(stood, a.id, /^The worktree holds a change no commit holds, at agentory\/threads\/9-other\/notes\.md\./u, stands(a.worktree));
      rmSync(join(a.worktree, "agentory/threads/9-other"), { recursive: true });
      // Inside the work item's directory a file no commit holds refuses nothing.
      write(a.worktree, "agentory/threads/1795388700-changed/routing.md", routingText("1795388700-changed", branchOf(a), TODAY));
      commitAll(a.worktree, "chore: declare the routing by hand");
      write(a.worktree, "agentory/threads/1795388700-changed/notes.md", "notes\n");
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "rested");
    });

    it("refuses a worktree with no records root, and one in which two directories name the branch", async () => {
      const bare = await standing(cleanups, ["Rootless"], { root: false });
      const a = bare.workItems[0]!;
      await refusedWith(bare, a.id, "The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.", stands(a.worktree));

      const stood = await standing(cleanups, ["Twice named"]);
      const b = stood.workItems[0]!;
      write(b.worktree, "agentory/threads/1-one/routing.md", routingText("1-one", branchOf(b), TODAY));
      write(b.worktree, "agentory/threads/2-two/routing.md", routingText("2-two", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: declare the routing twice");
      await refusedWith(stood, b.id, `Two directories of the worktree's records name the branch ${b.branch}: agentory/threads/1-one and agentory/threads/2-two. Owlery cannot tell which is the work item's.`, stands(b.worktree));
    });

    it("refuses a worktree whose records stand in the earlier form, a root of it in place of the records root or the work item's own directory under one, with the sentence that names the chain command's `migrate`", async () => {
      const migrate = "The chain command's `migrate` moves them to IADD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.";
      const bare = await standing(cleanups, ["Earlier root"], { root: false });
      const a = bare.workItems[0]!;
      write(a.worktree, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
      write(a.worktree, "seal/config.json", '{ "Broad gate": "true" }\n');
      commitAll(a.worktree, "chore: the plugin's root");
      await refusedWith(bare, a.id, `The worktree's work records stand in seal/, in the form the AgenticSeal plugin wrote, which Owlery reads no record of. ${migrate}`, stands(a.worktree));

      const stood = await standing(cleanups, ["Kept under the earlier root"]);
      const b = stood.workItems[0]!;
      write(b.worktree, "seal/threads/1-kept/routing.md", routingText("1-kept", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: the routing a merge left under the earlier root");
      await refusedWith(stood, b.id, `This work item's records stand in seal/threads/1-kept/, in the form the AgenticSeal plugin wrote, and the branch's records root is agentory/. ${migrate}`, stands(b.worktree));
    });

    it("refuses a work item with no base commit, and one whose branch holds no commit after its base", async () => {
      const stood = await standing(cleanups, ["No base", "Nothing new"]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      // The run folder as a build before the base commit was recorded wrote it, read by a second daemon.
      await stood.d.close();
      writeFileSync(join(stood.runDir, "work-items.json"), JSON.stringify(stood.workItems.map(({ baseCommit: _baseCommit, ...item }, index) => (index === 0 ? item : { ...item, baseCommit: head(b.worktree) }))));
      rmSync(join(stood.runDir, "repositories.json"), { force: true });
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      const second = { ...stood, c };
      await refusedWith(second, a.id, "The work item records no commit its branch was cut at, so a round has no base to read the branch against.", stands(a.worktree));
      await refusedWith(second, b.id, "The branch holds no commit after its base, so a round has nothing to read.", stands(b.worktree));
    });

    it("refuses a work item whose branch left its base, with a sentence that names the commit it was cut at and says how a base is named, and writes nothing: a branch reset onto a line that does not hold that commit", async () => {
      const stood = await standing(cleanups, ["Moved"]);
      const a = stood.workItems[0]!;
      // Another line from the repository's first commit, with the records root brought onto it, which does not hold the commit the work item's branch was cut at.
      git(stood.made.repo, "checkout", "--quiet", "-b", "aside", "main~1");
      git(stood.made.repo, "checkout", "--quiet", "main", "--", "agentory");
      write(stood.made.repo, "aside.txt", "Aside\n");
      const aside = commitAll(stood.made.repo, "feat: aside");
      git(stood.made.repo, "checkout", "--quiet", "main");
      git(a.worktree, "reset", "--quiet", "--hard", aside);
      write(a.worktree, "feature.txt", "A greeting\n");
      commitAll(a.worktree, "feat: greet again");
      await refusedWith(stood, a.id, `The branch no longer holds ${a.baseCommit.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_NAMED_IN_A_PANE}`, stands(a.worktree));
    });

    it("refuses a work item whose branch merged another work item's branch that the base does not hold, with the sentence that names the merge, the commit it took and its work item, and writes nothing (scenario 6 of #457)", async () => {
      const stood = await standing(cleanups, ["Took"]);
      const a = stood.workItems[0]!;
      // The work item's routing, committed with its own trailer, which names no other work item.
      write(a.worktree, `agentory/threads/1795388700-took/routing.md`, routingText("1795388700-took", branchOf(a), TODAY));
      git(a.worktree, "add", "agentory");
      git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing by hand", "-m", "IADD-Routing: 1795388700-took");
      // Another work item's branch from `main`, whose commit carries its routing trailer.
      git(stood.made.repo, "checkout", "--quiet", "-b", "other", "main");
      write(stood.made.repo, "other.txt", "Other\n");
      git(stood.made.repo, "add", "other.txt");
      // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
      execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: stood.made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
      const taken = head(stood.made.repo);
      git(stood.made.repo, "checkout", "--quiet", "main");
      git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
      const merge = head(a.worktree);
      await refusedWith(stood, a.id, takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }), stands(a.worktree));
    });

    it("refuses where the adapter does not declare both features of a role, and where the work item's record holds an open question", async () => {
      const lacking = await standing(cleanups, ["No role"], { roleAdapter: fakeAdapter({ features: ["role-tools"] }) });
      const a = lacking.workItems[0]!;
      await refusedWith(lacking, a.id, "the fake adapter cannot launch a role: it does not declare permission-requests", stands(a.worktree));

      const stood = await standing(cleanups, ["Parked"], { roleAdapter: roles() });
      const b = stood.workItems[0]!;
      const directory = "agentory/threads/1795388700-parked";
      write(b.worktree, `${directory}/routing.md`, routingText("1795388700-parked", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: declare the routing by hand");
      write(b.worktree, `${directory}/decisions.md`, withQuestion("", { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "crafter" }));
      await refusedWith(stood, b.id, "The work item waits for the answers to its open questions. Answer them first.", stands(b.worktree));
      // A record that stands and cannot be read refuses the start with the reader's own reason.
      rmSync(join(b.worktree, directory, "decisions.md"));
      symlinkSync(join(b.worktree, "feature.txt"), join(b.worktree, directory, "decisions.md"));
      await refusedWith(stood, b.id, /decisions\.md is a link, and Owlery reads it only as a file of its own/u, stands(b.worktree));
      expect(stood.c.messages.some((m) => m.type === "headless")).toBe(false);
      expect(stood.c.workItem(b.id)?.chain).toBeNull();
    });

    it("refuses a work item whose record holds an open question of its batch, and one whose request's other work item holds one, each with its sentence, and neither once the batch is answered", async () => {
      const stood = await standing(cleanups, ["Asked", "Handed over with it", "Apart"], { roleAdapter: roles() });
      const [a, b, apart] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
      for (const [item, name] of [[a, "1795388700-asked"], [b, "1795388701-handed-over-with-it"], [apart, "1795388702-apart"]] as const) {
        write(item.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(item), TODAY));
        commitAll(item.worktree, "chore: declare the routing by hand");
      }
      // The record of the batch stands written and not committed, as a creation's daemon leaves it until the commit of its turn.
      write(a.worktree, "agentory/threads/1795388700-asked/decisions.md", withBatchQuestion("", route));
      write(b.worktree, "agentory/threads/1795388701-handed-over-with-it/decisions.md", withNoBatch("", "The person chose the route in the form, and the route runs no design stage."));
      // The third holds an open question of the batch in a request of its own, so it holds neither of the two.
      write(apart.worktree, "agentory/threads/1795388702-apart/decisions.md", withBatchQuestion("", route));
      // The run folder as a creation of the first two from two issues leaves it, read by a second daemon.
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: id === apart.id ? 2 : 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      const second = { ...stood, c };
      await refusedWith(second, a.id, "The work item waits for the answers of its batch, on the question screen.", stands(a.worktree));
      await refusedWith(second, b.id, "The work item waits for its request's answers: Asked.", stands(b.worktree));
      // The lists carry the grounds of a batch that held no question, and nothing of it for a work item whose batch held one.
      expect([c.workItem(b.id)?.noBatch, c.workItem(a.id)?.noBatch]).toEqual(["The person chose the route in the form, and the route runs no design stage.", undefined]);
      c.send({ type: "answerBatch", requestId: 50, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Whole Owl Chain" }] });
      await c.message("done", (m) => m.requestId === 50);
      // The route answered is the one the routing holds, and no block leaves it to the orchestrator, so the routing is the one it was.
      expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-asked/routing.md"), "utf8")).toBe(routingText("1795388700-asked", branchOf(a), TODAY));
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.startChain(a.id)).toBe("done");
      // Each holds its batch and the batch holds no open question, so neither waits for the other, and each runs its round.
      for (const item of [a, b]) {
        const ended = await c.until(() => {
          const chain = c.workItem(item.id)?.chain;
          return chain !== null && chain !== undefined && chain.state !== "running" ? chain : undefined;
        });
        expect(ended.stages.map(({ kind, round }) => [kind, round]), item.title).toContainEqual(["round", 1]);
      }
    });

    /** Two work items of one request, each with a routing committed by hand and the record given, written and not committed, read by a second daemon from a run folder that holds the request. */
    const handedOver = async (roleAdapter: ReturnType<typeof roles>, given: { routing: (name: string, branch: string) => string; issue: boolean; record: string | null }[]) => {
      const stood = await standing(cleanups, ["Framed first", "Still framing"], { roleAdapter });
      const names = ["1795388700-framed-first", "1795388701-still-framing"];
      for (const [at, item] of stood.workItems.entries()) {
        const { routing, issue, record } = given[at]!;
        const name = names[at]!;
        write(item.worktree, `agentory/threads/${name}/routing.md`, routing(name, branchOf(item)));
        if (issue) write(item.worktree, `agentory/threads/${name}/issue.md`, "# Issue #7: start from an issue\n");
        commitAll(item.worktree, "chore: declare the routing by hand");
        if (record !== null) write(item.worktree, `agentory/threads/${name}/decisions.md`, record);
      }
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const c = await client(await stood.start({ roleAdapter }), cleanups);
      await c.message("ready");
      return { ...stood, c, names };
    };
    const NONE = withNoBatch("", "The person chose the route in the form, and the route runs no design stage.");
    const plain = (name: string, branch: string): string => routingText(name, branch, TODAY);

    it("refuses a work item that holds its batch while another of its request holds none yet, with the third sentence, and runs the other's judgment of its route meanwhile, whose commit writes its route question, as it does while the first holds an open question of its batch (scenario 14), and after it the question of the model the judgment recommends from the stages' models the daemon gave it (#129, scenario 12)", async () => {
      let asked = "";
      const orchestrator = (prompt: string): string => {
        if (!prompt.startsWith("The judgment of the route")) return judges(prompt);
        asked = prompt;
        return "```iadd\nroute: whole\ngrounds: The issue names a change of the protocol.\n```\n\n```iadd\nrecommend: round\nmodel: sonnet\ngrounds: The rounds read one heading.\n```\n";
      };
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      const stood = await handedOver(roles({ orchestrator }), [
        { routing: plain, issue: true, record: NONE },
        // A record that holds a decision and no batch is still no batch.
        { routing: left, issue: true, record: withDecision("", { kind: "scope", decided: "The issue's words stand.", grounds: "The issue names them." }) },
      ]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      await refusedWith(stood, a.id, "The work item waits for its request's other work items to be framed: Still framing.", stands(a.worktree));
      // The first now waits on an open question of its own batch, and the second, which holds none, is refused by neither.
      write(a.worktree, `agentory/threads/${stood.names[0]!}/decisions.md`, withBatchQuestion("", { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" }));
      await refusedWith(stood, a.id, "The work item waits for the answers of its batch, on the question screen.", stands(a.worktree));
      expect(await stood.c.startChain(b.id)).toBe("done");
      const judged = await stood.c.chain(b.id, "parked");
      expect(judged.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
      const record = git(b.worktree, "show", `HEAD:agentory/threads/${stood.names[1]!}/decisions.md`);
      expect(record).toContain("\nasks: Which route does this work item take?\ngrounds: The issue names a change of the protocol.\nby: orchestrator\nasked: batch\nsets: route\n");
      expect(record).toContain("\ndefault: `Whole Owl Chain`\nstate: open\n");
      expect(asked).toContain("\n- `round`, the proofer's: ");
      expect(record).toContain('\nasks: Which model does "Review rounds" run on?\ngrounds: The rounds read one heading.\nby: orchestrator\nasked: batch\nsets: model round\n');
    });

    it("gives a work item whose chain stops before its batch a request of its own, so once it starts again its judgment and its open route question hold no work item of the request it left, and its batch is ready in its own request; a work item whose chain stops after its batch keeps its request (scenario 14)", async () => {
      // The orchestrator first names no route it chooses among, which stops the judgment, and then the whole Owl Chain.
      let named = "none";
      const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${named}\ngrounds: The issue names a change of the protocol.\n\`\`\`\n` : judges(prompt));
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      // The proofer leaves no round record, so the first's round fails and its chain stops after its batch.
      const stood = await handedOver(roles({ orchestrator, proofer: () => "The round is read." }), [
        { routing: plain, issue: true, record: NONE },
        { routing: left, issue: true, record: null },
      ]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      expect(await stood.c.startChain(b.id)).toBe("done");
      expect((await stood.c.chain(b.id, "stopped")).stages.map(({ kind, state }) => [kind, state])).toEqual([["route", "failed"]]);
      // The stop gave the second a request of its own, and the first keeps the request they were handed over in.
      const own = stood.c.workItem(b.id)?.request ?? null;
      expect(stood.c.workItem(a.id)?.request).toBe(1);
      expect(own).not.toBeNull();
      expect(own).not.toBe(1);
      // The second starts again: its judgment writes its route question, which stands open in its own request.
      named = "whole";
      expect(await stood.c.startChain(b.id)).toBe("done");
      await stood.c.chain(b.id, "parked");
      expect(stood.c.workItem(b.id)?.request).toBe(own);
      // The first is held by nothing of the second, and runs its round. Its chain stops there, after its batch, which is part of its request's answers, so it keeps its request.
      expect(await stood.c.startChain(a.id)).toBe("done");
      const ended = await endedOf(stood.c, a.id);
      expect([ended.state, ended.stages.map(({ kind, round, state }) => [kind, round, state])]).toEqual(["stopped", [["round", 1, "failed"]]]);
      expect(stood.c.workItem(a.id)?.request).toBe(1);
      // The lists carry the second's question once the daemon has read its record again.
      const listed = (): NonNullable<ReturnType<typeof stood.c.workItem>>[] => [a, b].flatMap(({ id }) => stood.c.workItem(id) ?? []);
      await stood.c.until(() => (requestBatch(listed(), own ?? 0).ready ? true : undefined));
      expect(requestBatch(listed(), own ?? 0)).toMatchObject({ workItems: [{ id: b.id }], framing: [], open: 1, ready: true });
      expect(requestBatch(listed(), 1)).toMatchObject({ workItems: [{ id: a.id }], open: 0, ready: false });
    });

    it("gives a work item whose chain was stored stopped in its request and holds no batch a request of its own at the next daemon's start, before any client reads it, so the request it left holds no other work item for it, and a later start gives it no other; one that holds its batch and one archived keep theirs (scenario 14)", async () => {
      const stood = await standing(cleanups, ["Framed first", "Still framing", "Archived"], { roleAdapter: roles() });
      const [a, b, archived] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      for (const [item, name, routing] of [[a, "1795388700-framed-first", plain], [b, "1795388701-still-framing", left], [archived, "1795388702-archived", plain]] as const) {
        write(item.worktree, `agentory/threads/${name}/routing.md`, routing(name, branchOf(item)));
        write(item.worktree, `agentory/threads/${name}/issue.md`, "# Issue #7: start from an issue\n");
        commitAll(item.worktree, "chore: declare the routing by hand");
      }
      write(a.worktree, "agentory/threads/1795388700-framed-first/decisions.md", NONE);
      // A store whose three work items stand in one request, each chain stored stopped. The first holds its batch, and the third, which holds none, is archived. A chain stored running keeps its request, since the daemon's end cut it and the next daemon starts it again (#55, Scope item 8): `chain-handover.test.ts` holds that.
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const file = join(stood.runDir, "repositories.json");
      const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown; archivedAt: number | null }[] }[] };
      for (const item of store.repositories[0]?.workItems ?? []) {
        item.chain = { state: "stopped", says: "The chain stopped: the orchestrator's judgment of the route failed.", since: NOW, stages: [] };
        if (item.id === archived.id) item.archivedAt = NOW;
      }
      writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
      const requestsIn = (): Record<number, number | null> => Object.fromEntries((JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; request: number | null }[] }[] }).repositories[0]?.workItems.map(({ id, request }) => [id, request]) ?? []);
      const first = await stood.start({ roleAdapter: roles() });
      // The first lists a client reads already hold the second in a request of its own, as the store does.
      const c = await client(first, cleanups);
      const ready = await c.message("ready");
      const own = ready.workItems.find(({ id }) => id === b.id)?.request ?? null;
      expect([ready.workItems.find(({ id }) => id === a.id)?.request, own === null || own === 1, ready.workItems.find(({ id }) => id === b.id)?.chain?.state]).toEqual([1, false, "stopped"]);
      expect(requestsIn()).toEqual({ [a.id]: 1, [b.id]: own, [archived.id]: 1 });
      // The first is held by nothing of the second, and runs its round.
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      // A later daemon on the same store finds the second alone in its request, and gives it no other.
      await first.d.close();
      const later = await client(await stood.start({ roleAdapter: roles() }), cleanups);
      expect((await later.message("ready")).workItems.find(({ id }) => id === b.id)?.request).toBe(own);
      expect(requestsIn()).toEqual({ [a.id]: 1, [b.id]: own, [archived.id]: 1 });
    });

    /** The batch the daemon writes before the build, as `decisions.md` holds it. */
    const BEFORE_BUILD = "\n```iadd\nbatch: none\ngrounds: No step before the build asked the person: the records owed no judgment of the route and no frame.\n```\n";
    /** The chain of a work item once it no longer runs. */
    const endedOf = (c: Awaited<ReturnType<typeof client>>, id: number) =>
      c.until(() => {
        const chain = c.workItem(id)?.chain;
        return chain !== null && chain !== undefined && chain.state !== "running" ? chain : undefined;
      });

    it("writes before its round the batch of a work item of a request whose records owe no step that writes one, in a commit of its record alone, and rests with the hold's sentence while the other work item holds no batch, which then refuses each start of it; the other's start is not refused for it, and once the other holds its batch with no open question, the first starts with no word and runs round 1 (scenario 14; #55, Scope item 4)", async () => {
      const stood = await handedOver(roles(), [
        { routing: plain, issue: true, record: null },
        { routing: plain, issue: false, record: null },
      ]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const [first, second] = stood.names as [string, string];
      const at = head(a.worktree);
      expect(await stood.c.startChain(a.id)).toBe("done");
      expect(await stood.c.chain(a.id, "rested")).toMatchObject({ says: "The work item waits for its request's other work items to be framed: Still framing.", stages: [] });
      // One commit after the head the start read, of the record alone, which holds the batch with its grounds.
      expect(git(a.worktree, "log", "--format=%s", `${at}..HEAD`).trim().split("\n")).toEqual(["chore: record that no step before the build asked the person"]);
      expect(commitsAfterMain(a.worktree).at(-1)?.paths).toEqual([`agentory/threads/${first}/decisions.md`]);
      expect(git(a.worktree, "show", `HEAD:agentory/threads/${first}/decisions.md`)).toContain(BEFORE_BUILD);
      await refusedWith(stood, a.id, "The work item waits for its request's other work items to be framed: Still framing.", stands(a.worktree));
      // The first holds its batch now, so the second's start is not refused for it; its own chain writes its batch, finds nothing of its request open, and runs round 1.
      expect(await stood.c.startChain(b.id)).toBe("done");
      expect((await endedOf(stood.c, b.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      expect(git(b.worktree, "show", `HEAD:agentory/threads/${second}/decisions.md`)).toContain(BEFORE_BUILD);
      // The second's batch was the last of the request's, so the first, which rested on the hold, starts by itself (`startRequest`).
      expect(await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages.some(({ kind, round }) => kind === "round" && round === 1) ? true : undefined))).toBe(true);
      expect((await endedOf(stood.c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
    });

    it("writes before its round the batch of a work item that holds none and owes a round where its request holds no other work item, and runs round 1, since nothing of the request waits on it", async () => {
      const stood = await standing(cleanups, ["Alone"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      write(a.worktree, "agentory/threads/1795388700-alone/routing.md", plain("1795388700-alone", branchOf(a)));
      commitAll(a.worktree, "chore: declare the routing by hand");
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects.indexOf("chore: record that no step before the build asked the person")).toBe(subjects.indexOf("chore: record review round 1") - 1);
      expect(git(a.worktree, "show", "HEAD:agentory/threads/1795388700-alone/decisions.md")).toContain(BEFORE_BUILD);
    });

    it("writes before a phase's build the batch of a work item that holds none and whose routing names a crafter, and builds the phase after it, on a branch whose plan a person committed after a commit outside the directory, which is the phase's start (Scope items 7 and 10 of #54)", async () => {
      const stood = await standing(cleanups, ["Alone"], { roleAdapter: roles({ proofer: clean, crafter: builds }) });
      const a = stood.workItems[0]!;
      write(a.worktree, "agentory/threads/1795388700-alone/routing.md", plain("1795388700-alone", branchOf(a)).replace("| Implementation | the session |", "| Implementation | crafter |"));
      commitAll(a.worktree, "chore: declare the routing by hand");
      // The plan in a commit of its own, which changes nothing outside the frame's folder, so it is the phase's start.
      write(a.worktree, "agentory/threads/1795388700-alone/frame/plan.md", planOf([""]));
      commitAll(a.worktree, "chore: record the plan by hand");
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round]).slice(0, 2)).toEqual([["build", 1], ["round", 1]]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      const batch = subjects.indexOf("chore: record that no step before the build asked the person");
      expect(subjects.slice(batch, batch + 4)).toEqual(["chore: record that no step before the build asked the person", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
    });
  });

  describe("a chain that starts again from the records", () => {
    /** A work item whose branch holds its routing and round 1's record with finding 1, written by hand as a chain that ran elsewhere left them, and a daemon that holds no chain for it. */
    const withRoundOne = async (options: Parameters<typeof standing>[2], close: boolean) => {
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, ...options });
      const a = stood.workItems[0]!;
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
      const target = commitAll(a.worktree, "chore: declare the work item's routing");
      const record = `${DIRECTORY}/trail/rounds/round-1.md`;
      write(a.worktree, record, roundRecord(HEADING(1), `${target} against main`, [1]));
      commitAll(a.worktree, "chore: record review round 1");
      if (close) {
        closeFinding(a.worktree, record, 1, `fixed ${commitFix(a.worktree)}`);
        commitAll(a.worktree, "chore: record the fix pass of round 1");
      }
      return { ...stood, a, target, record };
    };

    it("starts with a fix pass where the records hold round 1 with an open finding", async () => {
      const { adapter, started } = noted(roles());
      const { c, a, record } = await withRoundOne({ roleAdapter: adapter }, false);
      expect(c.workItem(a.id)?.chain).toBeNull();
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
      expect(started[0]?.role).toEqual({ role: "crafter", stage: "fix-pass" });
      expect(givenFix(started[0]?.prompt ?? "")).toEqual({ record, open: [1] });
    });

    it("starts with a verifying round where the records hold a closed round 1 and no round 2: its target is the head, with the range from round 1's target to the head", async () => {
      const { adapter, started } = noted(roles());
      const { c, a, target } = await withRoundOne({ roleAdapter: adapter }, true);
      const at = head(a.worktree);
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round }) => [kind, round])).toEqual([["round", 2], ["gate", 2], ["inspection", 2], ["pull-request", 2]]);
      expect(givenRound(started[0]?.prompt ?? "")).toEqual({ round: 2, heading: HEADING(2), target: `${at}, fixes ${target}..${at}` });
      expect(readRoundRecord(readFileSync(recordAt(a.worktree, 2), "utf8")).target?.said).toBe(`${at}, fixes ${target}..${at}`);
    });

    it("reads a round record as the branch's head holds it: a close block the worktree holds and no commit does leaves the finding open, and the fix pass that follows is held to the committed record, so its commit carries that block", async () => {
      const { adapter, started } = noted(roles({ crafter: () => undefined }));
      const { c, a, record } = await withRoundOne({ roleAdapter: adapter }, false);
      closeFinding(a.worktree, record, 1, "rejected");
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      // Read from the worktree, the finding would stand rejected and a verifying round would be first.
      expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer", "inspector"]);
      expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-4)).toEqual(["chore: record the fix pass of round 1", "chore: record review round 2", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    });

    it("runs the gate and the inspection, and no round, where the records hold a round that left nothing open and no commit after it changed a path outside the directory, then the inspection alone after a commit of more round records, reads the rounds in the order of their numbers, and stops where a round record the head holds does not read or names a target the repository does not hold", async () => {
      const { adapter, started } = noted(roles());
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = stood.workItems[0]!;
      const record = (number: number): string => `${DIRECTORY}/trail/rounds/round-${String(number)}.md`;
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
      const target = commitAll(a.worktree, "chore: declare the work item's routing");
      write(a.worktree, record(1), roundRecord(HEADING(1), `${target} against main`));
      const at = commitAll(a.worktree, "chore: record review round 1");
      expect(await stood.c.startChain(a.id)).toBe("done");
      const first = await stood.c.chain(a.id, "rested");
      expect(git(a.worktree, "rev-parse", "HEAD~2").trim()).toBe(at);
      expect(first).toEqual({ state: "rested", says: "Pull request #1 is open.", stages: [passed(1), ended("inspection", 1, 1), opened(1)], since: NOW, atEnd: true });
      // Round 10 is the last record, though git lists `round-10.md` before `round-2.md`.
      write(a.worktree, record(2), roundRecord(HEADING(2), `${at}, fixes ${target}..${at}`));
      write(a.worktree, record(10), roundRecord(HEADING(10), `${at}, fixes ${target}..${at}`));
      const later = commitAll(a.worktree, "chore: record two more rounds");
      expect(await stood.c.startChain(a.id)).toBe("done");
      // Two round records follow the gate's commit, which are no path of the gate's input, so the gate holds and runs no more, and the inspection that stands names another commit than the newest only the closing records follow, so the inspector runs again, on the commit that holds them.
      const second = await stood.c.until(() => {
        const found = stood.c.workItem(a.id)?.chain;
        return found?.state === "rested" && found.stages.length === 5 ? found : undefined;
      });
      expect(git(a.worktree, "rev-parse", "HEAD~1").trim()).toBe(later);
      expect([second.says, ...second.stages.slice(-2)]).toEqual(["Pull request #1 is open.", ended("inspection", 10, 2), opened(10)]);
      expect(readFileSync(join(a.worktree, DIRECTORY, "inspection.md"), "utf8")).toContain(`\ntarget: ${later} against `);
      expect(readFileSync(join(a.worktree, DIRECTORY, "inspection.md"), "utf8")).toContain(`\n## Run 2\n`);
      write(a.worktree, record(2), `${HEADING(2)}\n\nA record with no block.\n`);
      commitAll(a.worktree, "chore: break round 2's record");
      expect(await stood.c.startChain(a.id)).toBe("done");
      expect((await stood.c.chain(a.id, "stopped")).says).toMatch(new RegExp(`^The chain stopped: the reader refuses ${DIRECTORY}/trail/rounds/round-2\\.md: no round block: `, "u"));
      // A last record whose target names a commit the repository does not hold stops the chain with the record and the target.
      write(a.worktree, record(2), roundRecord(HEADING(2), `${at}, fixes ${target}..${at}`));
      write(a.worktree, record(10), roundRecord(HEADING(10), `${A}, fixes ${target}..${A}`));
      commitAll(a.worktree, "chore: name a target no commit bears");
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.says.includes("names the target") ? true : undefined));
      expect(stood.c.workItem(a.id)?.chain?.says).toBe(`The chain stopped: ${DIRECTORY}/trail/rounds/round-10.md names the target ${A}, and the repository holds no such commit.`);
      // No round and no fix pass ran: each session of the case is an inspector's.
      expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "inspector"]);
    });
  });

  it("starts a chain stored running again at the daemon's start, from the records, where a closing daemon ended its stage: the stage the load read as failed while the daemon ended stays listed, and the ledger holds no second entry of it (#55, Scope item 8)", async () => {
    const { adapter, started } = noted(roles({}, { delayMs: 300 }));
    const stood = await standing(cleanups, ["Cut short"], { roleAdapter: adapter });
    const a = stood.workItems[0]!;
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    // The daemon ends while round 1's session works, and its run folder holds the chain as running.
    await stood.d.close();
    expect((JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: Chain }[] }[] }).repositories[0]?.workItems[0]?.chain).toMatchObject({ state: "running", says: "Review round 1 is running.", stages: [{ state: "working", headlessId: 1 }] });
    const count = started.length;
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    await c.message("ready");
    const rested = await c.chain(a.id, "rested");
    expect(rested.stages.slice(0, 2).map(({ kind, round, state, failure }) => [kind, round, state, failure])).toEqual([["round", 1, "failed", "the daemon ended while the stage ran"], ["round", 1, "finished", null]]);
    expect(started[count]?.role).toEqual({ role: "proofer", stage: "round" });
    const entries = readFileSync(join(stood.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { chain: { kind: string; round: number } | null; state: string; stopped: string | null });
    expect(entries.filter(({ chain }) => chain?.kind === "round" && chain.round === 1).map(({ state, stopped }) => [state, stopped])).toEqual([["failed", "daemon"], ["finished", null]]);
  });

  it("parks a running chain where the record holds an open question at its next step: no stage starts, and the chain says that it waits for the answers", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { delayMs: 80 }) });
    const a = stood.workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    // A question written during round 1 is read once the round's record is committed, before the fix pass its finding owes.
    write(a.worktree, `${DIRECTORY}/decisions.md`, withQuestion(`# Decisions and questions: ${NAME}\n\n`, { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "proofer", options: [], default: null }));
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

describe("the person's change of the route in the work item's view, as the work item's chain meets it", { timeout: 60_000 }, () => {
  /** Puts the repository whose main checkout is `repo` on the Owl Chain, as the view reads it at a change of a work item's route. */
  const onOwlChain = (repo: string): void => {
    mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
  };
  const CHANGED = "chore: record the person's change of the work item's route";
  const ROUTING = "chore: declare the work item's routing";
  const ROUND_1 = "chore: record review round 1";
  const GATE = "chore: record the broad gate's run";
  const VERDICT = "chore: record the inspector's verdict";
  const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);
  const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
  /** The commits after `main`, newest last, each by its full name. */
  const commits = (worktree: string): string[] => git(worktree, "log", "--reverse", "--format=%H", "main..HEAD").trim().split("\n");
  type Client = Awaited<ReturnType<typeof standing>>["c"];
  /** Sends the person's change, and expects its `done`. */
  const changed = async (c: Client, requestId: number, workItemId: number, route: { route: RouteName; destination: DestinationChoice }): Promise<void> => {
    expect(await c.asked({ type: "changeRoute", requestId, workItemId, route, grounds: "The person changed the route." })).toEqual({ type: "done", requestId });
  };
  /** A session that waits, before its answer, until the case releases it: the first session of the role given. */
  const holding = (role: string): { work: (cwd: string, prompt: string, given?: { role: string }) => Promise<void> | undefined; started: () => boolean; release: () => void } => {
    let started = false;
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    return {
      work: (_cwd, _prompt, given) => {
        if (given?.role !== role || started) return undefined;
        started = true;
        return held;
      },
      started: () => started,
      release: () => release(),
    };
  };
  /** A wait that measures time on purpose: a chain the commit started would have begun a stage within it. */
  const aWhile = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 500));

  it("commits nothing during the round the change was sent in, commits the round's record at its target, and the next turn commits the routing before it reads the head, whose step under the inspection alone is the gate, with no fix pass and no round 2 (#393 scenario 10)", async () => {
    const proofer = holding("proofer");
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { work: proofer.work }) });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (proofer.started() ? true : undefined));
    const at = head(a.worktree);
    await changed(c, 1, a.id, { route: "inspection", destination: "pull-request" });
    expect(await c.until(() => c.workItem(a.id)?.routeOwed ?? undefined)).toEqual({ waits: "session", why: "a stage of the work item's chain is running" });
    expect(head(a.worktree)).toBe(at);
    proofer.release();
    const chain = await c.chain(a.id, "rested");
    // The inspection alone reads no round, so the stages after the change count none.
    expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);
    const [, routing, , change] = commits(a.worktree) as [string, string, string, string];
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/rounds/round-1.md`)).toContain(`${routing} against`);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toContain(change);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Review | straight to the PR |\n");
    expect(c.workItem(a.id)?.routeOwed).toBeNull();
  });

  it("commits nothing in a turn past its read of the head, where the chain runs and no session of it works: that turn's step is the round it read, and the next turn commits the change and reads it, whose step under the inspection alone is the gate (#393 scenario 11)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    // The chain is held where it reads round 1's diff, after its read of the head: it is running, and no session of it works.
    const held = heldGit(cleanups, made.base, '[ "$1" = diff ] && [ "$2" = --name-only ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    await changed(c, 1, a.id, { route: "inspection", destination: "pull-request" });
    expect(await c.until(() => c.workItem(a.id)?.routeOwed ?? undefined)).toEqual({ waits: "session", why: "a stage of the work item's chain is running" });
    // A wait that measures time on purpose: a commit of the change that did not wait for the chain would start within it.
    await new Promise((r) => setTimeout(r, 300));
    held.release();
    const chain = await c.chain(a.id, "rested");
    expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);
  });

  it("commits the change at once where the chain rests at `reviewed` under the review alone, starts the chain again, and the chain runs the broad gate and the inspection the whole Owl Chain adds, and clears; where the start is refused, the chain stops with the refusal's sentence (#393 scenario 12)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, ROUTING);
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe(reviewedSays(1));
    await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
    const cleared = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.length === 4 ? chain : undefined;
    });
    expect([cleared.says, stagesOf(cleared)]).toEqual(["Pull request #1 is open.", [["round", 1, "finished"], ["gate", 1, "finished"], ["inspection", 1, "finished"], ["pull-request", 1, "finished"]]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);

    // A file no commit holds outside the work item's directory stays out of the change's commit, and the start it then owes is refused for it.
    const refused = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const b = refused.workItems[0]!;
    write(b.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(b), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(b.worktree, ROUTING);
    onOwlChain(refused.made.repo);
    expect(await refused.c.startChain(b.id)).toBe("done");
    await refused.c.chain(b.id, "rested");
    writeFileSync(join(b.worktree, "notes.txt"), "kept\n");
    await changed(refused.c, 1, b.id, { route: "whole", destination: "pull-request" });
    const stopped = await refused.c.chain(b.id, "stopped");
    expect([stopped.says, stagesOf(stopped)]).toEqual(["The chain did not start again after the change of its route. The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.", [["round", 1, "finished"]]]);
    expect(subjects(b.worktree).at(-1)).toBe(CHANGED);
    expect(status(b.worktree)).toEqual(["?? notes.txt"]);
  });

  it("starts the chain again after the change at no turn of the queue that comes after the daemon's close: with the start queued behind a creation under way at the close, the close resolves, the chain rests as it rested, no role starts, and no git runs in the worktree after the close", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    // No read of the commits on an interval, so no git of the daemon's own runs in the worktree around the close.
    const { c, d, made, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 600_000 });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, ROUTING);
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect(rests.says).toBe(reviewedSays(1));
    const rolesBefore = started.length;
    // Every git the daemon starts once the case has marked the close is noted with the folder it runs in and its arguments.
    const bin = join(made.base, "noting-bin");
    const marked = join(bin, "closed");
    const notes = join(bin, "notes");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `if [ -e '${marked}' ]; then printf '%s %s\\n' "$(pwd -P)" "$*" >> '${notes}'; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // A creation of another work item takes the queue and is held at its checkout.
    const held = heldGit(cleanups, made.base, '[ "$1" = worktree ] && [ "$2" = add ]');
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Other work", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    const daemon = d as unknown as { changing: Promise<void>; branchReads: Set<Promise<void>> };
    const behind = daemon.changing;
    await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
    // The commit is made, the start it owes is queued behind the creation, and the read of the branch after the commit has ended.
    await c.until(() => (daemon.changing !== behind && daemon.branchReads.size === 0 ? true : undefined));
    expect(subjects(a.worktree).at(-1)).toBe(CHANGED);
    const closing = d.close();
    writeFileSync(marked, "");
    held.release();
    await closing;
    const after = existsSync(notes) ? readFileSync(notes, "utf8").split("\n").filter((line) => line !== "") : [];
    process.env.PATH = path;
    const worktree = realpathSync(a.worktree);
    expect(after.filter((line) => line.includes(a.worktree) || line.includes(worktree))).toEqual([]);
    const stored = (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems: items }) => items).find(({ id }) => id === a.id);
    expect([stored?.chain?.state, stored?.chain?.says, started.length]).toEqual(["rested", rests.says, rolesBefore]);
  });

  it("says why the chain did not start again after the change, from a reason of either case and with or without its stop, ending on one stop (#393 scenario 12)", () => {
    expect(notRestartedSays("the work item is being deleted")).toBe("The chain did not start again after the change of its route. The work item is being deleted.");
    expect(notRestartedSays("The worktree holds a change no commit holds, at notes.txt.")).toBe("The chain did not start again after the change of its route. The worktree holds a change no commit holds, at notes.txt.");
  });

  const STOPPED: { name: string; adapter: () => RoleAdapter; ceiling?: number; state: Chain["state"] }[] = [
    { name: "at the ceiling of the rounds", adapter: () => roles({ proofer: (given) => roundRecord(given.heading, given.target, [1], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]) }), ceiling: 2, state: "stopped" },
    { name: "by a failed stage", adapter: () => fakeAdapter({ fail: "result" }), state: "stopped" },
    { name: "by the judgment that the rounds do not converge", adapter: () => roles({ proofer: (given) => roundRecord(given.heading, given.target, [1], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]), orchestrator: () => convergenceBlock("no", "Round 2 found what round 1's fix broke.") }), state: "stopped" },
    { name: "by a withheld verdict", adapter: () => roles({ proofer: clean, inspector: (given) => runSection(given, "withheld reason: the changelog is missing") }), state: "stopped" },
    // The fix pass leaves an open question in the record, as a park of an earlier build left one, which the ruling's commit carries.
    {
      name: "parked on an open question",
      adapter: () =>
        roles({
          crafter: (cwd) => write(cwd, `${DIRECTORY}/decisions.md`, withQuestion("", { asks: "May the branch be pushed?", grounds: "A push needs an approval.", by: "crafter" })),
          crafterSays: () => askBlock({ asks: "Which base does the fix start from?", grounds: "No document names it." }),
          orchestrator: () => rulingBlock(1, "chosen", "The fix starts from main.", "The choice easiest to undo."),
        }),
      state: "parked",
    },
  ];

  it.each(STOPPED)("commits the change at once where the chain stopped $name, and starts no chain (#393 scenario 13)", async ({ adapter, ceiling, state }) => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter(), ...(ceiling === undefined ? {} : { roundsCeiling: ceiling }) });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, state);
    const before = subjects(a.worktree);
    await changed(c, 1, a.id, { route: "review", destination: "stop" });
    await c.until(() => (subjects(a.worktree).length === before.length + 1 ? true : undefined));
    expect(subjects(a.worktree)).toEqual([...before, CHANGED]);
    await aWhile();
    expect(c.workItem(a.id)?.chain).toEqual(rests);
    expect(subjects(a.worktree)).toEqual([...before, CHANGED]);
  });

  it("commits the change at once where the chain rests before the end of its route, after the orchestrator judged it with nothing built, and neither starts the chain nor stops it, whether the person's build stands in no commit or in a first one (#393 round 1, finding 1)", async () => {
    const judgesInspection = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "I read the issue and the diff.\n\n```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    for (const build of ["in no commit", "in a first commit"]) {
      const noting = noted(roles({ orchestrator: judgesInspection }));
      const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
      const a = workItems[0]!;
      // Nothing is built: the world's build commit goes, and the routing leaves the route to the orchestrator.
      git(a.worktree, "reset", "--quiet", "--hard", "HEAD~1");
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
      commitAll(a.worktree, ROUTING);
      onOwlChain(made.repo);
      expect(await c.startChain(a.id)).toBe("done");
      const rests = await c.chain(a.id, "rested");
      expect(rests.says).toBe(routeJudgedSays("inspection", false, false));
      // The person builds in a pane of the work item, which the chain waits for.
      write(a.worktree, "feature.txt", "A greeting, first half\n");
      if (build === "in a first commit") commitAll(a.worktree, "feat: begin the greeting");
      const before = subjects(a.worktree);
      const started = noting.started.length;
      await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
      await c.until(() => (subjects(a.worktree).length === before.length + 1 ? true : undefined));
      await aWhile();
      expect([build, c.workItem(a.id)?.chain, noting.started.length, subjects(a.worktree)]).toEqual([build, rests, started, [...before, CHANGED]]);
    }
  });
});
