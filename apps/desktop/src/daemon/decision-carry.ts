// The carry of a reversed decision to an issue (issue #139), decided from
// what `decision-carry-checkout.ts` reads: the draft of the issue, what
// blocks a carry, and the state and the commit's subject it writes. A
// `reversed` decision keeps its work item's directory at each settle
// (`settle.ts`), and one written `carried` keeps none, so the issue holds the
// decision once the settle has removed the record. This module reads no git
// and no `gh`, and writes nothing.
import { asCode } from "../shared/code-span";
import type { DecisionBlock } from "./decision-record-text";
import { fenced } from "./issue-record";
import { NO_BRANCH_SAYS, underWaySays } from "./settle-removal";

/** A reversed decision a person carries: its work item's directory as the settle's plan names it, its id, and the full id of the commit the person's draft was read at. */
export interface Carry {
  directory: string;
  decision: number;
  commit: string;
}

/** The draft of the issue a carry opens, and what the carry then names: the commit the record was read at, and why it cannot now be made, as one sentence, or null. The title and the body are empty where the decision is not `reversed`, since there is no reversal to hand on. */
export interface CarryDraft extends Carry {
  title: string;
  body: string;
  blocked: string | null;
}

/** The home a carry writes: the issue's number, in the repository the record stands in. */
export function carryHome(issue: number): string {
  return `#${String(issue)}`;
}

/** The subject of a carry's commit. */
export function carrySubject(issue: number): string {
  return `chore: carry a reversed decision to ${carryHome(issue)}`;
}

/** The sentence a carry is refused with where the checkout moved since its draft was read. */
export const CARRY_MOVED_SAYS = "The checkout no longer stands at the commit this draft was read at. Open this again to read the decision again.";
/** Why a carry's state was not written where git made no commit of it. */
export const NOT_COMMITTED_SAYS = "Git made no commit of the record's change, so Owlery put the record back.";

/** Why nothing can be carried where the checkout stands, or null: `drafted` is the commit the draft was read at, or null while it is read. What is under way is named before a missing branch, since a rebase leaves HEAD on none. */
export function whyNotHere(stands: { commit: string; branch: string | null; under: string | null }, drafted: string | null): string | null {
  if (drafted !== null && stands.commit !== drafted) return CARRY_MOVED_SAYS;
  if (stands.under !== null) return underWaySays(stands.under);
  return stands.branch === null ? NO_BRANCH_SAYS : null;
}

/** Why that decision cannot be carried, or null: the record at `path` differs from the commit, or the decision is not `reversed`. */
export function whyNotThis(path: string, differs: boolean, decision: Pick<DecisionBlock, "id" | "state">): string | null {
  if (differs) return `Git lists ${path} as staged, changed or not tracked, and Owlery carries the decision as the commit holds it. Commit the file or put it back as the commit has it, and open this again.`;
  const { state } = decision;
  if (state.is === "reversed") return null;
  const stands = state.is === "carried" ? `carried to ${state.home} already` : state.is === "applied" ? `applied in ${state.commit} already` : "not reversed";
  return `Decision ${String(decision.id)} of ${path} is ${stands}, and only a reversed decision is carried to an issue.`;
}

/** How many characters of the reversal a drafted title holds. GitHub takes 256 in a title, and a code span of 60 backticks is 183. */
const TITLE_CHARS = 60;

/** The text cut to that many characters, the last of them `…` where any was cut. */
function cutTo(text: string, most: number): string {
  const characters = [...text];
  return characters.length <= most ? text : `${characters.slice(0, most - 1).join("")}…`;
}

/**
 * The title and the body of the issue a reversed decision is carried to,
 * from its block and the block's lines as the record at `path` holds them at
 * the commit. Each text of the record, its path among them, stands in a fence
 * longer than any run of backticks it holds, or in the title in such a code
 * span, so GitHub reads no mention, no reference and no markup from it. The
 * path stands in a fence and not in a code span, since a directory's name can
 * hold a line break, which ends the paragraph a span stands in.
 */
export function carryDraft(held: { path: string; commit: string; decision: DecisionBlock; lines: string }): { title: string; body: string } {
  const { decision, path, commit } = held;
  const { state } = decision;
  if (state.is !== "reversed") return { title: "", body: "" };
  const part = (heading: string, text: string): string[] => [`## ${heading}`, "", fenced(text, "text")];
  return {
    title: `Take in the reversal of decision ${String(decision.id)}: ${asCode(cutTo(state.message, TITLE_CHARS))}`,
    body: [
      "A person reversed a decision that was made for a work item without asking them, and no stage of the work item took the reversal in. This issue holds the decision from here on, since the next settle of the records can remove the work item's directory. Each text below is the record's own.",
      "",
      ...part("What was decided", decision.decided),
      ...part("Its grounds", decision.grounds),
      ...(decision.by === null ? [] : part("Who decided", decision.by)),
      ...part("The person's reversal", state.message),
      ...part("Where the record stands", `${path}\ncommit ${commit}`),
      ...part("The block as the record holds it", held.lines),
    ].join("\n"),
  };
}
