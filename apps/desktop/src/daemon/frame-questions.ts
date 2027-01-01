// The questions a framer leaves for the person in the tables of a work item's
// `frame/questions.md`, read into the questions of the batch the frame's
// commit writes (`stages-before-build.ts#batchAtFrame`). A row's form is the
// one the role bundle's template gives
// (`role-bundle/templates/records/sdd-questions.md`): a `Summary` cell, each
// option of the options cell opened by its name in bold, and a default cell
// that opens with the bold name of the option the work goes on with. A table
// with no `Summary` column, and a row whose names cannot stand as options (a
// default cell that does not open with such a name among them), are
// asked in the older form, and a row whose `Question` cell is empty is asked
// by its `Summary` cell; the batch is refused only for a table it cannot read
// and for a row that holds a question in neither cell.
//
// The module reads the text it is given, and writes nothing; the write of a
// person's answer back into its row is `frame-answers.ts`'s, which finds the
// row again by this reading.
import { type NewBatchQuestion, oneLine } from "./decision-record-text";
import { gfmLines, stripped, walk } from "./markdown-walk";

/** The values a `Who can answer` cell of `frame/questions.md` takes, as the framer's form gives them. */
const ANSWERERS = ["a person", "a measurement", "the work"] as const;

/** The columns of the table of `frame/questions.md` the batch reads, by their heads; a table that lacks one is refused. */
const QUESTION_COLUMNS = ["Question", "Who can answer", "Options & what each implies", "Default until answered", "Status"] as const;

/** The column the batch reads where the table's head holds it, and passes over where it does not. */
const SUMMARY_COLUMN = "Summary";

/** The first column of the form, whose cell names the row. */
const NUMBER_COLUMN = "#";

/** A span in bold, `**<text>**`, with its text, the shortest such span from where the last one ended. */
const BOLD = /\*\*(.*?)\*\*/gu;

/** A row of a table of questions: the 0-based line it stands on, the number that names it, the cell of the form's first column `#`, or null where the table opens with no such column or the cell is empty, its `Status` cell, and, for an open row a person answers, the cells the batch reads, the `Summary` cell empty where the table's head holds no such column. */
export interface OpenRow {
  line: number;
  number: string | null;
  /** The index of the options cell and of the `Status` cell among the row's cells. */
  optionsAt: number;
  statusAt: number;
  status: string;
  summary: string;
  question: string;
  options: string;
  fallback: string;
}

/** The cells of a table's row as `cellsOf` splits them, and each cell as the line writes it, `\|` included and the white space at its ends too, with what stands before the first cell and after the last, so that `lead + raw.join("|") + tail` is the line. */
export function rawCellsOf(line: string): { lead: string; raw: string[]; tail: string } {
  const lead = /^\s*\|?/u.exec(line)?.[0] ?? "";
  const rest = line.slice(lead.length);
  const tail = /(?<!\\)\|\s*$/u.exec(rest)?.[0] ?? "";
  return { lead, raw: rest.slice(0, rest.length - tail.length).split(/(?<!\\)\|/u), tail };
}

/** The cells of a table's row, a line that opens with `|`, split at each `|` not written `\|`, with the white space at each cell's ends removed and each `\|` read as `|`. */
function cellsOf(line: string): string[] {
  const inner = stripped(line).replace(/^\|/u, "").replace(/(?<!\\)\|$/u, "");
  return inner.split(/(?<!\\)\|/u).map((cell) => stripped(cell).replaceAll("\\|", "|"));
}

/** The number of a row whose table has the head given (`OpenRow`). */
const rowNumber = (head: readonly string[], cells: readonly string[]): string | null => (head[0] === NUMBER_COLUMN ? cells[0] || null : null);

/** The number a line of the file would give a row of the form's table, whose head it does not show, or null for a line that opens with no `|`. */
export const numberOfLine = (line: string): string | null => (stripped(line).startsWith("|") ? cellsOf(line)[0] || null : null);

/**
 * The open rows a person answers in the tables of a `frame/questions.md`. A
 * table is one whose head, a line a renderer shows (`markdown-walk.ts#walk`),
 * holds a `Who can answer` cell; its rows are the lines that open with `|`
 * after its delimiter line, and each table is read by its own head. It
 * throws, naming the 1-based line, where such a head lacks a column of
 * `QUESTION_COLUMNS`, where a row holds another count of cells than its head,
 * where a row's `Who can answer` cell holds none of the form's three
 * values, and where an open row a person answers holds a question in neither
 * its `Question` cell nor a `Summary` cell (a table with no `Summary` column
 * holds none).
 */
function openRows(questions: string): OpenRow[] {
  return tableRows(questions).filter(({ answerer, status }) => answerer === "a person" && status === "open");
}

/**
 * Every row of the tables `openRows` reads, with the cells it reads, in the
 * file's order, each throw of `openRows` included for an open row a person
 * answers; a row a measurement or the work answers, and a row whose `Status`
 * is not `open`, is returned too, with the cells it holds.
 */
export function tableRows(questions: string): (OpenRow & { answerer: string })[] {
  const lines = gfmLines(questions);
  const { kinds } = walk(lines);
  const rows: (OpenRow & { answerer: string })[] = [];
  for (let at = 0; at < lines.length; at += 1) {
    const line = lines[at] ?? "";
    if (kinds[at] !== "live" || !stripped(line).startsWith("|")) continue;
    const head = cellsOf(line);
    if (!head.includes("Who can answer")) continue;
    const column = (name: (typeof QUESTION_COLUMNS)[number]): number => {
      const index = head.indexOf(name);
      if (index < 0) throw new Error(`line ${String(at + 1)} heads a table of questions with no \`${name}\` column`);
      return index;
    };
    const [question, who, options, fallback, status] = QUESTION_COLUMNS.map(column) as [number, number, number, number, number];
    const summary = head.indexOf(SUMMARY_COLUMN);
    // The delimiter line follows the head, and each line after it that opens with `|` is a row.
    let row = at + 2;
    for (; row < lines.length && kinds[row] === "live" && stripped(lines[row] ?? "").startsWith("|"); row += 1) {
      const cells = cellsOf(lines[row] ?? "");
      if (cells.length !== head.length) throw new Error(`line ${String(row + 1)} holds ${String(cells.length)} cells, and the table's head ${String(head.length)}`);
      const answerer = cells[who] ?? "";
      if (!(ANSWERERS as readonly string[]).includes(answerer)) throw new Error(`line ${String(row + 1)} answers \`Who can answer\` with ${answerer === "" ? "nothing" : `\`${answerer}\``}, and the cell takes \`a person\`, \`a measurement\` or \`the work\``);
      // A head with no `Summary` column gives the index -1, at which a row holds no cell.
      const open = { answerer, line: row, number: rowNumber(head, cells), optionsAt: options, statusAt: status, status: cells[status] ?? "", summary: cells[summary] ?? "", question: cells[question] ?? "", options: cells[options] ?? "", fallback: cells[fallback] ?? "" };
      rows.push(open);
      if (answerer !== "a person" || open.status !== "open") continue;
      if (open.question === "" && open.summary === "") throw new Error(`line ${String(row + 1)} holds no question: its \`Question\` cell is empty, and so is its \`Summary\` cell or the table's head has no such column`);
    }
    at = row - 1;
  }
  return rows;
}

/**
 * The options a row names, with the one its default names, or null where the
 * row names none that can stand as options of a question of the batch. The
 * options cell names them where it holds at least one span in bold, the text
 * of each, its ends' white space taken off as the record's writer takes it
 * off (`decision-record-text.ts#oneLine`), is not empty and holds no
 * backtick, which a label of the record cannot hold
 * (`record-blocks.ts#LABEL`), no two of them are the same, which the record
 * refuses, and the default cell opens with a span in bold that names one of them.
 * A cell is one line of its table, so no span holds a line's end. Each option
 * is labelled by its span's text, in the cell's order, and implies the text
 * after its span up to the next span, its ends' white space taken off and a
 * `:` that opens it removed; the default option's text goes on with the text
 * of the default cell after its first span, trimmed and with a `:` that opens
 * it removed, after one space. `before` is the text of the options cell
 * before its first span, trimmed.
 */
function namedOptions(options: string, fallback: string): (Pick<NewBatchQuestion, "options" | "default"> & { before: string }) | null {
  const spans = [...options.matchAll(BOLD)];
  const labels = spans.map(([, text]) => oneLine(text ?? ""));
  if (labels.some((label) => label === "" || label.includes("`"))) return null;
  if (new Set(labels).size !== labels.length) return null;
  const first = fallback.matchAll(BOLD).next().value;
  // The default cell opens with the bold name of its option, as the template's form has it; a cell with words before that name is asked in the older form, which puts the whole cell before the person.
  const named = first?.index === 0 ? first[1] : undefined;
  // A cell with no span names no label, so an options cell with none, or a default cell with none, names no options.
  const taken = oneLine(named ?? "");
  if (!labels.includes(taken)) return null;
  const implied = (at: number): string => {
    const span = spans[at];
    const after = span === undefined ? "" : options.slice(span.index + span[0].length, spans[at + 1]?.index ?? options.length);
    return oneLine(oneLine(after).replace(/^:/u, ""));
  };
  const tail = first === undefined ? "" : oneLine(oneLine(fallback.slice(first.index + first[0].length)).replace(/^:/u, ""));
  const implies = (at: number): string => (labels[at] === taken ? oneLine(`${implied(at)} ${tail}`) : implied(at));
  return { options: labels.map((label, at) => ({ label, implies: implies(at) })), default: taken, before: oneLine(options.slice(0, spans[0]?.index ?? 0)) };
}

/**
 * The batch's questions of the open rows a person answers in the tables of a
 * `frame/questions.md`, in the file's order, each by `framer`. A row's
 * question is its `Question` cell, or its `Summary` cell where the `Question`
 * cell is empty. A row whose options cell names its options (`namedOptions`)
 * asks its `Summary` cell where neither it nor the `Question` cell is empty,
 * with the `Question` cell as its grounds, followed by the options cell's
 * text before its first name, after one space; otherwise it asks the row's
 * question, with the options cell as its grounds. It offers one option for
 * each name, and the option its default cell names is the default. Every
 * other row is asked in the older form: it asks the row's question, with the
 * options cell as its grounds, or the row's question where that cell is empty,
 * and offers one option, `Default`, which implies the `Default until
 * answered` cell and is the default. It throws what `openRows` throws.
 */
export function framerQuestions(questions: string): NewBatchQuestion[] {
  return openRows(questions).map(rowQuestion);
}

/** The open rows a person answers, as `framerQuestions` reads them, each with its question (`rowQuestion`). It throws what `openRows` throws. */
export function openQuestions(questions: string): { row: OpenRow; question: NewBatchQuestion }[] {
  return openRows(questions).map((row) => ({ row, question: rowQuestion(row) }));
}

/** The question of the batch an open row a person answers is asked as (`framerQuestions`). */
function rowQuestion(row: OpenRow): NewBatchQuestion {
  const question = row.question === "" ? row.summary : row.question;
  const named = namedOptions(row.options, row.fallback);
  if (named === null) return { asks: question, grounds: row.options === "" ? question : row.options, by: "framer", options: [{ label: "Default", implies: row.fallback }], default: "Default" };
  const { before, ...chosen } = named;
  const summarised = row.summary !== "" && row.question !== "";
  return { asks: summarised ? row.summary : question, grounds: summarised ? oneLine(`${row.question} ${before}`) : row.options, by: "framer", ...chosen };
}
