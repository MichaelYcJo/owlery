// What stands in a stage's answer where a block would and that no reader of the
// answer takes, as a step for the person each, so no question and no act an
// agent hands over is lost with no word: a line that opens a block where
// Markdown shows none (`answer-blocks.ts#UnreadOpening`), and a block that is
// empty, that opens no kind of Owlery's, that is in the form a record holds a
// question or a step in, or that asks in the answer of a role whose questions
// Owlery does not take. It also holds which kinds Owlery reads in each role's
// answer, which the scanner of `met:` blocks reads too (`met-findings.ts`).
//
// Nothing here fails a stage, and a step is no judgment that the lines ask
// something: they may be an example. So nothing is told of what cannot hold a
// question or an act: a block of any other kind that no reader of the role's
// answers takes, as a copy of a record's decision is; a copy of a question a
// record holds as answered, or of a step it holds as taken; a copy of
// a stage's question in an answer that rules on it; and a form of
// `answer-forms.ts#FORMS`, repeated as it stands (`answer-forms.ts#isForm`).
import { type AnswerBlock, type UnreadPlace, answerText, opensAs } from "./answer-blocks";
import { isForm } from "./answer-forms";
import type { LeavesStep } from "./answers";
import { cutText } from "../daemon-text";
import { ACCOUNT_BLOCK, ASK_BLOCK, CLOSING_BLOCK, CONVERGENCE_BLOCK, FAILURE_CLOSE_BLOCK, FOLD_BLOCK, KINDS, type Kind, LEAVES_BLOCK, NO_MERGE_BLOCK, QUESTION_BLOCK, RECOMMEND_ANSWER_BLOCK, REVERSAL_BLOCK, ROUND_RECORD, ROUTE_ANSWER_BLOCK, RULING_BLOCK, SETTLEMENT_BLOCK, STAGE_QUESTION_BLOCK, STEP_BLOCK, VERDICT_BLOCK } from "../record-blocks";

/** The kinds of block Owlery reads in the answers of a role, but for a finding's (`met-findings.ts`): those it takes from the answer itself, and those of the record the answer holds, whose own reader refuses a block that may be a quotation or stands in a list. */
export interface AnswerKinds {
  takes: readonly Kind[];
  record: readonly Kind[];
}

const OF_ROLE: Readonly<Record<string, AnswerKinds>> = {
  crafter: { takes: [ASK_BLOCK, LEAVES_BLOCK, CLOSING_BLOCK, REVERSAL_BLOCK, FAILURE_CLOSE_BLOCK, ACCOUNT_BLOCK, NO_MERGE_BLOCK], record: [] },
  proofer: { takes: [ASK_BLOCK, LEAVES_BLOCK], record: ROUND_RECORD },
  orchestrator: { takes: [LEAVES_BLOCK, CONVERGENCE_BLOCK, FOLD_BLOCK, RULING_BLOCK, SETTLEMENT_BLOCK, ROUTE_ANSWER_BLOCK, RECOMMEND_ANSWER_BLOCK], record: [] },
  inspector: { takes: [LEAVES_BLOCK], record: [VERDICT_BLOCK] },
};

/** The kinds of block Owlery reads in the answers of `role`, over all its stages. An act is read in every role's. */
export const answerKinds = (role: string): AnswerKinds => OF_ROLE[role] ?? { takes: [LEAVES_BLOCK], record: [] };

/** The forms a record holds a question and a step in, which an answer may copy or take for its own. */
const RECORD_FORMS: readonly Kind[] = [QUESTION_BLOCK, STAGE_QUESTION_BLOCK, STEP_BLOCK];
/** The line of a record's question or step that waits for nobody any more. */
const SETTLED = /^state: (?:answered|taken)$/u;

const PLACE_SAYS: Readonly<Record<UnreadPlace, string>> = {
  code: "the line is indented, so Markdown shows it as code",
  html: "it stands in HTML that shows its text as written",
  fence: "it stands inside another fenced block",
  paragraph: "Markdown reads the line as part of a paragraph",
  apart: "its lines do not stand in the list or the quote its first line stands in",
};

/** Why nothing was taken from a block's lines in the answer of `role`, or null where nothing is told of it: `place` is where an opening stands that was not read, and null for a block. `ruled` holds the first line of each stage's question the answer rules on. */
function whyUnread(lines: readonly string[], place: UnreadPlace | null, role: string, ruled: ReadonlySet<string>): string | null {
  const head = lines[0] ?? "";
  const opensAny = (kinds: readonly Kind[]): boolean => kinds.some((kind) => opensAs(head, kind));
  if (isForm(lines) || ruled.has(head)) return null;
  // A block of a kind the role hands over is its reader's, which refuses one it cannot read.
  if (opensAny(answerKinds(role).takes)) return place === null ? null : PLACE_SAYS[place];
  const asks = opensAny([ASK_BLOCK]);
  const record = opensAny(RECORD_FORMS);
  if (!asks && !record && opensAny(KINDS)) return null;
  if (record && lines.some((line) => SETTLED.test(line))) return null;
  if (place !== null && !(place === "apart" && lines.length === 0)) return PLACE_SAYS[place];
  if (asks) return `Owlery takes no question from an answer of the ${role}`;
  if (record) return "its first line opens a question or a step as a record holds it, and an answer asks with `asks:` and leaves an act with `leaves:`";
  return lines.length === 0 ? "the block holds no line" : "its first line opens no kind of block Owlery reads";
}

/** How the step of a block that was not read opens, before the number of its line. */
const READS = "Read the block that line ";
/** What a step does, without the line a block that was not read stands at: a stage that runs again may hand the same block back at another line. */
export const withoutLine = (does: string): string => (does.startsWith(READS) ? does.slice(READS.length).replace(/^\d+/u, READS) : does);

/** The lines of a block that was not read, as its step holds them: on one line, cut as every text the daemon keeps (`daemon-text.ts#cutText`), with the count of all its characters where it is cut. */
export function heldLines(lines: readonly string[]): string {
  // Markdown ends no line at a Unicode line end, and the record takes no value that holds one.
  const held = lines.map((line) => line.replace(/[\u2028\u2029]/gu, " ").trim()).filter((line) => line !== "").join(" / ");
  const cut = cutText(held);
  return cut === held ? held : `${cut} (cut here, of ${String(held.length)} characters)`;
}

/** A step for each block of the answer of a stage run as `role` that no reader takes and that may ask or leave something, in the answer's order. It throws nothing. */
export function unreadSteps(answer: string, role: string): LeavesStep[] {
  const { blocks, openings } = answerText(answer);
  const ruled = new Set(answerKinds(role).takes.includes(RULING_BLOCK) ? blocks.flatMap(({ lines }) => /^rules: (\d+) /u.exec(lines[0] ?? "")?.[1] ?? []).map((id) => `${STAGE_QUESTION_BLOCK.opener} ${id}`) : []);
  const all: (AnswerBlock & { place: UnreadPlace | null })[] = [...blocks.map((block) => ({ ...block, place: null })), ...openings];
  return all
    .sort((a, b) => a.line - b.line)
    .flatMap(({ line, lines, place }) => {
      const why = whyUnread(lines, place, role, ruled);
      if (why === null) return [];
      const held = heldLines(lines);
      return [
        {
          does: `${READS}${String(line)} of the ${role}'s answer opens, which Owlery did not read, and answer or take what it hands you.`,
          how: held === "" ? "No line stands under it." : `Its lines: ${held}`,
          grounds: `Owlery took no question and no act from it: ${why}.`,
        },
      ];
    });
}
