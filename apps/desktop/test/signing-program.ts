// A program git runs at a commit, for the cases of a commit of Owlery's that
// a program refuses, holds or meets: the one that signs it. Owlery's git runs
// no hook of the repository in a linked worktree (`src/daemon/git-hooks.ts`),
// and it runs this program there, after it wrote the commit's tree and before
// it makes the commit. It starts it in the main checkout
// (`src/daemon/git-programs.ts`), and the program stands in the git folder and
// goes to the worktree git commits in, so a case's text runs at that top.
import { join } from "node:path";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/**
 * Has each commit made in the folder's repository signed by a program that
 * does `body`, a text of `sh`, and then gives a signature nobody checks, and
 * gives what turns the signing off again. The commit is refused where `body`
 * exits other than 0, and git's first line is then what `body` wrote on its
 * standard error after `error: `. In `body`, `$subject` is the commit's
 * subject, `$paths` the paths it changes, a line each, and the folder is the
 * top of the worktree git commits in, whichever folder git starts the program in.
 */
export function signsThrough(folder: string, body: string): () => void {
  const common = git(folder, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  // Git names the file that holds the commit last, and reads the signature from the file beside it.
  const program = standIn(join(common, "signs"), [
    // Git names a linked worktree's own directory in the environment, and that directory the worktree.
    'if [ -f "$GIT_DIR/gitdir" ]; then cd "$(dirname "$(cat "$GIT_DIR/gitdir")")" || exit 1; fi',
    'for made; do :; done',
    `subject=$(sed -n '/^$/{n;p;q;}' "$made")`,
    `paths=$(git diff-tree -r --root --no-commit-id --name-only HEAD "$(sed -n 's/^tree //p;/^$/q' "$made")")`,
    body,
    'echo signed > "$made.sig"',
  ].join("\n"));
  for (const [name, value] of [["gpg.format", "ssh"], ["gpg.ssh.program", program], ["user.signingkey", join(common, "key")], ["commit.gpgsign", "true"]] as const) git(folder, "config", name, value);
  return () => signsNoMore(folder);
}

/** Has the commits made in the folder's repository signed no more. */
export const signsNoMore = (folder: string): void => void git(folder, "config", "commit.gpgsign", "false");

/** The line git's words open with where the program of `refusesSubject` refused a commit. */
export const SIGNER_REFUSES = "error: the signer refuses";

/** All git says of a commit that program refused. */
export const REFUSED_COMMIT = `${SIGNER_REFUSES}\n\nfatal: failed to write commit object`;

/** The text of `sh` that refuses every commit, in the words of `SIGNER_REFUSES`. */
export const REFUSES = 'echo "the signer refuses" >&2; exit 1';

/** The text of `sh` that refuses a commit whose subject is `subject`, in the words of `SIGNER_REFUSES`, after it does `also`. */
export const refusesSubject = (subject: string, also = ":"): string => `if [ "$subject" = '${subject.replaceAll("'", "'\\''")}' ]; then ${also}; ${REFUSES}; fi`;
