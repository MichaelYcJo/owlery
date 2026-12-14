// What the messages of a person's own git acts in a work item's Changes tab,
// and of a person's save of a file in its Files tab, carry. The messages
// themselves stand in `protocol.ts`, the daemon answers them in
// `src/daemon/daemon-hand-git.ts`, the index acts run in
// `src/daemon/index-acts.ts`, the commit in `src/daemon/hand-commit.ts`, the
// push in `src/daemon/hand-push.ts` and the save in `src/daemon/hand-save.ts`.

/**
 * What an index act does. `stage` puts a file or one hunk of the source
 * `unstaged` into git's index, and `unstage` takes a file or one hunk of the
 * source `staged` out of it (`protocol-diff.ts#DiffSource`).
 */
export type IndexAct = "stage" | "unstage";

/** The source an act reads its file from: the changes not staged for a stage, and the staged changes for an unstage. */
export const ACT_SOURCE: Readonly<Record<IndexAct, "unstaged" | "staged">> = { stage: "unstaged", unstage: "staged" };

/**
 * What a save of a worktree's file asks. `path` is a path from the
 * worktree's top, as a `readWorktreeFile` takes one. `text` is the file's
 * whole new content, which the daemon writes as its UTF-8 bytes and changes
 * in nothing, so a client sends each line break as the file holds it. `read`
 * is the value `protocol-files.ts#FileEdit.read` the edit started from.
 * `message` is the commit's message, read only where the save commits.
 */
export interface FileSave {
  path: string;
  text: string;
  read: string;
  message: string;
}

/**
 * What a save that wrote the file answers. `commit` is the new commit,
 * whole, or null where nothing was committed. `uncommitted` is null where
 * `commit` is a commit, and otherwise the daemon's sentence of why the save
 * committed nothing, or git's output as git printed it where git refused
 * the commit.
 */
export interface FileSaved {
  commit: string | null;
  uncommitted: string | null;
}
