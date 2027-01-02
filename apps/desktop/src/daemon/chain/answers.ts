// The reading of a stage's answer: the blocks it holds, what it asks
// (`asksOf`), the steps it leaves (`leftStepsOf`) and the closes a pass hands
// back (`closesOf`), the record of the calls
// a role's rule refused (`trail/refusals.md`), the round record a proofer's
// answer holds (`roundRecordOf`), and the record a pass's closes make of a
// round record or of a batch of line comments (`passedRecord`), with the
// commits its close blocks name and what it is stopped with, and whether a
// pass whose record is committed fails its stage (`passFails`).
import { type ChainStageKind, CHAIN_STAGE_KINDS } from "../../shared/protocol-chain";
import type { LeftStep } from "../../shared/protocol-decisions";
import type { PermissionAction } from "../adapters/adapter";
import { isFindingStep } from "../../shared/finding-step";
import { opensReturned } from "../../shared/returned-step";
import { ASK_BLOCK, CLOSING_BLOCK, LEAVES_BLOCK, type Block, type Kind, field } from "../record-blocks";
import { type FindingsRecord, type RecordClose, closeRefused, withCloses } from "../record-closes";
import { REFUSAL_RULES, type RefusalRule } from "../role-grants";
import { type Close, type Reference, type RoundRecord, readRoundRecord } from "../round-record";
import { INSPECTION_FILE } from "../inspection-records";
import { commitNamed, holdsCommit, pathsOfCommit } from "../commit-reads";
import { blocksOpening } from "./answer-blocks";
import { roundHeading } from "./prompts";
import { roundFile } from "./record-names";
import { ChainStop, firstRefusal, listed } from "./says";
import type { RoundStanding } from "./step";

/** A question a stage asks in its answer. */
export interface Ask {
  asks: string;
  grounds: string;
  options: { label: string; implies: string }[];
  default: string | null;
}

/** The question of an inspector's `undecided` verdict as a stage's question: the verdict's question, grounds that name the run of the inspection it stands in, and no option. */
export function undecidedAsk(run: number, question: string): Ask {
  return { asks: question, grounds: `The inspector asked it in place of a verdict, in run ${String(run)} of ${INSPECTION_FILE}.`, options: [], default: null };
}

/** An action a stage's answer leaves for the person, as `decision-record-text.ts#withStep` writes it with who left it. */
export type LeavesStep = Omit<LeftStep, "id" | "state" | "by">;

/**
 * The blocks of one kind an answer holds, in its order, and a sentence for
 * each block that opens as this kind does and that the reader refuses, with
 * the line of the answer and the reader's reason, but for a block whose first
 * line `passes` takes, which stands in neither. A block is read wherever
 * Markdown shows one (`answer-blocks.ts`), and one of another kind is left to
 * that kind's own reader. A form of `answer-forms.ts#FORMS`, repeated as it
 * stands, is none (`answer-forms.ts#isForm`).
 */
export function blocksRead(answer: string, kind: Kind, what: string, passes: (opens: string) => boolean = () => false): { blocks: Block[]; refused: string[] } {
  const blocks: Block[] = [];
  const refused: string[] = [];
  for (const { opens, got } of blocksOpening(answer, kind)) {
    if ("fields" in got) blocks.push(got);
    else if (!passes(opens)) refused.push(`the reader refuses line ${String(got.line)} of ${what}: ${got.why}`);
  }
  return { blocks, refused };
}

/** The blocks of one kind an answer holds, in its order (`blocksRead`). It throws a `ChainStop` with the first refusal where the reader refuses such a block that `passes` does not take. */
export function blocksOf(answer: string, kind: Kind, what: string, passes?: (opens: string) => boolean): Block[] {
  const { blocks, refused: [first] } = blocksRead(answer, kind, what, passes);
  if (first !== undefined) throw new ChainStop(first);
  return blocks;
}

/**
 * The questions a stage's answer asks, each an `asks:` block, in the
 * answer's order. A question written in prose is none: it stays in the
 * answer, which the work item's view shows. A proofer's stand above its
 * record's heading: the record's reader refuses a record that holds one
 * (`roundRecordOf`). It throws a `ChainStop` where the reader refuses an
 * `asks:` block.
 */
export function asksOf(answer: string): Ask[] {
  return blocksOf(answer, ASK_BLOCK, "its answer's question").map((block) => ({
    asks: field(block, "asks:")?.value ?? "",
    grounds: field(block, "grounds:")?.value ?? "",
    options: (block.fields.get("option:") ?? []).map((option) => ({ label: option.groups.label ?? "", implies: option.groups.implies ?? "" })),
    default: field(block, "default:")?.groups.label ?? null,
  }));
}

/**
 * The actions that leave the machine a stage's answer prepares and leaves
 * for the person, each a `leaves:` block, in the answer's order: what each
 * does, how the person takes it and why. Where its words open as a finding's
 * step does, they stand behind words of Owlery's, since that opening alone
 * tells a finding's step, which holds no merge; and grounds that open as those
 * of the step beside a returned decision do (`shared/returned-step.ts`) stand
 * behind such words too. Beside them stands the
 * refusal of each such block the reader refuses, as one `ChainStop` whose
 * sentence says that those steps stand in no record, or null: what fails on
 * it (`answer-steps.ts#answerStepsOf`) still has the steps that read.
 */
export function leftStepsOf(answer: string): { steps: LeavesStep[]; refused: ChainStop | null } {
  const { blocks, refused } = blocksRead(answer, LEAVES_BLOCK, "its answer's step");
  const steps = blocks.map((block) => {
    // Trimmed as the record writes it, so the opening is read as it will stand there.
    const does = (field(block, "leaves:")?.value ?? "").trim();
    const grounds = (field(block, "grounds:")?.value ?? "").trim();
    return { does: isFindingStep({ does, by: null }) ? `Take this action: ${does}` : does, how: field(block, "how:")?.value ?? "", grounds: opensReturned(grounds) ? `The stage says why: ${grounds}` : grounds };
  });
  return { steps, refused: refused.length === 0 ? null : new ChainStop(`${refused.join("; ")}; ${refused.length === 1 ? "that step stands" : "those steps stand"} in no record`) };
}

/** What a sentence on a pass's closes calls the record and one of its findings: the round record and a finding, or a batch's record and a comment. */
export interface ClosedRecordNames {
  record: string;
  item: string;
}

const ROUND_RECORD_NAMES: ClosedRecordNames = { record: "the round record", item: "finding" };

/** What a pass writes, as each refusal of its closes ends: one `closes:` block for each open finding it answers, none for a closed one, and no edit of the record. */
export function closesRule(of: ClosedRecordNames = ROUND_RECORD_NAMES): string {
  return `a pass hands back one \`closes:\` block for each open ${of.item} it answers and none for a closed one, and it edits no line of ${of.record}`;
}

/**
 * A pass's closes, each a `closes:` block of its answer, read against the
 * findings of the record as it was committed before the pass: one close for
 * each block, with the finding's number and the lines of its close block,
 * the lowest finding first, for the writer to place
 * (`record-closes.ts#withCloses`). An answer that holds no such block gives
 * none. It throws a `ChainStop` where the reader refuses such a block, where
 * two blocks close one finding, where a block closes a finding the record
 * closes already, and where it closes a number the record holds no finding
 * of, each naming the finding and ending with `closesRule`. `of` is what a
 * sentence calls the record and a finding: the round record's where none is
 * given.
 */
export function closesOf(answer: string, findings: readonly Pick<RoundRecord["findings"][number], "number" | "close">[], of: ClosedRecordNames = ROUND_RECORD_NAMES): RecordClose[] {
  const closes = new Map<number, RecordClose>();
  for (const block of blocksOf(answer, CLOSING_BLOCK, "its answer's close")) {
    const digits = field(block, "closes:")?.value ?? "";
    const finding = Number(digits);
    const held = findings.find(({ number }) => number === finding);
    if (closes.has(finding)) throw new ChainStop(`its answer closes ${of.item} ${digits} twice: ${closesRule(of)}`);
    if (held !== undefined && held.close !== null) throw new ChainStop(`its answer closes ${of.item} ${digits}, which ${of.record} closes already: ${closesRule(of)}`);
    if (held === undefined) {
      const open = findings.filter(({ close }) => close === null).map(({ number }) => number);
      const opens = open.length === 0 ? `it holds no open ${of.item}` : `its open ${of.item}${open.length === 1 ? " is" : "s are"} ${listed(open)}`;
      throw new ChainStop(`its answer closes ${of.item} ${digits}, and ${of.record} holds no ${of.item} ${digits}; ${opens}: ${closesRule(of)}`);
    }
    closes.set(finding, { finding, verdict: field(block, "verdict:")?.value ?? "", answer: field(block, "answer:")?.value ?? null, location: field(block, "location:")?.value ?? null });
  }
  return [...closes.values()].sort((a, b) => a.finding - b.finding);
}

/** One call of a stage's session that its role's rule refused: the tool's name, what the call does and the rule's name, and nothing of the call's text. */
export interface RefusedCall {
  tool: string;
  action: PermissionAction;
  rule: RefusalRule;
}

/** The refused calls of one stage, with the stage and its role. */
export interface StageRefusals {
  kind: ChainStageKind;
  round: number;
  role: string;
  calls: readonly RefusedCall[];
}

/** A kind of a stage as a row of the refusals names it: `fix pass` for `fix-pass`, and the kind's own word for every other. */
function kindCell(kind: ChainStageKind): string {
  return kind === "fix-pass" ? "fix pass" : kind;
}

/** A stage as a row of the refusals names it: `round 2`, `fix pass 1`, `judgment 2`, `ruling 2`, `inspection 2`. */
function stageCell(kind: ChainStageKind, round: number): string {
  return `${kindCell(kind)} ${String(round)}`;
}

/** The stage a row's cell names, as `stageCell` writes it, or null where it names none. */
function cellStage(cell: string): { kind: ChainStageKind; round: number } | null {
  const [, word, digits] = /^(.+) (0|[1-9][0-9]*)$/u.exec(cell) ?? [];
  const kind = CHAIN_STAGE_KINDS.find((each) => kindCell(each) === word);
  return kind === undefined || digits === undefined ? null : { kind, round: Number(digits) };
}

/** The heading row and the delimiter row of the table `refusalsText` writes. */
const REFUSALS_HEAD = ["| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|"];

/** What a call does, as a row of the refusals says it. */
const CALL_DOES: Record<PermissionAction, string> = { read: "reads a file", write: "writes a file", run: "runs a command", other: "something else" };

/** A tool's name as a table's cell holds it: on one line, with no `|` that would end the cell, and 100 characters of it at most. The name is the agent's own word for its tool. */
function toolCell(tool: string): string {
  return [...tool.replace(/\s+/gu, " ").replaceAll("|", "/").trim()].slice(0, 100).join("");
}

/**
 * The text of a work item's `trail/refusals.md` with one row more for each
 * call given, in their order: a heading and one table of the columns
 * `Stage`, `Role`, `Tool`, `What the call does` and `Rule`. `before` is the
 * file as it stands, or null where none does. No row holds the call's text,
 * a path or a command.
 */
export function refusalsText(before: string | null, workItem: string, refused: StageRefusals): string {
  const head = [`# Refused calls: ${workItem}`, "", ...REFUSALS_HEAD, ""].join("\n");
  const stood = before ?? head;
  const rows = refused.calls.map((call) => `| ${stageCell(refused.kind, refused.round)} | ${refused.role} | ${toolCell(call.tool)} | ${CALL_DOES[call.action]} | ${call.rule} |\n`);
  return `${stood}${stood.endsWith("\n") ? "" : "\n"}${rows.join("")}`;
}

/**
 * The refused calls a work item's `trail/refusals.md` holds, as
 * `refusalsText` writes them: each row's stage, the kind and the round its
 * cell names as `stageCell` writes it, and its rule's name, in the file's
 * order, and how many rows were not read. A line that opens with `|` and is
 * neither the heading row nor the delimiter row is a row. A row that does not hold the five cells, whose stage is none
 * `stageCell` writes, or whose rule is none of `REFUSAL_RULES`, is counted as
 * not read and gives nothing.
 */
export function readRefusals(text: string): { refusals: { kind: ChainStageKind; round: number; rule: RefusalRule }[]; unread: number } {
  const refusals: { kind: ChainStageKind; round: number; rule: RefusalRule }[] = [];
  let unread = 0;
  for (const line of text.split("\n").map((each) => each.replace(/\r$/u, ""))) {
    if (!line.startsWith("|") || REFUSALS_HEAD.includes(line)) continue;
    const cells = line.endsWith("|") ? line.slice(1, -1).split("|").map((cell) => cell.trim()) : [];
    const [cell = "", , , , rule = ""] = cells;
    const stage = cellStage(cell);
    const known = REFUSAL_RULES.find((each) => each === rule);
    if (cells.length !== 5 || stage === null || known === undefined) unread += 1;
    else refusals.push({ ...stage, rule: known });
  }
  return { refusals, unread };
}

/** The references of a record that answer a close: its `confirms:` lines, and each finding's `reopens:` and `regression:` lines, in the record's order. */
function answering(record: RoundRecord): Reference[] {
  return [...record.confirmations, ...record.findings.flatMap((finding) => [finding.reopens, finding.regression].filter((reference) => reference !== null))].sort((a, b) => a.line - b.line);
}

/** Every reference a record makes to an earlier record: those that answer a close (`answering`), and each finding's `recurs:` line, which answers none, in the record's order. */
function references(record: RoundRecord): Reference[] {
  return [...answering(record), ...record.findings.flatMap((finding) => (finding.recurs === null ? [] : [finding.recurs]))].sort((a, b) => a.line - b.line);
}

/**
 * The round record a proofer's answer holds: the answer from its first line
 * that opens with `# Review round ` to its end, unchanged. It throws a
 * `ChainStop`, which says which, where the answer holds no such line, where
 * that heading names another round or another directory, where the reader
 * refuses a line, where the `target:` line is not the one the prompt gave,
 * where a finding holds a close block, where a close written under a finding
 * would not be read (`record-closes.ts#closeRefused`), which a fix pass would
 * otherwise meet once it was paid for, where a `confirms:`, a `reopens:`, a
 * `regression:` or a `recurs:` line names anything in the first record, a
 * round that is no earlier record of the work item, or a finding the record
 * it names does not hold, and, in a verifying round, where a `fixed` or
 * `rejected` finding of the record before it is named by no `confirms:`,
 * `reopens:` or `regression:` line: a `recurs:` line names the earlier
 * finding whose unit a finding stands in and answers no close. `earlier` are
 * the records the branch's head holds, the lowest round first, each read
 * whole (`standingOf`), so its findings are every finding it holds. The
 * rules on the first three references are `channel`'s of
 * `pr-check/skills/code-review/scripts/chain_check.py`, which reads a
 * `recurs:` line's shape alone, and a `recurs:` line is held to the same
 * rules here, with the same sentences.
 */
export function roundRecordOf(answer: string, given: { round: number; workItem: string; target: string; earlier: readonly RoundStanding[] }): string {
  const heading = roundHeading(given.round, given.workItem);
  const lines = answer.split("\n");
  const at = lines.findIndex((line) => line.startsWith("# Review round "));
  if (at === -1) throw new ChainStop(`its answer holds no round record: no line of it reads \`${heading}\``);
  const headed = (lines[at] ?? "").replace(/\r$/u, "");
  if (headed !== heading) throw new ChainStop(`its record is headed \`${headed}\`, and the round was given \`${heading}\``);
  const text = lines.slice(at).join("\n");
  const record = readRoundRecord(text);
  const refused = firstRefusal(record, "its record");
  if (refused !== null) throw new ChainStop(refused);
  if (record.target?.said !== given.target) throw new ChainStop(`its record's target line reads \`${record.target?.said ?? ""}\`, and the round was given \`${given.target}\``);
  const closed = record.findings.find((finding) => finding.close !== null);
  if (closed !== undefined) throw new ChainStop(`its record holds a close block under finding ${String(closed.number)}, and a round writes none: the fix pass closes a finding`);
  const closeless = closeRefused(text, ROUND_PASS);
  if (closeless !== null) throw new ChainStop(`its record would not take the fix pass's close of finding ${String(closeless.finding)}: ${closeless.why}`);
  for (const reference of references(record)) {
    const said = `its record names \`round-${String(reference.round)}${reference.finding === null ? "" : `#${String(reference.finding)}`}\` at line ${String(reference.line)}`;
    if (given.earlier.length === 0) throw new ChainStop(`${said}, and the first record names no earlier round: what it confirms is prose`);
    const holder = given.earlier.find((each) => each.round === reference.round);
    if (holder === undefined) throw new ChainStop(`${said}, which is not an earlier record of this work item`);
    if (reference.finding !== null && !holder.findings.some((finding) => finding.number === reference.finding)) throw new ChainStop(`${said}, and ${roundFile(reference.round)} holds no finding ${String(reference.finding)}`);
  }
  const before = given.earlier.at(-1);
  const named = answering(record);
  if (before !== undefined) {
    const unnamed = before.findings.filter((finding) => (finding.close?.verdict === "fixed" || finding.close?.verdict === "rejected") && !named.some((reference) => reference.round === before.round && reference.finding === finding.number)).map((finding) => finding.number);
    if (unnamed.length > 0) {
      throw new ChainStop(`its record names no \`confirms:\`, \`reopens:\` or \`regression:\` line for ${unnamed.length === 1 ? "finding" : "findings"} ${listed(unnamed)} of round ${String(before.round)}, which the fix pass closed`);
    }
  }
  return text;
}

/** A close block a pass's answer placed: its finding's number, the paths the finding's own `location:` names, and the block as the record's reader gives it. */
export interface ClosedFinding {
  finding: number;
  located: string[];
  close: Close;
}

/** A record of findings as `passedRecord` reads it: the writer's reading of it (`record-closes.ts#FindingsRecord`), whose reader also gives the paths each finding's `location:` names. */
export interface PassReading extends FindingsRecord {
  read: (text: string) => Pick<RoundRecord, "refusals"> & { findings: readonly Pick<RoundRecord["findings"][number], "number" | "located" | "close">[] };
}

/** The round record as a fix pass's record is read and written. */
export const ROUND_PASS: PassReading = { read: readRoundRecord, ...ROUND_RECORD_NAMES };

/**
 * The 1-based line at which two texts first differ, read line by line, a
 * line's end not among it, since a checkout that writes the committed text
 * with other line ends (`.gitattributes` `eol=crlf`) changes no line of it;
 * null where no line differs. A text that lost or gained the end of its last
 * line differs at the line after it. A pass's record is compared with the
 * committed one so where the pass is recorded (`passedRecord`) and where its
 * prompt is built (`build-stages.ts#fixPassStage`,
 * `comment-stages.ts#commentsStage`).
 */
export function firstDifference(a: string, b: string): number | null {
  const left = a.split(/\r\n|\r|\n/u);
  const right = b.split(/\r\n|\r|\n/u);
  let index = 0;
  while (index < left.length && index < right.length && left[index] === right[index]) index += 1;
  if (index === left.length && index === right.length) return null;
  // A text whose last line ends leaves an empty piece after it, which a blank line of the longer text matches: that blank line is the first line that differs.
  const shorter = index === left.length ? left : index === right.length ? right : null;
  return shorter !== null && shorter.at(-1) === "" ? index : index + 1;
}

/**
 * The record a pass's closes make: the record as it was committed before the
 * pass, `committed`, with one close block placed for each `closes:` block of
 * the pass's answer (`closesOf`, `record-closes.ts#withCloses`), each close
 * the record's reader gives of the written text with its finding's number
 * and places, the lowest finding first, and the numbers of the findings
 * still open. `left` is the record as the worktree holds it after the pass,
 * null where none stands, and `path` names it from the worktree's top. It
 * throws a `ChainStop` where a line of `left` differs from `committed`
 * (`firstDifference`), since a pass edits no line of the record, a blank
 * line among them and a line's end not, naming the first line that differs,
 * where the record no longer stands,
 * each ending with `closesRule`, and with each refusal of `closesOf` and of
 * the writer. `reading` is the record's reader and what a sentence calls the
 * record and one of its findings: the round record's for a fix pass
 * (`ROUND_PASS`), and a batch of line comments' for the pass on it
 * (`comment-stages.ts#recordComments`).
 */
export function passedRecord(given: { committed: string; left: string | null; path: string; answer: string }, reading: PassReading): { text: string; closes: ClosedFinding[]; open: number[] } {
  const { committed, left } = given;
  if (left === null) throw new ChainStop(`${reading.record} no longer stands at ${given.path}: ${closesRule(reading)}`);
  const differs = firstDifference(committed, left);
  if (differs !== null) throw new ChainStop(`${reading.record} at ${given.path} differs from the committed one at line ${String(differs)}: ${closesRule(reading)}`);
  const closes = closesOf(given.answer, reading.read(committed).findings, reading);
  const text = withCloses(committed, closes, reading, "the pass's");
  const placed = new Set(closes.map(({ finding }) => finding));
  const findings = reading.read(text).findings;
  return {
    text,
    closes: findings.flatMap((finding) => (finding.close !== null && placed.has(finding.number) ? [{ finding: finding.number, located: finding.located, close: finding.close }] : [])),
    open: findings.filter((finding) => finding.close === null).map((finding) => finding.number),
  };
}

/**
 * Whether a path a commit changed is a place a `location:` line names, or
 * lies under it, as `under` of
 * `pr-check/skills/code-review/scripts/chain_check.py` reads the two: the
 * place as the record writes it, its trailing `/` dropped. A place written
 * with a `\` names no path git prints with a `/`.
 */
function underPlace(path: string, place: string): boolean {
  const stem = place.replace(/\/+$/u, "");
  return path === stem || path.startsWith(`${stem}/`);
}

/**
 * Holds each `fixed <commit>` a fix pass wrote to the branch: the commit is
 * one the branch's head holds and the round's target does not, so it is a
 * commit of the pass or of an earlier one, which the next round reads, and
 * it changed a path the finding's `location:` or the close block's names,
 * or a path under one, as `verdict_problems` of
 * `pr-check/skills/code-review/scripts/chain_check.py` asks. It throws a
 * `ChainStop` that names the first finding whose commit does not hold.
 */
export async function fixedCommitsHeld(worktree: string, closes: readonly ClosedFinding[], head: string, target: string): Promise<void> {
  for (const { finding, located, close } of closes) {
    // Only a `fixed` verdict names a commit.
    if (close.commit === null) continue;
    const commit = await commitNamed(worktree, close.commit);
    if (commit === null || !(await holdsCommit(worktree, head, commit))) throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and the branch holds no such commit`);
    if (await holdsCommit(worktree, target, commit)) throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and the round's target already held that commit`);
    const places = [...located, ...close.located];
    const changed = await pathsOfCommit(worktree, commit);
    if (!changed.some((path) => places.some((place) => underPlace(path, place)))) {
      throw new ChainStop(`finding ${String(finding)} is closed \`fixed ${close.commit}\`, and that commit changed no path its \`location:\` lines name: a fix that went elsewhere names its path on a \`location:\` line of the close block`);
    }
  }
}

/** What a fix pass that leaves findings open is stopped with. */
export function leftOpen(open: readonly number[]): string {
  return `it left ${open.length === 1 ? "finding" : "findings"} ${listed(open)} open and raised no question`;
}

/** What a second fix pass on one record that leaves findings open is stopped with, whatever it asks: the pass before it left them open too, and its question was decided or answered. */
export function leftOpenAgain(open: readonly number[]): string {
  return `it left ${open.length === 1 ? "finding" : "findings"} ${listed(open)} open, as the fix pass before it on this record did`;
}

/** What a fix pass whose record is committed fails its stage with, or null where it does not fail: a second pass on one record that leaves findings open fails whatever it asks (`leftOpenAgain`), and a pass that leaves findings open and asks nothing fails (`leftOpen`); a pass that closes every finding, or leaves some open and asks a question, goes on. */
export function passFails(open: readonly number[], asks: readonly Ask[], second: boolean): string | null {
  if (open.length > 0 && second) return leftOpenAgain(open);
  if (open.length > 0 && asks.length === 0) return leftOpen(open);
  return null;
}
