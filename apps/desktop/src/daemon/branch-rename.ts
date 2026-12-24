// The rename of a local branch, answered by what stands once git has ended,
// since git's exit code does not say which part of a rename it did not
// finish. Over loose and packed refs git takes the old name away, makes the
// new one, points the `HEAD` of each worktree that stood on the old name at
// the new one, and moves the branch's section of the repository's `config`
// last, and a held lock or a hook can stop it between two of these. Where the
// old name is gone and the rename is not whole, the old name is put back
// here. Whether a work item's branch can be renamed is
// `worktrees.ts#planBranchRename`'s.
import { existsSync, readFileSync } from "node:fs";
import { holdsCommit } from "./commit-reads";
import { CONFIG_LIMIT_MS, inConfigTurn } from "./config-turns";
import { BRANCH_OUTPUT_BYTES, git, gitIn } from "./worktree-git";
import { listedWorktrees } from "./worktree-loss";
import { MAIN_CHECKOUT } from "./worktree-repository";
import { commitRunner } from "./worktree-stands";

/** Where a rename stands: the commit each of the two names is at, or null where no branch bears it, and the folders of the worktrees whose `HEAD` names each. */
interface Standing {
  old: string | null;
  new: string | null;
  onOld: string[];
  onNew: string[];
}

async function standing(repo: string, from: string, to: string): Promise<Standing> {
  // A pattern also matches the refs under it, so each line's ref is compared whole.
  const refs = (await git(repo, ["for-each-ref", "--format=%(objectname) %(refname)", `refs/heads/${from}`, `refs/heads/${to}`])).split("\n");
  const at = (branch: string): string | null => refs.find((line) => line.endsWith(` refs/heads/${branch}`))?.split(" ")[0] ?? null;
  const listed = listedWorktrees(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES));
  const on = (branch: string): string[] => listed.filter((known) => known.branch === branch).map(({ folder }) => folder);
  return { old: at(from), new: at(to), onOld: on(from), onNew: on(to) };
}

/** The file git logs each move of a worktree's `HEAD` in, or null where git names none. */
async function headLogOf(worktree: string): Promise<string | null> {
  if (!existsSync(worktree)) return null;
  return (await gitIn(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "logs/HEAD"])).printed[0] ?? null;
}

/** The commit the newest line of a log of `HEAD` moved it to, or null where the log cannot be read or holds no line. The file is read, since git 2.54 names no entry of the log of a `HEAD` whose branch is gone. */
function newestIn(log: string | null): string | null {
  if (log === null) return null;
  try {
    return readFileSync(log, "utf8").trimEnd().split("\n").at(-1)?.split(" ")[1] ?? null;
  } catch {
    return null;
  }
}

/** The environment of a git that runs none of the repository's hooks: those of its hooks folder, and those its configuration names, which git 2.54 and later run beside them. */
async function withoutHooks(repo: string): Promise<Record<string, string>> {
  const named = (await git(repo, ["config", "--null", "--name-only", "--get-regexp", "^hook\\..*\\.event$"]).catch(() => "")).split("\0").filter((key) => key !== "");
  const set: [string, string][] = [["core.hooksPath", "/dev/null"], ...named.map((key): [string, string] => [`${key.slice(0, -".event".length)}.enabled`, "false"])];
  const given = Number(process.env.GIT_CONFIG_COUNT ?? 0) || 0;
  const env = { ...process.env, GIT_CONFIG_COUNT: String(given + set.length) } as Record<string, string>;
  set.forEach(([key, value], index) => Object.assign(env, { [`GIT_CONFIG_KEY_${String(given + index)}`]: key, [`GIT_CONFIG_VALUE_${String(given + index)}`]: value }));
  return env;
}

const REFLOG = "owlery: put back a rename git did not finish";

/** Git's words, or why git was ended, closed as a sentence. */
const closed = (words: string): string => (/[.!?]$/u.test(words) ? words : `${words}.`);

/** Whether a commit holds another: it is that commit, or descends from it. */
const holds = async (repo: string, holder: string, held: string): Promise<boolean> => holder === held || (await holdsCommit(repo, holder, held));

/**
 * Puts the old name back at the commit `at`, where no branch bears it, and
 * takes the new one away where `made` gives the commit git made it at. It
 * runs no hook of the repository, under a limit of its own. A worktree
 * git had moved on to the new name stands on the old one again before the
 * new one goes. It throws git's words where a step fails, and the steps
 * after it are not taken.
 */
async function putBack(repo: string, from: string, to: string, at: string, made: string | null, onNew: readonly string[], limitMs: number): Promise<void> {
  const back = commitRunner({ limitMs, env: await withoutHooks(repo) });
  const changed = async (folder: string, args: string[], input?: string): Promise<void> => {
    const put = await back(folder, args, input);
    if (put.code !== 0) throw new Error(put.ended ?? (put.said || `git ${args[0] ?? ""} failed`));
  };
  const create = `create refs/heads/${from} ${at}\n`;
  const taken = made === null ? "" : `delete refs/heads/${to} ${made}\n`;
  if (taken === "" || onNew.length === 0) return changed(repo, ["update-ref", "-m", REFLOG, "--stdin"], `start\n${create}${taken}prepare\ncommit\n`);
  await changed(repo, ["update-ref", "-m", REFLOG, "--stdin"], create);
  for (const folder of onNew) await changed(folder, ["symbolic-ref", "-m", REFLOG, "HEAD", `refs/heads/${from}`]);
  await changed(repo, ["update-ref", "--stdin"], taken);
}

/**
 * Renames a local branch in the repository, with `git branch -m` under
 * `limitMs`, in the turn of the repository's `config`
 * (`config-turns.ts#inConfigTurn`), and answers by what stands after it. A
 * worktree that had the branch checked out then stands on the new name, and
 * its folder is untouched.
 *
 * Where git exited 0, it returns null, or, where a branch of the old name
 * stands again, as after a commit made in the worktree while neither name
 * stood, a sentence that says so. Where git did not exit 0, and the branch
 * bears the new name with no worktree left on the old one, it returns a
 * sentence that says what git did not finish, and that other branch too.
 *
 * In every other state it throws git's words, or that git was ended, and the
 * branch keeps its old name. Where git took the old name away, `putBack` puts
 * it back at the commit of the new name git made, and otherwise at the one
 * read before the rename, or at a later one a worktree on the branch logged
 * for its `HEAD` meanwhile that holds it. Where git put the old name back
 * itself at a commit such a later one holds, the branch is moved on to the
 * later one. A branch that bore the new name before is not touched. Where
 * the old name cannot be put back, or stands at a commit that does not hold
 * the branch's, the error names the branch's commit.
 */
export async function renameBranch(repo: string, from: string, to: string, limitMs = CONFIG_LIMIT_MS): Promise<string | null> {
  return inConfigTurn(
    repo,
    async (run) => {
      const before = await standing(repo, from, to);
      const logs = await Promise.all(
        before.onOld.map(async (folder) => {
          const log = await headLogOf(folder);
          return { folder, log, was: newestIn(log) };
        }),
      );
      const ended = await run(repo, ["branch", "-m", from, to]);
      const words = ended.code === 0 ? null : (ended.ended ?? (ended.said || "git branch -m failed"));
      let after: Standing;
      let made: string | null;
      try {
        after = await standing(repo, from, to);
        // The new name is this rename's where none bore it before and it holds the branch's commit.
        made = before.new === null && after.new !== null && before.old !== null && (await holds(repo, after.new, before.old)) ? after.new : null;
      } catch (error) {
        if (words === null) return null;
        throw new Error(`${closed(words)} Owlery could not read what stands after it: ${closed(error instanceof Error ? error.message : String(error))}${before.old === null ? "" : ` The branch ${from} stood at the commit ${before.old}.`}`);
      }
      const again = after.old === null ? "" : ` A branch ${from} stands again beside it, at the commit ${after.old}.`;
      if (words === null) return again === "" ? null : `The branch is now ${to}.${again}`;
      if (made !== null && after.onOld.length === 0 && (after.old === null || after.onNew.length > 0)) return `The branch is now ${to}, but git did not say that it moved the branch's settings in the repository's config: ${closed(words)}${again}`;
      if (before.old === null) throw new Error(words);
      const base = made ?? before.old;
      // A later commit a worktree that stands on the branch still logged for its HEAD since the rename began, or the branch's own: git's way back writes the commit git read first, over one made meanwhile.
      let at = base;
      for (const { folder, log, was } of logs) {
        const now = newestIn(log);
        if (now !== null && now !== was && [...after.onOld, ...after.onNew].includes(folder) && (await holds(repo, now, base).catch(() => false))) at = now;
      }
      if (after.old !== null) {
        if (await holds(repo, after.old, at)) throw new Error(words);
        const moved = at !== base && (await holds(repo, at, after.old)) && (await gitIn(repo, ["update-ref", "-m", REFLOG, `refs/heads/${from}`, at, after.old], await withoutHooks(repo))).failed === false;
        throw new Error(moved ? words : `${closed(words)} The branch ${from} stands at the commit ${after.old}, which does not hold the branch's commit ${at}.`);
      }
      try {
        await putBack(repo, from, to, at, made, after.onNew, limitMs);
      } catch (error) {
        throw new Error(`${closed(words)} Owlery could not put the branch back under its name ${from}: ${closed(error instanceof Error ? error.message : String(error))} The branch's commit is ${at}.`);
      }
      throw new Error(`${closed(words)} Owlery put the branch back under its name ${from}.`);
    },
    limitMs,
  );
}
