// The text of a work item's record of the decisions made for it without
// asking the person, of the questions of its batch, of the questions it was
// parked with, of the questions its stages asked and of the steps left for the
// person: the file `decisions.md`
// of the work item's directory, beside `routing.md`. Each decision, each
// question, each stage's question and each step is one `aicd` block, and so is the one block that
// says a batch held no question, each read and built through
// `record-blocks.ts`, and a line outside every block is prose.
//
// This module reads a record and holds one function for each write. A write
// takes the file's text and returns the new text: it changes or adds one
// block, leaves every other line as it is, and throws for a change the states
// do not allow. The lines it writes with are also those the writes of the
// routing take (`routing-declaration.ts`), and the record's file on disk is
// `decision-record.ts`'s.
//
// The record holds no clock and nothing of what the person has seen: both are
// the daemon's state.
import type { LeftStep } from "../shared/protocol-decisions";
import type { QuestionSets } from "../shared/protocol-roles";
import { CHAIN_STAGES } from "../shared/protocol-roles";
import { isFindingStep } from "../shared/finding-step";
import { returnedOf, reversible } from "../shared/returned-step";
import { isChainStageName } from "../shared/stage-models";
import { gfmLines, stripped } from "./markdown-walk";
import { BATCH_BLOCK, DECISION_BLOCK, QUESTION_BLOCK, STAGE_QUESTION_BLOCK, STEP_BLOCK, assemble, field, listed, read, type Block, type Kind } from "./record-blocks";

/** The kinds of block a record holds. */
export const RECORD_KINDS = [DECISION_BLOCK, QUESTION_BLOCK, BATCH_BLOCK, STAGE_QUESTION_BLOCK, STEP_BLOCK];
const KINDS = RECORD_KINDS;

export type DecisionKind = "route" | "default" | "scope" | "answered" | "chosen" | "fold" | "local";

/** Where a decision stands. Every state but `decided` holds the person's message. */
export type DecisionState =
  | { is: "decided" }
  | { is: "reversed"; message: string }
  | { is: "applied"; message: string; commit: string }
  /** The fix pass that got the reversal did not carry it out, and `why` says why. */
  | { is: "returned"; message: string; why: string }
  | { is: "carried"; message: string; home: string };

/** One decision made for the work item without asking. `line` is the 1-based line of its block's opener. */
export interface DecisionBlock {
  id: number;
  kind: DecisionKind;
  decided: string;
  grounds: string;
  /** Why the decision is costly to undo, from its `heavy:` line, or null where it holds none. */
  heavy: string | null;
  by: string | null;
  state: DecisionState;
  line: number;
}

/** One question of the work item's batch, or one it is or was parked with. `line` is the 1-based line of its block's opener. */
export interface QuestionBlock {
  id: number;
  asks: string;
  grounds: string;
  by: string | null;
  /** `batch` for a question asked in the batch at the outset, whose block holds `asked: batch`, and `park` for a question the work item is parked with, whose block holds no `asked:` line. */
  asked: "batch" | "park";
  /** What the question's answer rewrites: `route` for the work item's route, `model <stage>` for the model a stage runs on, and null for nothing. Only a question of the batch sets anything. */
  sets: QuestionSets | null;
  options: { label: string; implies: string }[];
  default: string | null;
  state: { is: "open" } | { is: "answered"; answer: string };
  line: number;
}

/** The stage whose answer asked a question: a build with its phase as the number, or a round or a fix pass with its round, 0 for a pass before any round. */
export interface AskingStage {
  stage: "build" | "round" | "fix-pass";
  number: number;
}

/** What a stage's question is written from. */
export interface NewStageQuestion {
  asks: string;
  grounds: string;
  /** The role that asked. */
  by: "crafter" | "proofer";
  at: AskingStage;
  options: { label: string; implies: string }[];
  default: string | null;
}

/** One question a stage asked. The record gives it no state, and whether it has its ruling is `chain/stage-rulings.ts`'s to read. `line` is the 1-based line of its block's opener. */
export interface StageQuestion extends NewStageQuestion {
  id: number;
  line: number;
}

/** One step left for the person, as `LeftStep` gives it. `line` is the 1-based line of its block's opener. */
export interface StepBlock extends LeftStep {
  line: number;
}

/** What a record holds: its decisions, its questions, the questions its stages asked and its steps left for the person, each in the file's order, the grounds of its `batch: none` block, each refusal of the reader at its line, and each thing named as not read. */
export interface DecisionRecord {
  decisions: DecisionBlock[];
  questions: QuestionBlock[];
  /** The grounds of the record's one `batch: none` block, which says the batch held no question for the person, or null where none reads. */
  noBatch: string | null;
  /** The questions the work item's stages asked, apart from `questions`: none waits for the person, and none is parked on. */
  stageQuestions: StageQuestion[];
  steps: StepBlock[];
  refusals: { line: number; why: string }[];
  notices: { line: number; why: string }[];
}

/** What a new decision is written from. */
export interface NewDecision {
  kind: DecisionKind;
  decided: string;
  grounds: string;
  /** Why the decision is costly to undo, written as its `heavy:` line, or none. */
  heavy?: string | null;
  by?: string | null;
}

/** What a new question is written from. */
export interface NewQuestion {
  asks: string;
  grounds: string;
  by?: string | null;
  options?: { label: string; implies: string }[];
  default?: string | null;
}

/** What a new question of the batch is written from: a question, and what its answer rewrites, where it rewrites anything. */
export interface NewBatchQuestion extends NewQuestion {
  sets?: QuestionSets | null;
}

// ---------------------------------------------------------------------------
// The reader.

/** The id a block holds, of every kind but the block of a batch that held no question. */
function idOf(block: Block): number {
  return Number(field(block, block.kind.opener)?.groups.id);
}

/** Whether a block is a question of the batch: a question block that holds `asked: batch`. */
function inBatch(block: Block): boolean {
  return block.kind === QUESTION_BLOCK && block.fields.has("asked:");
}

/** What the reader says of a `batch: none` block in a record that holds a question of the batch. */
const BATCH_HELD_ONE = "the record holds a question asked in the batch, so this `batch: none` block is not read: a batch holds its questions or says it held none";

/**
 * The record's blocks as the block reader returns them, without each one it
 * refuses at its opener: a block whose id a block above it holds, where both
 * or neither is a stage's question, a
 * `batch: none` block after the first, and a `batch: none` block in a record
 * that holds a question of the batch, above it or below it; and, at its
 * `sets:` line, a question that sets the model of a stage that is none of
 * `CHAIN_STAGES`. A stage's question and another block may hold one id: a
 * build of Owlery that does not read a stage's question gives its id again,
 * and what that build wrote, a step left for the person among it, still reads.
 */
function blocksOf(text: string): { blocks: Block[]; refusals: { line: number; why: string; block: number | null }[]; notices: { line: number; why: string }[] } {
  const got = read(text, KINDS);
  const seen = new Set<number>();
  const asked = new Set<number>();
  const blocks: Block[] = [];
  const refusals = [...got.refusals];
  const batched = got.blocks.some(inBatch);
  let none = false;
  for (const block of got.blocks) {
    const sets = block.kind === QUESTION_BLOCK ? field(block, "sets:") : undefined;
    const stage = sets?.groups.stage;
    if (sets !== undefined && stage !== undefined && !isChainStageName(stage)) {
      refusals.push({ line: sets.line, why: `\`sets: ${sets.value}\` names no stage: a question that sets a model names one of ${listed(CHAIN_STAGES.map((pair) => pair.stage), "or")}`, block: block.line });
      continue;
    }
    if (block.kind === BATCH_BLOCK) {
      if (batched) refusals.push({ line: block.line, why: BATCH_HELD_ONE, block: block.line });
      else if (none) refusals.push({ line: block.line, why: "a block above opens with `batch: none` too: a record holds one, so this block is not read", block: block.line });
      else {
        none = true;
        blocks.push(block);
      }
      continue;
    }
    const id = idOf(block);
    const taken = block.kind === STAGE_QUESTION_BLOCK ? asked : seen;
    if (taken.has(id)) refusals.push({ line: block.line, why: `a block above holds the id ${id}: an id is given once over the record, so this block is not read`, block: block.line });
    else {
      taken.add(id);
      blocks.push(block);
    }
  }
  refusals.sort((a, b) => a.line - b.line);
  return { blocks, refusals, notices: got.notices };
}

function decisionOf(block: Block): DecisionBlock {
  const value = (key: string): string => field(block, key)?.value ?? "";
  const state = field(block, "state:");
  const word = /^[a-z]*/.exec(state?.value ?? "")?.[0];
  const message = value("reversal:");
  return {
    id: idOf(block),
    kind: field(block, "decision:")?.groups.kind as DecisionKind,
    decided: value("decided:"),
    grounds: value("grounds:"),
    heavy: field(block, "heavy:")?.value ?? null,
    by: field(block, "by:")?.value ?? null,
    state:
      word === "reversed"
        ? { is: "reversed", message }
        : word === "applied"
          ? { is: "applied", message, commit: state?.groups.commit ?? "" }
          : word === "carried"
            ? { is: "carried", message, home: state?.groups.home ?? "" }
            : word === "returned"
              ? { is: "returned", message, why: value("answer:") }
              : { is: "decided" },
    line: block.line,
  };
}

function questionOf(block: Block): QuestionBlock {
  const value = (key: string): string => field(block, key)?.value ?? "";
  const answer = field(block, "answer:");
  return {
    id: idOf(block),
    asks: value("asks:"),
    grounds: value("grounds:"),
    by: field(block, "by:")?.value ?? null,
    asked: inBatch(block) ? "batch" : "park",
    sets: (field(block, "sets:")?.value ?? null) as QuestionSets | null,
    ...optionsOf(block),
    state: answer === undefined ? { is: "open" } : { is: "answered", answer: answer.value },
    line: block.line,
  };
}

/** The options a question offers and the one it names as its default. */
function optionsOf(block: Block): Pick<StageQuestion, "options" | "default"> {
  return {
    options: (block.fields.get("option:") ?? []).map((option) => ({ label: option.groups.label ?? "", implies: option.groups.implies ?? "" })),
    default: field(block, "default:")?.groups.label ?? null,
  };
}

function stageQuestionOf(block: Block): StageQuestion {
  const value = (key: string): string => field(block, key)?.value ?? "";
  const [stage, number] = value("at:").split(" ");
  return { id: idOf(block), asks: value("asks:"), grounds: value("grounds:"), by: value("by:") as StageQuestion["by"], at: { stage: stage as AskingStage["stage"], number: Number(number) }, ...optionsOf(block), line: block.line };
}

function stepOf(block: Block): StepBlock {
  const value = (key: string): string => field(block, key)?.value ?? "";
  return { id: idOf(block), does: value("does:"), how: value("how:"), grounds: value("grounds:"), by: field(block, "by:")?.value ?? null, state: value("state:") === "taken" ? "taken" : "left", line: block.line };
}

/**
 * What the text of a `decisions.md` holds. A block the reader refuses is not
 * returned: its refusal names it at its line, and the blocks around it are
 * returned. Nothing is decided on a notice.
 */
export function readDecisionRecord(text: string): DecisionRecord {
  const got = blocksOf(text);
  return {
    decisions: got.blocks.filter((block) => block.kind === DECISION_BLOCK).map(decisionOf),
    questions: got.blocks.filter((block) => block.kind === QUESTION_BLOCK).map(questionOf),
    noBatch: noBatchOf(got.blocks),
    stageQuestions: got.blocks.filter((block) => block.kind === STAGE_QUESTION_BLOCK).map(stageQuestionOf),
    steps: got.blocks.filter((block) => block.kind === STEP_BLOCK).map(stepOf),
    refusals: got.refusals.map(({ line, why }) => ({ line, why })),
    notices: got.notices,
  };
}

/** The grounds of the one `batch: none` block among blocks `blocksOf` returns, or null where none stands. */
function noBatchOf(blocks: readonly Block[]): string | null {
  const none = blocks.find((block) => block.kind === BATCH_BLOCK);
  return none === undefined ? null : (field(none, "grounds:")?.value ?? null);
}

/** The ids of the person's words a record holds that a commit of it does not: its reversals, its answers and the steps the person marked taken, each in the order of the file. */
export interface OwedWords {
  reversed: number[];
  answered: number[];
  taken: number[];
}

/** Whether a record holds a word of the person's: a decision that stands `reversed`, a question that stands `answered`, or a step that stands `taken`. */
export function holdsWords(record: Pick<DecisionRecord, "decisions" | "questions" | "steps">): boolean {
  return record.decisions.some((decision) => decision.state.is === "reversed") || record.questions.some((question) => question.state.is === "answered") || record.steps.some((step) => step.state === "taken");
}

/**
 * The person's words the written text of a record holds and its committed
 * text does not: each decision that stands `reversed` in the written text
 * and in no such state, or not at all, in the committed one, each question
 * that stands `answered` in the written text and in no such state, or not
 * at all, in the committed one, and each step that stands `taken` in the
 * written text and in no such state, or not at all, in the committed one. A
 * block is the same block in both where it bears the same id. `committed`
 * is null where no commit holds the record. A word the commit holds in the
 * same state is not owed, though its message differs.
 */
export function owedWords(committed: string | null, written: string): OwedWords {
  const before = committed === null ? { decisions: [], questions: [], steps: [] } : readDecisionRecord(committed);
  const now = readDecisionRecord(written);
  return {
    reversed: now.decisions.filter((decision) => decision.state.is === "reversed" && before.decisions.find((held) => held.id === decision.id)?.state.is !== "reversed").map((decision) => decision.id),
    answered: now.questions.filter((question) => question.state.is === "answered" && before.questions.find((held) => held.id === question.id)?.state.is !== "answered").map((question) => question.id),
    taken: now.steps.filter((step) => step.state === "taken" && before.steps.find((held) => held.id === step.id)?.state !== "taken").map((step) => step.id),
  };
}

/** The words of `owed` (`owedWords`) that a merge the person gave Owlery waits for the commit of, given the steps of the written text: each reversal, and each step marked taken but two kinds. A step that holds a finding (`shared/finding-step.ts#isFindingStep`) holds no merge. The step beside a decision whose reversal waits for a commit too was taken by that reversal (`chain/reversal-answers.ts#withPersonsReversal`), or the reversal is the person's later word on it, so the reversal alone is what the merge waits for. */
export function mergeWords(steps: readonly Pick<StepBlock, "id" | "does" | "by" | "grounds">[], { reversed, taken }: Pick<OwedWords, "reversed" | "taken">): Pick<OwedWords, "reversed" | "taken"> {
  const apart = new Set(steps.filter((step) => isFindingStep(step) || reversed.includes(returnedOf(step.grounds) ?? 0)).map(({ id }) => id));
  return { reversed, taken: taken.filter((id) => !apart.has(id)) };
}

/**
 * Whether the written text of a record is its committed text with words of
 * the person's and nothing else: one word or more (`owedWords`), and every
 * other byte as the commit holds it. Each word is written into the committed
 * text again, as the act that took it writes it, and the two are compared. A
 * text whose words another writer spelt otherwise is not the words alone, and
 * neither is any text of a record that no commit holds. It does not say who
 * wrote the words: a session that wrote one in the same bytes reads as the
 * person here.
 */
export function wordsAlone(committed: string | null, written: string): boolean {
  if (committed === null) return false;
  const owed = owedWords(committed, written);
  const { decisions, questions } = readDecisionRecord(written);
  try {
    let text = committed;
    for (const { id, state } of decisions) if (owed.reversed.includes(id) && state.is === "reversed") text = withReversal(text, id, state.message);
    for (const { id, state } of questions) if (owed.answered.includes(id) && state.is === "answered") text = withAnswer(text, id, state.answer);
    for (const id of owed.taken) text = withStepTaken(text, id);
    return text !== committed && text === written;
  } catch {
    // The committed text takes no such word: the block is not in it, or stands in a state the word does not follow.
    return false;
  }
}

/** The lines of the decision's block as the text holds them, its opener and its closer among them, each with its own line end. Throws where the record holds no such decision that the reader returns. */
export function decisionLines(text: string, id: number): string {
  return linesOf(text, found(text, DECISION_BLOCK, id));
}

/** The lines of the block of an open question, or of a stage's, as `decisionLines` gives a decision's. */
export function questionLines(text: string, { is, id }: { is: "question" | "ask"; id: number }): string {
  return linesOf(text, found(text, is === "ask" ? STAGE_QUESTION_BLOCK : QUESTION_BLOCK, id));
}

/** The lines of that block as the text holds them, its opener and its closer among them, each with its own line end. */
export function linesOf(text: string, { line, end }: Pick<Block, "line" | "end">): string {
  return (text.match(LINES_WITH_ENDS) ?? []).slice(line - 1, end).join("");
}

// ---------------------------------------------------------------------------
// The writes.

/** The text's lines, each with its own line end. */
export const LINES_WITH_ENDS = /[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/g;
export const LINE_END = /\r\n|\r|\n/;

/** A value as a block's line holds it: the white space at its two ends taken off, each run of line breaks inside it written as one space, and so is each run of other control characters but a tab, once the sequences that colour a terminal's text are taken out. */
export function oneLine(value: string): string {
  return value
    .replace(/\u001b\[[0-?]*[ -/]*[@-~]/gu, "")
    .trim()
    .replace(/(?:\r\n|\r|\n)+/g, " ")
    .replace(/[^\P{Cc}\t]+/gu, " ")
    .trim();
}

/** The lines `assemble` builds between the opener and the closer, for a block of those kinds. */
function body(pairs: [string, string][], kinds: readonly Kind[] = KINDS): string[] {
  return assemble(pairs, kinds).split("\n").slice(1, -2);
}

/** Each id a block of the text holds, a block the reader refused among them where its first line names one. */
function idsOf(text: string): number[] {
  const got = blocksOf(text);
  const lines = gfmLines(text);
  // The block of a batch that held no question holds no id.
  const ids = got.blocks.filter((block) => block.kind !== BATCH_BLOCK).map(idOf);
  for (const refusal of got.refusals) {
    if (refusal.block === null) continue;
    const named = /^(?:decision|question|ask|step): ([1-9][0-9]{0,14})(?: |$)/.exec(lines[refusal.block] ?? "")?.[1];
    if (named !== undefined) ids.push(Number(named));
  }
  return ids;
}

/** The id a new block takes: one above the highest id any block of the text holds (`idsOf`). */
function nextId(text: string): number {
  return Math.max(0, ...idsOf(text)) + 1;
}

/** The text with a new block of those pairs at its end, after a blank line, the block bearing the id given, or none where `id` is null, for the block of a batch that held no question. Throws where the record would not read the block there. */
function appended(text: string, id: number | null, pairs: [string, string][]): string {
  const end = LINE_END.exec(text)?.[0] ?? "\n";
  let next = text;
  if (next !== "" && !/[\r\n]$/.test(next)) next += end;
  const last = gfmLines(next).at(-1);
  if (last !== undefined && stripped(last) !== "") next += end;
  next += assemble(pairs, KINDS).replaceAll("\n", end);
  const got = blocksOf(next);
  // The block of a batch that held no question bears no id, and `withNoBatch` writes one only where none reads.
  if (!got.blocks.some((block) => (id === null ? block.kind === BATCH_BLOCK : block.kind !== BATCH_BLOCK && idOf(block) === id))) {
    const why = got.refusals.at(-1)?.why ?? "a fence above it holds it";
    throw new Error(`the record cannot take a new block: ${why}`);
  }
  return next;
}

/** The text with the lines between the block's opener and its closer replaced by those pairs, a block of those kinds. The opener, the closer and every line outside the block stay as they are. */
export function rewritten(text: string, block: Block, pairs: [string, string][], kinds: readonly Kind[] = KINDS): string {
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const end = LINE_END.exec(lines[block.line - 1] ?? "")?.[0] ?? "\n";
  return [...lines.slice(0, block.line), ...body(pairs, kinds).map((line) => `${line}${end}`), ...lines.slice(block.end - 1)].join("");
}

/** The block's lines as pairs, in the file's order. */
function pairsOf(block: Block): [string, string][] {
  const fields = [...block.fields].flatMap(([key, held]) => held.map((each) => ({ key, ...each }))).sort((a, b) => a.line - b.line);
  return fields.map(({ key, value }): [string, string] => [key, value]);
}

/** The block's lines as pairs, in the file's order, with the `state:` line replaced by the new state and the lines given placed directly after it. */
export function moved(block: Block, state: string, after: [string, string][] = []): [string, string][] {
  return pairsOf(block).flatMap(([key, value]): [string, string][] => (key === "state:" ? [[key, state], ...after] : [[key, value]]));
}

/** The block of that kind and id, or a throw where the record holds none the reader returns. */
function found(text: string, kind: Kind, id: number): Block {
  const block = blocksOf(text).blocks.find((each) => each.kind === kind && idOf(each) === id);
  if (block === undefined) throw new Error(`the record holds no ${kind.name} ${id}`);
  return block;
}

/** The text with a new decision at its end, written `decided`, with its `heavy:` line where it is given one. */
export function withDecision(text: string, decision: NewDecision): string {
  const id = nextId(text);
  const by = decision.by ?? null;
  const heavy = decision.heavy ?? null;
  return appended(text, id, [
    ["decision:", `${id} ${decision.kind}`],
    ["decided:", oneLine(decision.decided)],
    ["grounds:", oneLine(decision.grounds)],
    ...(heavy === null ? [] : ([["heavy:", oneLine(heavy)]] as [string, string][])),
    ...(by === null ? [] : ([["by:", oneLine(by)]] as [string, string][])),
    ["state:", "decided"],
  ]);
}

/** The pairs of a new question's block, written `open`, with the lines given after `by:`. */
function questionPairs(id: number, question: NewQuestion, asked: [string, string][] = []): [string, string][] {
  const by = question.by ?? null;
  return [
    ["question:", `${id}`],
    ["asks:", oneLine(question.asks)],
    ["grounds:", oneLine(question.grounds)],
    ...(by === null ? [] : ([["by:", oneLine(by)]] as [string, string][])),
    ...asked,
    ...optionPairs(question),
    ["state:", "open"],
  ];
}

/** The pairs of the options a question offers and of its default, where it names one. */
function optionPairs(question: Pick<NewQuestion, "options" | "default">): [string, string][] {
  const fallback = question.default ?? null;
  return [
    ...(question.options ?? []).map(({ label, implies }): [string, string] => ["option:", `\`${oneLine(label)}\`${oneLine(implies) === "" ? "" : ` ${oneLine(implies)}`}`]),
    ...(fallback === null ? [] : ([["default:", `\`${oneLine(fallback)}\``]] as [string, string][])),
  ];
}

/** The text with a new question at its end, written `open`, with no `asked:` line: a question the work item is parked with, as a park of an earlier build wrote one. No stage of this build writes one. */
export function withQuestion(text: string, question: NewQuestion): string {
  const id = nextId(text);
  return appended(text, id, questionPairs(id, question));
}

/**
 * The text with a new question of the batch at its end, written `open`, with
 * `asked: batch` and the `sets:` line its question names. It throws where the
 * record holds `batch: none`, which the reader would then no longer read,
 * and with the reader's refusal for a question that sets the route or a
 * stage's model and offers no option.
 */
export function withBatchQuestion(text: string, question: NewBatchQuestion): string {
  if (readDecisionRecord(text).noBatch !== null) throw new Error("the record holds `batch: none`, so no question is added to its batch");
  const id = nextId(text);
  const sets = question.sets ?? null;
  return appended(text, id, questionPairs(id, question, [["asked:", "batch"], ...(sets === null ? [] : ([["sets:", sets]] as [string, string][]))]));
}

/** The text with the block of a batch that held no question for the person at its end, with its grounds. It throws where the record holds `batch: none` already, and where it holds a question of the batch. */
export function withNoBatch(text: string, grounds: string): string {
  const record = readDecisionRecord(text);
  if (record.noBatch !== null) throw new Error("the record holds `batch: none` already");
  if (record.questions.some((question) => question.asked === "batch")) throw new Error("the record holds a question asked in the batch, so its batch held one");
  return appended(text, null, [
    ["batch:", "none"],
    ["grounds:", oneLine(grounds)],
  ]);
}

/** The text with the person's reversal of a decision that stands `decided` or `returned` (`shared/returned-step.ts#reversible`): the state becomes `reversed`, and the message follows it, in place of the message and the reason a returned one held. The step beside a returned one is `chain/reversal-answers.ts#withPersonsReversal`'s to end. */
export function withReversal(text: string, id: number, message: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (!reversible(state)) throw new Error(`decision ${id} is ${state}, and only a decision that stands decided or returned is reversed`);
  return rewritten(text, block, moved(block, "reversed").flatMap(([key, value]): [string, string][] => (key === "state:" ? [[key, value], ["reversal:", oneLine(message)]] : key === "reversal:" || key === "answer:" ? [] : [[key, value]])));
}

/** The text with a `reversed` decision written `applied`, naming the commit that took the reversal in. */
export function withApplied(text: string, id: number, commit: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "reversed") throw new Error(`decision ${id} is ${state}, and only a reversed decision is written applied`);
  return rewritten(text, block, moved(block, `applied ${oneLine(commit)}`));
}

/** The text with a `reversed` decision written `returned`, why the fix pass that got the reversal did not carry it out standing on an `answer:` line after the person's message. */
export function withReturned(text: string, id: number, why: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "reversed") throw new Error(`decision ${id} is ${state}, and only a reversed decision is written returned`);
  return rewritten(text, block, moved(block, "returned").flatMap(([key, value]): [string, string][] => (key === "reversal:" ? [[key, value], ["answer:", oneLine(why)]] : [[key, value]])));
}

/** The text with an `applied` or a `returned` decision written `reversed` again, with the person's message and without what the fix pass said of it: the inverse of `withApplied` and `withReturned`. */
export function withReversedAgain(text: string, id: number): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "applied" && state !== "returned") throw new Error(`decision ${id} is ${state}, and only an applied or a returned decision is written reversed again`);
  return rewritten(text, block, moved(block, "reversed").filter(([key]) => key !== "answer:"));
}

/** The text with a `reversed` or a `returned` decision written `carried`, naming the issue or the work item the reversal went to, without the reason a returned one held. Its step stays as it stands. */
export function withCarried(text: string, id: number, home: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "reversed" && state !== "returned") throw new Error(`decision ${id} is ${state}, and only a reversed or a returned decision is written carried`);
  return rewritten(text, block, moved(block, `carried ${oneLine(home)}`).filter(([key]) => key !== "answer:"));
}

/** The text with the person's answer to an `open` question: the state becomes `answered`, and the answer follows it. */
export function withAnswer(text: string, id: number, answer: string): string {
  const block = found(text, QUESTION_BLOCK, id);
  if (questionOf(block).state.is !== "open") throw new Error(`question ${id} is answered, and only an open question is answered`);
  return rewritten(text, block, moved(block, "answered", [["answer:", oneLine(answer)]]));
}

/** The text with a new question at its end that stands `answered` as it is written, with the person's answer: the ruling a person gives a stage's question at a settle, whose grounds name that question (`chain/stage-rulings.ts`). */
export function withAnsweredQuestion(text: string, question: Pick<NewQuestion, "asks" | "grounds">, answer: string): string {
  const id = nextId(text);
  return appended(text, id, [
    ["question:", `${id}`],
    ["asks:", oneLine(question.asks)],
    ["grounds:", oneLine(question.grounds)],
    ["state:", "answered"],
    ["answer:", oneLine(answer)],
  ]);
}

/** The pairs of the block of a question a stage asked. */
function stageQuestionPairs(id: number, question: NewStageQuestion): [string, string][] {
  return [
    ["ask:", `${id}`],
    ["asks:", oneLine(question.asks)],
    ["grounds:", oneLine(question.grounds)],
    ["by:", question.by],
    ["at:", `${question.at.stage} ${String(question.at.number)}`],
    ...optionPairs(question),
  ];
}

/** The text with a question a stage asked at its end, under the next id, which its ruling's grounds then name. */
export function withStageQuestion(text: string, question: NewStageQuestion): string {
  const id = nextId(text);
  return appended(text, id, stageQuestionPairs(id, question));
}

/** The text with a new step left for the person at its end, written `left`. */
export function withStep(text: string, step: Omit<LeftStep, "id" | "state">): string {
  const id = nextId(text);
  return appended(text, id, [
    ["step:", `${id}`],
    ["does:", oneLine(step.does)],
    ["how:", oneLine(step.how)],
    ["grounds:", oneLine(step.grounds)],
    ...(step.by === null ? [] : ([["by:", oneLine(step.by)]] as [string, string][])),
    ["state:", "left"],
  ]);
}

/**
 * The text without the decision or the step of that id, the inverse of the
 * `withDecision` or `withStep` that appended it: the block's lines go and
 * every other line stands, the blank line the append put above the block
 * among them, which the next append does not repeat. It throws where the record holds no such block that the reader returns.
 */
export function withoutBlock(text: string, is: "decision" | "step", id: number): string {
  const block = found(text, is === "decision" ? DECISION_BLOCK : STEP_BLOCK, id);
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  return [...lines.slice(0, block.line - 1), ...lines.slice(block.end)].join("");
}

/** The text with the `grounds:` of the step of that id rewritten, and every other line as it stands. It throws where the record holds no such step that the reader returns. */
export function withStepGrounds(text: string, id: number, grounds: string): string {
  const block = found(text, STEP_BLOCK, id);
  return rewritten(text, block, pairsOf(block).map(([key, value]): [string, string] => [key, key === "grounds:" ? oneLine(grounds) : value]));
}

/** The text with the person's mark on a step that stands `left`: the state becomes `taken`. It throws, in the words the window shows, where the record holds no step of that id that the reader returns, and where the step is taken already. */
export function withStepTaken(text: string, id: number): string {
  const block = blocksOf(text).blocks.find((each) => each.kind === STEP_BLOCK && idOf(each) === id);
  if (block === undefined) throw new Error(`No step ${String(id)} stands in the work item's record.`);
  if (stepOf(block).state === "taken") throw new Error(`Step ${String(id)} is taken already.`);
  return rewritten(text, block, moved(block, "taken"));
}

// ---------------------------------------------------------------------------
// The blocks one change of the record added, as a kept commit carries them
// (`stage-commit-kept.ts`).

/** What a block of the record is, as a kept commit names it: a step, a decision, a question, a question a stage asked, or the block of a batch that held none. */
export type BlockIs = "step" | "decision" | "question" | "ask" | "batch";

/** One block a change of the record added: what it is, its id, null for the block of a batch, and its lines as the record held them. */
export interface AddedBlock {
  is: BlockIs;
  id: number | null;
  text: string;
}

/** The block of a stage's question under that id, for a commit an earlier build kept with the question beside its blocks (`stage-commit-kept.ts#keptCommitOf`). */
export function addedStageQuestion(id: number, question: NewStageQuestion): AddedBlock {
  return { is: "ask", id, text: assemble(stageQuestionPairs(id, question), KINDS) };
}

/** The lines of a block that a later word of the person's changes. */
const WORD_KEYS: readonly string[] = ["state:", "reversal:", "answer:"];

function isOf({ kind }: Block): BlockIs {
  return kind === STEP_BLOCK ? "step" : kind === DECISION_BLOCK ? "decision" : kind === QUESTION_BLOCK ? "question" : kind === STAGE_QUESTION_BLOCK ? "ask" : "batch";
}

/** Whether two blocks are one: the same kind and the same lines but for `WORD_KEYS`, the id among them. */
function sameBlock(one: Block, other: Block): boolean {
  const lines = (block: Block): string => JSON.stringify(pairsOf(block).filter(([key]) => !WORD_KEYS.includes(key)));
  return one.kind === other.kind && lines(one) === lines(other);
}

/** The blocks the text `after` holds under a kind and an id that `before` does not, in the record's order. */
export function addedBlocks(before: string, after: string): AddedBlock[] {
  const named = (block: Block): Omit<AddedBlock, "text"> => ({ is: isOf(block), id: block.kind === BATCH_BLOCK ? null : idOf(block) });
  const stood = new Set(blocksOf(before).blocks.map((block) => JSON.stringify(named(block))));
  const lines = after.match(LINES_WITH_ENDS) ?? [];
  return blocksOf(after).blocks.flatMap((block) => (stood.has(JSON.stringify(named(block))) ? [] : [{ ...named(block), text: lines.slice(block.line - 1, block.end).join("") }]));
}

/** One block that differs between two texts of the record: what it is, its id, null for the block of a batch, and what became of it. */
export interface BlockChange extends Omit<AddedBlock, "text"> {
  became: "added" | "changed" | "removed";
}

/**
 * What differs between two texts of the record that are not one: each block
 * by its kind and its id, those of `after` in its order and then those it
 * lost, and whether the lines outside every block that reads differ, a block
 * the reader refuses being such lines and an empty line none. Two texts that
 * differ in neither, as where a block only moved, differ outside.
 */
export function recordChange(before: string, after: string): { blocks: BlockChange[]; outside: boolean } {
  const parts = (text: string) => {
    const { blocks } = blocksOf(text);
    const lines = text.match(LINES_WITH_ENDS) ?? [];
    return {
      blocks: new Map(blocks.map((block) => [`${isOf(block)} ${block.kind === BATCH_BLOCK ? "" : String(idOf(block))}`, { is: isOf(block), id: block.kind === BATCH_BLOCK ? null : idOf(block), text: lines.slice(block.line - 1, block.end).join("") }])),
      outside: lines.filter((line, at) => line.trim() !== "" && !blocks.some((block) => at >= block.line - 1 && at < block.end)).join(""),
    };
  };
  const [stood, stands] = [parts(before), parts(after)];
  const blocks: BlockChange[] = [];
  for (const [name, { is, id, text }] of stands.blocks) {
    const was = stood.blocks.get(name);
    if (was?.text !== text) blocks.push({ is, id, became: was === undefined ? "added" : "changed" });
  }
  for (const [name, { is, id }] of stood.blocks) if (!stands.blocks.has(name)) blocks.push({ is, id, became: "removed" });
  return { blocks, outside: blocks.length === 0 || stood.outside !== stands.outside };
}

/**
 * The text with each block given in it once, and the blocks with the ids they
 * then bear. A block stands already where the text holds one of its kind and
 * its id with the same lines but for `state:`, `reversal:` and `answer:`,
 * which a word of the person's changes, and it is then left with that word.
 * One the text lacks is added at the end under its own id, or under the next
 * id where another block took its own. The block of a batch that held no
 * question stands already where the text holds any such block. It throws where
 * a block given does not read and where the record cannot take one.
 */
export function withAddedBlocks(text: string, added: readonly AddedBlock[]): { text: string; blocks: AddedBlock[] } {
  let next = text;
  const blocks = added.map((each): AddedBlock => {
    const [block] = blocksOf(each.text).blocks;
    if (block === undefined || isOf(block) !== each.is) throw new Error(`the kept ${each.is} does not read`);
    const held = blocksOf(next).blocks;
    if (each.id === null) {
      if (!held.some(({ kind }) => kind === BATCH_BLOCK)) next = appended(next, null, pairsOf(block));
      return each;
    }
    if (held.some((other) => sameBlock(block, other))) return each;
    const id = idsOf(next).includes(each.id) ? nextId(next) : each.id;
    const [[opener, value] = ["", ""], ...rest] = pairsOf(block);
    const pairs: [string, string][] = [[opener, value.replace(/^\d+/u, String(id))], ...rest];
    next = appended(next, id, pairs);
    return { ...each, id, text: assemble(pairs, KINDS) };
  });
  return { text: next, blocks };
}

/** How a block given stands in the text, where the text holds one of its kind and its id with the same lines but for `WORD_KEYS`, as `withAddedBlocks` finds it: `as added`, or `worded` where one of those lines is another, as a word of the person's leaves it. Null where the text holds no such block. */
export function addedBlockIn(text: string, added: AddedBlock): "as added" | "worded" | null {
  const block = standingOf(text, added);
  if (block === undefined) return null;
  const [given] = blocksOf(added.text).blocks;
  return given !== undefined && JSON.stringify(pairsOf(given)) === JSON.stringify(pairsOf(block)) ? "as added" : "worded";
}

/** The block of the text that a block given is, or none. */
function standingOf(text: string, added: AddedBlock): Block | undefined {
  const [given] = blocksOf(added.text).blocks;
  return given === undefined ? undefined : blocksOf(text).blocks.find((block) => sameBlock(given, block));
}

/** The text without a block given, where it holds it (`addedBlockIn`), and as it stands where it does not: the block's lines go and every other line stands, as `withoutBlock` leaves them. */
export function withoutAddedBlock(text: string, added: AddedBlock): string {
  const block = standingOf(text, added);
  if (block === undefined) return text;
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  return [...lines.slice(0, block.line - 1), ...lines.slice(block.end)].join("");
}
