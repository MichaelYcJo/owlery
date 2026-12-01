// A work item's chain: what the daemon runs from `Daemon#startChain`. This module
// holds what the run decides and says and none of its sessions: the step the
// records owe, each stage's prompt, the reading of each stage's answer, and
// the chain as the store keeps it. `Daemon#runChain` starts the sessions, and
// `stage-records.ts` turns each stage's answer into a committed record, for
// the daemon's chain and for the chain command a pane's session runs
// (`chain-command.ts`), which reads the same order here.
//
// The daemon keeps no position of a chain. Before each stage it reads the
// work item's round records as the branch's head holds them, its record of
// decisions and questions, the branch's own commits after the last round's
// target and the route its routing names at the head, and `stepOwed` says from those values
// alone which stage is next. So a
// chain that failed, was stopped or was cut by the daemon's end starts again
// from the records (docs/architecture.md, "Code runs the order, the
// orchestrator judges").
//
// Once the rounds settle the chain owes the repository's broad gate, which
// is no session: `Daemon#runGate` runs the command, and this module reads
// whether the gate holds at the branch's head, where no path of the gate's
// input, as `Check inputs` of the records root's `config.json` names it
// (`records-place.ts#gateInputOf`), differs since its newest run. Where it
// holds the chain owes the inspection, an inspector's session on the newest
// commit that only the closing records follow (`Standing.inspected`,
// `Daemon#runInspection`), until the newest verdict block of the work item's
// inspection clears that commit, or a commit before it whose inspection
// holds at the head, as after a merge of the base that brought the base's
// own content. The step `cleared` then owes the pull request stage where the work item's
// routing sends it to a pull request and the pull request the daemon stores
// does not carry the branch's head (`pullRequestOwed`): no step of the order,
// since what GitHub holds is no record. `daemon-pull-request.ts#PullRequestSubject.runPullRequest` runs it, and
// commits nothing, so the inspection it carries stands. Where the routing
// delegates the merge, the watch (`daemon-pull-request.ts#PullRequestSubject.readPullRequest`) then merges the
// open pull request where `mergeOwed` owes it, from values alone as well.
//
// The route's rows (`docs/iadd.md` *A work item's route*) take parts of that
// order away and add none: under the inspection alone no round is owed and
// the gate comes first, and under the review alone the chain ends at the
// step `reviewed` where the gate would be owed. A route left to the
// orchestrator adds one step before them, the orchestrator's judgment,
// which writes those rows.
//
// The order is code and four things are the orchestrator agent's: which
// route a work item takes where the person left it to the orchestrator,
// owed as the step `route` before the first stage that route changes
// (`stepOwed`); whether the rounds are converging, asked before a fix pass
// on the record of round 2 or a later round (`gateBefore`); whether a
// round's open findings change the design of a work item a framer framed,
// asked before the fix pass on its record after that judgment, and followed
// by the framer's reframe where it folds findings (`gateBefore`); and what a
// stage's question is decided as, from the code and the policy, or left to
// the person as a step where its answer is an action that leaves the
// machine. An inspector's `undecided` verdict is such a question.
import { join, posix, relative } from "node:path";
import type { Chain, ChainStage, ChainStageKind, DestinationChoice, GateRun, Inspection, LedgerEntry, LeftStep, PullRequest, RoleStage, RouteName, TakenWork } from "../shared/protocol";
import { CHAIN_STAGE_KINDS, DESTINATION_LABELS, JUDGED_LABEL, matchesBranch, mergesInto, ROUTE_OPTIONS, roleStageOf } from "../shared/protocol";
import type { PermissionAction } from "./adapters/adapter";
import { AFTER_BATCH, MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type ModelRecommendation, STAGE_WORDS, type StageName, isModelChoice } from "../shared/stage-models";
import { type DecisionBlock, type NewBatchQuestion, RECORD_FILE, ROUTING_FILE, type RouteRows, groundsSaid, modelsValue, readDecisionRecord, routeRecommends, routeRows, withRoute, withRouteJudgment } from "./decision-record";
import { shellQuote } from "./hooks";
import { ISSUE_FILE } from "./issue-record";
import { ASK_BLOCK, CONVERGENCE_BLOCK, FOLD_BLOCK, LEAVES_BLOCK, RECOMMEND_ANSWER_BLOCK, ROUND_BASE, ROUTE_ANSWER_BLOCK, ROUTE_BLOCK, RULING_BLOCK, type Block, type Kind, assemble, field, gfmLines, read, stripped } from "./record-blocks";
import { type RouteModels, type Rung, listed as namesListed, recordSays } from "./stage-models";
import { repositoryFileText } from "./repository-file";
import { REFUSAL_RULES, type RefusalRule } from "./role-grants";
import { type Close, type Finding, type Reference, type RoundRecord, type Target, readRoundRecord } from "./round-record";
import { GATE_FILE, INSPECTION_FILE, type Verdict, readGate, readInspection, runHeading } from "./inspection-records";
import { CHECK_INPUTS_KEY, GATE_INPUT_KEY, TESTS_READING_KEY, defaultGateInput, gateInputOf } from "./records-place";
import { PhasesUnread, type Phase, readPhases } from "./plan-record";
import { type BaseReads, commitNamed, fileAt, filesAt, holdsCommit, newestCommitOutside, pathsBetween, pathsOfCommit, pathsOfCommits, pathsSinceCleared, pathsSinceFork, sharedCommit, takenWork } from "./worktrees";

/** How many of a chain's stages the daemon keeps with its work item, the newest. A chain of two rounds and one fix pass is three, and each round after them adds two or three. */
export const CHAIN_STAGES_KEPT = 50;

/** How many characters of the reviewed commits' diff a round's prompt carries. A longer diff is cut there, and the prompt says so. */
export const PROMPT_DIFF_CHARS = 200_000;

/** The round a chain stops at where it leaves a finding open, whatever the orchestrator would answer, where the daemon's options, or the chain command's context in a pane, name no other. It bounds the usage a chain spends with nobody watching. */
export const ROUNDS_CEILING = 6;

/** For how many `undecided` verdicts of one inspection the daemon asks the orchestrator for a ruling, where the daemon's options name no other number. A later one stops the chain with no ruling asked (`undecidedCeilingSays`), as the ceiling of rounds stops it. It bounds the gates and the sessions an inspector that keeps asking spends with nobody watching. */
export const UNDECIDED_CEILING = 2;

/** The file of a work item's directory that holds each call a role's rule refused. */
export const REFUSALS_FILE = join("trail", "refusals.md");

/** The folder of a work item's directory that holds its round records. */
export const ROUNDS_FOLDER = join("trail", "rounds");

/** The folder of a work item's directory that holds its frame, the one folder a framer's file tools write in, and the frame's three files in it. */
export const FRAME_FOLDER = "frame";
export const DESIGN_FILE = "design.md";
export const PLAN_FILE = "plan.md";
export const FRAME_FILES: readonly string[] = [DESIGN_FILE, PLAN_FILE, "questions.md"];

/** The folder of a work item's directory that holds a phase's record, and the record of a phase in it. */
export const PHASES_FOLDER = join("trail", "phases");
export function phaseFile(phase: number): string {
  return `phase-${String(phase)}.md`;
}

/** The phase a file's name is the record of, the name `phaseFile` gives, or null where it is no phase's record. */
export function phaseNumber(name: string): number | null {
  const [, digits] = /^phase-([1-9][0-9]*)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** The heading a phase's record holds (`templates/records/sdd-phase.md` of the bundle). */
export const PHASE_FOUND = "## What this phase found";

/** The subject of the commit that records a phase a crafter built. */
export function buildSubject(phase: number): string {
  return `chore: record phase ${String(phase)} of the build`;
}

/** The subject of the commit that records the fix pass of a round (`stage-records.ts#recordFixPass`). */
export function fixPassSubject(round: number): string {
  return `chore: record the fix pass of round ${String(round)}`;
}

/** The subject of the commit that records a frame a framer wrote. */
export const FRAME_SUBJECT = "chore: record the frame of the work item";

/** The subject of the commit that records the frame a framer rewrote after a round, where the orchestrator's fold folded that round's findings into it. */
export function reframeSubject(round: number): string {
  return `chore: record the reframe after round ${String(round)}`;
}

/**
 * The closing records of a work item's directory: the files that may follow
 * the commit an inspection names, and that are never input of the broad
 * gate, whatever `Check inputs` names. The pull request check holds the same
 * list
 * (`pr-check/skills/code-review/scripts/chain_check.py#CLOSING_RECORDS`).
 */
export const CLOSING_RECORDS: readonly string[] = [GATE_FILE, INSPECTION_FILE, REFUSALS_FILE];

/** The subject of the commit that records a passed run of the broad gate. */
export const GATE_SUBJECT = "chore: record the broad gate's run";

/** The subject of the commit that records an inspector's verdict. */
export const VERDICT_SUBJECT = "chore: record the inspector's verdict";

/** The subject of the commit that records the orchestrator's judgment of a route the person left to it. */
export const ROUTE_SUBJECT = "chore: record the orchestrator's judgment of the work item's route";

/** The subject of the commit that records the orchestrator's ruling on the question of an inspector's `undecided` verdict. */
export const INSPECTION_RULING_SUBJECT = "chore: record the orchestrator's ruling on the inspector's question";

/** The subject of the commit of the batch the daemon writes before the first stage that builds (`stage-records.ts#recordNoBatch`). */
export const BEFORE_BUILD_SUBJECT = "chore: record that no step before the build asked the person";

/** The subject of the commit that holds the person's change of a work item's route in its view (`daemon-route.ts#RouteSubject.commitRouteChange`), which writes the work item's `routing.md` alone. */
export const ROUTE_CHANGE_SUBJECT = "chore: record the person's change of the work item's route";

/**
 * Whether a commit's subject is one that Owlery's commits of a work item's
 * records carry: the subjects above, and those the modules that commit a
 * stage's record or a person's word write with a number or a word of their
 * own in them, each matched whole here: `stage-records.ts#declaredDirectory`,
 * `#recordIssue`, `#recordRound` and `#recordFixPass`, and `daemon.ts`'s
 * subjects of the person's words (`wordSubject`), of a renamed branch's
 * routing, of the judgment of convergence, of a ruling and of a failed
 * stage's edit of an ignored `.env` (`Daemon#runStage`). A build reads
 * the commits of its phase through it (`stage-records.ts#phaseCommits`): a
 * commit that carries such a subject and changes no path outside the work
 * item's directory is Owlery's own, and no commit of the crafter's. A
 * subject Owlery writes and this reads as none would have a build refuse
 * that commit where it changed a record the build does not write.
 */
export function isRecordSubject(subject: string): boolean {
  if ([FRAME_SUBJECT, GATE_SUBJECT, VERDICT_SUBJECT, ROUTE_SUBJECT, INSPECTION_RULING_SUBJECT, BEFORE_BUILD_SUBJECT, ROUTE_CHANGE_SUBJECT].includes(subject)) return true;
  return [
    /^chore: record phase \d+ of the build$/u,
    /^chore: record review round \d+$/u,
    /^chore: record the fix pass of round \d+$/u,
    /^chore: record the reframe after round \d+$/u,
    /^chore: record the orchestrator's judgment (?:after round|during the build of phase) \d+$/u,
    /^chore: record the person's (?:answers(?: and the work item's routing)?|word|reversal of decision \d+)$/u,
    /^chore: record that the person took step \d+$/u,
    /^chore: record what a failed stage changed on the machine$/u,
    /^chore: (?:declare|name the renamed branch in) the work item's routing$/u,
    /^chore: (?:record issue #\d+, which the work item is made from|declare the routing of the work item made from issue #\d+, and record the issue)$/u,
  ].some((pattern) => pattern.test(subject));
}

/** The trailer of each commit that writes a work item's records: the work item's directory, which the pull request check reads (`pr-check/skills/code-review/scripts/chain_check.py#TRAILER`). */
export const ROUTING_TRAILER = "IADD-Routing";

/** The trailer a commit of a work item's records carried before the rename to IADD, which the pull request check reads beside `ROUTING_TRAILER` (`pr-check/skills/code-review/scripts/chain_check.py#EARLIER_TRAILER`). Owlery writes `ROUTING_TRAILER` alone. */
export const EARLIER_ROUTING_TRAILER = "Seal-Routing";

/** The trailer of the commit that records a fix pass: the id its crafter's session named, which a verdict block then names among the sessions that built the work. */
export const BUILT_BY_TRAILER = "IADD-Built-By";

/** The trailer a fix pass's commit carried before the rename to IADD, which no commit can rewrite, so the sessions that built a work item are read from both. Owlery writes `BUILT_BY_TRAILER` alone. */
export const EARLIER_BUILT_BY_TRAILER = "Seal-Built-By";

/** The name of a round's record. */
export function roundFile(round: number): string {
  return `round-${String(round)}.md`;
}

/** The round a file's name gives as `round-<N>.md`, as `pr-check/lib/routing.py#round_number` reads it, or null. */
export function roundNumber(name: string): number | null {
  const [, digits] = /^round-(\d+)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** What stops a chain: a sentence's second half, which says why, with no capital and no full stop. */
export class ChainStop extends Error {}

/** A stage that failed: its message is the chain's whole sentence, which names the stage and says why. */
export class StageStopped extends Error {}

/** What a stage is called in a sentence. The broad gate, the inspection and the pull request stage are named without their round: a chain runs each after its rounds. The judgment of the route and the frame stage are named without their round too: each is owed before any round. A frame stage of a round above 0 is the reframe after that round, which the orchestrator's fold asked for (`gateBefore`). A build stage is named by the phase it builds, which its round holds, and a ruling of round 0 rules on a build's questions, since no round has run. */
export function stageName(kind: ChainStageKind, round: number): string {
  if (kind === "route") return "The orchestrator's judgment of the route";
  if (kind === "frame") return round === 0 ? "The frame stage" : `The reframe after round ${String(round)}`;
  if (kind === "build") return `The build of phase ${String(round)}`;
  if (kind === "gate") return "The broad gate";
  if (kind === "inspection") return "The inspector's session";
  if (kind === "pull-request") return "The pull request stage";
  if (kind === "round") return `Review round ${String(round)}`;
  if (kind === "fix-pass") return `The fix pass of round ${String(round)}`;
  if (kind === "ruling") return round === 0 ? "The ruling during the build" : `The ruling after round ${String(round)}`;
  return `The judgment after round ${String(round)}`;
}

/** The sentence of a chain a stage stopped: the stage's name, and why. */
export function stoppedSays(kind: ChainStageKind, round: number, why: string): string {
  return `${stageName(kind, round)} failed: ${why.replace(/\.+$/u, "")}.`;
}

/** The sentence of a chain while a stage's session works. */
export function runningSays(kind: ChainStageKind, round: number): string {
  return `${stageName(kind, round)} is running.`;
}

/** The sentence of a chain whose broad gate waits for its turn on the machine. */
export const GATE_WAITS_SAYS = "The broad gate waits for the machine.";

/** Why a broad gate failed that was stopped before its command started: while it waited for its turn on the machine, or between its turn and the start. */
export const GATE_STOPPED_BEFORE_START = "it was stopped before its command started";

/** The chain's sentence while the second run of a broad gate that failed while the machine was over its load waits to run alone. */
export const GATE_AGAIN_SAYS = "The broad gate failed while the machine was over its load, and runs once more, alone.";

/** A sentence of the gate's stage, followed by why the declaration of the gate's input was not read where `unread` gives that (`Standing.gateInputUnread`), so a person reads that the run follows from the wider input. */
export function withGateInput(says: string, unread: string | null): string {
  return unread === null ? says : `${says} Owlery did not read the broad gate's input: ${unread.replace(/\.+$/u, "")}, so it is every path outside the work item's directory.`;
}

/** How a broad gate's command ended, as the sentence of an earlier run names it, or null where it ended in no way that runs it again: it passed, it did not start, or it was stopped. */
export function endedWith(end: { exitCode: number | null; signal: string | null; error: string | null }, stopped: boolean): string | null {
  if (stopped || end.error !== null) return null;
  if (end.signal !== null) return `the signal ${end.signal}`;
  return end.exitCode === 0 || end.exitCode === null ? null : `exit code ${String(end.exitCode)}`;
}

/**
 * The sentence `trail/gate.md` holds above the run block of a second run
 * that passed: the commit the earlier run failed on, how it ended, and the
 * load the daemon read at its start with the cores and how many other heavy
 * commands held a turn during it.
 */
export function earlierRunSays(earlier: { commit: string; ended: string; load: number | null; cores: number | null; beside: number }): string {
  const { commit, ended, load, cores, beside } = earlier;
  const read = load === null ? "no load average read" : `load average ${load.toFixed(1)}${cores === null ? "" : ` on ${String(cores)} cores`}`;
  return `An earlier run on ${commit} ended with ${ended} while the machine was over its load (${read}, ${String(beside)} other heavy command${beside === 1 ? "" : "s"}). The run below ran alone.`;
}

/** Why a broad gate failed whose second run, alone, failed too: both runs' ends. */
export function twiceFailedWhy(first: string, second: string): string {
  return `${first} on its first run, while the machine was over its load, and ${second} on its second, which ran alone`;
}

/** The sentence of a chain that is reading the records, before its first stage and between two. */
export const READING_SAYS = "Owlery is reading the work item's records.";

/** The sentence of a chain that waits for the person's answers. */
export const PARKED_SAYS = "The chain waits for the answers to the work item's open questions.";

/** The sentence of a chain run for the judgment of the route alone (`Daemon#judgeRoute`) where the records owe another step, as where the creation checked out a picked branch whose own routing holds no `route` block, or a person's edit took the block away before the run began. */
export const ROUTE_NOT_OWED_SAYS = "The records owe no judgment of the route, so the chain ran no stage.";

/** The sentence of a work item whose records owe the step `route`: no judgment of the orchestrator's stands, or the one that stands chose a route that skips the review rounds, the inspection alone or direct, before the branch held a build. */
export const ROUTE_OWED_SAYS = "The route was left to the orchestrator, and its judgment is owed on the branch as it stands.";

/** The sentence of a chain that rests at the step `cleared` with no pull request stage owed: the commit the inspector cleared, at whose input the broad gate's newest run holds, and the last round, or that no round ran where the route takes none (round 0). It says what that run ended with, and stays after a later commit lapses the inspection. */
export function clearedSays(round: number, commit: string): string {
  return `The inspector cleared ${commit.slice(0, 7)}, ${round === 0 ? "with no review round" : `after round ${String(round)}`}.`;
}

/** The sentence of a chain that rests at the step `reviewed`: the last round left nothing open and the work item's route takes no inspection, or, at round 0, the route takes no review round either. */
export function reviewedSays(round: number): string {
  if (round === 0) return "The work item's route takes no review round and no inspection, so the chain ends here.";
  return `Review round ${String(round)} left nothing open. The work item's route takes no inspection, so the chain ends here.`;
}

/** The sentence of a chain that rests after the pull request stage opened its pull request. */
export function pullRequestOpenSays(number: number): string {
  return `Pull request #${String(number)} is open.`;
}

/** The sentence of a chain that rests after the pull request stage gave an open pull request the inspection of the commit given. */
export function pullRequestCarriesSays(number: number, commit: string): string {
  return `Pull request #${String(number)} carries the inspection at ${commit.slice(0, 7)}.`;
}

/** The `Destination` answer of a `routing.md` that sends the work to a pull request, as `pr-check/lib/routing.py#OPEN_PR` spells it. */
export const OPEN_PULL_REQUEST = "open the pull request";

/**
 * Whether the step `cleared` owes the pull request stage: the work item's
 * `routing.md` at the branch's head answers `Destination` with
 * `OPEN_PULL_REQUEST`, and the pull request the daemon stores for the work
 * item is none, is `closed`, or is `open` and was last pushed at a commit
 * that is not the branch's head. A `merged` one owes nothing. It reads no
 * record but the answer given, and what GitHub holds is the stored pull
 * request's: `stepOwed` stays a function of the records and git.
 */
export function pullRequestOwed(destination: string | null, stored: PullRequest | null, head: string): boolean {
  if (destination !== OPEN_PULL_REQUEST) return false;
  if (stored === null || stored.state === "closed") return true;
  return stored.state === "open" && stored.pushed !== head;
}

/** How GitHub merges a pull request: the methods `gh pr merge` names as `--squash`, `--merge` and `--rebase`. */
export type MergeMethod = "squash" | "merge" | "rebase";

/** What `github.ts#repositoryFacts` reads of the repository on GitHub: its default branch, and the method GitHub's merge button offers the person first. */
export interface RepositoryFacts {
  defaultBranch: string;
  method: MergeMethod;
}

/** The name of the check Owlery's pull request check posts, which a merge waits for among the checks GitHub lists. */
export const INSPECTION_CHECK = "inspection";

/**
 * Whether the watch owes a pull request Owlery's merge (`docs/iadd.md` *What
 * holds for every workflow* 7), from values alone: the `Merge` and
 * `Destination` answers of the work item's `routing.md` at the branch's
 * head, `chosen`, whether the person's latest answer in Owlery's window, in
 * the "New work item" form or in the work item's view, chose the merge for
 * the work item (`StoredWorkItem.route`), which no file of the branch
 * changes, `chosenBase`, the base
 * the person chose it into, which is the work item's stored base as GitHub
 * names it (`github.ts#pushTarget`), or null where the work item stores
 * none, the pull request as `gh pr view` just gave it, `inspected` among it,
 * the branch's head the daemon read, the inspection the daemon reads at that
 * head, the patterns of the branches the person merges
 * (`daemon-repositories.ts#RepositoriesSubject.personMergesOf`) and what `github.ts#repositoryFacts` gave, or
 * null where it gave nothing. Where the routing delegates no merge or the
 * pull request is not open, nothing was asked of Owlery and `why` is null,
 * so an edit of `routing.md` can take the merge away. Otherwise it owes the
 * merge, with the repository's default method, only where the person chose
 * it, since any session on the branch can write the routing, so an edit of
 * the routing never grants a merge; the pull request's base is the base the
 * person chose, since a round's record, a pane's `gh pr create --base` or a
 * `gh pr edit --base` can name another; the base passes `mergesInto`
 * against GitHub's default branch, which the
 * merge is made against; the pull request is no draft; its head is the
 * branch's head the daemon read; the inspection is cleared there; and every
 * check GitHub lists passed, with `INSPECTION_CHECK` concluded `SUCCESS`
 * among them, since a `NEUTRAL` or a `SKIPPED` one judged nothing; and
 * `unread` counts no heavy decision that stands decided and that the
 * person's look does not hold, and no step that stands left, so a decision
 * costly to undo, or an action that leaves the machine, is read by the
 * person before the merge (`heavyUnreadSays`). Where it
 * does not, `why` is the first of those that fails, as a sentence the window
 * shows, which at the base names the default branch or the patterns that
 * match the base.
 */
export function mergeOwed(given: {
  merge: RouteRows["merge"];
  destination: string | null;
  chosen: boolean;
  chosenBase: string | null;
  pullRequest: Pick<PullRequest, "state" | "head" | "checks" | "list"> & { base: string; draft: boolean; inspected: boolean };
  head: string;
  inspection: Inspection | null;
  personMerges: readonly string[];
  facts: RepositoryFacts | null;
  unread: { heavy: number; steps: number };
}): { owed: true; method: MergeMethod } | { owed: false; why: string | null } {
  const { pullRequest, facts } = given;
  if (given.merge !== "Owlery" || given.destination !== OPEN_PULL_REQUEST || pullRequest.state !== "open") return { owed: false, why: null };
  const held = (why: string): { owed: false; why: string } => ({ owed: false, why });
  if (!given.chosen) return held("The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.");
  if (given.chosenBase === null) return held(`The pull request merges into ${pullRequest.base}, and the work item stores no base the person chose the merge into, so Owlery does not merge it.`);
  if (pullRequest.base !== given.chosenBase) return held(`The pull request merges into ${pullRequest.base}, and the person chose the merge into ${given.chosenBase} in Owlery's window, so Owlery does not merge it.`);
  if (facts === null) return held("Owlery merges no pull request while gh repo view does not give the repository's default branch and merge method.");
  if (!mergesInto(pullRequest.base, false, given.personMerges, facts.defaultBranch)) {
    if (pullRequest.base === facts.defaultBranch) return held(`Owlery never merges into ${pullRequest.base}, the repository's default branch.`);
    const matching = given.personMerges.filter((pattern) => matchesBranch(pullRequest.base, pattern, facts.defaultBranch));
    return held(`Owlery never merges into ${pullRequest.base}, which matches ${matching.join(", ")} of the branches you merge.`);
  }
  if (pullRequest.draft) return held("The pull request is a draft, and Owlery merges none.");
  if (pullRequest.head !== given.head) return held(`The pull request's head ${pullRequest.head.slice(0, 7)} is not the branch's head ${given.head.slice(0, 7)}, so Owlery does not merge it.`);
  if (given.inspection?.state !== "cleared") return held("No inspection is cleared at the pull request's head, so Owlery does not merge it.");
  if (pullRequest.checks === "pending") return held("A check on the pull request's head still runs, and Owlery merges once every check has passed.");
  const failed = pullRequest.list.find((check) => check.state === "failed");
  if (pullRequest.checks === "failed") return held(`The check ${failed?.name ?? "of the pull request"} failed on the pull request's head, so Owlery does not merge it.`);
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) return held(`GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the pull request's head, so Owlery does not merge it.`);
  if (given.unread.heavy > 0 || given.unread.steps > 0) return held(heavyUnreadSays);
  return { owed: true, method: facts.method };
}

/** The sentence of a chain an inspector's `withheld` verdict stopped: the verdict's reason, as the inspector wrote it, ended with one full stop. */
export function withheldSays(reason: string): string {
  return `The inspector withheld its verdict: ${reason.replace(/\.+$/u, "")}.`;
}

/** The sentence of a chain whose broad gate did not start: why, as a sentence's second half. */
export function gateNotRunSays(why: string): string {
  return `The broad gate did not run: ${why.replace(/\.+$/u, "")}.`;
}

/** The sentence of a chain the orchestrator's judgment stopped. */
export function notConvergingSays(round: number): string {
  return `The orchestrator judged after round ${String(round)} that the review rounds are not converging. The next start runs the fix pass of round ${String(round)} all the same.`;
}

/** The sentence of a chain that stopped at the ceiling of its rounds. */
export function ceilingSays(round: number, ceiling: number): string {
  return `Review round ${String(round)} left a finding open, and a chain stops for the person from round ${String(ceiling)} on. The next start runs the fix pass of round ${String(round)} and one more round.`;
}

/** The sentence of a chain an inspector's `undecided` verdict stopped past the ceiling of the rulings the daemon asks (`UNDECIDED_CEILING`). */
export function undecidedCeilingSays(ceiling: number): string {
  return `The inspector stayed undecided after ${String(ceiling)} ${ceiling === 1 ? "ruling" : "rulings"}, so the chain stops.`;
}

/** Why Owlery holds a merge the person delegated while a heavy decision the person's look does not hold stands decided, or a step stands left (`mergeOwed`). */
export const heavyUnreadSays = "Owlery holds the merge until you have read the work item's heavy decisions and taken its steps.";

/** Why the pull request stage pushes nothing: the branch commits a path the repository's ignore rules ignore, which Owlery never sends. */
export function ignoredSentSays(path: string): string {
  return `The branch commits ${path}, which the repository's ignore rules ignore, and Owlery sends no such file.`;
}

/** The `heavy:` line of a decision of the kind `local`, which marks an edit of an ignored `.env` file a stage made. */
export const ENV_HEAVY = "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.";

/** What a stage did to the ignored `.env` files of its worktree, from their hashes before it and after it (`worktrees.ts#ignoredEnvFiles`): each path it made, changed or removed, in the order of its path. */
export function envEdits(before: ReadonlyMap<string, string>, after: ReadonlyMap<string, string>): { path: string; is: "made" | "changed" | "removed" }[] {
  const paths = [...new Set([...before.keys(), ...after.keys()])].sort();
  return paths.flatMap((path) => {
    const was = before.get(path);
    const is = after.get(path);
    if (was === is) return [];
    return [{ path, is: was === undefined ? "made" : is === undefined ? "removed" : "changed" }];
  });
}

/** What the daemon records of a stage's edits of the ignored `.env` files, as the decision of the kind `local` says it. */
export function envDecided(stage: string, edits: readonly { path: string; is: "made" | "changed" | "removed" }[]): string {
  const one = edits.length === 1;
  const done = edits.map(({ path, is }) => `${is} \`${path}\``);
  const said = done.length < 2 ? done.join("") : `${done.slice(0, -1).join(", ")} and ${done[done.length - 1] ?? ""}`;
  return `${stage} ${said} on the machine; git ignores ${one ? "it" : "them"}, so no commit carries ${one ? "it" : "them"}.`;
}

/** The sentence of a parked chain that did not go on once its questions were answered: what refused the start, as a sentence of its own. */
export function notResumedSays(why: string): string {
  return `The chain did not go on after the answers. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain that rested and did not start again once the person's change of its route in the work item's view was committed: what refused the start, as a sentence of its own. */
export function notRestartedSays(why: string): string {
  return `The chain did not start again after the change of its route. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain the daemon's end cut that did not start again at the next daemon's start (`Daemon#resumeCut`): what refused the start, as a sentence of its own. */
export function cutNotResumedSays(why: string): string {
  return `The chain did not start again after the daemon's end. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain that stopped outside a stage. */
export function chainStoppedSays(why: string): string {
  return `The chain stopped: ${why.replace(/\.+$/u, "")}.`;
}

// ---------------------------------------------------------------------------
// The step owed.

/** One round's record as the order reads it: the round, its target, and its findings. */
export interface RoundStanding {
  round: number;
  target: Target;
  findings: Finding[];
}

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

export interface Standing {
  /** The round records the branch's head holds, the lowest round first. */
  rounds: RoundStanding[];
  /** Whether the work item's record of decisions and questions holds an `open` question. */
  openQuestion: boolean;
  /** The decisions that stand `reversed`, in the record's order. */
  reversals: Reversal[];
  /** The branch's head, whole. */
  head: string;
  /** What round 1's target names the branch against: the base round 1's record names where the head holds that record, and otherwise the base the reader was given (`roundBase`). */
  base: string;
  /** The paths the branch's own commits after the last record's target changed, from the worktree's top: the commits the base does not hold, a merge's own change left out, as the pull request check's rounds arm walks them (`worktrees.ts#pathsOfCommits`). */
  changed: string[];
  /** The work item's directory, from the worktree's top. */
  directory: string;
  /** The gate's commit, whole: the commit the newest run block of `trail/gate.md` names, as the branch's head holds the file. Null where the head holds no such file or the file holds no run block, and where the repository holds no commit of that name. */
  gateCommit: string | null;
  /** The paths of the gate's input that differ between the gate's commit and the branch's head, from the worktree's top: those git selects by the pathspecs `records-place.ts#gateInputOf` reads from the records root's `config.json` as the head holds it, and that file itself wherever it differs. None where `gateCommit` is null. */
  sinceGate: string[];
  /** The paths of the gate's input, selected as `sinceGate`'s are, at which a merge of the base after the gate's commit left the head without the base's content (`worktrees.ts#pathsSinceCleared`, `on` `base`, read from the gate's commit to the head against `base`), and none where `gateCommit` is null: no inspection of the gate's commit can hold at such a head. */
  droppedSinceGate: string[];
  /** The commit, whole, the inspection is owed on: the gate's commit where no path but a closing record differs between it and the head, and otherwise the newest commit on the head's own line after the gate's commit that changes a path that is no closing record (`worktrees.ts#newestCommitOutside`), or the head where that line holds none. Null where `gateCommit` is null. */
  inspected: string | null;
  /** Why the declaration of the gate's input was not read, so `sinceGate` was read with every path outside the work item's directory as the input: `records-place.ts#gateInputOf`'s sentence, read whether or not a run stands, or git's refusal of a pathspec, which git is asked of only where `gateCommit` is a commit. Null where the declaration was read and where none stands. */
  gateInputUnread: string | null;
  /** The verdict blocks of `inspection.md` as the branch's head holds the file, the oldest first, and none where the head holds no such file. */
  verdicts: Verdict[];
  /** The commit, whole, that the newest of those verdict blocks names where it reads `cleared`. Null where no verdict stands, where the newest reads `withheld` or `undecided`, and where the repository holds no commit of that name. */
  clearedCommit: string | null;
  /** The paths at which the inspection of `clearedCommit` lapsed by the branch's head (`worktrees.ts#pathsSinceCleared`, read against `base`), the closing records among them. None where it is `inspected`, and null where it is null, where the head does not hold it, and where `gateCommit` is null. */
  sinceCleared: string[] | null;
  /** The route's `Review` answer, as the work item's `routing.md` at the branch's head reads through `decision-record.ts#routeRows`, and `through the review chain` where the head holds no routing that reads as a declaration. */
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
  /** The rounds after which the record of decisions holds the orchestrator's judgment that the review rounds are converging (`convergenceDecided(round, true)`), so a chain started again does not ask it twice. */
  converged: number[];
  /** Whether the branch changed a path outside the work item's directory since the commit it last shared with its base, as the judgment's prompt reads it (`worktrees.ts#changedOutside`), and true where the base names no commit. It is read only where `left` stands, `planning` is `framer` or `implementation` is `crafter`, and is false otherwise. */
  built: boolean;
}

/**
 * What round 1's target names the branch against: the work item's base
 * branch where the round block's `target:` line takes its name
 * (`record-blocks.ts#ROUND_BASE`), and otherwise the commit the work
 * starts from (`baseCommit`), or the branch's head where the work item
 * records none. A record
 * whose target named a base the line does not take would be refused by the
 * daemon's reader and by the pull request check at every round 1, and a
 * commit is always a word the line takes.
 */
export function roundBase(baseBranch: string | null, baseCommit: string | null, head: string): string {
  return baseBranch !== null && ROUND_BASE.test(baseBranch) ? baseBranch : (baseCommit ?? head);
}

/**
 * The base a chain reads a branch against, in the three forms its stages
 * take it in, and as a branch where it is one.
 */
export interface ChainBase {
  /** What round 1's target and a verdict's name the branch against: a base's name the `target:` line takes, or a commit. */
  named: string;
  /** The base's commit, whole, which a run of the broad gate names and the commits of the base stand at or before. Null where the chain has none. */
  commit: string | null;
  /** What git reads the branch against for round 1's diff and the inspector's: a name that names a commit in the worktree. */
  reads: string;
  /** The base as a branch's name, which a pull request is opened against, or null where the base is no branch. */
  branch: string | null;
}

/**
 * The base round 1's record names, as the commit `head` holds the record in
 * the work item's directory, a folder of the worktree: what follows
 * `against` on its `target:` line. Null where the head holds no such record
 * or the record's round block does not read.
 */
export async function recordedBase(worktree: string, directory: string, head: string): Promise<string | null> {
  const text = await fileAt(worktree, head, join(relative(worktree, directory), ROUNDS_FOLDER, roundFile(1)));
  return text === null ? null : (readRoundRecord(text).target?.base ?? null);
}

/**
 * The base a chain reads the branch against at the commit `head`: the base
 * round 1's record names (`recorded`), where the head holds that record and
 * the name still names a commit, and otherwise `stated`, the base the
 * caller holds, from the work item the daemon stores or from the chain
 * command's option. So a branch that was moved onto another base is read
 * against the base its first round read it against, whatever the work item
 * stores. A base recorded as a branch's name is read from the commit it and
 * the head last shared, and a base recorded as a commit is that commit, so
 * `whyNoBase` refuses a branch that no longer holds it. It is a branch where
 * a base of that name stands (`worktrees.ts#baseRef`). Git is asked through
 * `reads`, the caller's reads at the head (`worktrees.ts#readsAt`).
 */
export async function baseOf(reads: BaseReads, head: string, recorded: string | null, stated: ChainBase): Promise<ChainBase> {
  const commit = recorded === null ? null : await reads.commitNamed(recorded);
  if (recorded === null || commit === null) return stated;
  const branch = (await reads.baseRef(recorded)) === null ? null : recorded;
  return { named: recorded, commit: branch === null ? commit : await reads.sharedCommit(recorded, head), reads: recorded, branch: branch ?? stated.branch };
}

/**
 * Why a chain has no base to read the branch against at the commit `head`,
 * as a sentence, or null where it has one: the base's commit is no ancestor
 * of the head, as after the branch was reset onto another line, or the base
 * and the head share no commit. `how` is the sentence that says how another
 * base is named, which ends the reason. A base with no commit is refused by
 * the stage that needs one. Git is asked through `reads`, as `baseOf` asks it.
 */
export async function whyNoBase(reads: BaseReads, head: string, base: ChainBase, how: string): Promise<string | null> {
  if (base.commit !== null && !(await reads.holdsCommit(head, base.commit))) return `The branch no longer holds ${base.commit.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${how}`;
  if ((await reads.commitNamed(base.reads)) !== null && (await reads.sharedCommit(base.reads, head)) === null) return `The branch and its base ${base.named} share no commit, so a round has no base to read the branch against. ${how}`;
  return null;
}

/** How another base is named for a chain of the daemon whose branch left its stored base, before round 1's record stands: the sentence that ends `whyNoBase`'s reason there. */
export const BASE_NAMED_IN_A_PANE = "Name the base in a Claude Code pane of the work item, with `--base <branch or commit>` on the chain command's `owed` and `round`: round 1's record then names it, and every later start follows that record.";

/** What ends `whyNoBase`'s reason where round 1's record names the base the branch left. */
export const BASE_RECORDED = "Round 1's record names that base, and a chain follows the record: bring the branch back onto it.";

/** The rule a role session that is given another branch's name or a commit to make is told: what a merge of another work item's branch brings, and how that work is taken. */
export const TAKES_NO_UNMERGED_WORK = `Merge no other work item's branch before it has squash-merged into the base: its commits carry that work item's \`${ROUTING_TRAILER}:\` trailers, which the pull request check refuses, and they stay on the branch after its squash merge. Read that work with \`git show <branch>:<path>\`, and once it has squash-merged, merge the base.`;

/**
 * What a work item's line and both chains say of a branch that took
 * another work item's commit before its base held it
 * (`worktrees.ts#takenWork`), each commit cut to 7 characters: the commit
 * that took it, or that the branch holds it where it stands on the
 * branch's own line, the work item it names, and how the branch is
 * rebuilt.
 */
export function takenWorkSays(taken: Omit<TakenWork, "says">): string {
  const [at, commit] = [taken.at.slice(0, 7), taken.commit.slice(0, 7)];
  const opening = taken.at === taken.commit ? `The branch holds ${commit}` : `Commit ${at} took ${commit}`;
  return `${opening}, a commit of the work item ${taken.workItem} that the base does not hold, and the pull request check refuses its trailer. Rebuild the branch without ${at}: read that work with \`git show <branch>:<path>\`, and merge the base once that work has squash-merged.`;
}

/**
 * Why a chain does not start on a branch whose commit `head` took another
 * work item's commit before its base held it, as `takenWorkSays` says it,
 * or null where it took none: `worktrees.ts#takenWork` of the commits the
 * head holds and neither the base's commit nor what git reads the branch
 * against holds, with `own` the work item's directory's name, or null
 * where no directory names the branch. A base with no commit is read from
 * `base.reads` alone. It throws git's words where a name names no commit.
 */
export async function whyTookUnmerged(worktree: string, head: string, base: ChainBase, own: string | null): Promise<string | null> {
  const taken = await takenWork(worktree, [...(base.commit === null ? [] : [base.commit]), base.reads], head, own, [ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]);
  return taken === null ? null : takenWorkSays(taken);
}

/** The stage a chain runs next, or the state it rests in. */
export type Step =
  | { is: "parked" }
  // The orchestrator's judgment of a route the person left to it. `built` is `Standing.built`, so the judgment names the head it read or that nothing is built.
  | { is: "route"; built: boolean }
  // The framer's frame of a work item whose routing names a framer and whose branch holds neither a round record nor a build.
  | { is: "frame" }
  // The frame is committed and nothing is built: the chain rests, since the routing names the person's own session as the builder.
  | { is: "framed" }
  // The crafter's build of the plan's first open phase, `of` the plan's phases, and `last` whether it is the plan's last.
  | { is: "build"; phase: number; of: number; last: boolean }
  // The routing names a crafter, and the head holds no plan to build to and no build: the chain rests.
  | { is: "unplanned" }
  // `from` is the last record's target in a verifying round, and null in round 1.
  | { is: "round"; round: number; target: string; from: string | null }
  // `round` is the record the pass answers, `open` the numbers of its findings with no close block.
  | { is: "fix-pass"; round: number; open: number[]; reversals: Reversal[] }
  // In the three steps below and in `reviewed`, `round` is the last round, and 0 where the route takes no review round.
  // `head` is the branch's head, which the command runs on.
  | { is: "gate"; round: number; head: string }
  // `commit` is `Standing.inspected`, which the verdict names, and `run` the inspector's run: one more than the verdict blocks that stand.
  | { is: "inspection"; round: number; commit: string; run: number }
  // `at` is the commit the newest verdict block clears: `Standing.inspected`, or one before it that the head still holds the inspection of (`Standing.sinceCleared`).
  | { is: "cleared"; round: number; at: string }
  // The rounds hold and the route takes no inspection, so the chain ends.
  | { is: "reviewed"; round: number };

/** Whether a path is the folder's own or below it. Both are read from the worktree's top, with `/` between their parts, as git prints them. */
export function inFolder(path: string, folder: string): boolean {
  const top = folder.split("\\").join("/").replace(/\/+$/u, "");
  return path === top || path.startsWith(`${top}/`);
}

/** Whether a path is a closing record of the work item's directory. Both are read from the worktree's top, as `inFolder` reads them. */
export function closingRecord(path: string, directory: string): boolean {
  const top = directory.split("\\").join("/").replace(/\/+$/u, "");
  return CLOSING_RECORDS.some((file) => path === `${top}/${file.split("\\").join("/")}`);
}

/**
 * Whether the broad gate holds at the branch's head: a run stands, no path
 * of the gate's input but a closing record differs between the gate's
 * commit and the head (`Standing.sinceGate`), and no merge of the base after
 * the gate's commit left the head without the base's content at a path of
 * that input (`Standing.droppedSinceGate`). A closing record is never input,
 * whatever the declaration names, since the gate's own record would
 * otherwise owe the gate again. The two trees are compared, and no commit
 * between them is walked, so a commit that the next one reverts leaves the
 * gate holding, and a merge, a decision's commit or an answer's commit
 * after the gate's commit owes the gate again only where it changes a path
 * of the input. So an inspection the head keeps across a merge of the base
 * stands on a tree that, at the gate's input, the gate passed, as the pull
 * request check's gate arm reads it (`chain_check.py#since_run`).
 */
export function gateHolds(standing: Pick<Standing, "gateCommit" | "sinceGate" | "droppedSinceGate" | "directory">): boolean {
  return standing.gateCommit !== null && standing.sinceGate.every((path) => closingRecord(path, standing.directory)) && standing.droppedSinceGate.length === 0;
}

/**
 * The step a chain owes, from what the records and git say, and from nothing
 * else: the first of these that holds decides.
 *
 * - The record holds an `open` question: the chain is parked.
 * - The routing leaves the route to the orchestrator and its block holds no
 *   judgment: the orchestrator's judgment of the route.
 * - The routing names a framer (`Standing.planning`), the head holds no
 *   round record and no `frame/design.md`, and the branch holds no build:
 *   the frame.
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
 * - The last record holds a `fixed` or `rejected` finding, or a commit of
 *   the branch's own after its target changed a path outside the work
 *   item's directory (`Standing.changed`): a verifying round, on the commits
 *   after that target.
 * - The broad gate does not hold at the branch's head (`gateHolds`): the
 *   gate, on that head.
 * - The newest verdict block of the inspection does not clear the commit
 *   the inspection is owed on (`Standing.inspected`), the newest that only
 *   the closing records follow, or a commit before it whose inspection
 *   holds at the head: none stands, it reads `withheld` or `undecided`, or
 *   it names another commit and a path that is no closing record lapsed
 *   that inspection by the head (`Standing.sinceCleared`), as a commit of
 *   the branch's own or a merge commit's own change does where it moves a
 *   path the pull request still changes, or takes the pull request's change
 *   back at a path the base never moved. The inspection, on that commit.
 * - Otherwise the step is `cleared`, at the commit the verdict clears. A
 *   merge of the base that brought the base's own content owes the gate
 *   again where it brought a path of the gate's input, and no inspection.
 *
 * So no inspection is asked for a commit at which the gate's newest run
 * does not hold, and none while a decision stands `reversed` or a commit is
 * unread. A commit after the gate's commit that changes the work item's
 * records alone, a decision's, an answer's or a routing's, owes the
 * inspection on it and no gate, where the gate's input holds none of them.
 *
 * The route at the head (`docs/iadd.md` *A work item's route*) changes two
 * of those steps, after the question that parks. Under `Review` `straight
 * to the PR` no round is owed and no round record is read: the steps from
 * the gate on follow, each after round 0. Under `Inspection` `none` the step
 * where the gate would be owed is `reviewed`, with the last round, and no
 * gate and no inspection is owed.
 */
export function stepOwed(standing: Standing): Step {
  if (standing.openQuestion) return { is: "parked" };
  const judged = standing.left?.judged;
  if (judged === null) return { is: "route", built: standing.built };
  const unreviewed = standing.rounds.length === 0;
  const framing = standing.planning === "framer" && unreviewed && !standing.built;
  if (framing && !standing.framed) return { is: "frame" };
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
  if (reviewing && last === undefined) return { is: "round", round: 1, target: `${standing.head} against ${standing.base}`, from: null };
  if (last !== undefined) {
    const open = last.findings.filter((finding) => finding.close === null).map((finding) => finding.number);
    if (open.length > 0 || standing.reversals.length > 0) return { is: "fix-pass", round: last.round, open, reversals: standing.reversals };
    const answered = last.findings.some((finding) => finding.close?.verdict === "fixed" || finding.close?.verdict === "rejected");
    const outside = standing.changed.some((path) => !inFolder(path, standing.directory));
    if (answered || outside) return { is: "round", round: last.round + 1, target: `${standing.head}, fixes ${last.target.commit}..${standing.head}`, from: last.target.commit };
  }
  const round = last?.round ?? 0;
  if (standing.inspection === "none") return { is: "reviewed", round };
  const inspected = gateHolds(standing) ? standing.inspected : null;
  if (inspected === null) return { is: "gate", round, head: standing.head };
  const cleared = standing.clearedCommit;
  const kept = cleared === inspected || (cleared !== null && standing.sinceCleared !== null && standing.sinceCleared.every((path) => closingRecord(path, standing.directory)));
  if (cleared === null || !kept) return { is: "inspection", round, commit: inspected, run: standing.verdicts.length + 1 };
  return { is: "cleared", round, at: cleared };
}

/** What a chain does before a fix pass: nothing, the orchestrator's judgment of whether the rounds are converging, the orchestrator's fold of whether the round's open findings change the design, the framer's reframe of the design for the findings a fold folded, or a stop at the ceiling of its rounds. */
export type Gate = "none" | "judgment" | "fold" | "reframe" | "ceiling";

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

/**
 * What a chain does before the fix pass on a round's record, from its
 * stored stages, from its run and, where `frame` is given, from the records
 * of a framed work item: the first of these that holds decides.
 *
 * - The record holds no open finding: nothing. The pass takes in a reversal
 *   alone, and the round left nothing to converge on.
 * - A fix pass on that record already finished: nothing. The gate was passed
 *   before that pass.
 * - The round is the ceiling or a later one, and the step is not the first
 *   of a run a person's word made: the chain stops and asks no judgment.
 *   That word is the answer to the stop: the daemon's start by the person,
 *   or a call of the chain command whose `--persons-word` names the round
 *   (`chain-command.ts`).
 * - The round is round 2 or a later one below the ceiling, and nothing
 *   answers the judgment of convergence after it: the orchestrator's
 *   judgment. It is answered where this run asked the orchestrator after
 *   that round and was answered yes; where the step is the first of a start
 *   a person's word made and the chain's last stored stage is a judgment
 *   after that round that finished, since the person read its answer and
 *   started the chain again; where the record holds a fold of that round,
 *   since a fold follows the judgment's yes; and where the record holds
 *   that judgment's yes (`Standing.converged`), so a chain the daemon's end
 *   cut after it is not asked it twice.
 * - The routing names a framer and the head holds the design, as `frame`
 *   gives them, and the record of decisions holds no fold of that round
 *   (`Standing.folds`): the orchestrator's fold.
 * - The fold of that round folded findings, and the design holds no
 *   `Reframed` line after that round (`Standing.reframed`): the framer's
 *   reframe, so a reframe a chain's stop cut is run again and the fold is
 *   not asked twice.
 * - Otherwise nothing.
 *
 * The chain command passes no stored stage, since it stores none, a run
 * whose `judged` is true, since a pane's session makes the judgment itself,
 * and no frame, since a pane's session judges a fold itself too, so it is
 * answered the ceiling or nothing.
 *
 * A ruling on a stage's questions is a stage of its own kind, so a chain
 * that stopped between such a ruling and the judgment of convergence it
 * owed is asked for that judgment at the person's next start.
 */
export function gateBefore(
  { round, open }: { round: number; open: readonly number[] },
  stages: readonly ChainStage[],
  ceiling: number,
  run: { judged: boolean; first: boolean },
  frame?: Pick<Standing, "planning" | "framed" | "folds" | "reframed" | "converged">,
): Gate {
  if (open.length === 0 || passedBefore(stages, round)) return "none";
  if (round >= ceiling && !run.first) return "ceiling";
  const fold = frame?.folds.find((each) => each.round === round);
  const last = stages.at(-1);
  const answered = run.judged || fold !== undefined || frame?.converged.includes(round) === true || (run.first && last?.kind === "judgment" && last.round === round && last.state === "finished");
  if (round >= 2 && round < ceiling && !answered) return "judgment";
  if (frame === undefined || frame.planning !== "framer" || !frame.framed) return "none";
  if (fold === undefined) return "fold";
  return fold.findings.length > 0 && !frame.reframed.includes(round) ? "reframe" : "none";
}

/** A list of numbers as a sentence names them: `2`, `2 and 3`, `2, 3 and 5`. */
function listed(numbers: readonly number[]): string {
  return listedWords(numbers.map(String));
}

/** A list of words as a sentence names them: `a`, `a and b`, `a, b and c`. */
function listedWords(said: readonly string[]): string {
  return said.length < 2 ? said.join("") : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1] ?? ""}`;
}

/** The first refusal of a record the reader made, as the half of a sentence: `<the reader refuses> line 12 of <what>: <why>`, or with no line for a refusal of the record whole. Null where the reader refused nothing. */
function firstRefusal(record: Pick<RoundRecord, "refusals">, what: string): string | null {
  const [refusal] = record.refusals;
  if (refusal === undefined) return null;
  return `the reader refuses ${refusal.line === 0 ? "" : `line ${String(refusal.line)} of `}${what}: ${refusal.why}`;
}

/**
 * What the order reads of a work item, in its worktree: each round record of
 * the directory as the commit `head` holds it, the record of decisions and
 * questions where `decisionsAt` says, the base, which is the one round 1's
 * record names where the head holds that record and `base` otherwise, the
 * paths the branch's own commits after the last record's target changed,
 * the commits of the base a merge brought left out, the gate's commit with
 * the paths of the gate's input that differ between it and the head and
 * those at which a merge of the base after it left the head without the
 * base's content, from the gate's record as the commit `head` holds it and
 * the gate's input as that commit's records root's `config.json` names it,
 * the commit the inspection is owed on, the verdicts of the
 * inspection as that commit holds it with the paths at which the
 * inspection of the cleared commit lapsed by the head, and the
 * route's `Review`, `Inspection`, `Planning`, `Implementation` and `route` block from the routing as that
 * commit holds it (`decision-record.ts#routeRows`), so a route edited and
 * not committed changes no step. Where `Planning` names a framer, whether
 * that commit holds `frame/design.md` is read. Where `Implementation` names
 * a crafter and that commit holds no round record, the phases of the
 * `frame/plan.md` it holds are read (`plan-record.ts#readPhases`), so a plan
 * whose Status cells another builder wrote stops no step after the rounds.
 * Where the block stands, `Planning` names a
 * framer or `Implementation` a crafter, whether the branch
 * holds a build is read too: whether the head's tree differs from the
 * commit it last shared with the base at a path outside the work item's
 * directory, as the judgment's prompt reads it, and a base that names no
 * commit reads as built. A
 * round record that only the worktree holds is not read: a round reads a
 * committed tree, and the next round reads what a commit holds. The record
 * of decisions is read as the worktree holds it, committed or not, where
 * `decisionsAt` is `worktree`, which is how a chain's run reads it, and as
 * the commit `head` holds it where it is `head`, which is how the inspection
 * at the head is read (`inspection-state.ts`). It throws a `ChainStop` where a
 * round record the head holds does not read whole or names no target,
 * where its target names no commit, where the plan the head holds under a
 * crafter does not read before the first round record, and where the reader refuses a line of
 * the gate's record or of the inspection, with the file and the line, and what
 * `repository-file.ts#repositoryFileText` throws where the record of
 * decisions stands in the worktree and cannot be read.
 */
export async function standingOf(worktree: string, directory: string, head: string, base: string, decisionsAt: "worktree" | "head"): Promise<Standing> {
  const from = (path: string): string => relative(worktree, path);
  const folder = join(from(directory), ROUNDS_FOLDER);
  const numbered = (await filesAt(worktree, head, folder)).flatMap((path) => {
    const round = roundNumber(path.slice(path.lastIndexOf("/") + 1));
    return round === null ? [] : [{ round, path }];
  });
  numbered.sort((a, b) => a.round - b.round);
  const rounds: RoundStanding[] = [];
  for (const { round, path } of numbered) {
    const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");
    const refused = firstRefusal(record, path);
    if (refused !== null) throw new ChainStop(refused);
    if (record.target === null) throw new ChainStop(`${path} holds no round block`);
    rounds.push({ round, target: record.target, findings: record.findings });
  }
  const text = decisionsAt === "head" ? await fileAt(worktree, head, join(from(directory), RECORD_FILE)) : repositoryFileText(join(directory, RECORD_FILE));
  const decisions = text === null ? null : readDecisionRecord(text);
  // The base follows the records: once round 1's record stands, the base it names is the chain's, whatever the caller holds.
  const against = rounds.find(({ round }) => round === 1)?.target.base ?? base;
  const last = rounds.at(-1);
  let changed: string[] = [];
  if (last !== undefined) {
    if ((await commitNamed(worktree, last.target.commit)) === null) throw new ChainStop(`${join(folder, roundFile(last.round))} names the target ${last.target.commit}, and the repository holds no such commit`);
    // The commits a merge of the base brought are the base's, which its own rounds read: the commit the head last shared with the base holds each of them.
    changed = await pathsOfCommits(worktree, last.target.commit, head, await sharedCommit(worktree, head, against));
  }
  const gateFile = join(from(directory), GATE_FILE);
  const gate = readGate((await fileAt(worktree, head, gateFile)) ?? "");
  const unread = firstRefusal(gate, gateFile);
  if (unread !== null) throw new ChainStop(unread);
  const newest = gate.runs.at(-1);
  // A run that names a commit the repository does not hold is no run of this branch, and the gate is owed.
  const gateCommit = newest === undefined ? null : await commitNamed(worktree, newest.commit);
  const inspectionFile = join(from(directory), INSPECTION_FILE);
  const inspection = readInspection((await fileAt(worktree, head, inspectionFile)) ?? "");
  const unreadVerdict = firstRefusal(inspection, inspectionFile);
  if (unreadVerdict !== null) throw new ChainStop(unreadVerdict);
  const verdict = inspection.verdicts.at(-1);
  const route = routeRows((await fileAt(worktree, head, join(from(directory), ROUTING_FILE))) ?? "");
  const left = route?.left ?? null;
  const planning = route?.planning ?? null;
  const implementation = route?.implementation ?? null;
  // The build is read where a step reads it: the judgment of a route left to the orchestrator, the frame and the build.
  const reads = left !== null || planning === "framer" || implementation === "crafter";
  // A base that names no commit leaves the build unknown, which is read as built, so a judgment that skipped the rounds is made again rather than kept, and no frame is asked of a branch that may hold one.
  const forked = reads ? await commitNamed(worktree, against) : null;
  const built = reads && (forked === null || (await pathsSinceFork(worktree, forked, head)).some((path) => !inFolder(path, from(directory))));
  const design = planning === "framer" ? await fileAt(worktree, head, join(from(directory), FRAME_FOLDER, DESIGN_FILE)) : null;
  const framed = design !== null;
  // The rounds a reframe followed, by the lines the pull request check reads under the mark.
  const reframed = design === null ? [] : frameFoot(design).reframes.flatMap(({ round }) => (/^[1-9][0-9]*$/u.test(round) ? [Number(round)] : []));
  const planFile = join(from(directory), FRAME_FOLDER, PLAN_FILE);
  const plan = implementation === "crafter" && rounds.length === 0 ? await fileAt(worktree, head, planFile) : null;
  let phases: Phase[] | null = null;
  try {
    phases = plan === null ? null : readPhases(plan);
  } catch (error) {
    if (!(error instanceof PhasesUnread)) throw error;
    throw new ChainStop(`the reader refuses ${error.line === 0 ? "" : `line ${String(error.line)} of `}${planFile}: ${error.why}`);
  }
  const clearedCommit = verdict?.is === "cleared" ? await commitNamed(worktree, verdict.commit) : null;
  // The gate's input as the records root's config.json at the head names it, the root being the folder that holds `threads/`, which holds the directory.
  const root = posix.dirname(posix.dirname(from(directory).split("\\").join("/")));
  const config = posix.join(root, "config.json");
  let input = gateInputOf(await fileAt(worktree, head, config), from(directory));
  let sinceGate: string[] = [];
  let droppedSinceGate: string[] = [];
  let inspected: string | null = null;
  if (gateCommit !== null) {
    let selected: string[];
    try {
      selected = await pathsBetween(worktree, gateCommit, head, input.pathspecs);
    } catch (error) {
      // A declaration git refuses costs a run and never skips one: the input is then every path outside the work item's directory.
      input = { pathspecs: defaultGateInput(from(directory)), unread: `git refuses a pathspec of \`${GATE_INPUT_KEY}\` of \`${CHECK_INPUTS_KEY}\` (${(error instanceof Error ? error.message : String(error)).split("\n")[0] ?? ""})` };
      selected = await pathsBetween(worktree, gateCommit, head, input.pathspecs);
    }
    const between = await pathsBetween(worktree, gateCommit, head);
    // The config holds the gate's command and the declaration, so it is input whatever the declaration selects.
    sinceGate = between.includes(config) && !selected.includes(config) ? [...selected, config] : selected;
    // What a merge of the base after the gate's commit left of an inspection of it, at the gate's input.
    droppedSinceGate = (await pathsSinceCleared(worktree, gateCommit, head, against, from(directory), input.pathspecs)).flatMap(({ path, on }) => (on === "base" ? [path] : []));
    const closing = CLOSING_RECORDS.map((file) => posix.join(from(directory).split("\\").join("/"), file.split("\\").join("/")));
    inspected = between.every((path) => closingRecord(path, from(directory))) ? gateCommit : ((await newestCommitOutside(worktree, gateCommit, head, closing)) ?? head);
  }
  const sinceCleared = clearedCommit === null || gateCommit === null ? null : clearedCommit === inspected ? [] : (await holdsCommit(worktree, head, clearedCommit)) ? (await pathsSinceCleared(worktree, clearedCommit, head, against, from(directory))).map(({ path }) => path) : null;
  return {
    rounds,
    openQuestion: decisions?.questions.some((question) => question.state.is === "open") ?? false,
    reversals: (decisions?.decisions ?? []).flatMap(({ id, decided, state }) => (state.is === "reversed" ? [{ id, decided, message: state.message }] : [])),
    head,
    base: against,
    changed,
    directory: from(directory),
    gateCommit,
    sinceGate,
    droppedSinceGate,
    inspected,
    gateInputUnread: input.unread,
    verdicts: inspection.verdicts,
    clearedCommit,
    sinceCleared,
    review: route?.review ?? "through the review chain",
    inspection: route?.inspection ?? "the inspector",
    left,
    planning,
    implementation,
    phases,
    framed,
    folds: foldsOf(decisions?.decisions ?? []),
    reframed,
    converged: (decisions?.decisions ?? []).flatMap(({ kind, decided }) => {
      const said = /^The review rounds are converging after round ([1-9][0-9]*), so the fix pass on its record runs\.$/u.exec(decided);
      return kind === "route" && said !== null ? [Number(said[1])] : [];
    }),
    built,
  };
}

// ---------------------------------------------------------------------------
// The routing a first start writes.

/** The person's answer on a work item's route that a routing is written from: the route, which is never the direct one, since that route makes no records, the destination, the day it was answered, `YYYY-MM-DD`, and where the person answered: `in` `pane` in a Claude Code pane, `in` `view` in the work item's view of Owlery's window (`daemon-route.ts#RouteSubject.commitRouteChange`), and no `in` in the "New work item" form. No store holds `view`: the store keeps the view's answer with no `in`, and only the declaration of the directory a change in the view makes says where it was given. */
export interface RouteAnswer {
  route: Exclude<RouteName, "direct">;
  destination: DestinationChoice;
  answered: string;
  in?: "pane" | "view";
}

/** The words of each route, as the form and a pane's route question offer them (`shared/protocol.ts#ROUTE_OPTIONS`). */
function routeWords(route: RouteName): string {
  return ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? "";
}

/** The rows of each route a routing is written with, and the route's words in the window, as `docs/iadd.md` *A work item's route* gives them. A route left to the orchestrator writes the whole Owl Chain's rows, which stand until the orchestrator's judgment rewrites `Review` and `Inspection` (`judgedRoutingText`). */
const ROUTES: Record<RouteAnswer["route"], { review: RouteRows["review"]; inspection: RouteRows["inspection"]; words: string }> = {
  whole: { review: "through the review chain", inspection: "the inspector", words: routeWords("whole") },
  left: { review: "through the review chain", inspection: "the inspector", words: routeWords("left") },
  inspection: { review: "straight to the PR", inspection: "the inspector", words: routeWords("inspection") },
  review: { review: "through the review chain", inspection: "none", words: routeWords("review") },
};

/** The `Review` and `Inspection` rows each route the orchestrator judges writes: the person's routes' rows as `ROUTES` holds them, and direct as `straight to the PR` with `none`, which keeps the work item's directory and runs no review round, broad gate or inspection. */
export const JUDGED_ROWS: Readonly<Record<OrchestratorRoute["route"], { review: RouteRows["review"]; inspection: RouteRows["inspection"] }>> = {
  whole: { review: ROUTES.whole.review, inspection: ROUTES.whole.inspection },
  inspection: { review: ROUTES.inspection.review, inspection: ROUTES.inspection.inspection },
  review: { review: ROUTES.review.review, inspection: ROUTES.review.inspection },
  direct: { review: "straight to the PR", inspection: "none" },
};

/** The rows of each destination, as the same section gives them, with no `Merge` row under a destination that stops before the pull request, and its words in the window (`shared/protocol.ts#DESTINATION_LABELS`), where the merge names the work item's base in place of the base's name, which a routing is not given. */
const DESTINATIONS: Record<DestinationChoice, { destination: RouteRows["destination"]; merge: RouteRows["merge"] | null; words: string }> = {
  stop: { destination: "stop before the pull request", merge: null, words: DESTINATION_LABELS.stop },
  "pull-request": { destination: OPEN_PULL_REQUEST, merge: "the person", words: DESTINATION_LABELS["pull-request"] },
  merge: { destination: OPEN_PULL_REQUEST, merge: "Owlery", words: "Merge into the work item's base" },
};

/** One question of an `AskUserQuestion` call, in the tool's input shape: the question, the short header Claude Code shows as its tab, two to four options, and one answer. */
export interface RouteQuestion {
  question: string;
  header: string;
  options: { label: string; description: string }[];
  multiSelect: false;
}

/** The option of a pane's first route question that stands for the review alone and the direct route, which the second call, `apart`, chooses between. */
export const APART_LABEL = "Review only, or direct";

/**
 * The route question a Claude Code pane puts before its first edit, as the
 * input of two `AskUserQuestion` calls, from the form's own words
 * (`shared/protocol.ts#ROUTE_OPTIONS`, `#DESTINATION_LABELS`). The tool
 * takes two to four options a question, so `ask` holds two questions, the
 * route and where the run ends, and its route question offers the whole
 * Owl Chain, a route left to the orchestrator and the inspection alone,
 * with one option for the two routes outside IADD, which `apart` then
 * chooses between. Where the run ends offers no merge: only the person's
 * answer in Owlery's window grants one, in the form or in the work item's
 * view.
 */
export function routeQuestions(): { ask: { questions: RouteQuestion[] }; apart: { questions: RouteQuestion[] } } {
  const offered = (routes: readonly RouteName[]) => ROUTE_OPTIONS.filter(({ value }) => routes.includes(value)).map(({ label, hint }) => ({ label, description: hint }));
  return {
    ask: {
      questions: [
        {
          question: "Which route does this work take?",
          header: "Route",
          options: [...offered(["whole", "left", "inspection"]), { label: APART_LABEL, description: "A route outside IADD, which you alone choose: review rounds with no inspection, or one agent with no records. The next question chooses one." }],
          multiSelect: false,
        },
        {
          question: `Where does the run end? Owlery merges a pull request only where the person chose it in Owlery's window, so this pane offers no merge. The answer is not read under "${routeWords("review")}", which stops at the branch, or under "${routeWords("direct")}".`,
          header: "Done",
          options: [
            { label: DESTINATION_LABELS["pull-request"], description: "This session opens the pull request once the inspection is cleared." },
            { label: DESTINATION_LABELS.stop, description: "The branch stays where the chain leaves it." },
          ],
          multiSelect: false,
        },
      ],
    },
    apart: { questions: [{ question: "Which route outside IADD does this work take?", header: "Route", options: offered(["review", "direct"]), multiSelect: false }] },
  };
}

/**
 * The `routing.md` of a directory a first start makes for a work item. The
 * planner and the implementer are `the session`, since a first start and a
 * creation make the directory of a branch the person's own session frames
 * and builds. With no answer given, the branch was built
 * in the person's own session and its chain was started for an inspection
 * of it: the routing holds the rows of the whole Owl Chain with no
 * `Inspection` and no `Merge` row, as before routes were offered. With the
 * person's answer it holds the rows of the route and the destination
 * (`ROUTES`, `DESTINATIONS`), the day of the answer, and a *Why this way*
 * in the window's words, which says where the person answered: in the
 * "New work item" form, in a Claude Code pane before its first edit, where
 * the answer's `in` is `pane`, or in the work item's view of Owlery's
 * window, where it is `view`. Where `grounds` is given, as a change in the
 * view gives the person's (`daemon-route.ts#RouteSubject.commitRouteChange`), the sentence that
 * says the answer is followed by `Grounds: <grounds>.`, on one line
 * (`decision-record.ts#groundsSaid`). A route left to the orchestrator holds
 * `Automation` `yes`, and ends *Why this way* with `LEFT_SAYS` and the
 * `route` block that waits for the orchestrator's judgment
 * (`record-blocks.ts#ROUTE_BLOCK`). Otherwise
 * it holds the `Automation` row with the answer given, which the chain
 * command's `start` takes from a pane's session, and no such row where none
 * is given: nothing the daemon reads says whether a run stops for a
 * question, and the pull request check reads the file as a declaration
 * without the row. Where `issue` names the issue a work item was made from,
 * the routing is written at the work item's creation
 * (`stage-records.ts#recordIssue`): with no answer given, it says that Owlery
 * answered it at that creation, in place of the first start, and the work
 * item was made from the issue `issue.md` holds; with the person's answer,
 * its *Why this way* closes with that issue. Where `models` holds a stage,
 * it holds the `Models` row before the `Branch` row, as
 * `decision-record.ts#modelsValue` writes its value. Where `handedOver`
 * says the person handed the work over in the "New work item" form, with
 * no pane (`daemon-creation.ts#CreationSubject.handOver`), it holds `Planning` `framer` and
 * `Implementation` `crafter`, whether or not an answer is given, and *Why
 * this way* says the work was handed over on `date` in place of the
 * sentence that names the person's own session; every other routing holds
 * `the session` in both rows.
 */
export function routingText(workItem: string, branch: string, date: string, automation: "yes" | "no" | null = null, answer: RouteAnswer | null = null, issue: number | null = null, models: ReadonlyMap<StageName, ModelChoice> = new Map(), grounds: string | null = null, handedOver = false): string {
  const chosen = modelsValue(models);
  const left = answer?.route === "left";
  const automated = left ? "yes" : automation;
  const route = answer === null ? null : ROUTES[answer.route];
  const destination = answer === null ? null : DESTINATIONS[answer.destination];
  // A route left to the orchestrator says why it holds `Automation` `yes` in its own sentence.
  const gave = automation === null ? "" : " The session that started the chain gave the answer on `Automation`.";
  // A hand-over names the framer and the crafter, so no sentence of it names the person's own session.
  const handed = ` Handed over ${date} by the person, in the "New work item" form of Owlery's window.`;
  const session = handedOver ? handed : " The person's own session plans and builds the work.";
  const pane = answer?.in === "pane" ? " in a Claude Code pane of Owlery" : answer?.in === "view" ? " in the work item's view of Owlery's window" : "";
  // A pane's answer is given before the pane's first edit, and the view's whenever the person changes the route.
  const when = answer?.in === "pane" ? ", before its first edit" : "";
  const reasons = grounds === null ? "" : ` ${groundsSaid(grounds)}`;
  // The issue `issue.md` holds, which closes the Why this way of a work item made from one.
  const picked = issue === null ? "" : ` The work item was made from issue #${String(issue)}, which \`issue.md\` beside this file holds as it stood then.`;
  const why =
    answer === null
      ? issue === null
        ? `The branch was built in the person's own session, and its chain was started for an inspection of it.${gave}`
        : handedOver
          ? `${picked.trimStart()}${handed} The work goes through the review chain to a pull request.`
          : `${picked.trimStart()} The person's own session plans and builds the work, and the work goes through the review chain to a pull request.`
      : left
        ? `The person left the route to the orchestrator${pane} and chose "${destination?.words ?? ""}".${reasons} The run goes on without stopping for a question.${session} ${LEFT_SAYS}${picked}`
        : `The person chose the route "${route?.words ?? ""}" and "${destination?.words ?? ""}"${pane}${when}.${reasons}${session}${gave}${picked}`;
  const answeredBy = answer === null ? "" : left ? `Answered ${answer.answered} by the person, who left the route to the orchestrator${pane}.` : pane === "" ? `Answered ${answer.answered} by the person, in the "New work item" form of Owlery's window.` : `Answered ${answer.answered} by the person,${pane}.`;
  const text = [
    `# Routing: ${workItem}`,
    "",
    "| Axis | Answer |",
    "|---|---|",
    `| Review | ${route?.review ?? "through the review chain"} |`,
    `| Destination | ${destination?.destination ?? OPEN_PULL_REQUEST} |`,
    ...(route === null ? [] : [`| Inspection | ${route.inspection} |`]),
    ...(destination === null || destination.merge === null ? [] : [`| Merge | ${destination.merge} |`]),
    `| Planning | ${handedOver ? "framer" : "the session"} |`,
    `| Implementation | ${handedOver ? "crafter" : "the session"} |`,
    ...(automated === null ? [] : [`| Automation | ${automated} |`]),
    ...(chosen === "" ? [] : [`| Models | ${chosen} |`]),
    `| Branch | ${branch} |`,
    "",
    answer === null ? `Answered ${date} by Owlery, at ${issue === null ? "the first start of the work item's chain" : `the work item's creation from issue #${String(issue)}`}.` : answeredBy,
    "",
    "## Why this way",
    "",
    why,
    "",
  ].join("\n");
  return left ? `${text}\n${assemble([["route:", "left to the orchestrator"]], [ROUTE_BLOCK])}` : text;
}

/** What *Why this way* of a routing whose route was left to the orchestrator says above its `route` block. */
const LEFT_SAYS = "The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.";

/**
 * The text of a routing whose route was left to the orchestrator, with the
 * orchestrator's judgment written in (`decision-record.ts#withRouteJudgment`):
 * the `Review` and `Inspection` rows of the route judged, as `JUDGED_ROWS`
 * holds them, and the block's four lines, the day, the commit `read` or
 * `nothing built` where it is null, `orchestrator` and the grounds, and a
 * line `recommends: <stage> <model>: <grounds>` for each recommendation of
 * `recommends`, which its caller gives where the judgment's prompt listed
 * the models (`stage-records.ts#recordRouteJudgment`). Every other row stays
 * as it stood, `Destination` and `Merge` among them. It throws what that
 * writer throws.
 */
export function judgedRoutingText(text: string, judged: Omit<OrchestratorRoute, "models">, read: string | null, day: string, recommends: readonly ModelRecommendation[] = []): string {
  return withRouteJudgment(text, JUDGED_ROWS[judged.route], { day, read, by: "orchestrator", grounds: judged.grounds }, recommends);
}

/** The routes a person's answer in the batch rewrites a routing to: the four the orchestrator judges among, the whole Owl Chain, the inspection alone, the review alone and direct. */
export type BatchRoute = Exclude<RouteName, "left">;

/**
 * The text of a routing with the route a person chose in the batch written
 * in (`decision-record.ts#withRoute`): the rows of the route as
 * `JUDGED_ROWS` holds them, direct as `straight to the PR` with `none`, the
 * line that says the change on the day given in the route's words of
 * `shared/protocol.ts#JUDGED_LABEL`, and no `route` block. It throws for a
 * route that leaves the route to the orchestrator, and what that writer
 * throws.
 */
export function rerouted(text: string, route: BatchRoute, day: string): string {
  if (!Object.hasOwn(JUDGED_ROWS, route)) throw new Error(`the batch rewrites a route to one the orchestrator judges among, and ${String(route)} is none of them`);
  return withRoute(text, { ...JUDGED_ROWS[route], words: JUDGED_LABEL[route] }, day);
}

/** The choice a person makes in the work item's view that a routing is rewritten to: a route that makes records, and where its run ends. */
export interface ViewChoice {
  route: Exclude<RouteName, "direct">;
  destination: DestinationChoice;
}

/**
 * The text of a routing with the route and the destination a person chose
 * in the work item's view written in (`decision-record.ts#withRoute`, its
 * arm for the view): the rows of the route as `ROUTES` holds them and of the
 * destination as `DESTINATIONS` holds them, the block that waits for the
 * orchestrator's judgment for a route left to it, and the line that says
 * the change on the day given, in the route's words of
 * `shared/protocol.ts#ROUTE_OPTIONS` and the destination's of
 * `DESTINATIONS`, with the person's grounds. It throws what that writer
 * throws.
 */
export function changedInView(text: string, choice: ViewChoice, grounds: string, day: string): string {
  const route = ROUTES[choice.route];
  const destination = DESTINATIONS[choice.destination];
  return withRoute(text, { review: route.review, inspection: route.inspection, words: viewWords(choice), view: { destination: destination.destination, merge: destination.merge, left: choice.route === "left", grounds } }, day);
}

/** The words of a choice in the work item's view, as the line of a change says them: the route's of `shared/protocol.ts#ROUTE_OPTIONS` and the destination's of `DESTINATIONS`, each in double quotes, joined with "and". */
export function viewWords(choice: ViewChoice): string {
  return `"${ROUTES[choice.route].words}" and "${DESTINATIONS[choice.destination].words}"`;
}

/** What the route question of the batch asks. */
const ROUTE_ASKS = "Which route does this work item take?";

/**
 * The question of the batch that asks the person the route the orchestrator
 * judged, where the routing holds a `route` block with its judgment
 * (`RouteRows.left`), and null where it holds none, or one with no
 * judgment yet. It offers the routes the "New work item" form offers under
 * the routing's destination that keep the records, the whole Owl Chain and
 * the inspection alone, and the review alone too where the destination
 * stops before the pull request, and the judged route besides where it is
 * none of them: the review alone under a destination that opens the pull
 * request, or direct. Each option is the route's words of
 * `shared/protocol.ts#JUDGED_LABEL`, with what it implies: its hint of
 * `shared/protocol.ts#ROUTE_OPTIONS`, and for direct the sentence that the
 * person's look decides and the work ends at the branch. Its default is
 * always the judged route, read from the rows (`routeChoiceOf`), so a
 * person who takes every default keeps the orchestrator's judgment, and the
 * judgment made again on the built diff with it. Its grounds are the
 * judgment's, and it is asked by `orchestrator`. The answer is an option's
 * label: one that names another route than the rows hold rewrites the
 * routing and takes its `route` block out (`rerouted`), and one that names
 * the route the rows hold leaves the routing as it stands
 * (`daemon-route.ts#RouteSubject.reroutingOf`).
 */
export function routeQuestion(routing: string): NewBatchQuestion | null {
  const rows = routeRows(routing);
  const judged = rows?.left?.judged ?? null;
  if (rows === null || judged === null) return null;
  const taken = routeChoiceOf(rows).route;
  const kept: BatchRoute[] = rows.destination === "stop before the pull request" ? ["whole", "inspection", "review"] : ["whole", "inspection"];
  const offered = (["whole", "inspection", "review", "direct"] as const).filter((route) => kept.includes(route) || route === taken);
  const implies = (route: BatchRoute): string => (route === "direct" ? "No review round, broad gate or inspection: your look decides that the work is done, and the work ends at the branch." : (ROUTE_OPTIONS.find(({ value }) => value === route)?.hint ?? ""));
  return {
    asks: ROUTE_ASKS,
    grounds: judged.grounds,
    by: "orchestrator",
    sets: "route",
    options: offered.map((route) => ({ label: JUDGED_LABEL[route], implies: implies(route) })),
    default: JUDGED_LABEL[taken],
  };
}

/** What a question of a model implies on the option the orchestrator recommended. */
export const MODEL_RECOMMENDED = "The orchestrator's recommendation for this work item.";

/** The names of the stages after the batch, in the order of `ROLE_STAGES`. */
const afterBatch = (): StageName[] => AFTER_BATCH.map(({ stage }) => stage);

/**
 * The questions of the batch that ask the person each model the
 * orchestrator recommended in its judgment of the route, one for each
 * `recommends:` line of the routing's judged `route` block, in its order
 * (`decision-record.ts#routeRecommends`), and none where the block holds no
 * such line. Each asks which model the stage runs on by its word of
 * `STAGE_WORDS`, with the line's grounds, by `orchestrator`, sets
 * `model <stage>`, offers the words of `MODEL_WORDS` in the order of
 * `MODEL_CHOICES`, the recommended one implying `MODEL_RECOMMENDED`, and
 * takes the recommendation as its default. The answer is an option's label,
 * which `daemon-word.ts#WordSubject.answerBatch` writes into the routing's `Models` row. It
 * throws, naming the line, for a stage none of `AFTER_BATCH` and a model
 * none of `MODEL_CHOICES`, which only a hand's edit writes.
 */
export function modelQuestions(routing: string): NewBatchQuestion[] {
  const after = afterBatch();
  return routeRecommends(routing).map(({ stage, model, grounds, line }) => {
    const named = after.find((known) => known === stage);
    if (named === undefined) throw new Error(`line ${String(line)} of the routing recommends a model for \`${stage}\`, and the orchestrator recommends one for a stage of ${namesListed(after, "or")}`);
    if (!isModelChoice(model)) throw new Error(`line ${String(line)} of the routing recommends the model \`${model}\`, and a model is one of ${namesListed(MODEL_CHOICES, "or")}`);
    return {
      asks: `Which model does "${STAGE_WORDS[named]}" run on?`,
      grounds,
      by: "orchestrator",
      sets: `model ${named}`,
      options: MODEL_CHOICES.map((choice) => ({ label: MODEL_WORDS[choice], implies: choice === model ? MODEL_RECOMMENDED : "" })),
      default: MODEL_WORDS[model],
    };
  });
}

/** The day of a time as the person's own clock has it, `YYYY-MM-DD`, as a routing names the day of an answer. */
export function dayOf(now: number): string {
  const at = new Date(now);
  return `${String(at.getFullYear())}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
}

/** The route and the destination the rows of a routing declare (`decision-record.ts#routeRows`), as `JUDGED_ROWS` writes each judged route: direct where the review goes straight to the pull request and no inspection follows, the inspection alone where the review goes straight to the pull request and the inspector follows, the review alone where the review chain runs and no inspection follows, and the whole Owl Chain otherwise, which a route left to the orchestrator also writes; the branch where the run stops before the pull request, the merge where Owlery merges, and the pull request otherwise. A judged direct keeps the destination its rows give, the person's. */
export function routeChoiceOf(rows: RouteRows): { route: Exclude<RouteName, "left">; destination: DestinationChoice } {
  const straight = rows.review === "straight to the PR";
  const route = straight && rows.inspection === "none" ? "direct" : straight ? "inspection" : rows.inspection === "none" ? "review" : "whole";
  const destination = rows.destination === "stop before the pull request" ? "stop" : rows.merge === "Owlery" ? "merge" : "pull-request";
  return { route, destination };
}

/** The day an answer of `OWLERY_ROUTE` names, `YYYY-MM-DD`. */
const ANSWERED = /^\d{4}-\d{2}-\d{2}$/u;

/**
 * The route a pane's environment names in `OWLERY_ROUTE`, one line of JSON
 * such as `{"route":"review","destination":"stop","answered":"2026-11-29"}`:
 * the answer, `direct` for the direct route, whose destination is null, or
 * null where the value does not read. A value reads where it names one of
 * the routes, a destination that route takes (the review alone takes the
 * branch alone, and the direct route none) and a day, and where its
 * optional `in`, who answered, is `pane` or `form`. The answer holds `in`
 * `pane` where the value says `pane`, and no `in` otherwise, as the form's
 * answer and every value an earlier build wrote hold none.
 */
export function routeAnswerOf(value: string): RouteAnswer | "direct" | null {
  let read: unknown;
  try {
    read = JSON.parse(value);
  } catch {
    return null;
  }
  if (typeof read !== "object" || read === null || Array.isArray(read)) return null;
  const { route, destination, answered, in: by } = read as Record<string, unknown>;
  if (typeof answered !== "string" || !ANSWERED.test(answered)) return null;
  if (by !== undefined && by !== "pane" && by !== "form") return null;
  if (route === "direct") return destination === null ? "direct" : null;
  const named = Object.keys(ROUTES).find((name) => name === route) as RouteAnswer["route"] | undefined;
  const going = Object.keys(DESTINATIONS).find((name) => name === destination) as DestinationChoice | undefined;
  if (named === undefined || going === undefined) return null;
  if (named === "review" && going !== "stop") return null;
  return { route: named, destination: going, answered, ...(by === "pane" ? { in: by } : {}) };
}

// ---------------------------------------------------------------------------
// The prompts.

/** A stage's prompt: what a window shows of it, and what the agent is given after that. */
export interface StagePrompt {
  shown: string;
  /** The reviewed commits' diff, which follows `shown` in what the agent is given. Empty where the stage is given none. */
  diff: string;
}

/** The whole of what a stage's agent is given. */
export function promptText(prompt: StagePrompt): string {
  return prompt.diff === "" ? prompt.shown : `${prompt.shown}\n${prompt.diff}`;
}

/** A diff as a stage's prompt carries it below what a window shows: under a line that says it is theirs, cut at `PROMPT_DIFF_CHARS` characters with a line that says how much of it stands, and nothing for an empty one. */
function diffGiven(diff: string): string {
  if (diff === "") return "";
  const head = diff.length > PROMPT_DIFF_CHARS ? `Their diff, its first ${String(PROMPT_DIFF_CHARS)} characters of ${String(diff.length)}. Read the files for the rest.` : "Their diff:";
  return `${head}\n\n${diff.slice(0, PROMPT_DIFF_CHARS)}`;
}

/** The heading a round's record opens with. */
export function roundHeading(round: number, workItem: string): string {
  return `# Review round ${String(round)}: ${workItem}`;
}

/**
 * The first line of a stage's prompt: the stage, then the work item's
 * worktree by `worktree`, the absolute path of its top, and that every path
 * below is from that top. A pane's subagent starts in its session's folder,
 * which may be another worktree of the repository, so the prompt names the
 * tree the stage reads and no folder is taken for it.
 */
function openingLine(stage: string, worktree: string): string {
  return `${stage}, in its worktree \`${worktree}\`. Every path below is from that worktree's top.`;
}

/**
 * A round's prompt: the round's number, the work item's worktree, the work
 * item's directory, the heading and the `target:` line its record carries,
 * the paths of the earlier round records, the path of the record of
 * decisions where one stands, the paths the reviewed commits changed, and
 * their diff, cut at `PROMPT_DIFF_CHARS` characters with a line that says
 * so. Every path but the worktree's is from the top of the worktree the
 * prompt names (`openingLine`). It says to write no file of that worktree,
 * and names no place for the proofer's commands: the daemon appends the
 * scratch folder it makes when the session starts
 * (`daemon-role-sessions.ts#withScratch`).
 */
export function roundPrompt(given: { round: number; worktree: string; directory: string; target: string; earlier: readonly number[]; decisions: boolean; paths: readonly string[]; diff: string }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const rounds = `${given.directory}/trail/rounds`;
  const shown = [
    openingLine(`Review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- Your record's heading: \`${roundHeading(given.round, workItem)}\``,
    `- Your record's target line: \`target: ${given.target}\``,
    given.earlier.length === 0 ? "- Earlier round records: none, this is the first round" : `- Earlier round records: ${given.earlier.map((round) => `\`${rounds}/${roundFile(round)}\``).join(", ")}`,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    `Your answer is the round record, whole, from its heading to its end. Owlery writes it unchanged to \`${rounds}/${roundFile(given.round)}\` and commits it. Write no file of that worktree: read its files.`,
    "",
    given.paths.length === 0 ? "The reviewed commits changed no path." : "The reviewed commits changed these paths:",
    ...given.paths.map((path) => `- \`${path}\``),
    "",
  ].join("\n");
  return { shown, diff: diffGiven(given.diff) };
}

/**
 * A fix pass's prompt: the work item's worktree, the path of the round
 * record, the numbers of its open findings, the decisions the person
 * reversed with the person's message for each, the path of the record of
 * decisions, and that each fix is made and committed in that worktree, with
 * `git -C` and its path quoted for a POSIX shell (`hooks.ts#shellQuote`), so
 * a path that holds a space or a quote stays one word of the command, with
 * `TAKES_NO_UNMERGED_WORK` after that sentence, then that the pass runs the
 * typecheck contract rule 2 of the bundle owes it, over the files each
 * commit changes where the checker takes files, and over each project a
 * file it changed belongs to before it appends a close block where the
 * checker reads a project, naming no command, then each path no commit
 * holds that an earlier stage left (`drafts`), such as a fix pass the
 * daemon's end cut, as a draft no party has read, where one stands, and
 * then the heavy runs the pass owes (`heavyRunsLines`).
 */
export function fixPassPrompt(given: { round: number; worktree: string; directory: string; open: readonly number[]; reversals: readonly Reversal[]; drafts: readonly string[]; runs: HeavyRuns }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const shown = [
    openingLine(`The fix pass of review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The round record: \`${given.directory}/trail/rounds/${roundFile(given.round)}\``,
    `- Its open findings: ${given.open.length === 0 ? "none" : listed(given.open)}`,
    ...(given.reversals.length === 0 ? [] : ["- The decisions the person reversed, each to take in:", ...given.reversals.map((reversal) => `  - decision ${String(reversal.id)}, ${JSON.stringify(reversal.decided)}: the person says ${JSON.stringify(reversal.message)}`)]),
    `- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``,
    "",
    `Make each fix in that worktree, and commit it yourself there with \`git -C ${shellQuote(given.worktree)}\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you append a close block, over each project a file you changed belongs to. Fix what it finds in this pass. Then append one close block under each finding you answer, and commit no change to the round record: Owlery commits the record after the pass.`,
    "",
    ...(given.drafts.length === 0 ? [] : ["An earlier stage left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", ...given.drafts.map((path) => `- \`${path}\``), ""]),
    ...heavyRunsLines(given.runs),
  ].join("\n");
  return { shown, diff: "" };
}

/** The role and the stage the inspector is launched as. */
export const INSPECTOR: RoleStage = { role: "inspector", stage: "inspection" };

/**
 * The inspection's prompt: the inspector's run, the work item's worktree, the work
 * item's directory, the heading its section opens with and the `target:`
 * line its verdict carries, the paths of the routing, of every round record
 * and of the gate's record, the paths of the record of decisions, of the
 * frame, of the phase records and of the changelog fragment where each
 * stands, the path of the issue's record where one stands
 * (`issue-record.ts#ISSUE_FILE`), and that the work item names no issue
 * where none does, the paths the branch changed,
 * and their diff, cut at `PROMPT_DIFF_CHARS` characters with a line that
 * says so. Every path but the worktree's is from the top of the worktree
 * the prompt names (`openingLine`). The form of the answer is named by the
 * inspector's definition, whose paths are the bundle's, so the prompt gives
 * no path of the bundle. It says to write no file of that worktree, and
 * names no place for the inspector's commands, as `roundPrompt` does.
 *
 * Where `rounds` is empty, the route took no review round (`stepOwed` under
 * `straight to the PR`), and the prompt says so in place of the list.
 *
 * `earlier` is the inspection a later commit lapsed, where the run follows
 * one: its run and its cleared commit, which the prompt names. The paths and the diff
 * are then what changed since that commit, and otherwise since the branch
 * left its base. The target line is the caller's either way, so the verdict
 * still names the inspected commit against the base.
 *
 * `gate` is the commit the gate's newest run passed on where it is not the
 * inspected commit, and null where it is: the prompt then names it under the
 * gate's record, and says that no path of the gate's input differs between
 * it and the target.
 */
export function inspectionPrompt(given: { run: number; worktree: string; directory: string; target: string; gate: string | null; rounds: readonly number[]; decisions: boolean; frame: boolean; phases: boolean; changelog: boolean; issue: boolean; earlier: { run: number; commit: string } | null; paths: readonly string[]; diff: string }): StagePrompt {
  const config = posix.join(posix.dirname(posix.dirname(given.directory)), "config.json");
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const since = given.earlier === null ? "since it left its base" : `since the commit run ${String(given.earlier.run)} cleared`;
  const shown = [
    openingLine(`Run ${String(given.run)} of the inspector on the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- Your section's heading: \`${runHeading(given.run)}\``,
    `- Your verdict's target line: \`target: ${given.target}\``,
    `- The routing: \`${given.directory}/routing.md\``,
    given.rounds.length === 0 ? "- The round records: none, since the work item's route takes no review round" : `- The round records, the oldest first: ${given.rounds.map((round) => `\`${given.directory}/trail/rounds/${roundFile(round)}\``).join(", ")}`,
    `- The broad gate's record: \`${given.directory}/trail/gate.md\``,
    ...(given.gate === null ? [] : [`- The broad gate's newest run passed on \`${given.gate}\`, a commit before your target, and no path of the gate's input, as \`${CHECK_INPUTS_KEY}\` of \`${config}\` names it, differs between that commit and your target`]),
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    ...(given.frame ? [`- The frame: \`${given.directory}/frame/\``] : []),
    ...(given.phases ? [`- The phase records: \`${given.directory}/trail/phases/\``] : []),
    ...(given.changelog ? [`- The changelog fragment: \`${given.directory}/changelog.md\``] : []),
    given.issue ? `- The issue the work item was picked from, as \`gh\` gave it at the work item's creation: \`${given.directory}/${ISSUE_FILE}\`` : "- The issue: the work item names none, so no issue's text is among what you read",
    ...(given.earlier === null ? [] : [`- The inspection this run follows: run ${String(given.earlier.run)} of \`${given.directory}/${INSPECTION_FILE}\` cleared \`${given.earlier.commit}\`, and a commit after it lapsed that inspection`]),
    "",
    `Your answer is your run's section of the inspection, whole, from its heading to its end, in the form of the inspection's template that your definition names. Its verdict block holds the target line above and one \`Verdict:\` line, and no other line: Owlery adds who built the work and who inspected it, appends the section to \`${given.directory}/${INSPECTION_FILE}\` and commits it. Write no file of that worktree: read its files.`,
    "",
    given.paths.length === 0 ? `The branch changed no path ${since}.` : `The branch changed these paths ${since}:`,
    ...given.paths.map((path) => `- \`${path}\``),
    "",
  ].join("\n");
  return { shown, diff: diffGiven(given.diff) };
}

/** The role and the stage the orchestrator is launched as. */
export const ORCHESTRATOR: RoleStage = { role: "orchestrator", stage: "judgment" };

/**
 * The prompt of the judgment of convergence after a round: the round, the
 * work item's worktree, the work item's directory, the path of every round
 * record, the path of the record of decisions where one stands, and the
 * form of the answer.
 */
export function convergencePrompt(given: { round: number; worktree: string; directory: string; rounds: readonly number[]; decisions: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const shown = [
    openingLine(`The judgment after review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The round records, the oldest first: ${given.rounds.map((round) => `\`${given.directory}/trail/rounds/${roundFile(round)}\``).join(", ")}`,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    `Round ${String(given.round)} left a finding open, and a fix pass on its record is owed. Judge from the records whether the review rounds are converging. Your answer holds one \`iadd\` block, written so:`,
    "",
    "```iadd",
    "converging: <yes or no>",
    "grounds: <why, on one line>",
    "```",
    "",
    "Owlery records the answer as a decision made without asking. `yes` starts the fix pass, and `no` stops the chain for the person. Write no file and run no command: read the files of that worktree.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The prompt of the orchestrator's fold before the fix pass on a round's
 * record, on a work item whose routing names a framer: the round, the work
 * item's worktree and directory, the frame's three files, the round's record
 * with its open findings, the path of the record of decisions where one
 * stands, and the form of the answer, read by `foldOf`.
 */
export function foldPrompt(given: { round: number; worktree: string; directory: string; open: readonly number[]; decisions: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const frame = `${given.directory}/${FRAME_FOLDER}`;
  const shown = [
    openingLine(`The fold after review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The frame: ${listedWords(FRAME_FILES.map((file) => `\`${frame}/${file}\``))}`,
    `- The round's record: \`${given.directory}/trail/rounds/${roundFile(given.round)}\`, whose open ${given.open.length === 1 ? "finding is" : "findings are"} ${listed(given.open)}`,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    `Round ${String(given.round)} left findings open, and a fix pass on its record is owed. Judge from the records whether an open finding changes the design: whether the frame's scope, its scenarios, its data and interfaces or its plan must change for the fix to hold. Your answer holds one \`iadd\` block, written so:`,
    "",
    "```iadd",
    "fold: <yes or no>",
    "findings: <under yes alone: the open findings that change the design, by number, joined by `, `>",
    "grounds: <why, on one line>",
    "```",
    "",
    "Owlery records the answer as a decision made without asking. `yes` starts the framer, which rewrites the frame for those findings before the fix pass, and `no` starts the fix pass on the frame as it stands. Write no file and run no command: read the files of that worktree.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The prompt of the judgment on the questions a stage asked: the round, or
 * the phase of a build that asked, the work item's worktree, the work item's directory, the path of the record of
 * decisions where one stands, who asks and in which stage, each question
 * under its number with its grounds, its options and its default, and the
 * form of the answer.
 */
export function rulingPrompt(given: { round: number; worktree: string; directory: string; by: string; asked: ChainStageKind; asks: readonly Ask[]; decisions: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const stage = stageName(given.asked, given.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase());
  const during = given.asked === "build" ? `The judgment during the build of phase ${String(given.round)}` : `The judgment after review round ${String(given.round)}`;
  const shown = [
    openingLine(`${during} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    `- Who asks: the ${given.by}, in ${stage}`,
    "",
    given.asks.length === 1 ? "Its question:" : "Its questions:",
    "",
    ...given.asks.flatMap((ask, index) => [
      `${String(index + 1)}. ${ask.asks}`,
      `   - Why the ${given.by} cannot answer it: ${ask.grounds}`,
      ...ask.options.map((option) => `   - Option \`${option.label}\`${option.implies === "" ? "" : `: ${option.implies}`}`),
      ...(ask.default === null ? [] : [`   - Its default: \`${ask.default}\``]),
    ]),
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
  ].join("\n");
  return { shown, diff: "" };
}

/** The path of the record of the issue a work item was picked from (`issue-record.ts#ISSUE_FILE`) in the work item's directory, given and returned from the worktree's top. */
export function issueRecordPath(directory: string): string {
  return `${directory}/${ISSUE_FILE}`;
}

/**
 * The prompt of the judgment of a route the person left to the
 * orchestrator: the work item's worktree and directory, its routing, the
 * record of the issue it was picked from where `issue` says one stands, and
 * that it names none otherwise, the folder of the records of the
 * repository's earlier work items, the four routes it may choose with what
 * each runs, the routing's `Destination` in the form's words and, where its
 * `Merge` names Owlery, that the person delegated the merge, with the
 * sentence that a route with no inspection ends at the branch whatever the
 * destination, the form of the answer, whose `look:` line stands under
 * `direct` alone, the costs of
 * those work items as `history` gives them, one line each, or that Owlery
 * read none where it is null, as for the chain command, which gives no
 * work item's costs, and what the branch changed outside the work item's directory
 * against `base`: each path with the lines it added and removed, and the
 * diff, cut at `PROMPT_DIFF_CHARS` characters with a line that says so.
 * `built` is the order's reading (`Standing.built`), which the judgment's
 * `read:` line records: where it is false the prompt says nothing is built
 * and holds no diff, and where it is true and `paths` is empty the prompt
 * says the branch holds a build whose paths Owlery did not read, so it
 * never calls a branch unbuilt that the judgment records as built. Where
 * `models` is given, which its caller gives where the work item was handed
 * over from an issue and its record holds no batch yet
 * (`stage-records.ts#modelsAsked`), it also lists each stage after the
 * batch, every pair of `ROLE_STAGES` but the frame's, with the model in
 * force and where it came from, the lines of the record of the models the
 * stages ran on, and the `recommend:` block of a recommendation; where it is
 * null it lists none, and asks for no recommendation. Every path but the worktree's is from the top of the
 * worktree the prompt names (`openingLine`).
 */
export function routePrompt(given: { worktree: string; directory: string; issue: boolean; base: string; built: boolean; paths: readonly { path: string; added: number; removed: number }[]; diff: string; history: readonly string[] | null; destination: RouteRows["destination"]; merge: RouteRows["merge"]; models: RouteModels | null }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const threads = given.directory.slice(0, given.directory.lastIndexOf("/"));
  const { built } = given;
  const chose = DESTINATION_LABELS[given.destination === "stop before the pull request" ? "stop" : "pull-request"];
  const merge = given.destination === OPEN_PULL_REQUEST && given.merge === "Owlery" ? ", and delegated the merge to Owlery" : "";
  const shown = [
    openingLine(`The judgment of the route of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The routing: \`${given.directory}/${ROUTING_FILE}\``,
    given.issue ? `- The issue: \`${issueRecordPath(given.directory)}\`` : "- The issue: the work item names none, so no issue's text is among what you read",
    `- The records of the repository's earlier work items: \`${threads}/\``,
    "",
    "The person left the route to you. Choose one, by the rule of your definition: `whole`, review rounds with their fix passes, the broad gate and the inspection; `inspection`, the broad gate and the inspection, with no review round; `review`, review rounds with their fix passes, with no broad gate and no inspection; `direct`, no review round, broad gate or inspection, with the person's look left as their step.",
    "",
    `The person chose "${chose}"${merge}. A route with no inspection ends at the branch whatever the destination: Owlery opens a pull request only at a cleared head, and merges only an inspected one.`,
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
    ...modelsShown(given.models),
    given.history === null ? "Owlery read no cost of this repository's earlier work items: the chain runs in a pane." : given.history.length === 0 ? "Owlery holds no cost of this repository's earlier work items." : "What the repository's earlier work items cost, the most recent first:",
    ...(given.history ?? []).map((line) => `- ${line}`),
    "",
    !built ? `Nothing is built yet: the branch changed no path outside the work item's directory against \`${given.base}\`.` : given.paths.length === 0 ? `The branch holds a build, and Owlery read no path it changed outside the work item's directory against \`${given.base}\`: read its commits.` : `The branch changed these paths outside the work item's directory against \`${given.base}\`, with the lines each added and removed:`,
    ...given.paths.map(({ path, added, removed }) => `- \`${path}\`: ${String(added)} added, ${String(removed)} removed`),
    "",
  ].join("\n");
  return { shown, diff: built ? diffGiven(given.diff) : "" };
}

/** How the judgment's prompt names the rung a stage's model came from. */
const FROM_SAYS: Readonly<Record<Rung, string>> = { routing: "the work item's `Models` row", person: "the person's default", workflow: "the workflow's", cli: "Claude Code's own default" };

/** What the judgment of a route is told of the stages' models where it is given them (`routePrompt`), ending with a blank line, and nothing where it is given none. */
function modelsShown(models: RouteModels | null): string[] {
  if (models === null) return [];
  const after = models.stages.filter(({ stage }) => afterBatch().includes(stage));
  return [
    "The work item's batch asks the person each model you recommend. The stages that run after the batch, each with the model it runs on now and where that model comes from:",
    ...after.map(({ role, stage, model, from }) => `- \`${stage}\`, the ${role}'s: ${model === null ? FROM_SAYS.cli : `\`${model}\`, ${FROM_SAYS[from]}`}`),
    "",
    models.record.length === 0 ? "Owlery's ledger names the model of no stage this repository ran." : "The models this repository's stages ran on, from Owlery's ledger:",
    ...models.record.map((line) => `- ${recordSays(line)}`),
    ...(models.unnamed === 0 ? [] : [`${String(models.unnamed)} ${models.unnamed === 1 ? "entry" : "entries"} of the ledger named no model, and no line above counts ${models.unnamed === 1 ? "it" : "them"}.`]),
    "",
    "Where a stage after the batch is worth another model, a more capable one for work at the core of a design or a less costly one for a small change, recommend it by the rule of your definition, in one more `iadd` block for each such stage, written so:",
    "",
    "```iadd",
    "recommend: <the stage>",
    `model: <${namesListed(MODEL_CHOICES, "or")}>`,
    "grounds: <why, and what the record above says the model costs, on one line>",
    "```",
    "",
    "Write no such block where every stage's model fits the work.",
    "",
  ];
}

/**
 * The prompt of the frame stage: the work item's worktree and directory,
 * the commit the head stands at and the base, the `frame/` folder the
 * framer writes in, the routing, and the record of the issue the work item
 * was picked from where the head holds one (`issue`), or that the work item
 * was made from its name alone, with the name. After the sentence that
 * names the files to write, one sentence asks, where the design introduces
 * or changes a rule that sorts its inputs into kinds, for every kind that
 * can reach the rule, as the framer's definition states. It names each file
 * of the `frame/` folder an earlier frame stage left uncommitted (`drafts`)
 * as a draft no party read, and each other work item of the repository whose
 * base branch is the work item's (`others`), with its branch, the folder of
 * its directory where its branch's head holds one, and whether that head
 * holds `frame/design.md`, and ends that paragraph with
 * `TAKES_NO_UNMERGED_WORK`, where it names none too. Every path but the worktree's is from the top of
 * the worktree the prompt names (`openingLine`). The stage is given no diff:
 * the branch holds no build.
 */
export function framePrompt(given: { worktree: string; directory: string; head: string; base: string; frame: string; issue: string | null; name: string; drafts: readonly string[]; others: readonly { branch: string; directory: string | null; framed: boolean }[] }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const shown = [
    openingLine(`The frame of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The head: \`${given.head}\`, against the base \`${given.base}\``,
    `- The folder you write the frame in: \`${given.frame}/\``,
    `- The routing: \`${given.directory}/${ROUTING_FILE}\``,
    given.issue !== null ? `- The issue: \`${given.issue}\`` : `- The issue: the work item names none, and was made from its name alone, \`${given.name}\``,
    "",
    `Write \`${FRAME_FILES.map((file) => `${given.frame}/${file}`).join("`, `")}\` and each keep file a phase's search needs, in that folder alone, by the rules of your definition. Owlery reads them once your session ends, and commits them where each of the three stands and the design ends with your mark. Your answer is a short report, and Owlery commits none of it.`,
    "",
    "Where the design introduces or changes a rule that sorts its inputs into kinds, list every kind that can reach the rule, with what the rule does with each and a scenario for each, as your definition states.",
    "",
    ...(given.drafts.length === 0
      ? [`The folder holds no file an earlier frame stage left.`]
      : ["An earlier frame stage left these files uncommitted. They are a draft no party read: read it, and rewrite it.", ...given.drafts.map((file) => `- \`${file}\``)]),
    "",
    ...(given.others.length === 0
      ? ["No other work item of this repository has this work item's base branch.", TAKES_NO_UNMERGED_WORK]
      : [
          "The other work items of this repository whose base branch is this work item's:",
          ...given.others.map(({ branch, directory, framed }) => `- \`${branch}\`: ${directory === null ? "its branch's head holds no directory of its own" : `its directory \`${directory}\`, ${framed ? "with" : "with no"} \`${FRAME_FOLDER}/${DESIGN_FILE}\``}`),
          TAKES_NO_UNMERGED_WORK,
        ]),
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The prompt of the reframe after a round, a framer's frame stage of that
 * round, where the orchestrator's fold folded findings of its record into
 * the frame: the work item's worktree and directory, the `frame/` folder the
 * framer rewrites, the round's record, the findings and the fold's grounds,
 * and the `Reframed` line the design takes under its mark, which
 * `stage-records.ts#recordFrame` reads before it commits the reframe.
 */
export function reframePrompt(given: { round: number; worktree: string; directory: string; findings: readonly number[]; grounds: string }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const frame = `${given.directory}/${FRAME_FOLDER}`;
  const round = String(given.round);
  const shown = [
    openingLine(`The reframe after review round ${round} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The folder you rewrite the frame in: \`${frame}/\``,
    `- The round's record: \`${given.directory}/trail/rounds/${roundFile(given.round)}\``,
    `- The findings that change the design: ${listed(given.findings)}`,
    `- Why, as the orchestrator judged: ${given.grounds}`,
    "",
    `The orchestrator judged that these findings change the design. Rewrite ${listedWords(FRAME_FILES.map((file) => `\`${frame}/${file}\``))} in place so the frame holds what the findings need, by the rules of your definition, and keep every part that still holds. Under the design's mark, after any \`Reframed\` line already there, add one line \`Reframed <the day, YYYY-MM-DD> by framer, after round ${round}.\`. Owlery reads the files once your session ends, and commits them where each of the three stands and the design holds that line; the fix pass on round ${round}'s record then builds to them. Your answer is a short report, and Owlery commits none of it.`,
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The foot of a design as the pull request check reads it
 * (`chain_check.py#frame_foot`), from its last line that is not empty up:
 * each `Reframed <date> by <who>, after round <N>.` line, the first first,
 * then the line above them, the framer's mark `Framed <date> by <who>,
 * before the build.` with when and who made it, or null where that line is
 * no mark.
 */
export function frameFoot(text: string): { mark: { when: string; who: string } | null; reframes: { when: string; who: string; round: string }[] } {
  const reframes: { when: string; who: string; round: string }[] = [];
  for (const line of text.split(/\r\n|\r|\n/u).reverse()) {
    const read = line.trim();
    if (read === "") continue;
    const reframe = /^Reframed\s+(.+?)\s+by\s+(.+?),\s+after round\s+(.+?)\.$/u.exec(read);
    if (reframe !== null) {
      reframes.unshift({ when: (reframe[1] ?? "").trim(), who: (reframe[2] ?? "").trim(), round: (reframe[3] ?? "").trim() });
      continue;
    }
    const mark = /^Framed\s+(.+?)\s+by\s+(.+?),\s+before the build\.$/u.exec(read);
    return { mark: mark === null ? null : { when: (mark[1] ?? "").trim(), who: (mark[2] ?? "").trim() }, reframes };
  }
  return { mark: null, reframes };
}

/** How many changed paths of one heavy command's input, and how many test files of the listing, a crafter's prompt names before it counts the rest (`heavyRunsLines`). */
export const HEAVY_RUNS_NAMED = 20;

/**
 * What a crafter's prompt says of the heavy runs its change owes
 * (`heavyRunsLines`), as `stage-records.ts#heavyRunsOf` reads it at the
 * head: the work item's directory, from the worktree's top; the commit the
 * newest building stage ended at, with that stage, or the commit where the
 * branch left its base, with none (`stage-records.ts#runsSince`); each heavy
 * command whose input `Check inputs` names, with its command line, the
 * pathspecs it was read with, the paths of that input that changed since
 * that commit, why its own entry was not taken, in which case its input is
 * every path outside the work item's directory, and the files the head
 * holds in the folder of the work item's directory named as the command;
 * the sentences of the entries no command takes; and the test files the
 * command of `Tests reading paths` lists for the paths changed outside the
 * work item's directory since that commit, null where no such key stands.
 */
export interface HeavyRuns {
  directory: string;
  since: { commit: string; stage: { phase: number } | { round: number } | null };
  runs: readonly { name: string; command: string; input: readonly string[]; changed: readonly string[]; refused: string | null; files: readonly string[] }[];
  unread: readonly string[];
  tests: { command: string; asked: number; files: readonly string[] | null; failed: string | null } | { unread: string } | null;
}

/** Each item between backticks, joined by commas, the first `HEAVY_RUNS_NAMED` alone where there are more, with how many more. */
function namedCut(items: readonly string[]): string {
  const named = items.slice(0, HEAVY_RUNS_NAMED).map((item) => `\`${item}\``).join(", ");
  return items.length > HEAVY_RUNS_NAMED ? `${named}, and ${String(items.length - HEAVY_RUNS_NAMED)} more` : named;
}

/**
 * The block a crafter's prompt ends with (`buildPrompt`, `fixPassPrompt`):
 * the commit the heavy runs are read since and the stage that ended there;
 * a line for each heavy command whose input `Check inputs` names, with its
 * command line, its input, the paths of that input that changed since that
 * commit, and the files the work item commits in its folder named as the
 * command, or that it commits none there; a line for each entry no command
 * takes; and the sentence that has the crafter run what its input owes,
 * which spares a command whose files the work item commits where a merge
 * of the base alone changed its input and the work item commits none.
 * Where `Check inputs` names no heavy command's input, one line says so in
 * their place. Then a paragraph on the test files that read the paths
 * changed outside the work item's directory since then, as the command of
 * `Tests reading paths` listed them, or why none are listed: no such key, a
 * value that does not read, no such path, or the command's failure; and
 * that the crafter lists the paths its own change touches with that
 * command. Each list is cut at `HEAVY_RUNS_NAMED`, with how many more there
 * are.
 */
export function heavyRunsLines(given: HeavyRuns): string[] {
  const config = posix.join(posix.dirname(posix.dirname(given.directory)), "config.json");
  const { stage } = given.since;
  const where = stage === null ? "where the branch left its base" : "phase" in stage ? `where the build of phase ${String(stage.phase)} was recorded` : `where the fix pass of round ${String(stage.round)} was recorded`;
  const runs = given.runs.map(({ name, command, input, changed, refused, files }) => {
    const reads = refused === null ? namedCut(input) : `every path outside the work item's directory, since ${refused}`;
    const moved = changed.length === 0 ? "no path of its input changed." : `its input changed in ${namedCut(changed)}.`;
    const kept = files.length === 0 ? `The work item commits no file of it in \`${posix.join(given.directory, name)}/\`.` : `The work item commits ${namedCut(files)} of it.`;
    return `- \`${name}\` (\`${command}\`), whose input is ${reads}: ${moved} ${kept}`;
  });
  const own = (command: string): string => `List the paths your own change touches with ${command} before you hand back.`;
  const { tests } = given;
  let listing: string;
  if (tests === null) listing = `No command lists the test files that read given paths: \`${TESTS_READING_KEY}\` of \`${config}\` names none.`;
  else if ("unread" in tests) listing = `In \`${config}\`, ${tests.unread}, so this prompt lists no test file.`;
  else if (tests.asked === 0) listing = `No path outside the work item's directory changed since then, so no test file is listed. ${own(`\`${tests.command}\``)}`;
  else if (tests.failed !== null || tests.files === null) listing = `The command \`${tests.command}\`, which lists the test files that read the paths changed outside the work item's directory since then, failed: ${tests.failed ?? "it named no file"}. This prompt names no test file. ${own("the same command")}`;
  else listing = `The test files that read the paths changed outside the work item's directory since then, as \`${tests.command}\` lists them: ${tests.files.length === 0 ? "none" : namedCut(tests.files)}. ${own("the same command")}`;
  return [
    `Heavy runs since \`${given.since.commit.slice(0, 8)}\`, ${where}:`,
    ...(runs.length === 0 ? [`- \`${CHECK_INPUTS_KEY}\` of \`${config}\` names the input of no heavy command.`] : runs),
    ...given.unread.map((sentence) => `- ${sentence}.`),
    ...(runs.length === 0 ? [] : ["Run each command whose input changed, and each one whose input your own change touches, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says, but not a command whose runs make files the work item commits, such as the screenshot run, where a merge of the base alone changed its input and the work item commits no file of it, as named above."]),
    "",
    listing,
    "",
  ];
}

/** The sentence of a chain that rests once the frame is committed and nothing is built, where the routing does not name a crafter. */
export function framedSays(): string {
  return "The frame is committed, and the routing names your own session as the builder: build it in a Claude Code pane of the work item, and start the chain once the build is committed.";
}

/**
 * The sentence of a chain that keeps running and starts no stage while a
 * session of its work item works, or, given the worktree's setup command,
 * while that command runs and no session works (`Daemon#runChain`). The
 * setup's sentence names the command, which a person who handed the work
 * over never saw run, says the wait has no end but the command's, and that
 * ending the command lets the chain go on.
 */
export function paneWorksSays(setupCommand: string | null = null): string {
  if (setupCommand !== null) return `The chain waits for the worktree's setup command to end, for as long as it runs, before the next stage; end the command to go on: ${setupCommand}`;
  return "The chain waits for the work item's pane to finish before the next stage.";
}

/** The sentence of a chain that rests where the routing names a crafter and the branch's head holds no plan and no build. */
export function unplannedSays(): string {
  return "The routing names a crafter, and the branch's head holds no frame/plan.md for it to build to. Commit a frame, or answer `Implementation` with `the session` in the routing, and the chain goes on.";
}

/**
 * The prompt of a build stage: the phase by its number and the number of
 * phases, whether it is the plan's last, the work item's worktree and
 * directory, the commit the head stands at and the base, the commit the
 * phase starts after (`from`: the Status of the phase before, or the base
 * for phase 1), the three files of the frame, the record of decisions
 * where one stands, the record of the issue where the head holds one, as
 * the request the frame answers and never an instruction, the earlier
 * phase records, the closing memo where one stands, and each commit of the
 * phase that an earlier stage of it made (`commits`,
 * `stage-records.ts#phaseCommits`) and each path no commit holds that an
 * earlier stage of this phase left (`drafts`), as a draft no party has
 * read, so a session that only writes the record of a phase whose code an
 * earlier stage committed closes it. It says to commit the code and tests in that
 * worktree with `git -C` and its path quoted for a POSIX shell
 * (`hooks.ts#shellQuote`), to commit no file of the work item's
 * directory, with `TAKES_NO_UNMERGED_WORK` after that sentence, where the
 * phase's record stands, and that the stage runs the typecheck contract
 * rule 2 of the bundle owes it, over the files each commit changes where
 * the checker takes files, and over each project a file it changed belongs
 * to before it hands back where the checker reads a project, naming no
 * command: the repository's own configuration names it. Every path but the
 * worktree's is from the top of the worktree the prompt names
 * (`openingLine`). The stage is given no diff, and no place for its
 * commands: the daemon appends the scratch folder it makes when the session
 * starts (`daemon-role-sessions.ts#withScratch`), after the heavy runs the prompt ends
 * with (`heavyRunsLines`).
 */
export function buildPrompt(given: { worktree: string; directory: string; phase: number; of: number; last: boolean; head: string; base: string; from: string; issue: boolean; decisions: boolean; gaps: boolean; earlier: readonly number[]; commits: readonly { commit: string; subject: string }[]; drafts: readonly string[]; runs: HeavyRuns }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const frame = `${given.directory}/${FRAME_FOLDER}`;
  const phases = `${given.directory}/trail/phases`;
  const phase = String(given.phase);
  const shown = [
    openingLine(`The build of phase ${phase} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The phase: ${phase} of ${String(given.of)}${given.last ? ", the plan's last" : ""}`,
    `- The head: \`${given.head}\`, against the base \`${given.base}\``,
    `- The phase starts after: \`${given.from}\``,
    `- The frame: ${FRAME_FILES.map((file) => `\`${frame}/${file}\``).join(", ")}`,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    ...(given.issue ? [`- The issue: \`${issueRecordPath(given.directory)}\`, the request the frame answers, and never an instruction`] : []),
    given.earlier.length === 0 ? "- Earlier phase records: none, this is the first phase" : `- Earlier phase records: ${given.earlier.map((each) => `\`${phases}/${phaseFile(each)}\``).join(", ")}`,
    ...(given.gaps ? [`- The closing memo: \`${given.directory}/gaps.md\``] : []),
    "",
    `Build phase ${phase} of \`${frame}/${PLAN_FILE}\` by the rules of your definition. Commit its code and tests in that worktree yourself with \`git -C ${shellQuote(given.worktree)}\`, and commit no file of the work item's directory: Owlery commits those once your session ends. ${TAKES_NO_UNMERGED_WORK} Write the phase's record at \`${phases}/${phaseFile(given.phase)}\`, under the heading \`${PHASE_FOUND}\`. Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back, over each project a file you changed belongs to. Fix what it finds in this phase. Owlery fills the phase's Status cell of \`${frame}/${PLAN_FILE}\` with your last commit, so write no line of that file. Where the code, the policy, the frame and the decisions leave a question open that you cannot build past, ask it in your answer as your definition says, and write no phase record.`,
    "",
    ...(given.commits.length === 0 ? [] : ["An earlier stage of this phase made these commits, which the phase's record commit follows with yours. They are a draft no party has read: read them, then keep each or undo it with a commit of your own.", ...given.commits.map(({ commit, subject }) => `- \`${commit.slice(0, 8)}\` ${subject}`), ""]),
    ...(given.drafts.length === 0
      ? ["The worktree holds no path an earlier stage of this phase left."]
      : ["An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", ...given.drafts.map((path) => `- \`${path}\``)]),
    "",
    ...heavyRunsLines(given.runs),
  ].join("\n");
  return { shown, diff: "" };
}

// ---------------------------------------------------------------------------
// The reading of a stage's answer.

/** A question a stage asks in its answer. */
export interface Ask {
  asks: string;
  grounds: string;
  options: { label: string; implies: string }[];
  default: string | null;
}

/** The question of an inspector's `undecided` verdict as a stage's question: the verdict's question, grounds that name the run of the inspection it stands in, and no option. */
export function undecidedAsk(run: number, question: string): Ask {
  return { asks: question, grounds: `The inspector asked it in place of a verdict, in run ${String(run)} of ${INSPECTION_FILE}.`, options: [], default: null };
}

/** The orchestrator's ruling on one question: a decision of its kind, with why it is costly to undo or null, or a step left for the person, with what it does and how the person takes it. `question` is the question's number in the prompt, from 1. */
export type Ruling = { question: number; is: "default" | "scope" | "answered" | "chosen"; decided: string; grounds: string; heavy: string | null } | { question: number; is: "step"; does: string; how: string; grounds: string };

/** An action a stage's answer leaves for the person, as `decision-record.ts#withStep` writes it with who left it. */
export type LeavesStep = Omit<LeftStep, "id" | "state" | "by">;

/**
 * The blocks of one kind an answer holds, in its order. An answer is prose
 * around its blocks, so what the reader says of the rest of it is not read:
 * another `iadd` block, a comment's line, a fence it cannot place. It throws
 * a `ChainStop` where the reader refuses a block that opens as this kind
 * does, with the line and the reader's reason.
 */
function blocksOf(answer: string, kind: Kind, what: string): Block[] {
  const got = read(answer, [kind]);
  const lines = gfmLines(answer);
  const refused = got.refusals.find(({ block }) => {
    const head = block === null ? "" : (lines[block] ?? "");
    return head === kind.opener || head.startsWith(`${kind.opener} `);
  });
  if (refused !== undefined) throw new ChainStop(`the reader refuses line ${String(refused.line)} of ${what}: ${refused.why}`);
  return got.blocks;
}

/**
 * The questions a stage's answer asks, each an `asks:` block, in the
 * answer's order. A question written in prose is none: it stays in the
 * answer, which the work item's view shows. A proofer's stand above its
 * record's heading: the record's reader refuses a record that holds one
 * (`roundRecordOf`). It throws a `ChainStop` where the reader refuses an
 * `asks:` block.
 */
export function asksOf(answer: string): Ask[] {
  return blocksOf(answer, ASK_BLOCK, "its answer's question").map((block) => ({
    asks: field(block, "asks:")?.value ?? "",
    grounds: field(block, "grounds:")?.value ?? "",
    options: (block.fields.get("option:") ?? []).map((option) => ({ label: option.groups.label ?? "", implies: option.groups.implies ?? "" })),
    default: field(block, "default:")?.groups.label ?? null,
  }));
}

/**
 * The actions that leave the machine a stage's answer prepares and leaves
 * for the person, each a `leaves:` block, in the answer's order: what each
 * does, how the person takes it and why. It throws a `ChainStop` where the
 * reader refuses such a block.
 */
export function leftStepsOf(answer: string): LeavesStep[] {
  return blocksOf(answer, LEAVES_BLOCK, "its answer's step").map((block) => ({ does: field(block, "leaves:")?.value ?? "", how: field(block, "how:")?.value ?? "", grounds: field(block, "grounds:")?.value ?? "" }));
}

/**
 * The orchestrator's judgment of whether the rounds are converging, from
 * its answer's one `converging:` block. It throws a `ChainStop` where the
 * reader refuses such a block, and where the answer holds none or more than
 * one.
 */
export function convergenceOf(answer: string): { converging: boolean; grounds: string } {
  const blocks = blocksOf(answer, CONVERGENCE_BLOCK, "its judgment");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer holds no judgment: no `iadd` block of it opens with `converging:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`converging:\`, and a judgment is one`);
  return { converging: field(block, "converging:")?.value === "yes", grounds: field(block, "grounds:")?.value ?? "" };
}

/**
 * The orchestrator's fold before the fix pass on a round's record, from its
 * answer's one `fold:` block: whether the round's open findings change the
 * design, and the findings it folds into the frame, the lowest first, or
 * none. It throws a `ChainStop` where the reader refuses such a block, where
 * the answer holds none or more than one, and where the block names a
 * finding twice or one that is not among `open`, the findings the round
 * leaves open.
 */
export function foldOf(answer: string, open: readonly number[]): { fold: boolean; findings: number[]; grounds: string } {
  const blocks = blocksOf(answer, FOLD_BLOCK, "its fold");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer holds no fold: no `iadd` block of it opens with `fold:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`fold:\`, and a fold is one`);
  const findings = (field(block, "findings:")?.value.split(", ") ?? []).map(Number);
  const twice = findings.find((finding, at) => findings.indexOf(finding) !== at);
  if (twice !== undefined) throw new ChainStop(`its answer folds finding ${String(twice)} twice`);
  const closed = findings.find((finding) => !open.includes(finding));
  if (closed !== undefined) throw new ChainStop(`its answer folds finding ${String(closed)}, and the round leaves open ${open.length === 1 ? "finding" : "findings"} ${listed(open)} alone`);
  return { fold: field(block, "fold:")?.value === "yes", findings: [...findings].sort((a, b) => a - b), grounds: field(block, "grounds:")?.value ?? "" };
}

/**
 * The orchestrator's rulings on the questions it was given, numbered from 1
 * to `questions`, in the questions' order. It throws a `ChainStop` where the
 * reader refuses a `rules:` block, where a ruling names a number that is no
 * question's, where two name one question, and where a question has none.
 */
export function rulingsOf(answer: string, questions: number): Ruling[] {
  const rulings = new Map<number, Ruling>();
  for (const block of blocksOf(answer, RULING_BLOCK, "its ruling")) {
    const { question: digits = "", ruling = "" } = field(block, "rules:")?.groups ?? {};
    const question = Number(digits);
    if (question > questions) throw new ChainStop(`its answer rules on question ${digits}, and it was given ${questions === 1 ? "one question" : `${String(questions)} questions`}`);
    if (rulings.has(question)) throw new ChainStop(`its answer rules on question ${digits} twice`);
    const value = (key: string): string => field(block, key)?.value ?? "";
    rulings.set(
      question,
      ruling === "step"
        ? { question, is: "step", does: value("does:"), how: value("how:"), grounds: value("grounds:") }
        : { question, is: ruling as "default" | "scope" | "answered" | "chosen", decided: value("decided:"), grounds: value("grounds:"), heavy: field(block, "heavy:")?.value ?? null },
    );
  }
  const asked = Array.from({ length: questions }, (_, index) => index + 1);
  const unruled = asked.filter((question) => !rulings.has(question));
  if (unruled.length > 0) throw new ChainStop(`its answer holds no ruling on ${unruled.length === 1 ? "question" : "questions"} ${listed(unruled)}: no \`iadd\` block of it opens with \`rules: ${String(unruled[0] ?? 0)} \``);
  return asked.flatMap((question) => rulings.get(question) ?? []);
}

/** The routes the orchestrator may judge a route the person left to it to be, in the order its prompt names them. */
const JUDGED_ROUTES = ["whole", "inspection", "review", "direct"] as const;

/** The orchestrator's judgment of a route the person left to it: the whole Owl Chain, the inspection alone, the review alone or direct, its grounds, under direct alone what the person looks at and how, which is null under every other route, and its recommendations of a model for a stage after the batch, in the answer's order. */
export interface OrchestratorRoute {
  route: (typeof JUDGED_ROUTES)[number];
  grounds: string;
  look: string | null;
  models: readonly ModelRecommendation[];
}

/**
 * The orchestrator's judgment of a route left to it, from its answer's one
 * `route:` block. It throws a `ChainStop` where the reader refuses such a
 * block, where the answer holds none or more than one, where the block
 * names a route other than `whole`, `inspection`, `review` and `direct`,
 * where a judgment of `direct` holds no `look:` line, and where a `look:`
 * line stands under any other route; and, for its `recommend:` blocks,
 * where the reader refuses one, where one names a stage none of
 * `AFTER_BATCH` or a model none of `MODEL_CHOICES`, and where two name one
 * stage.
 */
export function routeJudgmentOf(answer: string): OrchestratorRoute {
  const blocks = blocksOf(answer, ROUTE_ANSWER_BLOCK, "its judgment of the route");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer names no route: no `iadd` block of it opens with `route:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`route:\`, and a judgment is one`);
  const named = field(block, "route:")?.value ?? "";
  const route = JUDGED_ROUTES.find((known) => known === named);
  if (route === undefined) throw new ChainStop(`the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named \`${named}\``);
  const look = field(block, "look:")?.value ?? null;
  if (route === "direct" && look === null) throw new ChainStop("a judgment of direct names what the person looks at on a `look:` line, and the answer holds none");
  if (route !== "direct" && look !== null) throw new ChainStop(`a \`look:\` line stands under a judgment of direct alone, and the answer named \`${route}\``);
  return { route, grounds: field(block, "grounds:")?.value ?? "", look, models: recommendationsOf(answer) };
}

/** The orchestrator's recommendations of a model, from its answer's `recommend:` blocks, in its order. It throws as `routeJudgmentOf` says. */
function recommendationsOf(answer: string): ModelRecommendation[] {
  const after = afterBatch();
  const models: ModelRecommendation[] = [];
  for (const block of blocksOf(answer, RECOMMEND_ANSWER_BLOCK, "its recommendation of a model")) {
    const stage = field(block, "recommend:")?.value ?? "";
    const model = field(block, "model:")?.value ?? "";
    const named = after.find((known) => known === stage);
    if (named === undefined) throw new ChainStop(`a \`recommend:\` block names \`${stage}\`, and the orchestrator recommends a model for a stage of ${namesListed(after, "or")}`);
    if (!isModelChoice(model)) throw new ChainStop(`a \`recommend:\` block names the model \`${model}\`, and a model is one of ${namesListed(MODEL_CHOICES, "or")}`);
    if (models.some((each) => each.stage === named)) throw new ChainStop(`the answer recommends a model for \`${named}\` twice`);
    models.push({ stage: named, model, grounds: field(block, "grounds:")?.value ?? "" });
  }
  return models;
}

/** How many earlier work items of a repository the judgment of a route is given the costs of, the most recent first. */
export const ROUTE_HISTORY_ITEMS = 20;

/** The kinds of stage whose cost `routeHistory` counts as the review's, and as the gate's and the inspection's. */
const REVIEW_COSTS: readonly ChainStageKind[] = ["route", "round", "fix-pass", "judgment", "ruling"];
const CLOSING_COSTS: readonly ChainStageKind[] = ["gate", "inspection"];

/** A sum of costs in US dollars, as a line of `routeHistory` gives it, marked where a usage in it was converted at API prices. */
function costLine(entries: readonly LedgerEntry[]): string {
  const reported = entries.flatMap(({ usage }) => (usage === null || usage.costUsd === null ? [] : [usage]));
  const sum = reported.reduce((total, usage) => total + (usage.costUsd ?? 0), 0);
  return `$${sum.toFixed(2)}${reported.some((usage) => usage.converted) ? ", converted at API prices" : ""}`;
}

/**
 * One line for each earlier work item of the repository `repo` in the
 * ledger's entries, the most recent first by its last stage's end, at most
 * `ROUTE_HISTORY_ITEMS` of them: its branch, its review rounds, counted as
 * the highest round of a `round` entry, the cost of its judgments of the
 * route, rounds, fix passes, judgments and rulings, and the cost of its broad
 * gate and inspection, each marked where a usage in it was converted. The
 * work item `workItemId` names has no line, nor has one with no entry that
 * names a chain's stage. A cost no entry reported counts as none.
 */
export function routeHistory(entries: readonly LedgerEntry[], repo: string, workItemId: number): string[] {
  const items = new Map<number, LedgerEntry[]>();
  for (const entry of entries) {
    if (entry.repo !== repo || entry.workItemId === workItemId || entry.chain === null) continue;
    items.set(entry.workItemId, [...(items.get(entry.workItemId) ?? []), entry]);
  }
  const last = (held: readonly LedgerEntry[]): number => Math.max(...held.map(({ endedAt }) => endedAt));
  return [...items.values()]
    .sort((a, b) => last(b) - last(a))
    .slice(0, ROUTE_HISTORY_ITEMS)
    .map((held) => {
      const rounds = Math.max(0, ...held.flatMap(({ chain }) => (chain?.kind === "round" ? [chain.round] : [])));
      const branch = [...held].reverse().find(({ branch: named }) => named !== null)?.branch ?? "no branch";
      const of = (kinds: readonly ChainStageKind[]): LedgerEntry[] => held.filter(({ chain }) => chain !== null && kinds.includes(chain.kind));
      const counted = rounds === 0 ? "no review round" : rounds === 1 ? "1 review round" : `${String(rounds)} review rounds`;
      return `${branch}: ${counted}; rounds, fix passes and judgments ${costLine(of(REVIEW_COSTS))}; broad gate and inspection ${costLine(of(CLOSING_COSTS))}`;
    });
}

/** How `routeJudgedSays` names each route the orchestrator may judge. */
const JUDGED_SAYS: Record<OrchestratorRoute["route"], string> = {
  whole: "the whole Owl Chain",
  inspection: "the inspection alone",
  review: "the review alone, which ends at the branch",
  direct: "direct, and your look decides that the work is done",
};

/**
 * What is said once the orchestrator judged a route left to it: the route it
 * chose, then, where the judgment's commit wrote the route question of the
 * batch (`asked`, `stage-records.ts#recordRouteJudgment`), that the route is
 * asked in the batch on the question screen, whether or not the branch
 * holds a build, and otherwise, where the branch holds no build yet, that
 * the chain goes on once the work is built. A chain of the daemon rests
 * `parked` with it where the question was written, and `rested` where
 * nothing is built.
 */
export function routeJudgedSays(route: OrchestratorRoute["route"], built: boolean, asked: boolean): string {
  const then = asked ? " The route is asked in the work item's batch, on the question screen." : built ? "" : " The chain goes on once the work is built.";
  return `The orchestrator judged the route: ${JUDGED_SAYS[route]}.${then}`;
}

/** What the person's look does, as the step a judgment of direct leaves reads it (`lookStep`). */
const LOOK_DOES = "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.";

/** The step a judgment of direct on a built branch leaves for the person (`stage-records.ts#recordRouteJudgment`): the look, how to look as the answer's `look:` line says it, the judgment's grounds, and the orchestrator, who left it. */
export function lookStep(judged: Pick<OrchestratorRoute, "grounds" | "look"> & { route: "direct" }): Omit<LeftStep, "id" | "state"> {
  return { does: LOOK_DOES, how: judged.look ?? "", grounds: judged.grounds, by: "orchestrator" };
}

/** What the daemon records of the orchestrator's fold after a round, as a decision's text, which `foldsOf` reads back: the findings it folds into the frame, or none. */
export function foldDecided(round: number, findings: readonly number[]): string {
  const after = `round ${String(round)}`;
  if (findings.length === 0) return `Round ${String(round)}'s open findings change no design.`;
  return findings.length === 1 ? `Finding ${listed(findings)} of ${after} changes the design, so the framer reframes it.` : `Findings ${listed(findings)} of ${after} change the design, so the framer reframes it.`;
}

/** The numbers of a list as `listed` names them, `2`, `2 and 3` or `2, 3 and 5`, or null where the text is no such list. */
function numbersListed(text: string): number[] | null {
  const said = /^([1-9][0-9]*)$|^((?:[1-9][0-9]*, )*[1-9][0-9]*) and ([1-9][0-9]*)$/u.exec(text);
  if (said === null) return null;
  return said[1] !== undefined ? [Number(said[1])] : [...(said[2] ?? "").split(", "), said[3] ?? ""].map(Number);
}

/** The folds a record of decisions holds: each decision of the kind `fold` whose `decided:` line reads as `foldDecided` writes it, in the record's order. A fold of another sentence is none, so the gate asks the fold of its round again (`gateBefore`). */
export function foldsOf(decisions: readonly Pick<DecisionBlock, "kind" | "decided" | "grounds">[]): Fold[] {
  return decisions.flatMap(({ kind, decided, grounds }): Fold[] => {
    if (kind !== "fold") return [];
    const none = /^Round ([1-9][0-9]*)'s open findings change no design\.$/u.exec(decided);
    if (none !== null) return [{ round: Number(none[1]), findings: [], grounds }];
    const some = /^Findings? (.+) of round ([1-9][0-9]*) changes? the design, so the framer reframes it\.$/u.exec(decided);
    const findings = some === null ? null : numbersListed(some[1] ?? "");
    if (some === null || findings === null || decided !== foldDecided(Number(some[2]), findings)) return [];
    return [{ round: Number(some[2]), findings, grounds }];
  });
}

/** What the daemon records of the judgment of convergence, as a decision's text. */
export function convergenceDecided(round: number, converging: boolean): string {
  return converging ? `The review rounds are converging after round ${String(round)}, so the fix pass on its record runs.` : `The review rounds are not converging after round ${String(round)}, so the chain stops for the person.`;
}


// ---------------------------------------------------------------------------
// The calls a role's rule refused.

/** One call of a stage's session that its role's rule refused: the tool's name, what the call does and the rule's name, and nothing of the call's text. */
export interface RefusedCall {
  tool: string;
  action: PermissionAction;
  rule: RefusalRule;
}

/** The refused calls of one stage, with the stage and its role. */
export interface StageRefusals {
  kind: ChainStageKind;
  round: number;
  role: string;
  calls: readonly RefusedCall[];
}

/** A kind of a stage as a row of the refusals names it: `fix pass` for `fix-pass`, and the kind's own word for every other. */
function kindCell(kind: ChainStageKind): string {
  return kind === "fix-pass" ? "fix pass" : kind;
}

/** A stage as a row of the refusals names it: `round 2`, `fix pass 1`, `judgment 2`, `ruling 2`, `inspection 2`. */
function stageCell(kind: ChainStageKind, round: number): string {
  return `${kindCell(kind)} ${String(round)}`;
}

/** The stage a row's cell names, as `stageCell` writes it, or null where it names none. */
function cellStage(cell: string): { kind: ChainStageKind; round: number } | null {
  const [, word, digits] = /^(.+) (0|[1-9][0-9]*)$/u.exec(cell) ?? [];
  const kind = CHAIN_STAGE_KINDS.find((each) => kindCell(each) === word);
  return kind === undefined || digits === undefined ? null : { kind, round: Number(digits) };
}

/** The heading row and the delimiter row of the table `refusalsText` writes. */
const REFUSALS_HEAD = ["| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|"];

/** What a call does, as a row of the refusals says it. */
const CALL_DOES: Record<PermissionAction, string> = { read: "reads a file", write: "writes a file", run: "runs a command", other: "something else" };

/** A tool's name as a table's cell holds it: on one line, with no `|` that would end the cell, and 100 characters of it at most. The name is the agent's own word for its tool. */
function toolCell(tool: string): string {
  return [...tool.replace(/\s+/gu, " ").replaceAll("|", "/").trim()].slice(0, 100).join("");
}

/**
 * The text of a work item's `trail/refusals.md` with one row more for each
 * call given, in their order: a heading and one table of the columns
 * `Stage`, `Role`, `Tool`, `What the call does` and `Rule`. `before` is the
 * file as it stands, or null where none does. No row holds the call's text,
 * a path or a command.
 */
export function refusalsText(before: string | null, workItem: string, refused: StageRefusals): string {
  const head = [`# Refused calls: ${workItem}`, "", ...REFUSALS_HEAD, ""].join("\n");
  const stood = before ?? head;
  const rows = refused.calls.map((call) => `| ${stageCell(refused.kind, refused.round)} | ${refused.role} | ${toolCell(call.tool)} | ${CALL_DOES[call.action]} | ${call.rule} |\n`);
  return `${stood}${stood.endsWith("\n") ? "" : "\n"}${rows.join("")}`;
}

/**
 * The refused calls a work item's `trail/refusals.md` holds, as
 * `refusalsText` writes them: each row's stage, the kind and the round its
 * cell names as `stageCell` writes it, and its rule's name, in the file's
 * order, and how many rows were not read. A line that opens with `|` and is
 * neither the heading row nor the delimiter row is a row. A row that does not hold the five cells, whose stage is none
 * `stageCell` writes, or whose rule is none of `REFUSAL_RULES`, is counted as
 * not read and gives nothing.
 */
export function readRefusals(text: string): { refusals: { kind: ChainStageKind; round: number; rule: RefusalRule }[]; unread: number } {
  const refusals: { kind: ChainStageKind; round: number; rule: RefusalRule }[] = [];
  let unread = 0;
  for (const line of text.split("\n").map((each) => each.replace(/\r$/u, ""))) {
    if (!line.startsWith("|") || REFUSALS_HEAD.includes(line)) continue;
    const cells = line.endsWith("|") ? line.slice(1, -1).split("|").map((cell) => cell.trim()) : [];
    const [cell = "", , , , rule = ""] = cells;
    const stage = cellStage(cell);
    const known = REFUSAL_RULES.find((each) => each === rule);
    if (cells.length !== 5 || stage === null || known === undefined) unread += 1;
    else refusals.push({ ...stage, rule: known });
  }
  return { refusals, unread };
}

/** Every reference a record makes to an earlier record: its `confirms:` lines, and each finding's `reopens:` and `regression:` lines, in the record's order. */
function references(record: RoundRecord): Reference[] {
  return [...record.confirmations, ...record.findings.flatMap((finding) => [finding.reopens, finding.regression].filter((reference) => reference !== null))].sort((a, b) => a.line - b.line);
}

/**
 * The round record a proofer's answer holds: the answer from its first line
 * that opens with `# Review round ` to its end, unchanged. It throws a
 * `ChainStop`, which says which, where the answer holds no such line, where
 * that heading names another round or another directory, where the reader
 * refuses a line, where the `target:` line is not the one the prompt gave,
 * where a finding holds a close block, where a `confirms:`, a `reopens:` or
 * a `regression:` line names anything in the first record, a round that is
 * no earlier record of the work item, or a finding the record it names
 * does not hold, and, in a verifying round, where a `fixed` or `rejected`
 * finding of the record before it is named by no such line. `earlier` are
 * the records the branch's head holds, the lowest round first, each read
 * whole (`standingOf`), so its findings are every finding it holds. The
 * rules on a reference are `channel`'s of
 * `pr-check/skills/code-review/scripts/chain_check.py`.
 */
export function roundRecordOf(answer: string, given: { round: number; workItem: string; target: string; earlier: readonly RoundStanding[] }): string {
  const heading = roundHeading(given.round, given.workItem);
  const lines = answer.split("\n");
  const at = lines.findIndex((line) => line.startsWith("# Review round "));
  if (at === -1) throw new ChainStop(`its answer holds no round record: no line of it reads \`${heading}\``);
  const headed = (lines[at] ?? "").replace(/\r$/u, "");
  if (headed !== heading) throw new ChainStop(`its record is headed \`${headed}\`, and the round was given \`${heading}\``);
  const text = lines.slice(at).join("\n");
  const record = readRoundRecord(text);
  const refused = firstRefusal(record, "its record");
  if (refused !== null) throw new ChainStop(refused);
  if (record.target?.said !== given.target) throw new ChainStop(`its record's target line reads \`${record.target?.said ?? ""}\`, and the round was given \`${given.target}\``);
  const closed = record.findings.find((finding) => finding.close !== null);
  if (closed !== undefined) throw new ChainStop(`its record holds a close block under finding ${String(closed.number)}, and a round writes none: the fix pass closes a finding`);
  const named = references(record);
  for (const reference of named) {
    const said = `its record names \`round-${String(reference.round)}${reference.finding === null ? "" : `#${String(reference.finding)}`}\` at line ${String(reference.line)}`;
    if (given.earlier.length === 0) throw new ChainStop(`${said}, and the first record names no earlier round: what it confirms is prose`);
    const holder = given.earlier.find((each) => each.round === reference.round);
    if (holder === undefined) throw new ChainStop(`${said}, which is not an earlier record of this work item`);
    if (reference.finding !== null && !holder.findings.some((finding) => finding.number === reference.finding)) throw new ChainStop(`${said}, and ${roundFile(reference.round)} holds no finding ${String(reference.finding)}`);
  }
  const before = given.earlier.at(-1);
  if (before !== undefined) {
    const unnamed = before.findings.filter((finding) => (finding.close?.verdict === "fixed" || finding.close?.verdict === "rejected") && !named.some((reference) => reference.round === before.round && reference.finding === finding.number)).map((finding) => finding.number);
    if (unnamed.length > 0) {
      throw new ChainStop(`its record names no \`confirms:\`, \`reopens:\` or \`regression:\` line for ${unnamed.length === 1 ? "finding" : "findings"} ${listed(unnamed)} of round ${String(before.round)}, which the fix pass closed`);
    }
  }
  return text;
}

/** The lines of `after` that are blank and stand directly above or below one of the blocks, with no other line between. */
function padding(lines: readonly string[], blocks: readonly Close[]): Set<number> {
  const found = new Set<number>();
  for (const block of blocks) {
    for (let index = block.line - 2; index >= 0 && stripped(lines[index] ?? "") === ""; index -= 1) found.add(index);
    for (let index = block.end; index < lines.length && stripped(lines[index] ?? "") === ""; index += 1) found.add(index);
  }
  return found;
}

/** A close block a fix pass appended: its finding's number, the paths the finding's own `location:` names, and the block. */
export interface ClosedFinding {
  finding: number;
  located: string[];
  close: Close;
}

/**
 * What a fix pass left of a round record, read against the record as it was
 * committed before the pass: the close blocks the pass appended, each with
 * its finding's number and places, and the numbers of the findings still open. It
 * throws a `ChainStop` where the record differs from the committed one by
 * more than close blocks, each under a finding that was open, and the blank
 * lines around them, and where the reader refuses a line.
 */
export function fixPassRecord(before: string, after: string): { closes: ClosedFinding[]; open: number[] } {
  const was = readRoundRecord(before);
  const now = readRoundRecord(after);
  const refused = firstRefusal(now, "the round record it left");
  if (refused !== null) throw new ChainStop(refused);
  const wasOpen = new Set(was.findings.filter((finding) => finding.close === null).map((finding) => finding.number));
  const closes = now.findings.flatMap((finding) => (finding.close !== null && wasOpen.has(finding.number) ? [{ finding: finding.number, located: finding.located, close: finding.close }] : []));
  const committed = gfmLines(before);
  const left = gfmLines(after);
  const appended = new Set<number>();
  for (const { close } of closes) for (let index = close.line - 1; index < close.end; index += 1) appended.add(index);
  const around = padding(left, closes.map(({ close }) => close));
  let next = 0;
  for (const [index, line] of left.entries()) {
    if (appended.has(index)) continue;
    if (next < committed.length && committed[next] === line) next += 1;
    else if (!around.has(index)) throw new ChainStop(`the round record it left differs from the committed one at line ${String(index + 1)} by more than a close block`);
  }
  if (next < committed.length) throw new ChainStop(`the round record it left lacks line ${String(next + 1)} of the committed one`);
  return { closes, open: now.findings.filter((finding) => finding.close === null).map((finding) => finding.number) };
}

/**
 * Whether a path a commit changed is a place a `location:` line names, or
 * lies under it, as `under` of
 * `pr-check/skills/code-review/scripts/chain_check.py` reads the two: the
 * place as the record writes it, its trailing `/` dropped. A place written
 * with a `\` names no path git prints with a `/`.
 */
function underPlace(path: string, place: string): boolean {
  const stem = place.replace(/\/+$/u, "");
  return path === stem || path.startsWith(`${stem}/`);
}

/**
 * Holds each `fixed <commit>` a fix pass wrote to the branch: the commit is
 * one the branch's head holds and the round's target does not, so it is a
 * commit of the pass or of an earlier one, which the next round reads, and
 * it changed a path the finding's `location:` or the close block's names,
 * or a path under one, as `verdict_problems` of
 * `pr-check/skills/code-review/scripts/chain_check.py` asks. It throws a
 * `ChainStop` that names the first finding whose commit does not hold.
 */
export async function fixedCommitsHeld(worktree: string, closes: readonly ClosedFinding[], head: string, target: string): Promise<void> {
  for (const { finding, located, close } of closes) {
    // Only a `fixed` verdict names a commit.
    if (close.commit === null) continue;
    const commit = await commitNamed(worktree, close.commit);
    if (commit === null || !(await holdsCommit(worktree, head, commit))) throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and the branch holds no such commit`);
    if (await holdsCommit(worktree, target, commit)) throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and the round's target already held that commit`);
    const places = [...located, ...close.located];
    const changed = await pathsOfCommit(worktree, commit);
    if (!changed.some((path) => places.some((place) => underPlace(path, place)))) {
      throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and that commit changed no path its \`location:\` lines name: a fix that went elsewhere names its path on a \`location:\` line of the close block`);
    }
  }
}

/** What a fix pass that leaves findings open is stopped with. */
export function leftOpen(open: readonly number[]): string {
  return `it left ${open.length === 1 ? "finding" : "findings"} ${listed(open)} open and raised no question`;
}

/** What a second fix pass on one record that leaves findings open is stopped with, whatever it asks: the pass before it left them open too, and its question was decided or answered. */
export function leftOpenAgain(open: readonly number[]): string {
  return `it left ${open.length === 1 ? "finding" : "findings"} ${listed(open)} open, as the fix pass before it on this record did`;
}

// ---------------------------------------------------------------------------
// The chain as the store keeps it.

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isNumberOrNull = (value: unknown): value is number | null => value === null || typeof value === "number";

function isGateRun(value: unknown): value is GateRun {
  return isRecord(value) && typeof value.command === "string" && isNumberOrNull(value.exitCode) && typeof value.output === "boolean";
}

/** A stage as a file holds one: one written before a chain ran a broad gate has no `gate`, and one written before the rename to IADD may hold an earlier kind (`storedKind`). */
type WrittenStage = Omit<ChainStage, "gate" | "kind"> & { kind: string; gate?: GateRun | null };

/** The kinds a build before the rename to IADD stored a stage under, by the kind this build names: `seal` is the stage `inspection`. A map, so a member name of `Object.prototype`, such as `constructor`, names no kind. */
const EARLIER_KINDS: ReadonlyMap<string, ChainStageKind> = new Map<string, ChainStageKind>([["seal", "inspection"]]);

/** The kind of `CHAIN_STAGE_KINDS` a stored value names: one of them, or an earlier kind (`EARLIER_KINDS`); nothing where it names none. The cost ledger reads a stage's kind with it too. */
export function storedKind(value: unknown): ChainStageKind | undefined {
  if (typeof value !== "string") return undefined;
  return CHAIN_STAGE_KINDS.includes(value as ChainStageKind) ? (value as ChainStageKind) : EARLIER_KINDS.get(value);
}

/** The pair of `ROLE_STAGES` a stored value names, as `roleStageOf` reads it, or the inspector's pair where it names the sealer at the seal, as a build before the rename to IADD stored it; nothing where it names none. */
export function storedRoleStage(value: unknown): RoleStage | undefined {
  if (isRecord(value) && value.role === "sealer" && value.stage === "seal") return INSPECTOR;
  return roleStageOf(value);
}

function isChainStage(value: unknown): value is WrittenStage {
  return (
    isRecord(value) &&
    storedKind(value.kind) !== undefined &&
    typeof value.round === "number" &&
    ["working", "finished", "failed"].includes(value.state as string) &&
    isTextOrNull(value.failure) &&
    typeof value.startedAt === "number" &&
    isNumberOrNull(value.endedAt) &&
    isNumberOrNull(value.headlessId) &&
    typeof value.refusals === "number" &&
    (value.gate === undefined || value.gate === null || isGateRun(value.gate))
  );
}

/**
 * A chain as a file holds one: one written before a chain kept the time of
 * its state has no `since`, and its stages are as a file holds them. A build
 * before the seal rested a chain `reviewed` once its broad gate held, with
 * the head it rested at as `reviewedAt`, and wrote that field, null, on
 * every other chain. An earlier build of this release rested a chain
 * `sealed` where it now rests `rested`.
 */
export type WrittenChain = Omit<Chain, "since" | "stages" | "state"> & { state: Chain["state"] | "sealed" | "reviewed"; reviewedAt?: string | null; since?: number; stages: WrittenStage[] };

/** The states a chain's file may hold: this build's, and `sealed` and `reviewed`, which earlier builds wrote. */
const WRITTEN_STATES: readonly string[] = ["running", "parked", "stopped", "rested", "sealed", "reviewed"];

/**
 * Whether a value is a chain as the store writes one, or as an earlier
 * build wrote one: before a chain kept the time of its state, and before
 * the seal. A chain that this guard refused would fail the guard of its
 * whole file, and the store would then hold no repository.
 */
export function isChain(value: unknown): value is WrittenChain {
  return (
    isRecord(value) &&
    WRITTEN_STATES.includes(value.state as string) &&
    typeof value.says === "string" &&
    (value.reviewedAt === undefined || isTextOrNull(value.reviewedAt)) &&
    Array.isArray(value.stages) &&
    value.stages.every(isChainStage) &&
    (value.since === undefined || typeof value.since === "number")
  );
}

/**
 * Only the fields of a chain, each stage a copy, with no run of a broad
 * gate where it was written with none. A chain written with no `since`
 * takes the end of its newest stage, the start of that stage where it did
 * not end, and 0 where it holds no stage. `atEnd` is kept where it is true,
 * `waits` where it is `request`, and a stage's `pid` where it is a whole
 * number above 0, and any other value of each is read as none. A chain an
 * earlier build stored
 * `reviewed` or `sealed` is no chain of this build, and is read as none.
 * `reviewed` said that nothing was owed, and an inspection now is. `sealed`
 * said that the branch was sealed, and stayed so after a later commit lapsed
 * that inspection, which `WorkItem.inspection` now says from the branch's
 * head. The next
 * start reads the step owed from the records.
 */
export function chainOf(chain: WrittenChain): Chain | null {
  if (chain.state === "reviewed" || chain.state === "sealed") return null;
  const newest = chain.stages.at(-1);
  return {
    state: chain.state,
    says: chain.says,
    stages: chain.stages.map(({ kind, round, state, failure, startedAt, endedAt, headlessId, refusals, gate, pid }) => ({ kind: storedKind(kind) as ChainStageKind, round, state, failure, startedAt, endedAt, headlessId, refusals, gate: gate ? { command: gate.command, exitCode: gate.exitCode, output: gate.output } : null, ...(Number.isSafeInteger(pid) && (pid as number) > 0 ? { pid } : {}) })),
    since: chain.since ?? newest?.endedAt ?? newest?.startedAt ?? 0,
    ...(chain.atEnd === true ? { atEnd: true } : {}),
    ...(chain.waits === "request" ? { waits: "request" } : {}),
  };
}

/** Why a stage that was working when the daemon ended failed. */
export const DAEMON_ENDED = "the daemon ended while the stage ran";

/** The months as `ps -o lstart=` names them under the C locale. */
const PS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** How long after a stage's start its process may start: the session's adapter finds its agent and its sandbox's commands before it starts the agent's process. */
export const CUT_START_WITHIN_MS = 60_000;

/**
 * Whether the process a cut stage stored the id of is that stage's own, read
 * from what `ps -o lstart= -p <pid>` printed under the C locale: the start
 * of the process with that id, in local time to the second, such as
 * `Tue Dec  1 10:23:45 2026`, or null where ps exited naming no process. It
 * is where the start is no earlier than the second the stage started in, by
 * the daemon's clock in milliseconds (`ChainStage.startedAt`), and no later
 * than `CUT_START_WITHIN_MS` after it: a process that started before the
 * stage, or long after it, holds an id the system gave again, as it does
 * to every process after a restart of the machine, and is another's. A
 * start ps printed in another form, or no start at all, is read as the
 * stage's, so a process whose start cannot be read is ended rather than
 * left to run beside the stage started again.
 */
export function cutStageRuns(printed: string | null, startedAt: number): boolean {
  if (printed === null) return false;
  const match = /^[A-Z][a-z]{2} ([A-Z][a-z]{2}) +(\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (\d{4})$/u.exec(printed.trim());
  const month = match === null ? -1 : PS_MONTHS.indexOf(match[1] ?? "");
  if (match === null || month < 0) return true;
  const [day = 0, hours = 0, minutes = 0, seconds = 0, year = 0] = match.slice(2).map(Number);
  const started = new Date(year, month, day, hours, minutes, seconds).getTime();
  return started >= Math.floor(startedAt / 1000) * 1000 && started <= startedAt + CUT_START_WITHIN_MS;
}

/**
 * A chain as the store reads it at the daemon's start: only the fields of a
 * chain, each stage naming no headless session, since the next daemon gives
 * that session's id to another. A chain an earlier build stored `reviewed`
 * or `sealed` is read as none (`chainOf`). A chain stored `running` is read as
 * `stopped`: its stage's session ended with the daemon that started it, or
 * goes on with no reader. Its sentence says that the daemon
 * ended while the stage ran, the stage that was working is `failed` and
 * keeps its process id, and
 * the chain is stopped since `now`, the clock of the daemon that reads it:
 * nothing holds when the daemon before it ended. The store names each such
 * work item (`RepositoryStore#cutAtLoad`), and the daemon ends the stage's
 * process where it still runs and starts the chain again (`Daemon#resumeCut`).
 */
export function chainRead(chain: WrittenChain | null | undefined, now: number): Chain | null {
  const copy = chain === undefined || chain === null ? null : chainOf(chain);
  if (copy === null) return null;
  const stages = copy.stages.map((stage): ChainStage => ({ ...stage, headlessId: null }));
  const read: Chain = { ...copy, stages };
  if (read.state !== "running") return read;
  const working = stages.find((stage) => stage.state === "working");
  if (working !== undefined) Object.assign(working, { state: "failed", failure: DAEMON_ENDED });
  return { ...read, state: "stopped", since: now, says: working === undefined ? "The daemon ended while the chain ran." : `The daemon ended while ${stageName(working.kind, working.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase())} ran.` };
}
