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
// folder. The answer is of the tip GitHub names in that comparison, and holds
// the merge where the clone's fetch brings another, as from a mirror that lags
// behind GitHub: GitHub merges into its own tip. The names are compared and
// not the counts, which two tips can share. Git reads the commits as they
// were made, since a replacement ref or a grafts file of the clone shows it
// another tree or other parents under the same name. The close of a release asks
// it in the turn of its merge (`release-merge.ts#delegatedMerge`). A work
// item's merge and a settle's do not: their bases move by changes.
import { joinedWithAnd } from "./daemon-text";
import type { GitHubCli } from "./github";
import { fetchTip, releaseGit } from "./release-close-github";
import type { Lacked } from "./release-merge";

/** The environment under which git reads every commit as it was made, with no replacement ref and no grafts file of the clone. */
const AS_MADE = { GIT_NO_REPLACE_OBJECTS: "1", GIT_GRAFT_FILE: "/dev/null" };

/** How many of the files the default branch changed the sentence names. */
const FILES_NAMED = 3;

/** The files as the sentence names them: the first `FILES_NAMED`, and how many more there are. */
function filesNamed(paths: readonly string[]): string {
  const named = paths.slice(0, FILES_NAMED).map((path) => `\`${path}\``);
  const more = paths.length - named.length;
  return joinedWithAnd(more === 0 ? named : [...named, `${String(more)} more ${more === 1 ? "file" : "files"}`]);
}

/**
 * What of the default branch `base` holds the merge of the commit `head`,
 * the head of the pull request from the release's branch `branch`, as one
 * sentence with whether the read of it failed, or null where `base` changed
 * nothing since the one newest commit the two share. The person's git runs in `folder`, the repository's, which
 * holds `head`, and each call ends where the signal of `cli` fires. It
 * fetches the tip of `base` from `remote`. The merge is held where that is
 * not `tip`, the commit GitHub names as the tip of `base`, or GitHub names
 * none; where the clone lacks a part of the history of `head` or `tip` above
 * the commits they share in it, with the command that brings the rest; where
 * the tip's tree is not the shared commit's, with the
 * files that differ, whether or not `head` holds the same change; where the
 * two share no commit or more than one newest commit, since no one tree then
 * says what `base` changed; and where a call of git fails or was ended, with
 * git's words. The first and the last of these are reads that failed, and only
 * a person ends the others. It never throws and stores nothing but the fetch's
 * remote-tracking branch.
 */
export async function baseChangeSays({ folder, cli }: { folder: string; cli: GitHubCli }, { remote, base, branch, head, tip }: { remote: string; base: string; branch: string; head: string; tip: string | undefined }): Promise<Lacked | null> {
  const ways = `Merge \`${base}\` into \`${branch}\` by a merge commit, which keeps the commits of \`${base}\`, and Owlery merges once the checks have passed on it, or merge the pull request on GitHub yourself.`;
  const unread = (why: string): Lacked => ({ why, readFailed: true });
  const git = releaseGit(folder, { ...cli, env: { ...cli.env, ...AS_MADE } });
  try {
    if (tip === undefined) return unread(`GitHub did not name the newest commit of \`${base}\`, so Owlery cannot tell what the commits \`${branch}\` lacks change, does not merge the release's pull request, and reads it again.`);
    const fetched = await fetchTip(git, remote, base);
    if (fetched !== tip) return unread(`GitHub names ${tip.slice(0, 7)} as the newest commit of \`${base}\`, and the fetch from \`${remote}\` brought ${fetched.slice(0, 7)}, so Owlery cannot tell what the commits \`${branch}\` lacks change, does not merge the release's pull request, and reads it again. Where this stays, have \`${remote}\` fetch from GitHub itself, or merge the pull request on GitHub yourself.`);
    // `<head>...<tip>` prints the two and each commit `git merge-base --all` names, that one after a `^`. Where they share none it prints the two alone and exits with 0, where `merge-base` exits with 1 as at a failure.
    const shared = (await git(["rev-parse", `${head}...${tip}`])).split("\n").filter((line) => line.startsWith("^")).map((line) => line.slice(1));
    // Every commit the two truly share is known once their history above the ones git found is whole. Git walks a commit a shallow clone cut as one with no parent, and its raw form still names its parents. A cut in the history of another branch hides nothing here. One at or below the shared commits can hide that one of them is the ancestor of another, and the merge is then held below as sharing more than one newest commit.
    if (/^parent /mu.test(await git(["rev-list", "--max-parents=0", "--format=raw", head, tip, ...shared.map((commit) => `^${commit}`), "--"]))) return { why: `The clone in the repository's folder lacks a part of the history of \`${base}\` or \`${branch}\`, so git cannot tell what the commits of \`${base}\` that \`${branch}\` lacks change, and Owlery does not merge the release's pull request. Run \`git fetch --unshallow ${remote}\` in that folder, and Owlery reads it again, or merge the pull request on GitHub yourself.` };
    const [from] = shared;
    if (from === undefined || shared.length > 1) return { why: `\`${base}\` holds commits \`${branch}\` lacks, and git cannot tell what they change, since the two share ${from === undefined ? "no commit" : "more than one newest commit"}, so Owlery does not merge the release's pull request. ${ways}` };
    const [tipTree, sharedTree] = (await git(["rev-parse", `${tip}^{tree}`, `${from}^{tree}`])).trim().split("\n");
    if (tipTree === sharedTree) return null;
    const changed = (await git(["diff", "--name-only", "-z", from, tip, "--"])).split("\0").filter((path) => path !== "");
    return { why: `\`${base}\` holds commits \`${branch}\` lacks, which changed ${filesNamed(changed)} since the last commit the two share, so Owlery does not merge the release's pull request. ${ways}` };
  } catch (error) {
    return unread(`Owlery could not read what the commits of \`${base}\` that \`${branch}\` lacks change, so it does not merge the release's pull request, and reads it again: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`);
  }
}
