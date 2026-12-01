// The chain command: what a pane's session calls to run the owl chain on the
// branch it built. It is Owlery's code, built from the daemon's own modules
// into `dist/chain.js`: it reads the worktree it is run in, says which stage
// the records owe (`chain.ts#stepOwed`), or that the ceiling of rounds stops
// the chain for the person before a fix pass, by the daemon's own rule
// (`chain.ts#gateBefore`), hands the session that stage's
// prompt, and turns each role's answer into a committed record through the
// module the daemon's chain writes its records with (`stage-records.ts`). So
// the order stays code, a judging role writes no record, and a gate is an
// exit code Owlery's code read, in a pane as in the daemon's chain
// (docs/architecture.md, "Code runs the order, the orchestrator judges"). On
// the daemon's turn socket (`turn-socket.ts`) it asks for a turn on the
// machine before `gate` runs the broad gate and before `run` runs a heavy
// command, and runs the command at once where no daemon answers; and it tells
// the daemon the stage `owed` handed the pane's session, and that the stage
// ended once `round`, `fix-pass` or `inspect` recorded the role's answer or
// `owed` handed no stage, which the daemon carries as the work item's
// `paneStage`. It waits for no answer to that, and prints the same where no
// daemon listens. `choose-route` asks the daemon there the route the work item
// stores, or has it keep the route the person answered in the pane, and
// `start` asks it the stored route where the pane's environment names none.
//
// Each subcommand but `ask` and `run` prints one JSON object on its first
// line and exits with 0, or writes a sentence to its error output and exits
// with 1, with nothing committed. The session runs each role as a subagent of
// the bundle, the orchestrator's for the judgment of a route left to it, and
// judges itself the convergence and the questions the daemon asks its
// orchestrator agent: this command starts no session and judges nothing. `ask` is the subcommand the
// bundle's hook on `AskUserQuestion` runs (role-bundle/hooks/hooks.json): it
// prints no JSON, and its exit code tells Claude Code whether the call goes
// through. `run` is the runner of heavy commands, which the launcher
// `OWLERY_RUN` names starts (`pane-chain.ts#writeRunner`): it prints no JSON,
// and exits with the command's exit code.
import { execFile, spawn } from "node:child_process";
import { constants } from "node:os";
import { mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { DESTINATION_LABELS, type DestinationChoice, JUDGED_LABEL, ROLE_STAGES, ROUTE_OPTIONS, type RoleStage, type RouteChoice, type RouteName } from "../shared/protocol";
import type { ModelChoice, StageName } from "../shared/stage-models";
import { composeBack } from "../shared/inspection-sheet";
import { agentOf, rulesFileName, rulesText } from "./adapters/claude-roles";
import { APART_LABEL, BASE_RECORDED, type ChainBase, ChainStop, ROUNDS_CEILING, type RouteAnswer, type StagePrompt, type Standing, type Step, baseOf, chainStoppedSays, earlierRunSays, endedWith, gateBefore, gateNotRunSays, inFolder, promptText, recordedBase, roundNumber, routeAnswerOf, routeChoiceOf, routeJudgedSays, routeJudgmentOf, routeQuestions, stageName, standingOf, stepOwed, stoppedSays, twiceFailedWhy, whyNoBase, whyTookUnmerged } from "./chain";
import { ModelsRowRefusal, ROUTING_FILE, modelsOf, modelsValue, routeRows, routingAnswer, workItemDirectories } from "./decision-record";
import { GATE_LIMIT_MS, gateEnvironment, runListing, startGate } from "./gate";
import { backSection, bodyRecords, inspectionSection } from "./github";
import { shellQuote } from "./hooks";
import { BROAD_GATE_NAME, type TurnPlace } from "./machine-turns";
import { ROUND_BASE, THE_SESSION, isSessionId, listed } from "./record-blocks";
import { ROOT, readRecordsPlace, rootOf } from "./records-place";
import { earlierRecordsSays, heavyCommandsOf, migrateRecords, planMigration } from "./records-migration";
import { repositoryFileText } from "./repository-file";
import { backRecords } from "./inspection-sheet-records";
import { watchMemory } from "./heavy-runs";
import { Ledger } from "./ledger";
import { type RouteModels, type Rung, StageModelsStore, modelFor, modelRecord, routedModels, stagesInForce } from "./stage-models";
import { type Stage, type Workflow, loadWorkflow, stageFor } from "./workflow";
import { DIRECT_SAYS } from "./pane-chain";
import { type Ran, type RunEnd, type StageLine, type StoredAnswer, TURN_SOCKET, type TurnRequest, askRoute, takeTurn, tellStage } from "./turn-socket";
import { type Lists, type Place, declaredDirectory, fixPassCommitted, fixPassStage, gateOwed, recordFixPass, recordGate, recordRound, recordRouteJudgment, recordVerdict, roundStage, routeStage, inspectionStage } from "./stage-records";
import { writeWholeFile } from "./whole-file";
import { newCommits, readsAt, repositoryOf, standsAt, uncommittedPaths, whyNoCommitFrom, worktreeHead } from "./worktrees";

/** What a run of the command is given: the folder it is run in, its environment, the bundle the build put beside its script, the version the build wrote into it, and its clock. */
export interface CommandContext {
  cwd: string;
  env: Readonly<Record<string, string | undefined>>;
  /** The role bundle's folder, or undefined where the command stands beside none. */
  bundleDir: string | undefined;
  /** The app's version, which a verdict's `rules:` line names, or undefined where the build gave none. */
  version: string | undefined;
  now: () => number;
  /** How long the broad gate's command may run; `GATE_LIMIT_MS` of `gate.ts` when absent. */
  gateLimitMs?: number;
  /** The round the command stops at where it leaves a finding open, as the daemon's chain does; `ROUNDS_CEILING` of `chain.ts` when absent. */
  roundsCeiling?: number;
  /** What the command's input holds, to its end. `ask` alone reads it, and a run given none reads an empty input. */
  input?: () => Promise<string>;
  /** Writes one line to the command's error output at once, while the command still runs, as a wait for the machine is said. */
  say: (line: string) => void;
  /** Called with each reading of the memory of the command `run` runs, once the reading is kept. A case waits on it, so no reading's time decides what it reads. */
  memoryRead?: (bytes: number) => void;
}

/** How a run of the command ended: its exit code, and what it prints on each stream. */
export interface CommandEnd {
  code: number;
  out: string;
  err: string;
}

/** The subcommands, in the order the usage names them. */
export const SUBCOMMANDS = ["owed", "choose-route", "models", "start", "route", "round", "fix-pass", "gate", "inspect", "body", "migrate", "ask", "run"] as const;

/** The usage, which a run with no subcommand or an unknown one is refused with. */
export const USAGE = [
  "Usage, in a work item's worktree:",
  "  owed [--base <base>] [--persons-word <round>]         the step the records owe, with the stage's prompt",
  "  choose-route [--answer <label>]...                    the work item's route, or the question that asks it",
  "  models                                                each stage's model in force, and the ledger's record of the models",
  "  start [--base <base>] [--automation <yes or no>] [--models <row>]  declare the work item's routing",
  "  route <answer-file> [--base <base>]                   record the orchestrator's judgment of the route",
  "  round <answer-file> [--base <base>]                   record a proofer's answer",
  "  fix-pass --by <session> [--persons-word <round>]      record a fix pass's close blocks",
  "  gate                                                  run the broad gate and record a pass",
  "  inspect <answer-file> --inspected-by <id> --model <name>  record an inspector's answer",
  "  body                                                  write the pull request body's sections",
  "  migrate                                               move the worktree's records from the earlier form to IADD's",
  "  ask                                                   answer the bundle's hook on an AskUserQuestion call",
  "  run <name> [-- <words>]                               run a heavy command the repository names, in its turn on the machine",
  "",
].join("\n");

/** How another base is named for the chain command, before round 1's record stands: the sentence that ends `chain.ts#whyNoBase`'s reason there. */
export const BASE_OPTION = "Name another with `--base <branch or commit>`.";

/** The answers `start` takes on `--automation`, which are the ones the pull request check reads in a routing's `Automation` row (`pr-check/lib/routing.py`). */
const AUTOMATION_ANSWERS = ["yes", "no"] as const;

/** What `start` is refused with where the pane's environment names the direct route, which makes no IADD records. */
const DIRECT_ROUTE_SAYS = "This work item's route makes no IADD records, so no chain runs for it.";

/** The option of `owed` and `fix-pass` that passes the ceiling's stop of one round, once the person has said to go on: its value is the number of the round whose record the stop stands on. */
const PERSONS_WORD = "--persons-word";

/** What `fix-pass` is refused with where the ceiling of rounds stops the fix pass the records owe and no word of the person's names its round. */
export function ceilingRefusesSays(round: number, ceiling: number): string {
  return `Review round ${String(round)} left a finding open, and the chain stops for the person from round ${String(ceiling)} on, so \`fix-pass\` records no fix pass of round ${String(round)}. Once the person has said to go on, the same call with \`${PERSONS_WORD} ${String(round)}\` records it.`;
}

/** The words a question opens with to pass `ask` under `Automation` `yes`, with the reason after them. It is the one form `ask` reads. */
export const NO_DEFAULT = "No default can be taken: ";

/** A refusal of the command: its message is the whole sentence the command prints. */
class Refusal extends Error {}

/** The roles a pane's session runs as subagents, by the step that owes each. */
const ROLE_OF: Record<"route" | "round" | "fix-pass" | "inspection", RoleStage> = {
  route: { role: "orchestrator", stage: "judgment" },
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  inspection: { role: "inspector", stage: "inspection" },
};

function gitSays(cwd: string, args: readonly string[]): Promise<string | null> {
  return new Promise((done) => {
    execFile("git", [...args], { cwd, encoding: "utf8" }, (error, stdout) => done(error === null ? stdout.trim() : null));
  });
}

/** The arguments as the positional ones and the options, each option a `--name` with the value after it. It throws a `Refusal` for an option the subcommand does not take and for one with no value. */
function parsed(args: readonly string[], takes: readonly string[]): { positional: string[]; options: Map<string, string> } {
  const positional: string[] = [];
  const options = new Map<string, string>();
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? "";
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }
    const value = args[index + 1];
    if (!takes.includes(arg)) throw new Refusal(`The subcommand takes no option ${arg}.\n${USAGE}`);
    if (value === undefined) throw new Refusal(`The option ${arg} names nothing.\n${USAGE}`);
    options.set(arg, value);
    index += 1;
  }
  return { positional, options };
}

/** What every subcommand reads first: the worktree the command is run in, its branch and its head. */
interface Here {
  worktree: string;
  branch: string;
  head: string;
  /** The work item's directory, or null where none names the branch. */
  directory: string | null;
}

/** Why the command refuses a worktree whose HEAD names no branch: a work item's branch is made at its first commit, from a read the daemon makes only while a window is connected. */
const NO_BRANCH_HERE = "The worktree's HEAD names no branch yet. Owlery makes the work item's branch at its first commit, within a few seconds while Owlery's window is open; run the command again once it has.";

/**
 * Reads where the command is run: the worktree's top, the branch its HEAD
 * names, and the work item's directory. It reads the branch, the head and
 * what is under way with one `worktrees.ts#standsAt`, and with the commands
 * of today where that read gives nothing. It throws a `Refusal` where the
 * folder is in no worktree, where HEAD names no branch, where the worktree
 * cannot take a commit (`worktrees.ts#whyNoCommit`), where its records
 * stand in the earlier form (`records-migration.ts#earlierRecordsSays`),
 * with the sentence that names `migrate`, where it holds no records root,
 * and where two directories name the branch, as the daemon refuses a start
 * of its chain for each.
 */
async function here(context: CommandContext): Promise<Here> {
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and the chain command runs in a work item's worktree.`);
  const stands = await standsAt(worktree);
  const branch = stands === null ? await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]) : stands.short;
  if (branch === null || branch === "") throw new Refusal(NO_BRANCH_HERE);
  const why = await whyNoCommitFrom(worktree, branch, stands);
  if (why !== null) throw new Refusal(`Owlery cannot commit a record in the worktree now: ${why}.`);
  const earlier = earlierRecordsSays(worktree, branch);
  if (earlier !== null) throw new Refusal(earlier);
  const root = rootOf(worktree);
  if (root === null) throw new Refusal("The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.");
  const directories = workItemDirectories(worktree, branch);
  if (directories.length > 1) throw new Refusal(`Two directories of the worktree's records name the branch ${branch}: ${directories.map((directory) => relative(worktree, directory)).join(" and ")}. Owlery cannot tell which is the work item's.`);
  return { worktree, branch, head: stands?.head ?? (await worktreeHead(worktree)), directory: directories[0] ?? null };
}

/**
 * The base the chain reads the branch against: the one round 1's record
 * names where the head holds that record, and otherwise the one the
 * `--base` option names, or the pane's environment in `OWLERY_BASE`. A base
 * that is a branch is read from where the branch and the head last shared a
 * commit, and a base that is a commit is that commit. It throws a `Refusal`
 * where no record stands and nothing names a base, where the name given
 * names no commit, where the branch left the base (`chain.ts#whyNoBase`),
 * and where it took another work item's commit the base does not hold
 * (`chain.ts#whyTookUnmerged`).
 */
async function baseHere(context: CommandContext, at: Here, option: string | undefined): Promise<ChainBase> {
  const { worktree, head } = at;
  const reads = readsAt(worktree);
  const recorded = at.directory === null ? null : await recordedBase(worktree, at.directory, head);
  const given = option ?? context.env.OWLERY_BASE ?? null;
  let stated: ChainBase;
  if (given === null || given === "") {
    if (recorded === null) throw new Refusal(`Nothing names the base the branch is read against: the pane's environment holds no OWLERY_BASE. ${BASE_OPTION.replace("another", "it")}`);
    stated = { named: recorded, commit: null, reads: head, branch: null };
  } else {
    const commit = await reads.commitNamed(given);
    if (commit === null) {
      if (recorded === null) throw new Refusal(`The repository holds no branch and no commit named ${given}, so a round has no base to read the branch against. ${BASE_OPTION}`);
      stated = { named: recorded, commit: null, reads: head, branch: null };
    } else {
      const branch = (await reads.baseRef(given)) === null ? null : given;
      // A name the round block's `target:` line does not take is named by its commit, as the daemon names one (`chain.ts#roundBase`).
      stated = { named: ROUND_BASE.test(given) ? given : commit, commit: branch === null ? commit : await reads.sharedCommit(given, head), reads: given, branch };
    }
  }
  const base = await baseOf(reads, head, recorded, stated);
  const left = await whyNoBase(reads, head, base, recorded === null ? BASE_OPTION : BASE_RECORDED);
  if (left !== null) throw new Refusal(left);
  const took = await whyTookUnmerged(worktree, head, base, at.directory === null ? null : basename(at.directory));
  if (took !== null) throw new Refusal(took);
  return base;
}

/** Owlery's run folder: the one `OWLERY_RUN_DIR` names, as a pane's environment holds it from the daemon, and otherwise the folder of the launcher `OWLERY_CHAIN` names. */
function runFolder(context: CommandContext): string {
  const run = context.env.OWLERY_RUN_DIR || (context.env.OWLERY_CHAIN ? dirname(context.env.OWLERY_CHAIN) : "");
  if (run === "") throw new Refusal("The environment names no run folder of Owlery, in OWLERY_RUN_DIR or by the launcher in OWLERY_CHAIN, so the stage's prompt has nowhere to stand. Run the command in a pane Owlery opened.");
  return run;
}

/** The folder of Owlery's run folder (`runFolder`) the command writes a stage's prompt and rules into, readable by the user alone. */
function stageFolder(context: CommandContext, workItem: string): string {
  const folder = join(runFolder(context), "chain", workItem);
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  return folder;
}

/** The bundle's workflow (`workflow.ts#loadWorkflow`). It throws a `Refusal` where the command stands beside no bundle, and one with the loader's sentence, which names the file and the key, where the loader refuses the workflow. */
function workflowHere(context: CommandContext): Workflow {
  if (context.bundleDir === undefined) throw new Refusal("The chain command stands beside no role bundle, so it has no rules to hand the role.");
  try {
    return loadWorkflow(context.bundleDir);
  } catch (error) {
    throw new Refusal(error instanceof Error ? error.message : String(error));
  }
}

/** The work item's choice of models, as its `Models` row at the head reads (`stage-models.ts#routedModels`), and none where no row stands. It throws a `Refusal` with the row's sentence where the row does not read. */
async function routedHere(at: Here): Promise<ReadonlyMap<StageName, ModelChoice>> {
  try {
    return await routedModels(at.worktree, at.directory, at.head);
  } catch (error) {
    if (error instanceof ModelsRowRefusal) throw new Refusal(error.message);
    throw error;
  }
}

/**
 * Writes a stage's prompt and its role's rules file, with the head of a
 * pane's subagent (`claude-roles.ts#rulesHead`), into the run folder, and
 * gives what the session starts the role with: the bundle agent's name, the
 * model the order of precedence gives the stage (`stage-models.ts#modelFor`),
 * with the work item's choice `routed` and the person's default read from
 * `stage-models.json` of the run folder, as the daemon keeps it, or null for
 * the CLI's default, the rung it came from, and the two paths.
 * The stage is read from the bundle's workflow first (`workflowHere`), and a
 * workflow the loader refuses is refused with its sentence, which names the
 * file and the key, before anything is written.
 */
function handed(context: CommandContext, workItem: string, step: "route" | "round" | "fix-pass" | "inspection", name: string, prompt: StagePrompt, routed: ModelChoice | null): { agent: string; model: string | null; from: Rung; prompt: string; rules: string } {
  if (context.bundleDir === undefined) throw new Refusal("The chain command stands beside no role bundle, so it has no rules to hand the role.");
  const role = ROLE_OF[step];
  const stage = stageFor(workflowHere(context), role);
  const folder = stageFolder(context, workItem);
  const promptFile = join(folder, `${name}.prompt.md`);
  const rulesFile = join(folder, rulesFileName(role));
  writeWholeFile(promptFile, promptText(prompt));
  writeWholeFile(rulesFile, rulesText(context.bundleDir, stage, "pane"));
  const { model, from } = modelFor(stage, routed, new StageModelsStore(runFolder(context)).get(role.stage));
  return { agent: agentOf(stage), model, from, prompt: promptFile, rules: rulesFile };
}

/** The order's reading of the work item at the head, as a run of a chain reads it. */
async function standingHere(at: Here & { directory: string }, base: ChainBase): Promise<Standing> {
  return standingOf(at.worktree, at.directory, at.head, base.named, "worktree");
}

/** What the records owe at the two steps of the frame, as a refusal names it. */
const FRAME_OWED = { frame: "the frame, which the daemon's chain draws", framed: "the build of the frame that stands" } as const;

/** What `owed` prints at the two steps of the frame, which hand a pane no stage: the daemon's chain frames the work, and a pane hands no framer. */
export const FRAME_IN_A_PANE = {
  frame: "The routing names a framer, and the branch holds no frame and no build: the daemon's chain frames the work, and a pane hands no framer. Build in this pane and commit the build, or start the work item's chain in Owlery.",
  framed: "The frame is committed and the branch holds no build: build it in this pane and commit the build, then run `owed` again.",
} as const;

/** What the records owe at the two steps of the build, as a refusal names it. */
const BUILD_OWED = { build: (phase: number) => `the build of phase ${String(phase)}, which the daemon's chain runs`, unplanned: "a frame/plan.md for the crafter the routing names to build to" } as const;

/** What `owed` prints at the two steps of the build, which hand a pane no stage: the daemon's chain builds the phases, and a pane hands no build. */
export const BUILD_IN_A_PANE = {
  build: "The routing names a crafter: the daemon's chain builds the plan's phases, and a pane hands no build. Start the work item's chain in Owlery, or answer `Implementation` with `the session` in the routing and build in this pane.",
  unplanned: "The routing names a crafter, and the branch's head holds no frame/plan.md for it to build to. Commit a frame, or answer `Implementation` with `the session` in the routing, then run `owed` again.",
} as const;

/** The step a subcommand records, which the records must owe. It throws a `Refusal` that names the step they owe where it is another. */
function owes<K extends Step["is"]>(step: Step, is: K, subcommand: string): Extract<Step, { is: K }> {
  if (step.is === is) return step as Extract<Step, { is: K }>;
  const owed =
    step.is === "parked"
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
                  : stageName(step.is, step.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase());
  throw new Refusal(`The records owe ${owed}, and \`${subcommand}\` records ${is === "fix-pass" ? "a fix pass" : is === "round" ? "a review round" : is === "gate" ? "the broad gate" : is === "route" ? "the orchestrator's judgment of the route" : "the inspection"}. Ask \`owed\` for the step.`);
}

/** The text of the file a subcommand is handed, by its path from the folder the command is run in. */
function answerOf(context: CommandContext, file: string | undefined, subcommand: string): string {
  if (file === undefined) throw new Refusal(`\`${subcommand}\` takes the file that holds the role's answer.\n${USAGE}`);
  try {
    return readFileSync(isAbsolute(file) ? file : resolve(context.cwd, file), "utf8");
  } catch (error) {
    throw new Refusal(`The answer's file ${file} cannot be read: ${error instanceof Error ? error.message : String(error)}.`);
  }
}

/** The work item's directory, which every subcommand but `owed` and `start` needs. */
function declared(at: Here): Here & { directory: string } {
  if (at.directory === null) throw new Refusal(`No directory of the worktree's records names the branch ${at.branch}. \`start\` declares the work item's routing.`);
  return { ...at, directory: at.directory };
}

const placeOf = (at: Here & { directory: string }): Place => ({ worktree: at.worktree, branch: at.branch, directory: at.directory });

/** The round the person's word names in `--persons-word`, or null where the call gives none. It throws a `Refusal` with the usage for a value that is no round number in digits. */
function personsWord(options: ReadonlyMap<string, string>): number | null {
  const word = options.get(PERSONS_WORD);
  if (word === undefined) return null;
  if (!/^[1-9]\d*$/u.test(word)) throw new Refusal(`\`${PERSONS_WORD}\` takes the number of the round whose stop the person passed, in digits.\n${USAGE}`);
  return Number(word);
}

/** The round the command stops at where it leaves a finding open. */
const ceilingOf = (context: CommandContext): number => context.roundsCeiling ?? ROUNDS_CEILING;

/**
 * Whether the ceiling of rounds stops the fix pass the records owe, by the
 * daemon's own rule (`chain.ts#gateBefore`): given no stored stage, since the
 * command stores none, and a run whose `judged` is true, since a pane's
 * session makes the judgment of convergence itself, the rule answers the
 * ceiling or nothing. A call whose `--persons-word` names the step's round
 * is the first step of a run the person's word made, and a call whose word
 * names another round is not, so a word given for one round's stop passes
 * no later one.
 */
function ceilingStops(context: CommandContext, step: Extract<Step, { is: "fix-pass" }>, word: number | null): boolean {
  return gateBefore(step, [], ceilingOf(context), { judged: true, first: word === step.round }) === "ceiling";
}

/** The pane `OWLERY_PANE_ID` names, by its id in the daemon's lists, or null where it holds no whole number. */
function paneOf(context: CommandContext): number | null {
  const id = context.env.OWLERY_PANE_ID ?? "";
  return /^[0-9]+$/u.test(id) && Number.isSafeInteger(Number(id)) ? Number(id) : null;
}

/** Tells the daemon a stage line on its turn socket (`turn-socket.ts#tellStage`), with nothing said where no daemon listens. */
function tell(context: CommandContext, line: StageLine): Promise<void> {
  return tellStage(turnSocket(context), line);
}

/**
 * Prints the step the records owe at the head (`chain.ts#stepOwed`), and for
 * a round, a fix pass and an inspection writes the stage's prompt and its role's
 * rules file into the run folder, and prints the stage's agent as the
 * bundle's workflow names it and the model in force with its rung
 * (`handed`). Where the step is a fix pass the ceiling of rounds stops (`ceilingStops`), it prints the step `ceiling` with the round,
 * the ceiling and the open findings, and writes and commits nothing; the
 * same call with `--persons-word` naming that round hands the pass. Where the
 * rounds hold and the route takes no inspection, it prints the step
 * `reviewed` with the last round, which hands no stage. Where the routing
 * names a framer and the branch holds no build, it prints the step `frame`
 * or `framed` with a sentence (`FRAME_IN_A_PANE`), and hands no stage: the
 * framer runs in the daemon's chain alone. Where the routing names a crafter
 * and no round record stands, it prints the step `build` with the phase and
 * the plan's phases, or `unplanned`, with a sentence (`BUILD_IN_A_PANE`),
 * and hands no stage: the crafter's build runs in the daemon's chain alone.
 * Once the
 * prompt is written it tells the daemon the stage it hands, with the pane
 * `OWLERY_PANE_ID` names, or tells nothing where that names no pane; for a
 * step that hands no stage it tells the daemon that the worktree's stage
 * ended. A refused call tells nothing.
 */
async function owed(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--base", PERSONS_WORD]);
  const word = personsWord(options);
  const found = await here(context);
  const { printed, stage } = await stepHere(context, found, options, word);
  const pane = paneOf(context);
  if (stage === null) await tell(context, { is: "stage-ended", folder: found.worktree });
  else if (pane !== null) await tell(context, { is: "stage", folder: found.worktree, pane, ...stage });
  return printed;
}

/** What `owed` prints, and the stage it hands, or null for a step that hands none. The judgment of the route, a round, a fix pass and an inspection have their prompt and rules file written, and the judgment of the route hands no stage the daemon is told of. */
async function stepHere(context: CommandContext, found: Here, options: ReadonlyMap<string, string>, word: number | null): Promise<{ printed: object; stage: { kind: "round" | "fix-pass" | "inspection"; round: number } | null }> {
  const none = (printed: object) => ({ printed, stage: null });
  if (found.directory === null) return none({ step: "start" });
  const at = declared(found);
  const base = await baseHere(context, at, options.get("--base"));
  const standing = await standingHere(at, base);
  const step = stepOwed(standing);
  const workItem = basename(at.directory);
  if (step.is === "parked") return none({ step: "parked" });
  // The framer runs in the daemon's chain alone, so a pane is handed no stage of it.
  if (step.is === "frame" || step.is === "framed") return none({ step: step.is, says: FRAME_IN_A_PANE[step.is] });
  // The crafter's build runs in the daemon's chain alone too.
  if (step.is === "build") return none({ step: "build", phase: step.phase, of: step.of, says: BUILD_IN_A_PANE.build });
  if (step.is === "unplanned") return none({ step: "unplanned", says: BUILD_IN_A_PANE.unplanned });
  // The orchestrator holds no place of the approval line, so the daemon is told of no stage while its subagent judges.
  if (step.is === "route") return none({ step: "route", built: step.built, ...handed(context, workItem, "route", "route", await routeStage(placeOf(at), standing, base, null, await routeModelsHere(context, at.worktree)), (await routedHere(at)).get(ROLE_OF.route.stage) ?? null) });
  if (step.is === "cleared") return none({ step: "cleared", round: step.round, commit: step.at });
  if (step.is === "reviewed") return none({ step: "reviewed", round: step.round });
  if (step.is === "gate") return none({ step: "gate", round: step.round, head: step.head });
  if (step.is === "fix-pass" && ceilingStops(context, step, word)) return none({ step: "ceiling", round: step.round, ceiling: ceilingOf(context), open: step.open });
  const stage = { kind: step.is, round: step.round };
  // The work item's choice is read before a prompt is written, so a row that does not read leaves no prompt behind.
  const routed = (await routedHere(at)).get(ROLE_OF[step.is].stage) ?? null;
  if (step.is === "round") return { printed: { step: "round", round: step.round, target: step.target, ...handed(context, workItem, "round", `round-${String(step.round)}`, await roundStage(placeOf(at), standing, step, base), routed) }, stage };
  if (step.is === "fix-pass") return { printed: { step: "fix-pass", round: step.round, open: step.open, reversals: step.reversals.map(({ id }) => id), ...handed(context, workItem, "fix-pass", `fix-pass-${String(step.round)}`, (await fixPassStage(placeOf(at), standing, step, base, listsHere(context))).prompt, routed) }, stage };
  const { prompt, target } = await inspectionStage(placeOf(at), standing, step, base);
  return { printed: { step: "inspection", round: step.round, run: step.run, commit: step.commit, target, ...handed(context, workItem, "inspection", `inspection-${String(step.run)}`, prompt, routed) }, stage };
}

/** What `owed` runs the command of `Tests reading paths` with for a fix pass's prompt: the command in the worktree with the pane's environment less what says a terminal stands, as the broad gate's command runs, and no turn on the machine (`gate.ts#runListing`). */
function listsHere(context: CommandContext): Lists {
  return (command, paths, worktree) => runListing({ command, paths, cwd: worktree, env: gateEnvironment(context.env as NodeJS.ProcessEnv, null) });
}

/** A route that stands for the work item, as `choose-route` prints it: the route, its destination, null for the direct route alone, and where it was read, a routing that names the branch, or the person's stored answer: the "New work item" form's, the work item's view's or a pane's. */
interface Stands {
  route: RouteName;
  destination: DestinationChoice | null;
  from: "routing" | "form" | "pane";
}

/** What `routeStanding` read: a route the person answered with where it was answered, none, a value of `OWLERY_ROUTE` that does not read, no daemon that answers, or the daemon's refusal. */
type RouteStanding = { is: "stands"; answer: RouteAnswer | "direct"; from: "form" | "pane" } | { is: "none" } | { is: "unread"; named: string } | { is: "no daemon" } | { is: "refused"; why: string };

/** What `choose-route` is refused with where no daemon answers on the turn socket. */
export const NO_DAEMON_ROUTE_SAYS = "No daemon of Owlery answers on this pane's socket, so a route answered here would be kept nowhere. Ask the person nothing of the route: `start` then writes the whole Owl Chain, as for a work item made before routes were offered.";

/** A stored route as the routing is written from it: the direct route, or the answer with its day and `in` `pane` where a pane gave it. */
function answerOfStored(stands: StoredAnswer): RouteAnswer | "direct" {
  if (stands.route === "direct" || stands.destination === null) return "direct";
  return { route: stands.route, destination: stands.destination, answered: stands.answered, ...(stands.in === "pane" ? { in: stands.in } : {}) };
}

/**
 * The person's answer on the work item's route that stands for the
 * worktree, which `choose-route` and `start` read alike: the route `OWLERY_ROUTE`
 * names (`chain.ts#routeAnswerOf`), and where the pane's environment names
 * none, or an empty one, the route the daemon stores for the work item,
 * asked on the turn socket (`turn-socket.ts#askRoute`).
 */
async function routeStanding(context: CommandContext, worktree: string): Promise<RouteStanding> {
  const named = context.env.OWLERY_ROUTE ?? "";
  if (named !== "") {
    const answer = routeAnswerOf(named);
    if (answer === null) return { is: "unread", named };
    return { is: "stands", answer, from: answer !== "direct" && answer.in === "pane" ? "pane" : "form" };
  }
  const reply = await askRoute(turnSocket(context), { is: "route", folder: worktree });
  if (reply === null) return { is: "no daemon" };
  if (reply.is === "refused") return { is: "refused", why: reply.why };
  return reply.stands === null ? { is: "none" } : { is: "stands", answer: answerOfStored(reply.stands), from: reply.stands.in };
}

/** The route a `Stands` names, from the answer `routeStanding` read. */
function standsOf(answer: RouteAnswer | "direct", from: Stands["from"]): Stands {
  return answer === "direct" ? { route: "direct", destination: null, from } : { route: answer.route, destination: answer.destination, from };
}

/** The route the `routing.md` of the one directory that names the worktree's branch declares (`chain.ts#routeChoiceOf`), with whether the orchestrator judged it, or null where HEAD names no branch, where no directory or more than one names it, and where the routing is no declaration. A route left to the orchestrator whose `route` block holds no judgment yet stands as `left`, as `inspection-state.ts#routeAt` sends `left` for it; once it is judged, it stands as the route judged, a judged direct with the destination its rows give. */
async function routingStands(worktree: string): Promise<{ stands: Stands; judged: boolean } | null> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch === null || branch === "") return null;
  const directories = workItemDirectories(worktree, branch);
  const [directory] = directories;
  if (directory === undefined || directories.length > 1) return null;
  const rows = routeRows(repositoryFileText(join(directory, ROUTING_FILE)) ?? "");
  if (rows === null) return null;
  const { route, destination } = routeChoiceOf(rows);
  const judged = rows.left !== null && rows.left.judged !== null;
  return { stands: { route: rows.left !== null && !judged ? "left" : route, destination, from: "routing" }, judged };
}

/** The words of a route, as the form and `choose-route` print them. */
const routeLabel = (route: RouteName): string => ROUTE_OPTIONS.find(({ value }) => value === route)?.label ?? route;

/** What `choose-route --answer` is refused with where a route stands: a route the orchestrator judged, and a routing's direct whose block the person removed, by its judged words (`shared/protocol.ts#JUDGED_LABEL`), so a direct that keeps its records is not named as the direct route the person chooses, and every other route by its label. A direct read from a routing carries the destination its rows give, and the person's direct the daemon stores carries none (`standsOf`). */
function standsSays({ route, destination }: Stands, judged: boolean): string {
  return `The work item's route stands: "${route !== "left" && (judged || (route === "direct" && destination !== null)) ? JUDGED_LABEL[route] : routeLabel(route)}". The person changes it with "Route…" in the work item's menu.`;
}

/**
 * The route and the destination the labels the person chose name, as
 * `choose-route` printed them: one route's label, and at most one label of where
 * the run ends. The review alone takes the branch whatever was chosen, the
 * direct route takes no destination, and a route of the three others with
 * no destination's label takes the pull request, the form's default. The
 * label of the two routes outside IADD is read as no label where a label
 * of `apart` stands beside it, since the person who chose it then chose
 * one of `apart`'s. It throws a `Refusal` for that label given without a
 * label of `apart`, for a label `choose-route` did not print, and for labels that
 * name no route, two routes or two destinations.
 */
function choiceOf(labels: readonly string[]): RouteChoice {
  const destinations = Object.entries(DESTINATION_LABELS) as [Exclude<DestinationChoice, "merge">, string][];
  const { ask, apart } = routeQuestions();
  const printed = [...ask.questions, ...apart.questions].flatMap(({ options }) => options.map(({ label }) => label));
  const apartLabels = apart.questions.flatMap(({ options }) => options.map(({ label }) => label));
  const withApart = labels.some((label) => apartLabels.includes(label));
  const routes: RouteName[] = [];
  const ends: DestinationChoice[] = [];
  for (const label of labels) {
    if (label === APART_LABEL && withApart) continue;
    if (label === APART_LABEL) throw new Refusal(`"${APART_LABEL}" names two routes. Put the call \`apart\` names, and pass the label the person chose there.`);
    const route = ROUTE_OPTIONS.find((option) => option.label === label)?.value;
    const end = destinations.find(([, words]) => words === label)?.[0];
    if (route === undefined && end === undefined) throw new Refusal(`"${label}" is none of the labels \`choose-route\` printed: ${printed.map((words) => `"${words}"`).join(", ")}. Pass the label the person chose, as it was printed.`);
    if (route !== undefined) routes.push(route);
    if (end !== undefined) ends.push(end);
  }
  const [route] = routes;
  if (route === undefined || routes.length > 1 || ends.length > 1) throw new Refusal(`\`choose-route --answer\` takes one route's label and at most one label of where the run ends, as \`choose-route\` printed them, and was given ${labels.length === 0 ? "none" : labels.map((label) => `"${label}"`).join(", ")}.`);
  return { route, destination: route === "direct" ? null : route === "review" ? "stop" : (ends[0] ?? "pull-request") };
}

/**
 * The route of the work item, before its first edit, as a pane's session
 * asks it. It runs where the worktree's HEAD names no branch, since it
 * writes no record. With no option it prints the route that stands, from
 * a `routing.md` that names the branch, then from `OWLERY_ROUTE`, then
 * from the daemon's store (`routeStanding`), or, where none stands, the
 * pane's question as the input of `AskUserQuestion` calls
 * (`chain.ts#routeQuestions`). With `--answer <label>`, given once for
 * each label the person chose, it reads them (`choiceOf`), has the daemon
 * keep that route as the work item's (`Daemon#routeKept`), and prints the
 * route kept, with the direct head's sentence where the route is direct.
 * It refuses where no daemon answers, before it prints any question, and
 * passes on the daemon's refusals unchanged. It refuses an answer where a
 * route stands, and a value of `OWLERY_ROUTE` that does not read.
 */
async function chooseRoute(context: CommandContext, args: readonly string[]): Promise<object> {
  const labels: string[] = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? "";
    if (arg !== "--answer") throw new Refusal(`The subcommand takes no option ${arg}.\n${USAGE}`);
    const label = args[index + 1];
    if (label === undefined) throw new Refusal(`The option ${arg} names nothing.\n${USAGE}`);
    labels.push(label);
    index += 1;
  }
  const answering = labels.length > 0;
  const choice = answering ? choiceOf(labels) : null;
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and the chain command runs in a work item's worktree.`);
  const routing = await routingStands(worktree);
  const standing: RouteStanding = routing === null ? await routeStanding(context, worktree) : { is: "none" };
  if (standing.is === "unread") throw new Refusal(`OWLERY_ROUTE holds ${standing.named}, which names no route of a work item. A pane Owlery opens for a work item names the route the person chose there.`);
  const stands = routing?.stands ?? (standing.is === "stands" ? standsOf(standing.answer, standing.from) : null);
  if (choice === null) {
    if (stands !== null) return { step: "choose-route", stands };
    if (standing.is === "no daemon") throw new Refusal(NO_DAEMON_ROUTE_SAYS);
    if (standing.is === "refused") throw new Refusal(standing.why);
    return { step: "choose-route", stands: null, ...routeQuestions() };
  }
  if (stands !== null) throw new Refusal(standsSays(stands, routing?.judged === true));
  const reply = await askRoute(turnSocket(context), { is: "keep-route", folder: worktree, route: choice.route, destination: choice.destination });
  if (reply === null) throw new Refusal(NO_DAEMON_ROUTE_SAYS);
  if (reply.is === "refused") throw new Refusal(reply.why);
  const kept: Stands = { route: reply.stands?.route ?? choice.route, destination: reply.stands === null ? choice.destination : reply.stands.destination, from: "pane" };
  return { step: "choose-route", stands: kept, ...(kept.route === "direct" ? { direct: DIRECT_SAYS } : {}) };
}

/**
 * Declares the work item's routing where no directory names the branch, as
 * the daemon's chain does at its first start. With `--automation` the
 * routing holds the `Automation` row with that answer, which `ask` reads,
 * and with no such option it holds no such row. Where a route stands for
 * the work item (`routeStanding`), in `OWLERY_ROUTE` or, where the pane's
 * environment names none, in the daemon's store, the routing holds that
 * route's rows and the person's answer with its day and where it was given,
 * and with none, with no daemon that answers, and where the daemon keeps
 * no work item of the worktree, it holds today's rows. It refuses, with nothing
 * written, what the daemon refuses a start for: a records root whose
 * `config.json` names no broad gate, a change no commit holds, a branch
 * that left its base, and a branch that holds no commit after its base. It
 * also refuses an answer other than `yes` and `no`, and an answer that a
 * routing which stands does not hold, since it writes no routing that
 * stands; a route that does not read, which it names; the direct route,
 * which makes no records; and `--automation no` under a route left to the
 * orchestrator, which writes `yes`. With `--models` the routing holds the
 * `Models` row with that value, the work item's choice of models the person
 * made at routing, and a value that does not read is refused with the row's
 * sentence (`decision-record.ts#modelsOf`) and the usage, as is a value
 * that a routing which stands does not hold.
 */
async function start(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--base", "--automation", "--models"]);
  const given = options.get("--automation");
  const automation = AUTOMATION_ANSWERS.find((answer) => answer === given) ?? null;
  if (given !== undefined && automation === null) throw new Refusal("`start` takes `--automation` with `yes` or `no`: whether the run goes on without stopping for a question.");
  const chose = options.get("--models");
  const choice = chose === undefined ? modelsOf(null) : modelsOf(chose);
  if (!choice.reads) throw new Refusal(`${choice.says}\n${USAGE}`);
  const at = await here(context);
  const { worktree, branch, head } = at;
  const standing = await routeStanding(context, worktree);
  if (standing.is === "unread") throw new Refusal(`OWLERY_ROUTE holds ${standing.named}, which names no route of a work item, so \`start\` writes no routing. A pane Owlery opens for a work item names the route the person chose there.`);
  const route = standing.is === "stands" ? standing.answer : null;
  if (route === "direct") throw new Refusal(DIRECT_ROUTE_SAYS);
  if (route?.route === "left" && automation === "no") throw new Refusal("The person left this work item's route to the orchestrator, whose run goes on without stopping for a question, so `start` takes no `--automation no`.");
  const root = rootOf(worktree) ?? "";
  if ((readRecordsPlace(worktree).broadGate ?? "").trim() === "") throw new Refusal(`${root}/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository's check there, and commit it.`);
  const inside = at.directory === null ? null : relative(worktree, at.directory);
  if (at.directory !== null && inside !== null && automation !== null) {
    const stands = routingAnswer(repositoryFileText(join(at.directory, ROUTING_FILE)) ?? "", "Automation");
    if (stands !== automation) throw new Refusal(`${inside}/${ROUTING_FILE} stands and ${stands === null ? "holds no \`Automation\` row" : `answers \`Automation\` \`${stands}\``}, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.`);
  }
  if (at.directory !== null && inside !== null && chose !== undefined) {
    const stands = routeRows(repositoryFileText(join(at.directory, ROUTING_FILE)) ?? "")?.models ?? modelsOf(null);
    const value = stands.reads ? modelsValue(stands.choice) : null;
    if (value !== modelsValue(choice.choice)) throw new Refusal(`${inside}/${ROUTING_FILE} stands and ${value === null ? "its \`Models\` row does not read" : value === "" ? "holds no \`Models\` row" : `chooses \`${value}\` in its \`Models\` row`}, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.`);
  }
  const loose = (await uncommittedPaths(worktree)).filter((path) => inside === null || !inFolder(path, inside));
  if (loose.length > 0) throw new Refusal(`The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.`);
  const base = await baseHere(context, at, options.get("--base"));
  if (base.commit !== null && (await newCommits(worktree, branch, base.commit)) === 0) throw new Refusal("The branch holds no commit after its base, so a round has nothing to read.");
  const directory = await declaredDirectory(worktree, branch, context.now(), undefined, automation, {}, route, choice.choice);
  return { step: "start", directory: relative(worktree, directory), declared: at.directory === null, head: at.directory === null ? await worktreeHead(worktree) : head };
}

/**
 * Prints each pair of `ROLE_STAGES` with the model in force and its rung
 * (`stage-models.ts#modelFor`), with the work item's `Models` row at the
 * head where one stands, the person's default from `stage-models.json` of
 * the run folder and the stage's model in the bundle's workflow, and the
 * record of the models the stages ran on (`stage-models.ts#modelRecord`),
 * read from `ledger.jsonl` of the run folder for the repository whose main
 * checkout holds the worktree. A pane's session reads it at routing, to
 * recommend a model for a stage with its grounds (`skills/inspection/SKILL.md`
 * *The models of the stages*). It takes no option, writes and commits
 * nothing, and refuses a `Models` row that does not read with its sentence.
 */
async function models(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const workflow = workflowHere(context);
  const at = await here(context);
  const store = new StageModelsStore(runFolder(context));
  const stages = stagesInForce(workflow, await routedHere(at), (stage) => store.get(stage));
  const { record, unnamed } = modelRecord(new Ledger(runFolder(context)).readRepository(await repositoryOf(at.worktree)).entries);
  return { stages, record, unnamed };
}

/**
 * The stages' models in force without a work item's `Models` row, from
 * `stage-models.json` of the run folder and the bundle's workflow, and the
 * record of the models the stages of the repository whose main checkout
 * holds the worktree ran on, from `ledger.jsonl` of the run folder, as the
 * judgment of a route is given them (`stage-records.ts#routeStage`) and as
 * the daemon's chain gives them (`daemon-route.ts#RouteSubject.routeModelsOf`).
 */
async function routeModelsHere(context: CommandContext, worktree: string): Promise<RouteModels> {
  const store = new StageModelsStore(runFolder(context));
  return { stages: stagesInForce(workflowHere(context), new Map(), (stage) => store.get(stage)), ...modelRecord(new Ledger(runFolder(context)).readRepository(await repositoryOf(worktree)).entries) };
}

/**
 * Commits the orchestrator's judgment of a route left to it, read from its
 * subagent's answer (`chain.ts#routeJudgmentOf`), into the work item's
 * routing, with the step of the person's look in its record for a judgment
 * of direct on a built branch, and with the route question of the batch in
 * the same commit where the work item was handed over from an issue, as the
 * daemon's chain writes them (`stage-records.ts#recordRouteJudgment`), so
 * the next `owed` prints the park; and once it is committed tells the daemon
 * that the worktree's stage ended. It refuses, with nothing
 * committed, where the records owe another step and where the answer names
 * no route the orchestrator may choose. It prints the route judged, the
 * commit, and `chain.ts#routeJudgedSays`, which says that the route is asked
 * in the batch where the commit holds the route question.
 */
async function route(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--base"]);
  const answer = answerOf(context, positional[0], "route");
  const at = declared(await here(context));
  const base = await baseHere(context, at, options.get("--base"));
  const standing = await standingHere(at, base);
  const step = owes(stepOwed(standing), "route", "route");
  try {
    const judged = routeJudgmentOf(answer);
    const asked = await recordRouteJudgment(placeOf(at), standing, judged, context.now());
    const commit = await worktreeHead(at.worktree);
    await tell(context, { is: "stage-ended", folder: at.worktree });
    return { recorded: "route", route: judged.route, commit, says: routeJudgedSays(judged.route, step.built, asked) };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("route", 0, error.message));
  }
}

/** Commits a proofer's answer as the round's record (`stage-records.ts#recordRound`), and once it is committed tells the daemon that the worktree's stage ended. A refused call commits and tells nothing. */
async function round(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--base"]);
  const answer = answerOf(context, positional[0], "round");
  const at = declared(await here(context));
  const base = await baseHere(context, at, options.get("--base"));
  const standing = await standingHere(at, base);
  const step = owes(stepOwed(standing), "round", "round");
  try {
    const asks = await recordRound(placeOf(at), standing, step, answer);
    const commit = await worktreeHead(at.worktree);
    await tell(context, { is: "stage-ended", folder: at.worktree });
    return { recorded: "round", round: step.round, commit, asks };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("round", step.round, error.message));
  }
}

/**
 * Commits the round record a fix pass left, with the pass's session in the
 * commit's trailer (`stage-records.ts#recordFixPass`). Where the ceiling of
 * rounds stops the pass (`ceilingStops`) and no `--persons-word` names its
 * round, it refuses and commits nothing, and the pass's commits and close
 * blocks stay in the worktree for the same call with the person's word. Once
 * the record is committed it tells the daemon that the worktree's stage
 * ended; a refused call tells nothing.
 */
async function fixPass(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--by", PERSONS_WORD]);
  const by = options.get("--by");
  if (by === undefined || (by !== THE_SESSION && !isSessionId(by))) throw new Refusal(`\`fix-pass\` takes \`--by\` with the id of the subagent that made the pass, one word that holds no comma, or \`${THE_SESSION}\` where the session fixed it itself.`);
  const word = personsWord(options);
  const at = declared(await here(context));
  const base = await baseHere(context, at, undefined);
  const standing = await standingHere(at, base);
  const step = owes(stepOwed(standing), "fix-pass", "fix-pass");
  if (ceilingStops(context, step, word)) throw new Refusal(ceilingRefusesSays(step.round, ceilingOf(context)));
  try {
    const place = placeOf(at);
    const committed = await fixPassCommitted(place, standing, step);
    const { open } = await recordFixPass(place, standing, step, { committed, answer: "", builtBy: by });
    const commit = await worktreeHead(at.worktree);
    await tell(context, { is: "stage-ended", folder: at.worktree });
    return { recorded: "fix-pass", round: step.round, commit, open };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("fix-pass", step.round, error.message));
  }
}

/**
 * Runs the repository's broad gate at the head, with no terminal, as the
 * daemon's chain starts it (`gate.ts#startGate`), with the pane's
 * environment less what says a terminal stands, and reads its exit. It
 * first takes a turn on the machine in the place of a broad gate
 * (`inTurn`), and reads the records and the head it runs at once the turn
 * has come, so a wait does not run a gate the records no longer owe; the
 * turn ends when the command does, and the command tells the daemon how it
 * ended. Where the daemon reads the run as over the machine's load and the
 * command ended with a code or a signal, the gate runs once more, alone, as
 * the daemon's chain does (`daemon-gate.ts#GateSubject.runGate`). A pass commits one run
 * block, below the sentence of the earlier run where there was one. Every
 * other end is refused with what the last run printed after the sentence,
 * which names both runs where there were two, and commits nothing.
 */
async function gate(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const at = declared(await here(context));
  const base = await baseHere(context, at, undefined);
  const standing = await standingHere(at, base);
  const step = owes(stepOwed(standing), "gate", "gate");
  const place = placeOf(at);
  const first = await gateRun(context, at.worktree, place, standing, base, false);
  let passed = first;
  let earlier: string | null = null;
  if (first.failure !== null) {
    if (first.again === null) throw new Refusal(`${stoppedSays("gate", step.round, first.failure)}\n${first.output}`);
    earlier = first.again;
    const second = await gateRun(context, at.worktree, place, standing, base, true);
    if (second.failure !== null) throw new Refusal(`${stoppedSays("gate", step.round, twiceFailedWhy(first.failure, second.failure))}\n${second.output}`);
    passed = second;
  }
  try {
    await recordGate(place, { head: passed.run.head, base: passed.run.base, earlier });
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("gate", step.round, error.message));
  }
  return { recorded: "gate", round: step.round, commit: passed.run.head };
}

/**
 * One run of the broad gate in its turn on the machine, alone where it is
 * the second: why it failed, or null where it passed, with what it printed,
 * and, where a first run's command ended with a code or a signal while the
 * daemon read the machine as over its load, the sentence of that earlier
 * run, so it runs once more. A run with no daemon to ask runs once.
 */
async function gateRun(context: CommandContext, worktree: string, place: Place, standing: Standing, base: ChainBase, alone: boolean): Promise<{ run: { command: string; head: string; base: string }; failure: string | null; output: string; again: string | null }> {
  const turn = await inTurn(context, { folder: worktree, name: BROAD_GATE_NAME, place: "gate", alone });
  let run: { command: string; head: string; base: string };
  let end: Awaited<ReturnType<typeof startGate>["ended"]>;
  let late = false;
  let ran: Ran | null = null;
  let told = false;
  try {
    try {
      run = await gateOwed(place, standing, base);
    } catch (error) {
      throw new Refusal(gateNotRunSays(error instanceof Error ? error.message : String(error)));
    }
    const started = startGate({ command: run.command, cwd: worktree, env: gateEnvironment(context.env as NodeJS.ProcessEnv, null) });
    const memory = watchMemory(started.pid);
    const limit = setTimeout(() => {
      late = true;
      void started.stop();
    }, context.gateLimitMs ?? GATE_LIMIT_MS);
    end = await started.ended;
    clearTimeout(limit);
    told = true;
    ran = await turn.end({ exitCode: end.exitCode, peakMemory: memory.stop() });
  } finally {
    if (!told) await turn.end();
  }
  const failure = late ? "the command reached its time limit and was stopped" : end.error !== null ? `the command did not start: ${end.error}` : end.signal !== null ? `the signal ${end.signal} ended the command` : end.exitCode !== 0 ? `the command exited with code ${String(end.exitCode)}` : null;
  const ended = !alone && ran?.over === true ? endedWith(end, late) : null;
  const again = ended === null || ran === null ? null : earlierRunSays({ commit: run.head, ended, load: turn.load, cores: ran.cores, beside: ran.beside });
  return { run, failure, output: end.output, again };
}

/** Commits an inspector's answer as the verdict (`stage-records.ts#recordVerdict`), and once it is committed tells the daemon that the worktree's stage ended. A refused call commits and tells nothing. */
async function inspect(context: CommandContext, args: readonly string[]): Promise<object> {
  const { positional, options } = parsed(args, ["--inspected-by", "--model"]);
  const answer = answerOf(context, positional[0], "inspect");
  const inspectedBy = options.get("--inspected-by");
  const model = options.get("--model");
  if (inspectedBy === undefined || model === undefined) throw new Refusal(`\`inspect\` takes \`--inspected-by\` with the id of the inspector's subagent and \`--model\` with the model that inspected.\n${USAGE}`);
  if (context.version === undefined) throw new Refusal("This build of the chain command holds no version of Owlery, and a verdict names the version of the rules it was inspected under.");
  const at = declared(await here(context));
  const base = await baseHere(context, at, undefined);
  const standing = await standingHere(at, base);
  const step = owes(stepOwed(standing), "inspection", "inspect");
  try {
    const place = placeOf(at);
    const { target } = await inspectionStage(place, standing, step, base);
    const verdict = await recordVerdict(place, standing, step, base, { answer, target, inspectedBy, model, version: context.version });
    await tell(context, { is: "stage-ended", folder: at.worktree });
    return { recorded: "inspection", run: step.run, verdict: verdict.is, says: verdict.says, commit: step.commit };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    throw new Refusal(stoppedSays("inspection", step.round, error.message));
  }
}

/**
 * Writes the two sections of a pull request's body the records give at the
 * head, the inspection section and the back's, each between its marker lines
 * (`github.ts#inspectionSection`, `#backSection`), into a file of the run folder,
 * and gives the file's path, for the session to hand to `gh`. The back is
 * composed with no entry of the ledger, since no stage of a pane's chain
 * runs in the daemon, so it says that the stages ran outside the daemon.
 */
async function body(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const at = declared(await here(context));
  let records: Awaited<ReturnType<typeof bodyRecords>>;
  try {
    records = await bodyRecords(at.worktree, at.head, relative(at.worktree, at.directory));
  } catch (error) {
    throw new Refusal(`${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}, so the body has no inspection to carry.`);
  }
  const back = composeBack(await backRecords(at.worktree, at.directory, at.head, null), [], 0);
  const file = join(stageFolder(context, basename(at.directory)), "pull-request-body.md");
  writeWholeFile(file, `${inspectionSection(records)}\n\n${backSection(back, records.directory)}\n`);
  return { body: file, head: at.head };
}

/** The text of each question an `AskUserQuestion` call asks, from the JSON a `PreToolUse` hook's command is handed on its input, or null where the input is no such event: no JSON object, one whose `tool_input.questions` is no list, or a list with an entry that holds no text under `question`. */
function questionsAsked(input: string): string[] | null {
  let event: unknown;
  try {
    event = JSON.parse(input);
  } catch {
    return null;
  }
  const questions = (event as { tool_input?: { questions?: unknown } } | null)?.tool_input?.questions;
  if (!Array.isArray(questions)) return null;
  const texts = questions.map((entry) => (entry as { question?: unknown } | null)?.question);
  return texts.every((text): text is string => typeof text === "string") ? texts : null;
}

/**
 * Answers the bundle's hook on an `AskUserQuestion` call, by its exit code
 * as Claude Code reads a hook's command: 0 lets the call through, and 2
 * refuses it and hands the session what the command wrote to its error
 * output. It refuses where the `routing.md` of the one directory that names
 * the worktree's branch answers `Automation` `yes`, unless a question of the
 * call opens with `NO_DEFAULT` and a reason. Where HEAD names no branch,
 * and where no directory or more than one names the branch, it reads the
 * route that stands as `start` does (`routeStanding`), and refuses the same
 * way under a route left to the orchestrator, with a sentence that says
 * where the question's row goes once `start` has made the directory. It
 * lets every other call through: outside a worktree, where no route stands
 * there, the route question itself among them, under another route, where
 * no daemon answers, and where the routing holds no such row or another
 * answer. An input it cannot read as the call's event is named as not read,
 * with exit code 1, which refuses nothing. It does not judge whether a
 * question is the person's to answer: the form makes the session write why
 * no default can be taken.
 */
async function ask(context: CommandContext, args: readonly string[]): Promise<CommandEnd> {
  parsed(args, []);
  const through: CommandEnd = { code: 0, out: "", err: "" };
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") return through;
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  const directories = branch === null || branch === "" ? [] : workItemDirectories(worktree, branch);
  const [directory] = directories;
  let why: string;
  if (directory !== undefined && directories.length === 1) {
    if (routingAnswer(repositoryFileText(join(directory, ROUTING_FILE)) ?? "", "Automation") !== "yes") return through;
    const inside = relative(worktree, directory);
    why = `${inside}/${ROUTING_FILE} answers \`Automation\` \`yes\`, so this run does not stop for a question. Go on with the question's default, and write the question with that default as a row of ${inside}/frame/questions.md.`;
  } else {
    const standing = await routeStanding(context, worktree);
    if (standing.is !== "stands" || standing.answer === "direct" || standing.answer.route !== "left") return through;
    why = "The person left this work item's route to the orchestrator, so this run does not stop for a question. Go on with the question's default, and once `start` has made the work item's directory, write the question with that default as a row of its frame/questions.md.";
  }
  const questions = questionsAsked(context.input === undefined ? "" : await context.input());
  if (questions === null) return { code: 1, out: "", err: "The input of `ask` is not the event of an `AskUserQuestion` call, a JSON object whose `tool_input.questions` holds each question's text, so `ask` decides nothing on it.\n" };
  if (questions.some((question) => question.startsWith(NO_DEFAULT) && question.slice(NO_DEFAULT.length).trim() !== "")) return through;
  return { code: 2, out: "", err: `${why} Where no default can be taken, ask again with the question opening \`${NO_DEFAULT}\` and the reason after those words.\n` };
}

/** The exit code of a refusal of the runner's, which runs no command: a run with no name, words not after `--`, a folder in no worktree, and a name the repository does not hold. 64 is the code of a usage error, so it is told apart from a command's own failure. */
export const RUN_REFUSED = 64;

/** What the runner and `gate` say while a command waits for its turn on the machine. */
export function waitingSays(name: string, ahead: number): string {
  return `${name} waits for the machine (${String(ahead)} ahead).`;
}

/** What the runner and `gate` say where no daemon answers the ask for a turn. */
export function noDaemonSays(name: string): string {
  return `No daemon of Owlery answered, so ${name} runs now without waiting its turn on the machine.`;
}

/** What the runner and `gate` say where the daemon ended while the command waited for its turn. */
export function daemonEndedSays(name: string): string {
  return `Owlery's daemon ended while ${name} waited, so it runs now without waiting its turn on the machine.`;
}

/** The daemon's turn socket in the run folder the environment names: in `OWLERY_RUN_DIR`, or by the launcher of the runner in `OWLERY_RUN` or of the chain command in `OWLERY_CHAIN`. Null where it names none. */
function turnSocket(context: CommandContext): string | null {
  const launcher = context.env.OWLERY_RUN || context.env.OWLERY_CHAIN || "";
  const run = context.env.OWLERY_RUN_DIR || (launcher === "" ? "" : dirname(launcher));
  return run === "" ? null : join(run, TURN_SOCKET);
}

/**
 * Takes a turn on the machine for a command, saying how many go before it
 * each time the daemon says so, and gives what ends the turn. Where no
 * daemon answers, and where the daemon ends before the turn comes, it says
 * so in one sentence and gives a turn of nothing: the command runs at once.
 */
async function inTurn(context: CommandContext, request: TurnRequest): Promise<{ load: number | null; end: (run?: RunEnd) => Promise<Ran | null> }> {
  const taken = await takeTurn(turnSocket(context), request, (ahead) => context.say(waitingSays(request.name, ahead)));
  if (taken.held) return taken;
  context.say(taken.why === "no daemon" ? noDaemonSays(request.name) : daemonEndedSays(request.name));
  return { load: null, end: () => Promise.resolve(null) };
}

/**
 * The place a command of the worktree waits in, as its committed records
 * give it: `review` where the one directory that names the branch holds a
 * review round's record at HEAD, `build` where it holds none, and
 * `outside` where HEAD names no branch, or no directory or more than one
 * names it.
 */
async function turnPlace(worktree: string): Promise<TurnPlace> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch === null || branch === "") return "outside";
  const directories = workItemDirectories(worktree, branch);
  const [directory] = directories;
  if (directory === undefined || directories.length > 1) return "outside";
  const rounds = await gitSays(worktree, ["ls-tree", "--name-only", "HEAD", "--", `${relative(worktree, directory)}/trail/rounds/`]);
  return (rounds ?? "").split("\n").some((path) => roundNumber(basename(path)) !== null) ? "review" : "build";
}

/** Runs a command line with `/bin/sh -c` in the folder, with this process's input and output, and gives its exit code, 128 and the signal's number where a signal ended it, and 127 where it did not start, with the peak memory of its process and its descendants (`heavy-runs.ts#watchMemory`). */
function runLine(command: string, cwd: string, env: NodeJS.ProcessEnv, memoryRead?: (bytes: number) => void): Promise<{ code: number; peakMemory: number | null }> {
  return new Promise((done) => {
    const child = spawn("/bin/sh", ["-c", command], { cwd, env, stdio: "inherit" });
    const memory = watchMemory(child.pid, undefined, memoryRead);
    child.once("error", () => done({ code: 127, peakMemory: memory.stop() }));
    child.once("close", (code, signal) => done({ code: code ?? 128 + (signal === null ? 0 : constants.signals[signal]), peakMemory: memory.stop() }));
  });
}

/**
 * The runner of heavy commands: `run <name> [-- <words>]`. It looks the name
 * up in the worktree's `Heavy commands`, those of a root in the earlier form
 * where the worktree holds no records root (`records-migration.ts#heavyCommandsOf`),
 * takes a turn on the machine in the place the worktree's committed records
 * give (`turnPlace`), and runs the command line at the worktree's top, with
 * each word after `--` added as one word, with the session's own input and
 * output. It exits with the command's exit code, and with `RUN_REFUSED` and a
 * sentence, running nothing, for a run it refuses.
 */
async function run(context: CommandContext, args: readonly string[]): Promise<CommandEnd> {
  const refused = (why: string): CommandEnd => ({ code: RUN_REFUSED, out: "", err: `${why.replace(/\n+$/u, "")}\n` });
  const [name = "", next, ...words] = args;
  if (name === "") return refused(`\`run\` takes the name of a heavy command the repository names.\n${USAGE}`);
  if (next !== undefined && next !== "--") return refused(`\`run\` takes the words it adds to the command after \`--\`.\n${USAGE}`);
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") return refused(`${context.cwd} is in no worktree of a repository, and a heavy command runs at the top of the worktree whose records name it.`);
  const { root, commands } = heavyCommandsOf(worktree);
  const line = commands[name];
  const names = Object.keys(commands);
  if (line === undefined) return refused(`The repository names no heavy command "${name}" under "Heavy commands" of ${root ?? ROOT}/config.json. It names ${names.length === 0 ? "none" : listed(names)}.`);
  const turn = await inTurn(context, { folder: worktree, name, place: await turnPlace(worktree), alone: false });
  // The launcher sets ELECTRON_RUN_AS_NODE for the Node it runs this script with (`pane-chain.ts`). The command runs in the session's environment, which a pane gives without it (`pty.ts#terminalEnv`), so an Electron program it starts runs as Electron.
  const env: NodeJS.ProcessEnv = { ...context.env };
  delete env.ELECTRON_RUN_AS_NODE;
  let ran: { code: number; peakMemory: number | null } | undefined;
  try {
    ran = await runLine([line, ...words.map(shellQuote)].join(" "), worktree, env, context.memoryRead);
    return { code: ran.code, out: "", err: "" };
  } finally {
    await turn.end(ran === undefined ? undefined : { exitCode: ran.code, peakMemory: ran.peakMemory });
  }
}

/**
 * Moves the worktree's records from the earlier form to IADD's in one commit
 * on its branch, as the dialog "Records and check" moves a repository's
 * (`records-migration.ts#migrateRecords`): a root in the earlier form where
 * the worktree holds no records root, and otherwise what the branch kept
 * under the earlier root after it merged a base that moved, and the records
 * of that form such a merge put under the records root, where `migrated` is
 * null. It writes
 * Owlery's workflow of the app's version where the worktree holds none. It
 * refuses, with nothing committed, where the worktree cannot take a commit,
 * where its records stand in no earlier form, where the build names no
 * version, and where the plan is blocked, with the plan's sentence.
 */
async function migrate(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and \`migrate\` moves a worktree's records.`);
  const stands = await standsAt(worktree);
  const branch = stands === null ? await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]) : stands.short;
  if (branch === null || branch === "") throw new Refusal(NO_BRANCH_HERE);
  const why = await whyNoCommitFrom(worktree, branch, stands);
  if (why !== null) throw new Refusal(`Owlery cannot commit a record in the worktree now: ${why}.`);
  if (earlierRecordsSays(worktree, branch) === null) throw new Refusal("No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.");
  if (context.version === undefined) throw new Refusal("The chain command was built with no version, so it cannot write the workflow of the pull request check the move writes.");
  const plan = await planMigration(worktree, context.version);
  if (plan.blocked !== null) throw new Refusal(plan.blocked);
  await migrateRecords(worktree, context.version, plan.stamp);
  return { migrated: plan.from, moved: plan.moves.length, removed: plan.removes, written: plan.writes.map((write) => write.path), commit: await worktreeHead(worktree) };
}

const RUNS: Record<Exclude<(typeof SUBCOMMANDS)[number], "ask" | "run">, (context: CommandContext, args: readonly string[]) => Promise<object>> = { owed, "choose-route": chooseRoute, models, start, route, round, "fix-pass": fixPass, gate, inspect, body, migrate };

/** The subcommands that end in their own way, each as its own comment says. */
const OWN_ENDS: Record<"ask" | "run", (context: CommandContext, args: readonly string[]) => Promise<CommandEnd>> = { ask, run };

/**
 * Runs one subcommand. Each but `ask` and `run` answers with exit code 0 and
 * one JSON object on the first line of its output, or with exit code 1 and
 * a sentence on its error output: a refusal's, or, for what a reader or git
 * threw, the chain's sentence of a stop. `ask` and `run` answer as their own
 * comments say. A line said while the run goes on reaches the error output
 * at once, through `CommandContext.say`.
 */
export async function chainCommand(args: readonly string[], context: CommandContext): Promise<CommandEnd> {
  const [name = "", ...rest] = args;
  const printed = (subcommand: (typeof RUNS)[keyof typeof RUNS]) => async (context: CommandContext, args: readonly string[]): Promise<CommandEnd> => ({ code: 0, out: `${JSON.stringify(await subcommand(context, args))}\n`, err: "" });
  const subcommand = name === "ask" || name === "run" ? OWN_ENDS[name] : (SUBCOMMANDS as readonly string[]).includes(name) ? printed(RUNS[name as keyof typeof RUNS]) : undefined;
  if (subcommand === undefined) return { code: 1, out: "", err: `${name === "" ? "The chain command takes a subcommand." : `The chain command has no subcommand ${name}.`}\n${USAGE}` };
  try {
    return await subcommand(context, rest);
  } catch (error) {
    if (error instanceof Refusal) return { code: 1, out: "", err: `${error.message.replace(/\n+$/u, "")}\n` };
    return { code: 1, out: "", err: `${chainStoppedSays(error instanceof Error ? error.message : String(error))}\n` };
  }
}
