// What the daemon's process has under way that its stop ends: each git of
// `bounded-git.ts`, `worktree-snapshot.ts` and `worktree-bases.ts`, each `gh`
// and git of `github.ts#runProcess`, each read of `read-bound.ts`, the reading
// of the hooks' names before a git among them, the `du` of an archive
// (`worktree-archive.ts`), and the copying of a new worktree's files
// (`worktree-setup.ts`). Each names itself here as it starts and takes its
// name back as it ends. Some seconds after the daemon's close began it ends
// those that still run and name an end (`endReads`, called by
// `daemon.ts#Daemon.close`), and the process kills what is left right before
// it ends, at the stop's bound or by itself (`killUnderWay`, called by
// `stop-limit.ts`). A git that deletes a worktree's
// files is ended by neither, since one cut in the middle leaves a folder that
// no git command removes.
//
// The state is the process's, as the limit of `bounded-git.ts#setGitLimit` is,
// so of two daemons in one process the close of one ends what both have under
// way. The daemon's process runs one.

/** How long, in milliseconds, a git that starts after the reads were ended may run. */
export const LATE_GIT_MS = 2000;

/** One thing under way: its name, which holds git's command and no path; whether it deletes a worktree's files now; what ends it as at its limit, or null where the end of the reads leaves it to its own; and what kills it at once. */
export interface UnderWay {
  name: string;
  deletes: () => boolean;
  end: (() => void) | null;
  kill: () => void;
}

const running = new Set<UnderWay>();
/** Whether a close has ended the reads and has not ended itself. */
let ended = false;
/** The names of what a stop ended, each once, in the order it was ended. */
const stopped = new Set<string>();
/** When the last deletion ended, on the clock of `performance.now`, or null where none has. */
let deletedAt: number | null = null;

/** Names what starts as under way, and gives the call that takes it off again, which its end makes once. */
export function begins(one: UnderWay): () => void {
  running.add(one);
  return () => {
    if (running.delete(one) && one.deletes()) deletedAt = performance.now();
  };
}

/** Ends each thing under way as at its limit, but for a git that deletes and one that has no such end. What starts from here on is held to `readsEnded` until `closeEnded`. */
export function endReads(): void {
  ended = true;
  for (const one of [...running]) {
    if (one.end === null || one.deletes()) continue;
    stopped.add(one.name);
    one.end();
  }
}

/** Whether the daemon's close has ended the reads: a git that starts now has `LATE_GIT_MS`, and a snapshot and a copy start nothing. */
export const readsEnded = (): boolean => ended;

/** Notes the name of a git the stop ended that started after the reads were ended. */
export const endedLate = (name: string): void => void stopped.add(name);

/** The daemon's close has ended, so a git that starts now has its own limit again. */
export function closeEnded(): void {
  ended = false;
}

/** The names of what a stop ended so far, each once. */
export const stoppedNames = (): string[] => [...stopped];

/** The names of what is under way now, each once. */
export const namesUnderWay = (): string[] => [...new Set([...running].map(({ name }) => name))];

/** How long ago, in milliseconds, the last git that deletes ended: 0 while one runs, and null where none has run. */
export function sinceDeletion(): number | null {
  if ([...running].some((one) => one.deletes())) return 0;
  return deletedAt === null ? null : performance.now() - deletedAt;
}

/** Kills what is under way at once, but for a git that deletes, and notes its name as one the stop ended. */
export function killUnderWay(): void {
  for (const one of [...running]) {
    if (one.deletes()) continue;
    stopped.add(one.name);
    one.kill();
  }
}
