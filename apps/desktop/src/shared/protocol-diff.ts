// What the messages of a work item's Changes tab carry: the source a client
// asks for, the two sides it is read between, each file of its list, the
// hunks and lines of one file, and the turn a source of an agent's turn
// names. The messages themselves stand in `protocol.ts`, and the daemon
// reads them from git in `src/daemon/diff-reads.ts`.

/**
 * What the tab shows, one at a time. `branch` is the head against the commit
 * it last shares with the work item's base branch as the clone holds it, or
 * against the work item's `baseCommit` where no base branch is recorded, the
 * branch names no commit or the two share none. `staged` is the index against
 * `HEAD`. `unstaged` is the worktree against the index, with each untracked
 * file git does not ignore as added. `turn` is the work item's last turn of
 * an agent in one of its panes: the snapshot of the worktree the daemon wrote
 * at the turn's end against the one it wrote at its prompt, or, while the
 * turn runs, the worktree at the request against the prompt's. `commit` is
 * that commit against its first parent, or against an empty tree for a root
 * commit, named by its hash, whole or shortened.
 */
export type DiffSource = { kind: "branch" } | { kind: "staged" } | { kind: "unstaged" } | { kind: "turn" } | { kind: "commit"; commit: string };

/** One side a source is read at: a commit, whole; a tree, as the empty tree a root commit is read against or a snapshot of a turn; the index; or the worktree, as a running turn is read to. */
export type DiffSide = { commit: string } | { tree: string } | "index" | "worktree";

/**
 * One file a source changed. `path` is from the worktree's top, as it stands
 * on disk, and a moved file is two: one deleted and one added. `binary` is
 * true where git counts no lines of the file. The two counts are null where
 * `binary` is true, and for an untracked folder that is a repository of its
 * own and a submodule with `submodule`, whose `binary` is false. `submodule`
 * is set by the source `unstaged` alone, on a submodule whose commit did not
 * move: `changed` where a file inside it changed, and `unread` where none is
 * known to have and something in it was not looked at or could not be
 * compared. Its `status` is `modified`. A daemon of an earlier build names no
 * such submodule.
 */
export interface DiffFileEntry {
  path: string;
  status: "added" | "deleted" | "modified";
  binary: boolean;
  added: number | null;
  removed: number | null;
  submodule?: "changed" | "unread";
}

/** What the source `unstaged` gives of the inside of a submodule: the changed files, by the bytes of their paths inside it, 500 at most, with how many there are, and a whole sentence for each thing that was not looked at or could not be compared. */
export interface SubmoduleInside {
  files: { path: string; status: DiffFileEntry["status"] }[];
  count: number;
  unread: string[];
}

/**
 * One line of a hunk, as git printed it without its mark. `old` is its number
 * on the side the source is read from, and `new` on the side it is read to: an
 * added line has `new` alone, a removed line `old` alone, and a context line
 * both. `noNewline` is set on the line that git's "No newline at end of file"
 * follows.
 */
export interface DiffLine {
  kind: "context" | "added" | "removed";
  text: string;
  old: number | null;
  new: number | null;
  noNewline?: true;
}

/** One of git's unified hunks: its whole `@@` line as git printed it, its four numbers, and its lines. A count git leaves out of the `@@` line is 1. */
export interface DiffHunk {
  header: string;
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: DiffLine[];
}

/** What a file of a source holds: its hunks, with what changed inside it where it is a submodule, which stands beside no hunk where its commit did not move; that it is binary; that its diff passes the daemon's bound, with its counts; or that the source no longer changes it. */
export type DiffFileBody = { kind: "text"; hunks: DiffHunk[]; submodule?: SubmoduleInside } | { kind: "binary" } | { kind: "too-large"; added: number | null; removed: number | null } | { kind: "gone" };

/**
 * A turn of an agent in a pane, as the daemon sends it beside the source of
 * the last turn: the pane and its name, when the turn started and ended,
 * what ended it, whether its start snapshot was written after the hook's
 * wait ended, and whether another pane of the work item had a turn running
 * during it. `pane` is the pane's tab's name, or its kind's name where the
 * tab has none. `endedAt` and `endedBy` are null while the turn runs.
 */
export interface TurnInfo {
  paneId: number;
  pane: string;
  startedAt: number;
  endedAt: number | null;
  endedBy: "stop" | "failure" | "interrupt" | "pane-ended" | null;
  lateStart: boolean;
  beside: boolean;
}
