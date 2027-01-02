// The chain command's subcommands of the stages: `owed`, which prints the
// step the records owe and hands the pane's session the stage's prompt and
// its role's rules, or names a judgment of the route an earlier run left
// uncommitted; `route`, `round`, `fix-pass` and `inspect`, which commit
// a role's answer as the stage's record, `route` such a judgment in its place; `gate`, which runs the check of the
// work item's inspector module the records owe, the broad gate or another,
// in its turn on the machine and records a pass; and `body`, which writes
// the pull request body's sections from the records and counts its
// screenshots' links. The subcommand that commits the pass of a batch of
// line comments, `comments`, stands in `chain-command-comments.ts` and
// reads the step through this module's exports. On the daemon's turn
// socket `owed` tells the stage it handed, or that the stage ended where it
// handed none, and the four that commit a role's answer tell that the stage
// ended once the record is committed. `owed`, `gate` and `body` follow a route
// the person changed meanwhile (`chain-command-route.ts#atRoute`). The steps an answer leaves for the
// person go into that commit through `chain-command-left.ts#recordingSteps`,
// which each of the four runs in. What each reads of where it runs is
// `chain-command-here.ts`'s, and the turn on the machine
// `chain-command-own-ends.ts#inTurn`.
import { mkdirSync, readFileSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import type { RoleStage } from "../shared/protocol-roles";
import type { DestinationChoice } from "../shared/protocol-route";
import type { ModelChoice } from "../shared/stage-models";
import { composeBack } from "../shared/inspection-sheet";
import { agentOf, rulesFileName, rulesText } from "./adapters/claude-roles";
import { WITHHELD_REPAIR } from "./chain/added-sentences";
import { type ChainBase, standingOf } from "./chain/standing";
import { ChainStop, chainStoppedSays, gateAgainSays, gateNotRunSays, gateStoppedSays, runnerUnreadSays, stageName, stoppedSays } from "./chain/says";
import { COMMENTS_FOLDER, ROUNDS_FOLDER, batchFile, roundFile } from "./chain/record-names";
import { type RoundBounds, roundBounds } from "./chain/part-bounds";
import { ROUNDS_CEILING, type Standing, type Step, gateBefore } from "./chain/step";
import { stepUnder } from "./chain/skeletons";
import { type StagePrompt, promptText } from "./chain/prompts";
import { routeJudgedSays, routeJudgmentOf } from "./chain/judgments";
import { routeChoiceOf } from "./chain/routing";
import { GATE_BRANCH_VARIABLE, gateEnvironment, startGate } from "./gate";
import { type GateFolder, gateFolder } from "./gate-folder";
import { gateLimit } from "./gate-limit";
import { removeLeftFolders } from "./gate-folders-left";
import { type Leftovers, earlierLeftWords, leftParagraph, withLeftClause } from "./gate-leftovers";
import type { SignalHold } from "./chain-command-signals";
import { type Again, GATE_LIMIT_SAYS, gateOutcome } from "./gate-outcome";
import { branchClosings } from "./closing-commits";
import { watchMemory } from "./command-memory";
import { BODY_LIMIT, backSection, bodyRecords, inspectionSection } from "./github";
import { BROAD_GATE_NAME } from "./machine-turns";
import { THE_SESSION, isSessionId } from "./record-blocks";
import { backRecords } from "./inspection-sheet-records";
import { backTold } from "./withheld-findings";
import { pathSectionAt, withPathBelow } from "./path-section";
import { Ledger } from "./ledger";
import { whyNoCommandOver } from "./loose-records";
import { lastFailedWhy } from "./gate-stage";
import { inspectionRowsStop } from "./memo-hold";
import { ModelOutcomes } from "./model-outcomes";
import { ROUTING_FILE } from "./decision-record";
import { routeRows } from "./routing-declaration";
import { type RouteModels, type Rung, modelFor, modelRecord, personalDefaults, stagesInForce } from "./stage-models";
import { personalRanges } from "./stage-ranges";
import { type OpenStage, openStagesOf, stagesOpen } from "./judged-models";
import { BROAD_GATE_CHECK, type Workflow, stageFor } from "./workflow";
import { type Ran, type StageLine, tellStage } from "./turn-socket";
import type { Place } from "./stage-commit";
import { commitLeftRoute, leftRoute, modelsAsked, recordRouteJudgment, routeStage } from "./stages-before-build";
import { fixPassCommitted, fixPassStage, passRecorded, recordFixPass, recordRound, roundStage } from "./build-stages";
import type { ReversalAnswered } from "./chain/reversal-answers";
import { commentsRound, commentsStage } from "./comment-stages";
import { answeredTarget, gateOwed, inspectionStage, recordGate, recordVerdict } from "./stage-records";
import { refuseUnlinked } from "./shot-links";
import { writeWholeFile } from "./whole-file";
import { fileReadAt, newestCommitOf, uncommittedPaths, worktreeHead } from "./commit-reads";
import { namedCheck, testRunnerAt } from "./test-runner";
import { repositoryOf } from "./worktree-repository";
import { type CommandContext, type Here, Refusal, USAGE, acceptedHere, baseHere, here, inspectorHere, paneOf, parsed, routedHere, runFolder, turnSocket, workflowHere } from "./chain-command-here";
import { type RouteLook, atRoute } from "./chain-command-route";
import { recordingSteps } from "./chain-command-left";
import { inTurn } from "./chain-command-own-ends";
import { paneRunEnd } from "./chain-command-run-end";

/** The option of `owed` and `fix-pass` that passes the ceiling's stop of one round, once the person has said to go on: its value is the number of the round whose record the stop stands on. */
const PERSONS_WORD = "--persons-word";

/** What `fix-pass` is refused with where the ceiling of rounds stops the fix pass the records owe and no word of the person's names its round. */
export function ceilingRefusesSays(round: number, ceiling: number): string {
  return `Review round ${String(round)} left a finding open, and the chain stops for the person from round ${String(ceiling)} on, so \`fix-pass\` records no fix pass of round ${String(round)}. Once the person has said to go on, the same call with \`${PERSONS_WORD} ${String(round)}\` records it.`;
}

/** The roles a pane's session runs as subagents, by the step that owes each. */
const ROLE_OF: Record<"route" | "round" | "fix-pass" | "inspection", RoleStage> = {
  route: { role: "orchestrator", stage: "judgment" },
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  inspection: { role: "inspector", stage: "inspection" },
};

/** The folder of Owlery's run folder (`chain-command-here.ts#runFolder`) the command writes a stage's prompt and rules into, readable by the user alone. */
function stageFolder(context: CommandContext, workItem: string): string {
  const folder = join(runFolder(context), "chain", workItem);
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  return folder;
}

/**
 * Writes a stage's prompt and its role's rules file, with the head of a
 * pane's subagent (`claude-roles.ts#rulesHead`), into the run folder, and
 * gives what the session starts the role with: the agent's name, which is the
 * bundle's definition of the role or, where the stage runs a definition of the
 * workflow's own folder, the bundle's stage agent of the stage's pair, with
 * the definition in the rules file (`claude-roles.ts#agentOf`), the
 * model the order of precedence gives the stage (`stage-models.ts#modelFor`),
 * with the work item's choice `routed`, and the person's default and range
 * read from `stage-models.json` and `stage-ranges.json` of the run folder, as
 * the daemon keeps them, or null for the CLI's default, the rung it came
 * from, and the two paths.
 * The stage is read from the work item's `workflow`, which the caller reads
 * at the head before it composes the prompt (`chain-command-here.ts#workflowHere`),
 * so a choice or a workflow that does not read is refused with its sentence,
 * which names the file and the key, or the row, before anything is written.
 */
function handed(context: CommandContext, workflow: Workflow, workItem: string, step: "route" | "round" | "fix-pass" | "inspection", name: string, prompt: StagePrompt, routed: ModelChoice | null): { agent: string; model: string | null; from: Rung; prompt: string; rules: string } {
  if (context.bundleDir === undefined) throw new Refusal("The chain command stands beside no role bundle, so it has no rules to hand the role.");
  const role = ROLE_OF[step];
  const stage = stageFor(workflow, role);
  const folder = stageFolder(context, workItem);
  const promptFile = join(folder, `${name}.prompt.md`);
  const rulesFile = join(folder, rulesFileName(role));
  writeWholeFile(promptFile, promptText(prompt));
  writeWholeFile(rulesFile, rulesText(context.bundleDir, stage, "pane"));
  const { model, from } = modelFor(stage, routed, personalDefaults(runFolder(context))(role.stage), personalRanges(runFolder(context))(role.stage));
  return { agent: agentOf(stage), model, from, prompt: promptFile, rules: rulesFile };
}

/** The base whose `Test runner` a pane's chain reads: the one git reads the branch against, or null where the head stands in for a base nothing names (`chain-command-here.ts#baseHere`), since no reader takes the check from the branch's head. */
function runnerBase(base: ChainBase): string | null {
  return base.commit !== null || base.branch !== null ? base.reads : null;
}

/** The order's reading of the work item at the head, as a run of a chain reads it. */
export async function standingHere(at: Here & { directory: string }, base: ChainBase): Promise<Standing> {
  return standingOf(at.worktree, at.directory, at.head, base.named, "worktree", [runnerBase(base)]);
}

/**
 * The work item's workflow at the head (`chain-command-here.ts#workflowHere`)
 * and the step its skeleton owes on `standing` (`chain/skeletons.ts#stepUnder`).
 * It throws a `Refusal` with the sentence of a choice or a workflow that does
 * not read, and the skeleton's `ChainStop`, which the command ends with as
 * the sentence of a chain's stop, with nothing written.
 */
export async function owedHere(context: CommandContext, at: Here, standing: Standing): Promise<{ workflow: Workflow; step: Step }> {
  const workflow = await workflowHere(context, at);
  return { workflow, step: stepUnder(workflow.skeleton, standing) };
}

/** What the records owe at the two steps of the frame, as a refusal names it. */
const FRAME_OWED = { frame: "the frame, which the daemon's chain draws", framed: "the build of the frame that stands" } as const;

/** What `owed` prints at the two steps of the frame, which hand a pane no stage: the daemon's chain frames the work, and a pane hands no framer. */
export const FRAME_IN_A_PANE = {
  frame: "The routing names a framer, and the branch holds no frame and no build: the daemon's chain frames the work, and a pane hands no framer. Build in this pane and commit the build, or start the work item's chain in Owlery.",
  framed: "The frame is committed and the branch holds no build: build it in this pane and commit the build, then run `owed` again.",
} as const;

/** What `owed` prints beside a judgment of the route that an earlier run wrote into the worktree's routing and no commit holds: it wrote no prompt, and `route` with no file commits that judgment. */
export const LEFT_ROUTE_SAYS = "The orchestrator already judged this route: the judgment stands in the work item's `routing.md`, and no commit holds it. Start no subagent, and run `route` with no file, which commits it as it stands.";

/** What `route` says first where it was given a file and committed a judgment an earlier run left in place of the file's. */
export const ANSWER_NOT_USED_SAYS = "The answer's file was not used: the work item's `routing.md` held a judgment of the route an earlier run left uncommitted, and `route` committed that one.";

/** What the records owe at the two steps of the build, as a refusal names it. */
const BUILD_OWED = { build: (phase: number) => `the build of phase ${String(phase)}, which the daemon's chain runs`, unplanned: "a frame/plan.md for the crafter the routing names to build to" } as const;

/** What `owed` prints at the two steps of the build, which hand a pane no stage: the daemon's chain builds the phases, and a pane hands no build. */
export const BUILD_IN_A_PANE = {
  build: "The routing names a crafter: the daemon's chain builds the plan's phases, and a pane hands no build. Start the work item's chain in Owlery, or answer `Implementation` with `the session` in the routing and build in this pane.",
  unplanned: "The routing names a crafter, and the branch's head holds no frame/plan.md for it to build to. Commit a frame, or answer `Implementation` with `the session` in the routing, then run `owed` again.",
} as const;

/** What `owed` prints at the ruling on a stage's questions, which hands a pane no stage: the daemon's chain alone asks for that ruling and records it. */
export const RULING_IN_A_PANE = "The work item's `decisions.md` at the branch's head holds a question a stage of the daemon's chain asked, with no ruling. The daemon's chain has the orchestrator rule on it, and a pane records no such ruling. Start the work item's chain in Owlery, and run `owed` again once the ruling is committed.";

/** What `body` prints beside the file where the work item's route ends at the branch: a session that read an earlier answer opens no pull request on it. */
export const STAYS_SAYS = "This work item's route ends at the branch, so open no pull request, and tell the person that the work stays on the branch. Open one with this file only where the person asks you for it after you told them so.";

/** The step the records owe, as a refusal names it after "The records owe". */
function owedWords(step: Step): string {
  return step.is === "parked"
      ? "the answers to the work item's open questions"
      : step.is === "cleared"
        ? "nothing more: the branch is cleared"
        : step.is === "reviewed"
          ? "nothing more: the work item's route takes no inspection"
          : step.is === "route"
            ? "the orchestrator's judgment of the route"
            : step.is === "frame" || step.is === "framed"
              ? FRAME_OWED[step.is]
              : step.is === "build"
                ? BUILD_OWED.build(step.phase)
                : step.is === "unplanned"
                  ? BUILD_OWED.unplanned
                  : step.is === "comments"
                    ? `the pass of the person's line comments, batch ${String(step.batch)}`
                    : step.is === "ruling"
                      ? "the orchestrator's ruling on a stage's question, which the daemon's chain asks for"
                      : stageName(step.is, step.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase());
}

/** The step a subcommand records, which the records must owe. It throws a `chain-command-here.ts#Refusal` that names the step they owe where it is another. */
export function owes<K extends Step["is"]>(step: Step, is: K, subcommand: string): Extract<Step, { is: K }> {
  if (step.is === is) return step as Extract<Step, { is: K }>;
  throw new Refusal(`The records owe ${owedWords(step)}, and \`${subcommand}\` records ${is === "fix-pass" ? "a fix pass" : is === "comments" ? "the pass of a batch of line comments" : is === "round" ? "a review round" : is === "gate" ? "a check of the inspector module" : is === "route" ? "the orchestrator's judgment of the route" : "the inspection"}. Ask \`owed\` for the step.`);
}

/** The text of the file a subcommand is handed, by its path from the folder the command is run in. */
export function answerOf(context: CommandContext, file: string | undefined, subcommand: string): string {
  if (file === undefined) throw new Refusal(`\`${subcommand}\` takes the file that holds the role's answer.\n${USAGE}`);
  try {
    return readFileSync(isAbsolute(file) ? file : resolve(context.cwd, file), "utf8");
  } catch (error) {
    throw new Refusal(`The answer's file ${file} cannot be read: ${error instanceof Error ? error.message : String(error)}.`);
  }
}

/** The work item's directory, which every subcommand but `owed` and `start` needs. */
export function declared(at: Here): Here & { directory: string } {
  if (at.directory === null) throw new Refusal(`No directory of the worktree's records names the branch ${at.branch}. \`start\` declares the work item's routing.`);
  return { ...at, directory: at.directory };
}

export const placeOf = (at: Here & { directory: string }): Place => ({ worktree: at.worktree, branch: at.branch, directory: at.directory });

/**
 * `placeOf` for a crafter's pass on a record of the work item, `record`, its
 * path from the work item's directory, with the commit the pass started from
 * (`stage-commit.ts#Place.started`). The command holds no head from before
 * the pass, so it reads the branch for one: the newest commit that wrote the
 * record the pass answers, which Owlery made before the pass, as the record
 * of the round or the batch, or of an earlier pass on it, and which the pass
 * writes no line of. A commit after it is read as the pass's.
 */
export async function passPlaceOf(at: Here & { directory: string }, record: string): Promise<Place> {
  const started = await newestCommitOf(at.worktree, relative(at.worktree, join(at.directory, record)).split("\\").join("/"));
  return { ...placeOf(at), ...(started === null ? {} : { started }) };
}

/** The round the person's word names in `--persons-word`, or null where the call gives none. It throws a `chain-command-here.ts#Refusal` with the usage for a value that is no round number in digits. */
function personsWord(options: ReadonlyMap<string, string>): number | null {
  const word = options.get(PERSONS_WORD);
  if (word === undefined) return null;
  if (!/^[1-9]\d*$/u.test(word)) throw new Refusal(`\`${PERSONS_WORD}\` takes the number of the round whose stop the person passed, in digits.\n${USAGE}`);
  return Number(word);
}

/** The bounds of the part of the work item under review, whose ceiling is the round the command stops at where it leaves a finding open. */
const boundsHere = (context: CommandContext, { worktree }: Here, standing: Standing): Promise<RoundBounds> => roundBounds(worktree, standing, context.roundsCeiling ?? ROUNDS_CEILING);

/**
 * Whether the ceiling of rounds stops the fix pass the records owe, by the
 * order's own rule (`chain/step.ts#gateBefore`): given no stored stage, since
 * the command stores none, a run that does not settle, since the daemon's
 * chain alone asks the settlement, and a run whose `judged` is true, since a
 * pane's session makes the judgment of convergence itself, the rule answers
 * the ceiling or nothing. A call whose `--persons-word` names the step's
 * round is the first step of a run the person's word made, and a call whose
 * word names another round is not, so a word given for one round's stop
 * passes no later one.
 */
function ceilingStops({ earlier, ceiling }: RoundBounds, step: Extract<Step, { is: "fix-pass" }>, word: number | null): boolean {
  return gateBefore(step, [], ceiling, { judged: true, first: word === step.round, settles: false, earlier }) === "ceiling";
}

/** Tells the daemon a stage line on its turn socket (`turn-socket.ts#tellStage`), with nothing said where no daemon listens. */
export function tell(context: CommandContext, line: StageLine): Promise<void> {
  return tellStage(turnSocket(context), line);
}

/**
 * Prints the step the records owe at the head under the work item's
 * skeleton (`owedHere`), and
 * for a round, a fix pass, the pass of a batch of the person's line
 * comments, which prints `batch` and `open` and is handed as the crafter's
 * fix pass, and an inspection writes the stage's prompt and its role's
 * rules file into the run folder, and prints the stage's agent as the
 * work item's workflow names it and the model in force with its rung
 * (`handed`). The judgment of the route is handed the same way, but where
 * the worktree's routing holds one an earlier run left uncommitted
 * (`stages-before-build.ts#leftRoute`): it then prints `left`, the route
 * that one names, with `LEFT_ROUTE_SAYS`, and writes no prompt; and over any
 * other change of the routing no commit holds it refuses with the
 * sentence the daemon's chain stops with, and writes none either. For the step `fix-pass` it also prints `chains`: each open
 * finding of the round at a chain's third finding, as the chain's findings
 * oldest first, each `round-<N>#<n>` and the open finding last
 * (`Standing.atThird`), and none where none is, so a pane's session reads
 * the count the daemon reads and judges `no` on any it names. Where the step is a fix pass the ceiling of rounds stops (`ceilingStops`), it prints the step `ceiling` with the round,
 * the ceiling and the open findings, and no `chains`, and writes and commits nothing; the
 * same call with `--persons-word` naming that round hands the pass. Where the
 * rounds hold and the route takes no inspection, it prints the step
 * `reviewed` with the last round, which hands no stage. Where the head's
 * record holds a question of a stage with no ruling, it prints the step
 * `ruling` with a sentence (`RULING_IN_A_PANE`), and hands no stage: the
 * daemon's chain alone asks for that ruling. Where the routing
 * names a framer and the branch holds no build, it prints the step `frame`
 * or `framed` with a sentence (`FRAME_IN_A_PANE`), and hands no stage: the
 * framer runs in the daemon's chain alone. Where the routing names a crafter
 * and no round record stands, it prints the step `build` with the phase and
 * the plan's phases, or `unplanned`, with a sentence (`BUILD_IN_A_PANE`),
 * and hands no stage: the crafter's build runs in the daemon's chain alone.
 * Where the step is a check or the inspection and the memo the head holds has
 * an open row the inspection cannot clear, it prints the step `memo` with the
 * step it stands before (`before`), the round and the sentence the daemon's
 * chain stops with (`memo-hold.ts#inspectionRowsStop`), and hands no stage.
 * Where the step is the inspection and the branch changed the inspector
 * module the work item's workflow names, it refuses with the paths it
 * changed and writes nothing (`chain-command-here.ts#inspectorHere`). Where
 * the step hands a stage or is `cleared`, and the base's list of accepted
 * inspectors leaves out the module the work item's workflow names, or does
 * not read, it refuses with the list's sentence and writes nothing
 * (`chain-command-here.ts#acceptedHere`). Once the
 * prompt is written it tells the daemon the stage it hands, with the pane
 * `OWLERY_PANE_ID` names, or tells nothing where that names no pane; for a
 * step that hands no stage it tells the daemon that the worktree's stage
 * ended. A record of the work item that no commit holds as it stands refuses
 * the call before any of this, with nothing written
 * (`loose-records.ts#whyNoCommandOver`). A refused call tells nothing.
 * It reads the step at the route the person chose last, and looks once more
 * once the step is read, before it tells the daemon of it and prints it
 * (`chain-command-route.ts#atRoute`). The steps `cleared` and `reviewed`
 * print where the work goes, as `destination` (`destinationHere`).
 */
export async function owed(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--base", PERSONS_WORD]);
  const word = personsWord(options);
  return atRoute(context, async (look) => {
    const found = await here(context);
    const { printed, stage } = await stepHere(context, found, options, word);
    await look(found.head);
    const pane = paneOf(context);
    if (stage === null) await tell(context, { is: "stage-ended", folder: found.worktree });
    else if (pane !== null) await tell(context, { is: "stage", folder: found.worktree, pane, kind: stage.kind, round: stage.round, model: stage.model });
    return printed;
  });
}

/** Where the work goes at the end of the chain, as the routing the head holds gives it (`chain/routing.ts#routeChoiceOf`): `stop` at the branch, `pull-request`, or `merge`, a pull request that Owlery merges; null where the head holds no routing that reads as a declaration. */
async function destinationHere(at: Here & { directory: string }): Promise<DestinationChoice | null> {
  const text = await fileReadAt(at.worktree, at.head, relative(at.worktree, join(at.directory, ROUTING_FILE)).split("\\").join("/"));
  const rows = routeRows(text ?? "");
  return rows === null ? null : routeChoiceOf(rows).destination;
}

/** What `owed` prints, and the stage it hands, or null for a step that hands none. The judgment of the route, a round, a fix pass and an inspection have their prompt and rules file written, but for a judgment of the route an earlier run left uncommitted, and the judgment of the route hands no stage the daemon is told of. */
async function stepHere(context: CommandContext, found: Here, options: ReadonlyMap<string, string>, word: number | null): Promise<{ printed: object; stage: { kind: "round" | "fix-pass" | "inspection"; round: number; model: string | null } | null }> {
  const none = (printed: object) => ({ printed, stage: null });
  if (found.directory === null) return none({ step: "start" });
  const at = declared(found);
  // The stage the step hands would write over a record no commit holds. The commands that record a stage's answer take it, so an answer whose commit was refused is recorded by its command again.
  const over = await whyNoCommandOver(at.worktree, relative(at.worktree, at.directory), at.head, await uncommittedPaths(at.worktree));
  if (over !== null) throw new Refusal(over);
  const base = await baseHere(context, at, options.get("--base"));
  const standing = await standingHere(at, base);
  // The workflow is read before any prompt is written, so a choice or a file that does not read, or a routing its skeleton refuses, leaves no prompt behind.
  const { workflow, step } = await owedHere(context, at, standing);
  const workItem = basename(at.directory);
  if (step.is === "ruling") return none({ step: "ruling", says: RULING_IN_A_PANE });
  if (step.is === "parked") return none({ step: "parked" });
  // The framer runs in the daemon's chain alone, so a pane is handed no stage of it.
  if (step.is === "frame" || step.is === "framed") return none({ step: step.is, says: FRAME_IN_A_PANE[step.is] });
  // The crafter's build runs in the daemon's chain alone too.
  if (step.is === "build") return none({ step: "build", phase: step.phase, of: step.of, says: BUILD_IN_A_PANE.build });
  if (step.is === "unplanned") return none({ step: "unplanned", says: BUILD_IN_A_PANE.unplanned });
  // The orchestrator holds no place of the approval line, so the daemon is told of no stage while its subagent judges.
  if (step.is === "route") {
    // A judgment that is made already is paid for once, and a person's change of the routing refuses the answer before a subagent works on it.
    const left = await leftRoute(placeOf(at), standing);
    if (left !== null) return none({ step: "route", built: step.built, left: left.judgment.route, says: LEFT_ROUTE_SAYS });
    // The base's list of accepted inspectors is read before the prompt is composed, so a list that refuses leaves no prompt behind.
    await acceptedHere(at, base);
    const prompt = await routeStage(placeOf(at), standing, base, null, await routeModelsHere(context, at.worktree, workflow), workflow.skeleton);
    // `route` reads the answer against the stages this prompt listed, so a range changed in Settings meanwhile moves no choice.
    writeWholeFile(join(stageFolder(context, workItem), ROUTE_OPEN_FILE), JSON.stringify(prompt.open));
    return none({ step: "route", built: step.built, ...handed(context, workflow, workItem, "route", "route", prompt, (await routedHere(at)).get(ROLE_OF.route.stage) ?? null) });
  }
  if (step.is === "cleared") {
    // The opening of the pull request is a step after the inspection, which the base's list refuses as it refuses a stage (acceptance row 10 of #352).
    await acceptedHere(at, base);
    return none({ step: "cleared", round: step.round, commit: step.at, destination: await destinationHere(at) });
  }
  if (step.is === "reviewed") return none({ step: "reviewed", round: step.round, destination: await destinationHere(at) });
  if (step.is === "gate" || step.is === "inspection") {
    const stops = await inspectionRowsStop({ worktree: at.worktree, directory: at.directory, head: standing.head });
    if (stops !== null) return none({ step: "memo", before: step.is, round: step.round, says: chainStoppedSays(stops) });
  }
  if (step.is === "gate") return none({ step: "gate", round: step.round, head: step.head, check: step.check });
  if (step.is === "fix-pass") {
    const bounds = await boundsHere(context, at, standing);
    if (ceilingStops(bounds, step, word)) return none({ step: "ceiling", round: step.round, ceiling: bounds.ceiling, open: step.open });
  }
  // The work item's choice of models and the base's list of accepted inspectors are read before a prompt is written, so a row or a list that refuses leaves no prompt behind.
  await acceptedHere(at, base);
  const routed = (await routedHere(at)).get(ROLE_OF[step.is === "comments" ? "fix-pass" : step.is].stage) ?? null;
  // The pass of a batch of line comments is the crafter's, at the stage of the kind `fix-pass` of the newest round, or of round 0 (`comment-stages.ts#commentsRound`).
  if (step.is === "comments") {
    const given = handed(context, workflow, workItem, "fix-pass", `comments-${String(step.batch)}`, (await commentsStage(await passPlaceOf(at, join(COMMENTS_FOLDER, batchFile(step.batch))), standing, step, base)).prompt, routed);
    return { printed: { step: "comments", batch: step.batch, open: step.open, ...given }, stage: { kind: "fix-pass", round: commentsRound(standing), model: given.model } };
  }
  // The inspection runs under a module the branch has not changed, so a module it changed leaves no prompt behind either.
  if (step.is === "inspection") await inspectorHere(at, base, workflow);
  if (step.is === "round") {
    const given = handed(context, workflow, workItem, "round", `round-${String(step.round)}`, await roundStage(placeOf(at), standing, step, base), routed);
    return { printed: { step: "round", round: step.round, target: step.target, ...given }, stage: { kind: "round", round: step.round, model: given.model } };
  }
  if (step.is === "fix-pass") {
    const given = handed(context, workflow, workItem, "fix-pass", `fix-pass-${String(step.round)}`, (await fixPassStage(await passPlaceOf(at, join(ROUNDS_FOLDER, roundFile(step.round))), standing, step, base)).prompt, routed);
    const reversals = step.reversals.map(({ id }) => id);
    // `fix-pass` reads the records after the pass, so a reversal the person made while it ran is told from one this prompt named.
    writeWholeFile(join(stageFolder(context, workItem), reversalsFile(step.round)), JSON.stringify(reversals));
    return { printed: { step: "fix-pass", round: step.round, open: step.open, reversals, chains: standing.atThird.map(({ findings }) => findings), ...given }, stage: { kind: "fix-pass", round: step.round, model: given.model } };
  }
  const { prompt, target } = await inspectionStage(placeOf(at), standing, step, base);
  const given = handed(context, workflow, workItem, "inspection", `inspection-${String(step.run)}`, prompt, routed);
  return { printed: { step: "inspection", round: step.round, run: step.run, commit: step.commit, target, ...given }, stage: { kind: "inspection", round: step.round, model: given.model } };
}

/** The file of a work item's folder of the run folder that holds the ids of the reversed decisions the last prompt `owed` wrote for the fix pass of that round named. */
const reversalsFile = (round: number): string => `fix-pass-${String(round)}.reversals.json`;

/** Those ids, or null where no such file reads, as after an `owed` of an earlier build, so that `fix-pass` takes every reversal the records owe as one the prompt named. */
function reversalsNamed(context: CommandContext, workItem: string, round: number): number[] | null {
  try {
    const written: unknown = JSON.parse(readFileSync(join(stageFolder(context, workItem), reversalsFile(round)), "utf8"));
    return Array.isArray(written) && written.every((id): id is number => typeof id === "number") ? written : null;
  } catch {
    // No `owed` of this build wrote the ids for this round.
    return null;
  }
}

/**
 * The stages' models in force without a work item's `Models` row, from
 * `stage-models.json` and `stage-ranges.json` of the run folder and the
 * work item's `workflow`, and the
 * record of the models the stages of the repository whose main checkout
 * holds the worktree ran on, from `ledger.jsonl` of the run folder, as the
 * judgment of a route is given them (`stages-before-build.ts#routeStage`) and as
 * the daemon's chain gives them (`daemon-route.ts#RouteSubject.routeModelsOf`).
 */
async function routeModelsHere(context: CommandContext, worktree: string, workflow: Workflow): Promise<RouteModels> {
  const ranges = personalRanges(runFolder(context));
  const repo = await repositoryOf(worktree);
  return { stages: stagesInForce(workflow, new Map(), personalDefaults(runFolder(context)), ranges), open: stagesOpen(ranges, workflow), ...modelRecord(new Ledger(runFolder(context)).readRepository(repo).entries, new ModelOutcomes(runFolder(context)).ofRepository(repo)) };
}

/** The file of a work item's folder of the run folder that holds the stages the last route prompt `owed` wrote listed as open to a choice of a model, or null where it listed no model. */
const ROUTE_OPEN_FILE = "route.open.json";

/**
 * The stages the judgment's prompt listed as open to a choice of a model, as
 * `owed` wrote them beside the prompt, where the records still owe the
 * judgment's choices (`stages-before-build.ts#modelsAsked`), and null where
 * they owe none. Where no listing that reads stands, as after an `owed` of
 * an earlier build, they are listed again from the run folder's ranges and
 * the work item's `workflow`.
 */
async function openHere(context: CommandContext, at: Here & { directory: string }, standing: Standing, workflow: Workflow): Promise<readonly OpenStage[] | null> {
  if (!(await modelsAsked(placeOf(at), standing))) return null;
  let written: unknown = null;
  try {
    written = JSON.parse(readFileSync(join(stageFolder(context, basename(at.directory)), ROUTE_OPEN_FILE), "utf8"));
  } catch {
    // No `owed` of this build wrote the listing.
  }
  return openStagesOf(written) ?? stagesOpen(personalRanges(runFolder(context)), workflow);
}

/**
 * Commits the orchestrator's judgment of a route left to it, read from its
 * subagent's answer (`chain/judgments.ts#routeJudgmentOf`) against the
 * stages the prompt `owed` wrote listed as open to its choice (`openHere`), into the work
 * item's routing, with the step of the person's look in its record for a
 * judgment of direct on a built branch, and with the route question of the
 * batch in the same commit where this is the route's first judgment, the head
 * holds the directory's `issue.md`, the routing names no framer and the record
 * holds no batch (`stages-before-build.ts#recordRouteJudgment`), so the next
 * `owed` prints the park. The daemon's chain writes that question only for a
 * work item that stands in a request, and the command, which does not hold the
 * request, writes it either way. Once it is committed it tells the daemon that the worktree's stage
 * ended. It refuses, with nothing committed, where the records owe another step
 * and where the answer names no route the orchestrator may choose. It prints
 * the route judged, the commit, and `chain/judgments.ts#routeJudgedSays`, which
 * says that the route is asked in the batch where the commit holds the route
 * question.
 *
 * Where the worktree's routing holds a judgment an earlier run left
 * uncommitted, it commits that one as it stands
 * (`stages-before-build.ts#commitLeftRoute`), takes no file, and prints the
 * same of it. A file it was given then stays unread, and `says` opens with
 * `ANSWER_NOT_USED_SAYS`. Where none is left, it refuses a call that names no
 * file, and the steps the answer leaves go into the judgment's commit.
 */
export async function route(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--base"]);
  const [file] = positional;
  return recordingSteps(context, ROLE_OF.route.role, () => answerOf(context, file, "route"), async (handed) => {
    const at = declared(await here(context));
    const base = await baseHere(context, at, options.get("--base"));
    const standing = await standingHere(at, base);
    const owed = await owedHere(context, at, standing);
    const step = owes(owed.step, "route", "route");
    try {
      const { skeleton } = owed.workflow;
      if ((await leftRoute(placeOf(at), standing)) !== null) handed.passOver();
      const left = await commitLeftRoute(placeOf(at), standing, skeleton);
      let recorded = left;
      if (recorded === null) {
        const answer = handed.take();
        const judged = routeJudgmentOf(answer.rest, skeleton, await openHere(context, at, standing, owed.workflow));
        recorded = { route: judged.route, asked: await recordRouteJudgment(answer.at(placeOf(at), "route", 0), standing, skeleton, judged, context.now()) };
      }
      const unused = left !== null && file !== undefined ? `${ANSWER_NOT_USED_SAYS} ` : "";
      const commit = await worktreeHead(at.worktree);
      await tell(context, { is: "stage-ended", folder: at.worktree });
      return { recorded: "route", route: recorded.route, commit, says: `${unused}${routeJudgedSays(recorded.route, step.built, recorded.asked, true)}` };
    } catch (error) {
      if (!(error instanceof ChainStop)) throw error;
      throw new Refusal(stoppedSays("route", 0, error.message));
    }
  });
}

/** Commits a proofer's answer as the round's record (`build-stages.ts#recordRound`), with the steps it leaves, and once it is committed tells the daemon that the worktree's stage ended. A refused call commits and tells nothing. */
export async function round(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--base"]);
  return recordingSteps(context, ROLE_OF.round.role, () => answerOf(context, positional[0], "round"), async (handed) => {
    const answer = handed.take();
    const at = declared(await here(context));
    const base = await baseHere(context, at, options.get("--base"));
    const standing = await standingHere(at, base);
    const step = owes((await owedHere(context, at, standing)).step, "round", "round");
    try {
      const asks = await recordRound(answer.at(placeOf(at), "round", step.round), standing, step, answer.rest);
      const commit = await worktreeHead(at.worktree);
      await tell(context, { is: "stage-ended", folder: at.worktree });
      return { recorded: "round", round: step.round, commit, asks };
    } catch (error) {
      if (!(error instanceof ChainStop)) throw error;
      throw new Refusal(stoppedSays("round", step.round, error.message));
    }
  });
}

/** What became of one reversal, as `fix-pass` prints it under `reversals`: the decision's id as `decision`, and `became`, which is `applied` with the `commit`, `returned` with `why`, or `reversed` for one left for the next pass. */
function becameOf({ id, ...became }: ReversalAnswered): object {
  return { decision: id, ...became };
}

/**
 * Commits the round record of a fix pass, with a close block placed for each
 * `closes:` block of the answer in the file the call names, what the answer
 * says became of each reversal the pass's prompt named, the steps the
 * answer leaves, and the pass's
 * session in the commit's trailer (`build-stages.ts#recordFixPass`), and
 * prints the findings left open, the questions the answer asks under
 * `asks`, as `round` prints a proofer's, and under `reversals` what became of
 * each decision that stood reversed (`becameOf`). The file
 * holds the answer of the subagent that made the pass, or the blocks the
 * session wrote where it made the pass itself. Where the ceiling of rounds
 * stops the pass (`ceilingStops`) and no `--persons-word` names its round, it
 * refuses and commits nothing, and the pass's commits and the answer's file
 * stay for the same call with the person's word. Once the record is
 * committed it tells the daemon that the worktree's stage ended; a refused
 * call tells nothing.
 */
export async function fixPass(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--by", PERSONS_WORD]);
  return recordingSteps(context, ROLE_OF["fix-pass"].role, () => answerOf(context, positional[0], "fix-pass"), async (handed) => {
    const answer = handed.take();
    const by = options.get("--by");
    if (by === undefined || (by !== THE_SESSION && !isSessionId(by))) throw new Refusal(`\`fix-pass\` takes \`--by\` with the id of the subagent that made the pass, one word that holds no comma, or \`${THE_SESSION}\` where the session fixed it itself.`);
    const word = personsWord(options);
    const at = declared(await here(context));
    const base = await baseHere(context, at, undefined);
    const standing = await standingHere(at, base);
    const step = owes((await owedHere(context, at, standing)).step, "fix-pass", "fix-pass");
    const bounds = await boundsHere(context, at, standing);
    if (ceilingStops(bounds, step, word)) throw new Refusal(ceilingRefusesSays(step.round, bounds.ceiling));
    try {
      const place = answer.at(await passPlaceOf(at, join(ROUNDS_FOLDER, roundFile(step.round))), "fix-pass", step.round);
      const committed = await fixPassCommitted(place, standing, step);
      const { asks, open, answered } = await recordFixPass(place, standing, step, { committed, answer: answer.rest, builtBy: by, second: await passRecorded(at.worktree, standing, step.round), named: reversalsNamed(context, basename(at.directory), step.round) });
      const commit = await worktreeHead(at.worktree);
      await tell(context, { is: "stage-ended", folder: at.worktree });
      return { recorded: "fix-pass", round: step.round, commit, open, asks, reversals: answered.map(becameOf) };
    } catch (error) {
      if (!(error instanceof ChainStop)) throw error;
      throw new Refusal(stoppedSays("fix-pass", step.round, error.message));
    }
  });
}

/**
 * Runs the check of the work item's inspector module the records owe
 * (`chain/step.ts#checkOwed`), the repository's broad gate or another, at
 * the head, with no terminal, as the daemon's chain starts it
 * (`gate.ts#startGate`), with the pane's environment less what says a
 * terminal stands, and reads its exit. Its sentences name the check
 * (`chain/says.ts#gateName`), and its output names it under `check`. It
 * first takes a turn on the machine in the place of a broad gate under the
 * check's `config` name (`chain-command-own-ends.ts#inTurn`), and reads the records and the head it runs at once the turn
 * has come, so a wait does not run a gate the records no longer owe; the
 * turn ends when the command does, and the command tells the daemon how it
 * ended. Where the daemon reads the run as over the machine's load and the
 * command ended with a code or a signal, the gate runs once more, alone, as
 * the daemon's chain does (`daemon-gate.ts#GateSubject.runGate`). Each run
 * is given a folder of its own outside the worktree, made once its turn has
 * come (`gate-folder.ts#gateFolder`): the command is handed its file
 * `notes.md` in `OWLERY_GATE_NOTES`, its folder `tmp` in `TMPDIR` and its file
 * `waits` in `OWLERY_GATE_WAITS`, whose lines its time limit leaves out
 * (`gate-limit.ts#gateLimit`), beside the work item's branch in
 * `OWLERY_GATE_BRANCH`, and the folder is removed with all it holds once the
 * run ends, whatever ended it. A folder that cannot be made is refused before the command starts,
 * with why. Each making of a folder begins the removal of the folders
 * earlier runs left in the same place, which nothing waits for and which
 * says each folder it removed, and each it could not remove, on the error
 * output (`gate-folders-left.ts#removeLeftFolders`). While the command runs,
 * an interrupt, `SIGTERM` or `SIGHUP` that the context's signals catch
 * (`chain-command-signals.ts#signalEnds`) is said on the error output
 * (`chain-command-signals.ts#signalEndSays`), ends the command's process
 * group as a stop does, ends what the run left as its own end does and says
 * what became of each process on the error output
 * (`chain-command-run-end.ts#paneRunEnd`), removes the folder and commits
 * nothing, and the chain command then ends by that signal. The signal is
 * raised once the stop, that ending and the removal have ended, and nothing
 * waits for the daemon's answer at the turn's end or for the run's own
 * refusal, so that refusal's sentence reaches the error output only where
 * it comes first. The daemon is told nothing of the folder. Once each run's
 * command has ended, and before its folder is removed, it reads the
 * machine's processes and lists each the run left, one still in the group
 * the command's shell led or one whose arguments name the run's folder, ends
 * each that is shown to come from the run, and leaves every other running
 * (`leftover-ends.ts#endRunLeftovers`). Where the run is to run once more, it
 * then ends what earlier runs left in the same way
 * (`leftover-ends.ts#EndedReading.endEarlier`). A signal that comes while it
 * ends any of them lets that ending go on to its end and begins no other,
 * and one that comes from then on, until the record of a pass is committed
 * or the refusal is given, finds it done: either has what became of each
 * process said before the signal is raised.
 * Where the run runs once more, it says on the error output, before the
 * second run asks for its turn, what the first run left and what became of
 * each (`gate-leftovers.ts#leftParagraph`), and that the check runs once
 * more, alone
 * (`chain/says.ts#gateAgainSays`), as the daemon's chain says it while its
 * second run waits and runs; that line, the sentence of the earlier run and
 * the refusal where both runs failed name, inside them, the processes
 * earlier runs left that the same reading found, and which of them it ended
 * (`gate-leftovers.ts#earlierLeftoversOf`, `#earlierLeftWords`). A pass
 * commits one run block, with a line `check: <name>` where the check is not
 * the broad gate, below the sentence of the earlier run where there was one,
 * with the paragraph of the processes that run left below it, below the
 * text the passing run left in its notes file, and below the paragraph of
 * the processes the passing run left (`gate-leftovers.ts#leftParagraph`). A
 * run that failed names what it left in a clause of its failure
 * (`gate-leftovers.ts#withLeftClause`), which the refusal carries, and the
 * refusal says where a command that failed ran, right behind how it ended
 * (`gate-where.ts`). Before the command starts it reads the command of every check of the module, and
 * refuses where one is missing, naming the check and the key
 * (`stage-records.ts#gateOwed`). Where it runs the broad gate because the
 * base's `Test runner` did not read, it says why on the error output first
 * (`chain/says.ts#runnerUnreadSays`). A pass
 * whose notes hold a line the record's reader refuses is refused with the
 * reader's sentence, followed by the clause of what it left. Every other end is refused with what the last run
 * printed after the sentence, which names both runs where there were two,
 * and commits nothing. Before the turn it reads the work item's workflow
 * and its inspector module at the head, and refuses, with nothing run, where
 * the base's list of accepted inspectors leaves the module out or does not
 * read (`chain-command-here.ts#acceptedHere`), where the workflow or the
 * module does not read and where the branch changed the module
 * (`chain-command-here.ts#inspectorHere`). It refuses in the same way over an
 * open row of the head's memo that `owed` prints the step `memo` for.
 * It reads the step at the route the person chose last, and looks again once
 * its turn on the machine has come, since that wait can be long: a change
 * made meanwhile gives the turn back, is committed, and has the step read
 * again (`chain-command-route.ts#atRoute`). A first run that failed is kept
 * over that, so the run once more stays the second.
 */
export async function gate(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const kept: { first: (GateRun & { check: string }) | null } = { first: null };
  return atRoute(context, (look) => gateAtRoute(context, look, kept));
}

/** `gate` at the route the head holds. `kept` holds the first run where it failed and the check runs once more. */
async function gateAtRoute(context: CommandContext, look: RouteLook, kept: { first: (GateRun & { check: string }) | null }): Promise<object> {
  const at = declared(await here(context));
  const base = await baseHere(context, at, undefined);
  const standing = await standingHere(at, base);
  const owedNow = await owedHere(context, at, standing);
  const step = owes(owedNow.step, "gate", "gate");
  await acceptedHere(at, base);
  await inspectorHere(at, base, owedNow.workflow);
  const place = placeOf(at);
  const { check } = step;
  const stops = await inspectionRowsStop({ worktree: at.worktree, directory: at.directory, head: standing.head });
  if (stops !== null) throw new Refusal(chainStoppedSays(stops));
  if (check === BROAD_GATE_CHECK.name && standing.testRunnerUnread !== null) context.say(runnerUnreadSays(standing.testRunnerUnread));
  const before = kept.first?.check === check ? kept.first : null;
  const first = before ?? (await gateRun(context, at, place, standing, base, check, false, look));
  let passed = first;
  let earlier: { says: string; left: string | null } | null = null;
  if (first.failure !== null) {
    if (first.again === null) throw new Refusal(`${gateStoppedSays(check, first.failure)}\n${first.output}`);
    earlier = { says: first.again.says, left: leftParagraph(first.left, "earlier") };
    if (before === null) {
      // The pane hears of the run again, with what earlier runs left, before the second run asks for its turn, as the daemon's chain says it in the window.
      context.say(gateAgainSays(check, first.again.left));
      // What the first run left is said now too, since a second run that is refused or that a signal ends says nothing of the first.
      if (earlier.left !== null) context.say(earlier.left);
      kept.first = { ...first, check };
    }
    const second = await gateRun(context, at, place, standing, base, check, true, look);
    if (second.failure !== null) throw new Refusal(`${gateStoppedSays(check, lastFailedWhy({ ...first, failure: first.failure }, { ...second, failure: second.failure }))}\n${second.output}`);
    passed = second;
  }
  try {
    await recordGate(place, { head: passed.run.head, base: passed.run.base, check, earlier: earlier?.says ?? null, earlierLeft: earlier?.left ?? null, notes: passed.notes, left: leftParagraph(passed.left, "below") });
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    // A pass whose record was refused commits no paragraph, so its refusal names what the run left.
    throw new Refusal(gateStoppedSays(check, withLeftClause(error.message.replace(/\.+$/u, ""), passed.left)));
  } finally {
    passed.release();
  }
  return { recorded: "gate", round: step.round, check, commit: passed.run.head };
}

/** A run of a check, as `gateRun` gives it. */
type GateRun = { run: { command: string; head: string; base: string }; failure: string | null; bare: string; where: string; output: string; notes: string | null; again: Again | null; left: Leftovers; release: () => void };

/**
 * One run of the check named `check` in its turn on the machine, alone where it is
 * the second: why it failed, with where its command ran and the clause of what
 * it left, or null where it passed, the same without where it ran, and those
 * words alone (`gate-stage.ts#GateFailed`), with what it printed, the text it left in its notes file and
 * the processes it left once its command had ended, read, and ended where they
 * are shown to come from the run, before its folder is removed, and, where a
 * first run's command ended with a code or a signal while the daemon read the
 * machine as over its load, what it hands the second run: the sentence of
 * that earlier run and the words of what earlier runs left in the same
 * reading, which it has ended where it may be, so it runs once more. A run
 * with no daemon to ask runs once. A signal still finds a run that passed
 * held, so its caller releases it once the record that names what it left is
 * committed or refused; the hold of a run that failed has ended. Where the
 * person changed the route while the run waited for its turn (`look`), the
 * turn ends and no command starts.
 */
async function gateRun(context: CommandContext, { worktree, branch }: Pick<Here, "worktree" | "branch">, place: Place, standing: Standing, base: ChainBase, check: string, alone: boolean, look: RouteLook): Promise<GateRun> {
  // A check takes its turn under its `config` name, which the standing read at the head; `gateOwed` refuses a check the module does not name once the turn has come.
  const name = standing.checks.find((each) => each.name === check)?.command.config ?? BROAD_GATE_NAME;
  const turn = await inTurn(context, { folder: worktree, name, place: "gate", alone });
  let run: { command: string; head: string; base: string };
  let end: Awaited<ReturnType<typeof startGate>["ended"]>;
  let late = false;
  let ran: Ran | null = null;
  let told = false;
  let folder: GateFolder | undefined;
  let held: SignalHold | undefined;
  let noted: string | null;
  let left: Leftovers;
  let outcome: Awaited<ReturnType<typeof gateOutcome>>;
  let passed = false;
  /** The failure a signal that ends this command gives the run, or null while none came. */
  const signalled = (): string | null => {
    const signal = held?.signal() ?? null;
    return signal === null ? null : `the chain command got ${signal}, which ended the command`;
  };
  try {
    try {
      await look();
    } catch (error) {
      // The daemon has ended the turn before the change of the route is asked for, since a gate that holds one holds that commit.
      told = true;
      await turn.end({ exitCode: null, peakFootprint: null });
      throw error;
    }
    try {
      run = await gateOwed(place, standing, base, check);
      folder = gateFolder(context.gateFolderParent);
    } catch (error) {
      throw new Refusal(gateNotRunSays(error instanceof Error ? error.message : String(error), check));
    }
    void removeLeftFolders(context.gateFolderParent, context.say);
    const started = startGate({ command: run.command, cwd: worktree, env: { ...gateEnvironment(context.env as NodeJS.ProcessEnv, null), ...folder.variables, [GATE_BRANCH_VARIABLE]: branch } });
    const ending = paneRunEnd(started, folder, context.say);
    held = context.signals?.hold(ending.atSignal);
    const memory = watchMemory(started.pid);
    const limit = gateLimit(
      folder.waits,
      () => {
        late = true;
        void started.stop();
      },
      context.gateLimitMs,
    );
    end = await started.ended;
    limit.end();
    noted = folder.notes();
    told = true;
    ran = await turn.end({ exitCode: end.exitCode, peakFootprint: memory.stop() });
    // What the command left still running is read, and ended where it is shown to come from the run, before the run's folder is removed.
    left = await ending.own();
    // A signal counts as a stop, so what earlier runs left is not ended for a second run that does not come.
    outcome = await gateOutcome({ end, stop: () => (late ? GATE_LIMIT_SAYS : signalled()), first: !alone, over: ran?.over === true, commit: run.head, load: turn.load, cores: ran?.cores ?? null, beside: ran?.beside ?? 0, earlierLeft: async () => earlierLeftWords(await ending.earlier()) });
    passed = outcome.failure === null;
  } finally {
    await folder?.remove();
    // The hold ends after the removal, so a signal that comes during the removal still has what Owlery ended said.
    if (!passed) held?.release();
    if (!told) await turn.end();
  }
  const signal = signalled();
  if (signal !== null) throw new Refusal(gateStoppedSays(check, signal));
  const { failure, where, again } = outcome;
  // A run that failed names what it left in its failure, which the refusal and the sentence of two failed runs carry.
  return { run, failure: failure === null ? null : withLeftClause(`${failure}${where}`, left), bare: withLeftClause(failure ?? "", left), where, output: end.output, notes: noted, again, left, release: () => held?.release() };
}

/** Commits an inspector's answer as the verdict (`stage-records.ts#recordVerdict`), with the steps it leaves and with the `target:` line `owed`'s prompt gave, also where the base gained commits since (`stage-records.ts#answeredTarget`), and once it is committed tells the daemon that the worktree's stage ended. Where the verdict is `withheld`, what it prints holds under `repair`, beside the inspector's reason in `says`, how far the repair goes (`chain/added-sentences.ts#WITHHELD_REPAIR`). It first reads the work item's workflow at the head, which refuses a choice, a workflow file or a module that does not read with its sentence, and refuses where the branch changed the inspector module that workflow names (`chain-command-here.ts#inspectorHere`) and where the base's list of accepted inspectors leaves that module out or does not read (`chain-command-here.ts#acceptedHere`); a choice of the inspected commit that does not read is the stage's stop, with the choice's sentence (`stage-records.ts#recordVerdict`). A refused call commits and tells nothing. */
export async function inspect(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--inspected-by", "--model"]);
  return recordingSteps(context, ROLE_OF.inspection.role, () => answerOf(context, positional[0], "inspect"), async (handed) => {
    const answer = handed.take();
    const inspectedBy = options.get("--inspected-by");
    const model = options.get("--model");
    if (inspectedBy === undefined || model === undefined) throw new Refusal(`\`inspect\` takes \`--inspected-by\` with the id of the inspector's subagent and \`--model\` with the model that inspected.\n${USAGE}`);
    if (context.version === undefined) throw new Refusal("This build of the chain command holds no version of Owlery, and a verdict names the version of the rules it was inspected under.");
    const at = declared(await here(context));
    const base = await baseHere(context, at, undefined);
    const standing = await standingHere(at, base);
    const owedNow = await owedHere(context, at, standing);
    const step = owes(owedNow.step, "inspection", "inspect");
    await inspectorHere(at, base, owedNow.workflow);
    await acceptedHere(at, base);
    try {
      const place = answer.at(placeOf(at), "inspection", step.round);
      const target = await answeredTarget(place.worktree, standing, step, answer.rest);
      const verdict = await recordVerdict(place, standing, step, base, { answer: answer.rest, target, inspectedBy, model, version: context.version });
      await tell(context, { is: "stage-ended", folder: at.worktree });
      return { recorded: "inspection", run: step.run, verdict: verdict.is, says: verdict.says, ...(verdict.is === "withheld" ? { repair: WITHHELD_REPAIR } : {}), commit: step.commit };
    } catch (error) {
      if (!(error instanceof ChainStop)) throw error;
      throw new Refusal(stoppedSays("inspection", step.round, error.message));
    }
  });
}

/**
 * Writes the sections of a pull request's body the records give at the
 * head, the inspection section, the back's, where the work item committed
 * screenshots the section of their links, and last, where the body's limit
 * leaves it room, the section of the work item's path, each between its marker
 * lines (`github.ts#inspectionSection`, `#backSection`,
 * `shot-links.ts#shotsSection`, `path-section.ts#pathSection`), into a file of the run folder, and gives the
 * file's path, for the session to hand to `gh`. The back is composed with no
 * entry of the ledger, since no stage of a pane's chain runs in the daemon,
 * so it says that the stages ran outside the daemon. It refuses, naming each
 * file, and writes no file where the text leaves a file under the work
 * item's `screenshots/` at the head without its link
 * (`shot-links.ts#refuseUnlinked`). The body opens the pull request, a step
 * after the inspection, so it also refuses with the list's sentence, and
 * writes no file, where the list of accepted inspectors the base holds, read
 * at the base `owed` reads (`chain-command-here.ts#baseHere`), leaves out the
 * module the work item's workflow names, or does not read
 * (`chain-command-here.ts#acceptedHere`). The inspection section names the
 * check that base names in `Test runner` (`test-runner.ts#testRunnerAt`), and
 * none where the head stands in for a base nothing names (`runnerBase`). The
 * back's section names the commits whose message closes an issue, read from
 * that base too (`closing-commits.ts#branchClosings`), since the session
 * opens the pull request with this file. It reads the records at the route
 * the person chose last (`chain-command-route.ts#atRoute`), and refuses with
 * the step they owe where that is another than `cleared`, as after a change
 * of the route that Owlery committed since `owed` printed that step. It
 * prints where the work goes (`destinationHere`), with `STAYS_SAYS` where
 * that is the branch.
 */
export async function body(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  return atRoute(context, (look) => bodyAtRoute(context, look));
}

/** `body` at the route the head holds. */
async function bodyAtRoute(context: CommandContext, look: RouteLook): Promise<object> {
  const at = declared(await here(context));
  let records: Awaited<ReturnType<typeof bodyRecords>>;
  try {
    records = await bodyRecords(at.worktree, at.head, relative(at.worktree, at.directory));
  } catch (error) {
    throw new Refusal(`${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}, so the body has no inspection to carry.`);
  }
  const base = await baseHere(context, at, undefined);
  await acceptedHere(at, base);
  const { step } = await owedHere(context, at, await standingHere(at, base));
  if (step.is !== "cleared") throw new Refusal(`The records owe ${owedWords(step)}, and \`body\` writes the pull request's body once the branch is cleared. Ask \`owed\` for the step.`);
  records = { ...records, testRunner: namedCheck(await testRunnerAt(at.worktree, [runnerBase(base)])) };
  const back = composeBack(backTold(await backRecords(at.worktree, at.directory, at.head, null), records.withheld), [], 0);
  const closings = await branchClosings(at.worktree, base.reads, at.head);
  const sections = `${[inspectionSection(records), backSection(back, records.directory, 0, closings), ...(records.shots === null ? [] : [records.shots])].join("\n\n")}\n`;
  const text = withPathBelow(sections, await pathSectionAt({ baseBranch: base.branch, baseCommit: base.commit }, { folder: at.worktree, directory: at.directory }, at.head), BODY_LIMIT);
  try {
    await refuseUnlinked(at.worktree, at.head, records.directory, text);
  } catch (error) {
    throw new Refusal(`${(error instanceof Error ? error.message : String(error)).replace(/^the/u, "The")}, so Owlery writes no body.`);
  }
  const file = join(stageFolder(context, basename(at.directory)), "pull-request-body.md");
  writeWholeFile(file, text);
  await look(at.head);
  const destination = await destinationHere(at);
  return { body: file, head: at.head, destination, ...(destination === "stop" ? { says: STAYS_SAYS } : {}) };
}
