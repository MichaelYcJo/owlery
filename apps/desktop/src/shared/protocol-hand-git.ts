// What the messages of a person's own git acts in a work item's Changes tab
// carry. The messages themselves stand in `protocol.ts`, the daemon answers
// them in `src/daemon/daemon-hand-git.ts`, the index acts run in
// `src/daemon/index-acts.ts`, the commit in `src/daemon/hand-commit.ts` and
// the push in `src/daemon/hand-push.ts`.

/**
 * What an index act does. `stage` puts a file or one hunk of the source
 * `unstaged` into git's index, and `unstage` takes a file or one hunk of the
 * source `staged` out of it (`protocol-diff.ts#DiffSource`).
 */
export type IndexAct = "stage" | "unstage";

/** The source an act reads its file from: the changes not staged for a stage, and the staged changes for an unstage. */
export const ACT_SOURCE: Readonly<Record<IndexAct, "unstaged" | "staged">> = { stage: "unstaged", unstage: "staged" };
