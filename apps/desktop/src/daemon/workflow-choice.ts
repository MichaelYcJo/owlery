// Which workflow a work item runs (docs/aicd.md, *Where a workflow is
// stored, and how one is shared*): the one the row `Workflow` of its
// `routing.md` names, otherwise the one the key `Workflow` of the records
// root's `config.json` names, otherwise the Owl Chain. A name is a
// repository's workflow's (`workflow-repository.ts#WORKFLOW_NAME`) or
// `owl-chain`, which names the Owl Chain in either place. The row and the key
// are read as the work item's commit holds them, and so are the workflow's
// file and the inspector module it names, at the commit the step owed is read
// at (`workItemWorkflow`).
//
// A row or a key that does not read, a name whose file the commit does not
// hold, a file the loader refuses, a module the workflow names that the
// commit does not hold or the loader refuses, and a commit that holds a file
// of the name `owl-chain` in either folder are each refused with a sentence
// that names the file and the key, or the row, and no workflow is read in
// their place, as no stage runs on a model nobody chose under a `Models` row
// that does not read. No code of Owlery writes the row or the key. The chain
// command reads the workflow through `workItemWorkflow`, and the daemon's
// parts through the reader the daemon gives them (`workflowReader`). The
// verdict block names the workflow the inspected commit chooses and the
// module that workflow names (`inspectorChoiceAt`), and the prompts of a
// round and of the inspection name the files of the workflow the branch
// changed (`workflowChanged`).
import { relative, sep } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { fileAt, pathsSinceFork } from "./commit-reads";
import { ROUTING_FILE } from "./decision-record";
import { inspectorFileOf, inspectorNamed, moduleHeldAt, moduleNamedIn, repositoryModules } from "./inspector-repository";
import { configFrom } from "./records-place";
import { WORKFLOW_LABEL, routeRows } from "./routing-declaration";
import { OWL_CHAIN, type Workflow, WorkflowRefusal, loadWorkflow } from "./workflow";
import { type Held, WORKFLOW_NAME, heldAt, jsonOrNull, owlChainHeldSays, repositoryWorkflowOf, workflowFileOf, workflowFolderOf } from "./workflow-repository";

/** The records root's `config.json`, from the repository's top. */
const CONFIG_FILE = `${ROOT}/config.json`;

/** What a name holds to, as a refusal of the row or the key says it. */
const NAME_SAYS = `It holds one workflow's name, lower-case letters and digits in parts joined by single hyphens, as \`${OWL_CHAIN}\` or the name of a file of ${ROOT}/workflows/.`;

/** A work item's choice of a workflow: the name, and where it was named, as a sentence names the place, or null where neither the row nor the key names one and the Owl Chain runs. */
export interface WorkflowChoice {
  name: string;
  namedBy: string | null;
}

/**
 * The workflow the values of a routing's `Workflow` rows and the text of the
 * records root's `config.json` choose: the one row's value, otherwise the
 * key's, otherwise `owl-chain`. `routingFile` is the routing's path from the
 * repository's top, which a refusal names. A `config.json` that holds no JSON
 * object holds no key. It throws a `workflow.ts#WorkflowRefusal` that names
 * the routing and the row where the row is written twice or holds no name,
 * and one that names `config.json` and the key where the key holds no
 * string, an empty one, or no name.
 */
export function workflowChosen(rows: readonly string[], routingFile: string, configText: string | null): WorkflowChoice {
  const row = `the row \`${WORKFLOW_LABEL}\` of ${routingFile}`;
  const rowRefused = (part: string): WorkflowRefusal => new WorkflowRefusal(`The row \`${WORKFLOW_LABEL}\` of ${routingFile} does not read: ${part}. ${NAME_SAYS}`);
  if (rows.length > 1) throw rowRefused("it is written twice");
  const value = rows[0];
  if (value !== undefined) {
    if (value === "") throw rowRefused("it holds no name");
    if (!WORKFLOW_NAME.test(value)) throw rowRefused(`\`${value}\` is no workflow's name`);
    return { name: value, namedBy: row };
  }
  const config = configFrom(configText);
  if (config === null || !(WORKFLOW_LABEL in config)) return { name: OWL_CHAIN, namedBy: null };
  const keyRefused = (part: string): WorkflowRefusal => new WorkflowRefusal(`The key \`${WORKFLOW_LABEL}\` of ${CONFIG_FILE} does not read: ${part}. ${NAME_SAYS}`);
  const key = config[WORKFLOW_LABEL];
  if (typeof key !== "string") throw keyRefused(`it holds ${JSON.stringify(key)}, which is no string`);
  if (key === "") throw keyRefused("it holds an empty string");
  if (!WORKFLOW_NAME.test(key)) throw keyRefused(`${JSON.stringify(key)} is no workflow's name`);
  return { name: key, namedBy: `the key \`${WORKFLOW_LABEL}\` of ${CONFIG_FILE}` };
}

/**
 * The choice of the work item at `directory` of the worktree, with its row
 * and the key read as the commit `commit` holds them (`workflowChosen`). A
 * `directory` that is null holds no routing, and the key alone chooses. The
 * choice is a name, whatever files the commit holds. It throws as
 * `workflowChosen` throws, and git's words where git cannot read the commit.
 */
export async function workflowChoiceAt(worktree: string, directory: string | null, commit: string): Promise<WorkflowChoice> {
  const routingFile = directory === null ? null : [...relative(worktree, directory).split(sep), ROUTING_FILE].join("/");
  const [routingText, configText] = await Promise.all([routingFile === null ? null : fileAt(worktree, commit, routingFile), fileAt(worktree, commit, CONFIG_FILE)]);
  return workflowChosen(routeRows(routingText ?? "")?.workflow ?? [], routingFile ?? "", configText);
}

/**
 * Throws the refusal of a commit that holds the file of `owl-chain` in the
 * workflows' folder or the inspectors'
 * (`workflow-repository.ts#owlChainHeldSays`), which stops every stage of a
 * work item, as `held` gives what the commit holds at the two files.
 */
export function refuseOwlChainHeld(held: ReadonlyMap<string, Held>): void {
  const says = owlChainHeldSays(held, [workflowFileOf(OWL_CHAIN), inspectorFileOf(OWL_CHAIN)]);
  if (says !== null) throw new WorkflowRefusal(says);
}

/**
 * What the commit holds of the workflow `name` and of the inspector module
 * its file names, as the loaders read them (`workflow-repository.ts#heldAt`,
 * `inspector-repository.ts#moduleHeldAt`), with `draft` in the place of the
 * workflow's file where one is given (`workflow-draft.ts`). It throws the
 * refusal of a commit that holds a file of `owl-chain`
 * (`refuseOwlChainHeld`), and git's words where git cannot read the commit.
 */
export async function workflowHeldAt(worktree: string, commit: string, name: string, draft: string | null = null): Promise<Map<string, Held>> {
  const held = await heldAt(worktree, commit, name, [inspectorFileOf(OWL_CHAIN)], draft);
  refuseOwlChainHeld(held);
  const module = moduleNamedIn(held.get(workflowFileOf(name))?.text ?? null);
  return module === null ? held : new Map([...held, ...(await moduleHeldAt(worktree, commit, module))]);
}

/**
 * The workflow the work item at `directory` of the worktree runs, with its
 * row, its key and its files read as the commit `head` holds them, and the
 * bundle at `bundleDir`: the Owl Chain's, read from the bundle, for the name
 * `owl-chain`, and the repository's file otherwise, with the inspector
 * module it names: the Owl Chain's from the bundle, or the repository's file
 * of the name, read at the same commit (`inspector-repository.ts`). A
 * `directory` that is null holds no routing, and the key alone chooses. It
 * throws a `workflow.ts#WorkflowRefusal` with the sentence of a choice that
 * does not read (`workflowChoiceAt`), of a commit that holds the file of
 * `owl-chain` in the workflows' folder or the inspectors'
 * (`refuseOwlChainHeld`), whichever workflow the work
 * item runs, of a name whose file the commit does not hold, and of the
 * loader's refusal of a file, the module's among them, and git's words where
 * git cannot read the commit.
 */
export async function workItemWorkflow(worktree: string, directory: string | null, head: string, bundleDir: string): Promise<Workflow> {
  const choice = await workflowChoiceAt(worktree, directory, head);
  const held = await workflowHeldAt(worktree, head, choice.name);
  if (choice.name === OWL_CHAIN) return loadWorkflow(bundleDir);
  const workflow = repositoryWorkflowOf(choice.name, held, bundleDir, repositoryModules(held));
  if (workflow === null) throw new WorkflowRefusal(`The workflow ${choice.name} that ${choice.namedBy ?? "the work item"} names has no file: the work item's commit holds no ${workflowFileOf(choice.name)}.`);
  return workflow;
}

/**
 * The workflow the work item at `directory` of the worktree chooses at the
 * commit `commit` (`workflowChoiceAt`), and the inspector module that
 * workflow names there: `owl-chain` under the Owl Chain, and the `inspector`
 * of the repository's workflow file as the commit holds it otherwise, which a
 * verdict block's `workflow:` and `inspector:` lines name. It reads no more of
 * the module than its name, since the inspection it names was handed from
 * the module the full reading gave. It throws a `workflow.ts#WorkflowRefusal`
 * with the sentence of a choice that does not read, of a name whose file the
 * commit does not hold, and of a file that holds no JSON object or whose
 * `inspector` is no module's name (`inspector-repository.ts#inspectorNamed`),
 * and git's words where git cannot read the commit.
 */
export async function inspectorChoiceAt(worktree: string, directory: string | null, commit: string): Promise<{ workflow: string; inspector: string }> {
  const choice = await workflowChoiceAt(worktree, directory, commit);
  if (choice.name === OWL_CHAIN) return { workflow: OWL_CHAIN, inspector: OWL_CHAIN };
  const file = workflowFileOf(choice.name);
  const text = await fileAt(worktree, commit, file);
  if (text === null) throw new WorkflowRefusal(`The workflow ${choice.name} that ${choice.namedBy ?? "the work item"} names has no file: the work item's commit holds no ${file}.`);
  const json = jsonOrNull(text);
  const at = { what: "workflow file", file, bundleDir: "" } as const;
  if (typeof json !== "object" || json === null || Array.isArray(json)) throw new WorkflowRefusal(`The workflow file ${file} holds no JSON object, so no inspector module is named in it.`, { file, key: null });
  return { workflow: choice.name, inspector: inspectorNamed(at, (json as { inspector?: unknown }).inspector) };
}

/** The files of a work item's workflow that its branch changed: the workflow's name, and each path from the repository's top, in git's order; and, where there is one, those of the paths at which the commits the branch and its base share conflict. */
export interface WorkflowChanged {
  workflow: string;
  paths: readonly string[];
  conflicts?: readonly string[];
}

/**
 * What the branch changed of the workflow the work item at `directory` of the
 * worktree chooses at the commit `head` (`workflowChoiceAt`): each path that
 * is the workflow's file or stands under its folder and that differs between
 * `head` and the state it last shared with `base`, a name git reads as a
 * commit, or at which the commits they share conflict
 * (`commit-reads.ts#pathsSinceFork`). A path that a merge of the base
 * alone brought is none of them, since the merge moves the state the two
 * last shared. Null where the workflow is `owl-chain`, where no such path
 * differs, and where the choice does not read, since the stage's launch then
 * stops with the choice's refusal. It throws git's words where git cannot
 * read a commit.
 */
export async function workflowChanged(worktree: string, directory: string | null, head: string, base: string): Promise<WorkflowChanged | null> {
  let choice: WorkflowChoice;
  try {
    choice = await workflowChoiceAt(worktree, directory, head);
  } catch (error) {
    if (error instanceof WorkflowRefusal) return null;
    throw error;
  }
  if (choice.name === OWL_CHAIN) return null;
  const file = workflowFileOf(choice.name);
  const folder = `${workflowFolderOf(choice.name)}/`;
  const own = (path: string): boolean => path === file || path.startsWith(folder);
  const changed = await pathsSinceFork(worktree, base, head);
  const paths = changed.paths.filter(own);
  const conflicts = changed.conflicts.filter(own);
  return paths.length === 0 ? null : { workflow: choice.name, paths, ...(conflicts.length === 0 ? {} : { conflicts }) };
}

/** How the daemon's parts read the workflow of the work item at `directory` of the worktree as the commit `head` holds it, or null where they read none. It throws as `workItemWorkflow` throws. */
export type WorkflowReader = (worktree: string, directory: string | null, head: string) => Promise<Workflow | null>;

/** The bundle's workflow as it stands, the Owl Chain's, which the Settings dialog shows beside each stage's default, or null where the daemon was given no bundle or the loader refuses its files. */
export function bundleWorkflow(bundleDir: string | undefined): Workflow | null {
  if (bundleDir === undefined) return null;
  try {
    return loadWorkflow(bundleDir);
  } catch {
    return null;
  }
}

/**
 * The reader the daemon gives its parts (`daemon.ts#Daemon`): the work item's
 * workflow at a commit (`workItemWorkflow`) with the bundle at `bundleDir`,
 * and null for every work item where the daemon was given no bundle, so a
 * launch then names no stage and the adapter reads its own.
 */
export function workflowReader(bundleDir: string | undefined): WorkflowReader {
  if (bundleDir === undefined) return () => Promise.resolve(null);
  return (worktree, directory, head) => workItemWorkflow(worktree, directory, head, bundleDir);
}
