// The draft of the issue that a row keeping a work item's directory is
// carried to at a settle (issue #2023), for a row that is no decision: an open
// question, a stage's question with no ruling, an open row of the closing memo,
// or the phases its plan leaves open, which go to one issue together. The
// draft of a reversed decision is `decision-carry.ts#carryDraft`'s. A person
// reads the draft and changes it before anything of it leaves the machine.
//
// It reads no file and no git: the caller hands it the text of the row's file
// as the commit holds it (`kept-row-act.ts#readRowDraft`).
import { asCode } from "../shared/code-span";
import type { CarriedRow } from "../shared/protocol-settle";
import { CLOSING_MEMO_FILE, memoRowLines, readClosingMemo } from "./closing-memo";
import { TITLE_CHARS, cutTo } from "./decision-carry";
import { questionLines, readDecisionRecord } from "./decision-record-text";
import { fenced } from "./issue-record";
import { openPhaseLines, openPhases } from "./plan-parts";

/** The end of the sentence each body opens with, whatever row it carries. */
const HOLDS_SAYS = "A person carried it here at a settle of the records. This issue holds it from here on, since a later settle can remove the work item's directory. Each text below is the record's own.";

/**
 * The title and the body of the issue a row is carried to, from the text of
 * its file as the commit holds it. Each text of the record, its path among
 * them, stands in a fence longer than any run of backticks it holds, or in the
 * title in such a code span, as the draft of a decision has it. Of the plan,
 * the body holds each open phase's row under its table's head, and the title
 * names the phases. It throws where the text does not hold the row.
 */
export function rowDraft({ path, commit, row, text }: { path: string; commit: string; row: CarriedRow; text: string }): { title: string; body: string } {
  const part = (heading: string, held: string): string[] => [`## ${heading}`, "", fenced(held, "text")];
  const drafted = (title: string, named: string, opens: string, parts: string[], lines: [heading: string, held: string]): { title: string; body: string } => ({
    title: `${title}: ${asCode(cutTo(named, TITLE_CHARS))}`,
    body: [`${opens} ${HOLDS_SAYS}`, "", ...parts, ...part("Where the record stands", `${path}\ncommit ${commit}`), ...part(...lines)].join("\n"),
  });
  const gone = (): Error => new Error(`${path} holds no such row.`);
  if (row.is === "plan") {
    const phases = openPhases(text);
    if (phases.length === 0) throw gone();
    return drafted(phases.length === 1 ? "Build the phase a work item left open" : "Build the phases a work item left open", phases.join(", "), "A work item left a part of its plan to be built.", [], [phases.length === 1 ? "The open phase as the plan holds it" : "The open phases as the plan holds them", openPhaseLines(text)]);
  }
  if (row.is === "memo") {
    const memo = readClosingMemo(text);
    const held = memo.is === "rows" ? memo.rows.find(({ id }) => id === row.id) : undefined;
    if (held === undefined) throw gone();
    return drafted(`Take up row ${String(row.id)} of a work item's closing memo`, held.item, `A work item left this row of its closing memo, \`${CLOSING_MEMO_FILE}\`, open.`, [...part("What the row names", held.item), ...part("Who can answer it", held.answerer)], ["The block as the closing memo holds it", memoRowLines(text, row.id)]);
  }
  const record = readDecisionRecord(text);
  const held = (row.is === "ask" ? record.stageQuestions : record.questions).find(({ id }) => id === row.id);
  if (held === undefined) throw gone();
  return drafted(`Answer question ${String(row.id)} of a work item`, held.asks, row.is === "ask" ? "A stage of a work item asked this question, and nothing ruled on it." : "A work item left this question open.", [...part("What is asked", held.asks), ...part("Its grounds", held.grounds)], ["The block as the record holds it", questionLines(text, row)]);
}
