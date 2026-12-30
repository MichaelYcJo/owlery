// The forms of the blocks an agent leaves an act, closes a finding or a
// comment, answers a reversal of the person's, or hands over what it met
// outside its work with, as Owlery's own texts show them to it, line by line. A prompt of the daemon is built from
// here, and `role-bundle-samples.test.ts` holds each form the role bundle's
// texts show to a line here, and each line here to a text that shows it.
//
// An agent that repeats its instructions hands over nothing by a form, so the
// readers of an answer pass over one repeated as it stands (`isForm`). Any
// other block is an agent's own, whatever stands between `<` and `>` in it:
// one that fills a form in and leaves its marks standing is read with them.
// The forms of the orchestrator's prompts, of a merge pass's and of the prompt
// of the pass on a failed check are not here: they hand nothing to the person,
// and their own readers judge them. One that stands where Markdown shows no
// block is told as any block is.

/** What a pass's `closes:` block names the close of. */
export type ClosedItem = "finding" | "comment";

/** The verdicts a pass may give each item. */
const VERDICTS: Readonly<Record<ClosedItem, string>> = { finding: "`fixed <commit>`, `rejected` or `deferred <home>`", comment: "`fixed <commit>` or `rejected`" };

/** The lines of a `closes:` block's form, with what its `location:` line names. */
const closesLines = (item: ClosedItem, places: string): string[] => [
  `closes: <the ${item}'s number>`,
  `verdict: <${VERDICTS[item]}>`,
  "answer: <what the pass did, or why it made no change, on one line>",
  `location: <${places}>`,
];
const closesGiven = (item: ClosedItem): string[] => closesLines(item, `each place a fix changed beyond the ${item}'s own, as a \`location:\` line of the record names places`);

/**
 * The form of a `closes:` block, as the prompt of a fix pass and of the pass
 * of a batch of line comments show it in a fence of `aicd`: the number of the
 * finding or the comment (`item`), then the lines of its close block as
 * `record-blocks.ts#CLOSING_BLOCK` reads them: the verdicts the pass may give,
 * and the `answer:` and `location:` lines.
 */
export const closesForm = (item: ClosedItem): string[] => ["```aicd", ...closesGiven(item), "```"];

/** The lines of the form a fix pass answers a reversal of the person's in, which `record-blocks.ts#REVERSAL_BLOCK` reads. */
const REVERSAL_LINES: readonly string[] = [
  "reversal: <the reversed decision's id>",
  "verdict: <`applied <commit>` or `returned`>",
  "answer: <for `returned`, what of it the tree does not hold and why, on one line>",
];

/** That form as the prompt of a fix pass shows it, in a fence of `aicd`. */
export const REVERSAL_FORM: readonly string[] = ["```aicd", ...REVERSAL_LINES, "```"];

/** Each form, as its lines. The role bundle shows the first four. */
export const FORMS: readonly (readonly string[])[] = [
  ["leaves: <what the action is>", "how: <the command or the instructions that take it>", "grounds: <why it is the person's>"],
  ["met: <what happens, and to whom>", "costs: <one of the words below>", "how: <how a person comes to it>", "where: <one place or more in the tree, as `src/archive.ts:12-20`, `src/pane.ts`>", "shown: <`read`, or `run ` and the command that showed it>"],
  closesLines("finding", "each place a fix changed beyond the finding's own"),
  REVERSAL_LINES,
  closesGiven("finding"),
  closesGiven("comment"),
];

/** Whether a block's lines are a form of Owlery's repeated as it stands, whole or cut short: its first line, and no line that the form does not hold. */
export function isForm(lines: readonly string[]): boolean {
  const own = lines.filter((line) => line.trim() !== "");
  return FORMS.some((form) => own[0] === form[0] && own.every((line) => form.includes(line)));
}
