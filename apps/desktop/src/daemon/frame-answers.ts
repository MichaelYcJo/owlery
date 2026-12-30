// The person's answer to a framer's question of the batch, written back into
// its row of the work item's `frame/questions.md`, so the two records agree:
// the record of decisions holds the answer in the question's block
// (`decision-record-text.ts#withAnswer`), and the row's `Status` says it
// (`apps/desktop/role-bundle/templates/records/sdd-questions.md`). The block
// names no row, so a row is found again by its reading
// (`frame-questions.ts#openQuestions`): the first open row, in the file's
// order, that asks what the block asks. Each answer is written before the next
// one's row is looked for, so two rows that read alike take one answer each.
//
// `framerAnswersWritten` reads and writes text alone. `writeFrameAnswers` is
// the one act: the commit of the person's words and a stage's commit call it
// before they commit (`daemon-word.ts#WordSubject.commitWhatIsOwed`,
// `stage-commit.ts#commitRecords`), and neither is held for what it cannot do.
import { basename, join, relative } from "node:path";
import { FRAME_FOLDER } from "./chain/record-names";
import { dayOf } from "./chain/routing";
import { fileAt } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { LINES_WITH_ENDS, type QuestionBlock, owedWords, oneLine, readDecisionRecord } from "./decision-record-text";
import { openQuestions, rawCellsOf } from "./frame-questions";
import { textAsCommitted } from "./given-back";
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";

/** The file of a work item's frame that holds the framer's questions, in its `frame/` folder. */
export const QUESTIONS_FILE = "questions.md";

/** What the options cell says of an option the person typed in their own words. */
const OWN_WORDS = "the person's own words in the batch";

/** A text as the cells of a table's row hold it: each `|` and each `*` after a backslash, so the cells stand and the cell holds no bold span but the writer's. */
function cellText(text: string): string {
  return text.replace(/[|*]/gu, "\\$&");
}

/** The bold spans of a cell, each text with its ends' white space taken off. */
function names(options: string): string[] {
  return [...options.matchAll(/\*\*(.*?)\*\*/gu)].map(([, text]) => oneLine(text ?? ""));
}

/** The question blocks of the batch that a framer asked and the person answers in `record` and did not in `committed`, in the record's order, each with its answer. */
function owedFramerAnswers(committed: string | null, record: string): { block: QuestionBlock; answer: string }[] {
  const owed = new Set(owedWords(committed, record).answered);
  return readDecisionRecord(record).questions.flatMap((block) => (owed.has(block.id) && block.by === "framer" && block.asked === "batch" && block.state.is === "answered" ? [{ block, answer: block.state.answer }] : []));
}

/** Whether a row's reading is a block's question: its text, grounds, options with what each implies, and default. */
function asksAlike(block: QuestionBlock, question: ReturnType<typeof openQuestions>[number]["question"]): boolean {
  const read = (asks: string, grounds: string, options: { label: string; implies: string }[], fallback: string | null | undefined) => JSON.stringify([asks, grounds, options.map(({ label, implies }) => [label, implies]), fallback ?? null]);
  return read(block.asks, block.grounds, block.options, block.default) === read(question.asks, question.grounds, question.options ?? [], question.default);
}

/** Whether two texts of a `frame/questions.md` are one but for the days of their written rows. */
function sameButDays(one: string, other: string): boolean {
  const days = (text: string): string => text.replace(/answered \d{4}-\d{2}-\d{2} by the person/gu, "answered by the person");
  return days(one) === days(other);
}

/** What `framerAnswersWritten` gives: the text with the rows written, and for each answer whose row it did not write, why, which the daemon's log says. */
export interface RowsWritten {
  text: string;
  says: string[];
}

/**
 * The text of a `frame/questions.md` with the row of each framer's answer the
 * record owes written (`apps/desktop/role-bundle/templates/records/sdd-questions.md`):
 * the row's `Status` reads `answered <day> by the person: **<name>**`, where
 * `<name>` is the answer where a bold span of the options cell names it, and
 * otherwise the answer after the options cell gained it, at its end, after one
 * space, as `**<answer>**: <what it implies>`, the implication the block gives
 * the option of that label, or the person's own words where it gives none.
 * What a cell gains has each `|` and each `*` after a backslash. No other cell
 * and no other line changes, and the line ends stay. An answer that finds no
 * open row is named in `says`, and writes nothing. Where `head`, the text HEAD
 * holds, is another text than `questions`, an answer is first written onto
 * `head`'s text in the same way, and where the line that write gives stands,
 * but for its day, among the lines of `questions` that `head` does not hold,
 * an earlier try wrote the answer's row: it takes no other row, and `says`
 * names nothing for it. It throws what the reading of the rows throws (`frame-questions.ts`).
 */
export function framerAnswersWritten(questions: string, committed: string | null, record: string, day: string, head: string = questions): RowsWritten {
  const says: string[] = [];
  let text = questions;
  let atHead = head;
  // The lines of `questions` that `head` does not hold, each as many times as `questions` holds it more often: among them stands each row an earlier try wrote.
  const changed: string[] = [];
  if (head !== questions) {
    changed.push(...(questions.match(LINES_WITH_ENDS) ?? []));
    for (const line of head.match(LINES_WITH_ENDS) ?? []) {
      const at = changed.indexOf(line);
      if (at >= 0) changed.splice(at, 1);
    }
  }
  // The text with the answer's row written, and the row's line, or null where no open row asks what the block asks.
  const written = (onto: string, block: QuestionBlock, answer: string): { text: string; line: string } | null => {
    const found = openQuestions(onto).find(({ question }) => asksAlike(block, question));
    if (found === undefined) return null;
    const name = oneLine(answer);
    const { row } = found;
    const lines = onto.match(LINES_WITH_ENDS) ?? [];
    const line = lines[row.line] ?? "";
    const end = /(?:\r\n|\r|\n)$/u.exec(line)?.[0] ?? "";
    const { lead, raw, tail } = rawCellsOf(line.slice(0, line.length - end.length));
    const put = (at: number, make: (body: string) => string): void => {
      const cell = raw[at] ?? "";
      const body = cell.trim();
      const before = cell.slice(0, cell.length - cell.trimStart().length);
      const after = cell.slice(before.length + body.length);
      raw[at] = `${before}${make(body)}${after}`;
    };
    if (!names(row.options).includes(name)) {
      const implies = block.options.find((option) => option.label === answer)?.implies ?? OWN_WORDS;
      put(row.optionsAt, (body) => `${body} **${cellText(name)}**: ${cellText(implies)}`.trim());
    }
    put(row.statusAt, () => `answered ${day} by the person: **${cellText(name)}**`);
    lines[row.line] = `${lead}${raw.join("|")}${tail}${end}`;
    return { text: lines.join(""), line: lines[row.line] ?? "" };
  };
  for (const { block, answer } of owedFramerAnswers(committed, record)) {
    if (head !== questions) {
      const first = written(atHead, block, answer);
      if (first !== null) {
        atHead = first.text;
        const stands = changed.findIndex((line) => sameButDays(line, first.line));
        if (stands >= 0) {
          changed.splice(stands, 1);
          continue;
        }
      }
    }
    const next = written(text, block, answer);
    if (next === null) {
      says.push(`no open row of ${QUESTIONS_FILE} asks question ${String(block.id)} as the batch asked it`);
      continue;
    }
    text = next.text;
  }
  return { text, says };
}

/**
 * Whether a `frame/questions.md` is the one HEAD holds with the rows of the
 * framer's answers the record owes and nothing else but the days of its
 * answered rows (`framerAnswersWritten`), as a commit of those answers that
 * was refused leaves it. It throws what the reading of the rows throws.
 */
export function answeredRowsAlone(head: string | null, questions: string, committed: string | null, record: string): boolean {
  return head !== null && questions !== head && sameButDays(questions, framerAnswersWritten(head, committed, record, dayOf(0)).text);
}

/**
 * Writes the rows of the framer's answers the record of decisions the
 * worktree holds owes (`framerAnswersWritten`) into the work item's
 * `frame/questions.md`, and says whether the commit that carries the record
 * carries the file too: the record owes such an answer, and the worktree's
 * file is HEAD's with the rows of those answers and nothing else but the days
 * of its answered rows, written by this try or an earlier one. A file that
 * holds another change takes the rows and stays out of the commit, for
 * whoever commits that change. So a try that failed after the write carries the
 * file at the next try, and writes no row a second time where the file also
 * changed in another way between the tries. The file is read with the line ends
 * git commits it with (`given-back.ts#textAsCommitted`) and keeps its own. It reads git only where the record holds such an
 * answer, throws nothing, and where the file cannot be read or written, holds
 * no row an answer finds, or the answer's reading is refused, leaves the file
 * as it stood and names the work item and why in the daemon's log. The commit
 * is never held for it.
 */
export async function writeFrameAnswers(worktree: string, directory: string, now: number): Promise<boolean> {
  const work = basename(directory);
  try {
    const recordFile = join(directory, RECORD_FILE);
    const record = repositoryFileText(recordFile);
    if (record === null) return false;
    // Git is asked only where the record holds an answer of a framer's question.
    if (!readDecisionRecord(record).questions.some((block) => block.by === "framer" && block.asked === "batch" && block.state.is === "answered")) return false;
    const committed = await fileAt(worktree, "HEAD", relative(worktree, recordFile));
    const owed = owedFramerAnswers(committed, record);
    if (owed.length === 0) return false;
    const file = join(directory, FRAME_FOLDER, QUESTIONS_FILE);
    const stood = repositoryFileText(file);
    if (stood === null) {
      console.error(`work item ${work}: the row of a framer's answer was not written: the frame holds no ${QUESTIONS_FILE}`);
      return false;
    }
    const path = relative(worktree, file);
    const head = await fileAt(worktree, "HEAD", path);
    const questions = await textAsCommitted(worktree, path, stood, head);
    // The rows come from the file HEAD holds, so a try after a failed commit writes no row a second time and a row keeps the day of its first write; a file the worktree changed in another way takes the rows as it stands, but for each row an earlier try wrote there, which it keeps as written.
    const fresh = framerAnswersWritten(head ?? questions, committed, record, dayOf(now));
    const early = head !== null && questions !== head && sameButDays(questions, fresh.text);
    const { text: next, says } = head === null || questions === head || early ? fresh : framerAnswersWritten(questions, committed, record, dayOf(now), head);
    for (const why of says) console.error(`work item ${work}: the row of a framer's answer was not written: ${why}`);
    const kept = early ? questions : next;
    // Git turned every line end of a file it reads with other ends than the worktree holds, so the rows are written with the worktree's.
    if (kept !== questions) writeRecordFile(worktree, file, questions === stood ? kept : kept.replaceAll("\n", "\r\n"));
    // The rows alone are Owlery's, so the commit carries the file where nothing else differs from HEAD's.
    return head !== null && kept !== head && says.length < owed.length && sameButDays(kept, fresh.text);
  } catch (error) {
    console.error(`work item ${work}: the row of a framer's answer was not written: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}
