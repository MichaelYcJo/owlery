import { execFile } from "node:child_process";
import { timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, relative } from "node:path";
import { WebSocketServer, type WebSocket } from "ws";
import { TerminalSession } from "./pty";
import { isKeepAwakeChoice } from "../shared/keep-awake";
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type StageModels, type StageName, isModelChoice, isStageName } from "../shared/stage-models";
import { type Account, type AccountRefresh, accountFor, type Cap, type Chain, type ChainStage, type ChainStageKind, type Changes, type ClientMessage, type CommitInfo, type CommitMark, type Decision, type DecisionKind, type GateRun, type HeadlessInfo, type KeepAwake, type LedgerEntry, type LeftStep, losesWork, type Machine, type MachineReading, PANE_NAME_CHARS, type PaneKind, type PaneKindInfo, type PaneStage, type PlanDisk, type PullRequest, type Question, type Recorded, type RecordsPlace, type Repository, type RoleStage, type RouteChoice, PERSON_MERGES_DEFAULT, isRouteChoice, matchesBranch, mergesInto, unreadPattern, type Running, type Inspection, type TakenWork, type BackRecords, type ServerMessage, type SessionInfo, SYSTEM_DEFAULT_ID, SYSTEM_DEFAULT_NAME, TAB_COLOURS, type TabColour, UNAUTHORIZED, type Unread, type Usage, type WordOwed, type WorkItem, type WorkItemIssue, type WorkItemRoute, type WorktreeSetup, DESTINATION_LABELS, JUDGED_LABEL, ROLE_STAGES, ROUTE_OPTIONS } from "../shared/protocol";
import { composeBack } from "../shared/inspection-sheet";
import type { AccountLogins, LoginStatus, RoleAdapter, RoleEvent, RoleFeature, RoleRun } from "./adapters/adapter";
import { agentEventFor, agentSaid, isInterruptionEntry } from "./agent-events";
import { agentStateAfter } from "./agent-state";
import { OutputBuffer } from "./buffer";
import { NOTHING_RECORDED, readChainRecords } from "./chain-records";
import {
  type Ask,
  BASE_NAMED_IN_A_PANE,
  BASE_RECORDED,
  type ChainBase,
  CHAIN_STAGES_KEPT,
  ChainStop,
  GATE_AGAIN_SAYS,
  GATE_STOPPED_BEFORE_START,
  GATE_WAITS_SAYS,
  OPEN_PULL_REQUEST,
  ORCHESTRATOR,
  PARKED_SAYS,
  READING_SAYS,
  ROUTE_NOT_OWED_SAYS,
  ROUNDS_CEILING,
  INSPECTOR,
  INSPECTION_RULING_SUBJECT,
  ROUTING_TRAILER,
  EARLIER_ROUTING_TRAILER,
  UNDECIDED_CEILING,
  type RefusedCall,
  type StagePrompt,
  type StageRefusals,
  StageStopped,
  type Standing,
  type Step,
  baseOf,
  ceilingSays,
  chainStoppedSays,
  ENV_HEAVY,
  envDecided,
  envEdits,
  stageName,
  cutNotResumedSays,
  cutStageRuns,
  DAEMON_ENDED,
  convergenceDecided,
  convergenceOf,
  convergencePrompt,
  type Fold,
  foldDecided,
  foldOf,
  foldPrompt,
  earlierRunSays,
  endedWith,
  gateBefore,
  gateNotRunSays,
  withGateInput,
  inFolder,
  leftOpen,
  leftOpenAgain,
  mergeOwed,
  notConvergingSays,
  notResumedSays,
  notRestartedSays,
  passedBefore,
  heavyUnreadSays,
  ignoredSentSays,
  leftStepsOf,
  undecidedCeilingSays,
  promptText,
  pullRequestCarriesSays,
  pullRequestOpenSays,
  pullRequestOwed,
  recordedBase,
  roundBase,
  rulingPrompt,
  rulingsOf,
  runningSays,
  clearedSays,
  dayOf,
  type OrchestratorRoute,
  routeHistory,
  routeJudgedSays,
  routeJudgmentOf,
  reviewedSays,
  DESIGN_FILE,
  FRAME_FOLDER,
  framedSays,
  paneWorksSays,
  unplannedSays,
  type RouteAnswer,
  standingOf,
  stepOwed,
  stoppedSays,
  twiceFailedWhy,
  undecidedAsk,
  takenWorkSays,
  whyNoBase,
  whyTookUnmerged,
  withheldSays,
  type BatchRoute,
  rerouted,
  routeChoiceOf,
  changedInView,
  viewWords,
  ROUTE_CHANGE_SUBJECT,
} from "./chain";
import { type BatchItem, type RequestBatch, holdsBatch, openInBatch, requestBatch } from "../shared/batch";
import { RECORD_FILE, ROUTING_FILE, type DecisionRecord, type RouteRows, holdsWords, type OwedWords, owedWords, readDecisionRecord, routeRows, routeUnread, withAnswer, withBranch, withDecision, withReversal, withStep, withStepTaken, workItemDirectories, workItemDirectory, writeRecord, ModelsRowRefusal, chosenModels, withModels } from "./decision-record";
import { GATE_LIMIT_MS, GATE_OUTPUT_CHARS, GATE_OUTPUT_FOLDER, type GateProcess, gateEnvironment, loginPath, outputCut, runListing, startGate } from "./gate";
import { GITHUB_LIMIT_MS, type GitHubCli, PR_POLL_MS, PR_REST_POLL_MS, type Viewed, bodyRecords, createPullRequest, editPullRequest, findOnPath, ghEnvironment, mergePullRequest, openPullRequests, pullRequestBody, pullRequestTitle, pushBranch, pushTarget, inspectionSection, repositoryFacts, viewPullRequest, withBackSection, withInspectionSection } from "./github";
import { setupPaneCommand, shellQuote, withoutPaneVariables } from "./hooks";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { type PickedIssue, listIssues, readIssue, readPickedIssue, searchIssues } from "./issues";
import { type HoldAwake, KeepAwakeStore, type WakeDisplay, wantsAwake } from "./keep-awake";
import { type RouteModels, type Rung, StageModelsStore, modelFor, modelRecord, noChoiceSays, noStageSays, routedModels, stageModelsOf, stagesInForce } from "./stage-models";
import { type Workflow, loadWorkflow, stageFor } from "./workflow";
import { LastLook } from "./last-look";
import { addHeavyRun, heavyRan, readHeavyRuns, watchMemory } from "./heavy-runs";
import { BROAD_GATE_NAME, LOAD_EVERY_MS, MachineTurns, NO_READING_LIMIT } from "./machine-turns";
import { type GivenTurn, type HeavyRunTaken, type RouteLine, type RouteReply, type StageLine, type TurnGiver, turnGiver } from "./turn-socket";
import { placesFree, type QueueRank, queueOrder } from "./agent-queue";
import { AgentMemoryStore, CAPS, LimitsStore, type MachineReader } from "./machine";
import { agentsProposal, capRefusal, CHARS_PER_LINE, heavyProposal, KEEP_FREE_BYTES, panesProposal, SCROLLBACK_DEFAULT, worktreesProposal } from "../shared/machine";
import { AccountStore, type StoredAccount } from "./accounts";
import { Ledger } from "./ledger";
import { RecordTimes } from "./record-times";
import { onOwlChain, planRecords, readRecordsPlace, rootOf, setUpRecords } from "./records-place";
import { earlierRecordsSays, earlierRootOf, migrateRecords, planMigration } from "./records-migration";
import { type Held, RepositoryStore, setAsideNotice, type StoredRepository, type StoredWorkItem } from "./repositories";
import { writeRecordFile } from "./record-writer";
import { SessionLogWatch } from "./session-log";
import { type InTurn, type Lists, type Place, type RecordChange, buildStage, commitRecords, declaredDirectory, fixPassStage, frameStage, gateOwed, recordBuild, recordFixPass, recordFrame, recordGate, recordIssue, recordNoBatch, recordRound, recordRouteJudgment, recordVerdict, reframeStage, roundStage, routeStage, inspectionStage } from "./stage-records";
import { repositoryFileText } from "./repository-file";
import { grantOf, verdictOn } from "./role-grants";
import type { Verdict } from "./inspection-records";
import { noBackRecords, backRecords, commitMarks } from "./inspection-sheet-records";
import { refusedAt, routeAt, workItemInspection } from "./inspection-state";
import type { StopCounts } from "./stop-record";
import { writeWholeFile } from "./whole-file";
import { INCLUDE_FILE, PANE_ENDED, SETUP_FILE, beginSetup, endedSetup, readSetup, signalEnded } from "./worktree-setup";
import { BaseFetches, type BaseReads, type Worktree, baseDistance, blobAt, branchChanges, branchCommits, branchHead, branchName, type BranchAsk, type BranchRead, type CommitBounds, commitNamed, commitPaths, createWorktree, fileAt, gitFolderOf, headCounts, ignoredEnvFiles, ignoredSent, headStands, makeBranch, newCommits, planBranchMaking, planBranchRename, planWorktree, readBranches, readLoss, readsAt, removeBranch, removeWorktree, renameBranch, repositoryOf, type Stands, standsAt, takenWork, uncommittedPaths, whyNoCommit, whyNoCommitFrom, worktreeHead, worktreesRoot } from "./worktrees";

/** How much of a state's text the daemon keeps, of each text it writes into a work item's record, and of a lapsed inspection's sentence it sends. */
const STATE_TEXT_CHARS = 2000;

/** The text of a session's state where the person interrupted its turn. */
const INTERRUPTED_TEXT = "The turn was interrupted, and the agent waits for what to do next.";

/** Why a chain does not start on a work item with no branch yet, and why one stops where it meets one: a chain's records are committed on the work item's branch. */
const NO_BRANCH_FOR_CHAIN = "The work item has no branch yet. Owlery makes one at the first commit in its worktree, or when it is renamed.";

/**
 * The patterns of the branches the person merges as a `setRepository` sets
 * them: null, an empty list and a list of blank patterns alike for none,
 * which reads as the repository's default branch alone, and otherwise each
 * pattern without the white space at its ends, the blank ones and a pattern
 * written twice left out. Absent leaves the setting as it is. A list that
 * holds a pattern `unreadPattern` names is refused with a sentence that names
 * each such pattern, which the settings dialog shows, and changes nothing.
 * Anything else is refused.
 */
function personMergesSetting(value: unknown): string[] | null | undefined {
  if (value === undefined || value === null) return value;
  if (!Array.isArray(value) || !value.every((pattern) => typeof pattern === "string")) throw new Error("the branches you merge are a list of patterns, each a text");
  const patterns = [...new Set(value.map((pattern: string) => pattern.trim()).filter((pattern) => pattern !== ""))];
  const unread = patterns.filter(unreadPattern);
  if (unread.length > 0) throw new Error(`Owlery does not read ${unread.join(", ")}: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed.`);
  return patterns.length === 0 ? null : patterns;
}

/** Why no chain runs for a work item whose person chose the direct route, in the "New work item" form, in a Claude Code pane or in the work item's view, where no directory of the records names its branch. */
export const DIRECT_NO_CHAIN = "The work item's route makes no IADD records, so no chain runs for it.";

/**
 * Whether two readings of a routing hold the same route, as the work item's
 * view tells a change that changes nothing: the same `Review`, `Inspection`
 * and `Destination` rows, the same `Merge` row where the run opens the pull
 * request, and either no `route` block in both or, in both, a block that
 * waits for the orchestrator's judgment. A judged block is never the same
 * as the one a change to a route left to the orchestrator writes, which
 * asks the judgment again. A routing that does not read holds no route.
 */
function sameRoute(before: RouteRows | null, after: RouteRows | null): boolean {
  if (before === null || after === null) return false;
  const left = (rows: RouteRows): "none" | "unjudged" | "judged" => (rows.left === null ? "none" : rows.left.judged === null ? "unjudged" : "judged");
  return before.review === after.review && before.inspection === after.inspection && before.destination === after.destination && (before.destination !== OPEN_PULL_REQUEST || before.merge === after.merge) && left(before) !== "judged" && left(before) === left(after);
}

/** Why the writer of a route's rows refused the person's change of a work item's route in its view (`chain.ts#changedInView`), for the work item's directory in its worktree, with the writer's reason. */
function cannotTakeSays(worktree: string, directory: string, error: unknown): string {
  return `${relative(worktree, directory)}/${ROUTING_FILE} cannot take the change: ${(error instanceof Error ? error.message : String(error)).replace(/[.\s]+$/u, "")}.`;
}

/** Why no chain starts for a work item whose record holds an open question of its batch. */
export const BATCH_WAITS = "The work item waits for the answers of its batch, on the question screen.";

/** Why an `answerQuestions` does not answer a question of the batch. */
function inBatchSays(questionId: number): string {
  return `Question ${String(questionId)} is asked in the batch, and is answered with the rest of its request on the question screen.`;
}

/** Names in prose: joined by commas, with "and", or the word given, before the last. */
function joinedWithAnd(names: readonly string[], last = "and"): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${last} ${names[names.length - 1] ?? ""}`;
}

/** What an `answerBatch` of another shape is refused with. */
const BATCH_SHAPE = "an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch";

/** Why a person's word, a reversal, an answer or a step marked taken, is refused for a work item with no branch yet: it is committed on the work item's branch, and no routing names a directory of one. */
const NO_BRANCH_TO_WRITE = "Nothing was written: the work item has no branch yet.";

/** The branch a delete of the work item removes: its branch where Owlery made it, and none where it has none or its branch is one Owlery did not make, which stays. */
function removedBranch(item: Pick<StoredWorkItem, "branch" | "ownsBranch">): string | null {
  return item.ownsBranch ? item.branch : null;
}

/** Why a session of a role that writes the frame does not start: its file tools would have no folder to write in. A clause with no capital and no full stop, as a chain's stop and a refused start both take one. */
const NO_FRAME_FOLDER = "the framer writes only in the frame/ folder of the work item's directory, and the worktree holds no directory whose routing.md names the work item's branch";

/** The branch a chain's stage commits on. It throws a `ChainStop` with `NO_BRANCH_FOR_CHAIN` where the work item has none, which stops the chain. */
function chainBranch(item: Pick<StoredWorkItem, "branch">): string {
  if (item.branch === null) throw new ChainStop(NO_BRANCH_FOR_CHAIN);
  return item.branch;
}

/** The reads of a work item's chain's base at one head (`worktrees.ts#readsAt`), which take the commit of the stored base branch from where the worktree stands, where that read gave one. */
function baseReads(item: Pick<StoredWorkItem, "worktree" | "baseBranch">, stands: Stands | null): BaseReads {
  const { worktree, baseBranch } = item;
  return readsAt(worktree, baseBranch === null || stands === null || stands.base === null ? undefined : { name: baseBranch, commit: stands.base });
}

/** The first `STATE_TEXT_CHARS` characters of a text, less a half of a character the cut would leave at its end. */
function cutText<T extends string | null>(text: T): T | string {
  if (text === null || text.length <= STATE_TEXT_CHARS) return text;
  const last = text.charCodeAt(STATE_TEXT_CHARS - 1);
  // A character outside the basic plane is two of a string's, and the first of the two alone is no character.
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? STATE_TEXT_CHARS - 1 : STATE_TEXT_CHARS);
}

/** The setup command a creation or a run again carries, the one its client showed the person: none where it carries no text, so no command runs that nobody was shown. */
function shownCommand(message: { setupCommand?: unknown }): string | null {
  return typeof message.setupCommand === "string" ? message.setupCommand : null;
}

/**
 * Refuses the fields that name a work item, in a creation and in a plan, where
 * they are not the protocol's. An empty title is one of the protocol's. A
 * repository folder that is not absolute, the empty one among them, is
 * refused: git would answer for it from the folder the daemon itself runs in.
 * The path's text alone is read, as a POSIX path.
 */
function checkNaming(message: { repo: unknown; title: unknown; name?: unknown }): void {
  if (typeof message.repo !== "string" || typeof message.title !== "string") throw new Error("a work item needs a repository folder and a title");
  checkFolder(message.repo);
  if (message.name !== undefined && typeof message.name !== "string") throw new Error("a work item's name, where one is sent, is a string");
}

/**
 * Removes what a creation from issue `number` made, once a later step of it
 * failed: the worktree, with every file the creation wrote there, and then
 * `owned`, the branch the creation made, where it made one, since git deletes
 * no branch a worktree has checked out. An undo that fails is logged, and the
 * failure that called it is what the creation answers.
 */
async function undoCreation(place: Worktree, owned: string | null, number: number): Promise<void> {
  try {
    await removeWorktree(place.repo, place.worktree, true);
    if (owned !== null) await removeBranch(place.repo, owned);
  } catch (undo) {
    console.error(`the creation from issue #${String(number)} was not undone: ${undo instanceof Error ? undo.message : String(undo)}`);
  }
}

/** Refuses a repository folder that is no whole path from /, as `checkNaming` does, for a creation of several issues, which reads no title and no name. */
function checkFolder(repo: unknown): void {
  if (typeof repo !== "string") throw new Error("a work item needs a repository folder");
  if (!isAbsolute(repo)) throw new Error(`the repository folder has to be a whole path from /, and ${JSON.stringify(repo)} is not`);
}

/**
 * The issues a creation names, in the order the person picked them, and none
 * where it names none. It refuses, before anything is made, a value that is
 * no list, a number that is no whole number from 1, and an issue named twice.
 */
function issuesOf(message: { issues?: unknown }): number[] {
  const { issues } = message;
  if (issues === undefined) return [];
  if (!Array.isArray(issues)) throw new Error(`a work item starts from issues named by their numbers, and ${JSON.stringify(issues)} names none`);
  const numbers: number[] = [];
  for (const number of issues as unknown[]) {
    if (!(typeof number === "number" && Number.isSafeInteger(number) && number > 0)) throw new Error(`a work item starts from an issue by its number, and ${JSON.stringify(number)} is none`);
    if (numbers.includes(number)) throw new Error(`issue #${String(number)} is named twice, so no work item was created`);
    numbers.push(number);
  }
  return numbers;
}

/**
 * Whether a creation of one issue hands it over, with no pane, as a creation
 * of two issues or more does (`createWorkItem`'s `handOver`): true where it
 * says so, false where it says nothing. It refuses, before anything is made,
 * any other value, and a hand-over of `numbers` that names no issue.
 */
function handsOver(message: { handOver?: unknown }, numbers: readonly number[]): boolean {
  const { handOver } = message;
  if (handOver === undefined) return false;
  if (handOver !== true) throw new Error(`a creation hands its issues over with true, and ${JSON.stringify(handOver)} is not it, so no work item was created`);
  if (numbers.length === 0) throw new Error("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
  return true;
}

/** How long a pane's silent start lasts where the options name no time. */
const SILENT_START_MS = 10_000;

/**
 * How long the daemon waits for the processes of the panes it ended to exit,
 * where the options name no time. A shell exits well inside it: the case
 * that removes a repository with a running `/bin/sh` pane is answered in
 * less than two seconds, which it asserts. A person who confirmed a dialog
 * waits on the answer, so the wait is no longer than this. The same wait
 * holds for the headless runs that were stopped. Claude Code 2.1.330 run
 * headless exited 389 ms after the signal while it waited for its first
 * message (probed 2026-11-21), and the adapter kills a CLI that has not
 * exited 2 seconds after the signal. Its exit during a turn was not measured.
 */
const END_WAIT_MS = 3000;

/** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end, and then again after `SIGKILL`, where the options name no time (`Daemon#resumeCut`). */
const CUT_WAIT_MS = 10_000;

/** How often the daemon asks whether a cut stage's process group has ended. */
const CUT_POLL_MS = 50;

/** A stage with no process id: one whose process has ended, or is another's. */
function withoutPid(stage: ChainStage): ChainStage {
  const { pid: _pid, ...rest } = stage;
  return rest;
}

/** The pair of `ROLE_STAGES` each kind of a chain's stage runs, the broad gate's own, or undefined for the pull request stage, which no ledger entry names: what a cut stage's entry names (`Daemon#resumeCut`). */
const LEDGER_STAGES: Record<ChainStageKind, LedgerEntry["stage"] | undefined> = {
  route: { role: "orchestrator", stage: "judgment" },
  frame: { role: "framer", stage: "frame" },
  build: { role: "crafter", stage: "build" },
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  judgment: { role: "orchestrator", stage: "judgment" },
  ruling: { role: "orchestrator", stage: "judgment" },
  gate: { role: null, stage: "gate" },
  inspection: { role: "inspector", stage: "inspection" },
  "pull-request": undefined,
};

/** How long a headless session may work, from its start, before the daemon stops it, where the options name no time. */
export const HEADLESS_LIMIT_MS = 60 * 60_000;

/** How long a refresh of an account's usage may run, from its start, before the daemon stops it, where the options name no time. */
export const REFRESH_LIMIT_MS = 60_000;

/** What the session of a refresh is given: a prompt that asks for nothing, since only the limit values its stream hands over are read. */
export const REFRESH_PROMPT = "Reply with the single word OK.";

/** How many of the headless sessions that ended the daemon keeps, where the options name no number. */
export const HEADLESS_KEPT = 50;

/** The folder of the run folder that holds a scratch folder for each headless session whose commands write in one, named by the session's id. */
const SCRATCH_FOLDER = "scratch";

/**
 * The prompt the adapter is given for a session whose commands write in the
 * scratch folder `folder`: the session's own, then one paragraph that names
 * the folder and says, by the place the role's grant gives its commands,
 * what goes there: for `scratch`, that the system refuses a write to the
 * worktree, and for `worktree`, that the commands also write the worktree
 * and its repository's git folder. The paragraph then says that a command
 * binds a Unix socket in that folder alone, and that a test that binds one
 * runs with `TMPDIR` set to it, quoted for a POSIX shell
 * (`hooks.ts#shellQuote`), because Claude Code sets each command's
 * `TMPDIR` to its own temporary folder whatever the launch's environment
 * holds; and last that the folder goes with the session. The chain's
 * prompts name no such place, because the folder is made only when the
 * session starts, after the prompt was built.
 */
function withScratch(prompt: string, folder: string, place: "worktree" | "scratch"): string {
  const what = place === "worktree" ? "Your commands write there as well as in the worktree and its repository's git folder: put a probe and what it prints in it." : "Write with your commands only there: put a clone, a probe and what they print in it, since the system refuses a write to the worktree.";
  return `${prompt.replace(/\n+$/u, "")}\n\nYour scratch folder is \`${folder}\`, made new for this session. ${what} A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR=${shellQuote(folder)} <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`;
}

/** How long the daemon's close waits for the commits under way in the worktrees before it ends each one that still runs, where the options name no time. */
export const COMMIT_CLOSE_WAIT_MS = 3000;

/** How often the pass over the person's words that no commit holds turns while a work item owes one, where the options name no time. */
export const WORD_PASS_MS = 3000;

/** How long after a failed try to commit a word of the person's the daemon tries again, where the options name no time. Each further failure doubles the wait, to `WORD_RETRY_MAX_MS` at most. */
export const WORD_RETRY_MS = 60_000;

/** The longest wait between two tries to commit a word of the person's. */
export const WORD_RETRY_MAX_MS = 60 * 60_000;

/** The subject of the commit of the person's words a record owes: one reversal alone names its decision, answers alone are the answers, with the work item's routing where the commit holds it too, one step taken alone names its step, and anything else is the person's word. The routing is named, and not a route the person chose, since the commit carries it wherever it differs from HEAD (`Daemon#routingOwed`): after a route answer, after a person's own edit of its rows, and after a rename whose commit of the `Branch` row failed. */
function wordSubject({ reversed, answered, taken }: OwedWords, routed = false): string {
  const [only] = reversed;
  const [step] = taken;
  if (answered.length === 0 && taken.length === 0 && reversed.length === 1 && only !== undefined && !routed) return `chore: record the person's reversal of decision ${String(only)}`;
  if (reversed.length === 0 && taken.length === 0) return routed ? "chore: record the person's answers and the work item's routing" : "chore: record the person's answers";
  if (reversed.length === 0 && answered.length === 0 && taken.length === 1 && step !== undefined && !routed) return `chore: record that the person took step ${String(step)}`;
  return "chore: record the person's word";
}

/** How many words of the person's a reading of a record owes. */
function owedCount({ reversed, answered, taken }: OwedWords): number {
  return reversed.length + answered.length + taken.length;
}

/** Why a commit failed, as the second half of a sentence: the first line that is not empty of what it said, cut at `STATE_TEXT_CHARS`, without the periods and the colon at its end. */
function failedWhy(said: string): string {
  const line = said.split("\n").map((each) => each.trim()).find((each) => each !== "") ?? "git said nothing";
  return cutText(line).replace(/[.:]+$/u, "");
}

/** A folder's real path, or the path as given where it does not stand. */
function realPathOf(folder: string): string {
  try {
    return realpathSync(folder);
  } catch {
    return folder;
  }
}

const isIds = (value: unknown): value is number[] => Array.isArray(value) && value.every((id) => typeof id === "number");
const isRunning = (value: unknown): value is Running => typeof value === "object" && value !== null && isIds((value as Running).panes) && isIds((value as Running).headless);
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
/** What a removal carries where the person chose to delete the repository's work items from disk: the stamp of each one's loss, by the work item's id, and whether the deletes are forced. */
const isDeletion = (value: unknown): value is { stamps: Record<number, unknown>; force: boolean } => {
  const { stamps, force } = (typeof value === "object" && value !== null ? value : {}) as { stamps?: unknown; force?: unknown };
  return typeof stamps === "object" && stamps !== null && typeof force === "boolean";
};

/** How many characters a text holds as a person counts them: an emoji of several code points is one. */
function characters(text: string): number {
  return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length;
}

/** The kinds of a decision. */
const DECISION_KINDS: readonly DecisionKind[] = ["route", "default", "scope", "answered", "chosen", "fold", "local"];

/** Who a decision of the kind `local` names as having made it: Owlery's own read of the worktree, and no role's. */
const OWLERY_DECIDES = "owlery";

/** The grounds of a decision of the kind `local`. */
const ENV_GROUNDS = "Owlery read the hash of each ignored `.env` file of the worktree before the stage and after it.";

/** What the daemon holds of one read of a work item's record and of its records of the chain, as a client is sent it. */
interface RecordRead {
  decisions: Decision[];
  questions: Question[];
  /** The grounds of the record's `batch: none` block, which the lists carry only where it reads (`WorkItem.noBatch`). */
  noBatch?: string;
  steps: LeftStep[];
  unread: Unread[];
  issue: WorkItemIssue | null;
  recorded: Recorded;
}

/** What the daemon last read of the person's words in a work item's record that no commit holds: the record's text and the branch's head it asked git at, and what was owed there. */
interface OwedRead {
  text: string;
  head: string | null;
  words: OwedWords;
}

/** The failed tries to commit a work item's owed words: how many failed one after another, what the last said, as the log holds it and as the lists carry it, when the next is due, by the daemon's clock, and the record's text and the branch's head the last one was made at. */
interface WordTries {
  failures: number;
  said: string;
  why: string;
  due: number;
  text: string;
  head: string | null;
}

/** What the records say for the inspection sheet as a client is sent it: each string cut at `STATE_TEXT_CHARS`. */
function backRecordsOf(records: BackRecords): BackRecords {
  const { record, lapsedBy } = records;
  return {
    head: records.head,
    record: record === null ? null : { ...record, commit: cutText(record.commit), branch: cutText(record.branch), base: cutText(record.base), item: cutText(record.item), gate: cutText(record.gate), builtBy: record.builtBy.map(cutText), inspectedBy: cutText(record.inspectedBy), model: cutText(record.model), rules: cutText(record.rules) },
    lapsedBy: lapsedBy === null ? null : { commit: lapsedBy.commit, subject: cutText(lapsedBy.subject) },
    rounds: records.rounds.map((round) => ({
      ...round,
      findings: round.findings.map((finding) => ({
        ...finding,
        says: cutText(finding.says),
        severity: cutText(finding.severity),
        places: finding.places.map(({ path, lines }) => ({ path: cutText(path), lines: cutText(lines) })),
        close: finding.close === null ? null : { ...finding.close, home: cutText(finding.close.home), answer: cutText(finding.close.answer) },
      })),
    })),
    refusals: records.refusals,
    unreadRefusals: records.unreadRefusals,
    left: records.left.map((stage) => ({ ...stage, paths: stage.paths.map(cutText), read: cutText(stage.read) })),
  };
}

/** The commit a work item's records are read at for its inspection sheet: its branch's head, or its worktree's `HEAD` for a work item with no branch yet. It throws the sentence that names the head it cannot read. */
async function recordsHead({ item, repository }: Held): Promise<string> {
  // A work item with no branch yet is read at its worktree's `HEAD`, and no routing names its directory, so it holds no records of an inspection.
  const head = item.branch === null ? await worktreeHead(item.worktree).catch(() => null) : await branchHead(repository.folder, item.branch);
  if (head === null) throw new Error(item.branch === null ? `Owlery cannot read the head of the worktree ${item.worktree}.` : `Owlery cannot read the head of the branch ${item.branch}.`);
  return head;
}

/** Whether a client's path names a place inside a work item's directory: a path from the directory with no empty start, so not from the disk's top, and no `..` part. */
function insideDirectory(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !isAbsolute(path) && !path.split(/[\\/]/u).includes("..");
}

/** What the records say of the chain as a client is sent it: a verdict's reason or question cut at `STATE_TEXT_CHARS`. */
function recordedOf(recorded: Recorded): Recorded {
  const { verdict } = recorded;
  return verdict === null ? recorded : { ...recorded, verdict: { ...verdict, says: cutText(verdict.says) } };
}

/** What a work item holds of its records where its worktree holds none. */
const NO_RECORD: RecordRead = { decisions: [], questions: [], steps: [], unread: [], issue: null, recorded: NOTHING_RECORDED };

export interface PaneCommand {
  command: string;
  args: string[];
  env: Record<string, string>;
}

/** What a pane's command is made from, beside its kind and its id: whether the pane starts on the latest conversation of its folder, the folder it opens in, which is its work item's worktree, the base the work item's chain reads the branch against, as round 1's target would name it (`chain.ts#roundBase`), or null where the work item records none, and the config folder of the pane's account, or null where the account has none, as System default has none. */
export interface PaneStart {
  continueLatest: boolean;
  folder: string;
  base: string | null;
  accountDir: string | null;
  /** The id of the conversation a pane resumes, given only where a pane's account is changed and its hook events carried one. */
  resume?: string;
  /** The person's answer on the work item's route, in the "New work item" form or the work item's view or, with `in` `pane`, in a Claude Code pane, with the day it was given on the person's clock, `YYYY-MM-DD`, or null where the work item stores none (`paneRoute`). Absent where the start names no work item's route at all, which reads as null. */
  route?: (RouteChoice & { answered: string; in?: "pane" }) | null;
  /** The issue the work item was made from and the path of its record, `issue.md`, relative to the worktree the pane opens in (`paneIssue`). Present only where the daemon's last read of the record named an issue, so the start of a work item with no issue holds no such field. */
  issueRecord?: { number: number; path: string };
}

export interface DaemonOptions {
  token: string;
  /** The kinds of pane a client may open, as `ready` offers them. */
  paneKinds: readonly PaneKindInfo[];
  /** The command of a new pane of that kind, given the pane's id and what its start holds. */
  commandFor: (kind: PaneKind, id: number, start: PaneStart) => PaneCommand;
  /** The command of a setup pane, given the command a repository's `.worktreesetup` holds and the pane's id; `setupPaneCommand` of the daemon's environment when absent. */
  setupCommandFor?: (command: string, id: number) => PaneCommand;
  /** The adapter every headless session is started through. */
  roleAdapter: RoleAdapter;
  /** Where the repositories and their work items are kept, in `repositories.json`, the accounts, in `accounts.json`, the last look, in `last-look.json`, the choice of when to keep the Mac awake, in `keep-awake.json`, the person's default model of each stage, in `stage-models.json`, the caps a person set on the machine, in `limits.json`, the times the daemon first read each block of a work item's record at, in `record-times.json`, the cost ledger, in `ledger.jsonl`, what each work item's newest broad gate printed, in `gate-output/`, and what each heavy command took, in `heavy-runs.jsonl`, and the scratch folder of each headless session whose commands write in one, in `scratch/`; without it the first nine are in memory alone, no heavy command's run is kept, and each scratch folder is made under the system's temporary folder. */
  runDir?: string;
  /** The load average of the last minute, read at each call, or null where none is read. A daemon given none reads no load, and reads no broad gate's run as over the machine's load by its load. */
  load?: () => number | null;
  /** The machine's cores, which a load is compared with. A daemon given none reads no run as over the machine's load by its load, and a second run waits for no load. */
  cores?: number;
  /** How long a second run of a broad gate waits, at most, for the load to come to the cores or under, and how often it reads the load meanwhile; `CALM_WAIT_MS` and `LOAD_EVERY_MS` of `machine-turns.ts` when absent. */
  calm?: { waitMs: number; pollMs: number };
  /** How often the daemon reads the load while a heavy command holds or waits for a turn; `LOAD_EVERY_MS` when absent. */
  loadEveryMs?: number;
  /** How the daemon holds the Mac awake. A daemon given none holds nothing, sends no `keepAwake` and takes no choice. */
  holdAwake?: HoldAwake;
  /** The role bundle whose workflow names each stage's model, read at each launch and at each `ready`. A daemon given none reads no workflow: it launches a stage with no default with no model, so the adapter reads its stage's, and names no stage's workflow model to a client. */
  bundleDir?: string;
  /** How the daemon turns the display on at a heavy command's start, under every choice but `never`. A daemon given none wakes nothing. */
  wakeDisplay?: WakeDisplay;
  /** How the daemon reads the machine it runs on. A daemon given none keeps no cap, sends no `machine` and takes no `setCaps`. */
  machine?: MachineReader;
  /** The version of Owlery this daemon is, which the workflow a setup of the records place writes fetches the check at, and which a verdict block names as the version of the rules. A daemon given none plans and sets up no records place, and writes no verdict. */
  version?: string;
  /** Where worktrees are made; `worktreesRoot` of the daemon's environment when absent. */
  worktreesRoot?: string;
  /** The source of randomness a work item nobody named is named from; `Math.random` when absent. */
  random?: () => number;
  /** The clock a work item's `createdAt`, a headless session's `startedAt`, a look's `at`, a session's `stateSince` and the time a fetch of a base ended at are read from. */
  now?: () => number;
  /** How long one fetch of a base may take before the daemon ends it; `BASE_FETCH_MS` when absent. */
  baseFetchMs?: number;
  /** How long the result of a fetch of a remote's branch serves a creation from that branch, read from `now`; `BASE_FRESH_MS` when absent. */
  baseFreshMs?: number;
  /** How long the daemon waits between two reads of the work items' new commits, apart from the read each hello starts. */
  commitPollMs?: number;
  /** How long each commit the daemon makes may run before it is ended; `COMMIT_LIMIT_MS` of `worktrees.ts` when absent. */
  commitLimitMs?: number;
  /** How long the daemon's close waits for the commits under way before it ends them; `COMMIT_CLOSE_WAIT_MS` when absent. */
  commitCloseWaitMs?: number;
  /** How often the pass over the person's words that no commit holds turns; `WORD_PASS_MS` when absent. */
  wordPassMs?: number;
  /** How long after the first failed try to commit a word of the person's the daemon tries again; `WORD_RETRY_MS` when absent. */
  wordRetryMs?: number;
  /** How long a hello's answer waits for the read of the work items' new commits. It stays under the second the app gives a daemon to answer (`answers` of src/main/daemon-client.ts). */
  readyWaitMs?: number;
  /** How long the answer to a `readLists` waits, from the start of the reads it asked for, for the reads of the open pull requests; 5 seconds when absent. A pull request read later reaches every client in the watch's own inbox. */
  listsWaitMs?: number;
  /** How long a pane of a kind that reports state may send no event after its start before it is listed as waiting; 10 seconds when absent. */
  silentStartMs?: number;
  /** How long the watch of a working pane's session log waits for a log that does not stand yet; `SESSION_LOG_WAIT_MS` of `session-log.ts` when absent. */
  sessionLogWaitMs?: number;
  /** How long the daemon waits for the processes of the panes it ended to exit, and for the headless runs it stopped to end, before it refuses what ended them where a pane's has not; 3 seconds when absent. */
  endWaitMs?: number;
  /** How long a headless session may work, from its start, before the daemon stops it; `HEADLESS_LIMIT_MS` when absent. A session that waits for the machine runs no limit until it starts. */
  headlessLimitMs?: number;
  /** How often the daemon reads the resident memory of the agents while one lives, where it was given a reader of the machine; `MEASURE_MS` when absent. */
  measureMs?: number;
  /** How long a refresh of an account's usage may run, from its start, before the daemon stops it; `REFRESH_LIMIT_MS` when absent. */
  refreshLimitMs?: number;
  /** How many of the headless sessions that ended the daemon keeps, apart from the ones still working; `HEADLESS_KEPT` when absent. */
  keptHeadless?: number;
  /** The round a chain stops at where it leaves a finding open, whatever the orchestrator would answer; `ROUNDS_CEILING` of `chain.ts` when absent. */
  roundsCeiling?: number;
  /** For how many `undecided` verdicts of one inspection the daemon asks the orchestrator for a ruling before the next one stops the chain with no ruling asked; `UNDECIDED_CEILING` of `chain.ts` when absent. */
  undecidedCeiling?: number;
  /** How long a broad gate's command may run, from its start, before the daemon ends it; `GATE_LIMIT_MS` of `gate.ts` when absent. */
  gateLimitMs?: number;
  /** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end before it sends `SIGKILL` (`resumeCut`); `CUT_WAIT_MS` when absent. */
  cutWaitMs?: number;
  /** The environment a broad gate's command runs with. When absent, it is a pane's without the variables that say a terminal stands and without the variables of the pane the daemon was started from (`hooks.ts#PANE_VARIABLES`), with the `PATH` the person's interactive login shell prints, which the daemon asks that shell for once (`gate.ts#gateEnvironment`). */
  gateEnv?: Record<string, string>;
  /** How many of the last characters a broad gate's command printed the daemon keeps; `GATE_OUTPUT_CHARS` of `gate.ts` when absent. */
  gateOutputChars?: number;
  /** The command and the first arguments the person's `gh` is started with. When absent, it is the `gh` the `PATH` of the broad gate's environment holds, which is the person's login shell's where `gateEnv` is absent. */
  gh?: readonly [string, ...string[]];
  /** How long one call of `gh`, and the push of a branch, may run before the daemon ends it; `GITHUB_LIMIT_MS` of `github.ts` when absent. */
  githubLimitMs?: number;
  /** How long the watch waits between two reads of an open pull request while its checks run, or while GitHub's head is not the commit the stage pushed; `PR_POLL_MS` of `github.ts` when absent. */
  prPollMs?: number;
  /** How long the watch waits between two reads of any other open pull request, and after a read that failed; `PR_REST_POLL_MS` of `github.ts` when absent. */
  prRestPollMs?: number;
  /** How long a client has to present the token. */
  helloTimeoutMs?: number;
  /** How long the daemon waits, with no session alive, no headless session working, no chain running and no client connected, before it asks to exit. */
  idleExitMs?: number;
  onIdle?: () => void;
}

interface Session {
  info: SessionInfo;
  terminal: TerminalSession;
  output: OutputBuffer;
  /** The wait for the first event of a pane whose kind reports state. That event, the pane's end and the daemon's close each cancel it. */
  silentStart: NodeJS.Timeout | undefined;
  /** The watch of the session log a working pane's latest event named, where the pane's agent writes an interruption no hook tells. Its state's leaving `working`, the pane's end, its close and the daemon's close each end it. */
  log: SessionLogWatch | undefined;
  /** Whether the daemon's log has said that the pane's session log is not read: it says so once a pane. */
  logUnread: boolean;
  /** Whether the session's state began where the person interrupted its turn. */
  interrupted: boolean;
  /** Settled once the pane's latest process has exited. */
  exited: Promise<void>;
  /** Whether the daemon ended the pane's process, at a close, an archive, a removal or a delete. */
  ended: boolean;
  /** The folder the pane's process runs in, and the size a client last gave it, with which a process that takes its place starts. */
  cwd: string;
  size: { cols: number; rows: number };
  /** The id of the latest conversation the pane's hook events carried, where it is a UUID, which a change of the pane's account resumes. */
  conversation: string | undefined;
  /** Whether the daemon is ending the pane's process for a change of its account, so its end is no end of the pane. */
  replacing: boolean;
}

/** The form of a conversation's id, which alone is put on a command line. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface HeadlessSession {
  info: HeadlessInfo;
  /** The role the session was launched as, which `info.role` carries to the clients, and whose grant answers each request of the session. */
  role: RoleStage;
  /** What the session's agent is given: `info.prompt`, and for a stage of a chain the diff after it. Where the session has a scratch folder, the adapter is given it with the paragraph that names the folder after it (`withScratch`). */
  prompt: string;
  /** The adapter's run, once it has started. */
  run: RoleRun | undefined;
  /** Settled once the adapter has started the run or refused to: the run, or nothing where none started. It never rejects. */
  started: Promise<RoleRun | undefined>;
  /** Settled once the session is no longer working. */
  ended: Promise<void>;
  /** Settles `ended`. */
  end: () => void;
  /** The calls of the session its role's rule refused, in their order: each one's tool, what it does and the rule's name. */
  refusals: RefusedCall[];
  /** The session's own id and its model, as its adapter reported them, and null until it does and for a session whose agent names no id. The id reaches the session's entry of the ledger, which the `ledger` message carries, and the model the adapter reported stays in the daemon: no message carries it. */
  named: { id: string; model: string | null } | null;
  /** The commit the worktree's head named when the session's run started, after any wait for the machine and before the adapter was asked to start it, and null until then and where git named none, which the session's entry of the ledger names. */
  head: string | null;
  /** The agent's definition and the documents the stage of the bundle's workflow gave the launch, as the workflow stood when the session began, or null where the daemon loaded no workflow, which the session's entry of the ledger names. */
  given: LedgerEntry["given"];
  /** The wait for the session's time limit. Its end and the daemon's close each cancel it. */
  limit: NodeJS.Timeout | undefined;
  /** The top-level folder of the repository's main checkout and the work item's branch, null where it had none yet, as the store held them when the session began, which the session's entry of the ledger names. */
  repo: string;
  branch: string | null;
  /** The kind and the round of the chain's stage the session was started for, or null for a session no chain started (`startRoleSession`), which its entry of the ledger names. */
  chain: LedgerEntry["chain"];
  /** The account the session was launched under, by its id and its name as they stood at its start, which its entry of the ledger names, or null for a session launched under none, through an adapter that declares no accounts. */
  account: { id: number; name: string } | null;
  /** Whether the session's entry is in the ledger, or the session gets none: one whose adapter rejected its start, and one that ended while it waited for the machine, so that nothing ran. A session gets one entry at most. */
  entered: boolean;
  /** The scratch folder the daemon made for the session's commands to write in, from its start until its process has ended and the folder is being removed, and null otherwise and for a session whose grant names none. */
  scratch: string | null;
  /** The model the session is launched on and the rung of the order of precedence it came from (`stage-models.ts#modelFor`), as they stood when the session began. A model from the CLI's own default is given to the adapter as none, so it reads its stage's. */
  launchedOn: { model: string | null; from: Rung };
  /** The folder a write of the session's file tools may land in, which its role's rule reads (`role-grants.ts#verdictOn`), resolved as the session began (`writableOf`). */
  writable: string;
}

/** How often the daemon reads the resident memory of the agents while one lives. */
const MEASURE_MS = 60_000;

/** A headless session that waits for a place under the cap on agents: what it waits as, the order it joined in, and what starts it. */
interface QueuedSession {
  rank: QueueRank;
  joined: number;
  start: () => void;
}

/** A broad gate that asked for its turn on the machine: its process once the command started, what ends its ask before then, the wait for its time limit, and what stopped it before it ended by itself, once something did, with the second half of the sentence that says so. */
interface RunningGate {
  process: GateProcess | undefined;
  asking: AbortController;
  limit: NodeJS.Timeout | undefined;
  stopped: { by: "limit" | "request" | "daemon"; why: string } | null;
}

/** The features an adapter declares to launch a role: without the first a role session would hold every tool, and without the second no call of it would be answered by its role's rule. */
const ROLE_FEATURES: readonly RoleFeature[] = ["role-tools", "permission-requests"];

/** What a read of a repository's branches (`worktrees.ts#readBranches`) asked of one work item, and what it gave. */
interface BranchReadOf {
  asked: BranchAsk;
  read: BranchRead;
}

/**
 * Owns the terminal sessions and their output, and the headless sessions and
 * their answers, and outlives the window. A
 * client reaches it over WebSocket on the loopback address and is refused
 * unless its first message carries the token.
 */
export class Daemon {
  private readonly sessions = new Map<number, Session>();
  // Each client, with the sessions whose output it receives: the ones it opened or attached and has not detached since.
  private readonly clients = new Map<WebSocket, Set<number>>();
  // The clients that said hello and were not yet sent `ready`. Nothing is sent to one before its `ready`, which carries the lists whole.
  private readonly greeting = new Set<WebSocket>();
  private server: WebSocketServer | undefined;
  private nextId = 1;
  // The headless sessions, by an id counted apart from the panes'. They live in memory alone.
  private readonly headless = new Map<number, HeadlessSession>();
  // The last refresh of each account's usage since the daemon started, by the account's id, and what stops each one that runs.
  private readonly refreshes = new Map<number, AccountRefresh>();
  private readonly refreshStops = new Map<number, () => Promise<void>>();
  private nextHeadlessId = 1;
  // The ids of the headless sessions that ended, in the order they ended. The first leaves the list where more ended than the daemon keeps.
  private readonly endedHeadless = new Set<number>();
  private idleTimer: NodeJS.Timeout | undefined;
  private readonly store: RepositoryStore;
  // The logins of the person's agent and the default one.
  private readonly accounts: AccountStore;
  // The client that asked for each add whose sign-in pane runs, by the id its folder takes, which is told how the add ended.
  private readonly adds = new Map<number, WebSocket>();
  private readonly lastLook: LastLook;
  private readonly keepAwake: KeepAwakeStore;
  private readonly stageModels: StageModelsStore;
  // The caps a person set on the machine, what the daemon last read of the machine, where it was given a reader, and the count of the agents that run as every client was last told it.
  private readonly limits: LimitsStore;
  private reading: MachineReading | undefined;
  private agentsTold = agentsKey(0, []);
  // The headless sessions that wait for a place under the cap on agents, by their ids, how many have joined the queue in the daemon's life, which orders two that joined in one millisecond, and whether the queue is being drained, so a start the drain makes drains nothing again.
  private readonly queued = new Map<number, QueuedSession>();
  private queueJoins = 0;
  private draining = false;
  // The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as.
  private readonly chainStaged = new Set<number>();
  // The chains that wait for a session of their work item to stop working, or for its worktree's setup command to end, before their next stage (`sessionsIdle`), each by the check that ends its wait or says its line again.
  private readonly idleWaits = new Set<() => void>();
  // What the daemon measured of the agents' memory, where it was given a reader, and the timer of its readings.
  private readonly memory: AgentMemoryStore | undefined;
  private measureTimer: NodeJS.Timeout | undefined;
  /** The measures of worktrees, one at a time: each waits for the one before it, and the close waits for the last. */
  private measuring: Promise<void> = Promise.resolve();
  // When the daemon first read each block of each work item's record in its state. The record holds no clock.
  private readonly times: RecordTimes;
  // The cost ledger: one entry for each headless session that ended and for each run of a broad gate that ended. Between two reads it holds in memory only the entries whose append failed.
  private readonly ledger: Ledger;
  // What was last read of each work item's record of decisions, questions and steps, by the work item's id, as a client is sent it. The record is the store: this is what the last read found, and nothing is written from it.
  private readonly recordsRead = new Map<number, RecordRead>();
  // The stage a pane's session runs in each work item, by the work item's id, as the chain command told it on the turn socket, with the pane that told it (`stageTold`). It lives in memory alone, since a pane's process lives as long as the daemon that started it.
  private readonly paneStages = new Map<number, { paneId: number; kind: Exclude<PaneStage["kind"], "gate">; round: number; since: number }>();
  // The hold that stands now, where one does. The daemon holds one at most.
  private hold: { release(): void } | undefined;
  // Whether the hold that stands holds the display too.
  private holdsDisplay = false;
  // The fetches of the bases work items start from: a form's and a creation's of one branch are one fetch.
  private readonly fetches: BaseFetches;
  // What takes or gives up a folder or a branch runs one after another: a creation, which takes a folder and checks out the branch a person picked, or makes the local branch of a remote's branch they picked, a rename that renames or makes a branch, the branch a read gives a work item with no branch yet (`branchUp`), and a delete. So two creations of one title never pick the same folder, two creations never check out one branch, a rename never takes the name of the branch a creation makes, a rename and a read never both make a work item's branch, and a creation never checks out a branch a delete is removing. A repository's removal runs among them, so no creation adds a work item to the repository while the removal waits for its sessions to end. A plan and a read of a loss change nothing and do not wait behind them. Each step is queued through `queueChange`, and the close waits for the queue's tail.
  private changing: Promise<void> = Promise.resolve();
  // The new commits last read for each work item, by its id; the list itself does not store them.
  private readonly commitCounts = new Map<number, number | null>();
  // How far each work item's branch was last read to be from its base branch, by the work item's id: the commits it holds that the base does not, and the commits the base holds that it does not.
  private readonly aheadCounts = new Map<number, { ahead: number; behind: number } | null>();
  // The last commit of a person's word that was asked for in each worktree, by the worktree: it ends once every one before it has, so two commits of one worktree never run git at once.
  private readonly wordCommits = new Map<string, Promise<void>>();
  // The last word of a person that was taken for each worktree, by the worktree: it ends once git has said where the worktree stands and the word is written or refused, after every one before it, so the words of one worktree are written in the order they came.
  private readonly words = new Map<string, Promise<void>>();
  // Fired once the daemon's close has waited for the commits under way: every commit the daemon makes takes it, so one still running is ended, and one whose turn comes later starts nothing.
  private readonly ending = new AbortController();
  // What was last read of each work item's words of the person that no commit holds, by its id (`readOwed`). The tree is the store: this is what the last read found, and a daemon that starts reads it again.
  private readonly owed = new Map<number, OwedRead>();
  // The failed tries to commit each work item's owed words, by its id, while the words are owed.
  private readonly wordTries = new Map<number, WordTries>();
  // The work items whose owed words a turn of the pass found waiting for a session, by their ids: the first turn that finds the session ended tries them.
  private readonly wordHeld = new Set<number>();
  // The work items a try to commit their owed words is queued for and has not begun, and those it runs for, by their ids.
  private readonly wordQueued = new Set<number>();
  private readonly wordRunning = new Set<number>();
  // The failed tries to commit each work item's change of the route in its view (`StoredWorkItem.routeChange`), by its id, kept apart from the words' tries: `text` is the routing as the worktree held it at the failure, or the empty text where it held none.
  private readonly routeTries = new Map<number, WordTries>();
  // The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids: the first turn of the pass that finds that ended tries it.
  private readonly routeHeld = new Set<number>();
  // The work items a try of the pass to commit their change of the route runs for, by their ids.
  private readonly routeRunning = new Set<number>();
  // The pass over the owed words, which runs while a work item that is not archived owes one.
  private wordTimer: NodeJS.Timeout | undefined;
  // What was last read of each work item's branch, by the work item's id: the head it was read at, and the commits, the changes, the inspection, the commits the records there name (`marksOf`), the route read there (`inspection-state.ts#routeAt`) and the work the head took from another work item's branch (`tookOf`).
  private readonly branches = new Map<number, { head: string; commits: CommitInfo[] | null; changes: Changes | null; inspection: Inspection | null; marks: CommitMark[]; route: WorkItemRoute | null; reviewed: string | null; took: TakenWork | null }>();
  /** What each repository's main checkout held of the records place when it was last read, by the repository's id. */
  private readonly records = new Map<number, RecordsPlace>();
  /** Which chain each repository's Claude Code panes would run, as `readRecords` last read it, by the repository's id. */
  private readonly repositoryChains = new Map<number, { owl: boolean }>();
  // The work items whose branch is being renamed, by their ids. What a read of the commits finds under the old name meanwhile is dropped.
  private readonly renaming = new Set<number>();
  // The work items an archive is ending the sessions of, by their ids. Each is archived once the wait for its panes is over, so no pane and no headless session starts in one meanwhile.
  private readonly archiving = new Set<number>();
  // The work items a delete is under way for, by their ids, from its first read of the loss until it has removed them or was refused: one delete's, or every work item of a repository whose removal deletes them. No pane and no headless session starts in one meanwhile, in a folder git is about to remove, and no archive ends its sessions beside the delete.
  private readonly deleting = new Set<number>();
  // What the adapter last said a person should know of its agent, or null where it said nothing or has not answered yet.
  private agentNotice: string | null = null;
  // How many times the adapter was asked for its notice. The answer of the last ask is the one kept.
  private noticeAsks = 0;
  // What the store did with a `repositories.json` it could not read at the daemon's start, as the sentence a person reads, or null where it read its file or found none. It does not change while the daemon runs.
  private readonly storeNotice: string | null;
  // The work items whose chain is running, by their ids, each with the promise of its run's end. A chain is here from its start until it rests, between two stages too, when no session of it works.
  private readonly chains = new Map<number, Promise<void>>();
  // The broad gates that asked for their turn on the machine and have not ended, by their work items' ids: those that wait and those whose command runs. A work item's chain runs one stage at a time, so it holds one at most.
  private readonly gates = new Map<number, RunningGate>();
  // The turns on the machine, which every broad gate asks for before its command starts. The queue lives in memory alone.
  private readonly turns: MachineTurns;
  private readonly giver: TurnGiver;
  private loadReads: NodeJS.Timeout | undefined;
  // The `PATH` of the person's interactive login shell, asked of that shell once in the daemon's life, at the first broad gate: null where the shell printed none.
  private gatePath: Promise<string | null> | undefined;
  // What each work item's newest broad gate printed, by the work item's id, where the daemon was given no run folder to keep it in.
  private readonly gateOutputs = new Map<number, string>();
  // Settled once the daemon closes, so a chain that waits for a stage's session waits no longer.
  private closing: () => void = () => {};
  private readonly closes = new Promise<void>((resolve) => {
    this.closing = resolve;
  });
  private commitTimer: NodeJS.Timeout | undefined;
  private commitsReadAt = 0;
  // The read of the counts under way, which a hello that arrives meanwhile waits on, and after whose end a `readLists` that arrives meanwhile reads again.
  private readingCommits: Promise<void> | undefined;
  // The reads of one work item's branch under way that a chain's end asked for (`readBranchNow`), which the close waits for.
  private readonly branchReads = new Set<Promise<void>>();
  // When the watch next reads each work item's open pull request, by the work item's id, on the system's clock. A pull request with no time here is read at the watch's next turn.
  private readonly pullRequestDue = new Map<number, number>();
  // How many times `readOutside` made every watched pull request due at once. A read that began before the latest of them leaves its pull request due.
  private pullRequestAsks = 0;
  // What waits on the watch: each settles once the turn that starts after it was added has ended, which is the turn that reads what `readOutside` made due.
  private readonly turnWaits: (() => void)[] = [];
  private watchTimer: NodeJS.Timeout | undefined;
  // Each merge the watch asked of GitHub, by the work item's id: the head and the checks it was asked at, and why it did not go through, or null where it did. A merge is asked again only once the head or the checks change (`mergeRead`).
  private readonly mergeAsks = new Map<number, { asked: string; held: string | null }>();
  // The watch's reads under way: one turn of reads runs at a time, and the close waits for it.
  private watching: Promise<void> | undefined;
  private closed = false;

  constructor(private readonly options: DaemonOptions) {
    this.store = new RepositoryStore(options.runDir, options.now);
    const setAside = this.store.setAside();
    this.storeNotice = setAside === null ? null : setAsideNotice(setAside);
    this.accounts = new AccountStore(options.runDir);
    // A setting that names an account the daemon keeps none of, as one whose account left the file, is cleared, so the
    // next one above is taken and an account added later under that id takes no setting it was never given.
    for (const repository of this.store.repositories()) if (repository.accountId !== null && !this.accounts.holds(repository.accountId)) this.store.setRepository(repository.id, { accountId: null });
    for (const { item } of this.store.workItems()) if (item.accountId !== null && !this.accounts.holds(item.accountId)) this.store.setWorkItem(item.id, { accountId: null });
    // The leave at the daemon's start, for a chain stored `stopped` in a request that no write of `chainSet` left. A work item that is
    // not archived, whose chain reads `stopped`, whose request another work item of the store, archived or not, names, and that holds
    // no batch, read as `chainSet` reads it, takes a request of its own here, before `listen`, so no client and no chain reads it in
    // the request it left. A work item alone in its request keeps its id at every start. A work item whose chain the load read
    // `running`, which the load reads as `stopped` (`chain.ts#chainRead`), keeps its request: the daemon's end cut it, and
    // `resumeCut` starts it again, and leaves the request through `chainSet` where that start is refused.
    const cut = new Set(this.store.cutAtLoad());
    for (const held of this.store.workItems()) {
      const { item } = held;
      if (item.archivedAt !== null || item.chain?.state !== "stopped" || item.request === null || cut.has(item.id)) continue;
      if (!this.store.workItems().some((other) => other.item.id !== item.id && other.item.request === item.request)) continue;
      if (!holdsBatch(this.batchItemOf(held))) this.store.setWorkItem(item.id, { request: this.store.newRequest() });
    }
    this.lastLook = new LastLook(options.runDir);
    this.fetches = new BaseFetches({ waitMs: options.baseFetchMs, freshMs: options.baseFreshMs, now: options.now });
    this.keepAwake = new KeepAwakeStore(options.runDir);
    this.stageModels = new StageModelsStore(options.runDir);
    this.limits = new LimitsStore(options.runDir);
    this.memory = options.machine ? new AgentMemoryStore(options.runDir) : undefined;
    // The timer reads nothing while no agent lives (`measureAgents`), and holds no process open by itself.
    if (this.memory) this.measureTimer = setInterval(() => void this.measureAgents(), options.measureMs ?? MEASURE_MS).unref();
    this.readMachineNow();
    // A worktree that stood before the daemon measured worktrees, or whose measure gave none, is measured once now.
    for (const { item } of this.store.workItems()) if (item.worktreeSize === null) this.measureWorktree(item.id);
    this.times = new RecordTimes(options.runDir);
    this.ledger = new Ledger(options.runDir);
    // A change of the queue changes what a work item's `machineWait` says, and the queue of heavy commands the machine lists.
    this.turns = new MachineTurns({ limit: this.heavyLimit(), now: options.now, load: options.load });
    this.turns.watch(() => {
      if (this.closed) return;
      this.readLoadWhileAsked();
      this.broadcastInbox();
      this.broadcastMachine();
    });
    this.giver = turnGiver(this.turns, { cores: options.cores ?? null, load: options.load ?? (() => null), calm: options.calm, now: options.now, folderOf: (folder) => this.worktreeNamed(folder), kept: (run) => this.keepHeavyRun(run), started: () => this.keepAwake.get() !== "never" && this.options.wakeDisplay?.() });
    // No pass reads an archived work item, so its record is read here, at the daemon's start, and at its archive.
    for (const held of this.store.workItems()) if (held.item.archivedAt !== null) this.readRecord(held);
    this.flushTimes();
    // Each chain the daemon's end cut goes on from its records, through the queue of changes, so nothing starts after a close.
    for (const id of cut) void this.queueChange(() => this.resumeCut(id));
  }

  listen(port: number): Promise<number> {
    const server = new WebSocketServer({ host: "127.0.0.1", port });
    this.server = server;
    server.on("connection", (socket) => this.accept(socket));
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("listening", () => {
        // A daemon whose choice is `always` holds from its start.
        this.settleHold();
        this.checkIdle();
        // Read in the background: the adapter may take seconds to find its agent, and no client waits for it.
        void this.readAgentNotice();
        // No pane outlives a daemon, so a folder whose first sign-in had not ended when the last one stopped is decided now.
        for (const { id } of this.accounts.adding()) void this.endAdd(id);
        // A merge the person delegated is read whether or not a client ever connects.
        this.scheduleWatch();
        resolve((server.address() as AddressInfo).port);
      });
    });
  }

  address(): string | undefined {
    return (this.server?.address() as AddressInfo | undefined)?.address;
  }

  /**
   * Delivers an agent's event for a pane to every client, as a neutral event,
   * and keeps the state it leaves the pane's session in, with the time the
   * state began and what the event that began it said, the questions it asks
   * the person among it. An event that asks a question leaves the session
   * waiting. An event that leaves the state as it was changes none of them.
   * Any event ends the pane's silent start, an event the daemon maps to no
   * neutral one among them. An event that leaves the session working starts
   * the watch of the session log its `transcript_path` names, where no watch
   * of that log reads, and every other ends the watch.
   */
  agentEvent(paneId: number, hookName: string, payload: Record<string, unknown>): void {
    const session = this.sessions.get(paneId);
    clearTimeout(session?.silentStart);
    // The conversation a change of the pane's account resumes, from any event that names one.
    if (session && typeof payload.session_id === "string" && CONVERSATION_ID.test(payload.session_id)) session.conversation = payload.session_id;
    const event = agentEventFor(hookName, payload);
    if (!event) return;
    const tool = typeof payload.tool_name === "string" ? payload.tool_name : null;
    this.broadcast({ type: "agent", id: paneId, event, tool, at: Date.now() });
    if (!session || !this.reportsState(session.info.kind)) return;
    const said = agentSaid(hookName, payload);
    const state = agentStateAfter(event, said.questions !== null, session.interrupted);
    if (state === "working") this.followLog(session, payload.transcript_path);
    else this.endLog(session);
    if (state === session.info.state) return;
    session.interrupted = false;
    session.info.state = state;
    session.info.stateSince = state === null ? null : (this.options.now ?? Date.now)();
    session.info.stateText = cutText(said.text);
    session.info.stateTool = said.tool;
    session.info.stateQuestions = said.questions && said.questions.map(({ asks, options, multiple }) => ({ asks: cutText(asks), options: options.map(({ label, implies }) => ({ label: cutText(label), implies: cutText(implies) })), multiple }));
    this.broadcastInbox();
  }

  /**
   * Writes a decision made for a work item in place of asking the person into
   * the work item's record, as a block that stands `decided`, and sends every
   * client the lists, in which the work item holds it. The daemon's own code
   * calls it, as it calls `agentEvent`: no client's message records a
   * decision. It returns the decision as read back from the record, with its
   * id and the daemon's time. It holds nothing: it changes no session and no
   * other work item, starts and stops nothing, and commits nothing. What was
   * decided, its grounds and who decided are written without the white space
   * at their ends, 2000 characters of each at most, and so is why the
   * decision is costly to undo, its `heavy:` line, where one is given. It
   * returns nothing, writes nothing and sends nothing for a work item the
   * daemon does not keep, one whose worktree holds no directory of its own,
   * a kind that is none of `DecisionKind`, what was decided or grounds that
   * are empty or no text, a weight or who decided that is empty or no text,
   * and where the record's writer throws, which the log then says.
   */
  decided(workItemId: number, decision: { kind: DecisionKind; says: string; grounds: string; heavy?: string | null; by?: string | null }): Decision | undefined {
    const { kind, says, grounds, heavy = null, by = null } = (typeof decision === "object" && decision !== null ? decision : {}) as { kind?: unknown; says?: unknown; grounds?: unknown; heavy?: unknown; by?: unknown };
    const held = this.store.workItem(workItemId);
    if (!held || !DECISION_KINDS.includes(kind as DecisionKind) || typeof says !== "string" || typeof grounds !== "string" || (heavy !== null && typeof heavy !== "string") || (by !== null && typeof by !== "string")) return undefined;
    const kept = { kind: kind as DecisionKind, decided: cutText(says.trim()), grounds: cutText(grounds.trim()), heavy: heavy === null ? null : cutText(heavy.trim()), by: by === null ? null : cutText(by.trim()) };
    if (kept.decided === "" || kept.grounds === "" || kept.heavy === "" || kept.by === "") return undefined;
    const written = this.writtenRecord(held, (text) => withDecision(text, kept));
    const id = written?.decisions.at(-1)?.id;
    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.decisions.find((each) => each.id === id);
  }

  /**
   * The hashes of the ignored `.env` files of a worktree
   * (`worktrees.ts#ignoredEnvFiles`), or null where git could not list them,
   * which the log then says: a stage is then marked with no edit.
   */
  private async envFiles(worktree: string): Promise<Map<string, string> | null> {
    try {
      return await ignoredEnvFiles(worktree);
    } catch (error) {
      console.error(`the ignored .env files of ${worktree} were not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Writes a step left for the person into the work item's record, `left`,
   * as `decided` writes a decision: each text without the white space at its
   * ends, 2000 characters of each at most, and every client sent the lists.
   * It commits nothing. It returns the step as read back from the record, or
   * nothing where the work item is not kept or holds no directory of its
   * own, where what the step does, how or why is empty, and where the
   * record's writer throws, which the log then says.
   */
  private leftStep(workItemId: number, step: { does: string; how: string; grounds: string; by: string }): LeftStep | undefined {
    const held = this.store.workItem(workItemId);
    if (!held) return undefined;
    const kept = { does: cutText(step.does.trim()), how: cutText(step.how.trim()), grounds: cutText(step.grounds.trim()), by: cutText(step.by.trim()) };
    if (kept.does === "" || kept.how === "" || kept.grounds === "") return undefined;
    const written = this.writtenRecord(held, (text) => withStep(text, kept));
    const id = written?.steps.at(-1)?.id;
    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.steps.find((each) => each.id === id);
  }

  /**
   * Applies a change to the record of a work item's directory, through the
   * record's writer, and reads the record again for the lists. It gives the
   * record as the writer read it back, or nothing where the work item's
   * worktree holds no directory of its own or the writer throws, which the
   * log then says: the file is then as it stood.
   */
  private writtenRecord(held: Held, change: (text: string) => string): DecisionRecord | undefined {
    const directory = workItemDirectory(held.item.worktree, held.item.branch);
    if (directory === null) return undefined;
    let written: DecisionRecord;
    try {
      written = writeRecord(held.item.worktree, directory, change);
    } catch (error) {
      console.error(`the record was not written: ${error instanceof Error ? error.message : String(error)}`);
      return undefined;
    }
    this.readRecord(held);
    this.flushTimes();
    return written;
  }

  /** What the reader does not read of the `route` blocks of the routing in the work item's directory, each with `file` naming `routing.md` (`decision-record.ts#routeUnread`), and nothing where no directory or no routing stands or the routing cannot be read. */
  private routeUnreadOf(directory: string | null): { line: number; why: string }[] {
    if (directory === null) return [];
    let text: string | null = null;
    try {
      text = repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      text = null;
    }
    return text === null ? [] : routeUnread(text).map(({ line, why }) => ({ line, why, file: ROUTING_FILE }));
  }

  /**
   * Reads a work item's record of decisions, questions and steps from its worktree,
   * committed or not, and answers whether it reads otherwise than at the last
   * read. A work item whose worktree holds no directory of its own, or whose
   * directory holds no record, has no decision, no question and no step. A block the
   * reader refuses and a fence it names as not read are no decision, no
   * question and no step: each is kept as an unread line with the reader's reason, and
   * nothing is decided on it. A record that stands and cannot be read is one
   * unread line that says why: a record that is a link, one that is no plain
   * file and one over `REPOSITORY_FILE_BYTES` among them, as
   * `repositoryFileText` refuses each. Each block's time is the daemon's own,
   * from the store of the times. Beside the record it reads, in the same
   * directory, what the work item's records say of its chain
   * (`chain-records.ts`), with a verdict's reason or question cut at
   * `STATE_TEXT_CHARS`; a work item with no directory of its own says
   * nothing of it. Beside them it reads the issue the work item was picked
   * from, from `issue.md` of the directory (`issue-record.ts#readIssueRecord`):
   * a record the reader refuses, or that cannot be read, is no issue, and the
   * log says why where the read changed. After the record's unread lines it
   * names each `route` block of the work item's routing that the reader does
   * not read, as the worktree holds the routing (`routeUnreadOf`).
   */
  private readRecord({ item }: Held): boolean {
    const directory = workItemDirectory(item.worktree, item.branch);
    let record: Pick<DecisionRecord, "decisions" | "questions" | "noBatch" | "steps" | "refusals" | "notices"> = { decisions: [], questions: [], noBatch: null, steps: [], refusals: [], notices: [] };
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, RECORD_FILE));
        if (text !== null) record = readDecisionRecord(text);
      } catch (error) {
        record = { ...record, refusals: [{ line: 1, why: `the record cannot be read: ${error instanceof Error ? error.message : String(error)}` }] };
      }
    }
    let issue: WorkItemIssue | null = null;
    let issueUnread: string | null = null;
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, ISSUE_FILE));
        issue = text === null ? null : readIssueRecord(text);
        if (text !== null && issue === null) issueUnread = "its reader refuses it";
      } catch (error) {
        issueUnread = error instanceof Error ? error.message : String(error);
      }
    }
    const since = this.times.since(item.id, [...record.decisions, ...record.questions].map(({ id, state }) => ({ id, state: state.is })), (this.options.now ?? Date.now)());
    const read: RecordRead = {
      decisions: record.decisions.map(({ id, kind, decided, grounds, heavy, by, state }) => ({
        id,
        kind,
        says: decided,
        grounds,
        // A decision with no weight carries no such field, as a daemon of an earlier build sent every decision.
        ...(heavy === null ? {} : { heavy }),
        by,
        state: state.is,
        reversal: state.is === "decided" ? null : state.message,
        landed: state.is === "applied" ? state.commit : state.is === "carried" ? state.home : null,
        since: since.get(id) ?? null,
      })),
      // A question of the batch says so, and a question that parks says nothing of it, as a daemon of an earlier build sent every question.
      questions: record.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, state }) => ({ id, asks, grounds, by, ...(asked === "batch" ? { asked, sets } : {}), options: options.map(({ label, implies }) => ({ label, implies })), default: taken, answer: state.is === "answered" ? state.answer : null, since: since.get(id) ?? null })),
      ...(record.noBatch === null ? {} : { noBatch: record.noBatch }),
      steps: record.steps.map(({ id, does, how, grounds, by, state }) => ({ id, does, how, grounds, by, state })),
      unread: [...[...record.refusals, ...record.notices].map(({ line, why }) => ({ line, why })).sort((a, b) => a.line - b.line), ...this.routeUnreadOf(directory)],
      issue,
      recorded: recordedOf(readChainRecords(directory)),
    };
    const before = this.recordsRead.get(item.id);
    this.recordsRead.set(item.id, read);
    const changed = JSON.stringify(read) !== JSON.stringify(before ?? NO_RECORD);
    if (changed && issueUnread !== null) console.error(`the issue's record of work item ${String(item.id)} names no issue: ${issueUnread}`);
    return changed;
  }

  /** Writes the times of the records where a read or a drop changed them. The store holds a change in memory before it writes it, so where the write throws the log says so, and the daemon goes on with what it holds. */
  private flushTimes(): void {
    try {
      this.times.flush();
    } catch (error) {
      console.error(`the times of the records were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Closes the daemon: it ends its timers, its panes, its headless runs,
   * its broad gates and its clients, and resolves once each of those has
   * ended and so has every git and `gh` it started in the background: the
   * reads of the commits and of a branch, the watch's turn under way, whose
   * calls of `gh` it ends (`github.ts#runProcess`), the fetches of a base,
   * which it ends (`worktrees.ts#BaseFetches`), the steps of the queue that
   * takes a folder or a branch (`queueChange`), a creation's read of its
   * issue among them (`pickedIssue`), and the measures of a worktree, whose
   * `du` it ends (`machine.ts#MachineReader`). A turn of the watch, a fetch,
   * a step of the queue or a measure whose turn comes after the close starts
   * nothing. It waits `commitCloseWaitMs` for the person's words being
   * written and for the commits under way in the worktrees, then ends each
   * commit that still runs (`commitBounds`), the watch's calls of `gh`, a
   * creation's read of its issue and a measure's `du`, with a commit's
   * files left written, and waits for each to end. A creation's checkout
   * takes no signal, so a `post-checkout` hook of the repository runs to its
   * own end before the close resolves. A commit whose turn comes
   * after that starts nothing, and a word it left is found in the tree by
   * the next daemon. A pane's process is the person's: the close signals it
   * and does not wait for it. A second close resolves as the first does.
   */
  async close(): Promise<void> {
    this.closed = true;
    this.closing();
    clearInterval(this.loadReads);
    clearTimeout(this.commitTimer);
    clearInterval(this.wordTimer);
    clearTimeout(this.watchTimer);
    clearTimeout(this.idleTimer);
    clearInterval(this.measureTimer);
    this.queued.clear();
    for (const session of this.sessions.values()) {
      clearTimeout(session.silentStart);
      this.endLog(session);
      if (session.info.alive) session.terminal.kill();
    }
    // A run whose adapter is still starting is stopped once it has started, and the close does not wait for it.
    const stops: Promise<void>[] = [];
    for (const session of this.headless.values()) {
      clearTimeout(session.limit);
      // The close changes no session's state, and a session still working is entered as the daemon's stop, before its run's end can say anything else.
      if (session.info.state === "working") this.enter(session, "failed", "daemon");
      if (session.run) stops.push(session.run.stop());
    }
    for (const stop of this.refreshStops.values()) stops.push(stop());
    this.refreshStops.clear();
    // A broad gate's command is ended as a stage's session is: its chain's run waits for the command's process, and the close waits for that run.
    for (const id of this.gates.keys()) {
      const stopping = this.stopGate(id, "daemon", "the daemon closed");
      if (stopping !== undefined) stops.push(stopping);
    }
    // The fetches under way are ended now, and the close waits for their git to exit.
    const fetched = this.fetches.close();
    this.hold?.release();
    this.hold = undefined;
    for (const client of this.clients.keys()) client.terminate();
    // A person's word whose worktree git is still reading is waited for, and then its commit and every other under way, so the close leaves no git at work in a worktree.
    const words = Promise.all(this.words.values()).then(() => Promise.all(this.wordCommits.values()));
    // A commit that does not end within the wait is ended, with its files left written, and a commit whose turn comes after it starts nothing.
    let waitTimer: NodeJS.Timeout | undefined;
    await Promise.race([words, new Promise<void>((resolve) => (waitTimer = setTimeout(resolve, this.options.commitCloseWaitMs ?? COMMIT_CLOSE_WAIT_MS)))]);
    clearTimeout(waitTimer);
    this.ending.abort();
    // A chain's run ends at its next step once the daemon has closed, and its stored chain stays `running`, which the next daemon reads as stopped and starts again (`resumeCut`).
    // A read of git under way, of the commits or of one branch, and the watch's turn, whose calls of gh the signal ended, are waited for too, so the close leaves no git and no gh at work; what a read throws is the next read's to say.
    const reads = [this.readingCommits, ...this.branchReads, this.watching].map((read) => read?.catch(() => undefined));
    await Promise.all([new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve())), ...stops, words, ...this.chains.values(), ...reads, fetched]);
    // Then the last step of the queue and the last measure: one queued after the close starts nothing, so each that runs was queued before them.
    await this.changing;
    await this.measuring;
  }

  /**
   * Queues a step on `this.changing`, behind every step queued before it,
   * and gives the promise of its end. A step that rejects holds back nothing
   * queued after it. A step whose turn comes after the daemon's close starts
   * nothing, and its promise resolves.
   */
  private queueChange(step: () => Promise<void>): Promise<void> {
    const queued = this.changing.then(() => (this.closed ? undefined : step()));
    this.changing = queued.catch(() => undefined);
    return queued;
  }

  private accept(socket: WebSocket): void {
    let authorized = false;
    // What the client sent between its hello and its `ready`, in the order it arrived.
    const early: ClientMessage[] = [];
    const helloTimer = setTimeout(() => socket.close(UNAUTHORIZED, "unauthorized"), this.options.helloTimeoutMs ?? 2000);
    socket.on("message", (raw) => {
      let message: ClientMessage;
      try {
        message = JSON.parse(String(raw)) as ClientMessage;
      } catch {
        socket.close(UNAUTHORIZED, "unauthorized");
        return;
      }
      if (!authorized) {
        clearTimeout(helloTimer);
        if (message.type !== "hello" || !this.tokenMatches(message.token)) {
          socket.close(UNAUTHORIZED, "unauthorized");
          return;
        }
        authorized = true;
        this.clients.set(socket, new Set());
        this.greeting.add(socket);
        this.checkIdle();
        void this.greet(socket, early, this.readOutside().commits);
        return;
      }
      if (this.greeting.has(socket)) early.push(message);
      else this.handle(socket, message);
    });
    socket.on("close", () => {
      clearTimeout(helloTimer);
      this.clients.delete(socket);
      this.greeting.delete(socket);
      this.checkIdle();
    });
    socket.on("error", () => socket.terminate());
  }

  /**
   * Reads again what the daemon holds from outside: the one list a client's
   * hello and a `readLists` both read, so a press reads what a window that
   * connects reads. It reads the adapter's notice where one stands, makes
   * every watched pull request due now, and reads git (`readCommitsNow`). It
   * gives that read of git, and what settles once the watch's turn that
   * reads those pull requests has ended, at once where the watch reads none.
   */
  private readOutside(): { commits: Promise<void>; pullRequests: Promise<void> } {
    // A notice that stands is read again as a window connects and at a `readLists`, so it goes once the person did what it asks. The daemon outlives the app for days, and a notice read once would stay.
    if (this.agentNotice !== null) void this.readAgentNotice();
    // Each open pull request is read again at a hello and at a `readLists`, which is when a person looks.
    this.pullRequestDue.clear();
    this.pullRequestAsks++;
    const pullRequests = new Promise<void>((resolve) => this.turnWaits.push(resolve));
    this.scheduleWatch();
    return { commits: this.readCommitsNow(), pullRequests };
  }

  /**
   * Answers a hello. The counts of new commits are read from git first
   * (`commits`, which `readOutside` started), so `ready` carries the commits
   * that landed while no client was connected and a daemon that just started
   * sends counts. Where the read takes longer than the wait, `ready` carries
   * the counts the daemon holds and the read's result follows in an inbox.
   * What the client sent meanwhile is handled after its `ready`.
   */
  private async greet(socket: WebSocket, early: ClientMessage[], commits: Promise<void>): Promise<void> {
    let waitTimer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((resolve) => {
      waitTimer = setTimeout(resolve, this.options.readyWaitMs ?? 500);
    });
    await Promise.race([commits, waited]);
    clearTimeout(waitTimer);
    // The client left, or the daemon closed, while the counts were read.
    if (!this.greeting.delete(socket)) return;
    // A client that connects reads the load and the free disk as they are now.
    this.readMachineNow();
    const machine = this.machineNow();
    this.send(socket, { type: "ready", ...this.lists(), paneKinds: [...this.options.paneKinds], headless: this.headlessList(), lastLook: this.lastLook.get(), ...(this.options.holdAwake ? { keepAwake: this.keepAwakeNow() } : {}), agentNotice: this.agentNotice, ...(this.storeNotice === null ? {} : { storeNotice: this.storeNotice }), ...this.accountsMessage(), ...(machine ? { machine } : {}), stageModels: this.stageModelsNow(), answersUnknown: true });
    for (const message of early) this.handle(socket, message);
  }

  /**
   * Answers a `readLists`: reads again what a hello reads (`readOutside`),
   * once the read of git under way has ended, since that read began before
   * the message arrived. Once git has been read and the watch's reads of the
   * pull requests have ended, or `listsWaitMs` has passed since they were
   * asked for, the client that asked is sent the four lists in an `inbox`,
   * whether or not anything changed, and then `done`. Where a read throws, it
   * is sent an `error` with the read's sentence and no `inbox`. A client that
   * left meanwhile is sent nothing.
   */
  private async answerReadLists(socket: WebSocket, requestId: number): Promise<void> {
    let waitTimer: NodeJS.Timeout | undefined;
    try {
      // What a read under way throws is not this request's to say: the read that follows reads the same, and says why.
      await this.readingCommits?.catch(() => undefined);
      const { commits, pullRequests } = this.readOutside();
      const waited = new Promise<void>((resolve) => {
        waitTimer = setTimeout(resolve, this.options.listsWaitMs ?? 5000);
      });
      await Promise.all([commits, Promise.race([pullRequests, waited])]);
    } catch (error) {
      if (!this.closed && this.clients.has(socket)) this.send(socket, { type: "error", requestId, message: `The work items were not read again: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.` });
      return;
    } finally {
      clearTimeout(waitTimer);
    }
    if (this.closed || !this.clients.has(socket)) return;
    this.send(socket, { type: "inbox", ...this.lists() });
    this.send(socket, { type: "done", requestId });
  }

  private handle(socket: WebSocket, message: ClientMessage): void {
    switch (message.type) {
      case "start": {
        // A pane runs in a work item's worktree and nowhere else: the daemon has no folder of its own to open one in.
        if (typeof message.workItemId !== "number") {
          this.send(socket, { type: "error", requestId: message.requestId, message: "a pane opens in a work item" });
          return;
        }
        const continueLatest = message.continueLatest === true;
        if (continueLatest && !this.continues(message.kind)) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `a pane of kind ${message.kind} continues no conversation` });
          return;
        }
        let own: number | null;
        try {
          // The pane's own account, where it names one, System default among them.
          own = this.accountSetting(message.accountId) ?? null;
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          return;
        }
        const worktree = this.worktreeFor(socket, message.requestId, message.workItemId);
        if (worktree === undefined) return;
        const info = this.startSession(socket, message, worktree, message.workItemId, continueLatest, own);
        // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
        this.send(socket, { type: "started", requestId: message.requestId, session: info });
        this.broadcastInbox();
        return;
      }
      case "createWorkItem": {
        const create = async (): Promise<void> => {
          try {
            // The issues are read first: two or more hand them over in one request, and so does one where the creation says so, whose work items take their names and branches from their issues, so its title, name, branch and kind of pane are not read.
            const numbers = issuesOf(message);
            const several = numbers.length > 1;
            const handing = handsOver(message, numbers) || several;
            if (handing) checkFolder(message.repo);
            else checkNaming(message);
            // A base that is no string never reaches git, and one that is reaches it only as a ref the repository holds.
            if (message.base !== undefined && typeof message.base !== "string") throw new Error(`a work item starts from a branch's name, and ${JSON.stringify(message.base)} is none`);
            // So does a branch to check out.
            if (!handing && message.branch !== undefined && typeof message.branch !== "string") throw new Error(`a work item checks out a branch by its name, and ${JSON.stringify(message.branch)} is none`);
            // A route is read before anything is made, and so is the base a merge would go into.
            const route = message.route === undefined ? null : message.route;
            if (route !== null && !isRouteChoice(route)) throw new Error(`${JSON.stringify(route)} names no route of a work item, so no work item was created.`);
            // The issue's record stands in the records, which the direct route does not write (docs/iadd.md, "A work item's route").
            if (numbers.length > 0 && route?.route === "direct") throw new Error(`the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the ${several ? "issues" : "issue"}.`);
            if (route?.destination === "merge") await this.mergeBase(message.repo, message.base, handing ? { title: "" } : message);
            if (handing) {
              await this.handOver(socket, message, numbers, route);
              return;
            }
            const [number] = numbers;
            // The issue is read again, so its record holds it as it stood when the person pressed Create, and nothing is made where gh cannot read it.
            const picked = number === undefined ? null : await this.pickedIssue(message.repo, number);
            const made = await createWorktree({ folder: message.repo, title: message.title, name: message.name, base: message.base, branch: message.branch, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase, fetches: this.fetches });
            // The issue's record is committed before the setup copies a path or runs a command, so nothing of the setup stands in the worktree an undo removes.
            const place = picked === null ? made : await this.recordPicked(made, message.title.trim() || basename(made.worktree), picked, route);
            // The included paths are copied before the work item is listed, so no pane of it starts before they stand. The command runs only as the form showed it.
            const setup = await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message));
            // A work item nobody named is called what its folder is, the number it got among it. The store adds the repository first where it does not keep it, and shows it again where it was hidden. A work item made from an issue is handed over, in a request of its own, whose batch the daemon holds it to.
            const stored = this.store.addWorkItem({ title: message.title.trim() || basename(place.worktree), ...place }, route, picked === null ? null : this.store.newRequest());
            // The times of the records are keyed by a work item's id, which `repositories.json` gives. Where that file was lost, or was refused and stated no counts, its ids begin again, so what the store holds under the id given now was an earlier work item's. It is dropped here, as the id is given, and not at the daemon's start. A refused file that states its counts keeps them (`repositories.ts#RepositoryStore`), so no id given after it is one of that file's.
            this.times.drop([stored.item.id]);
            this.flushTimes();
            // What an earlier work item's broad gate printed is kept under its id too, and is none of this one's.
            this.dropGateOutput(stored.item.id);
            // A creation is also how a repository is added, so the inbox below says what it holds of the records place.
            this.readRecords(stored.repository);
            // The issue's record was committed a moment ago, so the answer carries the issue.
            if (picked !== null) this.readRecord(stored);
            if (place.branch === null) {
              // The worktree was checked out at its base commit a moment ago, so it holds nothing new and git is not asked.
              this.commitCounts.set(stored.item.id, 0);
              if (place.baseBranch !== null) this.aheadCounts.set(stored.item.id, { ahead: 0, behind: 0 });
              this.branches.set(stored.item.id, { head: place.baseCommit, commits: [], changes: { files: 0, added: 0, removed: 0, list: [] }, inspection: null, marks: [], route: null, reviewed: null, took: null });
            } else {
              // A branch the person picked holds whatever commits it holds, so git is asked, for its inspection too.
              await this.readBranch(stored);
            }
            // The setup pane starts first, and the answer carries the pane the creation named. A worktree whose setup runs no pane is measured now, and one whose setup runs at that pane's exit.
            if (this.startSetup(socket, message, stored.item.id, place.worktree, setup)?.state !== "running") this.measureWorktree(stored.item.id);
            const workItem = this.workItemOf(stored);
            const session = this.startSession(socket, message, workItem.worktree, workItem.id);
            this.send(socket, { type: "workItemCreated", requestId: message.requestId, workItem, session });
            this.broadcastInbox();
            // The route the person left to the orchestrator is judged from the issue once its records stand (`judgeRoute`).
            if (picked !== null && route?.route === "left") this.judgeRoute(stored.item.id);
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void this.queueChange(create);
        return;
      }
      case "listIssues": {
        const list = async (): Promise<void> => {
          try {
            const repo = await this.issuesRepository(message.repo);
            const listed = await listIssues(this.githubCli(await this.commandEnvironment(), repo, "list the issues"));
            this.send(socket, { type: "issues", requestId: message.requestId, ...listed });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A list is a read of GitHub, so it waits behind no creation.
        void list();
        return;
      }
      case "readIssue": {
        const view = async (): Promise<void> => {
          try {
            const { number } = message as { number: unknown };
            if (typeof number !== "number" || !Number.isSafeInteger(number) || number < 1) throw new Error(`an issue is read by its number, and ${JSON.stringify(number)} is none`);
            const repo = await this.issuesRepository(message.repo);
            const issue = await readIssue(this.githubCli(await this.commandEnvironment(), repo, "read the issue"), number);
            this.send(socket, { type: "issue", requestId: message.requestId, issue });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void view();
        return;
      }
      case "searchIssues": {
        const search = async (): Promise<void> => {
          try {
            const { words } = message as { words: unknown };
            if (typeof words !== "string" || words.trim() === "") throw new Error(`issues are searched by words, and ${JSON.stringify(words)} holds none`);
            const repo = await this.issuesRepository(message.repo);
            const found = await searchIssues(this.githubCli(await this.commandEnvironment(), repo, "search the issues"), words);
            this.send(socket, { type: "foundIssues", requestId: message.requestId, words, ...found });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A search is a read of GitHub, as a list is, so it waits behind no creation.
        void search();
        return;
      }
      case "planWorkItem": {
        const plan = async (): Promise<void> => {
          try {
            checkNaming(message);
            const planned = await planWorktree({ folder: message.repo, title: message.title, name: message.name, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase });
            // The files are read from the main checkout, as a creation reads them. One that cannot be read names nothing here, and a creation says why.
            const repo = await repositoryOf(message.repo).catch(() => null);
            const named = repo === null ? { include: false, command: null } : await readSetup(repo).catch(() => ({ include: false, command: null }));
            const disk = this.planDisk(repo);
            // Whether the form offers a route is read from the main checkout, as a repository's chain is (`readRecords`).
            this.send(socket, { type: "workItemPlan", requestId: message.requestId, ...planned, setupCommand: named.command, includes: named.include, ...(disk === undefined ? {} : { disk }), owl: repo !== null && onOwlChain(repo), personMerges: this.personMergesOf(repo) });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A plan is a read, so it is answered while a creation is under way and can name what that creation is about to take.
        void plan();
        return;
      }
      case "fetchBase": {
        const fetch = async (): Promise<void> => {
          try {
            // A folder that is not absolute would have git answer for the folder the daemon itself runs in, and a base that is no string never reaches git.
            if (typeof message.repo !== "string" || !isAbsolute(message.repo)) throw new Error(`the repository folder has to be a whole path from /, and ${JSON.stringify(message.repo)} is not`);
            if (typeof message.base !== "string") throw new Error(`a fetch names a branch, and ${JSON.stringify(message.base)} is none`);
            const fetched = await this.fetches.fetch(await repositoryOf(message.repo), message.base, { reuse: false });
            this.send(socket, { type: "baseFetched", requestId: message.requestId, ...fetched });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A fetch takes no branch and no folder, so it waits behind no creation, and a creation of the same base joins it.
        void fetch();
        return;
      }
      case "addRepository": {
        const add = async (): Promise<void> => {
          try {
            // A folder that is not absolute, the empty one among them, would have git answer for the folder the daemon itself runs in.
            if (typeof message.folder !== "string" || !isAbsolute(message.folder)) throw new Error("a repository is added by a folder inside it");
            const { repository, changed } = this.store.addRepository(await repositoryOf(message.folder));
            // Read at the addition, so the inbox that lists the repository says what it holds of the records place.
            const read = this.readRecords(repository);
            // The answer first, so the client that asked knows its request was carried out when the inbox lists the repository.
            this.send(socket, { type: "done", requestId: message.requestId });
            if (changed || read) this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // The store holds a folder once however many adds of it arrive together, so an add does not wait behind the creations.
        void add();
        return;
      }
      case "setRepository": {
        try {
          const { name, icon, defaultBase, hidden } = message;
          if ((name !== undefined && !isTextOrNull(name)) || (icon !== undefined && !isTextOrNull(icon)) || (defaultBase !== undefined && !isTextOrNull(defaultBase)) || (hidden !== undefined && typeof hidden !== "boolean")) {
            throw new Error("a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false");
          }
          // An empty name and an empty icon are none: the repository is then named by its folder, and shows no icon.
          const trimmed = (text: string | null | undefined): string | null | undefined => (typeof text === "string" ? text.trim() || null : text);
          const character = trimmed(icon);
          if (typeof character === "string" && characters(character) > 1) throw new Error("An icon is one character.");
          const accountId = this.accountSetting(message.accountId);
          const personMerges = personMergesSetting(message.personMerges);
          const changed = this.store.setRepository(message.id, { name: trimmed(name), icon: character, defaultBase, hidden, accountId, personMerges });
          if (changed === undefined) throw new Error(`no repository ${String(message.id)}`);
          // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
          this.send(socket, { type: "done", requestId: message.requestId });
          if (changed) this.broadcastInbox();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "addAccount": {
        void this.addAccount(socket, message);
        return;
      }
      case "setDefaultAccount": {
        try {
          const { id } = message as { id: unknown };
          if (typeof id !== "number") throw new Error("The default account is named by its id.");
          const changed = this.accounts.setDefault(id);
          // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
          this.send(socket, { type: "done", requestId: message.requestId });
          if (changed) this.broadcastAccounts();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "renameAccount": {
        try {
          const { id, name } = message as { id: unknown; name: unknown };
          if (typeof id !== "number" || typeof name !== "string") throw new Error("An account is renamed by its id and a name.");
          // The store refuses an empty name, System default and an id it keeps no account under, in its own words.
          const changed = this.accounts.rename(id, name);
          // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
          this.send(socket, { type: "done", requestId: message.requestId });
          if (changed) this.broadcastAccounts();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "removeAccount": {
        void this.removeAccount(socket, message);
        return;
      }
      case "signIn": {
        void this.signIn(socket, message);
        return;
      }
      case "changeAccount": {
        void this.changeAccount(socket, message);
        return;
      }
      case "refreshUsage": {
        void this.refreshUsage(socket, message);
        return;
      }
      case "readSignIn": {
        const read = async (): Promise<void> => {
          try {
            const { id } = message as { id: unknown };
            if (typeof id !== "number") throw new Error("An account is named by its id.");
            const changed = await this.readLogin(this.loginsOf(id).account);
            // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
            this.send(socket, { type: "done", requestId: message.requestId });
            if (changed) this.broadcastAccounts();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void read();
        return;
      }
      case "removeRepository": {
        // How many of the repository's work items this removal deleted from disk before it ended, as it was asked or at a refusal.
        let deleted = 0;
        const remove = async (): Promise<void> => {
          try {
            const { workItems, running, delete: chosen } = message as { workItems: unknown; running: unknown; delete?: unknown };
            if (!isIds(workItems) || !isRunning(running)) throw new Error("a removal names the repository's work items and its running sessions");
            const repository = this.store.repository(message.id);
            if (!repository) throw new Error(`no repository ${String(message.id)}`);
            const items = [...repository.workItems];
            const ids = new Set(items.map((item) => item.id));
            // Every work item that leaves the lists is one the person read by name.
            if ([...ids].some((id) => !workItems.includes(id))) throw new Error("A work item was added since you looked. Read it again.");
            if (chosen === undefined) {
              await this.endSessions(ids, running, "ended when a removal of its repository began", "A session did not end in time, so nothing was removed. Try again.");
              // Nothing on disk is touched: the repository, each worktree's folder and each branch stay.
              this.dropWorkItems(ids);
            } else {
              // Every work item that is deleted is one whose loss the person read, so each has its stamp before the first is touched.
              if (!isDeletion(chosen) || items.some((item) => typeof chosen.stamps[item.id] !== "string")) throw new Error("a removal that deletes names the stamp of each work item's loss, and whether it is forced");
              // No delete begins while an archive is ending the sessions of one of them.
              const archived = items.find((item) => this.archiving.has(item.id));
              if (archived) throw new Error(this.archivingSays(archived.id));
              // Every running session is one the person was told of, before the first delete ends any.
              this.runningTold(ids, running);
              for (const id of ids) this.deleting.add(id);
              try {
                // One after another, each as a delete of its own. The first that is refused or fails ends the removal, and the ones before it are gone.
                for (const item of items) {
                  await this.deleteOne(item.id, chosen.stamps[item.id] as string, chosen.force, running).catch((error: unknown) => {
                    throw new Error(`${item.title}: ${error instanceof Error ? error.message : String(error)}`);
                  });
                  deleted++;
                }
              } finally {
                for (const id of ids) this.deleting.delete(id);
              }
            }
            // The repository's own folder is not touched here, whatever was chosen.
            this.store.removeRepository(repository.id);
            this.records.delete(repository.id);
            this.repositoryChains.delete(repository.id);
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the removal.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
            this.checkIdle();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
            // The work items deleted before the refusal are gone, and every client's lists say so.
            if (deleted > 0) {
              this.broadcastInbox();
              this.checkIdle();
            }
          }
        };
        void this.queueChange(remove);
        return;
      }
      case "planRecords": {
        const plan = async (): Promise<void> => {
          try {
            const repository = this.store.repository(message.id);
            if (!repository) throw new Error(`no repository ${String(message.id)}`);
            if (typeof message.broadGate !== "string") throw new Error("a plan of the records place names the broad gate command, which may be empty");
            // A main checkout whose records stand in the earlier form is offered their move, and no setup beside them.
            if (this.migrates(repository.folder)) {
              const moving = await planMigration(repository.folder, this.version());
              const { from, moves, removes, writes, branch, subject, blocked, stamp } = moving;
              this.send(socket, { type: "recordsPlan", requestId: message.requestId, id: repository.id, plan: { branch, subject, files: writes, blocked, proposedBroadGate: null, move: null, migration: from === null ? null : { from, moves, removes }, unread: [], stamp } });
              return;
            }
            const made = await planRecords(repository.folder, message.broadGate, this.version());
            this.send(socket, { type: "recordsPlan", requestId: message.requestId, id: repository.id, plan: { ...made, unread: made.move ? await this.unreadRecords(repository.id) : [] } });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A plan writes nothing, so it is answered while a creation or a delete is under way.
        void plan();
        return;
      }
      case "setUpRecords": {
        const setUp = async (): Promise<void> => {
          try {
            const repository = this.store.repository(message.id);
            if (!repository) throw new Error(`no repository ${String(message.id)}`);
            const { broadGate, stamp } = message as { broadGate: unknown; stamp: unknown };
            if (typeof broadGate !== "string" || typeof stamp !== "string") throw new Error("a setup of the records place names the broad gate command and the stamp of the plan the person read");
            if (this.migrates(repository.folder)) await migrateRecords(repository.folder, this.version(), stamp, this.options.commitLimitMs);
            else await setUpRecords(repository.folder, broadGate, this.version(), stamp, this.options.commitLimitMs);
            const read = this.readRecords(repository);
            // The answer first, so the client that asked knows its request was carried out when the inbox carries what the repository holds now.
            this.send(socket, { type: "done", requestId: message.requestId });
            if (read) this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A setup commits in the main checkout, so it waits behind the creations, the renames of a branch and the deletes.
        void this.queueChange(setUp);
        return;
      }
      case "addGroup": {
        try {
          if (typeof message.name !== "string") throw new Error("a group is added to a repository under a name");
          const name = message.name.trim();
          if (name === "") throw new Error("Give the group a name.");
          if (this.store.addGroup(message.repoId, name) === undefined) throw new Error(`no repository ${String(message.repoId)}`);
          // The answer first, so the client that asked knows its request was carried out when the inbox lists the group.
          this.send(socket, { type: "done", requestId: message.requestId });
          this.broadcastInbox();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "setWorkItem": {
        try {
          const { pinned, muted, groupId } = message;
          if ((pinned !== undefined && typeof pinned !== "boolean") || (muted !== undefined && typeof muted !== "boolean")) throw new Error("a work item's pin and its mute are each true or false");
          if (groupId !== undefined && groupId !== null && typeof groupId !== "number") throw new Error("a work item's group is a group's id, or null for none");
          // A work item stands in a group of its own repository, and in no other's.
          const held = this.store.workItem(message.id);
          if (typeof groupId === "number" && held && !held.repository.groups.some((group) => group.id === groupId)) throw new Error(`Group ${String(groupId)} is no group of the work item's repository.`);
          const accountId = this.accountSetting(message.accountId);
          const changed = this.store.setWorkItem(message.id, { pinned, muted, groupId, accountId });
          if (changed === undefined) throw new Error(`no work item ${String(message.id)}`);
          // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
          this.send(socket, { type: "done", requestId: message.requestId });
          if (changed) this.broadcastInbox();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "reverseDecision": {
        const reverse = async (): Promise<void> => {
          try {
            const { workItemId, decisionId, message: typed } = message as { workItemId: unknown; decisionId: unknown; message: unknown };
            if (typeof workItemId !== "number" || typeof decisionId !== "number" || typeof typed !== "string") throw new Error("a reversal names a work item, a decision of it and a message");
            const said = cutText(typed.trim());
            if (said === "") throw new Error("Say why the decision is reversed.");
            // The writer refuses an id the record holds no decision of and a decision that does not stand `decided`, in its own words.
            await this.personWrote(workItemId, (text) => withReversal(text, decisionId, said));
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the reversal.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // Git says where the worktree stands before the word is written, so the answer comes after this call has returned.
        void reverse();
        return;
      }
      case "markStepTaken": {
        const mark = async (): Promise<void> => {
          try {
            const { workItemId, stepId } = message as { workItemId: unknown; stepId: unknown };
            if (typeof workItemId !== "number" || typeof stepId !== "number") throw new Error("a mark names a work item and a step of it");
            // The writer refuses an id the record holds no step of and a step taken already, in the words the window shows.
            await this.personWrote(workItemId, (text) => withStepTaken(text, stepId));
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the mark.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // As a reversal is: the answer comes after git has said where the worktree stands.
        void mark();
        return;
      }
      case "answerQuestions": {
        const answer = async (): Promise<void> => {
          try {
            const { workItemId, answers } = message as { workItemId: unknown; answers: unknown };
            const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { questionId?: unknown; answer?: unknown }) : undefined;
            if (typeof workItemId !== "number" || !given || !given.every((answer) => typeof answer.questionId === "number" && typeof answer.answer === "string")) throw new Error("an answer names a work item and gives an answer to each of its open questions");
            await this.personWrote(workItemId, (text) => {
              // The open questions are read from the text the write is applied to, so the answers are held against the record as it stands at the write. A question of the batch is answered with its request's (`answerBatch`), and these are the questions that park.
              const questions = readDecisionRecord(text).questions;
              const open = questions.filter((question) => question.asked === "park" && question.state.is === "open");
              const batched = given.find(({ questionId }) => questions.some((question) => question.id === questionId && question.asked === "batch" && question.state.is === "open"));
              if (open.length === 0 && batched === undefined) throw new Error(`Work item ${String(workItemId)} waits for no answer.`);
              const said = new Map<number, string>();
              for (const { questionId, answer } of given as { questionId: number; answer: string }[]) {
                if (questionId === batched?.questionId) throw new Error(inBatchSays(questionId));
                if (!open.some((question) => question.id === questionId)) throw new Error(`Work item ${String(workItemId)} holds no open question ${String(questionId)}.`);
                if (said.has(questionId)) throw new Error(`Question ${String(questionId)} is answered twice.`);
                said.set(questionId, cutText(answer.trim()));
                if (said.get(questionId) === "") throw new Error(`Give an answer to question ${String(questionId)}.`);
              }
              const left = open.find((question) => !said.has(question.id));
              if (left) throw new Error(`Question ${String(left.id)} has no answer.`);
              return [...said].reduce((next, [questionId, answer]) => withAnswer(next, questionId, answer), text);
            });
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the answers.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
            // The answers left the record with no open question, so a chain they parked runs the step it owes. Its start waits where `startChain`'s does.
            if (this.store.workItem(workItemId)?.item.chain?.state === "parked") void this.queueChange(() => this.resumeChain(workItemId));
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // As a reversal is: the answer comes after git has said where the worktree stands.
        void answer();
        return;
      }
      case "answerBatch": {
        const answer = async (): Promise<void> => {
          try {
            await this.answerBatch(message as { request: unknown; answers: unknown });
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the answers.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
            // The answers left the batch with no open question, so the chains it held start, with no other word (`answerBatch` refused every other request).
            this.startRequest((message as { request: number }).request);
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // As an answer to a park is: the answer comes after git has said where each worktree stands.
        void answer();
        return;
      }
      case "changeRoute": {
        const change = async (): Promise<void> => {
          try {
            const held = await this.changeRoute(message as { workItemId: unknown; route: unknown; grounds: unknown });
            // The answer first, so the client that asked knows its change was taken when the inbox carries it.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
            await this.commitRouteChange(held, false);
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // As an answer to the batch is: the answer comes after git has said where the worktree stands.
        void change();
        return;
      }
      case "planRename": {
        const plan = async (): Promise<void> => {
          try {
            if (typeof message.title !== "string") throw new Error("a rename's plan needs the work item's new name");
            const held = this.store.workItem(message.id);
            if (!held) throw new Error(`no work item ${String(message.id)}`);
            const { branch, ownsBranch, worktree } = held.item;
            // A work item with no branch yet is planned the branch a rename makes.
            this.send(socket, { type: "renamePlan", requestId: message.requestId, ...(branch === null ? await planBranchMaking(held.repository.folder, worktree, message.title) : await planBranchRename(held.repository.folder, branch, message.title, ownsBranch)) });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A plan is a read, so it is answered while a creation or a rename is under way.
        void plan();
        return;
      }
      case "renameWorkItem": {
        const rename = async (): Promise<void> => {
          // Whether this rename is the one that holds the work item's reads off. A rename of the name alone holds none, and ends no other rename's hold.
          let holds = false;
          try {
            if (typeof message.title !== "string" || typeof message.branch !== "boolean") throw new Error("a rename needs the work item's new name, and whether its branch is renamed too");
            const title = message.title.trim();
            if (title === "") throw new Error("Give the work item a name.");
            const held = this.store.workItem(message.id);
            if (!held) throw new Error(`no work item ${String(message.id)}`);
            let { branch, ownsBranch } = held.item;
            // The work item's directory, where the rename wrote the new branch into its routing.
            let routed: string | null = null;
            if (message.branch) {
              // A chain finds the work item's directory by the branch its routing names, at each stage.
              if (this.chains.has(message.id)) throw new Error("The work item's chain is running, and it finds the work item's records by the branch's name. Rename the branch once the chain rests.");
              // The conditions the person's dialog read are read again here, at the rename, and nothing is changed where one no longer holds or git refuses.
              if (branch === null) {
                // A work item with no branch yet gets its branch, at the commit its worktree's HEAD stands at, committed or not. No routing names a work item with no branch, so none is rewritten.
                const plan = await planBranchMaking(held.repository.folder, held.item.worktree, title);
                if (plan.blocked !== null || plan.branch === null) throw new Error(plan.blocked ?? "The name names no branch.");
                await makeBranch(held.item.worktree, plan.branch);
                branch = plan.branch;
                ownsBranch = true;
              } else {
                const plan = await planBranchRename(held.repository.folder, branch, title, ownsBranch);
                if (plan.blocked !== null || plan.branch === null) throw new Error(plan.blocked ?? "The name names no branch.");
                this.renaming.add(message.id);
                holds = true;
                await renameBranch(held.repository.folder, branch, plan.branch);
                // The work item's directory is found by the branch its routing names, so the row follows the branch while the reads are still held off.
                routed = this.routeRenamed(held.item.worktree, branch, plan.branch);
                branch = plan.branch;
              }
            }
            // What was read of the branch is kept by the work item's id, and its head did not move, so the counts and the commits stand.
            const changed = this.store.setWorkItem(message.id, { title, branch, ownsBranch });
            if (routed !== null) this.commitWord(held, routed, "chore: name the renamed branch in the work item's routing");
            this.send(socket, { type: "done", requestId: message.requestId });
            if (changed) this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          } finally {
            if (holds) this.renaming.delete(message.id);
          }
        };
        // A rename that takes a branch waits behind the creations and the other renames. One of the name alone takes none, and runs at once.
        if (message.branch === true) void this.queueChange(rename);
        else void rename();
        return;
      }
      case "archiveWorkItem": {
        const archive = async (): Promise<void> => {
          try {
            const { id } = message;
            const { running } = message as { running: unknown };
            if (!isRunning(running)) throw new Error("an archive names the work item's running sessions");
            const held = this.store.workItem(id);
            if (!held) throw new Error(`no work item ${String(id)}`);
            // A delete that is under way ends the work item's sessions itself, and an archive beside it would end them a second time under words of its own.
            if (this.deleting.has(id)) throw new Error(`work item ${String(id)} is being deleted`);
            // A work item that is archived, or that another archive is ending the sessions of, is archived by this one no second time.
            if (held.item.archivedAt === null && !this.archiving.has(id)) {
              this.archiving.add(id);
              try {
                // Nothing on disk is touched, so a pane that outlives the wait holds nothing back: the work item is archived, and the pane is listed as exited once its process ends.
                await this.endSessions(new Set([id]), running, "ended when the work item was archived", null);
              } finally {
                this.archiving.delete(id);
              }
              // A removal of its repository can take the work item out of the store while the archive waits.
              if (this.store.setWorkItem(id, { archivedAt: (this.options.now ?? Date.now)() }) === undefined) throw new Error(`no work item ${String(id)}`);
              // No pass reads an archived work item, so its record is read here, as it stands at the archive.
              this.readRecord(held);
              this.flushTimes();
              // The answer first, so the client that asked knows its request was carried out when the inbox carries the archive.
              this.send(socket, { type: "done", requestId: message.requestId });
              this.broadcastInbox();
              return;
            }
            this.send(socket, { type: "done", requestId: message.requestId });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // An archive takes and gives up no branch, so it does not wait behind the creations.
        void archive();
        return;
      }
      case "restoreWorkItem": {
        try {
          const changed = this.store.setWorkItem(message.id, { archivedAt: null });
          if (changed === undefined) throw new Error(`no work item ${String(message.id)}`);
          this.send(socket, { type: "done", requestId: message.requestId });
          if (!changed) return;
          // Neither git nor the record was read for the work item while it was archived, so its record is read now, and its branch, and not at the next read of them all.
          const held = this.store.workItem(message.id);
          if (held) {
            this.readRecord(held);
            this.flushTimes();
          }
          this.broadcastInbox();
          if (held) this.readBranchNow(held.item.id);
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "readLoss": {
        const read = async (): Promise<void> => {
          try {
            const held = this.store.workItem(message.id);
            if (!held) throw new Error(`no work item ${String(message.id)}`);
            this.send(socket, { type: "workItemLoss", requestId: message.requestId, id: held.item.id, loss: await readLoss(held.repository.folder, removedBranch(held.item), held.item.worktree) });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A read of a loss changes nothing, so it is answered while a creation or a delete is under way.
        void read();
        return;
      }
      case "deleteWorkItem": {
        const remove = async (): Promise<void> => {
          try {
            const { id } = message;
            const { stamp, force, running } = message as { stamp: unknown; force: unknown; running: unknown };
            if (typeof stamp !== "string" || typeof force !== "boolean" || !isRunning(running)) throw new Error("a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions");
            this.deleting.add(id);
            try {
              await this.deleteOne(id, stamp, force, running);
            } finally {
              this.deleting.delete(id);
            }
            // The answer first, so the client that asked knows its request was carried out when the inbox carries the delete.
            this.send(socket, { type: "done", requestId: message.requestId });
            this.broadcastInbox();
            this.checkIdle();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // A delete gives up a branch, so it waits behind the creations, the renames of a branch and the other deletes.
        void this.queueChange(remove);
        return;
      }
      case "runSetup": {
        const run = async (): Promise<void> => {
          try {
            const { workItemId } = message;
            if (typeof workItemId !== "number" || typeof message.cols !== "number" || typeof message.rows !== "number") throw new Error("a run of the setup names a work item and the size of its pane");
            // Nothing runs in a work item the daemon does not list, nor in an archived one, nor in one being deleted.
            if (this.worktreeFor(socket, message.requestId, workItemId) === undefined) return;
            const held = this.store.workItem(workItemId);
            if (!held) throw new Error(`no work item ${String(workItemId)}`);
            const earlier = held.item.setup;
            if (earlier?.state === "running") throw new Error(`The setup of work item ${String(workItemId)} is still running.`);
            const setup = await beginSetup(held.repository.folder, held.item.worktree, this.options.now ?? Date.now, shownCommand(message));
            if (setup === null) throw new Error(`${held.repository.folder} names no setup: it holds neither ${INCLUDE_FILE} nor ${SETUP_FILE}.`);
            // An archive or a delete may have begun during the copy, and no pane starts in either.
            if (this.worktreeFor(socket, message.requestId, workItemId) === undefined) return;
            // The earlier setup pane, which has exited, leaves the lists, and the record names the new one.
            const before = earlier?.paneId ?? null;
            if (before !== null && this.sessions.get(before)?.info.alive === false) this.sessions.delete(before);
            const recorded = this.startSetup(socket, message, workItemId, held.item.worktree, setup);
            const pane = recorded?.paneId === null || recorded?.paneId === undefined ? undefined : this.sessions.get(recorded.paneId);
            // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
            this.send(socket, pane ? { type: "started", requestId: message.requestId, session: pane.info } : { type: "done", requestId: message.requestId });
            this.broadcastInbox();
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        // It copies into a worktree, so it waits behind the creations and the deletes, and no delete removes the folder meanwhile.
        void this.queueChange(run);
        return;
      }
      case "attach": {
        const session = this.sessions.get(message.id);
        if (!session) return;
        // The replay holds everything printed before this point and live output follows it,
        // so the client draws each line once.
        this.send(socket, { type: "replay", id: message.id, data: session.output.text() });
        this.clients.get(socket)?.add(message.id);
        return;
      }
      case "detach":
        // The session, its process and its kept output stay as they are, and the next `attach` replays what the client missed.
        this.clients.get(socket)?.delete(message.id);
        return;
      case "forget":
        // A person cleared or reset the pane in a window. Without this the next replay would draw again what they cleared. A clear asks with `keepModes` that the modes the pane's program set are kept, and the next replay then opens with them. A reset does not ask, and the next replay sets no mode.
        this.sessions.get(message.id)?.output.clear(message.keepModes === true);
        return;
      case "close": {
        const session = this.sessions.get(message.id);
        if (!session) return;
        this.closePane(session);
        return;
      }
      case "setPane": {
        try {
          const { id, name, colour } = message as { id: unknown; name?: unknown; colour?: unknown };
          const session = typeof id === "number" ? this.sessions.get(id) : undefined;
          if (!session) throw new Error(`No pane ${String(id)} is open.`);
          if (session.info.workItemId === null) throw new Error("A sign-in pane has no tab to name or colour.");
          if (name !== undefined && name !== null && typeof name !== "string") throw new Error("A pane's name is a text, or null for none.");
          const given = typeof name === "string" ? name.trim() : name;
          if (typeof given === "string" && given.length > PANE_NAME_CHARS) throw new Error(`A pane's name is ${String(PANE_NAME_CHARS)} characters at most.`);
          if (colour !== undefined && colour !== null && !(TAB_COLOURS as readonly unknown[]).includes(colour)) throw new Error(`A tab's colour is ${TAB_COLOURS.slice(0, -1).join(", ")} or ${String(TAB_COLOURS.at(-1))}, or null for none.`);
          // Nothing is set before every field has been read, so a refusal sets nothing of the message.
          const before = { name: session.info.name ?? null, colour: session.info.colour ?? null };
          if (given !== undefined) session.info.name = given === "" || given === null ? null : given;
          if (colour !== undefined) session.info.colour = colour as TabColour | null;
          // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
          this.send(socket, { type: "done", requestId: message.requestId });
          if (session.info.name !== before.name || session.info.colour !== before.colour) this.broadcastInbox();
        } catch (error) {
          this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        }
        return;
      }
      case "stopHeadless": {
        const session = this.headless.get(message.id);
        if (!session) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `no headless session ${String(message.id)}` });
          return;
        }
        // The answer first, so the client that asked knows its request was carried out when every client is told of the session.
        this.send(socket, { type: "done", requestId: message.requestId });
        if (session.info.state === "working" || session.info.state === "queued") void this.stopHeadless(session, "the session was stopped at a request before it finished", "request");
        return;
      }
      case "stopGate": {
        const { workItemId } = message as { workItemId: unknown };
        if (typeof workItemId !== "number" || !this.gates.has(workItemId)) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `No broad gate of work item ${String(workItemId)} is running.` });
          return;
        }
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the stopped chain.
        this.send(socket, { type: "done", requestId: message.requestId });
        void this.stopGate(workItemId, "request", "the command was stopped at a request before it ended");
        return;
      }
      case "readGateOutput": {
        const held = this.store.workItem(message.workItemId);
        if (!held) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `no work item ${String(message.workItemId)}` });
          return;
        }
        const text = this.gateOutput(held.item.id);
        if (text === null) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `Owlery keeps no output of a broad gate of work item ${String(held.item.id)}.` });
          return;
        }
        this.send(socket, { type: "gateOutput", requestId: message.requestId, workItemId: held.item.id, text, cut: outputCut(text, this.options.gateOutputChars ?? GATE_OUTPUT_CHARS) });
        return;
      }
      case "readLedger": {
        const held = this.store.workItem(message.workItemId);
        if (!held) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `no work item ${String(message.workItemId)}` });
          return;
        }
        // From the work item's creation on, so the entries of an earlier work item that had its id, before `repositories.json` was lost or was refused stating no counts, are not read as its own.
        const { entries, unread } = this.ledger.read(held.item.id, held.item.createdAt);
        this.send(socket, { type: "ledger", requestId: message.requestId, workItemId: held.item.id, entries, unread });
        return;
      }
      case "readBackRecords": {
        const answer = async (): Promise<void> => {
          try {
            const held = this.store.workItem(message.workItemId);
            if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
            const { item } = held;
            const head = await recordsHead(held);
            const directory = workItemDirectory(item.worktree, item.branch);
            // The inspection the records are read with is the one the head holds, read again, so the commit that lapsed it is named for that head.
            const records = directory === null ? noBackRecords(head) : await backRecords(item.worktree, directory, head, await workItemInspection(item, head));
            this.send(socket, { type: "backRecords", requestId: message.requestId, workItemId: item.id, records: backRecordsOf(records) });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void answer();
        return;
      }
      case "readRecordFile": {
        const answer = async (): Promise<void> => {
          try {
            const held = this.store.workItem(message.workItemId);
            if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
            const { item } = held;
            // The path is a client's, so it is read as whatever arrived.
            const path: unknown = message.path;
            if (!insideDirectory(path)) throw new Error(`Owlery reads a record only inside the work item's directory, and \`${String(path)}\` is not inside it.`);
            const directory = workItemDirectory(item.worktree, item.branch);
            if (directory === null) throw new Error(`The worktree of work item ${String(item.id)} holds no directory of its own, so it holds no record.`);
            const head = await recordsHead(held);
            // A read whose head git named after the daemon's close reads no record's text, and the close ended the client it would answer.
            if (this.closed) return;
            const text = await blobAt(item.worktree, head, join(relative(item.worktree, directory), path));
            if (text === null) throw new Error(`The head \`${head.slice(0, 7)}\` holds no file at \`${path}\` in the work item's directory.`);
            const chars = this.options.gateOutputChars ?? GATE_OUTPUT_CHARS;
            this.send(socket, { type: "recordFile", requestId: message.requestId, workItemId: item.id, path, text: text.slice(0, chars), cut: text.length > chars });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void answer();
        return;
      }
      case "looked": {
        // No client is told: the look reaches a client in its `ready`, and an inbox sent here would redraw every window as one loses focus.
        try {
          this.lastLook.record((this.options.now ?? Date.now)(), this.sessionList(), this.workItemList());
        } catch (error) {
          // The message has no answer to carry an error, and the look is held in memory whether or not it was written.
          console.error(`the last look was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        return;
      }
      case "setKeepAwake": {
        // A daemon that can hold nothing takes no choice, and a choice that already stands changes nothing.
        if (!this.options.holdAwake || !isKeepAwakeChoice(message.choice) || message.choice === this.keepAwake.get()) return;
        try {
          this.keepAwake.set(message.choice);
        } catch (error) {
          // The message has no answer to carry an error, and the choice is held in memory whether or not it was written.
          console.error(`the choice of when to keep the Mac awake was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        // Where the choice moved the hold, the message that says so carries the choice too.
        if (!this.settleHold()) this.broadcastKeepAwake();
        return;
      }
      case "setStageModel": {
        // Both values are read before either is taken, so a refusal changes nothing.
        if (!isStageName(message.stage)) {
          this.send(socket, { type: "error", requestId: message.requestId, message: noStageSays(message.stage) });
          return;
        }
        if (message.model !== null && !isModelChoice(message.model)) {
          this.send(socket, { type: "error", requestId: message.requestId, message: noChoiceSays(message.model) });
          return;
        }
        try {
          this.stageModels.set(message.stage, message.model);
        } catch (error) {
          // The default is held in memory whether or not it was written, so the request is carried out.
          console.error(`the default model of a stage was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcast({ type: "stageModels", stageModels: this.stageModelsNow() });
        return;
      }
      case "setCaps": {
        if (!this.options.machine) {
          this.send(socket, { type: "error", requestId: message.requestId, message: "This daemon keeps no cap on the machine." });
          return;
        }
        // Every value is read before any is taken, so a refusal changes nothing.
        const changes: Partial<Record<Cap, number | null>> = {};
        const before = this.limits.get();
        for (const cap of CAPS) {
          const value: unknown = message[cap];
          if (value === undefined) continue;
          const refusal = value === null ? null : capRefusal(cap, value, this.reading?.cores);
          if (refusal !== null) {
            this.send(socket, { type: "error", requestId: message.requestId, message: refusal });
            return;
          }
          if (value !== before[cap]) changes[cap] = value as number | null;
        }
        if (Object.keys(changes).length > 0) {
          try {
            this.limits.set(changes);
          } catch (error) {
            // The caps are held in memory whether or not they were written.
            console.error(`the caps on the machine were not written: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
        this.send(socket, { type: "done", requestId: message.requestId });
        if (Object.keys(changes).length > 0) {
          // A changed scrollback moves the size of every pane's buffer, and a smaller one drops the older output at once.
          if (changes.scrollback !== undefined) for (const session of this.sessions.values()) session.output.setLimit(this.outputLimit());
          // A cap that rose starts the sessions that waited for it first, so the machine every client is told holds them as running.
          this.drainQueue();
          // A changed limit on heavy commands gives the next turns at once where it rose, and the keeper's watcher then tells every client the machine.
          if (changes.heavyCommands !== undefined) this.turns.setLimit(this.heavyLimit());
          else this.broadcastMachine();
        }
        return;
      }
      case "readHeavyRuns": {
        if (!this.options.machine) return;
        const runs = this.options.runDir === undefined ? [] : readHeavyRuns(this.options.runDir);
        this.send(socket, { type: "heavyRuns", runs: heavyRan(runs, (repo, folder) => this.repositoryName(repo, folder)) });
        return;
      }
      case "readMachine": {
        this.readMachineNow();
        const machine = this.machineNow();
        if (machine) this.send(socket, { type: "machine", machine });
        return;
      }
      case "readLists":
        void this.answerReadLists(socket, message.requestId);
        return;
      case "input":
        this.sessions.get(message.id)?.terminal.write(message.data);
        return;
      case "resize": {
        const session = this.sessions.get(message.id);
        // A window fits the screen it shows an exited pane on. The pseudo-terminal of a process that exited is closed, and a size set on it throws.
        if (session?.info.alive) session.terminal.resize(message.cols, message.rows);
        if (session && typeof message.cols === "number" && typeof message.rows === "number") session.size = { cols: message.cols, rows: message.rows };
        return;
      }
      default: {
        // A window of a later build sends requests this daemon does not know. It is refused at once, through the path every refusal takes, so nothing in the window waits for it, and `unknown` lets the window say that a restart of the daemon brings the request in. A message of such a type with no numeric `requestId` names nothing to answer, and is dropped.
        const { type, requestId } = message as { type?: unknown; requestId?: unknown };
        if (typeof requestId === "number") this.send(socket, { type: "error", requestId, unknown: true, message: `This daemon does not know the request "${String(type)}".` });
        return;
      }
    }
  }

  /** Why nothing starts in a work item now, a pane, a headless session and a stage of a chain alike, or null where one can. */
  private whyNoRun(workItemId: number): string | null {
    const workItem = this.store.workItem(workItemId)?.item;
    if (!workItem) return `no work item ${String(workItemId)}`;
    // Nothing runs in an archived work item, nor in one an archive is ending the sessions of.
    if (workItem.archivedAt !== null || this.archiving.has(workItem.id)) return `work item ${workItem.id} is archived, restore it first`;
    // Nor in one a delete is under way for: git is about to remove its folder.
    if (this.deleting.has(workItem.id)) return `work item ${workItem.id} is being deleted`;
    // A person can remove a worktree's folder by hand, and a process cannot start in it.
    if (!existsSync(workItem.worktree)) return `the folder of work item ${workItem.id} is gone: ${workItem.worktree}`;
    return null;
  }

  /** The account a request sets, as it named it: nothing where it named none, null for none, or the id of an account the daemon keeps. It throws, with a sentence, for any other value and for an id the daemon keeps no account under. */
  private accountSetting(value: unknown): number | null | undefined {
    if (value === undefined || value === null) return value;
    if (typeof value !== "number") throw new Error("An account is named by its id, or null for none.");
    if (!this.accounts.holds(value)) throw new Error(`No account ${String(value)} is kept.`);
    return value;
  }

  /**
   * The config folders a launch under an account is given: the account's
   * own, or null for an account with none, as System default has none, or
   * where no account is named; and the folder the agent then reads, which is
   * the account's, or the default login's as the adapter last found it, and
   * null while it has found none.
   */
  private foldersOf(accountId: number | null): { accountDir: string | null; configDir: string | null } {
    const accountDir = accountId === null ? null : (this.accounts.account(accountId)?.folder ?? null);
    return { accountDir, configDir: accountDir ?? this.options.roleAdapter.defaultLoginFolder?.() ?? null };
  }

  /** The account of an id and the adapter's part of accounts, for a request that signs the account in or reads its login. It throws, with a sentence, for System default, an id the daemon keeps no account under, and an adapter that signs no account in. */
  private loginsOf(id: number): { account: StoredAccount; logins: AccountLogins } {
    if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} is signed in with the agent in a terminal of your own.`);
    const account = this.accounts.account(id);
    if (account === undefined) throw new Error(`No account ${String(id)} is kept.`);
    const { logins } = this.options.roleAdapter;
    if (logins === undefined) throw new Error("This agent signs no account in here.");
    return { account, logins };
  }

  /** Asks the adapter's agent whether a login stands in an account's folder, keeps its word, and answers whether the word is another than the store held. It rejects, with the agent's sentence, where the agent could not say, and with the store's where the account was removed while the agent answered. */
  private async readLogin(account: StoredAccount): Promise<boolean> {
    const { logins } = this.loginsOf(account.id);
    const status = await logins.status(account.folder);
    return this.accounts.setLogin(account.id, status);
  }

  /** What runs under an account now, each as a person reads it: a live pane, its sign-in pane among them, a headless session that works or waits for the machine, by its role, and a refresh of its usage. */
  private runningUnder(id: number): string[] {
    const titleOf = (workItemId: number | null): string => (workItemId === null ? "" : (this.store.workItem(workItemId)?.item.title ?? ""));
    const panes = [...this.sessions.values()]
      .filter(({ info }) => info.alive && info.accountId === id)
      .map(({ info }) => (info.signsIn === id ? "its sign-in pane" : `the ${this.options.paneKinds.find((offered) => offered.kind === info.kind)?.label ?? info.kind} pane in "${titleOf(info.workItemId)}"`));
    const headless = [...this.headless.values()].filter(({ info }) => (info.state === "working" || info.state === "queued") && info.accountId === id).map(({ info, role }) => `the ${role.role}'s session in "${titleOf(info.workItemId)}"`);
    return [...panes, ...headless, ...(this.refreshes.get(id)?.state === "running" ? ["a refresh of its usage"] : [])];
  }

  /**
   * Adds an account at a request, and no name is typed. A folder the person
   * hands over is checked by the store, then the adapter's agent is asked
   * whether a login stands in it, and the account takes the login's name, or
   * the folder's last name where the agent names none, could not say or
   * signs no account in. With no folder, the daemon makes `accounts/<id>`,
   * gives it the person's names and starts its sign-in pane at once, and the
   * folder is no account until that pane's process ends (`endAdd`). Where the
   * adapter signs no account in, nothing is made, and where the sign-in
   * cannot start, the folder made is removed with its id and nothing is kept.
   */
  private async addAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "addAccount" }>): Promise<void> {
    try {
      const { folder, cols, rows } = message as { folder?: unknown; cols?: unknown; rows?: unknown };
      const shape = "An account is added with the absolute path of its folder where the person hands one over, and otherwise with the size of its sign-in pane.";
      const adapter = this.options.roleAdapter;
      const { logins } = adapter;
      if (folder !== undefined) {
        if (typeof folder !== "string") throw new Error(shape);
        // The store refuses any folder but one that stands and is no account's yet, in its own words, before the agent is asked of it.
        const path = this.accounts.handedPath(folder);
        const login = logins === undefined ? undefined : await logins.status(path).catch(() => undefined);
        this.accounts.addHanded(login?.name ?? (basename(path) || path), path, adapter.name, login ?? { signedIn: null, loginEndsAt: null });
        // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastAccounts();
        return;
      }
      if (typeof cols !== "number" || typeof rows !== "number") throw new Error(shape);
      if (logins === undefined) throw new Error("This agent signs no account in here, so Owlery makes no folder for one. Use an existing folder.");
      const made = this.accounts.beginMade();
      let info: SessionInfo;
      try {
        // The folder is given the person's own names now, where the adapter knows them, and again before each launch under it.
        logins.furnish(made.folder);
        const command = await logins.signIn(made.folder);
        info = this.startSession(socket, { kind: "shell", cols, rows }, made.folder, null, false, null, () => command, made.id);
      } catch (error) {
        this.accounts.dropMade(made.id);
        throw error;
      }
      this.adds.set(made.id, socket);
      // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
      this.send(socket, { type: "started", requestId: message.requestId, session: info });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * Decides, on the adapter's agent's word, what a folder the daemon made
   * becomes once its first sign-in ended: the pane's process exited, or the
   * daemon started and found its id under `adding`. Where a login stands the
   * folder is kept as an account named by the login's name, or `Account
   * <id>` where the agent names none, and its sign-in pane is closed. Where
   * none stands the folder is removed with everything in it and no account
   * is kept, and an ended pane stays listed so what it printed can be read.
   * Where the agent could not say, the folder is kept as `Account <id>` with
   * its sign-in not read, since nothing is removed on a guess. The client
   * that asked for the add is told how it ended, after the accounts that
   * carry the account. A daemon that closed meanwhile decides nothing, and
   * its next start reads the id again.
   */
  private async endAdd(id: number, pane?: Session): Promise<void> {
    const { logins, name: adapter } = this.options.roleAdapter;
    const folder = this.accounts.adding().find((noted) => noted.id === id)?.folder;
    if (folder === undefined) return;
    let login: LoginStatus | Error;
    try {
      if (logins === undefined) throw new Error("This agent signs no account in here.");
      login = await logins.status(folder);
    } catch (error) {
      login = error instanceof Error ? error : new Error(String(error));
    }
    if (this.closed) return;
    const asker = this.adds.get(id);
    this.adds.delete(id);
    const fallback = `Account ${String(id)}`;
    let accountId: number | null = null;
    let says: string | null = null;
    try {
      if (login instanceof Error) {
        const kept = this.accounts.keepMade(id, fallback, adapter, { signedIn: null, loginEndsAt: null });
        accountId = kept.id;
        says = `Claude Code did not say whether the sign-in left a login, so the account is kept as "${kept.name}". Check its sign-in from its row. ${login.message}`;
      } else if (login.signedIn) {
        const kept = this.accounts.keepMade(id, login.name ?? fallback, adapter, login);
        accountId = kept.id;
        if (login.name === null) says = `Claude Code named no email for the login, so the account is kept as "${kept.name}". Rename it from its row.`;
      } else {
        this.accounts.dropMade(id);
        says = "The sign-in ended with no login, so no account was added.";
      }
    } catch (error) {
      console.error(`the add of folder ${String(id)} was not decided: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (accountId !== null) this.broadcastAccounts();
    if (asker !== undefined && this.clients.has(asker)) this.send(asker, { type: "addEnded", id: pane?.info.id ?? id, accountId, says });
    // The pane has nothing more to show once its login stands.
    if (pane !== undefined && !(login instanceof Error) && login.signedIn && this.sessions.get(pane.info.id) === pane) this.closePane(pane);
  }

  /**
   * Removes an account at a request: refused while anything runs under it,
   * then, for a folder the daemon made, the folder is signed out through the
   * adapter's agent and removed, and every setting that named the account is
   * cleared. The repositories whose account that changes have their chain
   * read again, as a change of their setting has. Something that started
   * under the account while its folder was signed out refuses the removal,
   * and the account stays, signed out.
   */
  private async removeAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "removeAccount" }>): Promise<void> {
    try {
      const { id } = message as { id: unknown };
      if (typeof id !== "number") throw new Error("An account is named by its id.");
      if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} is never removed.`);
      const account = this.accounts.account(id);
      if (account === undefined) throw new Error(`No account ${String(id)} is kept.`);
      const refused = (running: string[]): Error => new Error(`"${account.name}" is not removed while something runs under it: ${running.join("; ")}.`);
      if (this.runningUnder(id).length > 0) throw refused(this.runningUnder(id));
      if (account.made) {
        const { logins } = this.options.roleAdapter;
        // A folder the daemon made was signed in through the adapter, and is signed out the same way before it goes, so no login of it is left behind.
        if (logins === undefined) throw new Error("This agent signs no account out here, so the account's folder stays.");
        await logins.signOut(account.folder);
        if (this.runningUnder(id).length > 0) throw refused(this.runningUnder(id));
        if (this.accounts.account(id) !== account) throw new Error(`No account ${String(id)} is kept.`);
      }
      this.accounts.remove(id);
      const cleared = this.store.repositories().filter((repository) => repository.accountId === id);
      for (const repository of cleared) this.store.setRepository(repository.id, { accountId: null });
      for (const { item } of this.store.workItems()) if (item.accountId === id) this.store.setWorkItem(item.id, { accountId: null });
      // The answer first, so the client that asked knows its request was carried out when the accounts and the lists carry the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      this.broadcastAccounts();
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Starts an account's sign-in pane at a request, in the account's folder and under it, and answers with `started`. */
  private async signIn(socket: WebSocket, message: Extract<ClientMessage, { type: "signIn" }>): Promise<void> {
    try {
      const { id, cols, rows } = message as { id: unknown; cols: unknown; rows: unknown };
      if (typeof id !== "number" || typeof cols !== "number" || typeof rows !== "number") throw new Error("A sign-in is asked for an account's id, with the size of its pane.");
      const { account, logins } = this.loginsOf(id);
      if ([...this.sessions.values()].some(({ info }) => info.alive && info.signsIn === id)) throw new Error(`A sign-in of "${account.name}" is open already.`);
      const command = await logins.signIn(account.folder);
      if (this.accounts.account(id) !== account) throw new Error(`No account ${String(id)} is kept.`);
      const info = this.startSession(socket, { kind: "shell", cols, rows }, account.folder, null, false, null, () => command, id);
      // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
      this.send(socket, { type: "started", requestId: message.requestId, session: info });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** An account's name, System default's among them, or its id where the daemon keeps none under it. */
  private accountNamed(id: number): string {
    return id === SYSTEM_DEFAULT_ID ? SYSTEM_DEFAULT_NAME : (this.accounts.account(id)?.name ?? String(id));
  }

  /**
   * Changes the account of a pane whose process runs, at a request: the
   * daemon gives the new account's folder the names it lacks, ends the
   * pane's process and waits for its exit, and starts the agent in the same
   * pane under the new account, on the conversation the pane's hook events
   * last named, as a new pane of the work item would be launched now. The
   * pane keeps its id, its tab and what it printed, and nothing the old
   * process's events left. It is refused, with its reason and nothing
   * ended, for a headless session, a sign-in pane, a pane whose kind
   * resumes no conversation, as a shell's, a pane that runs under no account
   * or whose process ended, an account the daemon does not keep or the one
   * the pane runs under, where the two accounts' folders do not keep
   * the same conversations, in which the new one would not find the pane's,
   * and while a change of the pane waits already. It starts nothing where
   * the old process has not exited within the wait an archive takes, which
   * then ends the pane when it exits, and where the pane was closed, its
   * work item archived or removed, the daemon closed or the new account
   * removed while the old process ended.
   */
  private async changeAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "changeAccount" }>): Promise<void> {
    try {
      const { id, accountId, headless } = message as { id: unknown; accountId: unknown; headless?: unknown };
      if (typeof id !== "number" || typeof accountId !== "number") throw new Error("A change of account names the pane and the account.");
      if (headless === true) throw new Error("A headless session keeps the account it started under.");
      const session = this.sessions.get(id);
      if (!session) throw new Error(`No pane ${String(id)} is open.`);
      const { info } = session;
      if ((info.signsIn ?? null) !== null) throw new Error("A sign-in pane runs under the account it signs in.");
      if (this.options.paneKinds.find((offered) => offered.kind === info.kind)?.continues !== true) throw new Error("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
      const from = info.accountId ?? null;
      const held = info.workItemId === null ? undefined : this.store.workItem(info.workItemId);
      if (from === null || held === undefined) throw new Error("The pane runs under no account.");
      if (!info.alive) throw new Error("The pane's process has ended, so it has nothing to move to another account.");
      // One change at a time: a second change while the first waits would start a second process on the conversation.
      if (session.replacing) throw new Error("The pane's account is being changed already.");
      const to = this.accountSetting(accountId) as number;
      if (to === from) throw new Error(`The pane runs under "${this.accountNamed(to)}" already.`);
      // The new folder is given the person's names first, its link to the conversations among them.
      this.furnish(to);
      const kept = this.conversationsOf(from);
      if (kept === null || kept !== this.conversationsOf(to)) throw new Error(`"${this.accountNamed(from)}" and "${this.accountNamed(to)}" do not keep the same conversations, so the pane's conversation would not be found under "${this.accountNamed(to)}".`);
      session.replacing = true;
      session.terminal.kill();
      // The wait is bounded as an archive's is, so a process that ignores its hangup leaves no request unanswered.
      let waitTimer: NodeJS.Timeout | undefined;
      const exitedInTime = await Promise.race([session.exited.then(() => true), new Promise<boolean>((resolve) => (waitTimer = setTimeout(() => resolve(false), this.options.endWaitMs ?? END_WAIT_MS)))]);
      clearTimeout(waitTimer);
      session.replacing = false;
      // The process ends the pane when it exits, as any end of it does.
      if (!exitedInTime) throw new Error("The pane's process did not end in time, so its account was not changed. The pane ends once its process exits.");
      // What ended the pane while its process ended: its close, an archive or a removal of its work item, whose end its exit reported, or the daemon's close.
      if (this.closed || session.ended || this.sessions.get(id) !== session) throw new Error("The pane was closed before its account changed.");
      if (!this.accounts.holds(to)) {
        // The account was removed while the process ended: the pane stays ended under its own account and says why.
        this.standsEnded(session, `\r\n[the pane could not start: no account ${String(to)} is kept]\r\n`);
        throw new Error(`No account ${String(to)} is kept.`);
      }
      // Nothing of the old process stays on the pane: its state, its interruption and a log it could not read.
      Object.assign(info, { accountId: to, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null });
      session.interrupted = false;
      session.logUnread = false;
      try {
        const launch = this.options.commandFor(info.kind, id, { ...this.paneStart(held.item.id, session.cwd, false, this.foldersOf(to).accountDir), ...(session.conversation === undefined ? {} : { resume: session.conversation }) });
        session.terminal = this.spawnPane(launch, session.cwd, session.size);
      } catch (error) {
        this.standsEnded(session, `\r\n[the pane could not start under "${this.accountNamed(to)}": ${error instanceof Error ? error.message : String(error)}]\r\n`);
        throw error;
      }
      info.alive = true;
      this.watchProcess(session);
      // The answer first, so the client that asked knows the change was carried out when the inbox names the new account.
      this.send(socket, { type: "done", requestId: message.requestId });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Leaves a pane whose process ended for a change of its account ended, with the sentence `said` of why in what it printed, and tells every client. */
  private standsEnded(session: Session, said: string): void {
    session.output.append(said);
    this.sendOutput(session.info.id, said);
    this.broadcastInbox();
    this.checkIdle();
  }

  /** Closes a listed pane, at a client's request or once an add's sign-in kept its account: it leaves the lists, its process is ended where it runs, and every client is told. */
  private closePane(session: Session): void {
    // Off the lists first, so the process's end is told to nobody as a session's.
    this.sessions.delete(session.info.id);
    clearTimeout(session.silentStart);
    this.endLog(session);
    session.ended = true;
    if (session.info.alive) session.terminal.kill();
    this.dropStageOf(session.info.id);
    this.broadcastInbox();
    this.checkIdle();
  }

  /** Gives the folder of an account the daemon made the person's names it lacks, through the adapter, before a launch under it: nothing for System default, for no account, for a folder handed over and for an adapter that declares no accounts or signs none in. */
  private furnish(accountId: number | null): void {
    const account = accountId === null ? undefined : this.accounts.account(accountId);
    if (account?.made && this.options.roleAdapter.features.includes("accounts")) this.options.roleAdapter.logins?.furnish(account.folder);
  }

  /** Sends every client the accounts and the default one, after either changed. */
  private broadcastAccounts(): void {
    this.broadcast({ type: "accounts", ...this.accountsMessage() });
  }

  /** Where the agent keeps the conversations of an account's config folder, as the adapter reads it now, or null where it keeps none there and where the account has no folder, as System default before the adapter found one. */
  private conversationsOf(accountId: number): string | null {
    const { configDir } = this.foldersOf(accountId);
    return configDir === null ? null : (this.options.roleAdapter.conversationsOf?.(configDir) ?? null);
  }

  /** The accounts as a message carries them: each with its refresh and where it keeps its conversations, read now, the default one, and whether the adapter refreshes usage. */
  private accountsMessage(): { accounts: Account[]; defaultAccountId: number; refreshesUsage: boolean } {
    return { accounts: this.accounts.listed((id) => this.refreshes.get(id) ?? null).map((account) => ({ ...account, conversations: this.conversationsOf(account.id) })), defaultAccountId: this.accounts.defaultId(), refreshesUsage: this.options.roleAdapter.features.includes("limit-refresh") };
  }

  /**
   * Refreshes an account's usage at a request, the person's press: refused
   * while something runs under the account, which hands over its values
   * itself, and while a refresh of it runs. Otherwise the daemon starts one
   * session through the adapter under the account, as a headless session of
   * it would be launched but with no role and as a refresh, in the empty
   * folder of its run folder, so no repository's file is read. It keeps the
   * limit values the session hands over, and ends the session at its result
   * or after `REFRESH_LIMIT_MS`. The refresh is no headless session of a
   * work item, so it is listed with its account and gets no entry in the
   * ledger.
   */
  private async refreshUsage(socket: WebSocket, message: Extract<ClientMessage, { type: "refreshUsage" }>): Promise<void> {
    const now = this.options.now ?? Date.now;
    let id: number;
    let cwd: string;
    const adapter = this.options.roleAdapter;
    try {
      const { id: named } = message as { id: unknown };
      if (typeof named !== "number") throw new Error("A refresh of usage names the account.");
      id = named;
      if (!this.accounts.holds(id)) throw new Error(`No account ${String(id)} is kept.`);
      if (!adapter.features.includes("limit-refresh")) throw new Error(`The ${adapter.name} adapter does not refresh an account's usage.`);
      // Only an adapter that launches a session under an account's folder reads that account's usage; another reads its default login's.
      if (id !== SYSTEM_DEFAULT_ID && !adapter.features.includes("accounts")) throw new Error(`The ${adapter.name} adapter launches no session under an account's folder, so it refreshes the usage of ${SYSTEM_DEFAULT_NAME} alone.`);
      if (this.refreshes.get(id)?.state === "running") throw new Error(`The usage of "${this.accountNamed(id)}" is being refreshed already.`);
      const running = this.runningUnder(id);
      if (running.length > 0) throw new Error(`The usage of "${this.accountNamed(id)}" is not refreshed while something runs under it, which hands over its values itself: ${running.join("; ")}.`);
      cwd = this.accounts.refreshFolder();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      return;
    }
    const account = this.accounts.account(id);
    const accountDir = account !== undefined && adapter.features.includes("accounts") ? account.folder : undefined;
    this.furnish(id);
    this.refreshes.set(id, { state: "running", startedAt: now() });
    // The answer first, so the client that asked knows its request was carried out when the accounts carry the refresh.
    this.send(socket, { type: "done", requestId: message.requestId });
    this.broadcastAccounts();
    let handed = 0;
    let usage: Usage | null = null;
    let run: RoleRun | undefined;
    let ended = false;
    const stopRun = (): Promise<void> => run?.stop() ?? Promise.resolve();
    const end = (error: string | null): void => {
      if (ended) return;
      ended = true;
      clearTimeout(limit);
      this.refreshStops.delete(id);
      void stopRun();
      if (this.closed) return;
      // No account is removed while its refresh runs (`runningUnder`), so the account still stands.
      this.refreshes.set(id, { state: "ended", at: now(), handed, usage, error });
      this.broadcastAccounts();
    };
    const limit = setTimeout(() => end("The refresh gave no result within a minute and was stopped."), this.options.refreshLimitMs ?? REFRESH_LIMIT_MS);
    this.refreshStops.set(id, () => {
      ended = true;
      clearTimeout(limit);
      return stopRun();
    });
    const onEvent = (event: RoleEvent): void => {
      if (ended) return;
      if (event.type === "limit") {
        handed += 1;
        this.accounts.setLimit(id, event, now());
      } else if (event.type === "permission") run?.answer(event.id, { allow: false, reason: "A refresh of usage holds no tool." });
      else if (event.type === "result") {
        usage = event.usage;
        end(event.isError ? event.text || "The refresh's session ended with an error." : null);
      } else if (event.type === "exit") end(`The refresh's session exited with code ${String(event.exitCode)} and gave no result.`);
    };
    try {
      run = await adapter.start({ prompt: REFRESH_PROMPT, cwd, refresh: true, ...(accountDir === undefined ? {} : { accountDir }) }, onEvent);
      // A refresh that ended while the adapter was starting, at its limit or at the daemon's close, stopped no run.
      if (ended) void run.stop();
    } catch (error) {
      end(error instanceof Error ? error.message : String(error));
    }
  }

  /** The worktree of the work item a request names; where it has none to run in (`whyNoRun`), the request is answered with an error. */
  private worktreeFor(socket: WebSocket, requestId: number, workItemId: number): string | undefined {
    const why = this.whyNoRun(workItemId);
    if (why !== null) {
      this.send(socket, { type: "error", requestId, message: why });
      return undefined;
    }
    return this.store.workItem(workItemId)?.item.worktree;
  }

  /** The base a person chose for the new work items of the repository a folder names, or null where the daemon keeps no such repository or the person chose none. */
  private readonly chosenBase = (repo: string): string | null => this.store.repositories().find((repository) => repository.folder === repo)?.defaultBase ?? null;

  /** The running sessions of the work items given: the panes whose process is alive, and the headless sessions that are working or wait for the machine. */
  private runningIn(workItemIds: ReadonlySet<number>): { panes: Session[]; headless: HeadlessSession[] } {
    return {
      panes: [...this.sessions.values()].filter(({ info }) => info.alive && info.workItemId !== null && workItemIds.has(info.workItemId)),
      headless: [...this.headless.values()].filter(({ info }) => (info.state === "working" || info.state === "queued") && workItemIds.has(info.workItemId)),
    };
  }

  /** The running sessions of the work items given, for a request that carries the sessions the person was told of. It refuses where one runs that `told` does not name, and ends none. */
  private runningTold(workItemIds: ReadonlySet<number>, told: Running): { panes: Session[]; headless: HeadlessSession[] } {
    const found = this.runningIn(workItemIds);
    if (found.panes.some(({ info }) => !told.panes.includes(info.id)) || found.headless.some(({ info }) => !told.headless.includes(info.id))) throw new Error("A session started since you looked. Read it again.");
    return found;
  }

  /** What a delete is refused with while an archive is ending the work item's sessions: the two would end them at once, each under words of its own. */
  private archivingSays(id: number): string {
    return `An archive of work item ${String(id)} is ending its sessions. Try again.`;
  }

  /** Takes off the daemon's lists what it holds of the work items given: their panes, the exited among them, their headless sessions, what was read of each branch and of each record, what each one's newest broad gate printed, with its file of the run folder, and the times of each record's blocks, which leave `record-times.json` with them. A delete and a repository's removal call it. The record itself goes with the worktree. The ledger keeps their entries: it is published after its work items are merged and deleted (docs/roadmap.md, "Done criteria"). What the times hold under an id that is given to a new work item is dropped where the id is given, in the `createWorkItem` case. The store of the repositories is not touched. */
  private dropWorkItems(ids: ReadonlySet<number>): void {
    for (const [id, session] of this.sessions) {
      if (session.info.workItemId === null || !ids.has(session.info.workItemId)) continue;
      clearTimeout(session.silentStart);
      this.sessions.delete(id);
    }
    for (const [id, session] of this.headless) {
      if (!ids.has(session.info.workItemId)) continue;
      this.headless.delete(id);
      this.endedHeadless.delete(id);
    }
    for (const id of ids) {
      this.commitCounts.delete(id);
      this.aheadCounts.delete(id);
      this.branches.delete(id);
      this.recordsRead.delete(id);
      this.dropGateOutput(id);
    }
    this.times.drop(ids);
    this.flushTimes();
  }

  /**
   * Deletes one work item from disk and from the lists, for a request that
   * carries the stamp of the loss the person read, whether they chose to
   * force the delete, and the running sessions they were told of. The caller
   * holds the work item in `deleting` meanwhile. In this order, each step
   * only where the one before it did not refuse or fail:
   *
   * - It refuses while an archive is ending the work item's sessions.
   * - It reads the loss and refuses where its stamp is another than the
   *   one the person read, where the loss is blocked, and where work would
   *   be lost and the delete is not forced. A delete it refuses here ends no
   *   session.
   * - It ends the running sessions, and refuses where one runs that the
   *   person was not told of or a pane's process outlives the wait. A
   *   headless session it stopped says that a delete began, which holds
   *   where the delete is refused after.
   * - It reads the loss once more and refuses in the same ways, so what a
   *   session wrote as it ended is not removed unread.
   * - It has git remove the worktree, with `--force` only for a forced
   *   delete, and then the branch where Owlery made it (`removedBranch`): a
   *   work item with no branch removes none, and a branch Owlery did not
   *   make stays. Where git reads nothing in the
   *   repository's folder, nothing on disk is removed.
   * - It takes the work item, its panes and its headless sessions off the
   *   lists and out of the store.
   */
  /** The main checkout of the repository a folder of a list, a search or a read of issues is inside, where `gh` resolves the repository. A folder that is not absolute, the empty one among them, would have git answer for the folder the daemon itself runs in. */
  private async issuesRepository(folder: unknown): Promise<string> {
    if (typeof folder !== "string" || !isAbsolute(folder)) throw new Error(`the repository folder has to be a whole path from /, and ${JSON.stringify(folder)} is not`);
    return repositoryOf(folder);
  }

  /**
   * The issue a creation names, read again with its body and its comments through the person's `gh` in the repository's main
   * checkout (`issues.ts#readPickedIssue`). The daemon's close ends the read, which comes before the creation makes anything,
   * so a creation the close ended leaves nothing made (`close`).
   */
  private async pickedIssue(folder: string, number: number): Promise<PickedIssue> {
    return readPickedIssue({ ...this.githubCli(await this.commandEnvironment(), await this.issuesRepository(folder), "read the issue"), ended: this.ending.signal }, number);
  }

  /**
   * The steps a creation from an issue takes once its worktree stands, before
   * anything else of the work item: it makes the work item's branch where
   * none was picked, named by `worktrees.ts#branchName` from the title and
   * made by `worktrees.ts#makeBranch`, so the work item owns it; it refuses
   * a worktree that holds no records root, with a sentence that names the
   * base or the picked branch; and it writes and commits the issue's record
   * (`stage-records.ts#recordIssue`) under the daemon's bounds of a commit,
   * with the routing of the route the person chose in the form where
   * `route` gives one, answered on the day of the creation, and with the
   * framer and the crafter in its rows where `handedOver` says a hand-over
   * made it (`chain.ts#routingText`).
   * It gives the worktree as the work item is stored, with its branch. Where
   * a step fails, it removes the worktree, with every file the creation wrote
   * there, and the branch the creation made, a local branch made to track a
   * remote's among them, and throws what failed: no work item is kept. A
   * branch the person picked that was theirs stays.
   */
  private async recordPicked(place: Worktree, title: string, issue: PickedIssue, route: RouteChoice | null, handedOver = false): Promise<Worktree> {
    let made: string | null = null;
    try {
      let { branch } = place;
      if (branch === null) {
        branch = await branchName(place.repo, title, place.worktree);
        // The name was free a moment ago, inside the queue of changes, and git makes the branch before a post-checkout hook can refuse the switch, so a branch at this name after a failure is the creation's.
        made = branch;
        await makeBranch(place.worktree, branch);
      }
      if (rootOf(place.worktree) === null) {
        const [holder, on] = place.branch !== null ? [`the branch ${place.branch}`, place.branch] : place.baseBranch !== null ? [`the base ${place.baseBranch}`, place.baseBranch] : ["the commit the work item starts from", "that commit"];
        throw new Error(`${holder} holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on ${on} first`);
      }
      const now = (this.options.now ?? Date.now)();
      // The direct route is refused before a creation from an issue reaches here, so a route stands with its destination.
      const answer: RouteAnswer | null = route === null || route.route === "direct" || route.destination === null ? null : { route: route.route, destination: route.destination, answered: dayOf(now) };
      await recordIssue(place.worktree, branch, issue, now, this.commitBounds(), answer, handedOver);
      return { ...place, branch, ownsBranch: place.ownsBranch || made !== null };
    } catch (error) {
      await undoCreation(place, made ?? (place.ownsBranch ? place.branch : null), issue.number);
      throw error;
    }
  }

  /**
   * A creation that hands over its issues in one request: two or more
   * (`createWorkItem`'s `issues`), or one where the creation says so
   * (`createWorkItem`'s `handOver`). It reads every issue first, then makes
   * each work item as a creation from one issue does, named by its issue's
   * title, on a branch made from that title, from the base the creation
   * names: every worktree and its records' commit (`recordPicked`) before
   * any setup copies a path or runs a command. Where a step fails before the
   * first setup, it removes every worktree and every branch the creation
   * made, keeps no work item, and throws a sentence that names the issue it
   * failed at. Each routing names the framer and the crafter. Each work
   * item is then stored under one request, its setup runs as one creation's
   * does, and no pane of the creation's kind starts: the work is handed
   * over, and nobody drives it from a pane. It answers `done` after the
   * lists that hold the work items, and then starts each work item's chain
   * (`startHandedOver`).
   */
  private async handOver(socket: WebSocket, message: Extract<ClientMessage, { type: "createWorkItem" }>, numbers: readonly number[], route: RouteChoice | null): Promise<void> {
    const failedAt = async <T>(number: number, step: () => Promise<T>): Promise<T> => {
      try {
        return await step();
      } catch (error) {
        throw new Error(`Issue #${String(number)} could not be handed over, so no work item was created: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    const picked: PickedIssue[] = [];
    for (const number of numbers) picked.push(await failedAt(number, () => this.pickedIssue(message.repo, number)));
    const places: { place: Worktree; title: string; number: number }[] = [];
    try {
      for (const issue of picked) {
        const made = await failedAt(issue.number, () => createWorktree({ folder: message.repo, title: issue.title, base: message.base, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase, fetches: this.fetches }));
        const title = issue.title.trim() || basename(made.worktree);
        places.push({ place: await failedAt(issue.number, () => this.recordPicked(made, title, issue, route, true)), title, number: issue.number });
      }
    } catch (error) {
      // The last made goes first, so each undo meets the repository as its creation left it.
      for (const { place, number } of places.reverse()) await undoCreation(place, place.ownsBranch ? place.branch : null, number);
      throw error;
    }
    const request = this.store.newRequest();
    const stored: Held[] = [];
    for (const { place, title } of places) {
      // The included paths are copied, and the command runs only as the form showed it, as for one creation.
      const setup = await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message));
      const held = this.store.addWorkItem({ title, ...place }, route, request);
      this.times.drop([held.item.id]);
      this.dropGateOutput(held.item.id);
      stored.push(held);
      this.readRecords(held.repository);
      this.readRecord(held);
      await this.readBranch(held);
      if (this.startSetup(socket, message, held.item.id, place.worktree, setup)?.state !== "running") this.measureWorktree(held.item.id);
    }
    this.flushTimes();
    this.broadcastInbox();
    this.send(socket, { type: "done", requestId: message.requestId });
    // Nobody drives the work from a pane, so the daemon starts each chain, a judgment of a route left to the orchestrator among its stages.
    for (const held of stored) this.startHandedOver(held.item.id);
  }

  private async deleteOne(id: number, stamp: string, force: boolean, told: Running): Promise<void> {
    const held = this.store.workItem(id);
    if (!held) throw new Error(`no work item ${String(id)}`);
    if (this.archiving.has(id)) throw new Error(this.archivingSays(id));
    const { folder } = held.repository;
    const { worktree } = held.item;
    const branch = removedBranch(held.item);
    const read = async (): Promise<boolean> => {
      const loss = await readLoss(folder, branch, worktree);
      if (loss.stamp !== stamp) throw new Error("What the delete would remove has changed. Read it again.");
      if (loss.blocked !== null) throw new Error(loss.blocked);
      if (losesWork(loss) && !force) throw new Error("The work item holds work a delete would lose. Check Force delete to delete it anyway.");
      return loss.unreachable;
    };
    await read();
    await this.endSessions(new Set([id]), told, "ended when a delete of its work item began", "A session did not end in time, so nothing was deleted. Try again.");
    if (!(await read())) {
      await removeWorktree(folder, worktree, force);
      if (branch !== null) await removeBranch(folder, branch);
    }
    this.dropWorkItems(new Set([id]));
    this.store.removeWorkItem(id);
  }

  /**
   * Ends the running sessions of the work items given, for a request that
   * carries the sessions the person was told of. Where a session runs that
   * `told` does not name, it refuses and ends none. Otherwise it kills each
   * pane's process and stops each headless session, those that wait for the
   * machine first, so a place one that works frees starts none of them, and
   * each is then `failed` with
   * the error `why` and stopped at a request, ends the command of a broad
   * gate that runs for one of them, whose stage then fails with `why`, and
   * waits until each pane's process has exited and each headless run and
   * each command it stopped has ended. Where a
   * pane's has not within the wait, it refuses with the sentence `late`, and
   * goes on where `late` is null; a headless run that has not ended by then
   * refuses nothing. It refuses where a session started in one of the work
   * items while it waited. The panes stay listed, as exited ones. The stage
   * a pane it ends told is dropped as the pane ends, since an ended pane runs
   * no stage (`stageTold`), and the lists that say so are sent then, before
   * the wait, so a pane whose process outlives the wait holds none.
   */
  private async endSessions(workItemIds: ReadonlySet<number>, told: Running, why: string, late: string | null): Promise<void> {
    const { panes, headless } = this.runningTold(workItemIds, told);
    // The queued sessions leave the queue first, so a place a working one frees never goes to a session this end is about to stop.
    const ordered = [...headless].sort((a, b) => Number(b.info.state === "queued") - Number(a.info.state === "queued"));
    const stops = ordered.flatMap((session) => this.stopHeadless(session, why, "request") ?? []);
    // A broad gate is no session the person was told of by its id: it is the chain's, and it ends with the work item's sessions.
    for (const id of workItemIds) {
      const stopping = this.stopGate(id, "request", `the command was ${why}`);
      if (stopping !== undefined) stops.push(stopping);
    }
    let dropped = false;
    for (const session of panes) {
      session.ended = true;
      session.terminal.kill();
      dropped = this.dropStageOf(session.info.id) || dropped;
    }
    if (dropped) this.broadcastInbox();
    let waitTimer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((resolve) => {
      waitTimer = setTimeout(resolve, this.options.endWaitMs ?? END_WAIT_MS);
    });
    await Promise.race([Promise.all([...panes.map((session) => session.exited), ...stops]), waited]);
    clearTimeout(waitTimer);
    if (late !== null && panes.some(({ info }) => info.alive)) throw new Error(late);
    this.runningTold(workItemIds, told);
  }

  /**
   * Stops a headless session that works or waits for the machine: it stops its run, and the session is
   * `failed` with the error `why` and says what stopped it. It gives the
   * promise of the run's end, and nothing where the adapter is still
   * starting, whose run is stopped once it has started. A session that
   * waits for the machine leaves the queue with no run to stop, and gets no
   * entry in the ledger, since nothing ran.
   */
  private stopHeadless(session: HeadlessSession, why: string, stopped: "limit" | "request"): Promise<void> | undefined {
    if (session.info.state === "queued") session.entered = true;
    const stopping = session.run?.stop();
    session.info.state = "failed";
    session.info.error = why;
    session.info.stopped = stopped;
    this.headlessChanged(session);
    return stopping;
  }

  /**
   * The folder a write of a session of `role`'s file tools may land in, by
   * its grant: the `frame/` folder of the work item's directory in the
   * worktree under `frame`, which the branch's `routing.md` names
   * (`decision-record.ts#workItemDirectory`), and the worktree under every
   * other grant. Null under `frame` where the worktree holds no directory for
   * the branch, so the framer would have nowhere to write.
   */
  private writableOf(role: RoleStage, worktree: string, branch: string | null): string | null {
    if (grantOf(role).writes !== "frame") return worktree;
    const directory = workItemDirectory(worktree, branch);
    return directory === null ? null : join(directory, FRAME_FOLDER);
  }

  /**
   * The folders a role session's commands may write in and are refused, by
   * the role's grant, as real paths, and the scratch folder made for it, or
   * null where the grant names none. A crafter's commands write in the
   * worktree and the repository's git folder, which a commit in a linked
   * worktree writes, and in a scratch folder of the session's own, and are
   * refused the git folder's `hooks` and `config`, so a command plants no
   * hook through either. A framer's, a proofer's and an inspector's are given the
   * scratch folder alone, and the orchestrator's no folder; each of those
   * is refused the worktree and the repository's git folder, which Claude
   * Code 2.1.332's sandbox let a command write by
   * default in a session of a linked worktree, and through which a command
   * would move the branch under judgment. Each refused folder is
   * named, so the bound holds whatever the sandbox lets a command write by
   * default. Every role's commands read no file of the run folder, where
   * the daemon has one, but of the session's scratch folder inside it and of
   * what the adapter gives back for its agent's own start of each command
   * (`RoleAdapter.start`): the folder's `daemon.json` names the port and the
   * token with which a client on the loopback, which the sandbox lets a
   * command reach, has the daemon act outside the sandbox as a window
   * would. It rejects, with a sentence a person reads, where git names no
   * repository's folder for the worktree.
   */
  private async commandsOf(session: HeadlessSession, cwd: string): Promise<{ commands: { write: string[]; refuse: string[]; unread: string[] }; scratch: string | null }> {
    const worktree = realpathSync.native(cwd);
    const unread = this.options.runDir === undefined ? [] : [realpathSync.native(this.options.runDir)];
    const { commands } = grantOf(session.role);
    let gitFolder: string;
    try {
      gitFolder = await gitFolderOf(cwd);
    } catch (error) {
      const bound = commands === "worktree" ? "have no place to write" : "cannot be refused the repository's git folder";
      throw new Error(`git named no repository's folder for the worktree, so the ${session.role.role}'s commands ${bound}: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (commands === "nowhere") return { commands: { write: [], refuse: [worktree, gitFolder], unread }, scratch: null };
    session.scratch = this.makeScratch(session.info.id);
    if (commands === "worktree") return { commands: { write: [worktree, gitFolder, session.scratch], refuse: [join(gitFolder, "hooks"), join(gitFolder, "config")], unread }, scratch: session.scratch };
    return { commands: { write: [session.scratch], refuse: [worktree, gitFolder], unread }, scratch: session.scratch };
  }

  /**
   * Makes a new, empty scratch folder for the headless session `id`,
   * readable by the person alone, and gives its real path: a folder of
   * `scratch/` of the run folder whose name opens with the id, or one under
   * the system's temporary folder where the daemon has no run folder. Its
   * name ends with characters of its own, because the ids count from 1 in
   * each daemon process and a folder an earlier one left may still be
   * written by a session that outlived it.
   */
  private makeScratch(id: number): string {
    const { runDir } = this.options;
    if (runDir === undefined) return realpathSync.native(mkdtempSync(join(tmpdir(), "owlery-scratch-")));
    mkdirSync(join(runDir, SCRATCH_FOLDER), { recursive: true, mode: 0o700 });
    return realpathSync.native(mkdtempSync(join(runDir, SCRATCH_FOLDER, `${String(id)}-`)));
  }

  /** Removes the session's scratch folder, once: the session's process has ended, or never started. A folder that cannot be removed is named in the daemon's log. */
  private dropScratch(session: HeadlessSession): Promise<void> {
    const { scratch } = session;
    if (scratch === null) return Promise.resolve();
    session.scratch = null;
    return rm(scratch, { recursive: true, force: true }).catch((error: unknown) => {
      console.error(`the scratch folder ${scratch} was not removed: ${error instanceof Error ? error.message : String(error)}`);
    });
  }

  /** Starts a headless session's run through the adapter, under the account's folder where one is given, with the places its commands write in and a prompt that names its scratch folder where it has one, and keeps what its events say of it. */
  private startHeadless(session: HeadlessSession, cwd: string, accountDir: string | undefined): void {
    const { info } = session;
    const failed = (message: string): void => {
      info.state = "failed";
      info.error = message;
      this.headlessChanged(session);
    };
    const onEvent = (event: RoleEvent): void => {
      // What a session says of its account's limit is kept whenever it says it, so an account that runs sessions shows its values with no refresh.
      if (event.type === "limit") {
        // A session launched under none ran under the default login, whose values these are.
        if (this.accounts.setLimit(session.account?.id ?? SYSTEM_DEFAULT_ID, event, (this.options.now ?? Date.now)())) this.broadcastAccounts();
        return;
      }
      if (event.type === "exit") {
        // The process has ended, so nothing writes in the scratch folder any more.
        void this.dropScratch(session);
        // A session that left the list is told to nobody again.
        if (this.headless.get(info.id) !== session) return;
        const printed = info.errorOutput !== event.errorOutput;
        info.errorOutput = event.errorOutput;
        if (info.state === "working") failed(`the session exited with code ${event.exitCode} and gave no result`);
        else if (printed) this.headlessChanged(session);
        return;
      }
      // The result closes the answer: nothing that arrives after it changes the session.
      if (info.state !== "working") return;
      if (event.type === "session") {
        session.named = { id: event.id, model: event.model };
        return;
      }
      if (event.type === "permission") {
        // The adapter reports no event before its run is held (`RoleAdapter.start`), so the answer has a run to go to.
        const verdict = verdictOn(session.role, event, cwd, session.writable);
        if (verdict.answer === "allow") session.run?.answer(event.id, { allow: true });
        else {
          session.refusals.push({ tool: event.tool, action: event.action, rule: verdict.rule });
          session.run?.answer(event.id, { allow: false, reason: verdict.reason });
        }
        return;
      }
      // Each request was answered by the grant as it arrived, so its withdrawal leaves nothing to take back.
      if (event.type === "permission-withdrawn") return;
      if (event.type === "text") {
        info.answer += event.text;
        this.headlessChanged(session);
        return;
      }
      info.usage = event.usage;
      if (event.isError) {
        failed(event.text || "the session ended with an error");
        return;
      }
      info.state = "finished";
      info.answer = event.text;
      this.headlessChanged(session);
    };
    const given = this.commandsOf(session, cwd).then(async ({ commands, scratch }) => {
      // A daemon that closed while git named the session's folders starts nothing more: no git reads the head and the adapter starts no run.
      if (this.closed) throw new Error("the daemon closed");
      // The head the run starts on, read once the session's wait for the machine is over, which its entry of the ledger names.
      session.head = await worktreeHead(cwd).catch(() => null);
      if (this.closed) throw new Error("the daemon closed");
      return this.options.roleAdapter.start({ prompt: scratch === null ? session.prompt : withScratch(session.prompt, scratch, grantOf(session.role).commands === "worktree" ? "worktree" : "scratch"), cwd, role: session.role, commands, ...(scratch === null ? {} : { scratch }), ...(accountDir === undefined ? {} : { accountDir }), ...(session.launchedOn.from === "cli" ? {} : { model: session.launchedOn.model }) }, onEvent);
    });
    session.started = given.then(
      (adapted) => {
        // Whoever stops the run, its process has ended once the stop settles, and the scratch folder goes with it. A second stop gives the same promise.
        let stopping: Promise<void> | undefined;
        const run: RoleRun = { ...adapted, stop: () => (stopping ??= adapted.stop().then(() => this.dropScratch(session))) };
        // A daemon that closed while the adapter was starting stopped no run of this session, and neither did what ended the session meanwhile.
        if (this.closed || info.state !== "working") void run.stop();
        else session.run = run;
        return run;
      },
      (error: unknown) => {
        // No process started, so nothing writes in the scratch folder.
        void this.dropScratch(session);
        // A session that ended while its adapter was starting keeps what ended it, and is told to nobody again. One the
        // list no longer holds ended first: the bound drops only ended sessions, and a delete or a removal stops its
        // working ones before it drops them. The daemon's close entered a session still working, and changes no session's state.
        if (info.state === "working" && !this.closed) {
          // Nothing ran, so the session gets no entry in the ledger.
          session.entered = true;
          failed(error instanceof Error ? error.message : String(error));
        }
        return undefined;
      },
    );
  }

  /**
   * Begins a headless session in a work item's worktree: lists it, starts
   * its time limit, tells every client of it and starts its run through the
   * adapter. A stage of a chain and `startRoleSession` both begin here, so
   * the limit, the stop, the bound of the ended sessions and the answers by
   * the role's grant are one for both. `prompt.given` is what the agent is
   * given and `prompt.shown` what the session lists as its prompt, and
   * `writable` the folder its file tools' writes may land in
   * (`writableOf`). Where the
   * daemon keeps a cap on agents and the agents that run are at it or over
   * it, the session is listed `queued` as `rank`, with no limit and no run,
   * and `started` is called with it once a place frees and it starts
   * (`drainQueue`): its limit and its `startedAt` count from there. The
   * session keeps the repository's folder and the branch as the store holds
   * them now, and `chain`, the kind and the round of the chain's stage it
   * begins for or null for one no chain begins, which its entry of the
   * ledger names. It runs under the account `accountFor` gives now
   * from `own`, the session's own account or null where it names none, the
   * work item's, the repository's and the default, and the adapter is given
   * that account's folder where it has one. Through an adapter that does not
   * declare `accounts` it runs under none: it is given no folder, carries no
   * account and names none in its entry, and its limit values are kept as
   * System default's. It is launched on the model the order of precedence
   * gives its stage now (`stage-models.ts#modelFor`): the work item's choice
   * `routed` (`routedModel`), the person's default of the stage, then the
   * stage's model in the bundle's workflow, and its entry names that model.
   */
  private beginHeadless({ item, repository }: Held, prompt: { shown: string; given: string }, role: RoleStage, chain: LedgerEntry["chain"], worktree: string, writable: string, own: number | null, rank: QueueRank, routed: ModelChoice | null, started?: (info: HeadlessInfo) => void): HeadlessSession {
    let end = (): void => {};
    const ended = new Promise<void>((resolve) => {
      end = resolve;
    });
    // Through an adapter that declares no accounts a session runs under the agent's default login whatever setting is nearest, so it is launched under none.
    const accountId = this.options.roleAdapter.features.includes("accounts") ? accountFor(own, item, repository, this.accounts.defaultId()) : null;
    // Undefined for System default, which has no folder, and for none.
    const account = accountId === null ? undefined : this.accounts.account(accountId);
    const accountDir = account?.folder;
    this.furnish(accountId);
    // The stage's model in the bundle's workflow as it stands now, under the person's default of the stage and the work item's choice.
    const workflow = this.workflowNow();
    const stage = workflow === null ? null : stageFor(workflow, role);
    const launchedOn = modelFor(stage ?? { model: null }, routed, this.stageModels.get(role.stage));
    const session: HeadlessSession = {
      info: { id: this.nextHeadlessId++, workItemId: item.id, prompt: prompt.shown, state: "working", answer: "", error: null, usage: null, startedAt: (this.options.now ?? Date.now)(), errorOutput: "", stopped: null, role, accountId },
      role,
      prompt: prompt.given,
      run: undefined,
      started: Promise.resolve(undefined),
      ended,
      end,
      refusals: [],
      named: null,
      head: null,
      given: stage === null ? null : { agent: stage.agent, documents: [...stage.documents] },
      limit: undefined,
      repo: repository.folder,
      branch: item.branch,
      chain,
      account: accountId === null ? null : { id: accountId, name: account?.name ?? SYSTEM_DEFAULT_NAME },
      entered: false,
      scratch: null,
      launchedOn,
      writable,
    };
    const start = (): void => {
      session.limit = setTimeout(() => void this.stopHeadless(session, "the session reached its time limit and was stopped", "limit"), this.options.headlessLimitMs ?? HEADLESS_LIMIT_MS);
      this.startHeadless(session, worktree, accountDir);
    };
    const cap = this.agentsCap();
    // The count is read before the session is listed: it is listed as working, and would count itself.
    const full = cap !== null && this.agentsRunning() >= cap;
    this.headless.set(session.info.id, session);
    if (full) {
      session.info.state = "queued";
      session.info.queuedAt = session.info.startedAt;
      this.queued.set(session.info.id, {
        rank,
        joined: this.queueJoins++,
        start: () => {
          session.info.state = "working";
          session.info.startedAt = (this.options.now ?? Date.now)();
          start();
          this.headlessChanged(session);
          started?.(session.info);
        },
      });
      this.headlessChanged(session);
      return session;
    }
    this.headlessChanged(session);
    start();
    return session;
  }

  /**
   * Sends every client one headless session whole, after it changed. A
   * session that has just ended no longer waits for its limit and gets its
   * entry in the ledger, and where more sessions have ended than the daemon
   * keeps, the one that ended first leaves the list and every client is
   * told. A session that waits for the machine has not ended. Every chain's
   * wait is asked again (`sessionsIdle`), so the end of a session that alone
   * held a chain starts its next stage at once. The count and the queue are
   * told after it.
   */
  private headlessChanged(session: HeadlessSession): void {
    this.broadcast({ type: "headless", headless: session.info });
    // A session that works or waits for the machine has not ended.
    const { state } = session.info;
    const ended = state === "finished" || state === "failed";
    if (ended && !this.endedHeadless.has(session.info.id)) {
      this.queued.delete(session.info.id);
      clearTimeout(session.limit);
      this.enter(session, state, session.info.stopped);
      session.end();
      this.endedHeadless.add(session.info.id);
      const kept = this.options.keptHeadless ?? HEADLESS_KEPT;
      for (const id of this.endedHeadless) {
        if (this.endedHeadless.size <= kept) break;
        this.endedHeadless.delete(id);
        this.headless.delete(id);
        this.broadcast({ type: "headlessDropped", id });
      }
    }
    // A headless session's change does not end in `broadcastInbox`, so its own asks of the waits stand here.
    for (const ask of [...this.idleWaits]) ask();
    this.settleHold();
    this.agentsCounted();
    this.checkIdle();
  }

  /**
   * Adds a session's entry to the ledger, once: how it ended, what stopped it,
   * the daemon's clock now, the usage its result reported, which is null
   * for a session that ended with no result, the model it was launched
   * on, which is null for the CLI's own default, the head its run started
   * on, its own id as its agent named it, and what its stage of the
   * workflow gave its launch.
   */
  private enter(session: HeadlessSession, state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): void {
    if (session.entered) return;
    session.entered = true;
    const { info } = session;
    this.ledger.add({ workItemId: info.workItemId, repo: session.repo, branch: session.branch, stage: info.role, chain: session.chain, startedAt: info.startedAt, endedAt: (this.options.now ?? Date.now)(), state, stopped, usage: info.usage, account: session.account, model: session.launchedOn.model, head: session.head, session: session.named?.id ?? null, given: session.given });
  }

  /**
   * The base a pane's environment names for the chain command: what round
   * 1's target would name for the work item (`chain.ts#roundBase`), which is
   * its base branch where the target line takes the name, and otherwise the
   * commit its work starts from (`baseCommit`). Null where the work item records neither: a launch
   * reads no head, and the chain command then asks for `--base`.
   */
  private paneBase(workItemId: number): string | null {
    const item = this.store.workItem(workItemId)?.item;
    return item === undefined ? null : roundBase(item.baseBranch, item.baseCommit, "") || null;
  }

  /** The route a pane of the work item is started with (`PaneStart.route`): the stored answer, with the day it was given on the person's clock and `in` `pane` where a pane gave it, or null where the work item stores none. */
  private paneRoute(workItemId: number): PaneStart["route"] {
    const route = this.store.workItem(workItemId)?.item.route ?? null;
    return route === null ? null : { route: route.route, destination: route.destination, answered: dayOf(route.answeredAt), ...(route.in === "pane" ? { in: route.in } : {}) };
  }

  /**
   * What a pane of the work item is started with of its issue
   * (`PaneStart.issueRecord`): the issue the daemon last read from the
   * record (`readRecord`) and the path of `issue.md` in the work item's
   * directory, relative to its worktree, spread into the start. Nothing where
   * that read named no issue, the record being absent or refused, or where no
   * single directory names the work item's branch now.
   */
  private paneIssue(workItemId: number): Pick<PaneStart, "issueRecord"> {
    const item = this.store.workItem(workItemId)?.item;
    const issue = this.recordsRead.get(workItemId)?.issue ?? null;
    if (item === undefined || issue === null) return {};
    const directory = workItemDirectory(item.worktree, item.branch);
    return directory === null ? {} : { issueRecord: { number: issue.number, path: relative(item.worktree, join(directory, ISSUE_FILE)) } };
  }

  /** What a launch of a pane of the work item in `folder` is made from (`PaneStart`), at its start and at a change of its account alike. */
  private paneStart(workItemId: number, folder: string, continueLatest: boolean, accountDir: string | null): PaneStart {
    return { continueLatest, folder, base: this.paneBase(workItemId), route: this.paneRoute(workItemId), accountDir, ...this.paneIssue(workItemId) };
  }

  /**
   * Starts a pane's process in `cwd`, and sends its output to the client that
   * asked for it. `continueLatest` is true only for a `start` that asked it of
   * a kind that continues. A pane of a kind that declares `accounts` runs
   * under the account `accountFor` gives now from `own`, the pane's own
   * account or null where it names none, the work item's, the repository's
   * and the default, and its start names that account's folder. `commandOf`
   * gives the command of a pane that runs another than its kind's, as a setup
   * pane does, which runs under no account. A sign-in pane, `signsIn`, runs
   * the command `commandOf` gives under the account it signs in, in no work
   * item, and at its process's end the daemon reads the account's login. A
   * launch under an account whose folder the daemon made gives that folder
   * the person's names it lacks first.
   */
  private startSession(socket: WebSocket, pane: { kind: PaneKind; cols: number; rows: number }, cwd: string, workItemId: number | null, continueLatest = false, own: number | null = null, commandOf?: (id: number) => PaneCommand, signsIn: number | null = null): SessionInfo {
    const id = this.nextId++;
    const held = workItemId === null ? undefined : this.store.workItem(workItemId);
    const accountId = signsIn ?? (commandOf || !held || !this.options.paneKinds.some((offered) => offered.kind === pane.kind && offered.accounts === true) ? null : accountFor(own, held.item, held.repository, this.accounts.defaultId()));
    this.furnish(accountId);
    const launch = commandOf ? commandOf(id) : workItemId === null ? undefined : this.options.commandFor(pane.kind, id, this.paneStart(workItemId, cwd, continueLatest, this.foldersOf(accountId).accountDir));
    // Only a pane that runs a command of its own opens in no work item.
    if (launch === undefined) throw new Error("a pane opens in a work item");
    const size = { cols: pane.cols, rows: pane.rows };
    const session: Session = {
      info: { id, kind: pane.kind, alive: true, workItemId, accountId, signsIn, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, name: null, colour: null },
      terminal: this.spawnPane(launch, cwd, size, signsIn === null),
      output: new OutputBuffer(this.outputLimit()),
      silentStart: undefined,
      log: undefined,
      logUnread: false,
      interrupted: false,
      exited: Promise.resolve(),
      ended: false,
      cwd,
      size,
      conversation: undefined,
      replacing: false,
    };
    this.sessions.set(id, session);
    this.watchProcess(session);
    this.clients.get(socket)?.add(id);
    this.checkIdle();
    return session.info;
  }

  /** Starts a pane's process with its command in its folder at its size, in the daemon's environment without the variables of a pane it was started from (`hooks.ts#PANE_VARIABLES`) and with the command's own over it, or, where it does not `inherit`, in the command's own alone. */
  private spawnPane({ command, args, env }: PaneCommand, cwd: string, size: { cols: number; rows: number }, inherit = true): TerminalSession {
    // A sign-in pane runs in the cleared environment its command names, as `auth status` and `auth logout` do; the terminal adds its own names.
    return TerminalSession.spawn({ command, args, cwd, cols: size.cols, rows: size.rows, env: inherit ? { ...withoutPaneVariables(process.env), ...env } : env });
  }

  /**
   * Follows the pane's latest process: what it prints is kept for a replay
   * and sent to the clients that receive the pane, and its end is the pane's
   * end, which every client is told of. A process the daemon ended for a
   * change of the pane's account ends nothing of the pane: the next process
   * takes its place.
   */
  private watchProcess(session: Session): void {
    const { terminal } = session;
    const { id, workItemId } = session.info;
    const signsIn = session.info.signsIn ?? null;
    let exited = (): void => {};
    session.exited = new Promise<void>((resolve) => {
      exited = resolve;
    });
    if (this.reportsState(session.info.kind)) session.silentStart = setTimeout(() => this.silentStartOver(session), this.options.silentStartMs ?? SILENT_START_MS);
    const print = (data: string): void => {
      session.output.append(data);
      this.sendOutput(id, data);
    };
    terminal.onData(print);
    terminal.onExit((exitCode, signal) => {
      session.info.alive = false;
      // The session that told a stage is gone with its process; the lists that follow the exit carry the drop.
      this.dropStageOf(id);
      // A change of the account waits on this exit, unless the pane's close, an archive or a removal ended the pane meanwhile: then the exit is the pane's end.
      if (session.replacing && !session.ended) {
        clearTimeout(session.silentStart);
        this.endLog(session);
        exited();
        return;
      }
      // A setup ends with its pane's process, whether or not the pane is still listed.
      const setupEnded = workItemId !== null && this.setupExited(workItemId, id, exitCode, signal, session.ended);
      // A sign-in ended, however it went, so the account's login is read again, or an add's folder is decided. A daemon that is closing reads nothing.
      if (signsIn !== null && !this.closed) {
        const account = this.accounts.account(signsIn);
        if (account !== undefined)
          void this.readLogin(account).then(
            (changed) => {
              if (changed) this.broadcastAccounts();
            },
            (error: unknown) => console.error(`the login of account ${String(signsIn)} was not read: ${error instanceof Error ? error.message : String(error)}`),
          );
        else void this.endAdd(signsIn, session);
      }
      exited();
      clearTimeout(session.silentStart);
      this.endLog(session);
      // A closed pane is on no list, and its end is no client's news.
      if (this.sessions.get(id) === session) {
        // The exit line is the session's last output, so a replay of an exited session ends with it and no client writes one of its own.
        print(`\r\n[process exited with code ${exitCode}]\r\n`);
        this.broadcast({ type: "exit", id, exitCode });
        this.broadcastInbox();
      } else if (setupEnded) this.broadcastInbox();
      this.checkIdle();
    });
  }

  /**
   * Starts the pane of a setup that runs a command, in the work item's
   * worktree, of the kind `shell` and at the size the request gives, with the
   * command `setupCommandFor` gives, and records the setup with its pane.
   * The client that asked receives the pane's output. Where the pane cannot
   * start, the setup has failed and says why. A setup that has ended already,
   * by its copy or because its command was not the one shown, and none at
   * all, are recorded as they are.
   */
  private startSetup(socket: WebSocket, size: { cols: number; rows: number }, workItemId: number, cwd: string, setup: WorktreeSetup | null): WorktreeSetup | null {
    let recorded = setup;
    const { command } = setup ?? { command: null };
    if (setup?.state === "running" && command !== null) {
      const commandFor = this.options.setupCommandFor ?? ((text: string, id: number) => setupPaneCommand(process.env, text, id));
      try {
        const info = this.startSession(socket, { kind: "shell", cols: size.cols, rows: size.rows }, cwd, workItemId, false, null, (id) => commandFor(command, id));
        recorded = { ...setup, paneId: info.id };
      } catch (error) {
        recorded = endedSetup(setup, { exitCode: null, failure: `The setup pane could not start: ${error instanceof Error ? error.message : String(error)}` }, (this.options.now ?? Date.now)());
      }
    }
    this.store.setWorkItem(workItemId, { setup: recorded });
    return recorded;
  }

  /**
   * Ends the setup of a work item at the exit of its pane's process, where
   * the setup runs and names that pane, whether or not the pane is still
   * listed: it failed where the daemon ended the pane, and where a signal
   * ended its process, whose exit code then reads 0. A daemon that is
   * closing records nothing, so the next daemon reads the setup as one it
   * stopped. It answers whether it ended one. The store holds the end
   * whether or not its file was written: a pane's exit has no request to
   * answer with the error.
   */
  private setupExited(workItemId: number, paneId: number, exitCode: number, signal: number, ended: boolean): boolean {
    if (this.closed) return false;
    const setup = this.store.workItem(workItemId)?.item.setup;
    if (!setup || setup.state !== "running" || setup.paneId !== paneId) return false;
    try {
      this.store.setWorkItem(workItemId, { setup: endedSetup(setup, { exitCode, failure: ended ? PANE_ENDED : signal !== 0 ? signalEnded(signal) : null }, (this.options.now ?? Date.now)()) });
    } catch (error) {
      console.error(`the end of a setup was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.measureWorktree(workItemId);
    return true;
  }

  /**
   * Measures a work item's worktree with the reader's `sizeOf`, after the
   * measures asked before it, where the daemon was given a reader and the
   * work item has no size, and keeps the size with the work item and tells
   * every client the machine. A measure that gives none keeps none, and the
   * next daemon measures the worktree again. A daemon that closed measures
   * and keeps nothing, and its close ends a measure under way through the
   * signal `sizeOf` is given. The store holds the size whether or not its file was
   * written: a measure has no request to answer with the error.
   */
  private measureWorktree(workItemId: number): void {
    const { machine } = this.options;
    if (!machine) return;
    this.measuring = this.measuring
      .then(async () => {
        const held = this.store.workItem(workItemId);
        if (this.closed || !held || held.item.worktreeSize !== null) return;
        // The close ends the measure's `du`, which then gives no size.
        const kilobytes = await machine.sizeOf(held.item.worktree, this.ending.signal);
        if (this.closed || kilobytes === null) return;
        try {
          this.store.setWorkItem(workItemId, { worktreeSize: { kilobytes, measuredAt: (this.options.now ?? Date.now)() } });
        } catch (error) {
          console.error(`the size of a worktree was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        this.broadcastMachine();
      })
      .catch((error: unknown) => console.error(`a worktree was not measured: ${error instanceof Error ? error.message : String(error)}`));
  }

  /** The largest worktree measured, in bytes, of the repository whose main checkout is `folder`, or of every repository where none is named; null where none is measured. */
  private largestWorktree(folder?: string): number | null {
    const sizes = this.store.workItems().flatMap(({ repository, item }) => (item.worktreeSize === null || (folder !== undefined && repository.folder !== folder) ? [] : [item.worktreeSize.kilobytes * 1024]));
    return sizes.length === 0 ? null : Math.max(...sizes);
  }

  /** What a plan in the repository whose main checkout is `repo` carries of the room its worktree would take, with the disk read anew; none where the daemon was given no reader or read no disk. */
  private planDisk(repo: string | null): PlanDisk | undefined {
    this.readMachineNow();
    const machine = this.machineNow();
    if (!machine?.reading.disk) return undefined;
    const { standing, set, proposed } = machine.worktrees;
    return { freeBytes: machine.reading.disk.freeBytes, keepFreeBytes: KEEP_FREE_BYTES, needsBytes: repo === null ? null : this.largestWorktree(repo), standing, cap: set ?? proposed };
  }

  /**
   * Lists as waiting a pane that sent no event in the time after its start. A
   * CLI asks its first questions before its session starts and sends no event
   * while it asks, so the missing event is what says the pane waits. No event
   * said anything, so the state keeps no text and no tool. The timer that
   * calls this is cancelled by the pane's first event, its end and its close,
   * so the pane is alive, listed and silent here.
   */
  private silentStartOver(session: Session): void {
    session.info.state = "waiting";
    session.info.stateSince = (this.options.now ?? Date.now)();
    this.broadcastInbox();
  }

  /**
   * Watches the session log at `path` for a working pane, where no watch of
   * that log reads: a watch of another log ends first. A path that is no
   * text starts nothing, and leaves the watch that reads as it is. Each line
   * the log gains is read for the entry of an interrupted turn, and nothing
   * else of it is kept or sent.
   */
  private followLog(session: Session, path: unknown): void {
    if (typeof path !== "string") return;
    if (session.log?.open && session.log.path === path) return;
    session.log?.end();
    session.log = new SessionLogWatch(
      path,
      (line) => {
        if (isInterruptionEntry(line)) this.interruptedTurn(session);
      },
      (error) => {
        if (session.logUnread) return;
        session.logUnread = true;
        console.error(`the session log of pane ${String(session.info.id)} is not read, so its state is what its hook events say: ${error.message}`);
      },
      this.options.sessionLogWaitMs,
    );
  }

  private endLog(session: Session): void {
    session.log?.end();
    session.log = undefined;
  }

  /**
   * Lists as waiting a working pane whose session log gained the entry of an
   * interrupted turn, with the interruption's text and no tool, and tells
   * every client of the interruption as of an agent's event. The watch ends
   * with the working state, so the pane is working here.
   */
  private interruptedTurn(session: Session): void {
    this.endLog(session);
    this.broadcast({ type: "agent", id: session.info.id, event: "interrupted", tool: null, at: Date.now() });
    session.interrupted = true;
    session.info.state = agentStateAfter("interrupted");
    session.info.stateSince = (this.options.now ?? Date.now)();
    session.info.stateText = INTERRUPTED_TEXT;
    session.info.stateTool = null;
    session.info.stateQuestions = null;
    this.broadcastInbox();
  }

  private tokenMatches(token: unknown): boolean {
    if (typeof token !== "string") return false;
    const given = Buffer.from(token);
    const expected = Buffer.from(this.options.token);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  private reportsState(kind: PaneKind): boolean {
    return this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
  }

  private continues(kind: PaneKind): boolean {
    return this.options.paneKinds.some((offered) => offered.kind === kind && offered.continues);
  }

  private sessionList(): SessionInfo[] {
    return [...this.sessions.values()].map((s) => s.info);
  }

  private headlessList(): HeadlessInfo[] {
    return [...this.headless.values()].map((s) => s.info);
  }

  /** What the line of the daemon's stop counts (./stop-record): the panes alive, and the agents working, a pane alive whose state is `working` and a headless session that is. A stop reads it before it closes the daemon, which ends the panes. */
  stopCounts(): StopCounts {
    const panes = [...this.sessions.values()].filter((session) => session.info.alive);
    const headless = [...this.headless.values()].filter((session) => session.info.state === "working");
    return { panesAlive: panes.length, agentsWorking: panes.filter((session) => session.info.state === "working").length + headless.length };
  }

  /** The work items that are not archived, as an `inbox` and a look list them. */
  private workItemList(): WorkItem[] {
    return this.store.workItems().filter(({ item }) => item.archivedAt === null).map((held) => this.workItemOf(held));
  }

  /** The four lists a `ready` and an `inbox` carry: the sessions, every repository, the work items that are not archived, and the archived ones. */
  private lists(): { sessions: SessionInfo[]; repositories: Repository[]; workItems: WorkItem[]; archived: WorkItem[] } {
    return {
      sessions: this.sessionList(),
      repositories: this.store.repositories().map((repository) => this.repositoryOf(repository)),
      workItems: this.workItemList(),
      archived: this.store.workItems().filter(({ item }) => item.archivedAt !== null).map((held) => this.workItemOf(held)),
    };
  }

  /** A repository as a client is sent it: without its work items, which name it by its id, and with the name a person reads. */
  private repositoryOf({ id, folder, name, icon, defaultBase, hidden, groups, accountId, personMerges }: StoredRepository): Repository {
    return { id, folder, name: name ?? basename(folder), customName: name, icon, defaultBase, hidden, groups: groups.map((group) => ({ ...group })), records: this.records.get(id) ?? { root: null, check: null, broadGate: null, olderCheck: null, earlier: null }, chain: this.repositoryChains.get(id) ?? { owl: false }, accountId, personMerges: personMerges === null ? null : [...personMerges] };
  }

  /** The patterns of the branches the person merges in the repository of a top-level folder: the ones its settings hold, and `PERSON_MERGES_DEFAULT` where the store keeps no such repository or its settings hold none. */
  private personMergesOf(folder: string | null): string[] {
    const stored = folder === null ? undefined : this.store.repositories().find((repository) => repository.folder === folder);
    return [...(stored?.personMerges ?? PERSON_MERGES_DEFAULT)];
  }

  /**
   * Refuses a merge of the work item's pull request where `mergesInto`
   * refuses the base it goes into, read against the repository's settings
   * and the clone's default branch, as the form's plan reads them. A
   * creation asks it with the base it names, or undefined for the
   * repository's default base, and with the name it plans, `naming`; the
   * work item's view asks it with the work item's stored base, or null where
   * it stores none, and no `naming`. The sentence names the base and says
   * which part of the rule refused it: a pattern of the branches the person
   * merges, a default branch Owlery cannot tell, or the default branch
   * itself, which the patterns may leave out. It ends, for a creation, on
   * the choice of the pull request or of another base, and for the view on
   * the choice of the pull request alone, since the view does not change the
   * base. Nothing is made or stored.
   */
  private async mergeBase(repo: string, asked: string | null | undefined, naming: { title: string; name?: string } | null): Promise<void> {
    const plan = await planWorktree({ folder: repo, title: naming?.title ?? "", name: naming?.name, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase });
    const base = asked === undefined ? plan.defaultBase : asked;
    const remote = base !== null && plan.remoteBases.includes(base) && !plan.localBases.includes(base);
    const patterns = this.personMergesOf(await repositoryOf(repo));
    const pullRequest = `Choose "${DESTINATION_LABELS["pull-request"]}"`;
    const choose = (or: string): string => (naming === null ? `${pullRequest}.` : `${pullRequest} or ${or}.`);
    if (base === null) throw new Error(naming === null ? `The work item stores no base, so Owlery has no base to merge its pull request into. ${choose("")}` : `The work item would start from no branch, so Owlery has no base to merge its pull request into. ${choose("a base")}`);
    if (mergesInto(base, remote, patterns, plan.defaultBranch)) return;
    const name = remote ? base.slice(base.indexOf("/") + 1) : base;
    if (patterns.some((pattern) => matchesBranch(name, pattern, plan.defaultBranch))) throw new Error(`${base} matches the branches you merge (${patterns.join(", ")}) in the repository's settings, so Owlery does not merge into it. ${choose("another base")}`);
    if (plan.defaultBranch === null) throw new Error(`Owlery cannot tell the repository's default branch, which it never merges into, so it merges into no base. ${pullRequest}.`);
    throw new Error(`${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. ${choose("another base")}`);
  }

  /**
   * Reads what a repository's main checkout holds of the records place, from
   * its working tree, with the root in the earlier form where it holds one
   * and no records root (`records-migration.ts#earlierRootOf`), and whether
   * the checkout is on the owl chain. The older check is read against the
   * daemon's own version. It answers whether any of it is another than was
   * last read.
   */
  private readRecords(repository: StoredRepository): boolean {
    const { id, folder } = repository;
    const place = readRecordsPlace(folder, this.options.version);
    const read = { ...place, earlier: place.root === null ? earlierRootOf(folder) : null };
    const known = this.records.get(id) ?? { root: null, check: null, broadGate: null, olderCheck: null, earlier: null };
    this.records.set(id, read);
    const chain = { owl: onOwlChain(folder) };
    const chained = this.repositoryChains.get(id) ?? { owl: false };
    this.repositoryChains.set(id, chain);
    return read.root !== known.root || read.check !== known.check || read.broadGate !== known.broadGate || read.olderCheck !== known.olderCheck || read.earlier !== (known.earlier ?? null) || chain.owl !== chained.owl;
  }

  /**
   * The work items of the repository whose records the daemon's readers
   * refuse, for the plan that moves its check: each one that is not
   * archived and has a branch, read at the head of its branch the daemon
   * last read (`inspection-state.ts#refusedAt`), with the reader's sentence cut at
   * `STATE_TEXT_CHARS`. A work item whose head the daemon holds no reading
   * of is named with the sentence that its records were not read yet. One
   * whose worktree's folder is gone, and one whose reading throws anything
   * other than a refusal, is named with the sentence that says why its
   * records could not be read, and the log says the second. A work item
   * whose worktree stands and holds no directory for its branch is read as
   * one with no records, though the branch's head may hold one.
   */
  private async unreadRecords(repositoryId: number): Promise<{ id: number; title: string; why: string }[]> {
    const items = this.store.workItems().flatMap(({ repository, item }) => (repository.id === repositoryId && item.archivedAt === null && item.branch !== null ? [item] : []));
    const read = await Promise.all(
      items.map(async (item) => {
        const head = this.branches.get(item.id)?.head;
        if (head === undefined) return { id: item.id, title: item.title, why: "Owlery has not read this work item's branch yet, so its records were not read, and whether the moved check refuses them is not known." };
        // A person can remove a worktree's folder by hand (`whyNoRun`). The branch's head still holds its records, and `refusedAt` would find no directory there and answer as for a work item with none. `existsSync` follows a link, so a link to a folder that stands is read as before.
        if (!existsSync(item.worktree)) return { id: item.id, title: item.title, why: cutText(`Owlery could not read these records, so whether the moved check refuses them is not known: the folder of work item ${String(item.id)} is gone: ${item.worktree}`) };
        try {
          const why = await refusedAt(item, head);
          return why === null ? null : { id: item.id, title: item.title, why: cutText(why) };
        } catch (error) {
          const said = error instanceof Error ? error.message : String(error);
          console.error(`the records of work item ${String(item.id)} were not read for the move of the check: ${said}`);
          // Named, not dropped: the dialog's sentence that the readers refuse no work item's records holds only where each one was read.
          return { id: item.id, title: item.title, why: cutText(`Owlery could not read these records, so whether the moved check refuses them is not known: ${said}`) };
        }
      }),
    );
    return read.filter((entry) => entry !== null);
  }

  /** The version the workflow of a setup fetches the check at. A daemon given none refuses the plan and the setup. */
  private version(): string {
    if (this.options.version === undefined) throw new Error("This build of Owlery names no version, so it cannot write the workflow of the pull request check.");
    return this.options.version;
  }

  /** Whether a plan of the records place in a main checkout is the move of its records: it holds a root in the earlier form and no records root, read from its working tree. */
  private migrates(folder: string): boolean {
    return rootOf(folder) === null && earlierRootOf(folder) !== null;
  }

  /**
   * What gives turns to the commands that ask on the turn socket
   * (`turn-socket.ts`), and to the daemon's own broad gate: the keeper's
   * giver, which asks the keeper with the folder named as the work item
   * whose worktree it is names it. git names a worktree's top by its real
   * path, and the daemon names a work item's worktree as it was given,
   * which may run through a link, so the work item finds the wait of its
   * worktree (`workItemOf`) whichever name the command asked with.
   */
  turnGiver(): TurnGiver {
    return this.giver;
  }

  /**
   * Reads the load every `loadEveryMs` while a heavy command holds or waits
   * for a turn, so the highest load of each turn is kept, and stops at the
   * end of the last: a daemon reads the load only while one runs or waits.
   * A daemon given no reading of the load reads nothing.
   */
  private readLoadWhileAsked(): void {
    const asked = this.turns.queue().length > 0;
    if (asked && this.loadReads === undefined && this.options.load !== undefined) {
      this.loadReads = setInterval(() => this.turns.sample(), this.options.loadEveryMs ?? LOAD_EVERY_MS);
      this.loadReads.unref();
    } else if (!asked && this.loadReads !== undefined) {
      clearInterval(this.loadReads);
      this.loadReads = undefined;
    }
  }

  /** Keeps a run's line in the runs' file of the run folder, with the repository and the work item whose worktree the folder is. */
  private keepHeavyRun(run: HeavyRunTaken): void {
    const held = this.store.workItems().find(({ item }) => item.worktree === run.folder);
    addHeavyRun(this.options.runDir, { repo: held?.repository.folder ?? null, workItemId: held?.item.id ?? null, ...run });
  }

  /** The folder as the work item whose worktree it is names it, or as given where it is no work item's worktree. Two names are one folder where their real paths are one. */
  private worktreeNamed(folder: string): string {
    const real = realPathOf(folder);
    return this.store.workItems().find(({ item }) => realPathOf(item.worktree) === real)?.item.worktree ?? folder;
  }

  /** A work item as a client is sent it: with its repository's id, folder and name, with what was last read of its branch, the inspection its head holds, the commits its records there name and the work it took from another work item's branch among it, and with what was last read of its record: its decisions, its questions and what the reader did not read, and of its records of the chain; with the requests of its headless sessions that wait for the person, the oldest first; with the heavy command of its worktree that waits for a turn on the machine; and with what the commits of the person's owed words and of the person's change of its route wait for. Where the daemon holds no reading of its branch, as before its first read after the daemon starts, it carries no `inspection` and no `took`, so a null says that the head holds none. */
  private workItemOf({ repository, item }: Held): WorkItem {
    const read = this.branches.get(item.id);
    // The size of its worktree is the daemon's, which a plan carries as what the repository's next worktree needs. The stored route is sent as the work item's route, below, and the request only where the work item holds one. The change of the route no commit holds yet is the daemon's to commit, and `routeOwed` says what its commit waits for.
    const { worktreeSize: _size, route: stored, request, routeChange, ...shown } = item;
    // The routing at the head names the route where the daemon read one there, and the person's answer stands before it, but where the person's change in the view waits for its commit: the window then shows that change.
    const answered = stored === null ? null : { route: stored.route, destination: stored.destination };
    const route = routeChange !== null && answered !== null ? answered : (read?.route ?? answered);
    return {
      ...shown,
      repoId: repository.id,
      repo: repository.folder,
      repoName: repository.name ?? basename(repository.folder),
      aheadOfBase: this.aheadCounts.get(item.id)?.ahead ?? null,
      behindBase: this.aheadCounts.get(item.id)?.behind ?? null,
      newCommits: this.commitCounts.get(item.id) ?? null,
      commits: read?.commits ?? null,
      changes: read?.changes ?? null,
      ...(read === undefined ? {} : { inspection: read.inspection, took: read.took }),
      ...(read === undefined || read.marks.length === 0 ? {} : { commitMarks: read.marks }),
      ...(route === null ? {} : { route }),
      ...(request === null ? {} : { request }),
      ...(read?.reviewed ? { reviewed: read.reviewed } : {}),
      ...(this.recordsRead.get(item.id) ?? NO_RECORD),
      machineWait: this.turns.waitOf(item.worktree),
      wordOwed: this.wordOwedOf(item),
      routeOwed: this.routeOwedOf(item),
      paneStage: this.paneStageOf(item),
    };
  }

  /**
   * The stage a pane's session runs in the work item, as the lists carry it
   * (`WorkItem.paneStage`): a broad gate where the keeper lists an ask of the
   * place `gate` in its worktree, holding a turn or waiting, from that ask's
   * time and of the rounds its records hold; otherwise the stage a pane of it
   * told (`stageTold`); otherwise null.
   */
  private paneStageOf(item: Held["item"]): PaneStage | null {
    const gate = this.turns.queue().find(({ folder, place }) => place === "gate" && folder === item.worktree);
    if (gate !== undefined) return { kind: "gate", round: (this.recordsRead.get(item.id) ?? NO_RECORD).recorded.rounds, since: gate.since };
    const held = this.paneStages.get(item.id);
    return held === undefined ? null : { kind: held.kind, round: held.round, since: held.since };
  }

  /**
   * Takes a line the chain command told on the turn socket
   * (`turn-socket.ts#StageLine`), for the work item that is not archived
   * whose worktree the folder is, by its real path, and does nothing for a
   * folder that is no such work item's. A `stage` line is held only where its
   * pane is listed, alive, in that work item, and not ended by the daemon at
   * an archive or a removal (`endSessions`, which drops the stage a pane it
   * ends told), and replaces the stage held
   * before, keeping that one's time where the kind and the round are the
   * same. A `stage-ended` line drops the work item's stage, whichever pane
   * told it, and reads the work item's records again first, so the lists do
   * not carry a reading older than the record just committed. Every client
   * is sent the lists where anything changed.
   */
  stageTold(line: StageLine): void {
    if (this.closed) return;
    const real = realPathOf(line.folder);
    const held = this.store.workItems().find(({ item }) => item.archivedAt === null && realPathOf(item.worktree) === real);
    if (held === undefined) return;
    const { id } = held.item;
    if (line.is === "stage-ended") {
      const dropped = this.paneStages.delete(id);
      const read = this.readRecord(held);
      this.flushTimes();
      if (dropped || read) this.broadcastInbox();
      return;
    }
    const pane = this.sessions.get(line.pane);
    if (pane === undefined || !pane.info.alive || pane.ended || pane.info.workItemId !== id) return;
    const was = this.paneStages.get(id);
    const same = was !== undefined && was.kind === line.kind && was.round === line.round;
    this.paneStages.set(id, { paneId: line.pane, kind: line.kind, round: line.round, since: same ? was.since : (this.options.now ?? Date.now)() });
    if (!same) this.broadcastInbox();
  }

  /** The work item that is not archived whose worktree the folder is, by its real path, or a refusal that names the folder. */
  private routedItem(folder: string): Held | { refused: RouteReply } {
    const real = realPathOf(folder);
    const held = this.store.workItems().find(({ item }) => item.archivedAt === null && realPathOf(item.worktree) === real);
    return held ?? { refused: { is: "refused", why: `${folder} is the worktree of no work item Owlery keeps, so no route is kept for it.` } };
  }

  /** The route the work item whose worktree the folder is stores, as the chain command's `choose-route` and `start` ask it on the turn socket (`turn-socket.ts#RouteLine`): the person's answer with the day it was given on the person's clock and where it was given, null where it stores none, or a refusal where the folder is no work item's worktree. */
  routeAsked(folder: string): RouteReply {
    const held = this.routedItem(folder);
    if ("refused" in held) return held.refused;
    const stored = held.item.route;
    return { is: "route", stands: stored === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), in: stored.in ?? "form" } };
  }

  /**
   * Stores the person's answer in a Claude Code pane as the route of the
   * work item whose worktree the line's folder is, with the daemon's clock
   * and `in` `pane` (`RepositoryStore#answerRoute`), for every route, the
   * direct one among them, sends every client the lists, so the work item's
   * route stands there before any routing does, and answers with the route
   * kept. It refuses, with a sentence and with nothing stored, a folder that
   * is no work item's worktree, a choice that names no route
   * (`isRouteChoice`), the merge, which only the person's answer in Owlery's
   * window grants, in the form or in the work item's view, and a work item
   * that already stores a route, which the person changes in the view.
   */
  routeKept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply {
    const held = this.routedItem(line.folder);
    if ("refused" in held) return held.refused;
    const choice = { route: line.route, destination: line.destination };
    if (!isRouteChoice(choice)) return { is: "refused", why: `${JSON.stringify(choice)} names no route of a work item, so no route is kept.` };
    if (choice.destination === "merge") return { is: "refused", why: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." };
    const stored = held.item.route;
    if (stored !== null) return { is: "refused", why: `The work item's route stands: "${ROUTE_OPTIONS.find(({ value }) => value === stored.route)?.label ?? stored.route}". The person changes it with "Route…" in the work item's menu.` };
    if (!this.store.answerRoute(held.item.id, choice, "pane")) return { is: "refused", why: `${JSON.stringify(choice)} names no route of a work item, so no route is kept.` };
    this.broadcastInbox();
    return this.routeAsked(line.folder);
  }

  /** Drops the stage the pane told, where one stands, and says whether one stood. The caller sends the lists. */
  private dropStageOf(paneId: number): boolean {
    let dropped = false;
    for (const [workItemId, stage] of this.paneStages) if (stage.paneId === paneId) dropped = this.paneStages.delete(workItemId) || dropped;
    return dropped;
  }

  /**
   * Writes a person's word, a reversal, their answers or a step marked taken, into the record of
   * a work item, through the record's writer, reads the record again for
   * the lists, and has the words the record owes committed (`tryWord`),
   * under a subject made from what is owed. It first asks git where the worktree stands
   * (`worktrees.ts#whyNoCommit`), and the words of one worktree are read and
   * written one after another, in the order they came. It throws, with the
   * file as it stood and no commit, for a work item the daemon does not
   * keep, for one with no branch yet (`NO_BRANCH_TO_WRITE`), for a worktree
   * that is not on the work item's branch or has a rebase, a merge, a
   * cherry-pick, a revert or a `git am` under way, for a
   * worktree that holds no directory of the work item, and whatever the
   * change or the writer throws. A word written into a worktree in the
   * middle of a rebase would be lost where the rebase is aborted, and would
   * hold its continue as a change not staged, so it is refused before it is
   * written and the person sends it again. Where `routing` is given, the
   * work item's `routing.md` is written with what it gives of the file as it
   * stands, after the record, and a change of either that throws writes
   * neither; the commit of the words carries the routing then
   * (`commitOwed`).
   */
  private personWrote(workItemId: number, change: (text: string) => string, routing?: (text: string) => string): Promise<void> {
    const asked = this.store.workItem(workItemId);
    if (!asked) throw new Error(`no work item ${String(workItemId)}`);
    const { worktree, branch } = asked.item;
    const write = async (): Promise<void> => {
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(`Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`);
      // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      const directory = workItemDirectory(held.item.worktree, held.item.branch);
      if (directory === null) throw new Error(`Work item ${String(workItemId)} has no record of decisions.`);
      const routingFile = join(directory, ROUTING_FILE);
      // The routing is read and rewritten before the record is written, so a routing that refuses the change leaves the record as it stood too.
      const routed = routing === undefined ? null : routing(repositoryFileText(routingFile) ?? "");
      writeRecord(held.item.worktree, directory, change);
      if (routed !== null) writeRecordFile(held.item.worktree, routingFile, routed);
      this.readRecord(held);
      this.flushTimes();
      // A word written while a try is under way has a turn of its own after it.
      this.tryWord(held, true);
    };
    const written = (this.words.get(worktree) ?? Promise.resolve()).then(write);
    // The next word of the worktree waits for this one whether it was written or refused.
    this.words.set(
      worktree,
      written.catch(() => undefined),
    );
    return written;
  }

  /**
   * Answers the batch of a request at once (`ClientMessage` `answerBatch`).
   * It reads the record of every work item of the request in its worktree
   * (`batchItemOf`) and the request's batch from them
   * (`batch.ts#requestBatch`), checks every answer against those records, and
   * then asks git where each worktree that takes an answer stands
   * (`worktrees.ts#whyNoCommit`) and reads each routing an answer rewrites
   * (`chain.ts#rerouted`), and only then writes, each work item's answers
   * through `personWrote` in the order of the request's work items, with its
   * routing where a question that sets the route was answered with a route
   * the routing does not hold, or with one it holds while a `route` block
   * still leaves the route to the orchestrator, and where an answer to a
   * question that sets a stage's model moves the routing's `Models` row
   * (`modelsAnsweredOf`). It throws, with no file
   * written, for a message of another shape, a request no work item bears,
   * a request whose batch is not ready, an answer that names no open
   * question of the batch of a work item of the request, a question answered
   * twice, an empty answer, an answer to a question that sets the route or
   * a stage's model that names none of its options, one to the route's that
   * names no route the batch rewrites a routing to, an answer to the route's
   * of a work item whose change of the route in its view no commit holds yet
   * (`StoredWorkItem.routeChange`), with what that commit waits for, a
   * routing whose `Models` row does not read where a model is answered, an
   * open question of the batch left without an answer, and each refusal of
   * `personWrote` before it writes. Its checks and its writes do not hold
   * the worktrees between them, so a word another client writes into one of
   * them in that time is checked again at the write, and a refusal there
   * leaves written the work items written before it.
   */
  private async answerBatch(message: { request: unknown; answers: unknown }): Promise<void> {
    const { request, answers } = message;
    const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { workItemId?: unknown; questionId?: unknown; answer?: unknown }) : undefined;
    if (typeof request !== "number" || !given || !given.every((answer) => typeof answer.workItemId === "number" && typeof answer.questionId === "number" && typeof answer.answer === "string")) throw new Error(BATCH_SHAPE);
    const members = this.store.workItems().filter(({ item }) => item.request === request);
    if (members.length === 0) throw new Error(`no request ${String(request)}`);
    const read = members.map((held) => ({ ...this.batchItemOf(held), held }));
    const batch = requestBatch(read, request);
    if (batch.framing.length > 0) throw new Error(`The request's batch is not ready: ${joinedWithAnd(batch.framing.map(({ held }) => held.item.title))} ${batch.framing.length === 1 ? "is" : "are"} still being framed.`);
    if (batch.open === 0) throw new Error(`Request ${String(request)} waits for no answer.`);
    const said = new Map<number, Map<number, string>>();
    for (const { workItemId, questionId, answer } of given as { workItemId: number; questionId: number; answer: string }[]) {
      const question = batch.workItems.find(({ id }) => id === workItemId)?.record?.questions.find((each) => each.id === questionId && each.asked === "batch" && each.state.is === "open");
      if (question === undefined) throw new Error(`Work item ${String(workItemId)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.`);
      const own = said.get(workItemId) ?? new Map<number, string>();
      if (own.has(questionId)) throw new Error(`Question ${String(questionId)} of work item ${String(workItemId)} is answered twice.`);
      const typed = cutText(answer.trim());
      if (typed === "") throw new Error(`Give an answer to question ${String(questionId)} of work item ${String(workItemId)}.`);
      if (question.sets !== null && !question.options.some(({ label }) => label === typed)) throw new Error(`Question ${String(questionId)} of work item ${String(workItemId)} takes one of its options: ${joinedWithAnd(question.options.map(({ label }) => label), "or")}.`);
      own.set(questionId, typed);
      said.set(workItemId, own);
    }
    for (const { id, record } of batch.workItems) {
      const left = (record?.questions ?? []).find((question) => question.asked === "batch" && question.state.is === "open" && !said.get(id)?.has(question.id));
      if (left !== undefined) throw new Error(`Question ${String(left.id)} of work item ${String(id)} has no answer.`);
    }
    const day = dayOf((this.options.now ?? Date.now)());
    const writes: { workItemId: number; change: (text: string) => string; routing?: (text: string) => string }[] = [];
    for (const { id, held, record } of batch.workItems) {
      const own = said.get(id);
      if (own === undefined) continue;
      const { worktree, branch } = held.item;
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(`Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`);
      const directory = workItemDirectory(worktree, branch);
      if (directory === null) throw new Error(`Work item ${String(id)} has no record of decisions.`);
      const routed = (record?.questions ?? []).find((question) => question.sets === "route" && own.has(question.id));
      // The person's change in the view came first, so the batch's later answer would be committed under it, out of their order.
      const viewed = this.store.workItem(id)?.item;
      if (routed !== undefined && viewed !== undefined && viewed.routeChange !== null) throw new Error(`Your change of work item ${String(id)}'s route in its view is not in routing.md yet: ${this.routeOwedOf(viewed)?.why ?? "its commit is under way"}. Answer its route once Owlery has committed it.`);
      const rerouting = routed === undefined ? undefined : this.reroutingOf(directory, own.get(routed.id) ?? "", day);
      const modelled = (record?.questions ?? []).flatMap((question) => (question.sets !== null && question.sets !== "route" && own.has(question.id) ? [{ stage: question.sets.slice("model ".length) as StageName, label: own.get(question.id) ?? "" }] : []));
      const routing = modelled.length === 0 ? rerouting : this.modelsAnsweredOf(directory, rerouting, modelled);
      const change = (text: string): string => {
        // The answers are held against the record as it stands at the write, as an answer to a park's are.
        const open = readDecisionRecord(text).questions.filter((question) => question.asked === "batch" && question.state.is === "open");
        for (const questionId of own.keys()) if (!open.some((question) => question.id === questionId)) throw new Error(`Work item ${String(id)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.`);
        const left = open.find((question) => !own.has(question.id));
        if (left !== undefined) throw new Error(`Question ${String(left.id)} of work item ${String(id)} has no answer.`);
        return [...own].reduce((next, [questionId, typed]) => withAnswer(next, questionId, typed), text);
      };
      writes.push({ workItemId: id, change, ...(routing === undefined ? {} : { routing }) });
    }
    for (const { workItemId, change, routing } of writes) await this.personWrote(workItemId, change, routing);
  }

  /**
   * Takes the person's change of a work item's route in its view
   * (`ClientMessage` `changeRoute`): it checks the change, stores the choice
   * as the work item's route with the grounds as the change no commit holds
   * yet (`RepositoryStore#setRoute`), and answers with the work item. It
   * throws, with nothing stored and no file written, the first of these that
   * holds: a message of another shape or a choice that names no route
   * (`isRouteChoice`); grounds that are empty once their ends are trimmed; a
   * work item the daemon does not keep; an archived one; one with no branch
   * yet (`NO_BRANCH_TO_WRITE`); one whose repository is not on the Owl Chain
   * (`records-place.ts#onOwlChain`); one whose stored pull request merged;
   * the direct route where a directory of the worktree's records names the
   * branch; two directories of them that name the branch, named as
   * `whyNoChain` names them, since neither is the change's to write; a
   * record that holds an open question of the batch that sets the
   * route, which the person answers in the batch; a routing in the worktree
   * the writer refuses (`chain.ts#changedInView`), with the writer's reason;
   * a choice that changes nothing, which is one whose rows, `route` block and
   * destination the routing holds already where a directory stands, with the
   * merge granted in the stored route where the choice is the merge and not
   * granted where it is not, since the merge reads the stored answer alone,
   * and the stored route where no directory stands; and a merge into a base `mergesInto`
   * refuses, read from the work item's stored base (`mergeBase`). The
   * grounds are kept trimmed and cut at the length the lists carry.
   */
  private async changeRoute(message: { workItemId: unknown; route: unknown; grounds: unknown }): Promise<Held> {
    const { workItemId, route, grounds } = message;
    if (typeof workItemId !== "number" || !isRouteChoice(route)) throw new Error(`${JSON.stringify(route)} names no route of a work item, so the route was not changed.`);
    const said = typeof grounds === "string" ? cutText(grounds.trim()) : "";
    if (said === "") throw new Error("Say why the route changes.");
    const asked = this.store.workItem(workItemId);
    if (!asked) throw new Error(`no work item ${String(workItemId)}`);
    const { item, repository } = asked;
    if (item.archivedAt !== null) throw new Error(`Work item ${String(item.id)} is archived. Restore it to change its route.`);
    if (item.branch === null) throw new Error(NO_BRANCH_TO_WRITE);
    if (!onOwlChain(repository.folder)) throw new Error("The repository is not on the Owl Chain, so the work item has no route to change.");
    if (item.pullRequest?.state === "merged") throw new Error(`The work item's pull request #${String(item.pullRequest.number)} merged, so no step of its route is left to run.`);
    const named = workItemDirectories(item.worktree, item.branch);
    const [standing] = named;
    if (route.route === "direct" && standing !== undefined) throw new Error(`The work item's records stand in ${relative(item.worktree, standing)}, and the direct route makes none, so Owlery does not change it to the direct route.`);
    if (named.length > 1) throw new Error(`Two directories of the worktree's records name the branch ${item.branch}: ${named.map((each) => relative(item.worktree, each)).join(" and ")}. Owlery cannot tell which is the work item's, so it does not change its route.`);
    const directory = workItemDirectory(item.worktree, item.branch);
    const record = this.batchItemOf(asked).record;
    if ((record?.questions ?? []).some((question) => question.sets === "route" && question.asked === "batch" && question.state.is === "open")) throw new Error("The work item's batch asks its route. Answer it there.");
    const already = route.route === "direct" || route.destination === null ? `The work item's route is already "${ROUTE_OPTIONS.find(({ value }) => value === route.route)?.label ?? route.route}".` : `The work item's route is already ${viewWords({ route: route.route, destination: route.destination })}.`;
    if (directory !== null && route.route !== "direct" && route.destination !== null) {
      const choice = { route: route.route, destination: route.destination };
      const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
      let written: string;
      try {
        written = changedInView(text, choice, said, dayOf((this.options.now ?? Date.now)()));
      } catch (error) {
        throw new Error(cannotTakeSays(item.worktree, directory, error));
      }
      // The merge reads the stored answer alone, so a choice that grants or withdraws it changes something where the routing's rows say the same.
      if (sameRoute(routeRows(text), routeRows(written)) && (item.route?.destination === "merge") === (route.destination === "merge")) throw new Error(already);
    } else if (item.route !== null && item.route.route === route.route && item.route.destination === route.destination) {
      throw new Error(already);
    }
    if (route.destination === "merge") await this.mergeBase(repository.folder, item.baseBranch, null);
    // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
    const stored = this.store.setRoute(item.id, route, said);
    if (!stored) throw new Error(`no work item ${String(workItemId)}`);
    return stored;
  }

  /**
   * Commits the person's change of the work item's route that no commit
   * holds yet (`StoredWorkItem.routeChange`), in the worktree's turn
   * (`inWorktree`, `routeCommitted`), and answers whether it made a commit.
   * It is called at the message (`changeRoute`), by the pass over the owed
   * words (`tryRoute`) and, with `inChain`, by the work item's chain at the
   * top of each turn (`runChain`). After a commit it reads the branch again
   * (`readBranchNow`) and sends every client the lists once that read has
   * ended, and after one made outside the chain's run it starts again a
   * chain that rests `rested` at the end of its route (`Chain.atEnd`,
   * `resumeChain`) and whose pull request has not merged, so a route that
   * adds stages runs them, and so does an inspection the commit owes again.
   * A chain that rests before the build,
   * after a frame or while another work item of its request holds it rests
   * on: the change is no sign that what it waits for has come. It
   * arms or stops the pass, and sends every client the lists where it made
   * no commit and the work item's `routeOwed` changed, and once the read
   * after a commit has ended. It throws nothing: a
   * failure is a try that failed, which `routeOwed` says.
   */
  private async commitRouteChange({ item: asked }: Held, inChain: boolean): Promise<boolean> {
    const id = asked.id;
    // Nothing is owed, so no turn of the worktree is taken, as at each turn of a chain where the person changed nothing.
    if ((this.store.workItem(id)?.item.routeChange ?? null) === null) return false;
    const before = JSON.stringify(this.routeOwedOf(asked));
    let committed = false;
    try {
      committed = await this.inWorktree(asked.worktree, () => this.routeCommitted(id, inChain));
    } catch (error) {
      console.error(`the person's change of work item ${String(id)}'s route was not committed: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.armWordPass();
    if (this.closed) return committed;
    const now = this.store.workItem(id);
    if (!committed && now !== undefined && JSON.stringify(this.routeOwedOf(now.item)) !== before) this.broadcastInbox();
    if (committed) {
      // The lists wait for the read of the branch: until it ends, the reading holds the old head's route, which they would show over the person's answer.
      this.readBranchNow(id);
      // A chain in any other state than `rested` at the end of its route, or one whose pull request merged, is left as it stands (`resumeChain`).
      if (!inChain) void this.queueChange(() => this.resumeChain(id, "rested"));
    }
    return committed;
  }

  /**
   * The commit of `commitRouteChange`, in the worktree's turn. It does
   * nothing, and the change stays stored, where none is owed, where the
   * daemon's close began, and where nothing runs in the work item
   * (`whyNoRun`). Where the work item's pull request merged before the try,
   * which a change stored before the merge meets, no step of the route is
   * left to run, as `changeRoute` refuses at the message: it commits nothing,
   * drops the change and starts no chain. A merge the watch stores while the
   * try's commit runs leaves that commit standing, and `resumeChain` starts
   * no chain on it. It commits nothing, and the change waits for what runs,
   * where a session of the work item works (`works`), where a pane's stage
   * or a gate of the worktree stands (`paneStageOf`), and, where `inChain`
   * is false, where the work item's chain runs. It writes nothing, and the
   * change waits as a failed try with the reason (`routeOwedOf`), where git
   * gives a reason the worktree takes no commit (`worktrees.ts#whyNoCommit`),
   * where the writer refuses the routing as the worktree holds it, and where
   * two directories of the worktree's records name the branch, which a
   * directory written after the change was stored makes.
   * Otherwise, where a directory names the branch, it writes `routing.md`
   * through `chain.ts#changedInView` from the file as the worktree holds it,
   * so an edit of it no commit holds stays under the change, and commits
   * that file alone (`worktrees.ts#commitPaths`) with the subject
   * `ROUTE_CHANGE_SUBJECT` and the trailer `IADD-Routing:` that names the
   * directory, under the daemon's bounds of a commit. Where no directory
   * names the branch and the route makes records, it declares the directory
   * with the new answer, said given in the work item's view, and its
   * grounds (`stage-records.ts#declaredDirectory`). The direct route with no
   * directory writes nothing. Where the commit fails, the close's end of it
   * among the causes, the worktree's `routing.md` is written back as it
   * stood before the write, or taken out with the directory the declaration
   * made, and with no other, so the worktree holds no routing that no commit holds; the try
   * then fails with git's reason, and the next is due after the growing
   * wait of the words' tries, kept apart from theirs, and the log says why
   * where the reason is another than the last failed try's. A commit the
   * close ended is no failed try, and the next daemon finds the change in
   * the store. Each commit clears the change (`RepositoryStore#routeWritten`),
   * which a later change, stored while this one was committed, outlives.
   */
  private async routeCommitted(id: number, inChain: boolean): Promise<boolean> {
    const held = this.store.workItem(id);
    const change = held?.item.routeChange ?? null;
    if (!held || change === null) {
      this.routeTries.delete(id);
      return false;
    }
    if (this.ending.signal.aborted || this.whyNoRun(id) !== null) return false;
    const { item } = held;
    // A pull request that merged leaves no step of the route to run, as `changeRoute` refuses at the message: the change is dropped uncommitted, and no chain starts.
    if (item.pullRequest?.state === "merged") {
      this.routeTries.delete(id);
      this.routeHeld.delete(id);
      this.store.routeWritten(id, change.at);
      return false;
    }
    const { worktree, branch, route } = item;
    // `changeRoute` stores a route of a work item with a branch, and nothing takes either away.
    if (branch === null || route === null) return false;
    if (this.works(id) || this.paneStageOf(item) !== null || (!inChain && this.chains.has(id))) {
      this.routeHeld.add(id);
      return false;
    }
    const directory = workItemDirectory(worktree, branch);
    const failed = (said: string): false => {
      const tried = this.routeTries.get(id);
      if (said !== tried?.said) console.error(`the person's change of work item ${String(id)}'s route was not committed: ${said}`);
      const failures = (tried?.failures ?? 0) + 1;
      const wait = Math.min((this.options.wordRetryMs ?? WORD_RETRY_MS) * 2 ** (failures - 1), WORD_RETRY_MAX_MS);
      this.routeTries.set(id, { failures, said, why: failedWhy(said), due: Date.now() + wait, text: this.routingTextOf(held) ?? "", head: this.branches.get(id)?.head ?? null });
      return false;
    };
    const why = await whyNoCommit(worktree, branch);
    if (why !== null) return failed(why);
    // The direct route makes no records, so a change to it writes nothing.
    const choice = route.route !== "direct" && route.destination !== null ? { route: route.route, destination: route.destination } : null;
    try {
      if (directory !== null && choice !== null) {
        const file = join(directory, ROUTING_FILE);
        let before: string | null;
        let text: string;
        try {
          before = repositoryFileText(file);
          text = changedInView(before ?? "", choice, change.grounds, dayOf(change.at));
        } catch (error) {
          return failed(cannotTakeSays(worktree, directory, error));
        }
        writeRecordFile(worktree, file, text);
        try {
          await commitPaths(worktree, branch, [relative(worktree, file)], ROUTE_CHANGE_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
        } catch (error) {
          // The worktree holds no routing that no commit holds, so no stage meets the change before its commit.
          if (before !== null) writeRecordFile(worktree, file, before);
          throw error;
        }
      } else if (directory === null && choice !== null) {
        // Two directories that name the branch are no missing directory, and nothing of theirs is the declaration's to take back.
        if (workItemDirectories(worktree, branch).length > 0) return failed(`two directories of the worktree's records name the branch ${branch}`);
        try {
          await declaredDirectory(worktree, branch, (this.options.now ?? Date.now)(), undefined, null, this.commitBounds(), { ...choice, answered: dayOf(change.at), in: "view" }, new Map(), change.grounds);
        } catch (error) {
          // No directory named the branch before the declaration, so each that names it now is the declaration's, and holds its routing alone, which no commit holds.
          for (const made of workItemDirectories(worktree, branch)) {
            rmSync(join(made, ROUTING_FILE), { force: true });
            if (readdirSync(made).length === 0) rmdirSync(made);
          }
          throw error;
        }
      }
    } catch (error) {
      // The close ended it, and the next daemon finds the change in the store.
      if (this.ending.signal.aborted) return false;
      return failed(error instanceof Error ? error.message : String(error));
    }
    this.routeTries.delete(id);
    this.routeHeld.delete(id);
    this.store.routeWritten(id, change.at);
    return true;
  }

  /**
   * What the commit of the person's change of the work item's route in its
   * view waits for, as the lists carry it (`WorkItem.routeOwed`): a session
   * where a stage of its chain runs, a session of it works, a pane's stage
   * stands or the worktree's broad gate runs or waits for its turn; the last
   * failed try's reason where one failed; and null where no change is owed,
   * where it is archived, and before the first try has failed.
   */
  private routeOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || item.routeChange === null) return null;
    if (this.chains.has(item.id)) return { waits: "session", why: "a stage of the work item's chain is running" };
    if (this.works(item.id)) return { waits: "session", why: "a session of the work item is working" };
    const stage = this.paneStageOf(item);
    if (stage !== null) return { waits: "session", why: stage.kind === "gate" ? "the worktree's broad gate is running or waits for its turn" : "a pane of the work item is running a stage of its chain" };
    const tried = this.routeTries.get(item.id);
    return tried === undefined ? null : { waits: "retry", why: tried.why };
  }

  /** The text of the `routing.md` of the work item's directory as its worktree holds it, or null where it has no directory of its own, no routing, or one that cannot be read. */
  private routingTextOf({ item }: Held): string | null {
    const directory = workItemDirectory(item.worktree, item.branch);
    try {
      return directory === null ? null : repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      return null;
    }
  }

  /** Has the pass's try of the work item's change of the route made (`commitRouteChange`), where none runs for it: it takes the worktree's turn before a try of the record's words the same turn of the pass asks for. */
  private tryRoute(held: Held): void {
    const { id } = held.item;
    if (this.routeRunning.has(id)) return;
    this.routeRunning.add(id);
    void this.commitRouteChange(held, false).finally(() => this.routeRunning.delete(id));
  }

  /**
   * The rewrite of a work item's routing the person's answers to the
   * questions of a model owe (`chain.ts#modelQuestions`), after the rewrite
   * `before` the route's answer owes where it owes one. Each answer is an
   * option's label, read back to its model through `MODEL_WORDS`. The
   * routing's choice, as the route's answer leaves it, takes each answered
   * stage on the answer's model where that differs from the model the stage
   * runs on without a row, the person's default or the workflow's
   * (`stage-models.ts#modelFor`), and leaves the stage out where it is that
   * model, so the row holds only what the person moved
   * (`decision-record.ts#withModels`). It reads the routing of the
   * directory as its worktree holds it and rewrites it once here, so a
   * routing whose `Models` row does not read throws its sentence before
   * anything is written, and so does one that declares no route.
   */
  private modelsAnsweredOf(directory: string, before: ((text: string) => string) | undefined, answered: readonly { stage: StageName; label: string }[]): (text: string) => string {
    const workflow = this.workflowNow();
    const chosen = answered.map(({ stage, label }) => {
      const model = MODEL_CHOICES.find((choice) => MODEL_WORDS[choice] === label);
      const pair = ROLE_STAGES.find((each) => each.stage === stage);
      if (model === undefined || pair === undefined) throw new Error(`The answer ${label} names no model a stage runs on: ${MODEL_CHOICES.map((choice) => MODEL_WORDS[choice]).join(", ")}.`);
      const fallback = modelFor(workflow === null ? { model: null } : stageFor(workflow, pair), null, this.stageModels.get(stage)).model;
      return { stage, model, kept: model === fallback };
    });
    const apply = (text: string): string => {
      const rows = routeRows(text);
      if (rows === null) throw new Error("The routing declares no route, so no model of a stage is written into it.");
      const choice = new Map(chosenModels(rows.models));
      for (const { stage, model, kept } of chosen) {
        if (kept) choice.delete(stage);
        else choice.set(stage, model);
      }
      return withModels(text, choice);
    };
    const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
    apply(before === undefined ? text : before(text));
    return (now) => apply(before === undefined ? now : before(now));
  }

  /** The stages' models in force without a work item's `Models` row, from the person's defaults and the bundle's workflow, and the record of the models the stages of the repository whose main checkout is `repo` ran on, from the ledger, as the judgment of a route is given them (`stage-records.ts#routeStage`). */
  private routeModelsOf(repo: string): RouteModels {
    return { stages: stagesInForce(this.workflowNow(), new Map(), (stage) => this.stageModels.get(stage)), ...modelRecord(this.ledger.ofRepository(repo)) };
  }

  /**
   * The rewrite of a work item's routing a person's answer to the route
   * question of the batch owes, or undefined where it owes none: where the
   * routing's rows hold the route the answer names, whether or not a `route`
   * block stands. The answer then takes the orchestrator's judgment as
   * given, and the block stays with it, so a judgment of the inspection
   * alone or of direct made with nothing built is made again on the built
   * diff, and a judged direct leaves the step of the person's look there
   * (`frame/plan.md` *Alternatives considered* row 5h). An answer that names
   * another route is the person stepping in, and the rewrite takes the
   * block out (`chain.ts#rerouted`). It reads the routing of the directory as its
   * worktree holds it and rewrites it once here, so a routing that refuses
   * the route throws before anything is written. The answer is read back to
   * its route through the route's words of `shared/protocol.ts#JUDGED_LABEL`,
   * the words the route question's options carry (`chain.ts#routeQuestion`),
   * and it throws where the answer names none of them.
   */
  private reroutingOf(directory: string, label: string, day: string): ((text: string) => string) | undefined {
    const chosen = (Object.keys(JUDGED_LABEL) as BatchRoute[]).find((route) => JUDGED_LABEL[route] === label);
    if (chosen === undefined) throw new Error(`The answer ${label} names no route the batch rewrites a routing to: ${Object.values(JUDGED_LABEL).join(", ")}.`);
    const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
    const rows = routeRows(text);
    if (rows !== null && routeChoiceOf(rows).route === chosen) return undefined;
    rerouted(text, chosen, day);
    return (now) => rerouted(now, chosen, day);
  }

  /**
   * Writes a renamed branch's new name into the `Branch` row of the work
   * item's `routing.md`, through the writer of a work item's records, and
   * gives the work item's directory: the one whose routing named the branch's
   * old name. It gives null, with nothing written, where no one directory's
   * routing named it, and where the row cannot be rewritten or the writer
   * refuses the path, which the log then says. The branch is then renamed
   * all the same, and the work item's records are found again once a person
   * writes the row.
   */
  private routeRenamed(worktree: string, from: string, to: string): string | null {
    const directory = workItemDirectory(worktree, from);
    if (directory === null) return null;
    try {
      const file = join(directory, ROUTING_FILE);
      const text = repositoryFileText(file);
      if (text === null) return null;
      writeRecordFile(worktree, file, withBranch(text, to));
      return directory;
    } catch (error) {
      console.error(`the renamed branch was not written into the work item's routing: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Commits the `routing.md` of a work item's directory, and that file
   * alone, on the work item's branch in its worktree, after a rename of the
   * branch wrote the new name into it: with the subject given and the
   * trailer `IADD-Routing:` that names the work item's directory, which the
   * pull request check reads, under the daemon's bounds of a commit
   * (`commitBounds`). It returns at once, and the commit is made after every
   * earlier one of the same worktree has ended. Where a live pane of the
   * work item says it is working, a headless session of it is working or
   * its chain is running, when the commit's turn comes, nothing is
   * committed: the file stands written, and a commit a session makes of it
   * carries it, or the next commit of a person's word (`commitOwed`), which
   * holds the routing where the worktree's differs from HEAD's
   * (`routingOwed`). A commit that fails or is ended leaves the
   * file written and says git's words in the log, and nothing tries it
   * again.
   */
  private commitWord(held: Held, directory: string, subject: string): void {
    const { id, worktree, branch } = held.item;
    const commit = async (): Promise<void> => {
      // A running chain is at work in the worktree between two stages too, so nothing is committed while it runs.
      const working = this.chains.has(id) || this.works(id);
      // No routing names a directory of a work item with no branch, so a rename that makes its branch writes no routing to commit.
      if (working || branch === null) return;
      try {
        await commitPaths(worktree, branch, [relative(worktree, join(directory, ROUTING_FILE))], subject, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
      } catch (error) {
        console.error(`the renamed branch's routing was not committed: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    this.wordCommits.set(worktree, (this.wordCommits.get(worktree) ?? Promise.resolve()).then(commit));
  }

  /** The bounds of every commit the daemon makes: the limit its options name, and the signal its close fires. */
  private commitBounds(): CommitBounds {
    return { limitMs: this.options.commitLimitMs, ended: this.ending.signal };
  }

  /**
   * Reads which words of the person's the work item's record in its
   * worktree holds that the record at the worktree's HEAD does not
   * (`decision-record.ts#owedWords`), keeps the reading, and gives it where
   * a word is owed, or null where none is. Git is asked only where the
   * record holds a decision that stands `reversed`, a question that stands
   * `answered` or a step that stands `taken`, and, unless `fresh`, only where the record's text or
   * the branch's head, as the daemon last read it, is another than when it
   * last asked. Where nothing is owed, the failed tries of the work item
   * are forgotten. A record that cannot be read owes nothing, as a work item
   * with no directory of its own does. It arms or stops the pass over the
   * owed words (`armWordPass`).
   */
  private async readOwed(held: Held, fresh: boolean): Promise<OwedRead | null> {
    const { item } = held;
    const directory = workItemDirectory(item.worktree, item.branch);
    const text = this.recordText(held);
    let read: OwedRead | undefined;
    if (directory !== null && text !== null && holdsWords(readDecisionRecord(text))) {
      const head = this.branches.get(item.id)?.head ?? null;
      read = this.owed.get(item.id);
      if (fresh || read?.text !== text || read.head !== head) {
        const committed = await fileAt(item.worktree, "HEAD", relative(item.worktree, join(directory, RECORD_FILE)));
        read = { text, head, words: owedWords(committed, text) };
        this.owed.set(item.id, read);
      }
    } else {
      this.owed.delete(item.id);
    }
    const owes = read !== undefined && owedCount(read.words) > 0;
    if (!owes) {
      this.wordTries.delete(item.id);
      this.wordHeld.delete(item.id);
    }
    this.armWordPass();
    return owes ? (read ?? null) : null;
  }

  /**
   * Reads at the read of the records what the work item's record owes
   * (`readOwed`), which arms the pass over the owed words: a word written
   * while no daemon ran, or in a pane, is tried at the pass's next turn. It
   * answers whether `wordOwed` changed.
   */
  private async readOwedAt(held: Held): Promise<boolean> {
    const { id } = held.item;
    const before = JSON.stringify(this.wordOwedOf(held.item));
    await this.readOwed(held, false);
    const now = this.store.workItem(id);
    return now !== undefined && JSON.stringify(this.wordOwedOf(now.item)) !== before;
  }

  /** Whether the daemon last read a word of the person's in the work item's record that no commit holds. */
  private owesWord(workItemId: number): boolean {
    const read = this.owed.get(workItemId);
    return read !== undefined && owedCount(read.words) > 0;
  }

  /** What the commit of the work item's owed words waits for, as the lists carry it (`WorkItem.wordOwed`): a session where its chain runs or a session of it works, the last failed try's reason where one failed, and null where nothing is owed, where it is archived, and before the first try has failed. */
  private wordOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || !this.owesWord(item.id)) return null;
    if (this.chains.has(item.id)) return { waits: "session", why: "the work item's chain is running" };
    if (this.works(item.id)) return { waits: "session", why: "a session of the work item is working" };
    const tried = this.wordTries.get(item.id);
    return tried === undefined ? null : { waits: "retry", why: tried.why };
  }

  /**
   * Has the work item's owed words committed in the worktree's turn, after
   * every commit asked for there before (`commitOwed`). A try that is queued
   * and has not begun takes the place of another. One under way does too,
   * unless `again`, which a word just written gives, so its own turn comes
   * after the try that did not see it.
   */
  private tryWord({ item }: Held, again = false): void {
    const { id, worktree } = item;
    if (this.wordQueued.has(id) || (!again && this.wordRunning.has(id))) return;
    this.wordQueued.add(id);
    const attempt = async (): Promise<void> => {
      this.wordQueued.delete(id);
      // A try whose turn comes after the close's wait commits nothing.
      if (this.ending.signal.aborted) return;
      this.wordRunning.add(id);
      try {
        await this.commitOwed(id);
      } catch (error) {
        console.error(`the person's word was not committed: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        this.wordRunning.delete(id);
      }
    };
    this.wordCommits.set(worktree, (this.wordCommits.get(worktree) ?? Promise.resolve()).then(attempt));
  }

  /**
   * Commits the person's words a work item's record owes, in the
   * worktree's turn: it reads what is owed (`readOwed`), and does nothing
   * where nothing is. Where the work item's chain is running, or a live pane
   * or a headless session of it is working, it commits nothing, and the
   * words wait for a session. Otherwise it commits the record
   * (`worktrees.ts#commitPaths`) under the daemon's bounds, with the
   * directory's `routing.md` beside it where HEAD holds one and the
   * worktree's differs from it, as after a route the person chose in the
   * batch (`answerBatch`, `routingOwed`), with the trailer `IADD-Routing:` that names the work
   * item's directory and a subject made from what is owed (`wordSubject`). Where the commit fails, or its limit
   * ends it, the file stands written, the next try is due `wordRetryMs`
   * after the failure, twice that after the next one, and so on to
   * `WORD_RETRY_MAX_MS`, and the log says why where the reason is another
   * than the last failed try's. A commit that holds a step taken, for a work
   * item whose merge the person chose, starts its chain again where it rests
   * at the end of its route (`resumeChain`), since the commit owes the
   * inspection again. A commit the close ended is no failure, and
   * the try ends there: the file stands written, the log says nothing, and
   * the next daemon finds the word in the tree. After any other try it reads what is owed again,
   * and every client is sent the lists where `wordOwed` changed. A work item
   * nothing runs in (`whyNoRun`) is not tried. `Daemon#decided` and
   * `Daemon#leftStep` write no word of the person's: the stage that calls them
   * commits the record with its own commit.
   */
  private async commitOwed(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    if (!held || held.item.archivedAt !== null || this.whyNoRun(workItemId) !== null) return;
    const before = JSON.stringify(this.wordOwedOf(held.item));
    const told = (): void => {
      const now = this.store.workItem(workItemId);
      if (!this.closed && now && JSON.stringify(this.wordOwedOf(now.item)) !== before) this.broadcastInbox();
    };
    const read = await this.readOwed(held, true);
    const { worktree, branch } = held.item;
    const directory = workItemDirectory(worktree, branch);
    // A work item with no branch yet has no directory of its own (`workItemDirectory`), so it owes no word and nothing is committed for it.
    if (read === null || directory === null || branch === null) return told();
    // A running chain is at work in the worktree between two stages too, and its next stage's commit carries the record.
    if (this.chains.has(workItemId) || this.works(workItemId)) {
      this.wordHeld.add(workItemId);
      return told();
    }
    try {
      const routing = relative(worktree, join(directory, ROUTING_FILE));
      const routed = (await this.routingOwed(worktree, directory)) ? [routing] : [];
      await commitPaths(worktree, branch, [relative(worktree, join(directory, RECORD_FILE)), ...routed], wordSubject(read.words, routed.length > 0), [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
      this.wordTries.delete(workItemId);
      // A step taken is a commit of records alone, which owes the inspection again (`chain.ts#stepOwed`): where the person chose the merge, a chain that rests at the end of its route runs that inspection and the pull request stage, whose push the merge then reads (`resumeChain`).
      if (read.words.taken.length > 0 && held.item.route?.destination === "merge") void this.queueChange(() => this.resumeChain(workItemId, "rested"));
    } catch (error) {
      // The close ended it, and the next daemon finds the word in the tree.
      if (this.ending.signal.aborted) return;
      const said = error instanceof Error ? error.message : String(error);
      const tried = this.wordTries.get(workItemId);
      if (said !== tried?.said) console.error(`the person's word was not committed: ${said}`);
      const failures = (tried?.failures ?? 0) + 1;
      const wait = Math.min((this.options.wordRetryMs ?? WORD_RETRY_MS) * 2 ** (failures - 1), WORD_RETRY_MAX_MS);
      this.wordTries.set(workItemId, { failures, said, why: failedWhy(said), due: Date.now() + wait, text: read.text, head: this.branches.get(workItemId)?.head ?? null });
    }
    await this.readOwed(held, true);
    told();
  }

  /** Whether the `routing.md` of a work item's directory, as its worktree holds it, differs from the one HEAD holds. A routing HEAD does not hold, one that does not stand and one that cannot be read owe nothing: the batch rewrites a routing a commit holds, and a routing nobody committed is no word of the person's. */
  private async routingOwed(worktree: string, directory: string): Promise<boolean> {
    let text: string | null;
    try {
      text = repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      return false;
    }
    const committed = await fileAt(worktree, "HEAD", relative(worktree, join(directory, ROUTING_FILE)));
    return text !== null && committed !== null && text !== committed;
  }

  /** Arranges the pass over the owed words where a work item that is not archived owes one, or holds a change of its route in its view that no commit holds (`StoredWorkItem.routeChange`), and stops it where none does or the daemon closed. The pass holds no process open by itself. */
  private armWordPass(): void {
    const owes = !this.closed && this.store.workItems().some(({ item }) => item.archivedAt === null && (this.owesWord(item.id) || item.routeChange !== null));
    if (owes && this.wordTimer === undefined) {
      this.wordTimer = setInterval(() => this.passWords(), this.options.wordPassMs ?? WORD_PASS_MS);
      this.wordTimer.unref();
    } else if (!owes && this.wordTimer !== undefined) {
      clearInterval(this.wordTimer);
      this.wordTimer = undefined;
    }
  }

  /**
   * One turn of the pass over the owed words. It runs no git itself. For
   * each work item that is not archived, owes a word and has something to
   * run in (`whyNoRun`), and whose try is neither queued nor under way, it
   * has the words tried (`tryWord`) where no chain of it runs and no
   * session of it works, and where no try has failed, the turn before found
   * them waiting for a session, the wait after the last failure is over, or
   * the record's text or the branch's head is another than at that failure.
   * Before the words of a work item, and in the same way, it has the
   * person's change of the route in its view tried (`tryRoute`) where one
   * is owed and no try of it runs, so a word written after the change is
   * committed after it: where no chain of it runs, no session of it works,
   * and no pane's stage or gate of its worktree stands (`paneStageOf`), and
   * where no try has failed, the last try or the turn before found it
   * waiting for one of those, the wait after the last failure is over, or
   * the routing's text or the branch's head is another than at that
   * failure. The two keep their failed tries and their waits apart.
   */
  private passWords(): void {
    if (this.closed) return;
    const now = Date.now();
    for (const held of this.store.workItems()) {
      const { id } = held.item;
      if (held.item.archivedAt !== null || this.whyNoRun(id) !== null) continue;
      if (held.item.routeChange !== null && !this.routeRunning.has(id)) {
        if (this.chains.has(id) || this.works(id) || this.paneStageOf(held.item) !== null) this.routeHeld.add(id);
        else {
          const released = this.routeHeld.delete(id);
          const tried = this.routeTries.get(id);
          if (tried === undefined || released || now >= tried.due || (this.routingTextOf(held) ?? "") !== tried.text || (this.branches.get(id)?.head ?? null) !== tried.head) this.tryRoute(held);
        }
      }
      if (!this.owesWord(id) || this.wordQueued.has(id) || this.wordRunning.has(id)) continue;
      if (this.chains.has(id) || this.works(id)) {
        this.wordHeld.add(id);
        continue;
      }
      const released = this.wordHeld.delete(id);
      const tried = this.wordTries.get(id);
      if (tried === undefined || released || now >= tried.due || this.recordText(held) !== tried.text || (this.branches.get(id)?.head ?? null) !== tried.head) this.tryWord(held);
    }
    this.armWordPass();
  }

  /** The text of the work item's record in its worktree, or null where it has no directory of its own, no record, or one that cannot be read. */
  private recordText({ item }: Held): string | null {
    const directory = workItemDirectory(item.worktree, item.branch);
    try {
      return directory === null ? null : repositoryFileText(join(directory, RECORD_FILE));
    } catch {
      return null;
    }
  }

  /** Whether a live pane of the work item says it is working, or a headless session of it is working. */
  private works(workItemId: number): boolean {
    return [...this.sessions.values()].some(({ info }) => info.alive && info.workItemId === workItemId && info.state === "working") || [...this.headless.values()].some(({ info }) => info.workItemId === workItemId && info.state === "working");
  }

  /**
   * Runs what writes or commits in a worktree after every commit of a
   * person's word that was asked for there, and before every later one, so
   * two commits of one worktree never run git at once. It gives what the act
   * gives, and throws what it throws.
   */
  private inWorktree<T>(worktree: string, act: () => Promise<T>): Promise<T> {
    const done = (this.wordCommits.get(worktree) ?? Promise.resolve()).then(act);
    this.wordCommits.set(
      worktree,
      done.then(
        () => undefined,
        () => undefined,
      ),
    );
    return done;
  }

  /**
   * Starts a headless session of `role` that answers `prompt` in a work
   * item's worktree, outside any chain, and resolves with a copy of the
   * session as every client is first told of it. No client message starts
   * a session: a stage of a chain starts its own (`runStage`), and the cases
   * hold the daemon and call this, as they call `startChain`. It rejects with a sentence,
   * and starts nothing, for a work item nothing runs in (`whyNoRun`), an
   * empty prompt, an account the daemon keeps none under, an adapter
   * that cannot launch a role, a role that writes the frame where the
   * worktree holds no directory for the branch (`NO_FRAME_FOLDER`), and a
   * work item whose `Models` row does not read, with the row's sentence
   * (`routedModel`). `accountId` is the session's own account, as
   * `accountSetting` reads it; without it the session takes the account
   * `accountFor` gives. Where the cap on agents is reached the session waits
   * at the queue's last rank, behind every stage of a chain that runs.
   */
  async startRoleSession(workItemId: number, prompt: string, role: RoleStage, accountId?: number | null): Promise<HeadlessInfo> {
    // The sentences the `ask` message was refused with, before release 0.0.5, in the order it read them.
    if (prompt.trim() === "") throw new Error("asking needs a work item and a prompt");
    // A role session's tools and its answers are its adapter's to keep, so an adapter that declares less launches none.
    const lacks = ROLE_FEATURES.filter((feature) => !this.options.roleAdapter.features.includes(feature));
    if (lacks.length > 0) throw new Error(`the ${this.options.roleAdapter.name} adapter cannot launch a role: it does not declare ${lacks.join(" and ")}`);
    // The session's own account, where it names one, System default among them.
    const own = this.accountSetting(accountId) ?? null;
    // A headless session runs in a work item's worktree and nowhere else: in the daemon's own folder it would read whatever instructions that folder holds.
    const gone = this.whyNoRun(workItemId);
    if (gone !== null) throw new Error(gone);
    const found = this.store.workItem(workItemId);
    if (!found) throw new Error(`no work item ${String(workItemId)}`);
    // A work item with no directory chooses no model, and its session starts in this turn of the event loop.
    const directory = workItemDirectory(found.item.worktree, found.item.branch);
    // A worktree whose repository's folder git cannot find has no head to read the routing at, so the session chooses no model, and `beginHeadless` fails it with the sentence that says so (#127). A `Models` row that does not read still refuses the session.
    const head = directory === null ? null : await worktreeHead(found.item.worktree).catch(() => null);
    const routed = directory === null || head === null ? null : ((await routedModels(found.item.worktree, directory, head)).get(role.stage) ?? null);
    // The read of the routing waited on git, and the work item can have gone meanwhile.
    const again = this.whyNoRun(workItemId);
    if (again !== null) throw new Error(again);
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    const writable = this.writableOf(role, held.item.worktree, held.item.branch);
    if (writable === null) throw new Error(NO_FRAME_FOLDER);
    return { ...this.beginHeadless(held, { shown: prompt, given: prompt }, role, null, held.item.worktree, writable, own, "first-stage", routed).info };
  }

  /**
   * Starts a work item's chain, and resolves once it has started and every
   * client was sent the lists that carry it. No client message starts a
   * chain: the daemon's own code calls this. It rejects with a sentence that
   * says why, with nothing started and nothing written, for a work item
   * nothing runs in (`whyNoRun`) and where `whyNoChain` gives a reason. A
   * chain commits in the worktree and finds its records by the branch's
   * name, so its start waits behind the creations, the renames of a branch
   * and the deletes, and the chain itself does not hold them back.
   * `byPerson` says that a person's word made the start (`beginChain`). A
   * start whose turn comes after the daemon's close starts nothing
   * (`queueChange`).
   */
  startChain(workItemId: number, byPerson: boolean): Promise<void> {
    return this.queueChange(async () => {
      // Nothing runs in a work item the daemon does not list, nor in an archived one, nor in one being deleted.
      const gone = this.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      await this.beginChain(workItemId, held.item.worktree, byPerson);
      this.broadcastInbox();
    });
  }

  /**
   * Starts a work item's chain in its worktree, where `whyNoChain` gives no
   * reason against it, and throws that reason, with nothing started, where
   * it gives one. A person's word that is being written or committed in the
   * worktree lands first, so the first round's target holds it. The chain is
   * stored `running` with the stages of the starts before this one, which
   * say what ran, and its run begins in a later turn of the daemon's thread,
   * after the caller has answered. `byPerson` says that a person's word
   * made the start, which a chain stopped by the orchestrator's judgment or
   * at the ceiling of its rounds takes as the answer (`chain.ts#gateBefore`).
   */
  private async beginChain(workItemId: number, worktree: string, byPerson: boolean, routeOnly = false): Promise<void> {
    await this.words.get(worktree);
    await this.wordCommits.get(worktree);
    const why = await this.whyNoChain(workItemId);
    if (why !== null) throw new Error(why);
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    this.store.setWorkItem(workItemId, { chain: { state: "running", says: READING_SAYS, stages: held.item.chain?.stages ?? [], since: (this.options.now ?? Date.now)() } });
    this.chains.set(workItemId, Promise.resolve().then(() => this.runChain(workItemId, byPerson, routeOnly)));
  }

  /**
   * Runs the orchestrator's judgment of the route alone, right after a
   * creation from an issue whose route the person left to the orchestrator
   * committed its records: the chain's one stage of the kind `route`
   * (`runChain` with `routeOnly`), which rests with
   * `chain.ts#routeJudgedSays`, `parked` where its commit wrote the route
   * question of the batch, and runs no other stage, whether or not the
   * branch holds a build: a branch the person picked can hold one. Where the
   * records owe another step, as a picked branch's own routing can, it rests
   * with `chain.ts#ROUTE_NOT_OWED_SAYS`. It waits behind the creations, as a
   * start does. Where the start
   * is refused (`whyNoChain`) or the stage fails, the routing keeps the
   * whole Owl Chain's rows and the block with no judgment, the step stays
   * owed at the chain's next start, and the chain is `stopped` with a
   * sentence that says why. Nothing else of the work item is stopped.
   */
  private judgeRoute(workItemId: number): void {
    this.startAfterCreation(workItemId, true);
  }

  /**
   * Starts the chain of a work item a hand-over made (`handOver`), once the
   * creation's records are committed, with no person's word: its whole run,
   * from the step its records owe, the judgment of a route left to the
   * orchestrator and then the frame among them. It waits behind the
   * creations and for the machine's turn as any start does, and where the
   * start is refused (`whyNoChain`) the chain is `stopped` with a sentence
   * that says why, as `judgeRoute` stops it.
   */
  private startHandedOver(workItemId: number): void {
    this.startAfterCreation(workItemId, false);
  }

  /** The start `judgeRoute` and `startHandedOver` make, through the queue of changes: `routeOnly` runs the judgment of the route alone (`runChain`). */
  private startAfterCreation(workItemId: number, routeOnly: boolean): void {
    void this.queueChange(async () => {
      try {
        const gone = this.whyNoRun(workItemId);
        if (gone !== null) throw new Error(gone);
        const held = this.store.workItem(workItemId);
        if (!held) return;
        await this.beginChain(workItemId, held.item.worktree, false, routeOnly);
      } catch (error) {
        const chain = this.store.workItem(workItemId)?.item.chain;
        this.chainSet(workItemId, { state: "stopped", says: chainStoppedSays(error instanceof Error ? error.message : String(error)), stages: chain?.stages ?? [], since: (this.options.now ?? Date.now)() });
      }
      this.broadcastInbox();
    });
  }

  /**
   * Starts a chain that rests in the state `from` again: a parked one once
   * the person's answers left the work item's record with no open question,
   * and a `rested` one at the end of its route (`Chain.atEnd`) once a commit
   * of the person's change of its route in its view was made outside the
   * chain's run (`commitRouteChange`), or once the commit of a step the
   * person took was made for a work item whose merge the person chose
   * (`commitOwed`). The
   * chain runs the step its records owe. Where nothing can start in the work
   * item, or the start is refused as any start is (`whyNoChain`), the chain
   * is `stopped` with a sentence that says why (`chain.ts#notResumedSays`,
   * `#notRestartedSays`), and a later start runs it. A chain that no longer
   * rests in that state, a `rested` one that rests before the end of its
   * route, and a `rested` one whose pull request merged, are left as they
   * are.
   */
  private async resumeChain(workItemId: number, from: "parked" | "rested" = "parked"): Promise<void> {
    const resting = this.store.workItem(workItemId)?.item;
    // A pull request that merged leaves no step of the route to run, which a merge the watch stored while the change's commit ran meets (`routeCommitted`).
    if (resting?.chain?.state !== from || (from === "rested" && (resting.chain.atEnd !== true || resting.pullRequest?.state === "merged"))) return;
    try {
      const gone = this.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      await this.beginChain(workItemId, resting.worktree, false);
      this.broadcastInbox();
    } catch (error) {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const why = error instanceof Error ? error.message : String(error);
      if (chain) this.chainSet(workItemId, { ...chain, state: "stopped", says: from === "parked" ? notResumedSays(why) : notRestartedSays(why), since: (this.options.now ?? Date.now)() });
    }
  }

  /**
   * Starts the chains a request's batch held, through the queue of changes,
   * once the batch no longer holds them: where the request's batch, read
   * from the records of its work items as their worktrees hold them
   * (`batch.ts#requestBatch`), holds no work item framing and no open
   * question, it starts each work item of the request whose chain rests on
   * the request's hold (`Chain.waits`), and each whose chain is `parked`
   * and whose record holds no open question, in the order of the request's
   * work items. A start refused as any start is (`whyNoRun`, `whyNoChain`)
   * leaves that chain `stopped` with `chain.ts#notResumedSays`, and the
   * others start. Where the batch still holds them, it starts nothing and
   * writes again the sentence of each chain that rests on the hold, as
   * `batchHeld` now gives it. A chain in any other state is left as it is,
   * so a second call starts nothing a first one started. It runs after the
   * answers of `answerBatch` are written, the first time a run of a chain of
   * a work item of the request passes the request's hold (`runChain`), and
   * at the end of each such run.
   * Nothing starts after the daemon's close (`queueChange`).
   */
  private startRequest(request: number): void {
    void this.queueChange(async () => {
      const batch = requestBatch(
        this.store
          .workItems()
          .filter(({ item }) => item.request === request)
          .map((held) => this.batchItemOf(held)),
        request,
      );
      const resting = (id: number) => {
        const chain = this.store.workItem(id)?.item.chain;
        return chain?.state === "rested" && chain.waits === "request" ? chain : undefined;
      };
      if (batch.framing.length > 0 || batch.open > 0) {
        for (const { id } of batch.workItems) {
          const chain = resting(id);
          const says = chain === undefined ? null : this.batchHeld(id);
          if (chain !== undefined && says !== null && says !== chain.says) this.chainSet(id, { ...chain, says });
        }
        return;
      }
      for (const { id, record } of batch.workItems) {
        const chain = this.store.workItem(id)?.item.chain;
        const parked = chain?.state === "parked" && !(record?.questions ?? []).some((question) => question.state.is === "open");
        if (!parked && resting(id) === undefined) continue;
        try {
          const gone = this.whyNoRun(id);
          if (gone !== null) throw new Error(gone);
          const held = this.store.workItem(id);
          if (!held) continue;
          await this.beginChain(id, held.item.worktree, false);
        } catch (error) {
          const now = this.store.workItem(id)?.item.chain;
          if (now) this.chainSet(id, { state: "stopped", says: notResumedSays(error instanceof Error ? error.message : String(error)), stages: now.stages, since: (this.options.now ?? Date.now)() });
        }
      }
      this.broadcastInbox();
    });
  }

  /**
   * Starts again a chain the daemon's end cut, one the store's load read
   * `running` (`RepositoryStore#cutAtLoad`), whoever started it. Its run
   * takes the queue of changes at the daemon's start, so nothing starts after
   * the close. Where the chain's newest stage is the one the load read as
   * failed with `chain.ts#DAEMON_ENDED`, its process, where the stage stored
   * one and it is still the stage's own (`endCut`), is ended first; where the
   * ledger holds no entry of that stage, as after a crash, one is written
   * with `state` `failed`, `stopped` `daemon` and no usage, ending when the
   * process was ended, or when the stage started where none was; and the
   * stage keeps no process id. The chain then starts, and its run reads the
   * step owed from the records. A chain that no longer reads `stopped`, and
   * a work item nothing runs in (`whyNoRun`), such as an archived one, are
   * left as they are. Where the start is refused as any start is
   * (`whyNoChain`), the chain is `stopped` with
   * `chain.ts#cutNotResumedSays`, and a later start runs it.
   */
  private async resumeCut(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    const chain = held?.item.chain;
    if (!held || chain?.state !== "stopped") return;
    const cut = chain.stages.at(-1);
    if (cut !== undefined && cut.state === "failed" && cut.failure === DAEMON_ENDED && cut.endedAt === null) {
      const ended = cut.pid === undefined ? false : await this.endCut(cut.pid, cut.startedAt);
      const stage = LEDGER_STAGES[cut.kind];
      const entered = this.ledger.read(workItemId, cut.startedAt).entries.some((entry) => entry.chain?.kind === cut.kind && entry.chain.round === cut.round && entry.startedAt === cut.startedAt);
      if (stage !== undefined && !entered) this.ledger.add({ workItemId, repo: held.repository.folder, branch: held.item.branch, stage, chain: { kind: cut.kind, round: cut.round }, startedAt: cut.startedAt, endedAt: ended ? (this.options.now ?? Date.now)() : cut.startedAt, state: "failed", stopped: "daemon", usage: null, account: null, model: null });
      const now = this.store.workItem(workItemId)?.item.chain;
      // The stage's process is ended or is another's, so its id is kept no longer. The write is no stop of the chain, which keeps its request.
      if (cut.pid !== undefined && now) this.store.setWorkItem(workItemId, { chain: { ...now, stages: now.stages.map((each) => (each === cut ? withoutPid(cut) : each)) } });
    }
    if (this.closed || this.whyNoRun(workItemId) !== null) return;
    try {
      await this.beginChain(workItemId, held.item.worktree, false);
    } catch (error) {
      const now = this.store.workItem(workItemId)?.item.chain;
      if (now) this.chainSet(workItemId, { ...now, state: "stopped", says: cutNotResumedSays(error instanceof Error ? error.message : String(error)), since: (this.options.now ?? Date.now)() });
    }
    this.broadcastInbox();
  }

  /**
   * Ends the process group a cut stage stored the id of, where it still
   * runs and is the stage's own (`chain.ts#cutStageRuns`, read from
   * `ps -o lstart=` under the C locale): `SIGTERM` to the group, a wait of
   * `cutWaitMs` for the group's end, then `SIGKILL` and the same wait. It
   * gives whether it signalled the group. A daemon that closes meanwhile
   * waits no longer.
   */
  private async endCut(pid: number, startedAt: number): Promise<boolean> {
    const printed = await new Promise<string | null>((resolve) => {
      execFile("/bin/ps", ["-o", "lstart=", "-p", String(pid)], { env: { ...process.env, LC_ALL: "C" }, encoding: "utf8" }, (error, stdout) => {
        // ps exits with 1 and prints nothing for a process that does not run; any other end is a start it could not read.
        resolve(error !== null && error.code === 1 && stdout.trim() === "" ? null : stdout);
      });
    });
    if (!cutStageRuns(printed, startedAt)) return false;
    const signal = (name: NodeJS.Signals): void => {
      try {
        // The negative id names the group the stage's process leads.
        process.kill(-pid, name);
      } catch {
        // The group is gone already.
      }
    };
    const gone = (): boolean => {
      try {
        process.kill(-pid, 0);
        return false;
      } catch (error) {
        return (error as NodeJS.ErrnoException).code === "ESRCH";
      }
    };
    const waitMs = this.options.cutWaitMs ?? CUT_WAIT_MS;
    const ends = async (): Promise<boolean> => {
      for (const until = Date.now() + waitMs; !gone(); ) {
        if (this.closed || Date.now() >= until) return false;
        await new Promise((resolve) => setTimeout(resolve, CUT_POLL_MS));
      }
      return true;
    };
    signal("SIGTERM");
    if (!(await ends())) {
      signal("SIGKILL");
      await ends();
    }
    return true;
  }

  /** Settles once no session of the work item works (`works`) and its worktree's setup command no longer runs in its pane (`WorktreeSetup.state`), or the daemon closes, and calls `held` at each ask that finds the wait still held, the first ask among them: each change of a pane's state and the end of a setup end in `broadcastInbox`, and each change of a headless session in `headlessChanged`, and both ask every wait again. */
  private sessionsIdle(workItemId: number, held: () => void): Promise<void> {
    return new Promise<void>((resolve) => {
      const ask = (): void => {
        if (!this.closed && (this.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running")) {
          held();
          return;
        }
        this.idleWaits.delete(ask);
        resolve();
      };
      this.idleWaits.add(ask);
      void this.closes.then(ask);
      ask();
    });
  }

  /**
   * Why a chain cannot start for a work item something can run in
   * (`whyNoRun`), as a sentence a window shows as it is, or null where it can. The
   * first of these that holds is the reason: a chain of the work item is
   * running; a session of it is working; the person chose the direct route
   * for it, in the "New work item" form, in a Claude Code pane or in the
   * work item's view, and no directory of its worktree's
   * records names its branch (`DIRECT_NO_CHAIN`); the work item has no branch yet
   * (`NO_BRANCH_FOR_CHAIN`); the worktree cannot take a commit
   * (`worktrees.ts#whyNoCommit`); its records stand in the earlier form,
   * a root of it in place of the records root, the work item's own
   * directory under one, or records of that form in its directory under the
   * records root (`records-migration.ts#earlierRecordsSays`), which
   * the sentence names `migrate` for; it holds no records root; the `Broad gate`
   * key of its `config.json` holds no command, so no gate could pass and a
   * round would be spent for nothing; two directories
   * of its records name the branch; it holds a change no commit holds, or an
   * untracked file, outside the work item's directory, and anywhere where
   * the work item has no directory yet, unless the newest stage of its
   * stored chain is a build stage that did not finish, a ruling during the
   * build, a stage of kind `ruling` and round 0, which follows a build that
   * asked, or a fix pass the daemon's end cut (`chain.ts#DAEMON_ENDED`): the
   * next build of the phase, or the next fix pass, is given what it left as
   * its draft, and a finished build stage is refused, so the round after the
   * last phase starts on a clean tree; the branch left the base its chain
   * reads it against (`chain.ts#whyNoBase`), which is the base round 1's
   * record names where one stands and the work item's stored base
   * otherwise; the branch took another work item's commit that base does
   * not hold (`chain.ts#whyTookUnmerged`); the chain has no base commit; its branch holds no commit
   * after it; the adapter cannot launch a
   * role; the work item holds its batch, and its record holds an open
   * question of that batch (`BATCH_WAITS`), or another work item of its
   * request holds an open question of its own batch or holds no batch yet
   * (`batchHeld`); or its record holds an open question that parks it. A
   * work item that holds no batch yet is held by none of the batch's
   * sentences, so the judgment of its route and its frame, whose commits
   * write its batch (`stage-records.ts#recordRouteJudgment`, `#recordFrame`),
   * run while the rest of its request waits. It throws where the record
   * stands and cannot be read (`repository-file.ts#repositoryFileText`).
   * It writes nothing and starts nothing.
   */
  private async whyNoChain(workItemId: number): Promise<string | null> {
    const held = this.store.workItem(workItemId);
    if (!held) return `no work item ${String(workItemId)}`;
    const { worktree, branch } = held.item;
    if (this.chains.has(workItemId)) return `The chain of work item ${String(workItemId)} is already running.`;
    if (this.works(workItemId)) return `A session of work item ${String(workItemId)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`;
    // A routing that names the branch stands over the person's answer, as the person's step in by an edit of `routing.md`.
    if (held.item.route?.route === "direct" && workItemDirectories(worktree, branch).length === 0) return DIRECT_NO_CHAIN;
    if (branch === null) return NO_BRANCH_FOR_CHAIN;
    const stands = await standsAt(worktree, held.item.baseBranch ?? undefined);
    const why = await whyNoCommitFrom(worktree, branch, stands);
    if (why !== null) return `Owlery cannot commit a record in the worktree now: ${why}.`;
    const earlier = earlierRecordsSays(worktree, branch);
    if (earlier !== null) return earlier;
    const root = rootOf(worktree);
    if (root === null) return "The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.";
    if ((readRecordsPlace(worktree).broadGate ?? "").trim() === "") return `${root}/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository's check there, and commit it.`;
    const directories = workItemDirectories(worktree, branch);
    if (directories.length > 1) return `Two directories of the worktree's records name the branch ${branch}: ${directories.map((directory) => relative(worktree, directory)).join(" and ")}. Owlery cannot tell which is the work item's.`;
    const [directory] = directories;
    const inside = directory === undefined ? null : relative(worktree, directory);
    const loose = (await uncommittedPaths(worktree)).filter((path) => inside === null || !inFolder(path, inside));
    // A build stage that failed left its draft, and so did a build that asked, whose ruling during the build, round 0, is then the newest stage, and a fix pass the daemon's end cut: the next build of the phase, or the next fix pass, is given those files, and the start goes on from them.
    const newest = held.item.chain?.stages.at(-1);
    const drafted = newest !== undefined && ((newest.kind === "build" && newest.state !== "finished") || (newest.kind === "ruling" && newest.round === 0) || (newest.kind === "fix-pass" && newest.failure === DAEMON_ENDED));
    if (loose.length > 0 && !drafted) return `The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.`;
    const head = stands?.head ?? (await worktreeHead(worktree));
    const reads = baseReads(held.item, stands);
    const recorded = directory === undefined ? null : await recordedBase(worktree, directory, head);
    const base = await this.chainBase(held.item, directory ?? null, head, reads);
    const left = await whyNoBase(reads, head, base, recorded === null ? BASE_NAMED_IN_A_PANE : BASE_RECORDED);
    if (left !== null) return left;
    const took = await whyTookUnmerged(worktree, head, base, directory === undefined ? null : basename(directory));
    if (took !== null) return took;
    if (base.commit === null) return "The work item records no commit its branch was cut at, so a round has no base to read the branch against.";
    const ahead = await newCommits(held.repository.folder, branch, base.commit);
    if (ahead === null) return "Git could not count the commits the branch holds after its base.";
    if (ahead === 0) return "The branch holds no commit after its base, so a round has nothing to read.";
    const lacks = ROLE_FEATURES.filter((feature) => !this.options.roleAdapter.features.includes(feature));
    if (lacks.length > 0) return `the ${this.options.roleAdapter.name} adapter cannot launch a role: it does not declare ${lacks.join(" and ")}`;
    const record = directory === undefined ? null : repositoryFileText(join(directory, RECORD_FILE));
    const read = record === null ? null : readDecisionRecord(record);
    // Only a work item that holds its batch waits for its request: one that holds none yet runs the step that writes it.
    if (read !== null && (read.noBatch !== null || read.questions.some((question) => question.asked === "batch"))) {
      if (read.questions.some((question) => question.asked === "batch" && question.state.is === "open")) return BATCH_WAITS;
      const requestWaits = this.batchHeld(workItemId);
      if (requestWaits !== null) return requestWaits;
    }
    if (read !== null && read.questions.some((question) => question.state.is === "open")) return "The work item waits for the answers to its open questions. Answer them first.";
    return null;
  }

  /**
   * A work item as `batch.ts#requestBatch` reads one, from the record of its
   * directory as its worktree holds it, committed or not, with that record.
   * The record is null where the work item has no directory of its own, its
   * directory holds no record, or the record cannot be read, and such a work
   * item holds no batch.
   */
  private batchItemOf({ item }: Held): BatchItem & { record: DecisionRecord | null } {
    const directory = workItemDirectory(item.worktree, item.branch);
    let record: DecisionRecord | null = null;
    try {
      const text = directory === null ? null : repositoryFileText(join(directory, RECORD_FILE));
      record = text === null ? null : readDecisionRecord(text);
    } catch {
      record = null;
    }
    return {
      id: item.id,
      archivedAt: item.archivedAt,
      request: item.request,
      noBatch: record?.noBatch ?? null,
      questions: (record?.questions ?? []).map(({ asked, state }) => ({ asked, answer: state.is === "answered" ? state.answer : null })),
      record,
    };
  }

  /**
   * Why a start of a work item that holds its batch waits for its request,
   * read from the other work items of its request (`batch.ts#requestBatch`)
   * and their records as their worktrees hold them: the sentence that names
   * each of them that holds an open question of its batch, "The work item
   * waits for its request's answers: <titles>."; where none does, the one
   * that names each of them that holds no batch yet, "The work item waits for
   * its request's other work items to be framed: <titles>."; and null where
   * neither holds or the work item was handed over in no request. A work item
   * archived holds no other, and one whose chain stopped before its batch
   * has taken a request of its own (`chainSet`, or the constructor's leave
   * at the start) and holds none of the
   * request it left.
   */
  private batchHeld(workItemId: number): string | null {
    const batch = this.othersOfRequest(workItemId);
    if (batch === null) return null;
    const titled = (items: readonly BatchItem[]): string => joinedWithAnd(items.map(({ id }) => this.store.workItem(id)?.item.title ?? String(id)));
    const waiting = batch.workItems.filter((item) => openInBatch(item.questions).length > 0);
    if (waiting.length > 0) return `The work item waits for its request's answers: ${titled(waiting)}.`;
    return batch.framing.length === 0 ? null : `The work item waits for its request's other work items to be framed: ${titled(batch.framing)}.`;
  }

  /** The batch of the other work items of the work item's request (`batch.ts#requestBatch`), from their records as their worktrees hold them, or null where it was handed over in no request. */
  private othersOfRequest(workItemId: number): RequestBatch<BatchItem> | null {
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    if (request === null) return null;
    const members = this.store.workItems().filter(({ item }) => item.request === request && item.id !== workItemId);
    return requestBatch(members.map((held) => this.batchItemOf(held)), request);
  }

  /**
   * Whether the daemon writes a work item's batch before a stage that builds
   * the work or builds on it, a build, a round, a fix pass, the gate, the
   * inspection or the pull request stage (`stage-records.ts#recordNoBatch`): the work item was
   * handed over in a request, and its record, as its worktree holds it,
   * holds no batch, so its records owed none of the steps whose commits
   * write one, as after a person's edit took the routing's `route` block out
   * before the judgment, or on a picked branch whose routing holds a `route`
   * block judged before.
   */
  private batchOwedBeforeBuild(held: Held): boolean {
    return held.item.request !== null && !holdsBatch(this.batchItemOf(held));
  }

  /**
   * Stores a work item's chain and sends every client the lists that carry
   * it. The store holds the chain whether or not its file was written, and
   * the log then says so. Where the chain is `stopped` and the work item, as
   * the store held it before this write, was handed over in a request and
   * holds no batch (`batch.ts#holdsBatch` of `batchItemOf`), the same write
   * gives it a request of its own (`RepositoryStore#newRequest`): it leaves
   * the request for good, so one stopped stage holds no other work item, and
   * its batch, once a later run writes one, is asked on its own. A work item
   * that holds its batch keeps its request at a stop, since its batch is
   * part of the request's answers.
   */
  private chainSet(workItemId: number, chain: Chain): void {
    try {
      const held = chain.state === "stopped" ? this.store.workItem(workItemId) : undefined;
      const leaves = held !== undefined && held.item.request !== null && !holdsBatch(this.batchItemOf(held));
      if (this.store.setWorkItem(workItemId, { chain, ...(leaves ? { request: this.store.newRequest() } : {}) }) === undefined) return;
    } catch (error) {
      console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.broadcastInbox();
  }

  /**
   * Runs a work item's chain from where its records stand until it rests:
   * at the top of each turn it commits the person's change of the route in
   * the work item's view that no commit holds yet (`commitRouteChange`),
   * then, before each stage, it reads the step the records owe
   * (`chain.ts#stepOwed`) and runs that stage, the broad gate (`runGate`) and the inspection
   * (`runInspection`) among them. It rests `parked` where the records hold an
   * open question, and `rested` where they owe no stage: the step `cleared`,
   * and the step `reviewed`, where the rounds hold and the route takes no
   * inspection (`chain.ts#reviewedSays`). Before it rests `rested` at
   * `cleared` it runs the pull request stage where that is owed
   * (`runPullRequest`), and rests with that stage's sentence once it ended
   * well. These two rests, at the end of the route, alone set `Chain.atEnd`.
   * Where the records owe the step `route`, it runs the orchestrator's
   * judgment of the route (`runRoute`) and goes on with the step the judged
   * rows owe. It rests `parked` with `chain.ts#routeJudgedSays` where the
   * judgment's commit wrote the route question of the batch, whether or not
   * the branch holds a build, and `rested` with it where the judgment was
   * made with nothing built and the routing names no framer: where it names
   * one, as a hand-over's does, the run goes on to the frame. A run for the
   * judgment alone
   * (`judgeRoute`, `routeOnly`) runs that stage and rests after it, and
   * rests with `chain.ts#ROUTE_NOT_OWED_SAYS` where the records owe another
   * step. Where the records owe the step `frame`, it runs the frame stage
   * (`runFrame`) and reads the step again, and at the step `framed` it rests
   * `rested` with `chain.ts#framedSays`, since the routing names the
   * person's own session as the builder. Where they owe the step `build`, it
   * runs the build of that phase (`runBuild`) and reads the step again, so a
   * plan of three phases is three fresh sessions, and at the step
   * `unplanned` it rests `rested` with `chain.ts#unplannedSays`. Before a
   * build, a round, a fix pass, the gate, the inspection or the pull
   * request stage it writes and commits the batch of a work item of a
   * request that holds none (`batchOwedBeforeBuild`,
   * `stage-records.ts#recordNoBatch`), and reads the step again. Before
   * each of those steps of a work item of a request, whether or not its
   * run wrote the batch, it rests `rested` on the request's hold
   * (`Chain.waits`) with the sentence of `batchHeld` where another work
   * item of its request holds an open question of its batch or no batch
   * yet, and otherwise goes on to the stage; each later start is refused
   * with that sentence (`whyNoChain`), and `startRequest` starts it once
   * the hold lifts. The first time in a run that the hold passes, and at
   * the end of each run, it asks `startRequest` for the request the work
   * item was in, so the request's other work items start or say what they
   * wait for now. Before each step, while a session of the
   * work item works (`works`) or its worktree's setup command runs in its
   * pane, the chain keeps `running` with `chain.ts#paneWorksSays`, given
   * the command where only the setup runs and said again each time the
   * wait is asked, starts nothing, and reads the records again once neither does
   * (`sessionsIdle`). The wait has no bound: a setup command that never
   * ends holds the chain until the person ends it.
   * No state of the chain says whether an inspection holds: `WorkItem.inspection`
   * does, read from the branch's head. An inspector's `withheld` verdict stops
   * the chain with its reason.
   * Before a fix pass it reads what the chain owes first
   * (`chain.ts#gateBefore`): the orchestrator's judgment of whether the
   * rounds are converging, whose `no` stops the chain; on a framed work item
   * the orchestrator's fold of whether the round's open findings change the
   * design (`runFold`), and where it folded findings the framer's reframe
   * of the design for them (`runReframe`), each before the fix pass; or a
   * stop at the ceiling of its rounds. A stage whose answer asks questions is followed
   * by the orchestrator's judgment on them, which decides each or leaves it
   * to the person as a step, and the chain goes on. Whatever stops a stage, and whatever the reads between
   * two stages throw, leaves the chain `stopped` with a sentence that says
   * why, and nothing of another work item is stopped or refused. A
   * daemon that closes ends the run at its next step and stores nothing, so
   * the chain stays stored `running`, which the next daemon reads as stopped
   * and starts again (`resumeCut`).
   * A chain that rests or stops asks for the read of its branch
   * (`readBranchNow`), so the inspection its stages committed reaches the window
   * without a wait of one interval.
   * `byPerson` says that a person's word started the run.
   */
  private async runChain(workItemId: number, byPerson: boolean, routeOnly = false): Promise<void> {
    const rest = (state: Chain["state"], says: string, marks: Pick<Chain, "atEnd" | "waits"> = {}): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      // The chain rests in a state it was not in while it ran, from now on, at the end of its route and on its request's hold only where this rest says so: the run's start stored it with neither mark (`beginChain`).
      if (chain) this.chainSet(workItemId, { ...chain, state, says, since: (this.options.now ?? Date.now)(), ...marks });
    };
    const ceiling = this.options.roundsCeiling ?? ROUNDS_CEILING;
    // Whether the step is the first of a start a person made, and the round this run's judgment of convergence was answered yes after.
    let first = byPerson;
    let judged: number | null = null;
    // The request the work item was in when the run began: a stop before its batch gives it a request of its own (`chainSet`), and the request it left is the one whose other work items may then start.
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    // Whether this run passed its request's hold and asked `startRequest` for the others, which it asks once.
    let released = false;
    try {
      for (;;) {
        if (this.closed) return;
        // No stage starts where no pane and no headless session would: the work item was archived, is being deleted or lost its folder since the last stage.
        const gone = this.whyNoRun(workItemId);
        if (gone !== null) throw new ChainStop(gone);
        // A session of the work item that works, or its worktree's setup command in its shell pane, changes the tree the next stage would read, so the chain waits for it, running, and then reads the records again.
        if (this.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running") {
          // The line is said at each ask of the wait, so it follows whichever still holds the chain. Where the setup alone holds it, the line names the command, since a person who handed the work over opened no pane, and the wait lasts as long as the command runs.
          await this.sessionsIdle(workItemId, () => {
            const setup = this.store.workItem(workItemId)?.item.setup;
            const says = paneWorksSays(this.works(workItemId) ? null : (setup?.command ?? null));
            const chain = this.store.workItem(workItemId)?.item.chain;
            if (chain && chain.says !== says) this.chainSet(workItemId, { ...chain, says });
          });
          continue;
        }
        const owed = this.store.workItem(workItemId);
        if (!owed) return;
        // The person's change of the route in the work item's view is committed between two stages, before the head is read, so this turn's step follows it.
        await this.commitRouteChange(owed, true);
        if (this.closed) return;
        const held = this.store.workItem(workItemId);
        if (!held) return;
        const { worktree } = held.item;
        const branch = chainBranch(held.item);
        const stands = await standsAt(worktree, held.item.baseBranch ?? undefined);
        const why = await whyNoCommitFrom(worktree, branch, stands);
        if (why !== null) throw new ChainStop(why);
        // A directory declared now is committed, and the commit moves the head the read above gave.
        const declared = workItemDirectories(worktree, branch).length > 0;
        const directory = await this.chainDirectory(held);
        const head = stands !== null && declared ? stands.head : await worktreeHead(worktree);
        // The base follows the records: round 1's record names it once it stands, and the work item's stored base before that.
        const base = await this.chainBase(held.item, directory, head, baseReads(held.item, stands));
        const standing = await standingOf(worktree, directory, head, base.named, "worktree");
        if (this.closed) return;
        const step = stepOwed(standing);
        if (step.is === "parked") return rest("parked", PARKED_SAYS);
        // A run for the judgment of the route alone runs no other stage: a picked branch's own routing, or an edit of it, can leave the records owing another step.
        if (routeOnly && step.is !== "route") return rest("rested", ROUTE_NOT_OWED_SAYS);
        if (step.is === "route") {
          const judged = await this.runRoute(held, directory, standing, base);
          // The route question the judgment's commit wrote parks the work item until the person answers it with its request.
          if (judged.asked) return rest("parked", routeJudgedSays(judged.route, step.built, true));
          // With nothing built, a round or a gate would read records alone, so the chain waits for the build, unless the routing names a framer, whose frame comes first and then the build.
          if (routeOnly || (!step.built && standing.planning !== "framer")) return rest("rested", routeJudgedSays(judged.route, step.built, false));
          first = false;
          continue;
        }
        if (step.is === "build" || step.is === "round" || step.is === "fix-pass" || step.is === "gate" || step.is === "inspection" || step.is === "cleared") {
          // A work item of a request whose records owed no step that writes its batch has it written now, so it holds no other work item of its request, and waits as one that holds its batch.
          if (this.batchOwedBeforeBuild(held)) {
            await recordNoBatch(this.placeOf(held.item, directory), this.turnOf(held.item));
            first = false;
            continue;
          }
          // Nothing of a request is built while another work item of it holds an open question of its batch or no batch yet: the chain rests on the hold, and the batch's answer starts it (`startRequest`).
          const waits = this.batchHeld(workItemId);
          if (waits !== null) return rest("rested", waits, { waits: "request" });
          // The hold passed, so this work item's batch was the request's last and nothing of it stands open: the request's others that rested on the hold start now, not at the end of this run.
          if (!released && held.item.request !== null) {
            released = true;
            this.startRequest(held.item.request);
          }
        }
        // The step `cleared` owes the pull request stage where the routing sends the work to one and the stored pull request does not carry the head.
        if (step.is === "cleared") return rest("rested", (await this.runPullRequest(held, directory, standing, step, base)) ?? clearedSays(step.round, step.at), { atEnd: true });
        if (step.is === "reviewed") return rest("rested", reviewedSays(step.round), { atEnd: true });
        // The routing names the person's own session as the builder, so the chain rests once the frame is committed.
        if (step.is === "framed") return rest("rested", framedSays());
        if (step.is === "unplanned") return rest("rested", unplannedSays());
        if (step.is === "frame") await this.runFrame(held, directory, standing);
        else if (step.is === "build") {
          const asks = await this.runBuild(held, directory, standing, step, base);
          if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "build", step.phase, "crafter", asks);
        }
        else if (step.is === "gate") await this.runGate(held, directory, standing, step.round, base);
        else if (step.is === "inspection") {
          const stops = await this.runInspection(held, directory, standing, step, base);
          if (stops !== null) return rest("stopped", stops);
        } else if (step.is === "round") {
          const asks = await this.runRound(held, directory, standing, step, base);
          if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "round", step.round, "proofer", asks);
        } else {
          const stages = this.store.workItem(workItemId)?.item.chain?.stages ?? [];
          const gate = gateBefore(step, stages, ceiling, { judged: judged === step.round, first }, standing);
          if (gate === "ceiling") return rest("stopped", ceilingSays(step.round, ceiling));
          if (gate === "judgment") {
            if (!(await this.runConvergence(held, directory, standing, step.round))) return rest("stopped", notConvergingSays(step.round));
            // The judgment's commit moved the branch's head, so the fix pass starts from the records as they now stand.
            judged = step.round;
          } else if (gate === "fold") await this.runFold(held, directory, standing, step.round, step.open);
          else if (gate === "reframe") {
            // The gate owes the reframe only where the record holds a fold of the round that folded findings.
            const fold = standing.folds.find((each) => each.round === step.round);
            if (fold === undefined) throw new ChainStop(`the record of decisions holds no fold of round ${String(step.round)} to reframe for`);
            await this.runReframe(held, directory, standing, fold);
          } else {
            const asks = await this.runFixPass(held, directory, standing, step, passedBefore(stages, step.round), base);
            if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "fix-pass", step.round, "crafter", asks);
          }
        }
        first = false;
      }
    } catch (error) {
      if (this.closed) return;
      const said = error instanceof Error ? error.message : String(error);
      rest("stopped", error instanceof StageStopped ? said : chainStoppedSays(said));
    } finally {
      this.chains.delete(workItemId);
      this.chainStaged.delete(workItemId);
      if (!this.closed) {
        this.settleHold();
        this.checkIdle();
        this.readBranchNow(workItemId);
        // The watch passes over a work item while its chain runs.
        this.scheduleWatch();
        // Where the run rested on its batch, stopped and left its request, or ended, the request's other work items may start or wait on other words.
        if (request !== null) this.startRequest(request);
      }
    }
  }

  /** The work item's directory in its worktree, for a chain, made and committed with its `routing.md` where none names the branch (`stage-records.ts#declaredDirectory`), from the daemon's clock and in the worktree's turn, with the rows of the route the person chose in the "New work item" form, in a Claude Code pane or in the work item's view where the work item stores one. The direct route never reaches here (`whyNoChain`). */
  private chainDirectory({ item }: Held): Promise<string> {
    const { worktree } = item;
    const stored = item.route;
    const answer: RouteAnswer | null = stored === null || stored.route === "direct" || stored.destination === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), ...(stored.in === "pane" ? { in: stored.in } : {}) };
    return declaredDirectory(worktree, chainBranch(item), (this.options.now ?? Date.now)(), (act) => this.inWorktree(worktree, act), null, this.commitBounds(), answer);
  }

  /** Makes one commit of a chain in a work item's worktree (`stage-records.ts#commitRecords`), after every commit that was asked for there before it. */
  private chainCommit(item: Held["item"], directory: string, files: readonly [string, ...string[]], subject: string, stage: { write?: () => void; refused?: StageRefusals; trailers?: readonly string[]; left?: RecordChange | null } = {}): Promise<void> {
    const { left = null, ...rest } = stage;
    return commitRecords({ ...this.placeOf(item, directory), left }, files, subject, rest, this.turnOf(item));
  }

  /** Where a work item's records are written, as the module of a stage's records takes it. */
  private placeOf(item: Held["item"], directory: string): Place {
    return { worktree: item.worktree, branch: chainBranch(item), directory, bounds: this.commitBounds() };
  }

  /** The turn of a work item's worktree, which a record's commit takes: after every commit of a person's word that was asked for there (`inWorktree`). */
  private turnOf(item: Held["item"]): InTurn {
    return (act) => this.inWorktree(item.worktree, act);
  }

  /**
   * The base a work item's chain reads its branch against at the head given
   * (`chain.ts#baseOf`): the one round 1's record names, where the head
   * holds that record in the work item's directory, and otherwise the one
   * the work item stores, which git reads as the base branch where that
   * names a commit and as the commit the work starts from (`baseCommit`)
   * where it does not. `directory` is null for a work item with no directory yet.
   * Git is asked through `reads`, the step's reads at the head (`baseReads`).
   */
  private async chainBase(item: Held["item"], directory: string | null, head: string, reads: BaseReads): Promise<ChainBase> {
    const { worktree, baseBranch, baseCommit } = item;
    const named = (baseBranch !== null && (await reads.commitNamed(baseBranch)) !== null ? baseBranch : baseCommit) ?? head;
    return baseOf(reads, head, directory === null ? null : await recordedBase(worktree, directory, head), { named: roundBase(baseBranch, baseCommit, head), commit: baseCommit, reads: named, branch: baseBranch });
  }

  /**
   * Runs one stage of a chain: a headless session launched as the role, in
   * the work item's worktree, listed with the chain as its newest stage.
   * When the session is no longer working, the stage's run is stopped and
   * its process has exited before anything else of the chain happens in the
   * worktree. `after` is then given a finished session's answer, the
   * calls its role's rule refused, the id and the model the session
   * named as its own, or null where it named none, and the change of the
   * record of decisions the stage's commit carries (`stage-records.ts#Place.left`),
   * or null where none is owed: a step `left` for each action that leaves
   * the machine its answer prepared (`chain.ts#leftStepsOf`), by the role,
   * and, for a role whose grant writes, a decision of the kind `local`, by
   * `owlery`, with the `heavy:` line `chain.ts#ENV_HEAVY`, where an ignored
   * `.env` file of the worktree was made, changed or removed between the
   * session's start and its end (`worktrees.ts#ignoredEnvFiles`). It takes
   * and commits what the stage left, and what it gives is what this gives.
   * An answer whose `leaves:` block the reader refuses fails the stage, as
   * `after` throwing does. The stage is `finished` where it
   * did, and `failed`, with why, where the session failed or was stopped or
   * `after` threw; a failed stage throws a `StageStopped` with the chain's
   * sentence, and its refused calls are counted on the stage and written to
   * no record. A failed stage's edit of an ignored `.env` file that no
   * commit of `after` took in is recorded as the same decision in a commit
   * of the record of decisions alone, before the throw, since the next
   * stage's hash before it already holds the edit; a commit that fails is
   * logged. A stage the daemon's end cut leaves its edit unmarked: its
   * hashes end with the daemon. A daemon that closed meanwhile throws too, and stores
   * nothing. A role that writes the frame, where the worktree holds no
   * directory for the branch, starts no session: it throws a `ChainStop`
   * with `NO_FRAME_FOLDER`, and the chain lists no stage. Where the work
   * item's `Models` row does not read, it starts no session and throws a
   * `StageStopped` with the row's sentence (`routedModel`), so the chain
   * stops on it.
   */
  private async runStage<T>(workItemId: number, kind: ChainStageKind, round: number, role: RoleStage, worktree: string, prompt: StagePrompt, after: (answer: string, refused: StageRefusals, named: HeadlessSession["named"], left: RecordChange | null) => Promise<T>): Promise<T> {
    const directory = workItemDirectory(worktree, this.store.workItem(workItemId)?.item.branch ?? null);
    let routed: ModelChoice | null = null;
    try {
      routed = directory === null ? null : await this.routedModel(worktree, directory, role.stage);
    } catch (error) {
      if (error instanceof ModelsRowRefusal) throw new StageStopped(error.message);
      throw error;
    }
    const held = this.store.workItem(workItemId);
    const before = held?.item.chain;
    if (!held || !before) throw new ChainStop("the daemon no longer keeps the work item");
    const writable = this.writableOf(role, worktree, held.item.branch);
    if (writable === null) throw new ChainStop(NO_FRAME_FOLDER);
    // A role whose grant writes may edit an ignored `.env` file, which no commit carries: its files are read before the session and after it.
    const envBefore = grantOf(role).writes === "nowhere" ? null : await this.envFiles(worktree);
    // A chain's first stage waits for the machine after a stage of a chain that already ran one in its run.
    const rank: QueueRank = this.chainStaged.has(workItemId) ? "running-chain" : "first-stage";
    this.chainStaged.add(workItemId);
    // The stage as the chain lists it. Where the session waited for the machine, its start replaces the stage with one whose `startedAt` is the start's.
    let working!: ChainStage;
    // Once the session's process has started, the stage holds its id, which the next daemon reads where this one ends before the stage does (`resumeCut`).
    const holdsPid = (run: { pid?: number } | undefined): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const was = working;
      if (run?.pid === undefined || !chain?.stages.includes(was)) return;
      working = { ...was, pid: run.pid };
      this.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === was ? working : stage)) });
    };
    const session = this.beginHeadless(held, { shown: prompt.shown, given: promptText(prompt) }, role, { kind, round }, worktree, writable, null, rank, routed, (info) => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const was = working;
      working = { ...was, startedAt: info.startedAt };
      if (chain) this.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === was ? working : stage)) });
      void session.started.then(holdsPid);
    });
    working = { kind, round, state: "working", failure: null, startedAt: session.info.startedAt, endedAt: null, headlessId: session.info.id, refusals: 0, gate: null };
    this.chainSet(workItemId, { ...before, says: runningSays(kind, round), stages: [...before.stages, working].slice(-CHAIN_STAGES_KEPT) });
    void session.started.then(holdsPid);
    await Promise.race([session.ended, this.closes]);
    // The stage's process is ended before the next stage starts, and before the daemon reads or commits what the stage left.
    await (await session.started)?.stop();
    if (this.closed) throw new ChainStop("the daemon closed");
    let failure: string | null = null;
    let left: { gave: T } | undefined;
    const envAfter = envBefore === null ? null : await this.envFiles(worktree);
    if (this.closed) throw new ChainStop("the daemon closed");
    // The edits of ignored `.env` files are read whether or not the stage finished: the next stage's hash before it already holds them.
    const edits = envBefore === null || envAfter === null ? [] : envEdits(envBefore, envAfter);
    const local = edits.length === 0 ? null : { kind: "local" as const, decided: envDecided(stageName(kind, round), edits), grounds: ENV_GROUNDS, heavy: ENV_HEAVY, by: OWLERY_DECIDES };
    // Whether the stage's own commit took the decision in: `after` may throw after that commit.
    let marked = false;
    if (session.info.state !== "finished") failure = session.info.error ?? "the session failed";
    else {
      try {
        const steps = leftStepsOf(session.info.answer);
        const change: RecordChange | null =
          steps.length === 0 && local === null
            ? null
            : (text) => {
                const stepped = steps.reduce((written, step) => withStep(written, { ...step, by: role.role }), text);
                if (local === null) return stepped;
                marked = true;
                return withDecision(stepped, local);
              };
        left = { gave: await after(session.info.answer, { kind, round, role: role.role, calls: session.refusals }, session.named, change) };
      } catch (error) {
        if (this.closed) throw error;
        failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
      }
    }
    const listed = working;
    const ended: ChainStage = { ...withoutPid(listed), state: failure === null ? "finished" : "failed", failure, endedAt: (this.options.now ?? Date.now)(), refusals: session.refusals.length };
    const chain = this.store.workItem(workItemId)?.item.chain;
    if (chain) this.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === listed ? ended : stage)) });
    if (left === undefined) {
      // A stage that failed commits nothing of its own, so its edit of an ignored `.env` is recorded in a commit of its own, which `chain.ts#isRecordSubject` reads as Owlery's.
      if (local !== null && !marked && directory !== null) {
        await this.chainCommit(held.item, directory, [join(directory, RECORD_FILE)], "chore: record what a failed stage changed on the machine", { left: (text) => withDecision(text, local) }).catch((error: unknown) => {
          console.error(`the edit of an ignored file by a failed stage of work item ${String(workItemId)} was not recorded: ${error instanceof Error ? error.message : String(error)}`);
        });
      }
      throw new StageStopped(stoppedSays(kind, round, failure ?? "the session failed"));
    }
    return left.gave;
  }

  /**
   * Runs the frame stage: a framer session, round 0, whose prompt names the
   * work item's directory, the `frame/` folder its file tools write in, the
   * issue's record where the head holds one, the draft an earlier frame
   * stage left, and the other work items of the repository with the work
   * item's base branch (`stage-records.ts#frameStage`, `framesBeside`).
   * Once the session has ended, the daemon reads the three files of the
   * frame and commits them (`stage-records.ts#recordFrame`), and where one
   * check does not hold it commits nothing and the stage fails with a
   * sentence that says which, the files left as the next stage's draft.
   */
  private async runFrame({ item, repository }: Held, directory: string, standing: Standing): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await frameStage(place, standing, await this.framesBeside(item, repository.folder), item.title);
    await this.runStage(item.id, "frame", 0, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left) => recordFrame({ ...place, left }, standing, refused, this.turnOf(item)));
  }

  /**
   * Runs the build of one phase: a fresh crafter session, its round the
   * phase, whose prompt names the phase, the frame, the decisions, the
   * earlier phase records, the draft an earlier stage of the phase left and
   * the heavy runs its change owes, read against the chain's base with the
   * daemon's runner of the repository's listing (`listing`,
   * `stage-records.ts#buildStage`). The crafter commits the phase's code
   * and tests and writes its record, and once the session has ended the
   * daemon fills the phase's Status cell and commits the records with the
   * trailer `IADD-Built-By:` and the id the session named
   * (`stage-records.ts#recordBuild`). Where one check does not hold it
   * commits nothing and the stage fails with a sentence that says which,
   * what the stage left staying as the next build's draft. It gives the
   * questions the answer asks, which a stage that left no phase record
   * leaves the phase owed for.
   */
  private async runBuild({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "build" }>, base: ChainBase): Promise<Ask[]> {
    const place = this.placeOf(item, directory);
    const prompt = await buildStage(place, standing, step, base, this.listing());
    const { asks } = await this.runStage(item.id, "build", step.phase, { role: "crafter", stage: "build" }, item.worktree, prompt, (answer, refused, named, left) => recordBuild({ ...place, left }, standing, step, { answer, builtBy: named?.id ?? null, refused }, this.turnOf(item)));
    return asks;
  }

  /**
   * The other work items of the repository `repo` whose base branch is the
   * work item's, for the frame stage's prompt, each with a branch, in the
   * store's order: its branch, the folder of its directory from its
   * worktree's top where its branch's head holds that directory's
   * `routing.md`, and whether that head holds the directory's
   * `frame/design.md`. A work item with no base branch has none beside it,
   * and an archived one is none.
   */
  private async framesBeside(item: Held["item"], repo: string): Promise<{ branch: string; directory: string | null; framed: boolean }[]> {
    if (item.baseBranch === null) return [];
    const beside: { branch: string; directory: string | null; framed: boolean }[] = [];
    for (const other of this.store.workItems()) {
      const { branch } = other.item;
      if (other.item.id === item.id || other.repository.folder !== repo || other.item.archivedAt !== null || other.item.baseBranch !== item.baseBranch || branch === null) continue;
      const found = workItemDirectory(other.item.worktree, branch);
      const folder = found === null ? null : relative(other.item.worktree, found);
      const held = folder !== null && (await fileAt(item.worktree, branch, `${folder}/${ROUTING_FILE}`)) !== null;
      beside.push({ branch, directory: held ? folder : null, framed: held && (await fileAt(item.worktree, branch, `${folder}/${FRAME_FOLDER}/${DESIGN_FILE}`)) !== null });
    }
    return beside;
  }

  /**
   * Runs a review round: a fresh proofer session whose prompt carries the
   * round's target, the paths the reviewed commits changed and their diff
   * (`chain.ts#roundPrompt`). Its answer is its round record: the daemon
   * takes it from the answer (`chain.ts#roundRecordOf`), writes it unchanged
   * to `trail/rounds/round-<N>.md` and commits it, where the worktree's head
   * is still the round's target and the worktree holds no change outside the
   * work item's directory. Where one of those does not hold, no record is
   * written and the stage fails with a sentence that says which. It gives
   * the questions the answer asks above its record (`chain.ts#asksOf`), and
   * an `asks:` block the reader refuses fails the stage as well.
   */
  private async runRound({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "round" }>, base: ChainBase): Promise<Ask[]> {
    const place = this.placeOf(item, directory);
    const prompt = await roundStage(place, standing, step, base);
    return this.runStage(item.id, "round", step.round, { role: "proofer", stage: "round" }, item.worktree, prompt, (answer, refused, _named, left) => recordRound({ ...place, left }, standing, step, answer, refused, this.turnOf(item)));
  }

  /**
   * Runs a fix pass: a crafter session whose prompt names the round record,
   * its open findings, the decisions the person reversed and the heavy runs
   * the pass owes, read as a build's are (`chain.ts#fixPassPrompt`,
   * `stage-records.ts#fixPassStage`). The crafter commits its fixes and appends
   * the close blocks, and the daemon then reads the record in the worktree
   * and commits it, where it differs from the one committed before the pass
   * by close blocks alone, the reader refuses no line, each `fixed <commit>`
   * names a commit the branch's head holds and the round's target does not,
   * which changed a path its finding's `location:` or its close block's names,
   * and the worktree holds no change outside the work item's directory.
   * Where one does not hold, nothing is committed. The record's commit
   * carries each decision the prompt gave as reversed, written `applied`
   * with the branch's head after the pass, and the trailer `IADD-Built-By:`
   * with the id the crafter's session named, where it named one that a
   * verdict block can name (`record-blocks.ts#isSessionId`): a later inspection
   * reads the sessions that built the work from that trailer. It gives the
   * questions the answer asks (`chain.ts#asksOf`). A pass that leaves a finding open and
   * asks nothing fails after the record's commit, and so does a second pass
   * on one record (`second`) that leaves one open, whatever it asks.
   */
  private async runFixPass(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, second: boolean, base: ChainBase): Promise<Ask[]> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const { prompt, committed } = await fixPassStage(place, standing, step, base, this.listing());
    return this.runStage(item.id, "fix-pass", step.round, { role: "crafter", stage: "fix-pass" }, item.worktree, prompt, async (answer, refused, named, left) => {
      // The reversals the pass took in are read into the daemon's own copy of the record once they are written.
      const applied = (): void => {
        this.readRecord(held);
        this.flushTimes();
      };
      const { asks, open } = await recordFixPass({ ...place, left }, standing, step, { committed, answer, builtBy: named?.id ?? null, refused, applied }, this.turnOf(item));
      if (open.length > 0 && second) throw new ChainStop(leftOpenAgain(open));
      if (open.length > 0 && asks.length === 0) throw new ChainStop(leftOpen(open));
      return asks;
    });
  }

  /**
   * Asks the orchestrator to judge a route the person left to it
   * (`stage-records.ts#routeStage`), as a stage of the kind `route` after
   * round 0, with the costs of the repository's earlier work items from the
   * ledger (`chain.ts#routeHistory`), and the stages' models in force with
   * the record of the models they ran on (`routeModelsOf`). Its answer's one `route:` block is the
   * judgment (`chain.ts#routeJudgmentOf`), which the daemon writes into the
   * routing, with the step of the person's look in the record for a
   * judgment of direct on a built branch, and commits in the worktree's turn
   * (`stage-records.ts#recordRouteJudgment`), and it gives the route chosen
   * and whether that commit wrote the route question of the batch.
   * An answer that names another route, or holds no such block or more than
   * one, fails the stage, and the routing stays as it was.
   */
  private async runRoute(held: Held, directory: string, standing: Standing, base: ChainBase): Promise<{ route: OrchestratorRoute["route"]; asked: boolean }> {
    const { item, repository } = held;
    const history = routeHistory(this.ledger.ofRepository(repository.folder), repository.folder, item.id);
    const prompt = await routeStage(this.placeOf(item, directory), standing, base, history, this.routeModelsOf(repository.folder));
    return this.runStage(item.id, "route", 0, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const judged = routeJudgmentOf(answer);
      const asked = await recordRouteJudgment({ ...this.placeOf(item, directory), left }, standing, judged, (this.options.now ?? Date.now)(), refused, this.turnOf(item));
      return { route: judged.route, asked };
    });
  }

  /**
   * Asks the orchestrator whether the rounds are converging, after a round
   * of 2 or later that left a finding open (`chain.ts#convergencePrompt`).
   * Its answer's one `converging:` block is the judgment: the daemon
   * records it as a decision of the kind `route` made by `orchestrator`
   * (`Daemon#decided`), commits the record of decisions, and gives whether
   * the answer was yes. An answer that holds no such block, or more than
   * one, fails the stage, and nothing is recorded.
   */
  private async runConvergence({ item }: Held, directory: string, standing: Standing, round: number): Promise<boolean> {
    const record = join(directory, RECORD_FILE);
    const prompt = convergencePrompt({ round, worktree: item.worktree, directory: standing.directory, rounds: standing.rounds.map((each) => each.round), decisions: existsSync(record) });
    return this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const { converging, grounds } = convergenceOf(answer);
      if (this.decided(item.id, { kind: "route", says: convergenceDecided(round, converging), grounds, by: ORCHESTRATOR.role }) === undefined) throw new ChainStop("its judgment was not written into the work item's record of decisions");
      await this.chainCommit(item, directory, [record], `chore: record the orchestrator's judgment after round ${String(round)}`, { refused, left });
      return converging;
    });
  }

  /**
   * Asks the orchestrator whether the open findings of a round change the
   * design, before the fix pass on its record, on a work item whose routing
   * names a framer and whose head holds the design (`chain.ts#foldPrompt`).
   * Its answer's one `fold:` block is the fold (`chain.ts#foldOf`): the
   * daemon records it as a decision of the kind `fold` made by
   * `orchestrator`, in the sentence `chain.ts#foldDecided` gives, which the
   * gate reads back (`chain.ts#foldsOf`), and commits the record of
   * decisions. An answer that holds no such block, or more than one, or
   * that folds a finding the round does not leave open, fails the stage, and
   * nothing is recorded. The stage is stored as a `judgment` of the round.
   */
  private async runFold({ item }: Held, directory: string, standing: Standing, round: number, open: readonly number[]): Promise<void> {
    const record = join(directory, RECORD_FILE);
    const prompt = foldPrompt({ round, worktree: item.worktree, directory: standing.directory, open, decisions: existsSync(record) });
    await this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const { findings, grounds } = foldOf(answer, open);
      if (this.decided(item.id, { kind: "fold", says: foldDecided(round, findings), grounds, by: ORCHESTRATOR.role }) === undefined) throw new ChainStop("its fold was not written into the work item's record of decisions");
      await this.chainCommit(item, directory, [record], `chore: record the orchestrator's judgment after round ${String(round)}`, { refused, left });
    });
  }

  /**
   * Runs the reframe after a round: a framer session listed as a frame
   * stage of that round, whose prompt names the findings the fold folded and
   * its grounds (`stage-records.ts#reframeStage`). Once the session has
   * ended, the daemon reads the frame's three files and commits them
   * (`stage-records.ts#recordFrame`) only where the design holds the
   * `Reframed` line of that round under its mark, and where a check does not
   * hold it commits nothing and the stage fails with a sentence that says
   * which, the files left as the next reframe's draft.
   */
  private async runReframe({ item }: Held, directory: string, standing: Standing, fold: Fold): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await reframeStage(place, standing, fold);
    await this.runStage(item.id, "frame", fold.round, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left) => recordFrame({ ...place, left }, standing, refused, this.turnOf(item), fold.round));
  }

  /**
   * Asks the orchestrator to rule on the questions a stage's answer asked
   * (`chain.ts#rulingPrompt`), after that stage's record is committed. Its
   * answer holds one `rules:` block for each question: the daemon records
   * each decision with `Daemon#decided`, as made by `orchestrator`, with its
   * `heavy:` line where the ruling holds one, and each step with
   * `Daemon#leftStep`, `left` for the person, and commits the record
   * of decisions, with the subject given, and the subject of a judgment
   * after the round, or during the build of the phase, where none is. No
   * ruling stops the chain: it goes on to the step its records owe. For
   * a build's questions `round` is the phase, and the stage is listed at
   * round 0, since no round has run. The question of an inspector's `undecided`
   * verdict is ruled on here as a round's and a fix pass's are. An answer that does not rule on each question once fails
   * the stage, and nothing is recorded. The stage is stored as a `ruling`,
   * so `chain.ts#gateBefore` reads a stored `judgment` as the orchestrator's
   * judgment of convergence or fold after the round alone.
   */
  private async runRuling({ item }: Held, directory: string, inside: string, asked: "build" | "round" | "fix-pass" | "inspection", round: number, by: "proofer" | "crafter" | "inspector", asks: Ask[], subject = asked === "build" ? `chore: record the orchestrator's judgment during the build of phase ${String(round)}` : `chore: record the orchestrator's judgment after round ${String(round)}`): Promise<void> {
    const record = join(directory, RECORD_FILE);
    const prompt = rulingPrompt({ round, worktree: item.worktree, directory: inside, by, asked, asks, decisions: existsSync(record) });
    // A build's ruling is listed at round 0, since no round has run: its round is the phase its prompt names.
    await this.runStage(item.id, "ruling", asked === "build" ? 0 : round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const rulings = rulingsOf(answer, asks.length);
      const unwritten = new ChainStop("its rulings were not written into the work item's record of decisions");
      for (const ruling of rulings) {
        const written =
          ruling.is === "step"
            ? this.leftStep(item.id, { does: ruling.does, how: ruling.how, grounds: ruling.grounds, by: ORCHESTRATOR.role })
            : this.decided(item.id, { kind: ruling.is, says: ruling.decided, grounds: ruling.grounds, heavy: ruling.heavy, by: ORCHESTRATOR.role });
        if (written === undefined) throw unwritten;
      }
      await this.chainCommit(item, directory, [record], subject, { refused, left });
    });
  }

  /**
   * Runs the inspection: a fresh inspector session that resumes no
   * conversation, in
   * the work item's worktree, whose prompt names its run, the `target:`
   * line its verdict carries, `<inspected commit> against <base>`
   * (`chain.ts#Standing.inspected`), the records
   * to read, and the paths the branch changed with their diff
   * (`chain.ts#inspectionPrompt`): since the commit the newest verdict block
   * clears, where it clears and is an ancestor of the inspected commit, which a
   * later commit lapsed, and otherwise since the branch left its base. Its
   * answer is its run's section of the inspection. The daemon takes the
   * section from the answer (`inspection-records.ts#sectionOf`), puts its own
   * lines into the section's verdict block, appends the section to
   * `inspection.md` as the head holds the file
   * (`inspection-records.ts#inspectionText`) and commits it, with the
   * rows of the calls the inspector's rule refused, and with the work item's
   * record of decisions where a word of the person's changed it during the
   * inspection, which leaves the inspection owed again, where each of these holds:
   * the answer's first line that opens a run's section is this run's
   * heading, the reader refuses no line of the section, it holds one
   * verdict block, whose `target:` line is the prompt's and which holds
   * none of the daemon's lines; the session named its id and a model; the
   * daemon was given its version; one session or more is named as having
   * built the work, and the inspecting session is none of them; and the
   * worktree's head is the one the step was read at, so the gate still
   * holds there, with no change outside the work item's directory. Where
   * one does not hold, nothing is written, and the stage fails with a
   * sentence that says which.
   *
   * The sessions that built the work are `the session` where the
   * `Implementation` row of the `routing.md` the head holds reads so, then
   * the id of each build stage's and each fix pass's session, read from the trailer
   * `IADD-Built-By:`, and from `Seal-Built-By:` of a commit written before
   * the rename, of the commits on the inspected commit's own line that
   * neither the work item's base commit nor the base the branch left holds,
   * so of none of the base's commits, whether a merge,
   * a fast-forward or a rebase put it on the branch.
   *
   * The verdict decides what follows. `cleared`: nothing here, and the order
   * then reads the step `cleared`. `withheld`: it gives the chain's sentence
   * of the reason (`chain.ts#withheldSays`), which stops the chain.
   * `undecided`: the question is a stage's question, and the orchestrator is
   * asked for a ruling on it (`runRuling`), for the first verdicts of the
   * inspection that read `undecided`, as many as the ceiling; a later one
   * gives the sentence `chain.ts#undecidedCeilingSays`, which stops the
   * chain as the ceiling of rounds does, and no question is written. It
   * gives null for every other verdict.
   */
  private async runInspection(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "inspection" }>, base: ChainBase): Promise<string | null> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const { prompt, target } = await inspectionStage(place, standing, step, base);
    // Whether this run's `undecided` verdict is one the orchestrator rules on, or one past the ceiling.
    const ceiling = this.options.undecidedCeiling ?? UNDECIDED_CEILING;
    const ruled = standing.verdicts.filter((verdict) => verdict.is === "undecided").length < ceiling;
    const verdict = await this.runStage(item.id, "inspection", step.round, INSPECTOR, item.worktree, prompt, async (answer, refused, named, left) => {
      const version = this.options.version;
      if (version === undefined) throw new ChainStop("this daemon was given no version of Owlery, and a verdict names the version of the rules it was inspected under");
      return recordVerdict({ ...place, left }, standing, step, base, { answer, target, inspectedBy: named?.id ?? null, model: named?.model ?? null, version, refused }, this.turnOf(item));
    });
    if (verdict.is === "withheld") return withheldSays(verdict.says ?? "");
    if (verdict.is !== "undecided") return null;
    if (!ruled) return undecidedCeilingSays(ceiling);
    await this.runRuling(held, directory, standing.directory, "inspection", step.round, "inspector", [undecidedAsk(step.run, verdict.says ?? "")], INSPECTION_RULING_SUBJECT);
    return null;
  }

  /**
   * Runs the broad gate of a work item's chain: the command the `Broad
   * gate` key of the records root's `config.json` holds in the worktree,
   * handed whole to `/bin/sh -c` there with no terminal (`gate.ts#startGate`),
   * listed with the chain as its newest stage. It is no session, so it
   * starts through no adapter and answers no permission request.
   *
   * Before the command starts, the worktree's head is the one the order was
   * read at and the worktree holds no change outside the work item's
   * directory, so the command the daemon then reads is the one the head
   * commit holds and the tree it runs on is that commit's. Where one of
   * those does not hold, where the key holds no command and where the work
   * item records no base commit, nothing starts and the chain stops with a
   * sentence that says so.
   *
   * The gate then asks for its turn on the machine (`machine-turns.ts`), in
   * the place of a broad gate, and its command starts once the turn is
   * given. Where the turn does not come at once, the gate is listed with the
   * chain as its newest stage, one that waits (`GateRun.waits`), the chain's
   * sentence says so, and once the turn comes the head and the tree are read
   * as above again, so the command still runs on the commit the order was
   * read at. A stop that arrives before the command starts ends the ask,
   * starts no command and enters no run in the ledger, and the stage fails.
   * The turn ends once the command's process has exited, and the run's line
   * is kept in the runs' file (`heavy-runs.ts`), with the peak memory of
   * the command's process and its descendants.
   *
   * A run whose command exited with a code other than 0, or was ended by a
   * signal the daemon did not send, while the machine was over its load
   * (`machine-turns.ts#overLoad`: another heavy command held a turn during
   * any part of it, or the load the daemon read at its start was above the
   * cores) runs once more, as a stage of its own. That second run asks to
   * run alone, so it waits until no other heavy command runs and, for
   * `CALM_WAIT_MS` at most, until the load is at the cores or under, and the
   * chain's sentence says so while it waits. Where it passes, its record
   * carries the sentence of the earlier run above its run block
   * (`chain.ts#earlierRunSays`); where it fails, whatever the load, the
   * chain's sentence names both runs (`chain.ts#twiceFailedWhy`).
   *
   * Only the exit of the daemon's own process counts. Where the command
   * exits with 0, and the head and the tree then stand as they stood, the
   * daemon appends one run block, `run: <head> against <base commit>`, to
   * `trail/gate.md` as the head holds the file (`inspection-records.ts#gateText`)
   * and commits it. Every other end fails the stage and commits nothing: an
   * exit with another code, a signal, the time limit, a `stopGate`, an end
   * of the work item's sessions, a head that moved, and a change the
   * command left outside the work item's directory. What an earlier run of
   * the work item printed is removed before the command starts, and what
   * this one printed is kept once it has ended, whichever of those ends it
   * was. The run has one entry in the ledger, with no usage. A failed stage
   * throws a `StageStopped` with the chain's sentence. A daemon that closed
   * meanwhile has ended the command: it enters the run as stopped by the
   * daemon, keeps nothing the command printed and stores nothing of the
   * chain, so the stage stays stored as working with no output.
   */
  private async runGate(held: Held, directory: string, standing: Standing, round: number, base: ChainBase): Promise<void> {
    const first = await this.gateRun(held, directory, standing, round, base, null);
    if (first === null) return;
    if (first.again === null) throw new StageStopped(stoppedSays("gate", round, first.failure));
    const second = await this.gateRun(held, directory, standing, round, base, first.again);
    if (second !== null) throw new StageStopped(stoppedSays("gate", round, twiceFailedWhy(first.failure, second.failure)));
  }

  /**
   * One run of the broad gate, as `runGate` states it, listed as a stage of
   * its own with an entry of its own in the ledger and a line of its own in
   * the runs' file. It gives null where the run passed and was recorded, and
   * otherwise why it failed, with the sentence of the earlier run where it is
   * a first run whose command ended with a code or a signal while the machine
   * was over its load, so it runs once more. A second run, given that
   * sentence, asks to run alone, and its record carries the sentence.
   */
  private async gateRun(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, earlier: string | null): Promise<{ failure: string; again: string | null } | null> {
    const { item, repository } = held;
    const { worktree } = item;
    const now = this.options.now ?? Date.now;
    const place = this.placeOf(item, directory);
    let owed: { command: string; head: string; base: string };
    try {
      owed = await gateOwed(place, standing, base);
    } catch (error) {
      throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error)));
    }
    const env = await this.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted or lost its folder while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    // The gate is held from its ask on, so a stop that arrives while it waits for its turn finds it and ends the ask.
    const gate: RunningGate = { process: undefined, asking: new AbortController(), limit: undefined, stopped: null };
    this.gates.set(item.id, gate);
    let turn: GivenTurn | null = null;
    try {
      const asked = this.giver.ask({ folder: worktree, name: BROAD_GATE_NAME, place: "gate", alone: earlier !== null, gone: gate.asking.signal });
      const listed: ChainStage | undefined = asked.waits ? { kind: "gate", round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: { command: cutText(owed.command), exitCode: null, output: false, waits: true } } : undefined;
      if (listed !== undefined) this.chainSet(item.id, { ...before, says: withGateInput(earlier === null ? GATE_WAITS_SAYS : GATE_AGAIN_SAYS, standing.gateInputUnread), stages: [...before.stages, listed].slice(-CHAIN_STAGES_KEPT) });
      /** Fails the stage that waited, which no command ran for, with why. */
      const unstarted = (failure: string): void => {
        const chain = this.store.workItem(item.id)?.item.chain;
        if (chain && listed !== undefined) this.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === listed ? { ...listed, state: "failed", failure, endedAt: now(), gate: { command: cutText(owed.command), exitCode: null, output: false } } : stage)) });
      };
      // Read through a call, since a stop sets it while the gate waits.
      const stopped = (): boolean => gate.stopped !== null;
      turn = await asked.turn;
      if (listed !== undefined && turn !== null && !stopped()) {
        try {
          owed = await gateOwed(place, standing, base);
        } catch (error) {
          const why = error instanceof Error ? error.message : String(error);
          if (this.closed) throw new ChainStop("the daemon closed");
          unstarted(why.replace(/\.+$/u, ""));
          throw new StageStopped(gateNotRunSays(why));
        }
      }
      if (this.closed) throw new ChainStop("the daemon closed");
      if (turn === null || stopped()) {
        unstarted(GATE_STOPPED_BEFORE_START);
        throw new StageStopped(stoppedSays("gate", round, GATE_STOPPED_BEFORE_START));
      }
      const { command } = owed;
      const listing = this.store.workItem(item.id)?.item.chain;
      if (!listing) throw new ChainStop("the daemon no longer keeps the work item");
      this.dropGateOutput(item.id);
      const startedAt = now();
      const started = startGate({ command, cwd: worktree, env, outputChars: this.options.gateOutputChars });
      const memory = watchMemory(started.pid);
      gate.process = started;
      gate.limit = setTimeout(() => void this.stopGate(item.id, "limit", "the command reached its time limit and was stopped"), this.options.gateLimitMs ?? GATE_LIMIT_MS);
      const run: GateRun = { command: cutText(command), exitCode: null, output: false };
      // The stage holds the id of the shell that leads the command's process group, which the next daemon reads where this one ends before the command does (`resumeCut`).
      const working: ChainStage = { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: run, ...(started.pid === undefined ? {} : { pid: started.pid }) };
      // The stage that waited becomes the one that runs, and a gate whose turn came at once is listed as it starts.
      this.chainSet(item.id, { ...listing, says: withGateInput(runningSays("gate", round), standing.gateInputUnread), stages: listed === undefined ? [...listing.stages, working].slice(-CHAIN_STAGES_KEPT) : listing.stages.map((stage) => (stage === listed ? working : stage)) });
      // The command's process has exited before anything else of the chain happens in the worktree.
      const end = await started.ended;
      const ran = this.giver.ran(asked, turn, { exitCode: end.exitCode, peakMemory: memory.stop() });
      clearTimeout(gate.limit);
      this.gates.delete(item.id);
      const endedAt = now();
      const enter = (state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): void => this.ledger.add({ workItemId: item.id, repo: repository.folder, branch: item.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round }, startedAt, endedAt, state, stopped, usage: null, account: null, model: null, head: owed.head, session: null, given: null });
      if (this.closed) {
        enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      const output = this.keepGateOutput(item.id, end.output);
      let failure: string | null = null;
      // A first run that ended with a code or a signal while the machine was over its load runs once more, named by this sentence.
      const ended = earlier === null && ran.over ? endedWith(end, gate.stopped !== null) : null;
      const again = ended === null ? null : earlierRunSays({ commit: owed.head, ended, load: turn.load, cores: this.options.cores ?? null, beside: ran.beside });
      // A command that was stopped did not pass, whatever it exited with: one that takes the signal can exit with 0.
      if (gate.stopped !== null) failure = gate.stopped.why;
      else if (end.error !== null) failure = `the command did not start: ${end.error}`;
      else if (end.signal !== null) failure = `the signal ${end.signal} ended the command`;
      else if (end.exitCode !== 0) failure = `the command exited with code ${String(end.exitCode)}`;
      else {
        try {
          await recordGate(place, { head: owed.head, base: owed.base, earlier }, this.turnOf(item));
        } catch (error) {
          if (this.closed) throw error;
          failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
        }
      }
      const done: ChainStage = { ...withoutPid(working), state: failure === null ? "finished" : "failed", failure, endedAt, gate: { ...run, exitCode: end.exitCode, output } };
      enter(done.state === "finished" ? "finished" : "failed", gate.stopped?.by ?? null);
      const chain = this.store.workItem(item.id)?.item.chain;
      if (chain) this.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? done : stage)) });
      return failure === null ? null : { failure, again };
    } finally {
      turn?.end();
      if (this.gates.get(item.id) === gate) this.gates.delete(item.id);
    }
  }

  /**
   * Runs the pull request stage at the step `cleared` where it is owed
   * (`chain.ts#pullRequestOwed`): the `Destination` row of the work item's
   * `routing.md` at the branch's head, and the pull request the daemon
   * stores, decide it. Where no stage is owed it gives the sentence of the
   * open pull request that already carries the head, and null where the
   * routing sends the work to none or the stored one is not open; otherwise
   * it gives the chain's sentence once the stage ended well. It is no session, so it
   * starts through no adapter, and it is listed with the chain as its newest
   * stage, in the form of `runGate`.
   *
   * The stage reads the records the head commit holds (`github.ts#bodyRecords`),
   * composes the inspection sheet from what those records say for it and the
   * ledger's entries of the work item as they stand then, as `readBackRecords`
   * and `readLedger` give them to the window (`../shared/inspection-sheet`), pushes
   * that head commit, by its id, to the branch on the remote
   * `github.ts#pushTarget` names with the person's git and writes the
   * branch's upstream, then asks the person's `gh` for the branch's open pull
   * requests. Where it lists one, the stage replaces that body's inspection
   * section and its back's section, putting the back's after the inspection
   * section where
   * the body holds none, and sends the body with `gh pr edit`; where it lists
   * none, it opens one with `gh pr create`, ready, with the work item's
   * title, its base and the body `github.ts#pullRequestBody` composes. It then reads the pull request
   * with `gh pr view` and stores it with the work item. `gh` is the
   * `DaemonOptions` one, or the one on the `PATH` of the broad gate's
   * environment, and runs with that environment, no prompt and no colour.
   * The body's file stands in the run folder, or in the system's temporary
   * folder for a daemon given none, and is removed when the stage ends. The
   * stage commits nothing and writes no file in the worktree, since a commit
   * after the cleared one that is no closing record would lapse the
   * inspection.
   *
   * The stage fails where no `gh` is found, where the worktree's head moved
   * after the records were read, where a commit of the branch adds or
   * changes a path the repository's ignore rules ignore
   * (`worktrees.ts#ignoredSent`), with `chain.ts#ignoredSentSays` and no
   * push, where no remote can be told
   * (`github.ts#pushTarget`), where `inspection.md` holds no verdict block at
   * the head, where the push, the writing of the upstream or a call of `gh` fails or passes its time
   * limit, where an answer of `gh` does not read, where `gh` lists more than
   * one open pull request of the branch, and where the body it lists holds
   * the markers of either section otherwise than once each. It then throws a `StageStopped`
   * with the chain's sentence, and the stored pull request is as it was. A
   * daemon that closed meanwhile stores nothing.
   */
  private async runPullRequest(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "cleared" }>, base: ChainBase): Promise<string | null> {
    const { item } = held;
    const { worktree, title } = item;
    const branch = chainBranch(item);
    const routing = await fileAt(worktree, standing.head, relative(worktree, join(directory, ROUTING_FILE)));
    const destination = routeRows(routing ?? "")?.destination ?? null;
    if (!pullRequestOwed(destination, item.pullRequest, standing.head)) {
      // An open pull request that already carries the head: the chain says that it is open.
      return destination === OPEN_PULL_REQUEST && item.pullRequest?.state === "open" ? pullRequestOpenSays(item.pullRequest.number) : null;
    }
    const env = await this.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted or lost its folder while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    const now = this.options.now ?? Date.now;
    const working: ChainStage = { kind: "pull-request", round: step.round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: null };
    this.chainSet(item.id, { ...before, says: runningSays("pull-request", step.round), stages: [...before.stages, working].slice(-CHAIN_STAGES_KEPT) });
    let body: { file: string; remove: () => void } | undefined;
    let failure: string | null = null;
    let says = "";
    try {
      const cli = this.githubCli(env, worktree, "open the pull request");
      const head = await worktreeHead(worktree);
      if (head !== standing.head) throw new Error(`the worktree's head moved from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)} while Owlery read the records`);
      // A file the ignore rules ignore that a commit of the branch carries, such as a `.env` added with `--force`, is never sent.
      const sent = await ignoredSent(worktree, base.reads, head);
      if (sent.length > 0) throw new Error(ignoredSentSays(sent.join(", ")).replace(/^The/u, "the"));
      const target = await pushTarget(worktree, base.branch);
      const records = await bodyRecords(worktree, head, relative(worktree, directory));
      // The stage runs at an inspection that holds at the head, so no commit lapsed it, and the reader is handed no inspection: the body names no commit that lapsed an inspection.
      const { entries, unread } = this.ledger.read(item.id, item.createdAt);
      const back = composeBack(await backRecords(worktree, directory, head, null), entries, unread);
      const named = await pullRequestTitle(worktree, title, base.commit, head);
      await pushBranch(cli, target.remote, branch, head);
      const listed = await openPullRequests(cli, branch);
      if (listed.length > 1) throw new Error(`the branch has the open pull requests ${listed.map(({ number }) => `#${String(number)}`).join(", ")}, and Owlery opens or updates one`);
      body = this.pullRequestBodyFile(item.id);
      const [open] = listed;
      let url: string;
      if (open === undefined) {
        writeFileSync(body.file, pullRequestBody(records, back), { mode: 0o600 });
        url = await createPullRequest(cli, { branch, base: target.base, title: named, bodyFile: body.file });
      } else {
        let text: string;
        try {
          text = withBackSection(withInspectionSection(open.body, inspectionSection(records)), back, records.directory);
        } catch (error) {
          throw new Error((error instanceof Error ? error.message : String(error)).replace(/^the body/u, `the body of pull request #${String(open.number)}`));
        }
        writeFileSync(body.file, text, { mode: 0o600 });
        await editPullRequest(cli, open.url, body.file);
        url = open.url;
      }
      const { inspected: _, ...viewed } = await viewPullRequest(cli, url);
      const pullRequest: PullRequest = { ...viewed, pushed: head, readAt: now(), failure: null };
      if (this.closed) throw new ChainStop("the daemon closed");
      this.store.setWorkItem(item.id, { pullRequest });
      // GitHub lists the checks a push starts some seconds after it, so the watch reads the pull request again after the shorter wait, whatever this read gave.
      this.pullRequestDue.set(item.id, Date.now() + (this.options.prPollMs ?? PR_POLL_MS));
      says = open === undefined ? pullRequestOpenSays(viewed.number) : pullRequestCarriesSays(viewed.number, step.at);
    } catch (error) {
      if (this.closed) throw new ChainStop("the daemon closed");
      failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
    } finally {
      body?.remove();
    }
    const ended: ChainStage = { ...working, state: failure === null ? "finished" : "failed", failure, endedAt: now() };
    const chain = this.store.workItem(item.id)?.item.chain;
    if (chain) this.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? ended : stage)) });
    if (failure !== null) throw new StageStopped(stoppedSays("pull-request", step.round, failure));
    return says;
  }

  /**
   * What a crafter's stage runs the command of `Tests reading paths` with
   * (`stage-records.ts#Lists`): the command in the worktree, with the
   * environment a broad gate's command runs with (`commandEnvironment`), and
   * no turn on the machine. Nothing starts once the daemon has closed: the
   * stage then fails with the daemon's close. A close during the listing
   * ends it through the close's end of the commands it started
   * (`gate.ts#runListing`), which the close waits for through the chain's
   * run, and the stage then fails with the close too, so no session starts
   * after it (`close`).
   */
  private listing(): Lists {
    return async (command, paths, worktree) => {
      const env = await this.commandEnvironment();
      if (this.closed) throw new ChainStop("the daemon closed");
      const listed = await runListing({ command, paths, cwd: worktree, env, ended: this.ending.signal });
      if (this.closed) throw new ChainStop("the daemon closed");
      return listed;
    };
  }

  /** The environment a broad gate's command, the person's `gh` and the push run with: the `gateEnv` option, or a pane's with the `PATH` of the person's interactive login shell, which is asked once in the daemon's life (`gate.ts#gateEnvironment`). */
  private async commandEnvironment(): Promise<Record<string, string>> {
    return this.options.gateEnv ?? gateEnvironment(process.env, await (this.gatePath ??= loginPath(process.env)));
  }

  /** The person's `gh` in a folder, run with the environment given: the `gh` option, or the first `gh` on that environment's `PATH`. It throws, with the second half of a sentence that says what Owlery cannot do without it, where none stands there. */
  private githubCli(env: Record<string, string>, worktree: string, does: "open the pull request" | "read the pull request" | "list the issues" | "search the issues" | "read the issue"): GitHubCli {
    const found = this.options.gh ?? findOnPath("gh", env.PATH);
    if (found === null) throw new Error(`no gh stands on the PATH of the login shell, so Owlery cannot ${does}; GitHub's CLI is at https://cli.github.com`);
    return { gh: typeof found === "string" ? [found] : found, env: ghEnvironment(env), cwd: worktree, limitMs: this.options.githubLimitMs ?? GITHUB_LIMIT_MS };
  }

  /** The person's `gh` in a work item's worktree as the watch asks it (`githubCli`), whose calls the daemon's close ends (`close`). */
  private watchCli(env: Record<string, string>, worktree: string): GitHubCli {
    return { ...this.githubCli(env, worktree, "read the pull request"), ended: this.ending.signal };
  }

  /** The file a pull request's body is written to for `gh`, readable by the user alone, with what removes it: in the run folder, or in a folder of its own in the system's temporary folder for a daemon given no run folder. */
  private pullRequestBodyFile(workItemId: number): { file: string; remove: () => void } {
    const { runDir } = this.options;
    if (runDir !== undefined) {
      const file = join(runDir, `pull-request-${String(workItemId)}.md`);
      return { file, remove: () => rmSync(file, { force: true }) };
    }
    const folder = mkdtempSync(join(tmpdir(), "owlery-pull-request-"));
    return { file: join(folder, "body.md"), remove: () => rmSync(folder, { recursive: true, force: true }) };
  }

  /**
   * Ends the command of the broad gate that runs for a work item: it
   * signals the command's process group and kills it where the command has
   * not exited after the wait (`gate.ts#startGate`). The gate's stage then
   * fails with `why`, the first one given where two stops arrive, and its
   * entry of the ledger says what stopped it. A gate whose command has not
   * started yet, as one that waits for its turn on the machine, has its ask
   * ended, and its stage fails with `GATE_STOPPED_BEFORE_START`. It gives
   * the promise of the command's end, at once where no command started, and
   * nothing where no gate of the work item asked for its turn.
   */
  private stopGate(workItemId: number, by: "limit" | "request" | "daemon", why: string): Promise<void> | undefined {
    const gate = this.gates.get(workItemId);
    if (gate === undefined) return undefined;
    gate.stopped ??= { by, why };
    if (gate.process === undefined) {
      gate.asking.abort();
      return Promise.resolve();
    }
    return gate.process.stop();
  }

  /** The file of the run folder that holds what a work item's newest broad gate printed, or nothing for a daemon given no run folder. */
  private gateOutputFile(workItemId: number): string | undefined {
    return this.options.runDir === undefined ? undefined : join(this.options.runDir, GATE_OUTPUT_FOLDER, `${String(workItemId)}.txt`);
  }

  /**
   * Keeps what a work item's broad gate printed, and gives whether a text
   * is kept: in its file of the run folder, readable by the user alone and
   * written whole, so a reader after the daemon's end finds it, and in
   * memory for a daemon given no run folder. A command that printed nothing
   * leaves nothing kept. A write that fails is logged, and nothing is kept.
   */
  private keepGateOutput(workItemId: number, text: string): boolean {
    if (text === "") return false;
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) {
      this.gateOutputs.set(workItemId, text);
      return true;
    }
    try {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeWholeFile(file, text);
      return true;
    } catch (error) {
      console.error(`the output of the broad gate of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  /** Removes what is kept of a work item's broad gate: before its next run starts, and where the work item leaves the lists or its id is given to a new one. */
  private dropGateOutput(workItemId: number): void {
    this.gateOutputs.delete(workItemId);
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return;
    try {
      rmSync(file, { force: true });
    } catch (error) {
      console.error(`the output of the broad gate of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What is kept of a work item's newest broad gate, or null where nothing is. */
  private gateOutput(workItemId: number): string | null {
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return this.gateOutputs.get(workItemId) ?? null;
    try {
      return readFileSync(file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the output of the broad gate of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** Sends every client the whole of the four lists, after one of them changed. */
  private broadcastInbox(): void {
    this.broadcast({ type: "inbox", ...this.lists() });
    // Every change of a pane's `alive` or `state` ends here.
    this.settleHold();
    this.agentsCounted();
    for (const ask of [...this.idleWaits]) ask();
  }

  /** The bundle's workflow as it stands, or null where the daemon was given no bundle or the loader refuses its files, which a launch then says (`adapters/claude.ts`). */
  private workflowNow(): Workflow | null {
    if (this.options.bundleDir === undefined) return null;
    try {
      return loadWorkflow(this.options.bundleDir);
    } catch {
      return null;
    }
  }

  /** The stages with the person's default of each and its workflow's model, as a client is sent them. */
  private stageModelsNow(): StageModels {
    return stageModelsOf(this.stageModels, this.workflowNow());
  }

  /** The work item's choice of a model for the stage, from the `Models` row of the routing in `directory` as the worktree's head holds it (`stage-models.ts#routedModels`), or null where it names none. It throws a `ModelsRowRefusal` with the row's sentence where the row does not read. */
  private async routedModel(worktree: string, directory: string, stage: StageName): Promise<ModelChoice | null> {
    return (await routedModels(worktree, directory, await worktreeHead(worktree))).get(stage) ?? null;
  }

  private keepAwakeNow(): KeepAwake {
    return { choice: this.keepAwake.get(), held: this.hold !== undefined };
  }

  private broadcastKeepAwake(): void {
    this.broadcast({ type: "keepAwake", keepAwake: this.keepAwakeNow() });
  }

  /** Reads the machine, the disk of the worktrees' folder among it, where the daemon was given a reader. */
  private readMachineNow(): void {
    this.reading = this.options.machine?.read(this.options.worktreesRoot ?? worktreesRoot(process.env));
  }

  /** The agents that run: the live panes of a kind that reports its state, and the headless sessions that are working. */
  private agentsRunning(): number {
    const reports = (kind: string): boolean => this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
    return [...this.sessions.values()].filter(({ info }) => info.alive && reports(info.kind)).length + [...this.headless.values()].filter(({ info }) => info.state === "working").length;
  }

  /** The measures of the agents' memory the proposal reads, in bytes. */
  private measuredBytes(): number[] {
    return (this.memory?.kilobytes() ?? []).map((kilobytes) => kilobytes * 1024);
  }

  /** The cap on agents: the one a person set, or else its proposal, and none where the daemon was given no reader. */
  private agentsCap(): number | null {
    const reading = this.reading;
    if (reading === undefined) return null;
    return this.limits.get().agents ?? agentsProposal(reading, this.measuredBytes()).proposed;
  }

  /** The limit on heavy commands that hold a turn at once: the one a person set, where it is no more than the cores, or else its proposal, and `NO_READING_LIMIT` where the daemon was given no reader. */
  private heavyLimit(): number {
    const reading = this.reading;
    if (reading === undefined) return NO_READING_LIMIT;
    return this.heavySet(reading) ?? heavyProposal(reading).proposed;
  }

  /** The limit on heavy commands a person set, or null where none is set or it is over the machine's cores, which reads as none. */
  private heavySet(reading: MachineReading): number | null {
    const set = this.limits.get().heavyCommands;
    return set !== null && set <= reading.cores ? set : null;
  }

  /** The name a repository's folder is shown by, its own or the last part of its folder, and the last part of the folder a heavy command ran in where no repository is named. */
  private repositoryName(repo: string | null, folder: string): string {
    const repository = repo === null ? undefined : this.store.repositories().find((stored) => stored.folder === repo);
    return repository?.name ?? basename(repo ?? folder);
  }

  /** The ids of the sessions that wait for the machine, in the order they start (`agent-queue.ts#queueOrder`). */
  private queueNow(): number[] {
    return queueOrder([...this.queued].map(([id, { rank, joined }]) => ({ id, rank, joined })));
  }

  /** Starts the sessions that wait for the machine, the first in the queue first, while the agents that run leave a place under the cap. A start drains nothing again. */
  private drainQueue(): void {
    const cap = this.agentsCap();
    if (this.draining || cap === null || this.closed) return;
    this.draining = true;
    try {
      for (;;) {
        const [next] = this.queueNow();
        const waiting = next === undefined ? undefined : this.queued.get(next);
        if (next === undefined || waiting === undefined || placesFree(this.agentsRunning(), cap) === 0) break;
        this.queued.delete(next);
        waiting.start();
      }
    } finally {
      this.draining = false;
    }
  }

  /**
   * Reads the resident memory of each agent's own process, with one call of
   * the reader for all of them: a live pane of a kind that reports its
   * state, by its process, and a working headless session whose adapter
   * handed over its process. The store forgets every agent that no longer
   * lives. Where no agent lives it reads nothing. The store keeps each agent's highest. Where
   * the measures changed, every client is told the machine, and a proposal
   * that rose starts the sessions that waited for it.
   */
  private async measureAgents(): Promise<void> {
    const reader = this.options.machine;
    const memory = this.memory;
    if (!reader || !memory) return;
    const reports = (kind: string): boolean => this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
    const agents = new Map<number, string>();
    for (const { info, terminal } of this.sessions.values()) if (info.alive && reports(info.kind)) agents.set(terminal.pid, `pane-${String(info.id)}`);
    for (const { info, run } of this.headless.values()) if (info.state === "working" && run?.pid !== undefined) agents.set(run.pid, `headless-${String(info.id)}`);
    // The agents that no longer live are forgotten before the early return, so the last one is forgotten once none lives.
    memory.keepLiving(new Set(agents.values()));
    if (agents.size === 0) return;
    let read: Map<number, number>;
    try {
      read = await reader.memoryOf([...agents.keys()]);
    } catch (error) {
      console.error(`the agents' memory was not read: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (this.closed) return;
    let changed = false;
    for (const [pid, kilobytes] of read) {
      const agent = agents.get(pid);
      if (agent === undefined || kilobytes <= 0) continue;
      try {
        if (memory.note(agent, kilobytes)) changed = true;
      } catch (error) {
        // The measure is held in memory whether or not it was written.
        changed = true;
        console.error(`the agents' memory was not written: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    if (!changed) return;
    this.broadcastMachine();
    this.agentsCounted();
  }

  /**
   * The machine as the daemon last read it, with each cap's proposal and the
   * value a person set, or nothing where the daemon was given no reader. A
   * worktree stands for each work item the daemon keeps, the archived among
   * them, whose folder an archive leaves in place.
   */
  private machineNow(): Machine | undefined {
    const reading = this.reading;
    if (reading === undefined) return undefined;
    const set = this.limits.get();
    const standing = this.store.workItems().length;
    const perWorktreeBytes = this.largestWorktree();
    return {
      reading,
      agents: { ...agentsProposal(reading, this.measuredBytes()), set: set.agents, running: this.agentsRunning(), queue: this.queueNow() },
      worktrees: { proposed: worktreesProposal(reading, standing, perWorktreeBytes), set: set.worktrees, standing, perWorktreeBytes, keepFreeBytes: KEEP_FREE_BYTES },
      panes: { proposed: panesProposal(reading), set: set.panes },
      heavy: { ...heavyProposal(reading), set: this.heavySet(reading), queue: this.turns.queue().map(({ folder, name, place, state, since }) => ({ workItemId: this.store.workItems().find(({ item }) => item.worktree === folder)?.item.id ?? null, folder, name, place, state, since })) },
      scrollback: { proposed: SCROLLBACK_DEFAULT, set: set.scrollback },
    };
  }

  /** The characters each pane's buffer keeps: `CHARS_PER_LINE` for each line of the scrollback a person set, or of its default. A daemon given no reader of the machine keeps the default. */
  private outputLimit(): number {
    return CHARS_PER_LINE * (this.limits.get().scrollback ?? SCROLLBACK_DEFAULT);
  }

  private broadcastMachine(): void {
    const machine = this.machineNow();
    if (!machine) return;
    this.agentsTold = agentsKey(machine.agents.running, machine.agents.queue);
    this.broadcast({ type: "machine", machine });
  }

  /**
   * After the agents that run or wait may have changed: starts the sessions
   * the cap now has a place for, and tells every client the machine where the count of the agents that
   * run, or the queue, is not the one they were last told.
   */
  private agentsCounted(): void {
    if (this.reading === undefined) return;
    this.drainQueue();
    if (agentsKey(this.agentsRunning(), this.queueNow()) !== this.agentsTold) this.broadcastMachine();
  }

  /**
   * Starts the hold where the daemon wants the Mac awake and holds nothing,
   * and releases it where it holds and no longer wants to, and then tells
   * every client; it answers whether it did either. A hold that ends by
   * itself is told to every client too, and the next call that still wants
   * the Mac awake starts another. While a heavy command holds a turn the
   * hold holds the display too: a hold that stands is replaced by one that
   * holds the display, or by one that does not once the last heavy command
   * has ended, and the clients are told nothing of that, since the Mac
   * stays held. A daemon that closed, or was given no holder, holds nothing.
   */
  private settleHold(): boolean {
    const { holdAwake } = this.options;
    if (!holdAwake) return false;
    const choice = this.keepAwake.get();
    const heavy = this.turns.queue().some((queued) => queued.state === "running");
    const wanted = !this.closed && wantsAwake(choice, this.sessionList(), this.headlessList(), this.chains.size > 0, heavy);
    // A held Mac holds its display too while a heavy command holds a turn: a case that waits on what a page draws fails on a display that sleeps.
    const display = wanted && heavy;
    const held = this.hold !== undefined;
    if (wanted === held && (!wanted || display === this.holdsDisplay)) return false;
    if (this.hold) {
      this.hold.release();
      this.hold = undefined;
    }
    if (wanted) {
      let over = false;
      let standing: { release(): void } | undefined;
      const hold = holdAwake(() => {
        over = true;
        // A hold lost before the holder returned never stood, and one the daemon released is no longer the daemon's.
        if (standing === undefined || this.hold !== standing) return;
        this.hold = undefined;
        this.broadcastKeepAwake();
      }, display);
      // No client is told of a hold that never stood.
      if (over) {
        if (held) this.broadcastKeepAwake();
        return held;
      }
      standing = hold;
      this.hold = hold;
      this.holdsDisplay = display;
    }
    if (held === (this.hold !== undefined)) return false;
    this.broadcastKeepAwake();
    return true;
  }

  /**
   * Arranges the next read of the work items' new commits, an interval after
   * the last one where none is arranged yet. The reads follow one another
   * while a client is connected, and the hello of the next client to connect
   * starts them again.
   */
  private scheduleCommitRead(): void {
    if (this.closed || this.commitTimer !== undefined || this.readingCommits) return;
    const interval = this.options.commitPollMs ?? 3000;
    const wait = Math.max(0, this.commitsReadAt + interval - Date.now());
    this.commitTimer = setTimeout(() => {
      this.commitTimer = undefined;
      // Nobody reads the counts while no client is connected.
      if (this.clients.size === 0) return;
      void this.readCommitsNow();
    }, wait);
  }

  /**
   * Arranges the watch's next turn, at the earliest time one of the pull
   * requests a turn would read now is due (`watchedNow`), in place of the turn
   * arranged before, where no turn is under way. While a client is connected
   * the turns read every watched work item. While none is they read only the
   * work items that owe a merge, which the person delegated in order to walk
   * away, and a turn that comes with none of those reads nothing and arranges
   * no other: the hello of the next client to connect starts the turns again.
   * The daemon arranges a turn once it listens, so a merge owed is read
   * before any client connects. A daemon that closed arranges none, and
   * nothing the watch does holds the daemon or the Mac. What waits for the
   * next turn (`turnWaits`) is settled once that turn has ended, and at once
   * where no pull request is read.
   */
  private scheduleWatch(): void {
    if (this.closed || this.watching) return;
    clearTimeout(this.watchTimer);
    this.watchTimer = undefined;
    const watched = this.watchedNow();
    if (watched.length === 0) {
      for (const end of this.turnWaits.splice(0)) end();
      return;
    }
    const next = Math.min(...watched.map(({ item }) => this.pullRequestDue.get(item.id) ?? 0));
    this.watchTimer = setTimeout(() => {
      this.watchTimer = undefined;
      if (this.closed) return;
      const waits = this.turnWaits.splice(0);
      const due = this.watchedNow().filter(({ item }) => (this.pullRequestDue.get(item.id) ?? 0) <= Date.now());
      const turn = Promise.all(due.map((held) => this.readPullRequest(held))).then((changed) => {
        if (changed.includes(true)) this.broadcastInbox();
      });
      this.watching = turn.finally(() => {
        this.watching = undefined;
        for (const end of waits) end();
        this.scheduleWatch();
      });
    }, Math.max(0, next - Date.now()));
  }

  /**
   * Whether a work item owes Owlery a merge, as the watch reads it whether or
   * not a client is connected: its stored route's destination is the merge,
   * or the last read of its branch found a routing whose `Merge` row answers
   * `Owlery` (`WorkItem.route`). Whether the merge is made is
   * `chain.ts#mergeOwed`'s, read at each read of the pull request, which
   * holds a routing's `Owlery` where the stored route is not the merge and
   * says so on the pull request.
   */
  private owesMerge(item: Held["item"]): boolean {
    return item.route?.destination === "merge" || this.branches.get(item.id)?.route?.destination === "merge";
  }

  /**
   * The work items the watch reads: each that is not archived and whose
   * chain does not run, since its pull request stage stores a newer pull
   * request, and whose stored pull request is open, or which owes a merge
   * (`owesMerge`), has a branch and stores no pull request, as one whose pull
   * request a pane's session opened, whose open pull request the watch then
   * looks for (`findPullRequest`).
   */
  private watched(): Held[] {
    return this.store.workItems().filter(({ item }) => item.archivedAt === null && !this.chains.has(item.id) && (item.pullRequest?.state === "open" || (item.pullRequest === null && item.branch !== null && this.owesMerge(item))));
  }

  /** The watched work items a turn reads now: every one while a client is connected, and only those that owe a merge while none is. */
  private watchedNow(): Held[] {
    const watched = this.watched();
    return this.clients.size > 0 ? watched : watched.filter(({ item }) => this.owesMerge(item));
  }

  /**
   * Reads a work item's open pull request again from GitHub, with one call
   * of the person's `gh` (`github.ts#viewPullRequest`), and stores what it
   * gives with the commit the stage pushed. Where the work item owes a merge
   * (`owesMerge`), the read then merges it where `chain.ts#mergeOwed` owes
   * the merge (`mergeRead`), and stores why it did not where it did not. The
   * next read is due after
   * `prPollMs` while the checks are pending or GitHub's head is not the
   * pushed commit, and after `prRestPollMs` otherwise. Where the call fails
   * or its answer does not read, the stored pull request keeps what the
   * last read gave, its `failure` holds the sentence that says why, and the
   * next read is due after `prRestPollMs`. Where `readOutside` made every
   * pull request due while `gh` was asked, the next read stays due now. A
   * work item that left the watch while `gh` was asked, or whose pull
   * request the stage replaced, keeps what it holds. A work item that stores
   * no pull request is looked for instead (`findPullRequest`). It answers
   * whether the stored pull request changed in more than the time of its
   * read.
   */
  private async readPullRequest(held: Held): Promise<boolean> {
    const { item } = held;
    const before = item.pullRequest;
    if (before === null) return this.findPullRequest(held);
    const asks = this.pullRequestAsks;
    const now = this.options.now ?? Date.now;
    let read: PullRequest;
    let wait: number;
    try {
      const cli = this.watchCli(await this.commandEnvironment(), item.worktree);
      const viewed = await viewPullRequest(cli, before.url);
      // Why the merge was held is read again at each read, and stands only where this read gives it again. Whether the inspection succeeded is the merge's to read, and is not stored.
      const { held: _, ...kept } = before;
      const { inspected: __, ...shown } = viewed;
      read = { ...kept, ...shown, readAt: now(), failure: null };
      if (this.owesMerge(item)) read = await this.mergeRead(held, read, viewed, cli);
      wait = read.checks === "pending" || read.head !== read.pushed ? (this.options.prPollMs ?? PR_POLL_MS) : (this.options.prRestPollMs ?? PR_REST_POLL_MS);
    } catch (error) {
      read = { ...before, failure: (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "") };
      wait = this.options.prRestPollMs ?? PR_REST_POLL_MS;
    }
    if (this.closed || !this.watched().some((held) => held.item.id === item.id && held.item.pullRequest === before)) return false;
    // A hello or a `readLists` that came while gh was asked made the pull request due after this read began, so it stays due.
    if (asks === this.pullRequestAsks) this.pullRequestDue.set(item.id, Date.now() + wait);
    this.store.setWorkItem(item.id, { pullRequest: read });
    return JSON.stringify({ ...read, readAt: 0 }) !== JSON.stringify({ ...before, readAt: 0 });
  }

  /**
   * Merges a pull request the watch just read (`viewed`, which `read` holds
   * as the store keeps it) where `chain.ts#mergeOwed` owes the merge, and
   * gives the pull request to store. It reads from git the branch's head,
   * the work item's `routing.md` at that head and the inspection there
   * (`inspectionOf`), and from GitHub the repository's default branch and
   * merge method (`github.ts#repositoryFacts`), only where that routing
   * delegates the merge, and gives `mergeOwed` the person's own answer in the
   * form, the stored route, beside it, the heavy decisions the person has not
   * read and the steps left (`unreadOf`), counting as left too each step the
   * worktree's record holds taken and the record at that head does not, as
   * while the commit of a "Mark taken" is still being made
   * (`decision-record.ts#owedWords`), with the base the person chose, the
   * work item's stored base as GitHub names it (`github.ts#pushTarget`),
   * which git reads in the worktree only where the person chose the merge.
   * Where the merge is owed it calls
   * `gh pr merge` with the method and `--match-head-commit` at that head
   * (`github.ts#mergePullRequest`), and reads the pull request again where
   * the merge went through. A merge asked once at a head with the checks GitHub
   * listed is not asked again until the head or the checks change, whether
   * it went through or not (`mergeAsks`). The pull request given holds in
   * `held` why the merge was not owed, or why the call did not go through,
   * and holds none where nothing was asked of Owlery. A read of git that
   * fails is logged, and the pull request is not merged, as where
   * `pushTarget` names no remote.
   */
  private async mergeRead({ repository, item }: Held, read: PullRequest, viewed: Viewed, cli: GitHubCli): Promise<PullRequest> {
    if (item.branch === null || viewed.state !== "open") return read;
    let head: string | null;
    let owed: ReturnType<typeof mergeOwed>;
    try {
      head = await branchHead(repository.folder, item.branch);
      const directory = workItemDirectory(item.worktree, item.branch);
      if (head === null || directory === null) return read;
      const rows = routeRows((await fileAt(item.worktree, head, join(relative(item.worktree, directory), ROUTING_FILE))) ?? "");
      if (rows === null || rows.merge !== "Owlery") return read;
      const chosen = item.route?.destination === "merge";
      const [inspection, facts, chosenBase, committed] = await Promise.all([this.inspectionOf(item, head), repositoryFacts(cli).catch(() => null), chosen ? pushTarget(item.worktree, item.baseBranch).then(({ base }) => base) : null, fileAt(item.worktree, head, join(relative(item.worktree, directory), RECORD_FILE))]);
      // A step the person marked taken that the record at the head does not hold taken still holds the merge: its commit is still owed, and owes the inspection again (`chain.ts#stepOwed`), so no merge goes out at the head before it.
      const text = this.recordText({ repository, item });
      const unread = this.unreadOf(item.id);
      const marked = text === null ? 0 : owedWords(committed, text).taken.length;
      owed = mergeOwed({ merge: rows.merge, destination: rows.destination, chosen, chosenBase, pullRequest: viewed, head, inspection, personMerges: this.personMergesOf(repository.folder), facts, unread: { heavy: unread.heavy, steps: unread.steps + marked } });
    } catch (error) {
      console.error(`the merge of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return read;
    }
    if (!owed.owed) return owed.why === null ? read : { ...read, held: owed.why };
    const asked = JSON.stringify([head, viewed.list, viewed.listCount]);
    const earlier = this.mergeAsks.get(item.id);
    if (earlier?.asked === asked) return earlier.held === null ? read : { ...read, held: earlier.held };
    try {
      await mergePullRequest(cli, viewed.url, owed.method, head);
    } catch (error) {
      const why = `Owlery's merge did not go through: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`;
      this.mergeAsks.set(item.id, { asked, held: why });
      return { ...read, held: why };
    }
    this.mergeAsks.set(item.id, { asked, held: null });
    try {
      const { inspected: _, ...merged } = await viewPullRequest(cli, viewed.url);
      return { ...read, ...merged };
    } catch {
      // The next read of the watch reads the merged pull request.
      return read;
    }
  }

  /**
   * What of a work item's record the person has still to read or take before
   * a merge Owlery makes, as the daemon last read the record in the
   * worktree: how many heavy decisions stand `decided` that the person's
   * last look (`last-look.ts`) does not hold for the work item, told by
   * their ids, and how many steps stand `left`. Where no look is recorded the
   * person has read none.
   */
  private unreadOf(workItemId: number): { heavy: number; steps: number } {
    const read = this.recordsRead.get(workItemId);
    const looked = this.lastLook.get()?.workItems.find((each) => each.id === workItemId);
    const seen = new Set((looked?.decisions ?? []).map((decision) => decision.id));
    return {
      heavy: (read?.decisions ?? []).filter((decision) => decision.state === "decided" && (decision.heavy ?? null) !== null && !seen.has(decision.id)).length,
      steps: (read?.steps ?? []).filter((step) => step.state === "left").length,
    };
  }

  /**
   * Looks for the open pull request of a work item that owes a merge and
   * stores none, as one a pane's session opened, through one `gh pr list`
   * of its branch (`github.ts#openPullRequests`). Where it lists one, the
   * watch reads it (`github.ts#viewPullRequest`), merges it where the merge
   * is owed (`mergeRead`), and stores it with its head as the commit pushed.
   * Where it lists none or more than one, or a call fails, which the log
   * says, nothing is stored and the next look is due after `prRestPollMs`.
   * It answers whether a pull request was stored.
   */
  private async findPullRequest(held: Held): Promise<boolean> {
    const { item } = held;
    const asks = this.pullRequestAsks;
    const now = this.options.now ?? Date.now;
    let found: PullRequest | null = null;
    try {
      if (item.branch === null) return false;
      const cli = this.watchCli(await this.commandEnvironment(), item.worktree);
      const listed = await openPullRequests(cli, item.branch);
      const [only] = listed;
      if (listed.length === 1 && only !== undefined) {
        const viewed = await viewPullRequest(cli, only.url);
        const { inspected: _, ...shown } = viewed;
        found = await this.mergeRead(held, { ...shown, pushed: viewed.head, readAt: now(), failure: null }, viewed, cli);
      }
    } catch (error) {
      console.error(`the pull request of work item ${String(item.id)} was not looked for: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (this.closed || !this.watched().some((watched) => watched.item.id === item.id && watched.item.pullRequest === null)) return false;
    const wait = found?.checks === "pending" ? (this.options.prPollMs ?? PR_POLL_MS) : (this.options.prRestPollMs ?? PR_REST_POLL_MS);
    if (asks === this.pullRequestAsks) this.pullRequestDue.set(item.id, Date.now() + wait);
    if (found === null) return false;
    this.store.setWorkItem(item.id, { pullRequest: found });
    return true;
  }

  /** Reads the counts now, or gives the read under way: one read runs at a time. */
  private readCommitsNow(): Promise<void> {
    if (this.readingCommits) return this.readingCommits;
    this.commitsReadAt = Date.now();
    const reading = this.readCommits().finally(() => {
      this.readingCommits = undefined;
      this.scheduleCommitRead();
    });
    this.readingCommits = reading;
    return reading;
  }

  /**
   * Reads from git the new commits of each work item that is not archived,
   * from its worktree its record of decisions and questions and what its
   * records say of its chain, and from each
   * repository's working tree what it holds of the records place, then
   * which words of the person's each record owes (`readOwedAt`), and tells
   * every client where a count changed, a branch's head moved, a record
   * reads otherwise, a repository's records place is another or what a
   * work item's owed words wait for changed. An archived
   * work item keeps what was last read of its branch and of its record. The
   * records are read first and without a wait, so a `ready` that goes out
   * before git has answered still carries them.
   */
  private async readCommits(): Promise<void> {
    const open = this.store.workItems().filter(({ item }) => item.archivedAt === null);
    // Every record is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const recorded = open.map((held) => this.readRecord(held));
    this.flushTimes();
    // The branches of one repository's work items are read together, by one process where git can (`worktrees.ts#readBranches`).
    const reads = new Map<Held, BranchReadOf>();
    const byRepository = new Map<string, { held: Held; asked: BranchAsk }[]>();
    for (const held of open) {
      const { baseCommit, branch, baseBranch } = held.item;
      // What was asked is kept beside the answer, since a rename can give the work item another branch before the answer comes.
      if (baseCommit !== null && branch !== null) byRepository.set(held.repository.folder, [...(byRepository.get(held.repository.folder) ?? []), { held, asked: { branch, baseCommit, baseBranch } }]);
    }
    await Promise.all(
      [...byRepository].map(async ([repo, asks]) => {
        const read = await readBranches(repo, asks.map(({ asked }) => asked));
        asks.forEach(({ held, asked }, at) => reads.set(held, { asked, read: read[at]! }));
      }),
    );
    const moved = [...recorded, ...(await Promise.all(open.map((held) => this.readBranch(held, reads.get(held)))))];
    // Every repository is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const placed = this.store.repositories().map((repository) => this.readRecords(repository));
    const owing = await Promise.all(open.map((held) => this.readOwedAt(held)));
    if (moved.includes(true) || placed.includes(true) || owing.includes(true)) this.broadcastInbox();
  }

  /**
   * Reads one work item's new commits from git, and answers whether a count
   * changed or its branch's head moved. How far a branch is ahead of its
   * base branch and behind it is counted at every read, since the base moves
   * by itself, and a base that moved while the head stayed is a change. The
   * commits, the changed files, the inspection the head holds
   * (`inspection-state.ts#workItemInspection`), the commits its records name, read after the inspection since the commit that lapsed it is among them (`marksOf`), the route its routing names (`inspection-state.ts#routeAt`) and the work it took from another work item's branch before its base held it (`tookOf`) are read only where the head is another
   * commit than the one they were last read at, and so once for each branch
   * after the daemon starts. The inspection is kept in memory alone, and the copy a
   * look keeps of the lists is never read for it: a daemon that starts reads
   * it again from git. A work item with no branch yet is read at the commit
   * its worktree's `HEAD` stands at, as its branch's head would be, and its
   * head holds no inspection, since no routing names its directory. Where that
   * `HEAD` names a branch or holds a commit made in the worktree, the work
   * item is then given its branch (`branchUp`). A work item with a branch is
   * read through `worktrees.ts#readBranches`, and `given` is what a read of
   * its repository's branches already asked and gave of it.
   */
  private async readBranch({ repository, item }: Held, given?: BranchReadOf): Promise<boolean> {
    // A work item from before the base commit was recorded has nothing to count from.
    const { baseCommit, branch } = given?.asked ?? item;
    if (baseCommit === null) return false;
    let changed = false;
    const repo = repository.folder;
    let count: number | null;
    let head: string | null;
    let distance: BranchRead["distance"] = null;
    if (branch === null) {
      // A work item with no branch yet is read at its worktree's `HEAD`, which is where its work is.
      [count, head] = await headCounts(repo, item.worktree, baseCommit);
    } else {
      ({ count, head, distance } = given?.read ?? (await readBranches(repo, [{ branch, baseCommit, baseBranch: item.baseBranch }]))[0]!);
    }
    // A rename takes the old name away before the store holds the new one, and a read in between finds no branch. It is dropped, and the next read is of the new name.
    if (this.renaming.has(item.id) || item.branch !== branch) return false;
    // A `HEAD` at the base commit can still name a branch the worktree took up, so `headStands` is asked there too.
    if (branch === null && head !== null && (await headStands(item.worktree, baseCommit)) !== null) this.branchUp(item.id);
    if (count !== (this.commitCounts.get(item.id) ?? null)) {
      this.commitCounts.set(item.id, count);
      changed = true;
    }
    if (branch === null) distance = item.baseBranch === null || head === null ? null : await baseDistance(repo, item.baseBranch, head);
    const known = this.aheadCounts.get(item.id) ?? null;
    if (distance?.ahead !== known?.ahead || distance?.behind !== known?.behind) {
      this.aheadCounts.set(item.id, distance);
      changed = true;
    }
    if (head === (this.branches.get(item.id)?.head ?? null)) return changed;
    if (head === null) {
      // The branch is gone, and what was read of it with it.
      this.branches.delete(item.id);
      return true;
    }
    // Read at the commit and not at the branch, so what is kept is what that head holds though the branch moves meanwhile.
    const inspected = this.inspectionOf(item, head);
    const [commits, changes, inspection, marks, { route, reviewed }, took] = await Promise.all([branchCommits(repo, baseCommit, head), branchChanges(repo, baseCommit, head), inspected, inspected.then((read) => this.marksOf(item, head, read)), this.routeOf(item, head), this.tookOf(item, baseCommit, head, item.baseBranch !== null && distance !== null)]);
    this.branches.set(item.id, { head, commits, changes, inspection, marks, route, reviewed, took });
    return true;
  }

  /**
   * Gives a work item with no branch yet the branch its worktree holds for
   * one (`worktrees.ts#headStands`), on `this.changing`, behind the
   * creations, the renames of a branch and the deletes, so a rename and a
   * read never both make one: the branch the worktree's `HEAD` names, taken
   * up as one Owlery did not make, and otherwise a branch Owlery makes at the
   * commit made there (`worktrees.ts#makeBranch`), named from the work item's
   * title as `worktrees.ts#branchName` names it, with the worktree then on
   * it. What the worktree holds is read again in that turn, and nothing is
   * done where the daemon has closed, or the work item is gone, is archived,
   * since git is read for no archived work item, or has a branch by then, as
   * a rename that waited ahead of the turn gives it.
   * Where git refuses, for a rebase under way or any other reason, nothing
   * is stored, the log says why, and the next read tries again. Every client
   * is told of the branch.
   */
  private branchUp(workItemId: number): void {
    const up = async (): Promise<void> => {
      try {
        const held = this.store.workItem(workItemId);
        if (this.closed || !held || held.item.archivedAt !== null || held.item.branch !== null) return;
        const { worktree, title } = held.item;
        const stands = await headStands(worktree, held.item.baseCommit);
        if (stands === null) return;
        const taken = "branch" in stands;
        const branch = taken ? stands.branch : await branchName(held.repository.folder, title, worktree);
        if (!taken) await makeBranch(worktree, branch);
        if (this.store.setWorkItem(workItemId, { branch, ownsBranch: !taken })) this.broadcastInbox();
      } catch (error) {
        console.error(`the branch of work item ${String(workItemId)} was not made: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    void this.queueChange(up);
  }

  /** The inspection a head of the work item's branch holds, its sentence cut at `STATE_TEXT_CHARS`, since a sentence that quotes a line the reader refuses can be long. Null where it holds none and where git could not say, which the log then says. */
  private async inspectionOf(item: Held["item"], head: string): Promise<Inspection | null> {
    try {
      const inspection = await workItemInspection(item, head);
      return inspection?.why ? { ...inspection, why: cutText(inspection.why) } : inspection;
    } catch (error) {
      console.error(`the inspection of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** The commits the records at a head of the work item's branch name, read with the inspection the daemon read at that head (`inspection-sheet-records.ts#commitMarks`), in the work item's own directory, the one `decision-record.ts#workItemDirectory` finds for the branch in its worktree. None where the worktree holds no such directory, and where git could not say, which the log then says. */
  private async marksOf(item: Held["item"], head: string, inspection: Inspection | null): Promise<CommitMark[]> {
    try {
      const directory = workItemDirectory(item.worktree, item.branch);
      return directory === null ? [] : await commitMarks(item.worktree, directory, head, inspection);
    } catch (error) {
      console.error(`the commits the records of work item ${String(item.id)} name were not read: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * The other work item's commit a head of the work item's branch took before
   * its base held it (`worktrees.ts#takenWork`), with the sentence the line
   * says of it (`chain.ts#takenWorkSays`): read against the base commit and,
   * where the work item records one that names a commit, its base branch,
   * which the read of where the branch stands already found (`baseNamed`,
   * `worktrees.ts#readBranches`), so no git process of its own asks it. A
   * base branch that names no commit, as after it was deleted, renamed or
   * pruned, is left out, as `#chainBase` leaves the stored one out, and the
   * base commit alone bounds the reading. The line reads the stored base,
   * which the chain also reads until round 1's record names another: until
   * then the line and the chain's refusal read the same range, and from then
   * on the chain reads the recorded base (`chain.ts#baseOf`) and the line
   * still reads the stored one. It is read with the work item's
   * own directory the one `decision-record.ts#workItemDirectory` finds for
   * the branch in its worktree. Null where it took none, and where git could
   * not say, which the log then says.
   */
  private async tookOf(item: Held["item"], baseCommit: string, head: string, baseNamed: boolean): Promise<TakenWork | null> {
    try {
      const directory = workItemDirectory(item.worktree, item.branch);
      const branch = baseNamed && item.baseBranch !== null ? [item.baseBranch] : [];
      const taken = await takenWork(item.worktree, [baseCommit, ...branch], head, directory === null ? null : basename(directory), [ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]);
      return taken === null ? null : { ...taken, says: takenWorkSays(taken) };
    } catch (error) {
      console.error(`the work the branch of work item ${String(item.id)} took was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** What the routing a head of the work item's branch holds says of its route (`inspection-state.ts#routeAt`), and none where git could not say, which the log then says. */
  private async routeOf(item: Held["item"], head: string): Promise<{ route: WorkItemRoute | null; reviewed: string | null }> {
    try {
      return await routeAt(item, head);
    } catch (error) {
      console.error(`the route of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return { route: null, reviewed: null };
    }
  }

  /**
   * Reads the work item's branch now, after the read of every branch that is
   * under way, and tells every client where it moved: a chain that rested or
   * stopped has committed the records of its stages, and the inspection they hold
   * is read without a wait of one interval, and a work item restored from its
   * archive was read by no read meanwhile. A read that began before the
   * chain's last commit ends first, so it does not put an earlier head's
   * reading back over this one. The daemon's close waits for the read.
   */
  private readBranchNow(workItemId: number): void {
    const under = this.readingCommits ?? Promise.resolve();
    const read = under.then(async () => {
      const held = this.store.workItem(workItemId);
      if (this.closed || !held || held.item.archivedAt !== null) return;
      if (await this.readBranch(held)) this.broadcastInbox();
    });
    this.branchReads.add(read);
    // The set lets the read go once it has ended.
    void read.finally(() => this.branchReads.delete(read));
  }

  /**
   * Asks the adapter what a person should know of its agent, and tells every
   * client where the answer differs from the one the daemon holds. A client
   * that has not been sent its `ready` yet reads the answer there. Where the
   * adapter was asked again meanwhile, this answer is dropped: the later
   * ask's is the newer reading. The notice waits on the adapter's lookup,
   * which finds System default's folder, so where that changed where
   * System default keeps its conversations, every client is sent the
   * accounts again.
   */
  private async readAgentNotice(): Promise<void> {
    const ask = ++this.noticeAsks;
    const before = this.conversationsOf(SYSTEM_DEFAULT_ID);
    const notice = await this.options.roleAdapter.notice();
    // A window told no place for System default before the lookup answered is told it now.
    if (this.conversationsOf(SYSTEM_DEFAULT_ID) !== before) this.broadcastAccounts();
    if (ask !== this.noticeAsks || notice === this.agentNotice) return;
    this.agentNotice = notice;
    this.broadcast({ type: "agentNotice", notice });
  }

  private send(socket: WebSocket, message: ServerMessage): void {
    socket.send(JSON.stringify(message));
  }

  private broadcast(message: ServerMessage): void {
    const text = JSON.stringify(message);
    for (const client of this.clients.keys()) if (!this.greeting.has(client)) client.send(text);
  }

  private sendOutput(id: number, data: string): void {
    const text = JSON.stringify({ type: "output", id, data } satisfies ServerMessage);
    for (const [client, sessions] of this.clients) if (sessions.has(id)) client.send(text);
  }

  private checkIdle(): void {
    clearTimeout(this.idleTimer);
    // A running chain keeps the daemon between two stages too, when no session of it works.
    const busy = this.clients.size > 0 || [...this.sessions.values()].some((s) => s.info.alive) || [...this.headless.values()].some((s) => s.info.state === "working") || this.chains.size > 0;
    if (busy || !this.options.onIdle) return;
    this.idleTimer = setTimeout(() => this.options.onIdle?.(), this.options.idleExitMs ?? 60_000);
  }
}

/** What every client was last told of the agents: how many run, and the queue in its order. */
function agentsKey(running: number, queue: readonly number[]): string {
  return `${String(running)}|${queue.join(",")}`;
}
