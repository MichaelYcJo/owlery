// What the messages of a work item's Files tab carry: one entry of a folder of
// the worktree with its mark against the base, and the answers' fields for a
// folder and for a file the worktree holds. The messages themselves stand in
// `protocol.ts`, and the daemon reads them in `src/daemon/file-reads.ts`.

import type { DraftNamed } from "./protocol-workflow-draft";

/**
 * One entry of a folder of a work item's worktree. `name` is the last part of
 * its path. `kind` is `repository` for a folder that holds a repository of
 * its own, and `link` for a symbolic link, which the daemon does not follow.
 * `ignored` is true where git ignores the entry. `change` is how the entry
 * differs from the commit the branch last shares with its base, counting what
 * is committed, staged, not staged and untracked: `added`, `modified` or
 * `deleted` for a file, a link or a repository, `holds` for a folder that
 * holds such a file at any depth, and null for an entry no change touches and
 * for every ignored entry. A deleted file is an entry though the disk holds it
 * no more. A submodule something changed inside is `modified`, and `added`
 * where the branch added it. `unread` is true for a submodule whose `change` is null and
 * that Owlery could not look at whole, so nothing says whether it changed. A
 * daemon of an earlier build sends no `unread`, and marks no submodule whose
 * files alone changed.
 */
export interface FolderEntry {
  name: string;
  kind: "file" | "folder" | "link" | "repository";
  ignored: boolean;
  change: "added" | "modified" | "deleted" | "holds" | null;
  unread?: true;
}

/** What a read of a folder holds: the entries, folders and repositories first, each group in the order of the bytes of the names, and the whole hash of the commit the marks are read against, null where none could be read and no entry is marked. */
export interface FolderRead {
  from: string | null;
  entries: FolderEntry[];
}

/**
 * What a read of a file says of editing it from the window
 * (`src/daemon/hand-save.ts#editOf`). `read` names the bytes the read's
 * `text` was decoded from: two reads give the same `read` exactly where the
 * bytes are the same, and a client compares it for equality and reads
 * nothing else from it. `readOnly` is the daemon's sentence of why the file
 * cannot be edited whatever runs in the work item, or null: a path that names
 * a file or a folder in other letters than its folder holds it by, a closing
 * record of the work item's directory, bytes that are not UTF-8, line breaks
 * that are not every one `\n` or every one `\r\n`, a path under a repository
 * inside the worktree, a path under a `.git` folder, and a file whose save
 * git cannot say commits or not. `commits` is whether
 * a save of the file as read would commit it: true where the branch's head,
 * the index and the disk hold the file alike and no ignore rule names it.
 */
export interface FileEdit {
  read: string;
  readOnly: string | null;
  commits: boolean;
}

/**
 * What a read of one path of the worktree holds. `text` is the file's whole
 * text, and null where the path holds no file, a folder, a binary file, a
 * file past the daemon's bound or a link. `link` is the path a link names,
 * and null for anything else. `differs` is true where the file, as git cleans it
 * through the path's attributes, differs from the file the side the request
 * named holds at the path, or where one of the two holds no file; false where
 * they are the same; and null
 * where the request named no side, its side can no longer be read, or `text`
 * is null because the file is binary, past the daemon's bound or a link, since
 * no line of it is drawn.
 */
export interface WorktreeFileRead {
  text: string | null;
  binary: boolean;
  tooLarge: boolean;
  link: string | null;
  differs: boolean | null;
  /** What the read says of editing the file, null where `text` is null. A daemon of an earlier build sends no such field, and a client reads its absence as a file it cannot edit until the daemon restarts. */
  edit?: FileEdit | null;
  /** The workflow file or the inspector module file the path is, whose text a client may ask the loaders' reading of (`protocol-workflow-draft.ts#ReadWorkflowDraft`), and null for every other path and where `text` is null. A daemon of an earlier build sends no such field, and a client then asks for no reading. */
  draft?: DraftNamed | null;
  /** True where a folder stands at the path, which a submodule is, and `text` is then null. A daemon of an earlier build sends no such field, and a client then says that no file stands there. */
  folder?: true;
}
