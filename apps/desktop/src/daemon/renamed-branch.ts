// What became of a work item's branch that is gone: the names a rename made
// outside Owlery gave it, as git's own log tells of them. Git writes one line
// for each rename, in the log of the branch, which moves with it, and in the
// log of the `HEAD` of each worktree that stands on it, in words it does not
// translate. This module reads those lines and follows them name by name,
// forward to what a gone branch became (`branchBecame`) and back to what a
// branch was called before (`namesBefore`), and changes nothing. When it is asked, and what the daemon does with a name, are
// `daemon-branch-follow.ts#BranchFollowSubject`'s. It also holds the sentence
// the window shows of a branch that is gone and was not followed.
import { shellQuote } from "./hooks";
import { codeSpan } from "./release-close";
import type { NotTaken } from "./renamed-routing";
import { BRANCH_OUTPUT_BYTES, git, gitIn } from "./worktree-git";

/** A commit a branch was known to stand at, and when, in milliseconds. */
export interface Stood {
  commit: string;
  at: number;
}

/** The work item whose branch was not found: its repository's folder, its worktree, the branch's name as the store holds it, when the work item was made, in milliseconds, and the head the daemon last read of that branch, or null where it read none since it started. */
export interface Missed {
  repo: string;
  worktree: string;
  branch: string;
  createdAt: number;
  read: Stood | null;
}

/** What git says of the branch: that it stands after all, or the names of the standing branches it may have become, none where no line tells of a rename of it. `known` is whether a commit of the branch is known, which each of the names then holds. */
export type Became = { stands: true } | { stands: false; names: string[]; known: boolean };

/** The words git opens the line of a rename with. */
const RENAMED = "Branch: renamed refs/heads/";
/** A line as `READ` has git print it: the log it stands in, when git wrote it, in seconds, the commit it moved to, and git's words. No branch's name holds white space or `@{`. */
const LINE = /^(\S+)@\{(\d+)\}\t([0-9a-f]+)\t(.*)$/u;
/** Git's words for a rename. */
const RENAME = /^Branch: renamed refs\/heads\/(\S+) to refs\/heads\/(\S+)$/u;
/** Git's words for a `HEAD` moved from one branch or commit to another, by `git checkout`, `git switch` or a bisect. */
const MOVED = /^checkout: moving from (\S+) to (\S+)$/u;
/** Git's words for a rebase that leaves the branch, and for one that comes back to it. */
const REBASE = /^rebase[^(]*\((start|finish|abort)\): (?:returning to refs\/heads\/(\S+))?/u;
/** The read of a log. The person's configuration can have git start their signing program for each signed commit, write its answer in another encoding or the times another way, and an option here holds against each. */
const READ = ["log", "--walk-reflogs", "--no-show-signature", "--encoding=UTF-8", "--date=unix", "--format=%gD%x09%H%x09%gs"];
/** What `READ` is given to print the lines of a rename alone. */
const RENAMES = `--grep-reflog=${RENAMED}`;

/** One line of a log: when git wrote it, in seconds, the commit, and git's words. */
interface Logged {
  at: number;
  commit: string;
  said: string;
}

/** One rename a log tells of. */
interface Rename {
  at: number;
  from: string;
  to: string;
}

/** The lines of each log, by the log's name as git prints it, the oldest first. */
function linesIn(printed: readonly string[]): Map<string, Logged[]> {
  const logs = new Map<string, Logged[]>();
  for (const line of printed) {
    const [, log, at, commit, said] = LINE.exec(line) ?? [];
    if (log === undefined || commit === undefined || said === undefined) continue;
    const lines = logs.get(log);
    if (lines === undefined) logs.set(log, [{ at: Number(at), commit, said }]);
    else lines.push({ at: Number(at), commit, said });
  }
  // Git prints the newest line of a log first.
  for (const lines of logs.values()) lines.reverse();
  return logs;
}

/** The renames among the lines of a log, in its order. */
const renamesIn = (lines: readonly Logged[]): Rename[] =>
  lines.flatMap(({ at, said }) => {
    const [, from, to] = RENAME.exec(said) ?? [];
    return from === undefined || to === undefined ? [] : [{ at, from, to }];
  });

/** What the log of a `HEAD` tells of a branch: the last line git wrote while the `HEAD` stood on it, or null where it tells of none, and the renames it tells of after that line. */
function headOn(lines: readonly Logged[], branch: string): { last: Logged | null; after: Rename[] } {
  let last: Logged | null = null;
  let after: Rename[] = [];
  let on: string | null = null;
  let before: Logged | null = null;
  for (const line of lines) {
    const [rename] = renamesIn([line]);
    const [, from = rename?.from, to = rename?.to] = MOVED.exec(line.said) ?? [];
    const rebase = REBASE.exec(line.said);
    // The first line that names what the `HEAD` stood on tells it of the lines before.
    if (from === branch && on !== branch) [last, after] = [before, []];
    if (to !== undefined) on = to;
    else if (rebase !== null) on = rebase[2] ?? null;
    if (rename !== undefined) after.push(rename);
    if (on === branch) [last, after] = [line, []];
    before = line;
  }
  return { last, after };
}

/** Whether the branch holds the commit: in its history, or in its log, which keeps what a rebase, a reset or an amend took out of its history. */
export async function holds(repo: string, branch: string, commit: string): Promise<boolean> {
  const ref = `refs/heads/${branch}`;
  if (!(await gitIn(repo, ["merge-base", "--is-ancestor", commit, ref])).failed) return true;
  return (await gitIn(repo, ["log", "--walk-reflogs", "--no-show-signature", "--format=%H", ref, "--"])).printed.includes(commit);
}

/**
 * What became of the branch. Its lines are read from the logs of the
 * repository's local branches and from the log of the worktree's `HEAD`,
 * where the worktree stands, and each log is followed by itself, from the
 * work item's name on, in the order git wrote it. A line older than the work
 * item is of another branch that bore the name, and is passed over, and so is
 * one older than the last line git wrote while the worktree's `HEAD` stood on
 * the branch.
 *
 * Another branch can have borne the name within the work item's life too, so a
 * name is given only where its branch holds the last commit known of the work
 * item's: the head the daemon last read of it, or the commit of that line of
 * the `HEAD`'s log where it is the later one (`holds`). Where neither is known,
 * as once a daemon started again with the worktree's folder gone, every name
 * is given, and `known` is false.
 *
 * The end of a branch's own log is taken only where it is that branch: a copy
 * takes the log of the branch it was made from with it, so its log can end at
 * that branch. The end of the `HEAD`'s log is taken where a branch of the name
 * stands. It throws git's words where git cannot read the repository.
 */
export async function branchBecame({ repo, worktree, branch, createdAt, read }: Missed): Promise<Became> {
  const standing = new Set((await git(repo, ["for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads"], BRANCH_OUTPUT_BYTES)).split("\n"));
  if (standing.has(branch)) return { stands: true };
  const ofBranches = linesIn((await git(repo, [...READ, RENAMES, "--branches"], BRANCH_OUTPUT_BYTES)).split("\n"));
  // Git reads no log where the worktree's folder is gone or its `HEAD` names a branch that is, and then the branches' logs alone tell.
  const { last, after } = headOn(linesIn((await gitIn(worktree, [...READ, "HEAD", "--"])).printed).get("HEAD") ?? [], branch);
  // The log holds seconds, so a line of the second the work item was made in is not older than it.
  const since = Math.max(Math.floor(createdAt / 1000), last?.at ?? 0);
  const endOf = (renames: readonly Rename[]): string => renames.reduce((name, { at, from, to }) => (at >= since && from === name ? to : name), branch);
  const ends = [...[...ofBranches].map(([log, lines]) => [log, endOf(renamesIn(lines))] as const).filter(([log, end]) => log === end).map(([, end]) => end), endOf(after)];
  const names = [...new Set(ends)].filter((name) => standing.has(name));
  const known = last !== null && (read === null || last.at >= Math.floor(read.at / 1000)) ? last.commit : (read?.commit ?? null);
  if (known === null) return { stands: false, names, known: false };
  const held = await Promise.all(names.map((name) => holds(repo, name, known)));
  return { stands: false, names: names.filter((_, index) => held[index]), known: true };
}

/** A branch whose earlier names are asked for, and when its work item was made, in milliseconds. */
export interface Bearer {
  branch: string;
  createdAt: number;
}

/** A name a branch bore, from when until when, in the seconds git's logs hold. */
export interface Borne {
  name: string;
  from: number;
  until: number;
}

/**
 * The names each branch given bore before, by the branch, the latest first, as
 * the branch's own log tells of its renames, each with the time the branch
 * bore it. The first of them it bore from where its log begins, which a branch
 * made anew under a name begins anew. A name given up before the work item was
 * made is passed over. It reads git once, and once more where a branch bore
 * another name, and throws git's words where git cannot read a branch.
 */
export async function namesBefore(repo: string, of: readonly Bearer[]): Promise<Map<string, Borne[]>> {
  const logs = async (branches: readonly string[], ...only: string[]): Promise<Map<string, Logged[]>> =>
    branches.length === 0 ? new Map<string, Logged[]>() : linesIn((await git(repo, [...READ, ...only, ...branches.map((branch) => `refs/heads/${branch}`), "--"], BRANCH_OUTPUT_BYTES)).split("\n"));
  const renames = await logs(of.map(({ branch }) => branch), RENAMES);
  const lead = of.map(({ branch, createdAt }) => {
    const back: Rename[] = [];
    for (const rename of renamesIn(renames.get(`refs/heads/${branch}`) ?? []).reverse()) if (rename.to === (back.at(-1)?.from ?? branch)) back.push(rename);
    return { branch, back, given: back.filter(({ at }) => at >= Math.floor(createdAt / 1000)).length };
  });
  const whole = await logs(lead.filter(({ given }) => given > 0).map(({ branch }) => branch));
  return new Map(lead.map(({ branch, back, given }) => {
    const begun = whole.get(`refs/heads/${branch}`)?.[0]?.at ?? 0;
    return [branch, back.slice(0, given).map(({ from, at }, index) => ({ name: from, from: back[index + 1]?.at ?? begun, until: at })).filter(({ name }) => name !== branch)];
  }));
}

/** The commit a push of this clone last sent to the remote's branch that `ref` tracks while a branch bore its name, as the log of `ref` tells, or null where it tells of none: the line of a fetch is no push. */
export async function pushedWhile(repo: string, ref: string, { from, until }: Borne): Promise<string | null> {
  const lines = linesIn((await gitIn(repo, [...READ, "--grep-reflog=^update by push", ref, "--"])).printed).get(ref) ?? [];
  return lines.findLast(({ at }) => at >= from && at <= until)?.commit ?? null;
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
 * worktree has that branch checked out too. The name stands in it as one word
 * of the shell, and the command as a code span, which the window draws without
 * its fence. Where nothing but the old name lets the work item go on
 * (`NotTaken.once`), the sentence gives that way alone.
 */
export function branchGoneSays(branch: string, found: (NotTaken & { names: readonly string[] }) | null): string {
  if (found === null) return `The branch ${branch} is gone, and git's log tells of no rename of it to a branch that stands. If another branch holds the work, run ${codeSpan(`git branch -m ${shellQuote(branch)}`)} where that branch is checked out, in the work item's worktree or in another folder, and Owlery reads the work item again.`;
  const { names, why, once } = found;
  const one = names.length === 1;
  return `The branch ${branch} is gone, and git's log ${one ? `tells of a branch ${branch} that was renamed to` : "leads from a branch of that name to"} ${listed(names)}. Owlery has not taken ${one ? "that name" : "any of these names"}: ${why}. ${once === null ? "Owlery reads the work item" : `The work item can go on once ${once}. Owlery also reads it`} again once the branch that holds the work is named ${branch} again.`;
}
