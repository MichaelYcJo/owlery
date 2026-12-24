// A repository's own inspector module, read as a commit holds it
// (docs/aicd.md, *A workflow as data*): the file
// `agentory/inspectors/<name>.json` of the records root, which holds the form
// of the Owl Chain's module (`workflow.ts#moduleForm`), and the documents and
// the record template of the folder `agentory/inspectors/<name>/` that it
// names by a path that opens with `./`. Each other path it names is the role
// bundle's. The module's stage runs as the inspector, from the bundle's
// definition of the inspector, on one of the aliases a pane's subagent tool
// takes, and its launch carries the record's template whole after the
// documents (`Stage.template`). The file and each file of its folder it names
// are held to the bound and to a plain file at the commit, as a workflow's
// are (`workflow-repository.ts#folderReads`). A copy adopted from another
// repository also holds the key `source` (`copy-source.ts`).
//
// A repository's workflow names its module by its `inspector` key: `owl-chain`
// for the Owl Chain's, or the name of a file of `agentory/inspectors/`
// (`repositoryModules`). The name `owl-chain` is the app's alone in this
// folder as in the workflows' (`workflow-choice.ts#workItemWorkflow`).
//
// A branch that changed its module's file or a file of its folder since the
// commit it last shared with its base runs neither the broad gate nor the
// inspection under it (`moduleChanged`), since those files are the
// inspector's rules and a session of the branch would otherwise write the
// rules of the party that judges its work (docs/aicd.md, *What holds for every
// workflow*). The steps that stop on it call the judgment; the reading of the
// module does not, so the other steps run.
import { OWN_FOLDERS } from "../shared/protocol-workflow-draft";
import type { SkeletonName } from "../shared/protocol-skeletons";
import { pathsSinceFork } from "./commit-reads";
import { withoutSource } from "./copy-source";
import { BUNDLE_MODULES, type Module, type ModuleReads, OWL_CHAIN, type Reading, moduleForm, refuse } from "./workflow";
import { type Held, WORKFLOW_NAME, folderReads, heldJson, heldWithFolder, jsonOrNull, ownPathsAmong } from "./workflow-repository";

/** The folder of the records root that holds a repository's inspector modules, from the repository's top. */
export const INSPECTORS_FOLDER = OWN_FOLDERS.inspector;

/** The file of the inspector module `name`, from the repository's top. */
export const inspectorFileOf = (name: string): string => `${INSPECTORS_FOLDER}/${name}.json`;

/** The folder of the documents and the template of the inspector module `name`'s own, from the repository's top. */
export const inspectorFolderOf = (name: string): string => `${INSPECTORS_FOLDER}/${name}`;

/**
 * The module a workflow file's `inspector` holds, `value`: `owl-chain`, or a
 * name of the grammar a workflow's name holds to. It throws the refusal at
 * the key `inspector` of the file `at` names for any other value.
 */
export function inspectorNamed(at: Reading, value: unknown): string {
  if (value === OWL_CHAIN || (typeof value === "string" && WORKFLOW_NAME.test(value))) return value as string;
  return refuse(at, "inspector", `it names ${JSON.stringify(value)}, and a workflow names the Owl Chain's module ${OWL_CHAIN} or a repository's own by its name, lower-case letters and digits in parts joined by single hyphens, whose file is ${inspectorFileOf("<name>")}`);
}

/**
 * The repository's module `name` as `held` gives what a commit holds at its
 * file and under its folder, each by its path from the repository's top,
 * with the bundle at `bundleDir`, read for a workflow of the skeleton
 * `skeleton`: the form of the Owl Chain's module, its
 * stage's documents and its record read in the folder or the bundle, and the
 * record's template carried by the inspection's launch. Null where `held`
 * holds no file of the name. It throws a `workflow.ts#WorkflowRefusal`,
 * naming the module's file by its path from the repository's top and the
 * key, where the file is no plain file, is past the bound or holds no JSON,
 * at each refusal of a copy's `source` (`copy-source.ts#withoutSource`), and
 * at each refusal of the form.
 */
export function repositoryModuleOf(name: string, held: ReadonlyMap<string, Held>, bundleDir: string, skeleton: SkeletonName): Module | null {
  const file = held.get(inspectorFileOf(name));
  if (file === undefined) return null;
  const at: Reading = { what: "inspector module", file: inspectorFileOf(name), bundleDir };
  return moduleForm(at, withoutSource(at, heldJson(at, file)), name, folderReads(inspectorFolderOf(name), held), true, skeleton);
}

/**
 * How a repository's workflow reads the module it names, as `held` gives
 * what the commit holds: the Owl Chain's from the bundle for `owl-chain`, and
 * the repository's (`repositoryModuleOf`) for another name. It throws the
 * refusal at the workflow file's key `inspector` for a value that is no name
 * (`inspectorNamed`) and for a name whose file the commit does not hold, and
 * each refusal of the module's file.
 */
export function repositoryModules(held: ReadonlyMap<string, Held>): ModuleReads {
  return (at, value, skeleton) => {
    const name = inspectorNamed(at, value);
    if (name === OWL_CHAIN) return BUNDLE_MODULES(at, value, skeleton);
    return repositoryModuleOf(name, held, at.bundleDir, skeleton) ?? refuse(at, "inspector", `it names the module ${name}, and the commit holds no ${inspectorFileOf(name)}`);
  };
}

/** The repository's module a workflow file's text names by its `inspector`, where it names one by a name of the grammar and the text holds that much of the form, or null: the form's reading refuses the rest. */
export function moduleNamedIn(text: string | null): string | null {
  const value = (jsonOrNull(text ?? "") as { inspector?: unknown } | null)?.inspector;
  return typeof value === "string" && value !== OWL_CHAIN && WORKFLOW_NAME.test(value) ? value : null;
}

/** Each path after `./` that a module file's text names as its stage's document or as its record, where the text holds that much of the form. */
function modulePathsNamed(text: string): string[] {
  const json = jsonOrNull(text) as { stage?: { documents?: unknown } | null; record?: unknown } | null;
  const documents = json?.stage?.documents;
  return ownPathsAmong([...(Array.isArray(documents) ? (documents as unknown[]) : []), json?.record]);
}

/**
 * What the commit holds at the file of the module `name` and under its
 * folder, each by its path from the repository's top, with the text of the
 * file and of each document and template of the folder it names by `./`,
 * where each is a plain file within the bound
 * (`workflow-repository.ts#heldWithFolder`). Where `draft` is given, it
 * stands in the place of the module's file. It throws git's words where git
 * cannot read the commit.
 */
export async function moduleHeldAt(worktree: string, commit: string, name: string, draft: string | null = null): Promise<Map<string, Held>> {
  return heldWithFolder(worktree, commit, [], { file: inspectorFileOf(name), folder: inspectorFolderOf(name), named: modulePathsNamed, draft });
}

/** Each of `paths`, each from the repository's top, that is the file of the module `name` or stands under its folder, in their order: none for `owl-chain`, whose files the bundle holds. */
export function moduleChangedPaths(paths: readonly string[], name: string): string[] {
  if (name === OWL_CHAIN) return [];
  const folder = `${inspectorFolderOf(name)}/`;
  return paths.filter((path) => path === inspectorFileOf(name) || path.startsWith(folder));
}

/**
 * Each path of the module `name` that differs between `head` and the state
 * it last shared with `base`, a name git reads as a commit
 * (`commit-reads.ts#pathsSinceFork`), in git's order, and each at which the
 * commits they share conflict, since `head` then holds a party's resolution
 * there. A path that a merge of the base alone brought is none of them, since
 * the merge moves the state the two last shared, and neither is one that a
 * commit they share brought. It throws git's words where git cannot read a commit.
 */
export async function moduleChanged(worktree: string, name: string, head: string, base: string): Promise<string[]> {
  if (name === OWL_CHAIN) return [];
  return moduleChangedPaths((await pathsSinceFork(worktree, base, head)).paths, name);
}

/** The sentence that refuses the broad gate's step and the inspection's where the branch changed the module `name` at `paths`. */
export function moduleChangedSays(name: string, paths: readonly string[]): string {
  return `The branch changed the inspector module ${name} that the work item's workflow names, since the commit it last shared with its base: ${paths.join(", ")}. The module's files are the inspector's rules, so Owlery runs neither the broad gate nor the inspection under a module the branch changed. Merge the module's change on its own, or run the work item under a module its base holds unchanged.`;
}
