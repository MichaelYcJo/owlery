// The checks of a work item's inspector module at a commit (docs/aicd.md,
// *A workflow as data*): which checks the module names
// (`checksAt`), each check's command and input as the records root's
// `config.json` holds them (`checkCommandOf`, `commandsOf`, `checkInputOf`),
// what changed of a check's input since its newest passed run
// (`inputSince`), and what the branch changed of a check's command or input
// since it left its base (`checkChanges`), which the inspection's prompt names.
//
// A check's command is the value of `Broad gate` where its `config` is
// `Broad gate`, and otherwise the value of the entry of `Heavy commands` its
// `config` names. Its input is the entry of `Check inputs` its `config`
// names, read as the broad gate's is (`records-place.ts#gateInputOf`). So a
// check takes its command, its input and its turn on the machine from one
// name, with no key of its own. Which check the gate's step owes is the
// order's, from values alone (`chain/step.ts#checkOwed`); the chain's
// standing reads each check's holding through this module
// (`chain/standing.ts#standingOf`), and the gate's step in both launches
// reads the commands (`stage-records.ts#gateOwed`).
//
// It runs no command and writes no file: it reads the commits through git.
import { posix } from "node:path";
import { branchedAt, fileAt, pathsBetween, pathsDroppedSince, pathsOfCommits } from "./commit-reads";
import { inspectorFileOf } from "./inspector-repository";
import { holdsRecord, leftStepsSince, leftStepsWalked, withoutRecord } from "./left-steps";
import { CHECK_INPUTS_KEY, type GateInput, configFrom, defaultGateInput, gateInputOf, heavyCommandsFrom } from "./records-place";
import { BROAD_GATE_CHECK, type Check, OWL_CHAIN, type Reading, WorkflowRefusal, checksForm } from "./workflow";
import { inspectorChoiceAt } from "./workflow-choice";
import { jsonOrNull } from "./workflow-repository";

/** The key of a records root's `config.json` whose entries name the commands of the checks beyond the broad gate. */
export const HEAVY_COMMANDS_KEY = "Heavy commands";

/** The records root's `config.json` of the work item whose directory is `directory`, from the repository's top: the root is the folder that holds `threads/`, which holds the directory. */
export function configPathOf(directory: string): string {
  return posix.join(posix.dirname(posix.dirname(directory.split("\\").join("/"))), "config.json");
}

/**
 * The checks of the inspector module the work item at `directory` of the
 * worktree runs at the commit `commit`, in the module's order: the broad
 * gate's alone under the Owl Chain's module, and the `checks` of the
 * repository's module file as the commit holds it otherwise
 * (`workflow.ts#checksForm`). Where the choice of the workflow, the
 * workflow's file, the module's file or its `checks` does not read, it gives
 * the broad gate's alone: each step that runs under the module reads the
 * module whole and stops with the refusal's sentence, the gate's and the
 * inspection's among them. It throws git's words where git cannot read the
 * commit.
 */
export async function checksAt(worktree: string, directory: string | null, commit: string): Promise<readonly Check[]> {
  let inspector: string;
  try {
    ({ inspector } = await inspectorChoiceAt(worktree, directory, commit));
  } catch (error) {
    if (error instanceof WorkflowRefusal) return [BROAD_GATE_CHECK];
    throw error;
  }
  if (inspector === OWL_CHAIN) return [BROAD_GATE_CHECK];
  const file = inspectorFileOf(inspector);
  const json = jsonOrNull((await fileAt(worktree, commit, file)) ?? "") as { checks?: unknown } | null;
  if (typeof json !== "object" || json === null || Array.isArray(json)) return [BROAD_GATE_CHECK];
  const at: Reading = { what: "inspector module", file, bundleDir: "" };
  try {
    return checksForm(at, json.checks);
  } catch (error) {
    if (error instanceof WorkflowRefusal) return [BROAD_GATE_CHECK];
    throw error;
  }
}

/** The command of a check that the text of a records root's `config.json` names (H2 of #768): the value of `Broad gate` for the broad gate, and of the entry of `Heavy commands` its `config` names for another check. Null where the text names none, or one that holds no text or white space alone. */
export function checkCommandOf(configText: string | null, check: Check): string | null {
  const { config } = check.command;
  const value = config === BROAD_GATE_CHECK.command.config ? configFrom(configText)?.[config] : heavyCommandsFrom(configText)[config];
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/** The key of `config.json` that holds a check's command, as a sentence names it: `"Broad gate"`, or `"<config>" of "Heavy commands"`. */
export function commandKeySays(check: Check): string {
  const { config } = check.command;
  return config === BROAD_GATE_CHECK.command.config ? `"${config}"` : `"${config}" of "${HEAVY_COMMANDS_KEY}"`;
}

/**
 * The command of each check of `checks`, by its name, as the text of a
 * records root's `config.json` names them (`checkCommandOf`). It reads every
 * check's before it gives any, so a check whose command is missing stops
 * the gate's step before any check's command starts, whichever check the
 * step owes. It throws an `Error` whose message is the second half of a
 * sentence, naming the first such check in the list's order and its key: for
 * the broad gate the sentence a run of the broad gate alone has always said.
 */
export function commandsOf(configText: string | null, checks: readonly Check[]): Map<string, string> {
  const commands = new Map<string, string>();
  for (const check of checks) {
    const command = checkCommandOf(configText, check);
    if (command === null) throw new Error(check.name === BROAD_GATE_CHECK.name ? `the worktree's config.json names no command under ${commandKeySays(check)}` : `the worktree's config.json names no command under ${commandKeySays(check)}, which the check ${check.name} of the inspector module runs`);
    commands.set(check.name, command);
  }
  return commands;
}

/** The input of a check that the text of a records root's `config.json` names for the work item whose directory is `directory`: its entry of `Check inputs`, read as the broad gate's is (`records-place.ts#gateInputOf`). */
export function checkInputOf(configText: string | null, directory: string, check: Check): GateInput {
  return gateInputOf(configText, directory, check.command.config);
}

/** What changed of a check's input between the commit its newest passed run names and the head: `since` and `dropped` as `chain/step.ts#Standing.sinceGate` and `#droppedSinceGate` state them for the broad gate, `between` every path that differs between the two but `decisions.md` where only left steps changed in it, and the input the walk read, every path outside the work item's directory where git refused a pathspec of the declaration, with why. */
export interface InputSince {
  since: string[];
  dropped: string[];
  between: string[];
  input: GateInput;
}

/**
 * What changed of a check's input, `input`, between the commit `from` its
 * newest passed run names and `head`, the branch read against `against`:
 * the paths of the input that differ between the two trees, `config`, the
 * records root's `config.json` from the repository's top, wherever it
 * differs, since it holds the check's command and its input; then each path
 * of the input a commit after `from` that `outside` does not hold changed, where
 * `outside` is the commit `against` names as the caller read it, or null where it
 * names none and no commit is left out, as the pull
 * request check's gate arm walks them; and the paths of the input at which a
 * merge of the base after `from` left the head without the base's content.
 * `decisions.md` of the work item's directory is none of `since` and of
 * `between` where only left steps changed in it since `from`, as that arm
 * leaves it out (`left-steps.ts`).
 * A declaration git refuses costs a run and never skips one: the input is
 * then every path outside the work item's directory, `directory`, and
 * `entry`, the input's entry of `Check inputs`, is named in why. It throws
 * git's words where git cannot read a commit.
 */
export async function inputSince(worktree: string, given: { from: string; head: string; against: string; outside: string | null; directory: string; config: string; input: GateInput; entry: string }): Promise<InputSince> {
  const { from, head, against, outside, directory, config, entry } = given;
  let { input } = given;
  let selected: string[];
  try {
    selected = await pathsBetween(worktree, from, head, input.pathspecs);
  } catch (error) {
    input = { pathspecs: defaultGateInput(directory), unread: `git refuses a pathspec of \`${entry}\` of \`${CHECK_INPUTS_KEY}\` (${(error instanceof Error ? error.message : String(error)).split("\n")[0] ?? ""})` };
    selected = await pathsBetween(worktree, from, head, input.pathspecs);
  }
  const between = await pathsBetween(worktree, from, head);
  const since = between.includes(config) && !selected.includes(config) ? [...selected, config] : selected;
  // A change of the input that a later commit took back still owes the check, as the pull request check's gate arm walks the branch's own commits first (`chain_check.py#follows`).
  const walked = await pathsOfCommits(worktree, from, head, outside, input.pathspecs);
  const dropped = await pathsDroppedSince(worktree, from, head, against, directory, input.pathspecs);
  const range = { from, to: head, outside };
  // Where the two trees hold one text of it, only a commit the walk read can have changed it.
  const steps = holdsRecord(between, directory) ? await leftStepsSince(worktree, directory, range) : holdsRecord(walked, directory) && (await leftStepsWalked(worktree, directory, range));
  return { since: withoutRecord([...since, ...walked.filter((path) => !since.includes(path))], directory, steps), dropped, between: withoutRecord(between, directory, steps), input };
}

/**
 * A value of `config.json` that a check runs or reads and that the branch
 * changed up to the inspected commit since it left its base: the check, the
 * key as a sentence names it, and the value at the inspected commit (`after`)
 * and where the two went apart (`before`), each as JSON's text, or null where
 * `config.json` holds no such key there. `before` is a list of each shared
 * commit with its value where the branch and its base share more than one and
 * those conflict at `config.json`, so no one value stood where they went apart.
 */
export interface CheckChange {
  check: string;
  key: string;
  before: string | null | { commit: string; value: string | null }[];
  after: string | null;
}

/** The value a key of a parsed `config.json` holds as JSON's text, or null where the key is absent. */
function valueSaid(value: unknown): string | null {
  return value === undefined ? null : JSON.stringify(value);
}

/** The values of a check that the text of a records root's `config.json` holds, each with its key as a sentence names it: its command and its entry of `Check inputs`. */
function checkValues(configText: string | null, check: Check): [string, string | null][] {
  const config = configFrom(configText) ?? {};
  const { config: name } = check.command;
  const entry = (key: string): unknown => {
    const object = config[key];
    return typeof object === "object" && object !== null && !Array.isArray(object) && Object.hasOwn(object, name) ? (object as Record<string, unknown>)[name] : undefined;
  };
  const command = name === BROAD_GATE_CHECK.command.config ? (Object.hasOwn(config, name) ? config[name] : undefined) : entry(HEAVY_COMMANDS_KEY);
  return [
    [name === BROAD_GATE_CHECK.command.config ? `\`${name}\`` : `\`${name}\` of \`${HEAVY_COMMANDS_KEY}\``, valueSaid(command)],
    [`\`${name}\` of \`${CHECK_INPUTS_KEY}\``, valueSaid(entry(CHECK_INPUTS_KEY))],
  ];
}

/**
 * Each value of a check of `checks` that the records root's `config.json`,
 * `config` from the repository's top, holds differently at the commit
 * `target` and where `target` and `base`, a name git reads as a commit, went
 * apart (`commit-reads.ts#branchedAt`, H5 of #768): the check's command and
 * its entry of `Check inputs`, a key one side lacks among them, in the
 * list's order and the command first. Where the commits the two share
 * conflict at `config`, a value is named only where the one at `target`
 * differs from the one at each of them. None where the two share no commit
 * and where nothing differs. A check runs the command the branch's own `config.json` holds, so
 * the inspection's prompt names each, for the inspector to judge whether the
 * branch weakened its own checks. It throws git's words where git cannot
 * read a commit.
 */
export async function checkChanges(worktree: string, config: string, target: string, base: string, checks: readonly Check[]): Promise<CheckChange[]> {
  const fork = await branchedAt(worktree, target, base);
  if (fork === null) return [];
  const { commits, conflicts } = fork.shared;
  if (conflicts.includes(config)) {
    const [after, ...texts] = await Promise.all([target, ...commits].map((commit) => fileAt(worktree, commit, config)));
    return checks.flatMap((check) => {
      const were = texts.map((text) => checkValues(text ?? null, check));
      return checkValues(after ?? null, check).flatMap(([key, value], index): CheckChange[] => {
        const before = commits.map((commit, at) => ({ commit, value: were[at]?.[index]?.[1] ?? null }));
        return before.some((each) => each.value === value) ? [] : [{ check: check.name, key, before, after: value }];
      });
    });
  }
  const [before, after] = await Promise.all([fileAt(worktree, fork.commit, config), fileAt(worktree, target, config)]);
  return checks.flatMap((check) => {
    const was = checkValues(before, check);
    return checkValues(after, check).flatMap(([key, value], index) => (value === was[index]?.[1] ? [] : [{ check: check.name, key, before: was[index]?.[1] ?? null, after: value }]));
  });
}
