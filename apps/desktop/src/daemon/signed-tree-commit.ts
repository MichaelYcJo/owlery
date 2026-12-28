// The commits of a release's settle that Owlery makes from a tree (#2065's
// `frame/design.md` *Scope* items 5 and 6, H2). `git commit-tree` reads no
// `commit.gpgsign`, unlike `git commit`, so it signs only where it is told to,
// and a base that requires signed commits refuses what it makes unsigned. The
// settle's own commit is signed as it is made, and a settler's commit is made
// unsigned when its session ends and made again with a signature when the
// settle is about to push it, so a signature that fails loses nothing of the
// session. Whether to sign and when is `release-signature-tries.ts`'s. Each
// commit is made with the person's git identity in the repository's folder and
// with no hook, and no ref holds it.
import type { ReleaseGit } from "./release-close-github";
import type { SigningGit } from "./release-signature-tries";

/** What a commit made from a tree holds: the tree and the one parent, by their ids, and the message. */
export interface TreeCommit {
  tree: string;
  parent: string;
  message: string;
}

/** Makes the commit and gives its id: signed, through the git `sign` that signs, or unsigned through `git` where `sign` is null. It throws what that git throws. */
export async function treeCommit(git: ReleaseGit, sign: SigningGit | null, { tree, parent, message }: TreeCommit): Promise<string> {
  const said = (await (sign ?? git)(["commit-tree", ...(sign === null ? [] : ["-S"]), tree, "-p", parent, "-m", message])).trim();
  // The git that signs gives what git warned of too, before the id.
  const commit = said.slice(said.lastIndexOf("\n") + 1);
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/u.test(commit)) throw new Error(`git commit-tree printed no commit: ${said}`);
  return commit;
}

/** Makes the commit `commit`, which the clone holds and which has one parent, again with a signature: the same tree, parent and message. */
export async function signedAgain(git: ReleaseGit, sign: SigningGit, commit: string): Promise<string> {
  const [tree = "", parent = ""] = (await git(["rev-parse", `${commit}^{tree}`, `${commit}^`])).trim().split("\n");
  return treeCommit(git, sign, { tree, parent, message: (await git(["log", "-1", "--format=%B", commit, "--"])).trim() });
}
