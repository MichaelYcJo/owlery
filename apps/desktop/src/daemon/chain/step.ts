// A work item's chain: what the daemon runs from `Daemon#startChain`. The
// modules of this folder hold what the run decides and says and none of its
// sessions: the step the records owe, each stage's prompt, the reading of
// each stage's answer, and the chain as the store keeps it.
// `daemon-chain-run.ts#ChainRunSubject.runChain` starts the sessions, and
// `stages-before-build.ts`, `build-stages.ts` and `stage-records.ts` turn
// each stage's answer into a record that `stage-commit.ts` commits, for the
// daemon's chain and for the chain command a pane's session runs
// (`chain-command.ts`), which reads the same order from these modules.
//
// The daemon keeps no position of a chain. Before each stage it reads the
// work item's round records as the branch's head holds them, its record of
// decisions and questions, the branch's own commits after the last round
// (`readFrom`) and the route its routing names at the head, and `stepOwed` says
// from those values alone which stage is next. So a chain that failed, was
// stopped or was cut by the daemon's end starts again from the records,
// after it finished the commit of a stage's record that the end cut, where
// the daemon kept one (`cut-commit.ts`)
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
//
// Once the rounds settle the chain owes the checks of the work item's
// inspector module, the repository's broad gate among them unless the work
// item's base names the check on GitHub that runs it
// (`Standing.testRunner`), which are no session:
// `daemon-gate.ts#GateSubject.runGate` runs one check's command at each
// step, the first of the module's list that does not hold (`checkOwed`), and the chain reads whether each holds at the branch's
// head, where no path of the check's input, as `Check inputs` of the records
// root's `config.json` names it (`gate-checks.ts#checkInputOf`), differs since
// its newest passed run, and no commit of the branch's own since that run
// changed one. Where the order owes no check the chain owes the inspection, an inspector's session on
// the newest commit that only the closing records follow
// (`Standing.inspected`,
// `daemon-chain-run.ts#ChainRunSubject.runInspection`), until the newest
// verdict block of the work item's inspection clears that commit, or a
// commit before it whose inspection holds at the head, as after a merge of
// the base whose resolution git made, unless that merge brought the name of
// a check whose steps the branch changed, or the base gained work that commit
// had taken back. The step `cleared` then
// owes the pull request stage where the work item's routing sends it to a
// pull request and the pull request the daemon stores does not carry the
// branch's head (`pull-request.ts#pullRequestOwed`): no step of the order,
// since what GitHub holds is no record.
// `daemon-pull-request-stage.ts#PullRequestStage.runPullRequest` runs it, and
// commits nothing, so the inspection it carries stands. Where the routing
// delegates the merge, the watch
// (`daemon-pull-request.ts#PullRequestSubject.readPullRequest`) then merges
// the open pull request where `pull-request.ts#mergeOwed` owes it, from
// values alone as well.
//
// The route's rows (`docs/aicd.md` *A work item's route*) take parts of that
// order away and add none: under the inspection alone no round is owed and
// the gate comes first, and under the review alone the chain ends at the
// step `reviewed` where the gate would be owed. A route left to the
// orchestrator adds one step before them, the orchestrator's judgment,
// which writes those rows.
//
// The order is code and six things are the orchestrator agent's: which
// route a work item takes where the person left it to the orchestrator,
// owed as the step `route` before the first stage that route changes
// (`stepOwed`); which open `should` findings of a round the fix pass fixes
// and which are put off to the person, asked before a fix pass where the
// rounds go on (`gateBefore`, `should-weighing.ts`); whether the rounds are
// converging, asked after that and before a fix pass
// on the record of round 2 or a later round below the ceiling that leaves a
// finding other than a `should` open, where no open
// finding of that round is at a chain's third finding, which the daemon
// decides itself (`finding-chains.ts`, `gateBefore`); how a round's open
// findings other than a `should` are settled, fixed, rejected or carried to
// the person, where the rounds are not converging or reach the ceiling,
// before the fix pass on its record, each open `should` being put off to
// the person (`gateBefore`, `settlement.ts`); whether a round's open findings change the design of a
// work item a framer framed, asked before the fix pass on its record after
// those, and followed by the framer's reframe where it folds findings
// (`gateBefore`); and what a stage's question is decided as, from the code
// and the policy, or left to the person as a step where its answer is an
// action that leaves the machine, asked as the step `ruling` before every
// other while the record of decisions at the head holds such a question with
// no ruling (`stepOwed`). An inspector's `undecided` verdict is such
// a question, which the orchestrator's ruling may also carry to the person
// where the inspection already holds as many `undecided` verdicts as the
// ceiling of rulings (`inspectionBefore`, `carried.ts`).
//
// Every unit of the chain stands in a module of this folder, one subject
// each: the names a record goes by (`record-names.ts`), the sentences a
// person reads (`says.ts`), the pull request's stage (`pull-request.ts`),
// the Owl Chain's order from values alone (this module), the step each
// skeleton owes, which every reader of the step asks (`skeletons.ts`), and
// the reads of a worktree they stand on (`standing.ts`), the routing a
// first start writes (`routing.ts`), a stage's prompt (`prompts.ts`), the
// orchestrator's
// judgments (`judgments.ts`), its settlement of a round's open findings
// (`settlement.ts`), its weighing of a round's open `should` findings
// (`should-weighing.ts`), the chains of findings the round records make
// (`finding-chains.ts`), the questions of an inspector it carries to the person
// (`carried.ts`), what the daemon's chain does at the gate's step and after
// a check failed alone (`failed-gate.ts`), the reading of a stage's answer
// (`answers.ts`) and the store (`store.ts`).
//
// This module holds the step the Owl Chain's skeleton,
// `rounds-then-inspection`, owes, from values alone: the standing its
// records give, the order that reads it (`stepOwed`), whether the broad
// gate holds, what a chain does before a fix pass (`gateBefore`) and at the
// step `inspection` (`inspectionBefore`), and the ceilings that bound its
// rounds and its rulings. Nothing here reads a
// worktree: `standing.ts` reads the standing.
import type { ChainStage } from "../../shared/protocol-chain";
import type { RouteRows } from "../routing-declaration";
import type { Finding, Target } from "../round-record";
import type { Verdict } from "../inspection-records";
import type { Phase } from "../plan-record";
import type { LapsedPath } from "../commit-reads";
import type { MergeAfter } from "../round-commits";
import type { SmallChange } from "../small-change";
import type { Cost } from "../record-blocks";
import type { Failure, FailureClose } from "../gate-failure-record";
import type { AskingStage, StageQuestion } from "../decision-record-text";
import { BROAD_GATE_CHECK, type Check } from "../workflow";
import type { FindingChain } from "./finding-chains";
import { settledBefore } from "./part-bounds";
import { closingRecordName } from "./record-names";
import { failureForAgent } from "./taken-back";

/** How many rounds a part of a work item runs before its rounds end, where the daemon's options, or the chain command's context in a pane, name no other number. The part's round of that count is its ceiling (`part-bounds.ts#roundBounds`), which in a work item merged in one pull request is the round of that number. A daemon's chain settles the open findings of that round with every value offered, and of each round after it with `defer` alone, whatever the orchestrator would answer of convergence, so the rounds end without a stop; a pane's chain stops there for the person (`gateBefore`). It bounds the usage a chain spends with nobody watching. */
export const ROUNDS_CEILING = 6;

/** For how many `undecided` verdicts on one part of a work item (`part-bounds.ts#rulingsCeiling`) the daemon asks the orchestrator for a ruling of the kinds of a stage's questions, where the daemon's options name no other number. The ruling on the next one may also carry its question to the person (`carried.ts`), and each inspection after it offers `cleared` and `withheld` alone (`inspectionBefore`), so the inspector's `undecided` ends no chain. It bounds the gates and the sessions an inspector that keeps asking spends with nobody watching. */
export const UNDECIDED_CEILING = 2;

/** One round's record as the order reads it: the round, its target, and its findings. */
export interface RoundStanding {
  round: number;
  target: Target;
  findings: Finding[];
  /** For the last round alone, where the head does not hold its target and the base already holds its record, as after an earlier part of the work item merged by a squash: a commit the head and the base last shared (`merged-rounds.ts#MergedRounds.since`). Absent otherwise. */
  shared?: string;
}

/** The commit the commits after a round are read from: `shared` where the round holds one, and its target otherwise. A sentence of the daemon that speaks of the commits after the last round record's target, or of what that target holds, speaks of this commit. */
export const readFrom = (round: RoundStanding): string => round.shared ?? round.target.commit;

/** A decision the person reversed, which a fix pass takes in. */
export interface Reversal {
  id: number;
  decided: string;
  message: string;
}

/** What the order reads: the values `stepOwed` is a function of. */
/** The orchestrator's fold before the fix pass on a round's record, as the record of decisions holds it (`foldsOf`): the round, the open findings it folds into the frame, the lowest first and none for a fold of no finding, and its grounds. */
export interface Fold {
  round: number;
  findings: number[];
  grounds: string;
}

/** A value an open finding of a round is settled with: fixed by the fix pass, rejected as not holding, or deferred to the person under a heavy decision, each the orchestrator's, or, for a `should`, put off to the person, who files an issue for it or finds it in the work item's list, which Owlery alone writes in a settlement (`settlement.ts#followUpsOf`) and the orchestrator answers in a weighing (`should-weighing.ts`). */
export type Settles = "fix" | "reject" | "defer" | "follow-up";

/** An inspector's question the orchestrator carried to the person, as the record of decisions holds it (`carried.ts#carriedOf`): the id of its decision and the question. */
export interface Carried {
  id: number;
  question: string;
}

/** One open finding the orchestrator settled: its number in the round's record, its value and its grounds, and for a `follow-up` or a `defer` what it costs a person, where the orchestrator said it, and why, where its answer gave the cost apart from the value (`put-off-costs.ts`). */
export interface Settled {
  finding: number;
  settles: Settles;
  grounds: string;
  costs?: Cost;
  costsWhy?: string;
}

/** The settlement of a round's open findings, the orchestrator's and Owlery's `follow-up` of each `should`, as the record of decisions holds it (`settlement.ts#settlementsOf`): the id of its decision, the round, and each finding it settled, the lowest first. */
export interface Settlement {
  id: number;
  round: number;
  settled: Settled[];
}

/** The word a record's `target:` line names the base by: the commit it names in place of the base's name, where it does, and otherwise the base. */
export const baseWritten = ({ base, named }: Pick<Standing, "base" | "named">): string => named ?? base;

/** The weighing of a round's open `should` findings before a fix pass, as the record of decisions holds it (`should-weighing.ts#weighingsOf`), in a settlement's shape: each finding it names is `fix` or `follow-up`. It is no settlement, and ends no round. */
export type Weighing = Settlement;

export interface Standing {
  /** The round records the branch's head holds, the lowest round first. */
  rounds: RoundStanding[];
  /** Whether the work item's record of decisions and questions holds an `open` question. */
  openQuestion: boolean;
  /** The questions of the work item's stages that have no ruling, in the record's order, as the record of decisions the branch's head holds gives them (`stage-rulings.ts#unruledQuestions`), whichever copy of the record the other members are read from: a ruling that stands in the worktree alone is still to commit. */
  unruledQuestions: StageQuestion[];
  /** The decisions that stand `reversed`, in the record's order. */
  reversals: Reversal[];
  /** The branch's head, whole. */
  head: string;
  /** What git reads the branch against: the base round 1's record names where the head holds that record, and otherwise the base the reader was given (`roundBase`), and the base branch where either is a commit in place of its name (`odd-base.ts#readFor`). */
  base: string;
  /** That commit, which a record's `target:` line names in place of `base`, and left out where the line names `base` itself (`baseWritten`). */
  named?: string;
  /** The commit `base` names, whole, read once for the standing (`standing.ts#standingOf`), and null where it names none. `changed`, `resolved`, the walk of each check's input, a verifying round's changes (`build-stages.ts#roundStage`) and the commits the inspector is told no round read (`stage-records.ts#inspectionStage`) leave out the commits it holds, and none where it is null, so these read the base at one moment. */
  baseHead: string | null;
  /** The commit an earlier part's records are read at (`merged-rounds.ts#earlierRound`, `#earlierUndecided`): `baseHead`, or, where that is null, as once the branch round 1's record names is gone, the commit of the first base the reader was given as stored that names one. Null where none does. */
  partHead: string | null;
  /** The paths the branch's own commits after the last record's target changed, from the worktree's top: the commits the base does not hold, a merge's own change left out (`commit-reads.ts#pathsOfCommits`), which `resolved` completes with each merge's resolution, as the pull request check's rounds arm walks them. */
  changed: string[];
  /** The merges after the last record's target, the oldest first, that owe a verifying round: each whose resolution changed a path outside the work item's directory, with those paths, and each whose resolution cannot be read, with why and no path (`round-commits.ts#owingRound`). The commits of the base a merge brought are not read, and a merge git made is none of them. */
  resolved: MergeAfter[];
  /** The numbers of the last record's findings closed `fixed` that are records-only fixes, as the pull request check's records arm reads one (`chain_check.py#located_in_records`, `#records_only`): every path the finding's and its close's `location:` lines name lies in the work item's directory, at least one does, and the `fixed` commit changed paths there alone, at least one. None is owed a confirmation. */
  recordsOnly: number[];
  /** The count of the commits after the last record's target (`small-change.ts#smallChangeAt`), read where the last record holds a finding owed a confirmation (`confirmationsOwed`) or `changed` holds a path outside the work item's directory, as the check reads it, and null otherwise. */
  count: SmallChange | null;
  /** The work item's directory, from the worktree's top. */
  directory: string;
  /** The checks of the work item's inspector module as the branch's head reads them, in the module's order, the broad gate's among them (`gate-checks.ts#checksAt`). */
  checks: readonly Check[];
  /** Each check of `checks` but the broad gate, in that order, with the commit its newest passed run names and whether that run holds at the head (`CheckStanding`). The broad gate's run is `gateCommit`, and whether it holds `gateHolds`. */
  beyond: readonly CheckStanding[];
  /** The gate's commit, whole: the commit the newest run block of `trail/gate.md` with no `check:` line names, the broad gate's newest run, as the branch's head holds the file. Null where the head holds no such file or the file holds no such block, and where the head does not hold that commit, as a run of an earlier part of the work item whose commits a squash left behind. */
  gateCommit: string | null;
  /** The paths of the gate's input that differ between the gate's commit and the branch's head, from the worktree's top: those git selects by the pathspecs `records-place.ts#gateInputOf` reads from the records root's `config.json` as the head holds it, and that file itself wherever it differs; then each such path a commit of the branch's own after the gate's commit changed, as `changed` walks them, where the head's tree no longer differs there. The work item's `decisions.md` is none of them where only left steps changed in it (`gate-checks.ts#inputSince`). None where `gateCommit` is null. */
  sinceGate: string[];
  /** The paths of the gate's input, selected as `sinceGate`'s are, at which a merge of the base after the gate's commit left the head without the base's content (`commit-reads.ts#pathsDroppedSince`, read from the gate's commit to the head against `base` by trees alone), and none where `gateCommit` is null: no inspection of the gate's commit can hold at such a head. */
  droppedSinceGate: string[];
  /** The name of the check on GitHub that the work item's base names in `Test runner` as the one that runs the broad gate's command, and null where it names none, where the key's value does not read and where git cannot read the base (`standing.ts#standingOf`). Under a name the order owes no run of the broad gate (`checkOwed`). */
  testRunner: string | null;
  /** Why the base's `Test runner` names no check though it does not read as one that names none: the sentence of a value that does not read or of a base git cannot read (`test-runner.ts#testRunnerAt`). The broad gate then runs as where no check is named. Null otherwise. */
  testRunnerUnread: string | null;
  /** The commit, whole, the inspection is owed on. Where the base names no check in `Test runner`: the gate's commit where no path but a closing record differs between it and the head, or the newest merge on the head's own line after it where one stands, and otherwise the newest commit on the head's own line after the gate's commit that is a merge or changes a path that is no closing record (`commit-reads.ts#newestCommitOutside`), `decisions.md` counting as one where only left steps changed in it (`left-steps.ts#closingIn`), or the head where that line holds none, and null where `gateCommit` is null. Where it names one (`testRunner`): the newest such commit on the head's own line after the commit the head last shared with `base`, or the head where that line holds none or the two share no commit, whatever runs the gate's record holds. No merge follows that commit, so an inspection that clears it holds at the head. */
  inspected: string | null;
  /** Why the declaration of the gate's input was not read, so `sinceGate` was read with every path outside the work item's directory as the input: `records-place.ts#gateInputOf`'s sentence, read whether or not a run stands, or git's refusal of a pathspec, which git is asked of only where `gateCommit` is a commit. Null where the declaration was read and where none stands. */
  gateInputUnread: string | null;
  /** The verdict blocks of `inspection.md` as the branch's head holds the file, the oldest first, and none where the head holds no such file. */
  verdicts: Verdict[];
  /** The commit, whole, that the newest of those verdict blocks names where it reads `cleared`. Null where no verdict stands, where the newest reads `withheld` or `undecided`, and where the repository holds no commit of that name. */
  clearedCommit: string | null;
  /** The commit, whole, that the newest of those verdict blocks names, whatever its verdict reads. Null where no verdict stands and where the repository holds no commit of that name. */
  verdictCommit: string | null;
  /** Where the inspection of `clearedCommit` lapsed by the branch's head (`left-steps.ts#lapsesSince`, read against `base` and the commit of it the block names): its paths, the closing records among them, and `decisions.md` only where more than left steps changed in it, each merge after it whose resolution cannot be read, and each path the branch changed that may hold the steps of a check the base came to name in `Test runner` since that commit (`standing.ts#standingOf`), so a cleared head reads the commits after the cleared commit as any other does. Null where `clearedCommit` is null, where the head does not hold it, and where `gateCommit` and `testRunner` are both null. */
  sinceCleared: LapsedPath[] | null;
  /** The route's `Review` answer, as the work item's `routing.md` at the branch's head reads through `routing-declaration.ts#routeRows`, and `through the review chain` where the head holds no routing that reads as a declaration. */
  review: RouteRows["review"];
  /** The route's `Inspection` answer, read as `review` is, and `the inspector` where the head holds no such routing. */
  inspection: RouteRows["inspection"];
  /** The route the person left to the orchestrator, read as `review` is (`RouteRows.left`), and null where the head holds no such routing. */
  left: RouteRows["left"];
  /** Who draws the frame, the routing's `Planning` answer read as `review` is (`RouteRows.planning`), and null where the head holds no such routing or the row holds neither answer. */
  planning: RouteRows["planning"];
  /** Who builds, the routing's `Implementation` answer read as `review` is (`RouteRows.implementation`), and null where the head holds no such routing or the row holds neither answer. */
  implementation: RouteRows["implementation"];
  /** The plan's phases as `plan-record.ts#readPhases` reads the work item's `frame/plan.md` at the branch's head, the lowest first. Null where `implementation` is not `crafter`, where the head holds a round record, since only the build's step reads the phases and only before the first round, and where the head holds no such plan. */
  phases: Phase[] | null;
  /** Whether the branch's head holds `frame/design.md` in the work item's directory. It is read only where `planning` is `framer`, and is false otherwise. */
  framed: boolean;
  /** The orchestrator's folds before a fix pass, read from the record of decisions (`foldsOf`), in the record's order. */
  folds: Fold[];
  /** The rounds the frame was reframed after: the round of each `Reframed <date> by framer, after round <N>.` line under the mark of `frame/design.md` at the branch's head (`frameFoot`), where `<N>` is a whole number. Read only where `framed`, and none otherwise. */
  reframed: number[];
  /** The rounds after which the record of decisions holds the orchestrator's judgment that the review rounds are converging (`judgments.ts#convergedOf`), so a chain started again does not ask it twice. */
  converged: number[];
  /** The rounds after which the record of decisions holds the decision that the review rounds are not converging, the orchestrator's judgment or Owlery's own at a chain's third finding, which write one sentence, read as `converged` is, which the settlement of that round follows. */
  unconverged: number[];
  /** The settlements that stand, in the record's order: each that the record of decisions holds (`settlement.ts#settlementsOf`) whose round's record, as the branch's head holds it, closes each finding it rejects `rejected` and each it defers or puts off as `follow-up` `deferred decision <id>` (`settlement.ts#settlementStands`), so a settlement that rejects, defers or puts off a finding and whose commit a cut kept from the head does not stand, and is owed: the chain's run then looks for it in the record before it asks (`record-judgment.ts#closingFound`). */
  settlements: Settlement[];
  /** The numbers of the last round's open findings whose `severity:` reads `should`, the lowest first (`settlement.ts#followUpsOf`), and none where no round record stands. */
  shoulds: number[];
  /** The weighings that stand, in the record's order: each that the record of decisions holds (`should-weighing.ts#weighingsOf`) whose round's record, as the branch's head holds it, closes each finding it puts off as `follow-up` `deferred decision <id>` (`settlement.ts#settlementStands`), so a weighing that puts a finding off and whose commit a cut kept from the head does not stand, and is owed as such a settlement is. */
  weighings: Weighing[];
  /** The chains of the last round's open findings that are at their third finding (`finding-chains.ts#chainsOf`, `#atThird`), read from `rounds`, in the order of the findings' numbers, and none where no round record stands. */
  atThird: FindingChain[];
  /** Whether the newest verdict block of the inspection reads `undecided`, no commit of the orchestrator's ruling on an inspector's question follows the commit that wrote it on the branch's own line, and the record of decisions the head holds has no ruling on that verdict's question (`inspector-ruling.ts#holdsRuling`), so the question is owed its ruling (`inspectionBefore`). False where the newest verdict reads otherwise. */
  unruled: boolean;
  /** The inspector's questions the orchestrator carried to the person, from the record of decisions (`carried.ts#carriedOf`), in the record's order. */
  carried: Carried[];
  /** Whether the branch changed a path outside the work item's directory since the commit it last shared with its base, as the judgment's prompt reads it (`commit-reads.ts#changedOutside`): the base git reads for round 1's record (`standing.ts#recordedRead`), or the first of the bases the caller stores that names a commit where no such record stands or its name is gone (`standing.ts#buildAt`), and not `base`, whose name can be gone. True where none names one. It is read only where `left` stands, `planning` is `framer` or `implementation` is `crafter`, and is false otherwise. */
  built: boolean;
  /** The lowest batch of the person's line comments the branch's head holds in the work item's `trail/comments/` that holds a comment with no close block, with the numbers of its open comments in the record's order (`comment-batch.ts#readBatchRecord`), and null where no batch holds one. */
  comments: { batch: number; open: number[] } | null;
  /** The records of the batches of the person's line comments that the branch's head holds in the work item's `trail/comments/` and the last round record's target commit does not, from the worktree's top, the lowest batch first, and every batch the head holds where no round record stands (`standing.ts#batchesSince`). */
  batchesAfter: string[];
  /** The failure records of the work item's checks that the branch's head holds in its `trail/gate-failures/`, the lowest number first (`FailureStanding`, `gate-failure-record.ts`). */
  failures: FailureStanding[];
  /** The failure records of `failures` closed `fixed` whose close the last round record's target commit does not hold, by their paths from the worktree's top, the lowest number first, and every record closed `fixed` where no round record stands (`standing.ts#failuresSince`). */
  failuresAfter: string[];
}

/**
 * A failure record as the branch's head holds it: its path from the
 * worktree's top, the failure its block names, its close, null while it is
 * open, whether it holds at the head, and whether a passed run of its check
 * is newer than it. It holds at the head as a passed run of its check holds
 * there, read with that check's own input from the commit its `head:` line
 * names (`gate-checks.ts#inputSince`), and it holds nowhere where the head's
 * inspector module names no such check or the repository holds no such
 * commit. A passed run is newer than it where the newest passed run of its
 * check names a commit other than the record's `head:` that holds that
 * commit.
 */
export interface FailureStanding extends Failure {
  path: string;
  close: FailureClose | null;
  holds: boolean;
  passedSince: boolean;
}

/** A check of the work item's inspector module beyond the broad gate, as the branch's head reads it: its name, the commit, whole, its newest passed run names, the newest block of `trail/gate.md` whose `check:` line names it, or null where none stands or the head does not hold that commit, and whether that run holds at the head, as `gateHolds` reads the broad gate's with the check's own input, and why that input was not read. */
export interface CheckStanding {
  name: string;
  commit: string | null;
  holds: boolean;
  /** Why the declaration of the check's input in `Check inputs` was not read, so the input is every path outside the work item's directory, as `Standing.gateInputUnread` says it for the broad gate; null where it was read or none stands. */
  inputUnread: string | null;
}

/** The stage a chain runs next, or the state it rests in. */
export type Step =
  // The orchestrator's ruling on the questions of one stage, `at`, that have no ruling, in the record's order.
  | { is: "ruling"; at: AskingStage; asks: StageQuestion[] }
  | { is: "parked" }
  // The orchestrator's judgment of a route the person left to it. `built` is `Standing.built`, so the judgment names the head it read or that nothing is built.
  | { is: "route"; built: boolean }
  // The framer's frame of a work item whose routing names a framer and whose branch holds neither a round record nor a build.
  | { is: "frame" }
  // The frame is committed and nothing is built: the chain rests, since the routing names the person's own session as the builder.
  | { is: "framed" }
  // A crafter's pass on the person's line comments of batch `batch` (`Standing.comments`), whose comments `open` hold no close block.
  | { is: "comments"; batch: number; open: number[] }
  // The crafter's build of the plan's first open phase, `of` the plan's phases, and `last` whether it is the plan's last.
  | { is: "build"; phase: number; of: number; last: boolean }
  // The routing names a crafter, and the head holds no plan to build to and no build: the chain rests.
  | { is: "unplanned" }
  // `from` is the commit a verifying round reads the commits after (`readFrom`), and null in round 1.
  | { is: "round"; round: number; target: string; from: string | null }
  // `round` is the record the pass answers, `open` the numbers of its findings with no close block.
  | { is: "fix-pass"; round: number; open: number[]; reversals: Reversal[] }
  // In the three steps below and in `reviewed`, `round` is the last round, and 0 where the route takes no review round.
  // `head` is the branch's head, which the command runs on, and `check` the name of the check of the inspector module the step runs (`checkOwed`).
  | { is: "gate"; round: number; head: string; check: string }
  // `commit` is `Standing.inspected`, which the verdict names, `run` the inspector's run: one more than the verdict blocks that stand, and `owed` the findings the verdict confirms in place of a verifying round, as `round-<N>#<n>` (`confirmationsOwed`), none where the route takes no review round.
  | { is: "inspection"; round: number; commit: string; run: number; owed: string[] }
  // `at` is the commit the newest verdict block clears: `Standing.inspected`, or one before it that the head still holds the inspection of (`Standing.sinceCleared`).
  | { is: "cleared"; round: number; at: string }
  // The rounds hold and the route takes no inspection, so the chain ends.
  | { is: "reviewed"; round: number };

/** Whether a path is the folder's own or below it. Both are read from the worktree's top, with `/` between their parts, as git prints them. */
export function inFolder(path: string, folder: string): boolean {
  const top = folder.split("\\").join("/").replace(/\/+$/u, "");
  return path === top || path.startsWith(`${top}/`);
}

/** Whether a path is a closing record of the work item's directory (`record-names.ts#closingRecordName`). Both are read from the worktree's top, as `inFolder` reads them. */
export function closingRecord(path: string, directory: string): boolean {
  const top = directory.split("\\").join("/").replace(/\/+$/u, "");
  return path.startsWith(`${top}/`) && closingRecordName(path.slice(top.length + 1));
}

/**
 * Whether the broad gate holds at the branch's head: a run stands, no path
 * of the gate's input but a closing record differs between the gate's
 * commit and the head (`Standing.sinceGate`), and no merge of the base after
 * the gate's commit left the head without the base's content at a path of
 * that input (`Standing.droppedSinceGate`). A closing record is never input,
 * whatever the declaration names, since the gate's own record would
 * otherwise owe the gate again. The two trees are compared, and the
 * branch's own commits between them are walked, so a commit of the
 * branch's own that changed a path of the input owes the gate again even
 * where the next one reverts it, as the pull request check's gate arm walks
 * them (`chain_check.py#follows`), and a merge, a decision's commit or an
 * answer's commit after the gate's commit owes the gate again only where it
 * changes a path of the input. So an inspection the head keeps across a
 * merge of the base stands on a tree that, at the gate's input, the gate
 * passed, as that arm reads it (`chain_check.py#since_run`).
 */
export function gateHolds(standing: Pick<Standing, "gateCommit" | "sinceGate" | "droppedSinceGate" | "directory">): boolean {
  return standing.gateCommit !== null && standing.sinceGate.every((path) => closingRecord(path, standing.directory)) && standing.droppedSinceGate.length === 0;
}

/**
 * The check of the work item's inspector module that the gate's step owes,
 * by its name, or null where every check holds at the branch's head: the
 * first of the module's list, in its order, that does not hold, the broad
 * gate where `gateHolds` does not hold and another check where its
 * `CheckStanding` does not. The broad gate is owed where it does not hold
 * whatever the list names, so no inspection is owed where its run does not
 * hold. Where the work item's base names the check on GitHub that runs it
 * (`Standing.testRunner`), the broad gate is never owed: that check runs on
 * the pull request's head, and the merge waits for it
 * (`pull-request.ts#mergeOwed`). A step runs one check, so a check after a
 * failed one in the list does not run.
 */
export function checkOwed(standing: Pick<Standing, "checks" | "beyond" | "testRunner" | "gateCommit" | "sinceGate" | "droppedSinceGate" | "directory">): string | null {
  const broad = standing.testRunner !== null || gateHolds(standing);
  for (const { name } of standing.checks) {
    const beyond = standing.beyond.find((check) => check.name === name);
    if (beyond === undefined ? !broad : !beyond.holds) return name;
  }
  return broad ? null : BROAD_GATE_CHECK.name;
}

/**
 * The step a chain owes, from what the records and git say, and from nothing
 * else: the first of these that holds decides.
 *
 * - The record of decisions the head holds has a question of a stage with no
 *   ruling (`Standing.unruledQuestions`): the orchestrator's ruling on the
 *   questions of the stage that asked the first of them, and on no other's.
 * - The record holds an `open` question: the chain is parked.
 * - The routing leaves the route to the orchestrator and its block holds no
 *   judgment: the orchestrator's judgment of the route.
 * - The routing names a framer (`Standing.planning`), the head holds no
 *   round record and no `frame/design.md`, and the branch holds no build:
 *   the frame.
 * - A batch of the person's line comments holds a comment with no close
 *   block (`Standing.comments`): the crafter's pass on the lowest such
 *   batch, before a build's phase, a round and a round's fix pass, since its
 *   comments name lines the person read, which the next stage would move.
 *   Once every comment of every batch holds a close block, the order owes
 *   what the steps below owe, the verifying round on a batch the last
 *   round record's target does not hold among them.
 * - The routing names a crafter (`Standing.implementation`) and the head
 *   holds no round record: the build of the plan's first open phase
 *   (`Standing.phases`), and `unplanned`, a rest, where the head holds no
 *   `frame/plan.md` and the branch holds no build. Where every phase is
 *   closed, what follows is owed.
 * - The routing names a framer, the head holds no round record and the
 *   branch holds no build: `framed`, a rest, since the routing names the
 *   person's own session as the builder. A branch that holds a build owes
 *   what follows, whether or not a frame stands.
 * - The judgment of the route was made with nothing built, chose a route
 *   that skips the review rounds (`Review` `straight to the PR`), the
 *   inspection alone or direct, and the branch now holds a build
 *   (`Standing.built`): the orchestrator's judgment of the route again. A
 *   judgment that skips the review rounds stands on the built diff, and a
 *   judgment that keeps them, the whole Owl Chain or the review alone, is
 *   not made again, since its rounds read the built diff. Under a crafter
 *   it waits until every phase is closed, so it reads the whole build.
 * - No round record stands: round 1, on the branch against its base.
 * - The last record holds a finding with no close block, or a decision
 *   stands `reversed`: a fix pass on that record.
 * - The last record holds a `rejected` finding, or a merge after its target
 *   has a resolution that changed a path outside the work item's directory
 *   or cannot be read (`Standing.resolved`), whatever the count: the count
 *   leaves merges out, and a resolution closes no finding the inspection
 *   could confirm in the round's place. Or the head holds a batch of the
 *   person's line comments that the last record's target does not
 *   (`Standing.batchesAfter`), whatever the count and wherever its closes
 *   changed paths: a comment's close stands in no round record, so no
 *   inspection confirms it, and only a round reads it against its comment.
 *   Or the head holds a failure record closed `fixed` whose close the last
 *   record's target does not hold (`Standing.failuresAfter`), whatever the
 *   count, for the same reason. A `rejected` close owes no round, and no
 *   close of a failure record passes a check: the gate below reads the
 *   check's runs alone. Or the last record holds a finding
 *   owed a confirmation (`confirmationsOwed`), or a commit of the branch's
 *   own after its target changed a path outside the work item's directory
 *   (`Standing.changed`), and the commits after that target are not small
 *   by the count of `Small change` (`Standing.count`); or it holds a finding
 *   owed a confirmation, and the newest verdict block, where it names the
 *   commit the inspection is owed on or is a cleared one the head keeps,
 *   reads `cleared` or `withheld` and holds no `confirms:` line for one of
 *   them: a verifying round, on the commits after that target, which answers
 *   each close of the last record as it answers every close. A small pass is
 *   otherwise the inspection's to confirm, and a records-only fix owes
 *   neither (docs/aicd.md, "The inspection and its check"). Under
 *   `Inspection` `none` no inspection confirms a close, so a `fixed`
 *   finding, a records-only fix among them, or a commit outside the
 *   directory owes the verifying round whatever the count. A merge git made
 *   owes none.
 * - A check of the work item's inspector module does not hold at the
 *   branch's head (`checkOwed`): the gate, on that head, of the first such
 *   check in the module's list. Where the base names the check on GitHub
 *   that runs the broad gate (`Standing.testRunner`), the broad gate is none
 *   of them, and the module's other checks are.
 * - The newest verdict block of the inspection does not clear the commit
 *   the inspection is owed on (`Standing.inspected`), the newest that only
 *   the closing records follow, or a commit before it whose inspection
 *   holds at the head: none stands, it reads `withheld` or `undecided`, or
 *   it names another commit and a path that is no closing record, or a
 *   merge whose resolution cannot be read, lapsed that inspection by the
 *   head (`Standing.sinceCleared`), as a commit of the branch's own or a
 *   merge's resolution does where it moves a path the pull request still
 *   changes, or takes the pull request's change back at a path the base
 *   never moved, or, at a path the base moved, takes back to the base's
 *   content a change the inspected commit made, or as the base does where
 *   it gains work the inspected commit had taken back, or as a merge of it
 *   does that brings another name in `Test runner` to a branch that changes
 *   a workflow or an action. The inspection, on that
 *   commit, naming the findings owed a confirmation.
 * - Otherwise the step is `cleared`, at the commit the verdict clears. A
 *   merge of the base whose resolution git made owes the gate again where
 *   it brought a path of the gate's input and the base names no check in
 *   `Test runner`, and no inspection but the one such a name owes, or the
 *   one owed where it brought work the inspected commit had taken back.
 *
 * So no inspection is asked for a commit at which the newest run of a check
 * the order owes does not hold, and none while a decision stands `reversed` or a commit is
 * unread. A commit after the gate's commit that changes the work item's
 * records alone, a decision's, an answer's or a routing's, owes the
 * inspection on it and no gate, where the gate's input holds none of them.
 *
 * The route at the head (`docs/aicd.md` *A work item's route*) changes two
 * of those steps, after the question that parks. Under `Review` `straight
 * to the PR` no round is owed and no round record is read: the steps from
 * the gate on follow, each after round 0. Under `Inspection` `none` the step
 * where the gate would be owed is `reviewed`, with the last round, and no
 * gate and no inspection is owed.
 */
export function stepOwed(standing: Standing): Step {
  const [asked] = standing.unruledQuestions;
  if (asked !== undefined) return { is: "ruling", at: asked.at, asks: standing.unruledQuestions.filter(({ at }) => at.stage === asked.at.stage && at.number === asked.at.number) };
  if (standing.openQuestion) return { is: "parked" };
  const judged = standing.left?.judged;
  if (judged === null) return { is: "route", built: standing.built };
  const unreviewed = standing.rounds.length === 0;
  const framing = standing.planning === "framer" && unreviewed && !standing.built;
  if (framing && !standing.framed) return { is: "frame" };
  if (standing.comments !== null) return { is: "comments", batch: standing.comments.batch, open: standing.comments.open };
  if (standing.implementation === "crafter" && unreviewed) {
    const { phases } = standing;
    const open = phases?.find((phase) => phase.open);
    if (phases !== null && open !== undefined) return { is: "build", phase: open.phase, of: phases.length, last: open.phase === phases.length };
    if (phases === null && !standing.built) return { is: "unplanned" };
  }
  if (framing) return { is: "framed" };
  if (judged !== undefined && judged.read === null && standing.review === "straight to the PR" && standing.built) return { is: "route", built: standing.built };
  const reviewing = standing.review !== "straight to the PR";
  const last = reviewing ? standing.rounds.at(-1) : undefined;
  if (reviewing && last === undefined) return { is: "round", round: 1, target: `${standing.head} against ${baseWritten(standing)}`, from: null };
  if (last !== undefined) {
    const open = last.findings.filter((finding) => finding.close === null).map((finding) => finding.number);
    if (open.length > 0 || standing.reversals.length > 0) return { is: "fix-pass", round: last.round, open, reversals: standing.reversals };
    const rejected = last.findings.some((finding) => finding.close?.verdict === "rejected");
    const owed = confirmationsOwed(last, standing.recordsOnly);
    const outside = standing.changed.some((path) => !inFolder(path, standing.directory));
    // A resolution a party wrote is read by no round and confirmed by no inspection, so it owes the round whatever the count (#536's H3).
    const resolved = standing.resolved.length > 0;
    // A batch's closes stand in no round record, so no inspection confirms them, whatever the count (#66's Scope item 4).
    const batches = standing.batchesAfter.length > 0;
    // A failure's `fixed` close stands in no round record either, so only a round reads the fix against the failure, whatever the count (#147's Scope item 3).
    const failures = standing.failuresAfter.length > 0;
    // A small pass and a records-only fix are the inspection's to read, so a route that takes no inspection owes the round on every fixed finding, whatever the count.
    const inspects = standing.inspection !== "none";
    const small = inspects && standing.count?.small === true;
    const fixed = inspects ? owed.length > 0 : last.findings.some((finding) => finding.close?.verdict === "fixed");
    if (rejected || resolved || batches || failures || ((fixed || outside) && !small) || unconfirmedBy(standing, owed).length > 0) return { is: "round", round: last.round + 1, target: `${standing.head}, fixes ${readFrom(last)}..${standing.head}`, from: readFrom(last) };
  }
  const round = last?.round ?? 0;
  if (standing.inspection === "none") return { is: "reviewed", round };
  const owing = checkOwed(standing);
  if (owing !== null || standing.inspected === null) return { is: "gate", round, head: standing.head, check: owing ?? BROAD_GATE_CHECK.name };
  const { inspected } = standing;
  const cleared = standing.clearedCommit;
  if (cleared === null || !keeps(standing)) return { is: "inspection", round, commit: inspected, run: standing.verdicts.length + 1, owed: last === undefined ? [] : confirmationsOwed(last, standing.recordsOnly) };
  return { is: "cleared", round, at: cleared };
}

/** The findings of a round record owed a confirmation in place of a verifying round, as `round-<N>#<n>` in the record's order: each closed `fixed`, but a records-only fix (`Standing.recordsOnly`). */
export function confirmationsOwed(record: RoundStanding, recordsOnly: readonly number[]): string[] {
  return record.findings.flatMap((finding) => (finding.close?.verdict === "fixed" && !recordsOnly.includes(finding.number) ? [`round-${String(record.round)}#${String(finding.number)}`] : []));
}

/** Whether the head keeps the inspection of the newest verdict's cleared commit: no path but a closing record lapsed it, no merge whose resolution cannot be read, and no change of the branch in what a check the base came to name may run (`Standing.sinceCleared`), whether that commit is the one the inspection is owed on or one before it. */
function keeps(standing: Pick<Standing, "clearedCommit" | "sinceCleared" | "directory">): boolean {
  return standing.clearedCommit !== null && standing.sinceCleared !== null && standing.sinceCleared.every(({ path }) => path !== null && closingRecord(path, standing.directory));
}

/**
 * The findings of `owed` that the newest verdict block leaves unconfirmed,
 * where that block is the inspection the order would otherwise read: it
 * names the commit the inspection is owed on (`Standing.inspected`), or it
 * reads `cleared` and the head keeps it (`keeps`), and it reads `cleared` or
 * `withheld`. None otherwise: an `undecided` verdict owes its ruling and
 * the inspection again, and a verdict on another commit owes the
 * inspection. Each found owes the verifying round, which answers it.
 */
export function unconfirmedBy(standing: Pick<Standing, "verdicts" | "verdictCommit" | "inspected" | "clearedCommit" | "sinceCleared" | "directory">, owed: readonly string[]): string[] {
  const newest = standing.verdicts.at(-1);
  if (newest === undefined || newest.is === "undecided" || owed.length === 0) return [];
  const read = (standing.verdictCommit !== null && standing.verdictCommit === standing.inspected) || (newest.is === "cleared" && keeps(standing));
  return read ? owed.filter((name) => !newest.confirms.includes(name)) : [];
}

/** What a chain does before a fix pass: nothing, the weighing of the round's open `should` findings, the orchestrator's judgment of whether the rounds are converging, Owlery's own decision that they are not, where an open finding of the round is at a chain's third finding (`chained`), the settlement of the round's open findings, the orchestrator's fold of whether the round's open findings change the design, the framer's reframe of the design for the findings a fold folded, or, in a pane, a stop at the ceiling of its rounds. */
export type Gate = "none" | "weighing" | "judgment" | "chained" | "settlement" | "fold" | "reframe" | "ceiling";

/** The stages at the end of a chain's that belong to the round's record: every stage after the round's own, where each is a fix pass, a judgment or a ruling of that round. */
function sinceRound(stages: readonly ChainStage[], round: number): ChainStage[] {
  let from = stages.length;
  while (from > 0 && stages[from - 1]?.round === round && stages[from - 1]?.kind !== "round") from -= 1;
  return stages.slice(from);
}

/** Whether a fix pass on the round's record already finished, by the chain's stored stages: the pass now owed is a second one on that record, which follows a question that was decided or answered. */
export function passedBefore(stages: readonly ChainStage[], round: number): boolean {
  return sinceRound(stages, round).some((stage) => stage.kind === "fix-pass" && stage.state === "finished");
}

/** The sentence the newest stage of the kind given, `fix-pass` where none is, on the round's record failed with, by the chain's stored stages, a stage of an earlier start of the chain among them, and null where none stands or the newest did not fail. It is the sentence without the clause that names a copy of what was written in a merge (`chain/taken-back.ts#failureForAgent`), since the copy stands where no agent's command reads. Nor does it hold the command that has the chain pass over files of a submodule, which is the person's to run (`chain/says.ts#withoutPassOver`). The pass of a batch of line comments runs as a `fix-pass` too (`comment-stages.ts#commentsRound`), and the frame's stage stands under round 0, before any. A judgment the restart runs before the pass stands between them, so the newest stage of every kind would not name it. */
export function failedPass(stages: readonly ChainStage[], round: number, kind: "fix-pass" | "frame" = "fix-pass"): string | null {
  const pass = sinceRound(stages, round).findLast((stage) => stage.kind === kind);
  return pass?.state === "failed" ? failureForAgent(pass.failure) : null;
}

/**
 * What a chain does before the fix pass on a round's record, from its
 * stored stages, from its run and, where `frame` is given, from the records
 * of the work item: the first of these that holds decides. `ceiling` is the
 * number of the round the ceiling of the part under review falls on, and
 * `run.earlier` the last round an earlier part of the work item ran, 0 where
 * none did (`part-bounds.ts#roundBounds`).
 *
 * - The record holds no open finding: nothing. The pass takes in a reversal
 *   alone, and the round left nothing to converge on.
 * - A fix pass on that record already finished: nothing. The gate was passed
 *   before that pass.
 * - Where the run settles (`run.settles`), as the daemon's chain does, and
 *   the record of decisions holds no settlement of that round that stands
 *   (`Standing.settlements`): the settlement of the round's open findings,
 *   where the round is the ceiling or a later one, where a settlement of the
 *   same part stands after an earlier round (`part-bounds.ts#settledBefore`),
 *   or where the record holds the decision that the rounds are not
 *   converging after that round (`Standing.unconverged`), the orchestrator's or Owlery's own. So the ceiling and a `no` stop
 *   nothing, and no person's start is needed.
 * - Where the run does not settle, as in a pane, the round is the ceiling
 *   or a later one, and the step is not the first of a run a person's word
 *   made: the chain stops and asks no judgment. That word is the answer to
 *   the stop: a call of the chain command whose `--persons-word` names the
 *   round (`chain-command.ts`).
 * - Where the run settles, no settlement of that round stands, and an open
 *   finding of the round is a `should` (`Standing.shoulds`) of which no
 *   weighing of that round stands (`Standing.weighings`): the
 *   weighing, the orchestrator's or Owlery's own
 *   (`should-weighing.ts#weighingSplit`), before the judgment of convergence, the fold
 *   and the fix pass, so each reads the findings the weighing left open. An
 *   open finding at a chain's third finding, which owes `chained` below,
 *   comes first, since the settlement that follows puts each open `should`
 *   off to the person itself. A fold of that round says that a build
 *   without the weighing went past this point, and none is owed.
 * - The round is round 2 or a later one below the ceiling, and nothing
 *   answers the judgment of convergence after it: the orchestrator's
 *   judgment. It is answered where this run asked the orchestrator after
 *   that round and was answered yes; where a settlement of that round
 *   stands; where the record holds a fold of that round, since a fold
 *   follows the judgment's yes; and where the record holds that judgment's
 *   yes (`Standing.converged`), so a chain the daemon's end cut after it is
 *   not asked it twice. A `no` an earlier build recorded, that the chain
 *   stops for the person, is none (`judgments.ts#convergedOf`), so the
 *   judgment is asked again. Where the run settles and an open finding of
 *   the round is at a chain's third finding (`Standing.atThird`), the
 *   judgment is not asked: Owlery records that the rounds are not
 *   converging itself (`chained`), and the settlement follows. Where the run
 *   settles and every open finding of the round is a `should`, the judgment
 *   is not asked either: the weighing left open only what costs no round of
 *   its own.
 * - The routing names a framer and the head holds the design, as `frame`
 *   gives them, and the record of decisions holds no fold of that round
 *   (`Standing.folds`): the orchestrator's fold, on the findings the
 *   settlement left to fix where one stands.
 * - The fold of that round folded findings, and the design holds no
 *   `Reframed` line after that round (`Standing.reframed`): the framer's
 *   reframe, so a reframe a chain's stop cut is run again and the fold is
 *   not asked twice.
 * - Otherwise nothing.
 *
 * The chain command passes no stored stage, since it stores none, a run
 * that does not settle and whose `judged` is true, since a pane's session
 * makes the judgment itself, and no frame, since a pane's session judges a
 * fold itself too, so it is answered the ceiling or nothing. `run.first` is
 * read in such a run alone.
 *
 * A ruling on a stage's questions is a stage of its own kind, so a chain
 * that stopped between such a ruling and the judgment of convergence it
 * owed is asked for that judgment at its next start.
 */
export function gateBefore(
  { round, open }: { round: number; open: readonly number[] },
  stages: readonly ChainStage[],
  ceiling: number,
  run: { judged: boolean; first: boolean; settles: boolean; earlier: number },
  frame?: Pick<Standing, "planning" | "framed" | "folds" | "reframed" | "converged" | "unconverged" | "settlements" | "shoulds" | "weighings" | "atThird">,
): Gate {
  if (open.length === 0 || passedBefore(stages, round)) return "none";
  const settled = frame?.settlements.some((each) => each.round === round) === true;
  if (!run.settles) {
    if (round >= ceiling && !run.first) return "ceiling";
  } else if (!settled && (round >= ceiling || frame?.unconverged.includes(round) === true || settledBefore(frame?.settlements ?? [], round, run.earlier))) return "settlement";
  const fold = frame?.folds.find((each) => each.round === round);
  const answered = run.judged || settled || fold !== undefined || frame?.converged.includes(round) === true;
  const judging = round >= 2 && round < ceiling && !answered;
  if (judging && run.settles && (frame?.atThird.length ?? 0) > 0) return "chained";
  const weighed = settled || fold !== undefined || frame?.weighings.some((each) => each.round === round) === true;
  if (run.settles && !weighed && frame?.shoulds.some((finding) => open.includes(finding)) === true) return "weighing";
  const shouldsAlone = run.settles && open.every((finding) => frame?.shoulds.includes(finding) === true);
  if (judging && !shouldsAlone) return "judgment";
  if (frame === undefined || frame.planning !== "framer" || !frame.framed) return "none";
  if (fold === undefined) return "fold";
  return fold.findings.length > 0 && !frame.reframed.includes(round) ? "reframe" : "none";
}

/** What a daemon's chain does at the step `inspection`: the orchestrator's ruling on the question of the newest verdict, owed before another inspection, or the inspector's run. `defers` says that the ruling may also carry the question to the person. The run's `carried` is null where it offers `cleared`, `withheld` and `undecided`, and otherwise the questions already carried to the person, which its prompt names, where it offers `cleared` and `withheld` alone. */
export type InspectionAt = { is: "ruling"; run: number; question: string; defers: boolean } | { is: "inspect"; carried: Carried[] | null };

/**
 * What a chain does at the step `inspection`, from the standing and
 * `ceiling`, the number of `undecided` verdicts the inspection holds at the
 * ceiling of rulings of the part under review, an earlier part's among them
 * (`part-bounds.ts#rulingsCeiling`), where `run.settles` says that the
 * daemon's chain runs it, as in `gateBefore`: the first of these that holds decides.
 *
 * - The run does not settle, as in a pane: the inspector's run, which offers
 *   all three verdicts, as before the ceiling.
 * - The newest verdict block reads `undecided` and no ruling follows it
 *   (`Standing.unruled`): that verdict's ruling, so a chain cut between the
 *   verdict's commit and the ruling's comes to the ruling at its next start,
 *   before another inspection. The chain's run commits the ruling where the
 *   worktree's record of decisions holds it, and asks for it otherwise
 *   (`daemon-chain-run.ts#ChainRunSubject.runInspection`). A ruling asked for
 *   may carry the question to the person where the inspection holds more
 *   `undecided` verdicts than `ceiling`.
 * - The inspection holds more `undecided` verdicts than `ceiling`: the
 *   inspector's run, which offers `cleared` and `withheld` alone and names
 *   the questions carried to the person, so an `undecided` verdict of such a
 *   run fails its stage.
 * - Otherwise the inspector's run, which offers all three.
 */
export function inspectionBefore(standing: Pick<Standing, "verdicts" | "unruled" | "carried">, ceiling: number, run: { settles: boolean }): InspectionAt {
  if (!run.settles) return { is: "inspect", carried: null };
  const undecided = standing.verdicts.filter((verdict) => verdict.is === "undecided").length;
  const newest = standing.verdicts.at(-1);
  if (standing.unruled && newest?.is === "undecided") return { is: "ruling", run: standing.verdicts.length, question: newest.says ?? "", defers: undecided > ceiling };
  return { is: "inspect", carried: undecided > ceiling ? standing.carried : null };
}
