// The record of one failure of a check that a crafter's pass answers: the
// file `trail/gate-failures/failure-<N>.md` of a work item's directory
// (`chain/record-names.ts#GATE_FAILURES_FOLDER`), `<N>` counted from 1 in the
// order the records are written. The daemon's chain writes it where a check
// of the work item's inspector module failed alone (`chain/failed-gate.ts`),
// and a crafter's pass closes it, `fixed` with each failing case it named or
// `rejected` with its answer. It holds one block of its own
// (`record-blocks.ts#FAILURE_BLOCK`) and, once closed, one close block
// (`record-blocks.ts#FAILURE_CLOSE_BLOCK`), and nothing the check's command
// printed, which can hold a secret of the person's environment and which no
// commit carries. The order owes a verifying round after a `fixed` close the
// last round record's target does not hold (`chain/standing.ts#standingOf`,
// `chain/step.ts#stepOwed`), and no close passes a check. The pull request
// check does not read the folder.
//
// It reads no file, so a test and the daemon read alike.
import { FAILURE_BLOCK, FAILURE_CLOSE_BLOCK, type Block, type Kind, assemble, field, read } from "./record-blocks";

/** The kinds a failure record holds. */
const FAILURE_RECORD: readonly Kind[] = [FAILURE_BLOCK, FAILURE_CLOSE_BLOCK];

/** One failure as its record's block names it: the record's number, the check by its name as the inspector module spells it, `broad gate` for the broad gate, the commit the run ran on, whole, and the code its command exited with. */
export interface Failure {
  number: number;
  check: string;
  head: string;
  exit: number;
}

/** A failure record's close: `fixed` at a commit with each failing case it named, in the record's order, and the pass's answer where it wrote one, or `rejected` with the pass's answer. */
export type FailureClose = { verdict: "fixed"; commit: string; cases: string[]; answer: string | null } | { verdict: "rejected"; answer: string };

/** What a failure record holds: its failure, null where no block of one reads, its close, null while it is open, and the refusals and notices of the reader. */
export interface FailureRecord {
  failure: Failure | null;
  close: FailureClose | null;
  refusals: { line: number; why: string }[];
  notices: { line: number; why: string }[];
}

/** The heading of a failure record. */
export function failureHeading(failure: number, workItem: string): string {
  return `# Failure ${String(failure)} of a check: ${workItem}`;
}

/** The sentence under a failure record's heading. */
export const FAILURE_SAYS = "A run of the check named below failed alone: its command exited by itself with the code below, with the machine not over its load or in a run alone. A crafter's pass answers the failure with a close block under the record's block.";

const NO_FAILURE_BLOCK = "no failure block: a failure record opens with one `iadd` block that holds `failure:`, `check:`, `head:` and `exit:`";
const SECOND_FAILURE = "a second failure block: a failure record holds one";
const CLOSE_FIRST = "a close block before the failure block: a failure record's close stands under its failure block";
const SECOND_CLOSE = "a second close block: a failure record holds one close";

/** The close a close block gives. */
function closeOf(block: Block): FailureClose {
  const verdict = field(block, "verdict:");
  const answer = field(block, "answer:")?.value ?? null;
  if (verdict?.value === "rejected") return { verdict: "rejected", answer: answer ?? "" };
  return { verdict: "fixed", commit: verdict?.groups.commit ?? "", cases: (block.fields.get("case:") ?? []).map(({ value }) => value), answer };
}

/**
 * What a failure record holds, as `failureRecordText` writes it and
 * `withFailureClose` closes it: the one failure block, and the one close
 * block under it, or none. A record with no failure block and no other
 * refusal is refused with that sentence alone, at line 0; a second failure
 * block, a close block above the failure block and a second close block
 * are each refused at their line, and none of them is read.
 */
export function readFailureRecord(text: string): FailureRecord {
  const got = read(text, FAILURE_RECORD);
  const refusals = got.refusals.map(({ line, why }) => ({ line, why }));
  let failure: Failure | null = null;
  let close: FailureClose | null = null;
  let opened = false;
  for (const block of got.blocks) {
    if (block.kind === FAILURE_BLOCK) {
      if (opened) {
        refusals.push({ line: block.line, why: SECOND_FAILURE });
        continue;
      }
      opened = true;
      failure = { number: Number(field(block, "failure:")?.value), check: field(block, "check:")?.value ?? "", head: field(block, "head:")?.value ?? "", exit: Number(field(block, "exit:")?.value) };
    } else if (!opened) refusals.push({ line: block.line, why: CLOSE_FIRST });
    else if (close !== null) refusals.push({ line: block.line, why: SECOND_CLOSE });
    else close = closeOf(block);
  }
  if (!opened && refusals.length === 0) refusals.push({ line: 0, why: NO_FAILURE_BLOCK });
  refusals.sort((a, b) => a.line - b.line);
  return { failure, close, refusals, notices: got.notices };
}

/** Throws the reader's first refusal of a record's text as an error that names its line. */
function readBack(text: string): FailureRecord {
  const back = readFailureRecord(text);
  const [refused] = back.refusals;
  if (refused !== undefined) throw new Error(`the reader refuses line ${String(refused.line)} of the failure record: ${refused.why}`);
  return back;
}

/**
 * The text of a failure record, open: its heading with the work item's
 * directory's name, the sentence `FAILURE_SAYS`, and the failure block. It
 * throws where the reader would refuse it, as it refuses a check's name, a
 * head or an exit code that does not read; a code of 0 is no failure.
 */
export function failureRecordText(given: { workItem: string } & Failure): string {
  const block = assemble(
    [
      ["failure:", String(given.number)],
      ["check:", given.check],
      ["head:", given.head],
      ["exit:", String(given.exit)],
    ],
    FAILURE_RECORD,
  );
  const text = [failureHeading(given.number, given.workItem), "", FAILURE_SAYS, "", block].join("\n");
  readBack(text);
  return text;
}

/**
 * The text of a failure record with a close block written under it: the
 * record's text, its line ends at its end cut to one, a blank line, and the
 * close block, `verdict:`, each `case:` line in the order given and the
 * `answer:` where one is given. It throws where the record already holds a
 * close or does not read, and where the reader would refuse the close, as it
 * refuses a `fixed` close with no case, a `rejected` close with a case or
 * with no answer, a case named twice and a value that holds a line break.
 */
export function withFailureClose(text: string, close: FailureClose): string {
  if (readBack(text).close !== null) throw new Error("the failure record already holds a close block");
  const pairs: [string, string][] =
    close.verdict === "fixed" ? [["verdict:", `fixed ${close.commit}`], ...close.cases.map((name): [string, string] => ["case:", name]), ...(close.answer === null ? [] : [["answer:", close.answer] as [string, string]])] : [["verdict:", "rejected"], ["answer:", close.answer]];
  const closed = `${text.replace(/\n*$/u, "\n")}\n${assemble(pairs, FAILURE_RECORD)}`;
  readBack(closed);
  return closed;
}
