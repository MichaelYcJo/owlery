// The base of a pull request read again as the last read of GitHub before a merge
// (`frame/design.md` H1 of #918): `gh pr merge` pins a merge to the head it
// names and to no base, so a pull request given another base while its merge
// waited for its turn would merge into that base. The read is one `gh pr view
// <address> --json baseRefName` through the person's `gh`, in a work item's
// worktree for a work item's merge, and in the repository's folder for a
// release's merge (`release-merge.ts`, #1107). `baseAgainOf` decides from the answer alone; `readBaseAgain` makes
// the call, never throws, and stores nothing.

/** Whether the base the merge judged still stands on GitHub, or the sentence that says it does not or was not read, with `unread` where it was not. */
export type BaseAgain = { stands: true; why: null } | { stands: false; why: string; unread?: true };

/** Runs `gh pr view` with the arguments given, and gives what it printed; it throws where the call did not end well. */
export type PrView = (args: readonly string[]) => Promise<string>;

/** The sentence of a read that gave no base, with its second half. */
const unread = (judged: string, detail: string): BaseAgain => ({ stands: false, unread: true, why: `Owlery could not read the pull request's base again before its merge into ${judged}, so it does not merge it: ${detail.replace(/\.+$/u, "")}.` });

/**
 * Whether the base `judged`, as GitHub names it, still stands, from the
 * answer of `gh pr view --json baseRefName`: it stands where `baseRefName` is
 * that text, does not where it is another, and is not read where the answer
 * is no record or its `baseRefName` is no text of one character or more.
 */
export function baseAgainOf(judged: string, answer: unknown): BaseAgain {
  const now = typeof answer === "object" && answer !== null ? (answer as Record<string, unknown>).baseRefName : undefined;
  if (typeof now !== "string" || now === "") return unread(judged, "gh pr view printed no base Owlery reads");
  if (now === judged) return { stands: true, why: null };
  return { stands: false, why: `The pull request's base on GitHub is now ${now}, and Owlery judged its merge into ${judged}, so it does not merge it.` };
}

/** Reads the base of the pull request at `url` again and judges it against `judged` (`baseAgainOf`). A call that fails, or an answer that is no JSON, gives a hold with its sentence. */
export async function readBaseAgain(view: PrView, url: string, judged: string): Promise<BaseAgain> {
  let text: string;
  try {
    text = await view([url, "--json", "baseRefName"]);
  } catch (error) {
    return unread(judged, error instanceof Error ? error.message : String(error));
  }
  let answer: unknown;
  try {
    answer = JSON.parse(text) as unknown;
  } catch {
    answer = undefined;
  }
  return baseAgainOf(judged, answer);
}
