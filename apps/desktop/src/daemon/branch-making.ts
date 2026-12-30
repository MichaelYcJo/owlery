// The making of a work item's branch at the commit its worktree stands
// detached at, answered by what stands once git has ended, since git's exit
// code does not say it. `git switch -c` makes the branch and then points the
// worktree's `HEAD` at it, and it can fail or be ended at each of the two. It
// runs no hook of the repository (`git-hooks.ts`). Where the worktree
// is on the branch, the branch is made (`makeBranch`). Where it is not, a
// branch git made is taken away again where git can and nothing else took it
// up (`branchTakenBack`), which the making of the branch that tracks a
// remote's also uses (`worktrees.ts`). What the
// branch is named is `worktrees.ts#branchName`'s.
import { commitRunner, endedAtClose, gitLimitMs } from "./bounded-git";
import { holdsCommit } from "./commit-reads";
import { withoutHooks } from "./git-hooks";
import { BRANCH_OUTPUT_BYTES, branchOfHead, closed, git, gitIn } from "./worktree-git";
import { listedWorktrees } from "./worktree-loss";
import { MAIN_CHECKOUT } from "./worktree-repository";

/** Why a branch was not made, and whether git was ended rather than refused: a git that was ended takes its whole limit again at another try. */
export class BranchNotMade extends Error {
  constructor(
    message: string,
    readonly ended: boolean,
  ) {
    super(message);
  }
}

/**
 * What git did not finish of the making of a work item's branch at its first
 * commit, as the daemon keeps it for the lists. Where the branch was not
 * `made`, git was ended: the commit the worktree's `HEAD` stood at, at which
 * the daemon asks git no more, and why, without a period at its end
 * (`WorkItem.branchOwed`). Where it was made and git did not end well: the
 * commit the worktree's `HEAD` stood at then, and git's words, closed as a
 * sentence (`WorkItem.branchUnfinished`).
 */
export interface BranchOwed {
  made: boolean;
  commit: string;
  said: string;
}

/** The commit a local branch stands at, or null where none bears the name. It throws git's words where git cannot say. */
export async function commitAt(folder: string, name: string): Promise<string | null> {
  // A pattern also matches the refs under it, so each line's ref is compared whole.
  const refs = (await git(folder, ["for-each-ref", "--format=%(objectname) %(refname)", `refs/heads/${name}`])).split("\n");
  return refs.find((line) => line.endsWith(` refs/heads/${name}`))?.split(" ")[0] ?? null;
}

const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/**
 * Takes away a local branch that a git which did not finish left, where it
 * stands at a commit `begun` holds for, one git can have made it at, and no
 * worktree is on it. The removal names that commit, so a branch that moved
 * meanwhile stays, and it runs no hook of the repository. The daemon's close
 * does not end it. It gives an empty text where no branch of the name stands
 * then, and otherwise a sentence, with a space before it, that names the
 * branch and says why it stands.
 */
export async function branchTakenBack(folder: string, name: string, begun: (commit: string) => boolean | Promise<boolean>): Promise<string> {
  try {
    const commit = await commitAt(folder, name);
    if (commit === null) return "";
    const holder = listedWorktrees(await git(folder, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES)).find(({ branch }) => branch === name);
    if (holder !== undefined) return ` The branch ${name} stands at the commit ${commit}, checked out in ${holder.folder}.`;
    if (!(await begun(commit))) return ` A branch ${name} stands at the commit ${commit}, which Owlery did not make it at.`;
    const removed = await commitRunner({ limitMs: gitLimitMs(), env: await withoutHooks(folder) })(folder, ["update-ref", "-d", `refs/heads/${name}`, commit]);
    if (removed.code === 0 || (await commitAt(folder, name)) === null) return "";
    return ` The branch ${name} still stands at the commit ${commit}, and Owlery could not remove it: ${closed(removed.ended ?? (removed.said || "git update-ref failed"))}`;
  } catch (error) {
    return ` Owlery could not read whether a branch ${name} is left: ${closed(wordsOf(error))}`;
  }
}

/**
 * Moves the branch a switch made on to a commit made in the worktree while
 * git switched. Git's switch reads `HEAD`, makes the branch at it, and points
 * `HEAD` at the branch without checking that `HEAD` still names the commit
 * it read, so a commit made in between is left off the branch, its files
 * standing as changes staged on it, as git 2.54 does. `HEAD@{1}`, where
 * `HEAD`'s reflog says it stood before the switch, then names that commit, so
 * the branch is moved on to it where it descends from the commit the branch
 * was made at and the branch still stands there. Where git keeps no reflog of
 * `HEAD`, the branch stays where the switch made it. The move runs no hook of
 * the repository.
 */
async function takeMeanwhile(worktree: string, name: string): Promise<void> {
  const ref = `refs/heads/${name}`;
  try {
    const [made, before] = (await Promise.all([git(worktree, ["rev-parse", "--verify", ref]), git(worktree, ["rev-parse", "--verify", "HEAD@{1}"])])).map((line) => line.trim());
    if (made === undefined || before === undefined || before === made || !(await holdsCommit(worktree, before, made))) return;
    // The old value is checked, so a commit made on the branch since moves nothing back.
    await gitIn(worktree, ["update-ref", "-m", "owlery: take the commit made while the branch was made", ref, before, made]);
  } catch {
    // The branch stands, and the worktree is on it.
  }
}

/**
 * Makes the branch `name` at the commit the worktree's `HEAD` is detached at,
 * and puts the worktree on it, with `git switch --quiet -c` in the worktree:
 * one command, which git refuses where a rebase, a merge, a cherry-pick, a
 * revert or a `git am` is under way, and where a branch bears the name. It
 * runs under `bounded-git.ts#gitLimitMs`, and `ended`, the signal of the
 * daemon's close, ends it as the limit does. The worktree's files are
 * untouched. A commit made in the worktree meanwhile is on the branch
 * (`takeMeanwhile`).
 *
 * It gives null where git exited 0. Where git did not, and the worktree is on
 * the branch git made, it gives git's words, or that git was ended: the
 * branch is made, and the caller says what git did not finish
 * (`protocol-work-item.ts#madeButSays`). In every other state it throws a `BranchNotMade` with
 * those words, and the worktree stands detached, at a commit made there
 * meanwhile too. A branch git made by then is taken away again
 * (`branchTakenBack`), and one that stays is named in the error. Nothing is
 * taken away where a branch bore the name right before the command, or where
 * git could not say.
 */
export async function makeBranch(worktree: string, name: string, ended?: AbortSignal): Promise<string | null> {
  const headNow = async (): Promise<string> => (await git(worktree, ["rev-parse", "--verify", "HEAD"])).trim();
  // The commit HEAD stood at, where no branch bore the name yet, and null where one did or git could not say.
  const before = await commitAt(worktree, name).then((commit) => (commit === null ? headNow() : null)).catch(() => null);
  const made = await commitRunner({ limitMs: gitLimitMs(), ended, aborted: endedAtClose })(worktree, ["switch", "--quiet", "-c", name]);
  if (made.code === 0) {
    await takeMeanwhile(worktree, name);
    return null;
  }
  const words = made.ended ?? (made.said || "git switch failed");
  const notMade = (left: string): BranchNotMade => new BranchNotMade(left === "" ? words : `${closed(words)}${left}`, made.ended !== null);
  if (before === null) throw notMade("");
  // `HEAD` names a branch that does not stand where git was ended in between, so both are read.
  if ((await branchOfHead(worktree)) === name && (await commitAt(worktree, name).catch(() => null)) !== null) {
    await takeMeanwhile(worktree, name);
    return words;
  }
  // The switch reads HEAD after the read above, so it can have made the branch at a commit made in between, which HEAD then still holds.
  throw notMade(await branchTakenBack(worktree, name, async (commit) => commit === before || ((await holdsCommit(worktree, commit, before)) && (await holdsCommit(worktree, await headNow(), commit)))));
}
