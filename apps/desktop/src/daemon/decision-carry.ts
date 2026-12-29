// The carry of a decision the person reversed to an issue (issue #139), decided from
// what `decision-carry-checkout.ts` reads: the draft of the issue, what
// blocks a carry, and the state and the commit's subject it writes. A
// `reversed` decision, and a `returned` one whose step stands `left`, keeps
// its work item's directory at each settle
// (`kept-row-ends.ts#decisionKeeps`), and one written `carried` keeps none, so the issue holds the
// decision once the settle has removed the record. A reversal that
// the commit its work item merged at does not hold, or may not hold, is
// carried in the work item's worktree (issue #1842), and the draft then says
// what that commit holds of it. This module reads no
// git and no `gh`, and writes nothing.
import { asCode } from "../shared/code-span";
import type { DecisionBlock } from "./decision-record-text";
import { fenced } from "./issue-record";
import { decisionKeeps } from "./kept-row-ends";
import { NO_BRANCH_SAYS, underWaySays } from "./settle-removal";

/** The home a carry writes: the issue's number, in the repository the checkout's remote `origin` names, which is the only one a carry goes to (`daemon-carry.ts`). */
export function carryHome(issue: number): string {
  return `#${String(issue)}`;
}

/** The subject of a carry's commit. */
export function carrySubject(issue: number): string {
  return `chore: carry a reversed decision to ${carryHome(issue)}`;
}

/** The sentence a carry is refused with where the checkout moved since its draft was read. */
export const CARRY_MOVED_SAYS = "The checkout no longer stands at the commit this draft was read at. Open this again to read the decision again.";
/** Why nothing can be carried in a work item's worktree while its record holds a word of the person's that no commit holds: Owlery commits that word itself (`daemon-word.ts#WordSubject.commitOwed`), so the person is asked for no commit. */
export const WORD_OWED_SAYS = "The work item's record holds a word of yours that is not committed yet, and Owlery carries the decision as a commit holds it. Owlery commits the word itself, once no session of the work item, and no agent it started, is working and its commit is not refused. Open this again then.";

/** Why nothing can be carried where the checkout stands, or null: `drafted` is the commit the draft was read at, or null while it is read, and `on` the branch the carry's commit lands on in a work item's worktree, or null in the main checkout, where it lands on the branch that stands. What is under way is named before a missing branch, since a rebase leaves HEAD on none. */
export function whyNotHere(stands: { commit: string; branch: string | null; under: string | null }, drafted: string | null, on: string | null = null): string | null {
  if (drafted !== null && stands.commit !== drafted) return CARRY_MOVED_SAYS;
  if (stands.under !== null) return underWaySays(stands.under);
  if (stands.branch === null) return NO_BRANCH_SAYS;
  return on === null || stands.branch === on ? null : `The worktree stands on the branch ${stands.branch}, and the commit of this carry lands on the work item's branch, ${on}. Check that branch out there and open this again.`;
}

/** Why that decision cannot be carried, or null: the record at `path` differs from the commit, or the decision, beside the record's steps, keeps no directory at a settle (`kept-row-ends.ts#decisionKeeps`), which the settle's plan offers its carry by. */
export function whyNotThis(path: string, differs: boolean, decision: Pick<DecisionBlock, "id" | "state">, steps: Parameters<typeof decisionKeeps>[1]): string | null {
  if (differs) return `Git lists ${path} as staged, changed or not tracked, and Owlery carries the decision as the commit holds it. Commit the file or put it back as the commit has it, and open this again.`;
  const { state } = decision;
  if (decisionKeeps(decision, steps) !== null) return null;
  if (state.is === "returned") return `Decision ${String(decision.id)} of ${path} was reversed, and its step is marked taken, so nothing is left to carry to an issue.`;
  const stands = state.is === "carried" ? `carried to ${state.home} already` : state.is === "applied" ? `applied in ${state.commit} already` : "not reversed";
  return `Decision ${String(decision.id)} of ${path} is ${stands}, and only a reversed decision is carried to an issue.`;
}

/** How many characters of the record's text a drafted title holds, the reversal's or a row's (`kept-row-draft.ts`). GitHub takes 256 in a title, and a code span of 60 backticks is 183. */
export const TITLE_CHARS = 60;

/** The text cut to that many characters, the last of them `…` where any was cut. */
export function cutTo(text: string, most: number): string {
  const characters = [...text];
  return characters.length <= most ? text : `${characters.slice(0, most - 1).join("")}…`;
}

/** What the merged commit of a work item says of a reversal carried from its worktree: that commit stands without it, or the clone does not hold the commit. */
export type MergedWithout = "without" | "unknown";

/** How the body of a carry's issue opens, `returned` being whether a fix pass said that it did not carry the reversal out: from the main checkout, whose record a settle can remove, or from a work item's worktree, whose branch no settle reads. */
function opens(merged: MergedWithout | null, returned: boolean): string {
  const reversed = `A person reversed a decision that was made for a work item without asking them, and ${returned ? "the fix pass that got the reversal did not carry it out" : "no fix pass of the work item answered the reversal"}.`;
  const from =
    merged === null
      ? "This issue holds the decision from here on, since the next settle of the records can remove the work item's directory."
      : merged === "without"
        ? "The work item had merged before the reversal was part of it: the commit that merged does not hold the reversal, so no settle of the records reads it, and this issue holds the decision from here on."
        : "The work item had merged when this issue was drafted, and Owlery could not read the commit that merged, so it cannot tell whether a settle of the records reads the reversal. This issue holds the decision from here on.";
  return `${reversed} ${from} Each text below is the record's own.`;
}

/**
 * The title and the body of the issue a reversed decision, or a returned one
 * with why its reversal was not carried out, is carried to, from its block and the block's lines as the record at `path` holds them at
 * the commit. Each text of the record, its path among them, stands in a fence
 * longer than any run of backticks it holds, or in the title in such a code
 * span, so GitHub reads no mention, no reference and no markup from it. The
 * path stands in a fence and not in a code span, since a directory's name can
 * hold a line break, which ends the paragraph a span stands in. `merged` is
 * given where the carry is made in the worktree of a work item that merged.
 */
export function carryDraft(held: { path: string; commit: string; decision: DecisionBlock; lines: string; merged?: MergedWithout | null }): { title: string; body: string } {
  const { decision, path, commit } = held;
  const { state } = decision;
  if (state.is !== "reversed" && state.is !== "returned") return { title: "", body: "" };
  const part = (heading: string, text: string): string[] => [`## ${heading}`, "", fenced(text, "text")];
  return {
    title: `Take in the reversal of decision ${String(decision.id)}: ${asCode(cutTo(state.message, TITLE_CHARS))}`,
    body: [
      opens(held.merged ?? null, state.is === "returned"),
      "",
      ...part("What was decided", decision.decided),
      ...part("Its grounds", decision.grounds),
      ...(decision.by === null ? [] : part("Who decided", decision.by)),
      ...part("The person's reversal", state.message),
      ...(state.is === "returned" ? part("Why it was not carried out", state.why) : []),
      ...part("Where the record stands", `${path}\ncommit ${commit}`),
      ...part("The block as the record holds it", held.lines),
    ].join("\n"),
  };
}
