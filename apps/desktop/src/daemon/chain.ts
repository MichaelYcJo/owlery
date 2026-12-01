// A work item's chain: what the daemon runs from `Daemon#startChain`. The
// chain's modules, which this file re-exports (the last paragraph), hold
// what the run decides and says and none of its sessions: the step the
// records owe, each stage's prompt, the reading of each stage's answer, and
// the chain as the store keeps it. `daemon-chain-run.ts#ChainRunSubject.runChain` starts the sessions, and
// `stages-before-build.ts`, `build-stages.ts` and `stage-records.ts` turn
// each stage's answer into a record that `stage-commit.ts` commits, for the
// daemon's chain and for the chain command a pane's session runs
// (`chain-command.ts`), which reads the same order from the chain's modules.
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
// is no session: `daemon-gate.ts#GateSubject.runGate` runs the command, and the chain reads
// whether the gate holds at the branch's head, where no path of the gate's
// input, as `Check inputs` of the records root's `config.json` names it
// (`records-place.ts#gateInputOf`), differs since its newest run. Where it
// holds the chain owes the inspection, an inspector's session on the newest
// commit that only the closing records follow (`Standing.inspected`,
// `daemon-chain-run.ts#ChainRunSubject.runInspection`), until the newest verdict block of the work item's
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
//
// Every unit of the chain stands in a module of the folder `chain/`, one
// subject each: the names a record goes by (`record-names.ts`), the
// sentences a person reads (`says.ts`), the pull request's stage
// (`pull-request.ts`), the order from values alone (`step.ts`) and the reads
// of a worktree it stands on (`standing.ts`), the routing a first start
// writes (`routing.ts`), a stage's prompt (`prompts.ts`), the orchestrator's
// judgments (`judgments.ts`), the reading of a stage's answer (`answers.ts`)
// and the store (`store.ts`). This file holds no definition: it re-exports
// each name the modules export to the rest of the app, so every importer
// reaches the chain through this one path.
export { type Ask, type ClosedFinding, type LeavesStep, type RefusedCall, type StageRefusals, asksOf, fixPassRecord, fixedCommitsHeld, leftOpen, leftOpenAgain, leftStepsOf, readRefusals, refusalsText, roundRecordOf, undecidedAsk } from "./chain/answers";
export { ORCHESTRATOR, type OrchestratorRoute, ROUTE_HISTORY_ITEMS, type Ruling, convergenceDecided, convergenceOf, convergencePrompt, foldDecided, foldOf, foldPrompt, foldsOf, lookStep, routeHistory, routeJudgedSays, routeJudgmentOf, routePrompt, rulingPrompt, rulingsOf } from "./chain/judgments";
export { HEAVY_RUNS_NAMED, type HeavyRuns, INSPECTOR, PROMPT_DIFF_CHARS, type StagePrompt, TAKES_NO_UNMERGED_WORK, buildPrompt, fixPassPrompt, framePrompt, heavyRunsLines, inspectionPrompt, issueRecordPath, promptText, reframePrompt, roundHeading, roundPrompt } from "./chain/prompts";
export { INSPECTION_CHECK, type MergeMethod, OPEN_PULL_REQUEST, type RepositoryFacts, mergeOwed, pullRequestOwed } from "./chain/pull-request";
export { BEFORE_BUILD_SUBJECT, BUILT_BY_TRAILER, CLOSING_RECORDS, DESIGN_FILE, EARLIER_BUILT_BY_TRAILER, EARLIER_ROUTING_TRAILER, FRAME_FILES, FRAME_FOLDER, FRAME_SUBJECT, GATE_SUBJECT, INSPECTION_RULING_SUBJECT, PHASES_FOLDER, PHASE_FOUND, PLAN_FILE, REFUSALS_FILE, ROUNDS_FOLDER, ROUTE_CHANGE_SUBJECT, ROUTE_SUBJECT, ROUTING_TRAILER, VERDICT_SUBJECT, buildSubject, fixPassSubject, frameFoot, isRecordSubject, phaseFile, phaseNumber, reframeSubject, roundFile, roundNumber } from "./chain/record-names";
export { APART_LABEL, type BatchRoute, JUDGED_ROWS, MODEL_RECOMMENDED, type RouteAnswer, type RouteQuestion, type ViewChoice, changedInView, dayOf, judgedRoutingText, modelQuestions, rerouted, routeAnswerOf, routeChoiceOf, routeQuestion, routeQuestions, routingText, viewWords } from "./chain/routing";
export { ChainStop, ENV_HEAVY, GATE_AGAIN_SAYS, GATE_STOPPED_BEFORE_START, GATE_WAITS_SAYS, PARKED_SAYS, READING_SAYS, ROUTE_NOT_OWED_SAYS, ROUTE_OWED_SAYS, StageStopped, ceilingSays, chainStoppedSays, clearedSays, cutNotResumedSays, earlierRunSays, endedWith, envDecided, envEdits, framedSays, gateNotRunSays, heavyUnreadSays, ignoredSentSays, notConvergingSays, notRestartedSays, notResumedSays, paneWorksSays, pullRequestCarriesSays, pullRequestOpenSays, reviewedSays, runningSays, stageName, stoppedSays, twiceFailedWhy, undecidedCeilingSays, unplannedSays, withGateInput, withheldSays } from "./chain/says";
export { BASE_NAMED_IN_A_PANE, BASE_RECORDED, type ChainBase, baseOf, recordedBase, roundBase, standingOf, takenWorkSays, whyNoBase, whyTookUnmerged } from "./chain/standing";
export { type Fold, type Gate, ROUNDS_CEILING, type Reversal, type RoundStanding, type Standing, type Step, UNDECIDED_CEILING, closingRecord, gateBefore, gateHolds, inFolder, passedBefore, stepOwed } from "./chain/step";
export { CHAIN_STAGES_KEPT, CUT_START_WITHIN_MS, DAEMON_ENDED, type WrittenChain, chainOf, chainRead, cutStageRuns, isChain, storedKind, storedRoleStage } from "./chain/store";
