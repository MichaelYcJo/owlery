// Whether the commits of the default branch that a release's pull request
// lacks change nothing (issue #1696). A release that a merge commit closed
// leaves that commit on the default branch, and the release's branch does not
// take it, so from the second release on that branch the head lacks commits of
// its base's tip. Git merges two commits by what each changed since the
// commit they share. Where the tip's tree is that shared commit's tree, the
// default branch changed nothing since, so the merge has the head's tree, the
// one the checks ran on, whatever algorithm makes it. A commit made on the
// default branch alone is in the tip's tree and not in the shared one's, and
// so are the changes of a release squashed or rebased into it, whose own
// commits the two do not share.
//
// GitHub's comparison counts the commits the head lacks (`base-tip.ts`) and
// says nothing of what they change, so git answers here, in the repository's
// folder, on the tip as its own fetch reads it. The close of a release asks
// it in the turn of its merge (`release-merge.ts#delegatedMerge`). A work
// item's merge and a settle's do not: their bases move by changes.
import { joinedWithAnd } from "./daemon-text";
import { type ReleaseGit, fetchTip } from "./release-close-github";

/** How many of the files the default branch changed the sentence names. */
const FILES_NAMED = 3;

/** The files as the sentence names them: the first `FILES_NAMED`, and how many more there are. */
function filesNamed(paths: readonly string[]): string {
  const named = paths.slice(0, FILES_NAMED).map((path) => `\`${path}\``);
  const more = paths.length - named.length;
  return joinedWithAnd(more === 0 ? named : [...named, `${String(more)} more ${more === 1 ? "file" : "files"}`]);
}

/**
 * What of the default branch `base` holds the merge of the commit `head`, the
 * head of the pull request from the release's branch `branch`, as one
 * sentence, or null where `base` changed nothing since the one newest commit
 * the two share. `git` runs in the repository's folder, which holds `head`.
 * It fetches the tip of `base` from `remote`. The merge is held where the
 * tip's tree is not the shared commit's, with the files that differ; where
 * the two share no commit or more than one newest commit, since no one tree
 * then says what `base` changed; and where a call of git fails or was ended,
 * with git's words. It never throws and stores nothing but the fetch's
 * remote-tracking branch.
 */
export async function baseChangeSays(git: ReleaseGit, { remote, base, branch, head }: { remote: string; base: string; branch: string; head: string }): Promise<string | null> {
  const ways = `Merge \`${base}\` into \`${branch}\` by a merge commit, which keeps the commits of \`${base}\`, and Owlery merges once the checks have passed on it, or merge the pull request on GitHub yourself.`;
  try {
    const tip = await fetchTip(git, remote, base);
    // `<head>...<tip>` prints the two and each commit `git merge-base --all` names, that one after a `^`. Where they share none it prints the two alone and exits with 0, where `merge-base` exits with 1 as at a failure.
    const shared = (await git(["rev-parse", `${head}...${tip}`])).split("\n").filter((line) => line.startsWith("^")).map((line) => line.slice(1));
    const [from] = shared;
    if (from === undefined || shared.length > 1) return `\`${base}\` holds commits \`${branch}\` lacks, and git cannot tell what they change, since the two share ${from === undefined ? "no commit" : "more than one newest commit"}, so Owlery does not merge the release's pull request. ${ways}`;
    const [tipTree, sharedTree] = (await git(["rev-parse", `${tip}^{tree}`, `${from}^{tree}`])).trim().split("\n");
    if (tipTree === sharedTree) return null;
    const changed = (await git(["diff", "--name-only", "--no-renames", "-z", from, tip, "--"])).split("\0").filter((path) => path !== "");
    return `\`${base}\` holds changes \`${branch}\` was not checked with: it changed ${filesNamed(changed)} since the last commit the two share, so Owlery does not merge the release's pull request. ${ways}`;
  } catch (error) {
    return `Owlery could not read what the commits of \`${base}\` that \`${branch}\` lacks change, so it does not merge the release's pull request, and reads it again: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`;
  }
}
