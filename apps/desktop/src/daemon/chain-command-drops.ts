// The chain command's `drops` (`frame/design.md` H2 of #825): the runs of
// lines the merge under way in the worktree it is run in drops, read from
// what is staged (`merge-drops.ts#mergeDrops`), which a pane's session reads
// once every conflict is staged and before it commits the merge. It reads
// where it runs itself, since the read of `chain-command-here.ts#here`
// refuses a worktree in which a merge is under way, and it reads no work
// item's directory, no branch and no base. It writes no ref, no index and no
// file of the worktree, and asks the daemon nothing.
import { execFile } from "node:child_process";
import { type DroppedRun, type PathNotRead, mergeDrops } from "./merge-drops";
import { namingPointers } from "./submodule-pointers";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";
import { type CommandContext, Refusal, USAGE, gitSays, parsed } from "./chain-command-here";

/** What `drops` prints: the merged commit, the runs and the paths not read as `merge-drops.ts#mergeDrops` gives them, and each tracked path whose file differs from what is staged, which a commit that stages it holds in another form. */
export interface DropsSaid {
  merged: string;
  runs: DroppedRun[];
  notRead: PathNotRead[];
  unstaged: string[];
}

/** The count of the fields before the path in each kind of entry of `git status --porcelain=v2` that names a tracked path out of conflict, which the reading has refused before: a changed one, and a renamed or copied one, whose path is followed by the path it came from. */
const BEFORE_PATH: Readonly<Record<string, number>> = { "1": 8, "2": 9 };

/**
 * The tracked paths of the worktree whose top is `top` whose file differs
 * from what is staged, from the top, or why git could not list them. The
 * listing runs under the person's own configuration of git, as the `git add`
 * that would stage them does. It is read from `git status`, which takes no
 * lock under `--no-optional-locks`, so the refresh of the index it makes to
 * tell a file whose time alone moved is not written; `git diff` writes it
 * under that option too. A submodule is among them where its commit moved
 * (`submodule-pointers.ts`).
 */
function unstagedOf(top: string): Promise<string[] | { why: string }> {
  return new Promise((done) => {
    execFile("git", namingPointers(["--no-optional-locks", "status", "--porcelain=v2", "-z", "--untracked-files=no"]), { cwd: top, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error !== null) {
        const first = (stderr.trim().split("\n")[0] ?? "").trim();
        return done({ why: first !== "" ? first : "`git status` exited with an error" });
      }
      const unstaged: string[] = [];
      const entries = stdout.split("\0");
      for (let index = 0; index < entries.length; index += 1) {
        const fields = (entries[index] ?? "").split(" ");
        const before = BEFORE_PATH[fields[0] ?? ""];
        if (before === undefined) continue;
        // The path a renamed or copied path came from is the next entry.
        if (fields[0] === "2") index += 1;
        if (fields[1]?.[1] !== ".") unstaged.push(fields.slice(before).join(" "));
      }
      done(unstaged);
    });
  });
}

/**
 * Prints what the merge under way in the worktree drops. It takes no option
 * and no word after its name. It throws a `Refusal` where the folder is in no
 * worktree, and with the reading's reason where the reading reads nothing:
 * no merge is under way, a path is still in conflict, the merge brings more
 * than one commit, the two sides share no commit or more than one, or a git
 * command fails, with the first line git wrote to its error output; and with
 * git's first line where the listing of the paths not staged fails.
 */
export async function drops(context: CommandContext, args: readonly string[]): Promise<DropsSaid> {
  const { positional } = parsed(args, []);
  if (positional.length > 0) throw new Refusal(`\`drops\` takes no word after its name.\n${USAGE}`);
  const top = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (top === null || top === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and \`drops\` reads the merge under way in a worktree.`);
  const read = await mergeDrops(top);
  if (read.why !== null || read.merged === null) throw new Refusal(`\`drops\` reads nothing: ${(read.why ?? "").replace(/\.$/u, "")}.`);
  const unstaged = await unstagedOf(top);
  if ("why" in unstaged) throw new Refusal(`\`drops\` cannot list the paths whose file differs from what is staged: ${unstaged.why.replace(/\.$/u, "")}.`);
  return { merged: read.merged, runs: read.runs, notRead: read.notRead, unstaged };
}
