// The reading of a draft of a workflow file or an inspector module file: which
// path of a worktree is one (`draftNamed`), and what the loaders read of a
// text put in the place of that file at a commit, with the values a stage and
// a workflow may name there (`draftReading`). It states
// no rule of a form: the loaders refuse and read
// (`workflow-repository.ts#repositoryWorkflowOf`,
// `inspector-repository.ts#repositoryModuleOf`), and the draft stands in
// their read of the commit, so a stage's start that stops on the file at a
// commit of the same text gives the same sentence. The draft of a module's
// own file is read under the Owl Chain's skeleton, so a stage of a workflow of
// another skeleton names that one where it refuses the module's role. The
// documents and definitions of the file's
// folder are the commit's, as a stage reads them.
import type { DraftChoices, DraftNamed, DraftReading } from "../shared/protocol-workflow-draft";
import { MODEL_CHOICES } from "../shared/stage-models";
import { sharedRead } from "./adoption";
import { INSPECTORS_FOLDER, inspectorFileOf, moduleHeldAt } from "./inspector-repository";
import { OWL_CHAIN, PROVIDERS, WorkflowRefusal } from "./workflow";
import { refuseOwlChainHeld, workflowHeldAt } from "./workflow-choice";
import { type Held, WORKFLOWS_FOLDER, WORKFLOW_NAME, heldAt, heldWithFolder } from "./workflow-repository";

/** The folder of each kind's files, from the repository's top. */
const FOLDERS = [
  ["workflow", WORKFLOWS_FOLDER],
  ["inspector", INSPECTORS_FOLDER],
] as const;

/** The workflow file or the inspector module file a path from the worktree's top is, or null for every other path: a file `<name>.json` directly in the folder of its kind, whose name holds to the grammar of a name, `owl-chain` among the names. */
export function draftNamed(path: string): DraftNamed | null {
  for (const [kind, folder] of FOLDERS) {
    if (!path.startsWith(`${folder}/`) || !path.endsWith(".json")) continue;
    const name = path.slice(folder.length + 1, -".json".length);
    if (WORKFLOW_NAME.test(name)) return { kind, name };
  }
  return null;
}

/** What the commit would hold of the named file with the draft in its place: a workflow's with the module it names, and a module's alone. It throws the refusal of a commit that holds a file of `owl-chain`, the draft's among them, since no stage of the work item starts on such a commit. */
async function heldWithDraft(worktree: string, commit: string, { kind, name }: DraftNamed, draft: string): Promise<Map<string, Held>> {
  if (kind === "workflow") return workflowHeldAt(worktree, commit, name, draft);
  const [owlChain, module] = await Promise.all([heldAt(worktree, commit, OWL_CHAIN, [inspectorFileOf(OWL_CHAIN)]), moduleHeldAt(worktree, commit, name, draft)]);
  const held = new Map([...owlChain, ...module]);
  refuseOwlChainHeld(held);
  return held;
}

/** What a stage may name as its provider and its model, by the lists the loaders refuse by, and a workflow as its inspector module at the commit: `owl-chain`, then each module file the commit holds as a plain file, in the order of the names. It throws git's words where git cannot read the commit. */
async function draftChoices(worktree: string, commit: string): Promise<DraftChoices> {
  const held = await heldWithFolder(worktree, commit, [`${INSPECTORS_FOLDER}/`], null);
  const modules = [...held].flatMap(([path, { plain }]) => {
    const name = plain ? draftNamed(path)?.name : undefined;
    return name === undefined || name === OWL_CHAIN ? [] : [name];
  });
  return { providers: [...PROVIDERS], models: [...MODEL_CHOICES], inspectors: [OWL_CHAIN, ...modules.sort()] };
}

/**
 * The loaders' reading of `draft` as the text of the file `named` names at
 * the commit `head`, with the bundle at `bundleDir`: what they read, or their
 * refusal, and either way the values the file may name there
 * (`draftChoices`). A module's draft is read alone, as the listing of a
 * shared source reads one (`adoption.ts#sharedRead`). It throws git's words
 * where git cannot read the commit.
 */
export async function draftReading(worktree: string, head: string, named: DraftNamed, draft: string, bundleDir: string): Promise<DraftReading> {
  const read = async (): Promise<Pick<DraftReading, "refusal" | "reads">> => {
    try {
      return { refusal: null, reads: sharedRead(named.kind, named.name, await heldWithDraft(worktree, head, named, draft), bundleDir) };
    } catch (error) {
      if (error instanceof WorkflowRefusal) return { refusal: { says: error.message, file: error.file, key: error.key }, reads: null };
      throw error;
    }
  };
  // One read after the other, so a refusal of git leaves no other git of the reading at work.
  const answer = await read();
  return { head, ...answer, unread: null, choices: await draftChoices(worktree, head) };
}
