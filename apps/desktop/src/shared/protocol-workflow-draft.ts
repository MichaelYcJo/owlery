// The reading of a draft: the text a person edits in the Files tab of a file
// `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json` of a
// work item's worktree, saved or not, read by the loaders a stage's start
// reads the committed file with. `protocol.ts` carries the two messages.
// `src/daemon/workflow-draft.ts` makes the reading, and
// `src/daemon/daemon-workflow-drafts.ts` answers the request.
import type { SharedKind, SharedRead } from "./protocol-adoption";
import { ROOT } from "./protocol-repository";

/** The name of the workflow and of the inspector module the app holds itself, which no file of a repository takes. */
export const OWL_CHAIN = "owl-chain";

/** The folder of the records root that holds a repository's own files of each kind, from the repository's top. */
export const OWN_FOLDERS: Readonly<Record<SharedKind, string>> = { workflow: `${ROOT}/workflows`, inspector: `${ROOT}/inspectors` };

/** The file a draft is of: a workflow's or an inspector module's, and its name, `owl-chain` among the names. */
export interface DraftNamed {
  kind: SharedKind;
  name: string;
}

/** A client's ask for the reading of a draft. `path` is the file's path from the worktree's top, as a `readWorktreeFile` takes one, and one whose read sets `protocol-files.ts#WorktreeFileRead.draft`. `text` is the draft as a save would send it. */
export interface ReadWorkflowDraft {
  type: "readWorkflowDraft";
  requestId: number;
  workItemId: number;
  path: string;
  text: string;
}

/** The loaders' refusal of a draft: `says` is their sentence whole, the one a stage would stop with were the draft committed, but that a module's draft is read under the Owl Chain's skeleton (`src/daemon/workflow-draft.ts`), and `file` and `key` are the file and the key it names, as `src/daemon/workflow.ts#WorkflowRefusal` states them. */
export interface DraftRefusal {
  says: string;
  file: string | null;
  key: string | null;
}

/** What a stage and a workflow of a repository's own files may name, from the lists the loaders refuse by: the providers and the models of a stage, and the inspector modules, `owl-chain` first and then each module file that the commit the draft was read against holds as a plain file, in the order of the names. */
export interface DraftChoices {
  providers: string[];
  models: string[];
  inspectors: string[];
}

/**
 * What a reading of a draft gives. Exactly one of `refusal`, `reads` and
 * `unread` is not null: the loaders' refusal, what they read, or the
 * daemon's sentence of why no reading was made. The draft is read in the
 * place of its file at the commit `head`, whatever the index and the disk
 * hold, and `head` is null where no commit was read. `choices` is present
 * wherever `unread` is null, and absent from a daemon of an earlier build,
 * against which a client offers no menu.
 */
export interface DraftReading {
  head: string | null;
  refusal: DraftRefusal | null;
  reads: SharedRead | null;
  unread: string | null;
  choices?: DraftChoices;
}

/** The daemon's answer to a `readWorkflowDraft`, with the path as the request gave it and what the path names. */
export interface WorkflowDraftRead extends DraftNamed, DraftReading {
  type: "workflowDraft";
  requestId: number;
  workItemId: number;
  path: string;
}
