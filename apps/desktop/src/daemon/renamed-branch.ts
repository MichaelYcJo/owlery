// What became of a work item's branch that is gone: the names a rename made
// outside Owlery gave it, as git's own log tells of them. Git writes one line
// for each rename, in the log of the branch, which moves with it, and in the
// log of the `HEAD` of each worktree that stands on it, in words it does not
// translate. This module reads those lines and follows them name by name, and
// changes nothing. When it is asked, and what the daemon does with a name, are
// `daemon-branch-follow.ts#BranchFollowSubject`'s. It also holds the sentence
// the window shows of a branch that is gone and was not followed.
import { shellQuote } from "./hooks";
import type { NotTaken } from "./renamed-routing";
import { BRANCH_OUTPUT_BYTES, git, gitIn } from "./worktree-git";

/** The work item whose branch was not found: its repository's folder, its worktree, the branch's name as the store holds it, and when the work item was made, in milliseconds. */
export interface Missed {
  repo: string;
  worktree: string;
  branch: string;
  createdAt: number;
}

/** What git says of the branch: that it stands after all, or the names of the standing branches it may have become, none where no line tells of a rename of it. */
export type Became = { stands: true } | { stands: false; names: string[] };

/** The words git opens the line of a rename with. */
const RENAMED = "Branch: renamed refs/heads/";
/** A line as `READ` has git print it: the log it stands in, when git wrote it, in seconds, and the two names. No branch's name holds white space or `@{`. */
const LINE = /^(\S+)@\{(\d+)\}\tBranch: renamed refs\/heads\/(\S+) to refs\/heads\/(\S+)$/u;
/** The read of the lines of a log. The person's configuration can have git start their signing program for each signed commit, write its answer in another encoding or the times another way, and an option here holds against each. */
const READ = ["log", "--walk-reflogs", "--no-show-signature", "--encoding=UTF-8", "--date=unix", `--grep-reflog=${RENAMED}`, "--format=%gD%x09%gs"];

/** One rename a log tells of. */
interface Rename {
  at: number;
  from: string;
  to: string;
}

/** The renames each log tells of, by the log's name as git prints it, the oldest first. */
function renamesIn(printed: readonly string[]): Map<string, Rename[]> {
  const logs = new Map<string, Rename[]>();
  for (const line of printed) {
    const [, log, at, from, to] = LINE.exec(line) ?? [];
    if (log === undefined || from === undefined || to === undefined) continue;
    // Git prints the newest line of a log first.
    logs.set(log, [{ at: Number(at), from, to }, ...(logs.get(log) ?? [])]);
  }
  return logs;
}

/**
 * What became of the branch. Its lines are read from the logs of the
 * repository's local branches and from the log of the worktree's `HEAD`,
 * where the worktree stands, and each log is followed by itself, from the
 * work item's name on, in the order git wrote it. A line older than the work
 * item is of another branch that bore the name, and is passed over.
 *
 * The end of a branch's own log is taken only where it is that branch: a copy
 * takes the log of the branch it was made from with it, so its log can end at
 * that branch. The end of the `HEAD`'s log is taken where a branch of the name
 * stands. It throws git's words where git cannot read the repository.
 */
export async function branchBecame({ repo, worktree, branch, createdAt }: Missed): Promise<Became> {
  const standing = new Set((await git(repo, ["for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads"], BRANCH_OUTPUT_BYTES)).split("\n"));
  if (standing.has(branch)) return { stands: true };
  const ofBranches = renamesIn((await git(repo, [...READ, "--branches"], BRANCH_OUTPUT_BYTES)).split("\n"));
  // Git reads no log where the worktree's folder is gone or its `HEAD` names a branch that is, and then the branches' logs alone tell.
  const ofHead = renamesIn((await gitIn(worktree, [...READ, "HEAD"])).printed);
  // The log holds seconds, so a line of the second the work item was made in is not older than it.
  const since = Math.floor(createdAt / 1000);
  const endOf = (renames: readonly Rename[]): string => renames.reduce((name, { at, from, to }) => (at >= since && from === name ? to : name), branch);
  const ends = [...[...ofBranches].filter(([log, renames]) => endOf(renames) === log), ...ofHead].map(([, renames]) => endOf(renames));
  return { stands: false, names: [...new Set(ends)].filter((name) => standing.has(name)) };
}

/** Names in a sentence, the last two joined by "and". */
const listed = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`);

/**
 * What the window says of a work item's branch that is gone and was not
 * followed (`WorkItem.branchGone`), `found` being the names the branch may
 * have by now with why none was taken, or null where git's log leads to no
 * branch that stands. It names the way back that holds in each case: the
 * branch that holds the work bears the old name again. The command renames
 * the branch of whichever folder it runs in, so it serves where another
 * worktree has that branch checked out too, and the name stands in it as one
 * word of the shell.
 */
export function branchGoneSays(branch: string, found: (NotTaken & { names: readonly string[] }) | null): string {
  if (found === null) return `The branch ${branch} is gone, and git's log tells of no rename of it to a branch that stands. If another branch holds the work, run \`git branch -m ${shellQuote(branch)}\` where that branch is checked out, in the work item's worktree or in another folder, and Owlery reads the work item again.`;
  const { names, why, once } = found;
  const one = names.length === 1;
  return `The branch ${branch} is gone, and git's log ${one ? "says that it was renamed to" : "leads from it to"} ${listed(names)}. Owlery has not taken ${one ? "that name" : "any of these names"}: ${why}. The work item can go on once ${once}. Owlery also reads it again once the branch that holds the work is named ${branch} again.`;
}
