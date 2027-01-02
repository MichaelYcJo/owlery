// What the chain command reads of where it runs: the worktree, its branch,
// its head and the work item's directory (`here`), which every subcommand
// but `choose-route`, `migrate`, `drops`, `ask` and `run` reads, the base the branch
// is read against (`baseHere`), Owlery's run folder and the daemon's turn
// socket in it, the work item's workflow with its inspector module, which
// the steps of the broad gate and the inspection read unchanged by the
// branch (`inspectorHere`), the list of accepted inspectors the base holds,
// which the steps that hand a stage, run the gate or open the pull request
// read (`acceptedHere`),
// and its choice of models.
// It holds too the context a run is given, how a run ends, the usage, the
// parse of a subcommand's arguments and the refusal a subcommand throws
// (`Refusal`).
// Which route a call that hands a step is read at is `chain-command-route.ts`'s.
// The subcommands stand in `chain-command-setup.ts`,
// `chain-command-stages.ts`, `chain-command-comments.ts`,
// `chain-command-drops.ts` and `chain-command-own-ends.ts`, and the table
// that runs them in `chain-command.ts`.
import { basename, dirname, join, relative } from "node:path";
import type { ModelChoice, StageName } from "../shared/stage-models";
import { BASE_RECORDED, type ChainBase, baseOf, recordedBase, whyNoBase, whyTookUnmerged } from "./chain/standing";
import { execGit } from "./bounded-git";
import { workItemDirectories } from "./decision-record";
import { ModelsRowRefusal } from "./routing-declaration";
import { ROUND_BASE } from "./record-blocks";
import { rootOf } from "./records-place";
import { earlierRecordsSays } from "./records-migration";
import { routedModels } from "./stage-models";
import { type Workflow, WorkflowRefusal } from "./workflow";
import { inspectorChoiceAt, workItemWorkflow } from "./workflow-choice";
import { moduleChanged, moduleChangedSays } from "./inspector-repository";
import { acceptedRefusal } from "./accepted-inspectors";
import { TURN_SOCKET } from "./turn-socket";
import { readsAt, worktreeHead } from "./commit-reads";
import { standsAt, whyNoCommitFrom } from "./worktree-stands";
import type { SignalEnds, SignalTarget } from "./chain-command-signals";

/** What a run of the command is given: the folder it is run in, its environment, the bundle the build put beside its script, the version the build wrote into it, and its clock. */
export interface CommandContext {
  cwd: string;
  env: Readonly<Record<string, string | undefined>>;
  /** The role bundle's folder, or undefined where the command stands beside none. */
  bundleDir: string | undefined;
  /** The app's version, which a verdict's `rules:` line names, or undefined where the build gave none. */
  version: string | undefined;
  now: () => number;
  /** How long the broad gate's command may run, beside the time it only waited for the machine; `GATE_LIMIT_MS` of `gate-limit.ts` when absent. */
  gateLimitMs?: number;
  /** How long the command waits for the daemon to say whether a change of the route waits, and how long a commit of one runs before it says so, for a case that has no time for `chain-command-route.ts`'s own. */
  routeWaits?: { askedMs: number; saidMs: number };
  /** The folder the folder of each run of a check and of each heavy command `run` runs is made in, and that each such making removes the folders earlier runs left from (`gate-folders-left.ts#removeLeftFolders`); `GATE_FOLDER_PARENT` of `gate-folder.ts` when absent. */
  gateFolderParent?: string;
  /** What an interrupt, `SIGTERM` or `SIGHUP` sent to the command ends while a run of `gate` stands (`chain-command-signals.ts#signalEnds`), which the entry sets on the process; a run given none catches no signal. */
  signals?: SignalEnds;
  /** Where an interrupt, `SIGTERM` and `SIGHUP` sent to the command come from, and how the command ends by one, which `run` keeps from the making of its command's folder to its removal (`chain-command-own-ends.ts#run`): the process, in the entry. A run given none keeps no signal. */
  signalTarget?: SignalTarget;
  /** How many rounds a part of a work item runs before the command stops for the person where a round leaves a finding open (`chain/part-bounds.ts#roundBounds`), where the daemon's chain settles the round's open findings instead; `ROUNDS_CEILING` of `chain/step.ts` when absent. */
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

/** The usage, which a run with no subcommand or an unknown one is refused with. */
export const USAGE = [
  "Usage, in a work item's worktree:",
  "  owed [--base <base>] [--persons-word <round>]         the step the records owe, with the stage's prompt",
  "  choose-route [--answer <label>]...                    the work item's route, or the question that asks it",
  "  models                                                each stage's model in force, and the ledger's record of the models",
  "  start [--base <base>] [--automation <yes or no>] [--models <row>]  declare the work item's routing",
  "  route [<answer-file>] [--base <base>]                 record the orchestrator's judgment of the route",
  "  round <answer-file> [--base <base>]                   record a proofer's answer",
  "  fix-pass <answer-file> --by <session> [--persons-word <round>]  record a fix pass's closes from its answer",
  "  comments <answer-file> --by <session>                 record the pass of a batch of line comments from its answer",
  "  gate                                                  run the broad gate and record a pass",
  "  inspect <answer-file> --inspected-by <id> --model <name>  record an inspector's answer",
  "  body                                                  write the pull request body's sections",
  "  migrate                                               move the worktree's records from the earlier form to AICD's",
  "  drops                                                 each run of lines the merge under way drops, read from what is staged",
  "  ask                                                   answer the bundle's hook on an AskUserQuestion call",
  "  run <name> [-- <words>]                               run a heavy command the repository names, in its turn on the machine",
  "",
].join("\n");

/** How another base is named for the chain command, before round 1's record stands: the sentence that ends `chain/standing.ts#whyNoBase`'s reason there. */
export const BASE_OPTION = "Name another with `--base <branch or commit>`.";

/** A refusal of the command: its message is the whole sentence the command prints. */
export class Refusal extends Error {}

export function gitSays(cwd: string, args: readonly string[]): Promise<string | null> {
  return new Promise((done) => {
    execGit(args, { cwd, encoding: "utf8" }, (error, stdout) => done(error === null ? stdout.trim() : null));
  });
}

/** The arguments as the positional ones and the options, each option a `--name` with the value after it. It throws a `Refusal` for an option the subcommand does not take and for one with no value. */
export function parsed(args: readonly string[], takes: readonly string[]): { positional: string[]; options: Map<string, string> } {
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
export interface Here {
  worktree: string;
  branch: string;
  head: string;
  /** The work item's directory, or null where none names the branch. */
  directory: string | null;
}

/** Why the command refuses a worktree whose HEAD names no branch: a work item's branch is made at its first commit, from a read the daemon makes only while a window is connected. */
export const NO_BRANCH_HERE = "The worktree's HEAD names no branch yet. Owlery makes the work item's branch at its first commit, within a few seconds while Owlery's window is open; run the command again once it has.";

/**
 * Reads where the command is run: the worktree's top, the branch its HEAD
 * names, and the work item's directory. It reads the branch, the head and
 * what is under way with one `worktree-stands.ts#standsAt`, and with the commands
 * of today where that read gives nothing. It throws a `Refusal` where the
 * folder is in no worktree, where HEAD names no branch, where the worktree
 * cannot take a commit (`worktree-stands.ts#whyNoCommit`), where its records
 * stand in the earlier form (`records-migration.ts#earlierRecordsSays`),
 * with the sentence that names `migrate`, where it holds no records root,
 * and where two directories name the branch, as the daemon refuses a start
 * of its chain for each.
 */
export async function here(context: CommandContext): Promise<Here> {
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
 * names no commit, where the branch left the base
 * (`chain/standing.ts#whyNoBase`), and where it took another work item's commit
 * the base does not hold (`chain/standing.ts#whyTookUnmerged`).
 */
export async function baseHere(context: CommandContext, at: Here, option: string | undefined): Promise<ChainBase> {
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
      const shared = branch === null ? commit : await reads.sharedCommit(given, head);
      // A name the round block's `target:` line does not take is named by its commit, as the daemon names one (`chain/standing.ts#roundBase`): the one the branch and the head last shared, which the head still holds once the base moves on or is gone.
      stated = { named: ROUND_BASE.test(given) ? given : (shared ?? commit), commit: shared, reads: given, branch };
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
export function runFolder(context: CommandContext): string {
  const run = context.env.OWLERY_RUN_DIR || (context.env.OWLERY_CHAIN ? dirname(context.env.OWLERY_CHAIN) : "");
  if (run === "") throw new Refusal("The environment names no run folder of Owlery, in OWLERY_RUN_DIR or by the launcher in OWLERY_CHAIN, so the stage's prompt has nowhere to stand. Run the command in a pane Owlery opened.");
  return run;
}

/** The work item's workflow, as the head reads it (`workflow-choice.ts#workItemWorkflow`). It throws a `Refusal` where the command stands beside no bundle, and one with the refusal's sentence, which names the file and the key, or the row, where the choice or the workflow does not read. */
export async function workflowHere(context: CommandContext, at: Pick<Here, "worktree" | "directory" | "head">): Promise<Workflow> {
  if (context.bundleDir === undefined) throw new Refusal("The chain command stands beside no role bundle, so it has no rules to hand the role.");
  try {
    return await workItemWorkflow(at.worktree, at.directory, at.head, context.bundleDir);
  } catch (error) {
    if (error instanceof WorkflowRefusal) throw new Refusal(error.message);
    throw error;
  }
}

/**
 * Throws a `Refusal` with `inspector-repository.ts#moduleChangedSays` where
 * the branch changed the inspector module `workflow` names, its file or a
 * file of its folder, since the commit the head last shared with the base the
 * chain reads (`inspector-repository.ts#moduleChanged`), at a step that runs
 * under that module, the broad gate's or the inspection's. `workflow` is the
 * work item's workflow at the head (`workflowHere`), which the step was read
 * under (`chain-command-stages.ts#owedHere`), so a choice, a file or a module
 * that does not read has already been refused there.
 */
export async function inspectorHere(at: Here, base: ChainBase, workflow: Pick<Workflow, "inspector">): Promise<void> {
  const changed = await moduleChanged(at.worktree, workflow.inspector, at.head, base.reads);
  if (changed.length > 0) throw new Refusal(moduleChangedSays(workflow.inspector, changed));
}

/**
 * Throws a `Refusal` with `accepted-inspectors.ts#acceptedRefusal`'s sentence
 * where the list of accepted inspectors the base holds, read at the name git
 * reads the base at, leaves out the inspector module the work item's
 * workflow names at the head (`workflow-choice.ts#inspectorChoiceAt`), or
 * does not read, and with the choice's sentence where a list reads and the
 * choice does not, as the daemon's chain stops each step
 * (`daemon-chain-stage.ts#ChainStageSubject.inspectorAccepted`). `owed`
 * reads it before it writes a prompt and at `cleared`, `gate` before its
 * turn, `inspect` before it commits a verdict, and `body` before it writes
 * the pull request's body.
 */
export async function acceptedHere(at: Here, base: ChainBase): Promise<void> {
  let refused: string | null;
  try {
    refused = await acceptedRefusal(at.worktree, base.reads, (name) => readsAt(at.worktree).commitNamed(name), async () => (await inspectorChoiceAt(at.worktree, at.directory, at.head)).inspector);
  } catch (error) {
    if (error instanceof WorkflowRefusal) throw new Refusal(error.message);
    throw error;
  }
  if (refused !== null) throw new Refusal(refused);
}

/** The work item's choice of models, as its `Models` row at the head reads (`stage-models.ts#routedModels`), and none where no row stands. It throws a `Refusal` with the row's sentence where the row does not read. */
export async function routedHere(at: Here): Promise<ReadonlyMap<StageName, ModelChoice>> {
  try {
    return await routedModels(at.worktree, at.directory, at.head);
  } catch (error) {
    if (error instanceof ModelsRowRefusal) throw new Refusal(error.message);
    throw error;
  }
}

/** The pane `OWLERY_PANE_ID` names, by its id in the daemon's lists, or null where it holds no whole number. */
export function paneOf(context: CommandContext): number | null {
  const id = context.env.OWLERY_PANE_ID ?? "";
  return /^[0-9]+$/u.test(id) && Number.isSafeInteger(Number(id)) ? Number(id) : null;
}

/** The daemon's turn socket in the run folder the environment names: in `OWLERY_RUN_DIR`, or by the launcher of the runner in `OWLERY_RUN` or of the chain command in `OWLERY_CHAIN`. Null where it names none. */
export function turnSocket(context: CommandContext): string | null {
  const launcher = context.env.OWLERY_RUN || context.env.OWLERY_CHAIN || "";
  const run = context.env.OWLERY_RUN_DIR || (launcher === "" ? "" : dirname(launcher));
  return run === "" ? null : join(run, TURN_SOCKET);
}
