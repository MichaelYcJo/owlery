// The reading of a draft of a workflow file or an inspector module file: which
// path of a worktree is one (`draftNamed`), and what the loaders read of a
// text put in the place of that file at a commit (`draftReading`). It states
// no rule of a form: the loaders refuse and read
// (`workflow-repository.ts#repositoryWorkflowOf`,
// `inspector-repository.ts#repositoryModuleOf`), and the draft stands in
// their read of the commit, so a stage's start on a commit of the same text
// stops with the same sentence. The documents and definitions of the file's
// folder are the commit's, as a stage reads them.
import type { DraftNamed, DraftReading } from "../shared/protocol-workflow-draft";
import { sharedRead } from "./adoption";
import { INSPECTORS_FOLDER, inspectorFileOf, moduleHeldAt } from "./inspector-repository";
import { OWL_CHAIN, WorkflowRefusal } from "./workflow";
import { refuseOwlChainHeld, workflowHeldAt } from "./workflow-choice";
import { type Held, WORKFLOWS_FOLDER, WORKFLOW_NAME, heldAt } from "./workflow-repository";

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

/**
 * The loaders' reading of `draft` as the text of the file `named` names at
 * the commit `head`, with the bundle at `bundleDir`: what they read, or their
 * refusal. A module's draft is read alone, as the listing of a shared source
 * reads one (`adoption.ts#sharedRead`). It throws git's words where git
 * cannot read the commit.
 */
export async function draftReading(worktree: string, head: string, named: DraftNamed, draft: string, bundleDir: string): Promise<DraftReading> {
  try {
    const held = await heldWithDraft(worktree, head, named, draft);
    return { head, refusal: null, reads: sharedRead(named.kind, named.name, held, bundleDir), unread: null };
  } catch (error) {
    if (error instanceof WorkflowRefusal) return { head, refusal: { says: error.message, file: error.file, key: error.key }, reads: null, unread: null };
    throw error;
  }
}
