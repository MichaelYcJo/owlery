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
 * Puts the old name back, where no branch bears it. Where `made`, git made
 * the new name in this rename, and `git branch -m` takes it back: it moves
 * the branch's log, which git had moved to the new name, and it takes the
 * commit the new name stands at by then, one made meanwhile among them.
 * Otherwise, and where that move was ended with neither name standing, the
 * old name is made at the commit `at`. Each worktree still on the new name
 * is then pointed at the old one where it is one of `ours`, the worktrees
 * that stood on the branch before the rename, or where this rename's new
 * name is gone. Where the new name is another branch, a worktree of `ours`
 * stays on it.
 *
 * It gives sentences that say what stands: that the branch was put back, or
 * where such a worktree stays, or, where another process moved a name
 * meanwhile, that the old name does not hold the commit `at`. A further one
 * says where the settings the config held for another branch of the new name
 * ended, where a lock kept them from their place.
 *
 * No hook of the repository runs, and each command has the limit to itself.
 * What stands after the move says how it ended, since a held lock of
 * `config` fails it after it moved the branch. It throws git's words where
 * the old name does not stand, where the move failed and the new name still
 * stands, and where a worktree cannot be pointed at the old name. The new
 * name is then made again where none bears it, so that worktree stands on a
 * branch.
 */
async function putBack(repo: string, from: string, to: string, at: string, made: boolean, ours: readonly string[], limitMs: number): Promise<string> {
  const env = await withoutHooks(repo);
  /** Runs one git, and gives null, or why it did not exit 0. */
  const back = async (folder: string, args: string[], input?: string): Promise<string | null> => {
    const put = await commitRunner({ limitMs, env })(folder, args, input);
    return put.code === 0 ? null : (put.ended ?? (put.said || `git ${args[0] ?? ""} failed`));
  };
  const make = (name: string): Promise<string | null> => back(repo, ["update-ref", "-m", REFLOG, "--stdin"], `create refs/heads/${name} ${at}\n`);
  // The move takes the settings the config holds under the new name with it. The rename had moved none there yet, so what stands there is another branch's, and it is kept out of the move.
  const sections = (): Promise<string[] | null> => git(repo, ["config", "--local", "--null", "--name-only", "--list"]).then((keys) => keys.split("\0").map((key) => key.slice(0, key.lastIndexOf("."))), () => null);
  const kept = made && (await sections())?.includes(`branch.${to}`) === true;
  if (kept) await back(repo, ["config", "--local", "--rename-section", `branch.${to}`, `owlery-kept.${to}`]);
  let said = made ? await back(repo, ["branch", "-m", to, from]) : await make(from);
  if (kept) await back(repo, ["config", "--local", "--rename-section", `owlery-kept.${to}`, `branch.${to}`]);
  const held = kept ? await sections() : null;
  // A lock on the config that came or went between these commands leaves those settings elsewhere.
  const settings = held === null || held.includes(`branch.${to}`) ? "" : ` The settings the repository's config held for the branch ${to} now stand under ${held.includes(`owlery-kept.${to}`) ? `owlery-kept.${to}` : `branch.${from} beside its own, and git takes the later of two values`}.`;
  let now = await standing(repo, from, to);
  if (made && now.old === null && now.new === null) {
    said = await make(from);
    now = await standing(repo, from, to);
  }
  if (now.old === null || (said !== null && now.new !== null)) throw new Error(`${closed(said ?? `no branch ${from} stands`)}${settings}`);
  // Where this rename's new name is gone, a worktree another process switched to it goes back with it.
  for (const folder of now.onNew.filter((each) => ours.includes(each) || (made && now.new === null))) {
    if (!made && now.new !== null) return `Owlery made the branch ${from} again at the commit ${now.old}, but the worktree ${folder} stands on the branch ${to}, at the commit ${now.new}.`;
    const stays = await back(folder, ["symbolic-ref", "-m", REFLOG, "HEAD", `refs/heads/${from}`]);
    if (stays === null) continue;
    if (now.new === null) await make(to);
    throw new Error(`${closed(stays)}${settings}`);
  }
  // Another process can have moved either name between the read before this and the move, which takes what it finds.
  if (!(await holds(repo, now.old, at))) return `The branch ${from} stands at the commit ${now.old}, which does not hold the branch's commit ${at}.${settings}`;
  return `Owlery put the branch back under its name ${from}.${settings}`;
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
 * sentence that says what git did not finish, and that other branch too. That
 * sentence also names the commit read before the rename where the branch
 * does not hold it, as after an amend made meanwhile.
 *
 * In every other state it throws git's words, or that git was ended, and the
 * branch keeps its old name. Where git took the old name away, `putBack` puts
 * it back: with its log at the commit of the new name where git had made
 * that one, and otherwise at the commit read before the rename, or at a
 * later one a worktree on the branch logged for its `HEAD` meanwhile that
 * holds it. The new name is this rename's where none bore it before and its
 * log holds the line git writes there of the rename, or, where it has no
 * log, where it holds the branch's commit. Where git put the old name back
 * itself at a commit such a later one holds, the branch is moved on to the
 * later one, and where a worktree on it logged one that the branch does not
 * hold and that does not descend from it, as an amended one, the error names
 * that commit. A branch that bore the new name before is not touched. Where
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
      let made: string | null = null;
      // What the branch's name does not hold, where git took a commit that a worktree put in the place of the one read.
      let off = "";
      try {
        after = await standing(repo, from, to);
        if (before.new === null && after.new !== null && before.old !== null) {
          const held = await holds(repo, after.new, before.old);
          // Git moves the branch's log to the new name and logs the rename there, in words it does not translate, before it makes that name. So the log tells this rename's branch from one another process made meanwhile. Where the repository keeps no log of it, the commit tells.
          const log = (await gitIn(repo, ["log", "--walk-reflogs", "--encoding=UTF-8", "--format=%gs", `refs/heads/${to}`])).printed;
          if (log.length === 0 ? held : log.includes(`Branch: renamed refs/heads/${from} to refs/heads/${to}`)) made = after.new;
          if (!held && made !== null) off = ` When git ended, the branch stood at the commit ${made}, which does not hold ${before.old}, the commit read before the rename.`;
        }
      } catch (error) {
        if (words === null) return null;
        throw new Error(`${closed(words)} Owlery could not read what stands after it: ${closed(error instanceof Error ? error.message : String(error))}${before.old === null ? "" : ` The branch ${from} stood at the commit ${before.old}.`}`);
      }
      const again = after.old === null ? "" : ` A branch ${from} stands again beside it, at the commit ${after.old}.`;
      if (words === null) return again === "" ? null : `The branch is now ${to}.${again}`;
      if (made !== null && after.onOld.length === 0 && (after.old === null || after.onNew.length > 0)) return `The branch is now ${to}, but git did not say that it moved the branch's settings in the repository's config: ${closed(words)}${off}${again}`;
      if (before.old === null) throw new Error(words);
      const base = made ?? before.old;
      // A later commit a worktree that stands on the branch still logged for its HEAD since the rename began, or the branch's own: git's way back writes the commit git read first, over one made meanwhile.
      let at = base;
      for (const { folder, log, was } of logs) {
        const now = newestIn(log);
        if (now !== null && now !== was && [...after.onOld, ...after.onNew].includes(folder) && (await holds(repo, now, base).catch(() => false))) at = now;
      }
      if (after.old !== null) {
        if (await holds(repo, after.old, at)) {
          for (const { folder, log, was } of logs) {
            const now = newestIn(log);
            if (now === null || now === was || !after.onOld.includes(folder) || (await holds(repo, after.old, now).catch(() => true))) continue;
            throw new Error(`${closed(words)} The branch ${from} stands at the commit ${after.old}, and the commit ${now}, made in ${folder} meanwhile, is not on it.`);
          }
          throw new Error(words);
        }
        const onward = at !== base && (await holds(repo, at, after.old)) && (await gitIn(repo, ["update-ref", "-m", REFLOG, `refs/heads/${from}`, at, after.old], await withoutHooks(repo))).failed === false;
        throw new Error(onward ? words : `${closed(words)} The branch ${from} stands at the commit ${after.old}, which does not hold the branch's commit ${at}.`);
      }
      let back: string;
      try {
        back = await putBack(repo, from, to, at, made !== null, before.onOld, limitMs);
      } catch (error) {
        throw new Error(`${closed(words)} Owlery could not put the branch back under its name ${from}: ${closed(error instanceof Error ? error.message : String(error))} The branch's commit is ${at}.`);
      }
      throw new Error(`${closed(words)} ${back}${off}`);
    },
    limitMs,
  );
}
