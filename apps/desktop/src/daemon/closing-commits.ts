// The commits of a branch whose own message closes an issue on GitHub (issue
// #2063's `frame/design.md` *Scope* item 6, S13 and S14), and how a pull
// request's body names them. GitHub reads each commit that reaches a
// repository's default branch, and no commit of a branch is rewritten, so the
// body tells the person before the merge.
//
// `quiet-text.ts#closingsOf` says what a message closes. This module reads
// the messages with one git, and gives Markdown whose every quoted word
// stands in a code span, where GitHub reads none.
import { asCode } from "../shared/code-span";
import { type Closing, closingsOf } from "./quiet-text";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** A commit by its id, and what its message closes, one entry for each issue. */
export interface ClosingCommit {
  commit: string;
  closings: Closing[];
}

/** How many of the words that close an issue a body quotes. A branch can hold thousands, and a body has a length it may not pass. */
export const CLOSINGS_NAMED = 20;
/** How many characters of one such text a body quotes. A repository's name and what follows an address's number stand in it, and may be as long as a line. */
const WORDS_LIMIT = 160;

/** What stands in every closing word. Git gives no commit whose message holds none of it. */
const ANY_WORD = "close|fix|resolve";

/**
 * Each commit that `to` holds and `from` does not whose message closes an
 * issue, the oldest first, a merge among them. `repository` is the one a
 * reference that names none is of. `run` runs git in the repository and gives
 * what it printed, and one call of it reads every message. Null where git
 * gives them not, or not whole, and where the two are one name, as where no
 * base is known, so that nobody takes silence for a branch that closes
 * nothing.
 */
export async function closingCommits(run: (args: string[]) => Promise<string>, { from, to, repository }: { from: string; to: string; repository: string }): Promise<ClosingCommit[] | null> {
  if (from === to) return null;
  let printed: string;
  try {
    printed = await run(["log", "-z", "--reverse", "--no-show-signature", "--encoding=UTF-8", "--regexp-ignore-case", "--extended-regexp", `--grep=${ANY_WORD}`, "--format=%H%x00%B", `${from}..${to}`, "--"]);
  } catch {
    return null;
  }
  // Each field ends with a NUL, so what a bound cut short ends with none.
  if (printed !== "" && !printed.endsWith("\0")) return null;
  const fields = printed.split("\0");
  const found: ClosingCommit[] = [];
  for (let at = 0; at + 1 < fields.length; at += 2) {
    // The first words of a message for each issue it names.
    const issues = new Map<string, Closing>();
    for (const closing of closingsOf(fields[at + 1] ?? "", repository)) {
      const issue = `${closing.repository.toLowerCase()}#${String(closing.number)}`;
      if (!issues.has(issue)) issues.set(issue, closing);
    }
    if (issues.size > 0) found.push({ commit: fields[at] ?? "", closings: [...issues.values()] });
  }
  return found;
}

/** The words of a closing as a code span on one line, cut in their middle past `WORDS_LIMIT`, so the closing word and the reference both stand. */
function quoted({ words }: Closing): string {
  const line = Array.from(words.replace(/\s+/gu, " "));
  const half = WORDS_LIMIT / 2;
  return asCode(line.length <= WORDS_LIMIT ? line.join("") : `${line.slice(0, half).join("")}…${line.slice(-half).join("")}`);
}

/**
 * What a pull request's body says of the commits `closingCommits` gave: what
 * GitHub does by their messages and when, then a line for each issue, of
 * which it writes `CLOSINGS_NAMED` and says how many more there are. Null
 * where no message closes an issue. It says so where the messages were not
 * read.
 */
export function closingCommitsSays(commits: readonly ClosingCommit[] | null): string | null {
  if (commits === null) return "Owlery did not read the messages of this branch's commits, so it cannot say whether one of them closes an issue.";
  const lines = commits.flatMap(({ commit, closings }) => closings.map((closing) => `- \`${commit.slice(0, 7)}\` says ${quoted(closing)}.`));
  if (lines.length === 0) return null;
  const more = lines.length - CLOSINGS_NAMED;
  return [
    "The messages of the commits below hold words by which GitHub can close an issue, finished or not. It does so once the commit, or a squash that repeats its message, reaches the repository's default branch, by the merge of this pull request or by a later one.",
    "",
    ...lines.slice(0, CLOSINGS_NAMED),
    ...(more > 0 ? [`- ${String(more)} more such ${more === 1 ? "text is" : "texts are"} not listed here.`] : []),
  ].join("\n");
}

/**
 * What the body of a work item's pull request says of the branch's commits
 * whose own message closes an issue (`closingCommitsSays`), or null where none
 * does: the commits that `to` holds and `from`, what git reads the branch's
 * commits from, does not, read in the worktree. The daemon and the chain
 * command both write it. It quotes a message's words as they stand, so it
 * names no repository for a reference without one.
 */
export async function branchClosings(worktree: string, from: string, to: string): Promise<string | null> {
  return closingCommitsSays(await closingCommits((args) => git(worktree, args, BRANCH_OUTPUT_BYTES), { from, to, repository: "" }));
}
