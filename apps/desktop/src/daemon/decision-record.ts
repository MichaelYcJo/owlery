// A work item's record of the decisions made for it without asking the person,
// of the questions of its batch, of the questions it was parked with and of
// the steps left for the person: the file `decisions.md` of the work item's
// directory, beside `routing.md`. Each decision, each question and each step
// is one `iadd` block, and so is the one block that says a batch held no
// question, each read and built through `record-blocks.ts`, and a line outside
// every block is prose.
//
// This module finds the work item's directory by the branch its `routing.md`
// names, rewrites that name for a renamed branch, reads the route and the
// choice of models its `routing.md` declares and writes its `Models` row
// (`routeRows`, `withModels`), writes the orchestrator's judgment of a route
// left to it into the routing, writes the route a person chose in the batch
// into the routing, reads a record, and holds one function for each write.
// A write takes the file's text and returns the new text. A write of the
// record changes or adds one block, and a write of the routing changes what
// its function names, and each leaves every other line as it is. It throws
// for a change the states do not allow. `writeRecord` reads the file, applies
// a write and puts the whole file back, through the writer of a work item's
// records (`record-writer.ts`).
//
// The record holds no clock and nothing of what the person has seen: both are
// the daemon's state.
import { readdirSync } from "node:fs";
import type { LeftStep, QuestionSets, RouteJudgment } from "../shared/protocol";
import { basename, join } from "node:path";
import { ROLE_STAGES } from "../shared/protocol";
import { MODEL_CHOICES, type ModelChoice, type ModelRecommendation, type StageName, isModelChoice, isStageName } from "../shared/stage-models";
import { BATCH_BLOCK, DECISION_BLOCK, QUESTION_BLOCK, ROUTE_BLOCK, STEP_BLOCK, assemble, field, gfmLines, listed, read, stripped, walk, type Block, type Kind } from "./record-blocks";
import { rootOf } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { writeRecordFile } from "./record-writer";

/** The record's file name, in the work item's directory. */
export const RECORD_FILE = "decisions.md";
/** The file name of a work item's routing declaration, in its directory. */
export const ROUTING_FILE = "routing.md";

/** The kinds of block a record holds. */
export const RECORD_KINDS = [DECISION_BLOCK, QUESTION_BLOCK, BATCH_BLOCK, STEP_BLOCK];
const KINDS = RECORD_KINDS;

export type DecisionKind = "route" | "default" | "scope" | "answered" | "chosen" | "fold" | "local";

/** Where a decision stands. Every state but `decided` holds the person's message. */
export type DecisionState =
  | { is: "decided" }
  | { is: "reversed"; message: string }
  | { is: "applied"; message: string; commit: string }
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

/** What a record holds: its decisions, its questions and its steps left for the person, each in the file's order, the grounds of its `batch: none` block, each refusal of the reader at its line, and each thing named as not read. */
export interface DecisionRecord {
  decisions: DecisionBlock[];
  questions: QuestionBlock[];
  /** The grounds of the record's one `batch: none` block, which says the batch held no question for the person, or null where none reads. */
  noBatch: string | null;
  steps: LeftStep[];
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
// The work item's directory.

/** The answers of each row of a route, as `pr-check/lib/routing.py` spells them: `Review` and `Destination` make a `routing.md` a declaration, and `Inspection` and `Merge` are optional, their first answer being what an absent or unreadable row reads as. */
const REVIEW_ANSWERS = ["through the review chain", "straight to the PR"] as const;
const DESTINATION_ANSWERS = ["open the pull request", "stop before the pull request"] as const;
const INSPECTION_ANSWERS = ["the inspector", "none"] as const;
const MERGE_ANSWERS = ["the person", "Owlery"] as const;
/** The answers of the `Planning` row, which has no default: who draws the frame, a framer or the session that builds. */
const PLANNING_ANSWERS = ["framer", "the session"] as const;
/** The answers of the `Implementation` row, which has no default: who builds, a crafter or the session that builds. */
const IMPLEMENTATION_ANSWERS = ["crafter", "the session"] as const;

/** The orchestrator's judgment of a route the person left to it, as the protocol carries it to the window. */
export type { RouteJudgment } from "../shared/protocol";

/** A work item's route as its `routing.md` answers it (`docs/iadd.md` *A work item's route*), with the branch it declares and its choice of models. */
export interface RouteRows {
  review: (typeof REVIEW_ANSWERS)[number];
  destination: (typeof DESTINATION_ANSWERS)[number];
  inspection: (typeof INSPECTION_ANSWERS)[number];
  merge: (typeof MERGE_ANSWERS)[number];
  branch: string;
  /** Who draws the frame, by the `Planning` row: `framer` or `the session`, and null where the row is absent, written twice or holds neither, as the pull request check reads it. */
  planning: (typeof PLANNING_ANSWERS)[number] | null;
  /** Who builds, by the `Implementation` row: `crafter` or `the session`, and null where the row is absent, written twice or holds neither, as the pull request check reads it. */
  implementation: (typeof IMPLEMENTATION_ANSWERS)[number] | null;
  /** The route the person left to the orchestrator, from the routing's one `route` block, with the judgment, or null for none yet. Null where no such block stands, where two stand, and where the one that stands does not read. */
  left: { judged: RouteJudgment | null } | null;
  models: ModelsRow;
}

/** The label of the row a work item's choice of models stands in. */
const MODELS_LABEL = "Models";

/**
 * A work item's choice of models as its `Models` row reads: each stage the
 * row names with its model, none where no row stands, or the sentence that
 * refuses a row that does not read whole. A refused row is no choice, and
 * no reading of it as absent: `chosenModels` throws it.
 */
export type ModelsRow = { reads: true; choice: ReadonlyMap<StageName, ModelChoice> } | { reads: false; says: string };

/** The refusal of a `Models` row that does not read, whose message is the sentence that names the row and the part it could not read. */
export class ModelsRowRefusal extends Error {}

/** The sentence that refuses a `Models` row, naming the part it could not read. The stages are those of `ROLE_STAGES` and the models those of `MODEL_CHOICES`. */
function modelsRowSays(part: string): string {
  const stages = ROLE_STAGES.map(({ stage }) => stage);
  const or = (items: readonly string[]): string => `${items.slice(0, -1).join(", ")} or ${items.at(-1) ?? ""}`;
  return `The routing's row \`${MODELS_LABEL}\` does not read: ${part}. It names each stage as \`<stage>: <model>\`, joined by \`, \`, with a stage of ${or(stages)} and a model of ${or(MODEL_CHOICES)}.`;
}

/**
 * The choice a `Models` row's value holds, or none for null, where no row
 * stands: each part `<stage>: <model>`, joined by `, `, with a stage of
 * `ROLE_STAGES` named once and a model of `MODEL_CHOICES`, in any order.
 * Anything else is refused, naming the first part that does not read.
 */
export function modelsOf(value: string | null): ModelsRow {
  const choice = new Map<StageName, ModelChoice>();
  if (value === null) return { reads: true, choice };
  if (value === "") return { reads: false, says: modelsRowSays("it holds no stage") };
  for (const part of value.split(", ")) {
    const at = part.indexOf(": ");
    const stage = at < 0 ? "" : part.slice(0, at);
    const model = at < 0 ? "" : part.slice(at + 2);
    if (!isStageName(stage) || !isModelChoice(model)) return { reads: false, says: modelsRowSays(`\`${part}\``) };
    if (choice.has(stage)) return { reads: false, says: modelsRowSays(`\`${part}\` names ${stage} a second time`) };
    choice.set(stage, model);
  }
  return { reads: true, choice };
}

/** The choice of a `Models` row that reads, or a throw of a `ModelsRowRefusal` with the sentence of one that does not. */
export function chosenModels(row: ModelsRow): ReadonlyMap<StageName, ModelChoice> {
  if (!row.reads) throw new ModelsRowRefusal(row.says);
  return row.choice;
}

/** The value of a `Models` row that writes a choice: each stage it holds, in the order of `ROLE_STAGES`, as `<stage>: <model>`, joined by `, `. */
export function modelsValue(choice: ReadonlyMap<StageName, ModelChoice>): string {
  return ROLE_STAGES.flatMap(({ stage }) => {
    const model = choice.get(stage);
    return model === undefined ? [] : [`${stage}: ${model}`];
  }).join(", ");
}

/** A file's text, or null where it is not read: where none stands, and where `repositoryFileText` refuses what stands, a link and a file over its bound among it. */
function textOf(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

/** The rows of a `routing.md` by their label, each with its value and the index of its line: the rows of two cells or more that a renderer shows. */
function routingRows(text: string): Map<string, { value: string; index: number }[]> {
  const lines = gfmLines(text);
  const walked = walk(lines);
  const rows = new Map<string, { value: string; index: number }[]>();
  for (const [index, raw] of lines.entries()) {
    // A line the walk is sure a renderer hides is no row. Where it is not sure, it calls the line live, and the row is read.
    if (walked.kinds[index] !== "live") continue;
    const line = stripped(raw);
    if (!line.startsWith("|")) continue;
    const [label, value] = line
      .replace(/^\|+/, "")
      .replace(/\|+$/, "")
      .split("|")
      .map((cell) => stripped(cell));
    if (label === undefined || value === undefined || /^[:\- ]*$/.test(label)) continue;
    rows.set(label, [...(rows.get(label) ?? []), { value, index }]);
  }
  return rows;
}

/**
 * What a `routing.md` answers on one axis: the value of the row whose first
 * cell is the label, or null where no such row stands or the label is
 * written twice, as `routeRows` reads a row. A row of the route is read
 * through `routeRows`, which holds each row's answers.
 */
export function routingAnswer(text: string, label: string): string | null {
  const values = routingRows(text).get(label) ?? [];
  return values.length === 1 ? (values[0]?.value ?? null) : null;
}

/**
 * The route blocks of a `routing.md`: each block the reader returns, and
 * each one that opens with `route:` and is refused. A refused block of
 * another kind is no route block, and nothing is decided on it.
 */
function routeBlocks(text: string): { blocks: Block[]; refused: { line: number; why: string }[] } {
  const got = read(text, [ROUTE_BLOCK]);
  const lines = gfmLines(text);
  const opener = ROUTE_BLOCK.opener;
  const refused = got.refusals.filter(({ block }) => {
    const head = block === null ? "" : (lines[block] ?? "");
    return head === opener || head.startsWith(`${opener} `);
  });
  return { blocks: got.blocks, refused: refused.map(({ line, why }) => ({ line, why })) };
}

/**
 * Why a routing's `route` blocks are not read, each at its 1-based line, in
 * the file's order: each block that opens with `route:` and is refused, with
 * the reader's reason, and each block after the first that reads, since a
 * routing holds one. Nothing where the routing holds no such block or one
 * that reads. A refused block of another kind is no route block, and is
 * named by nothing here. The daemon names each beside the record's
 * refusals, so `RouteRows.left` is null for no reason the window does not
 * show.
 */
export function routeUnread(text: string): { line: number; why: string }[] {
  const { blocks, refused } = routeBlocks(text);
  const twice = blocks.slice(1).map((block) => ({ line: block.line, why: "a block above opens with `route:` too: a routing holds one, so neither is read" }));
  return [...refused, ...twice].sort((a, b) => a.line - b.line);
}

/** The route a routing's one `route` block leaves to the orchestrator, as `RouteRows.left` gives it. */
function leftOf(text: string): RouteRows["left"] {
  const { blocks, refused } = routeBlocks(text);
  const [block] = blocks;
  if (block === undefined || blocks.length > 1 || refused.length > 0) return null;
  const day = field(block, "judged:")?.value;
  if (day === undefined) return { judged: null };
  const commit = field(block, "read:")?.groups.commit ?? null;
  return { judged: { day, read: commit, by: "orchestrator", grounds: field(block, "grounds:")?.value ?? "" } };
}

/** One `recommends:` line of a routing's judged `route` block, as it is written: the stage's and the model's names, the grounds, and the line's 1-based line. */
export interface RecommendsLine {
  stage: string;
  model: string;
  grounds: string;
  line: number;
}

/** The `recommends:` lines of the routing's one `route` block, in the file's order, where `RouteRows.left` reads that block, and none otherwise. The reader of a recommendation (`chain.ts#modelQuestions`) refuses a name that is no stage or no choice. */
export function routeRecommends(text: string): RecommendsLine[] {
  const { blocks, refused } = routeBlocks(text);
  const [block] = blocks;
  if (block === undefined || blocks.length > 1 || refused.length > 0) return [];
  return (block.fields.get("recommends:") ?? []).map(({ groups, line }) => ({ stage: groups.stage ?? "", model: groups.model ?? "", grounds: groups.grounds ?? "", line }));
}

/**
 * The route a `routing.md` declares, or null where the text is no
 * declaration, as `pr-check/lib/routing.py#parse` reads it: the rows of two
 * cells or more that a renderer shows, a label written twice holding no value,
 * and a declaration only where `Review` and `Destination` each hold an answer
 * the check knows and `Branch` holds a name. `Inspection` and `Merge` are
 * optional: a row that is absent, written twice or holds neither of its two
 * answers reads as `the inspector` and `the person`, and so does `Merge` under
 * `stop before the pull request`, where the check gives no answer. `Planning`
 * reads as the check reads it, `framer` or `the session`, and as null where
 * it holds neither, and `Implementation` the same, `crafter` or `the
 * session`. `left` is read from the file's `iadd` blocks
 * (`record-blocks.ts#ROUTE_BLOCK`), which the check does not read. The
 * `Models` row is read by `modelsOf`, and the check reads no answer of it: a
 * row that does not read, or is written twice, gives `models` as refused and
 * declares the route and the branch as before. The daemon and the chain
 * command read a route through it alone.
 */
export function routeRows(text: string): RouteRows | null {
  const rows = routingRows(text);
  const one = (label: string): string => {
    const values = rows.get(label) ?? [];
    return values.length === 1 ? (values[0]?.value ?? "") : "";
  };
  const answer = <T extends string>(answers: readonly T[], label: string): T | null => answers.find((known) => known === one(label)) ?? null;
  const review = answer(REVIEW_ANSWERS, "Review");
  const destination = answer(DESTINATION_ANSWERS, "Destination");
  const branch = one("Branch");
  if (review === null || destination === null || branch === "") return null;
  const models = rows.get(MODELS_LABEL) ?? [];
  return {
    review,
    destination,
    inspection: answer(INSPECTION_ANSWERS, "Inspection") ?? "the inspector",
    merge: (destination === "open the pull request" ? answer(MERGE_ANSWERS, "Merge") : null) ?? "the person",
    branch,
    planning: answer(PLANNING_ANSWERS, "Planning"),
    implementation: answer(IMPLEMENTATION_ANSWERS, "Implementation"),
    left: leftOf(text),
    // A row written twice is refused, as a row that does not read is, so no stage runs on a model nobody chose.
    models: models.length > 1 ? { reads: false, says: modelsRowSays("it is written twice") } : modelsOf(models[0]?.value ?? null),
  };
}

/** The branch a `routing.md` declares, or null where the text is no declaration, as `routeRows` reads it. */
export function declaredBranch(text: string): string | null {
  return routeRows(text)?.branch ?? null;
}

/**
 * Every directory under a worktree's `<root>/threads/` whose `routing.md`
 * names the branch in its `Branch` row, in the order of their names. None
 * where the worktree holds no records root, and none where `branch` is null,
 * for a work item with no branch yet: `declaredBranch` gives null for a
 * routing it refuses, and such a routing is no work item's. It reads the
 * working tree, committed or not. A `routing.md` that is a link, that is no
 * plain file, or that holds more than `REPOSITORY_FILE_BYTES` names no branch here, though
 * the check reads it: the daemon reads each one in its pass, from a checkout
 * it did not write.
 */
export function workItemDirectories(worktree: string, branch: string | null): string[] {
  if (branch === null) return [];
  const root = rootOf(worktree);
  if (root === null) return [];
  const threads = join(worktree, root, "threads");
  let names: string[];
  try {
    names = readdirSync(threads).sort();
  } catch {
    return [];
  }
  return names
    .filter((name) => {
      const text = textOf(join(threads, name, ROUTING_FILE));
      return text !== null && declaredBranch(text) === branch;
    })
    .map((name) => join(threads, name));
}

/**
 * The work item's directory in a worktree: the one of `workItemDirectories`.
 * Null where none names the branch, where more than one does, and where the
 * worktree holds no records root, which is how the pull request check reads
 * it (`pr-check/lib/routing.py#item_dir`).
 */
export function workItemDirectory(worktree: string, branch: string | null): string | null {
  const naming = workItemDirectories(worktree, branch);
  const [only] = naming;
  return naming.length === 1 && only !== undefined ? only : null;
}

// ---------------------------------------------------------------------------
// The reader.

/** The id a decision block, a question block or a step block holds. */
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
 * refuses at its opener: a block whose id a block above it holds, a
 * `batch: none` block after the first, and a `batch: none` block in a record
 * that holds a question of the batch, above it or below it; and, at its
 * `sets:` line, a question that sets the model of a stage that is none of
 * `ROLE_STAGES`.
 */
function blocksOf(text: string): { blocks: Block[]; refusals: { line: number; why: string; block: number | null }[]; notices: { line: number; why: string }[] } {
  const got = read(text, KINDS);
  const seen = new Set<number>();
  const blocks: Block[] = [];
  const refusals = [...got.refusals];
  const batched = got.blocks.some(inBatch);
  let none = false;
  for (const block of got.blocks) {
    const sets = block.kind === QUESTION_BLOCK ? field(block, "sets:") : undefined;
    const stage = sets?.groups.stage;
    if (sets !== undefined && stage !== undefined && !isStageName(stage)) {
      refusals.push({ line: sets.line, why: `\`sets: ${sets.value}\` names no stage: a question that sets a model names one of ${listed(ROLE_STAGES.map((pair) => pair.stage), "or")}`, block: block.line });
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
    if (seen.has(id)) refusals.push({ line: block.line, why: `a block above holds the id ${id}: an id is given once over the record, so this block is not read`, block: block.line });
    else {
      seen.add(id);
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
    options: (block.fields.get("option:") ?? []).map((option) => ({ label: option.groups.label ?? "", implies: option.groups.implies ?? "" })),
    default: field(block, "default:")?.groups.label ?? null,
    state: answer === undefined ? { is: "open" } : { is: "answered", answer: answer.value },
    line: block.line,
  };
}

function stepOf(block: Block): LeftStep {
  const value = (key: string): string => field(block, key)?.value ?? "";
  return { id: idOf(block), does: value("does:"), how: value("how:"), grounds: value("grounds:"), by: field(block, "by:")?.value ?? null, state: value("state:") === "taken" ? "taken" : "left" };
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

// ---------------------------------------------------------------------------
// The writes.

/** The text's lines, each with its own line end. */
const LINES_WITH_ENDS = /[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/g;
const LINE_END = /\r\n|\r|\n/;

/** The start of a routing row's line to the end of its first cell, the second cell, and the rest. */
const ROUTING_ROW = /^([^|]*\|+[^|]*\|)([^|\r\n]*)(.*)$/su;

/**
 * The text of a `routing.md` with its `Branch` row naming the branch given:
 * the name in the row's second cell is replaced, and the cell's own spaces,
 * the rest of the line and every other line stay as they are. It throws for
 * a text that declares no branch, and for a name the row cannot hold, which
 * the text would then not declare: one with a `|` in it, or with white space
 * at an end.
 */
export function withBranch(text: string, branch: string): string {
  if (declaredBranch(text) === null) throw new Error("the routing declares no branch");
  const next = withRow(text, "Branch", branch);
  if (declaredBranch(next) !== branch) throw new Error(`the routing's \`Branch\` row cannot name the branch ${branch}`);
  return next;
}

/** The text of a `routing.md` with the value of the one row of that label replaced, the cell's own spaces, the rest of the line and every other line as they are, and the text as it is where no such row stands or the label is written twice. */
function withRow(text: string, label: string, value: string): string {
  const rows = routingRows(text).get(label) ?? [];
  const [row] = rows;
  if (row === undefined || rows.length > 1) return text;
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const [, head = "", cell = "", rest = ""] = ROUTING_ROW.exec(lines[row.index] ?? "") ?? [];
  const at = cell.indexOf(row.value);
  lines[row.index] = `${head}${cell.slice(0, at)}${value}${cell.slice(at + row.value.length)}${rest}`;
  return lines.join("");
}

/**
 * The text of a `routing.md` whose route was left to the orchestrator, with
 * its judgment: the `Review` and `Inspection` rows hold the rows of the
 * route judged, and the one `route` block
 * holds the lines `judged:`, `read:`, `by:` and `grounds:` after its first,
 * `read:` naming the commit or `nothing built` where `read` is null, and a
 * line `recommends: <stage> <model>: <grounds>` for each recommendation
 * given, in its order, in place of the judgment and the recommendations it
 * held where it held one. Whether a judgment is
 * owed is the order's (`chain.ts#stepOwed`). Every other line stays as it
 * is, and so do the block's opener and closer. It throws where the text
 * declares no route, where it holds no `route` block that reads
 * (`RouteRows.left` is null), where the rows written do not read as the
 * rows given, as where `Inspection` `none` is given and the routing holds
 * no `Inspection` row or two, which read as `the inspector`, and with the
 * block reader's refusal for a value the block does not take, such as a
 * commit of another length than 40 hex digits.
 */
export function withRouteJudgment(text: string, rows: Pick<RouteRows, "review" | "inspection">, judgment: RouteJudgment, recommends: readonly ModelRecommendation[] = []): string {
  if (!routeRows(text)?.left) throw new Error("the routing holds no `route` block that leaves the route to the orchestrator");
  const rowed = withRow(withRow(text, "Review", rows.review), "Inspection", rows.inspection);
  const read = routeRows(rowed);
  if (read?.review !== rows.review || read.inspection !== rows.inspection) throw new Error(`the routing's rows do not read as the route judged, \`Review\` \`${rows.review}\` with \`Inspection\` \`${rows.inspection}\`: a row of the two is absent or written twice`);
  const [block] = routeBlocks(rowed).blocks;
  if (block === undefined) throw new Error("the routing holds no `route` block that leaves the route to the orchestrator");
  return rewritten(
    rowed,
    block,
    [
      ["route:", field(block, "route:")?.value ?? ""],
      ["judged:", judgment.day],
      ["read:", judgment.read ?? "nothing built"],
      ["by:", judgment.by],
      ["grounds:", oneLine(judgment.grounds)],
      ...recommends.map(({ stage, model, grounds }): [string, string] => ["recommends:", `${stage} ${model}: ${oneLine(grounds)}`]),
    ],
    [ROUTE_BLOCK],
  );
}

/**
 * A route as a person's answer rewrites a routing to it: the answers of its
 * two rows, and its words in the window. `view` is absent for the answer in
 * the batch, and holds, for a change in the work item's view of Owlery's
 * window, the destination's rows, `merge` null under `stop before the pull
 * request`, which writes no `Merge` row, whether the route is left to the
 * orchestrator, and the person's grounds.
 */
export interface RouteChange {
  review: RouteRows["review"];
  inspection: RouteRows["inspection"];
  words: string;
  view?: {
    destination: RouteRows["destination"];
    merge: RouteRows["merge"] | null;
    left: boolean;
    grounds: string;
  };
}

/**
 * The text of a `routing.md` with the route a person chose, in the batch or
 * in the work item's view: the `Review` row and the `Inspection` row hold
 * the route's answers, an `Inspection` row written after the `Destination`
 * row where none stands; each `route` block that reads is taken out, since
 * a routing with no block owes no judgment and the person's answer is the
 * person stepping in (`docs/iadd.md` *A work item's route*); and *Why this
 * way* ends with a line that says the change, under a heading of that name
 * written at the file's end where none stands. For the batch the line is
 * `Changed <day> by the person, in the batch: <the route's words>.`.
 *
 * For the view (`RouteChange.view`) the `Destination` row holds the
 * destination; under `open the pull request` the `Merge` row holds the
 * merge, written after the `Inspection` row where none stands, and under
 * `stop before the pull request` every `Merge` row is taken out. A route
 * left to the orchestrator writes the `route` block with no judgment at
 * the file's end, after a blank line, and the `Automation` row `yes`,
 * rewritten where one stands and otherwise written on the line before the
 * `Models` row, or before the `Branch` row where no `Models` row stands;
 * every other route leaves `Automation` as it stands. The line is
 * `Changed <day> by the person, in the work item's view: <the words>.`,
 * then the person's grounds as `groundsSaid` writes them.
 *
 * Every other line stays as it is, `Planning`, `Implementation`, `Models`
 * and `Branch` among them. It throws where the text declares no route, and
 * for the rows of a route with no inspection, the review alone or direct,
 * under a destination other than `stop before the pull request`, the one
 * such a route takes, which is the routing's for the batch and the
 * change's for the view, unless the rows hold that route already: an
 * answer can keep a review or a direct the orchestrator judged under the
 * person's destination, and never moves another route to one. It throws
 * too where the text written does not read back as the answers it wrote:
 * for the view, the route's two rows, the destination's two, and a block
 * with no judgment beside `Automation` `yes` for a route left to the
 * orchestrator, or no block for any other route.
 */
export function withRoute(text: string, route: RouteChange, day: string): string {
  const rows = routeRows(text);
  if (rows === null) throw new Error("the routing declares no branch");
  const { view } = route;
  const destination = view?.destination ?? rows.destination;
  const held = rows.review === route.review && rows.inspection === route.inspection;
  if (route.inspection === "none" && destination !== "stop before the pull request" && !held) throw new Error(`${route.review === "straight to the PR" ? "direct" : "the review alone"} stops at the branch, and the ${view === undefined ? "routing's" : "change's"} destination is \`${destination}\``);
  const reviewed = withRow(text, "Review", route.review);
  const inspected = routingRows(reviewed).has("Inspection") ? withRow(reviewed, "Inspection", route.inspection) : withRowAfter(reviewed, "Destination", "Inspection", route.inspection);
  const unreadable = "the routing's rows cannot be rewritten to the route: a row is written twice, or stands where a renderer hides it";
  if (view === undefined) {
    const next = withWhyLine(withoutRouteBlocks(inspected), `Changed ${day} by the person, in the batch: ${oneLine(route.words)}.`);
    const read = routeRows(next);
    if (read?.review !== route.review || read.inspection !== route.inspection || read.left !== null) throw new Error(unreadable);
    return next;
  }
  const destined = withRow(inspected, "Destination", view.destination);
  const merged = view.merge === null ? withoutRows(destined, "Merge") : routingRows(destined).has("Merge") ? withRow(destined, "Merge", view.merge) : withRowAfter(destined, "Inspection", "Merge", view.merge);
  const before = routingRows(merged).has(MODELS_LABEL) ? MODELS_LABEL : "Branch";
  const automated = !view.left ? merged : routingRows(merged).has("Automation") ? withRow(merged, "Automation", "yes") : withRowBefore(merged, before, "Automation", "yes");
  const said = withWhyLine(withoutRouteBlocks(automated), `Changed ${day} by the person, in the work item's view: ${oneLine(route.words)}. ${groundsSaid(view.grounds)}`);
  const end = LINE_END.exec(said)?.[0] ?? "\n";
  // The block stands at the file's end after a blank line, as `chain.ts#routingText` writes it.
  const next = view.left ? `${said}${LINE_END.test(said.slice(-1)) ? "" : end}${end}${assemble([["route:", "left to the orchestrator"]], [ROUTE_BLOCK]).replace(/\n/gu, end)}` : said;
  const read = routeRows(next);
  const mergeRead = view.merge === null ? !routingRows(next).has("Merge") : read?.merge === view.merge && routingAnswer(next, "Merge") === view.merge;
  const leftRead = view.left ? read?.left?.judged === null && routingAnswer(next, "Automation") === "yes" : read?.left === null;
  if (read?.review !== route.review || read.inspection !== route.inspection || read.destination !== view.destination || !mergeRead || !leftRead) throw new Error(unreadable);
  return next;
}

/**
 * The text of a `routing.md` with its `Models` row holding the choice given,
 * in the order of `ROLE_STAGES`: where one row stands, its second cell is
 * replaced, and the cell's own spaces and the rest of the line stay; where
 * none stands, the row is written on the line before the `Branch` row, with
 * that line's end; where the label is written twice, every such row goes and
 * one is written before the `Branch` row. An empty choice takes every such
 * row out. Every other line stays as it is. It throws for a text that
 * declares no branch.
 */
export function withModels(text: string, choice: ReadonlyMap<StageName, ModelChoice>): string {
  const branch = declaredBranch(text) === null ? undefined : routingRows(text).get("Branch")?.[0];
  if (branch === undefined) throw new Error("the routing declares no branch");
  const value = modelsValue(choice);
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const standing = routingRows(text).get(MODELS_LABEL) ?? [];
  const [one] = standing;
  if (standing.length === 1 && one !== undefined && value !== "") {
    const [, head = "", cell = "", rest = ""] = ROUTING_ROW.exec(lines[one.index] ?? "") ?? [];
    const at = cell.indexOf(one.value);
    // An empty cell holds no value to stand in for, so the value is written between two spaces.
    lines[one.index] = one.value === "" ? `${head} ${value} ${rest}` : `${head}${cell.slice(0, at)}${value}${cell.slice(at + one.value.length)}${rest}`;
    return lines.join("");
  }
  const end = LINE_END.exec(lines[branch.index] ?? "")?.[0] ?? "\n";
  const gone = new Set(standing.map(({ index }) => index));
  return lines.flatMap((line, index) => [...(index === branch.index && value !== "" ? [`| ${MODELS_LABEL} | ${value} |${end}`] : []), ...(gone.has(index) ? [] : [line])]).join("");
}

/** The text with a row of that label and value written after the one row of the label `after`, in the shape `| <label> | <value> |`, and the text as it is where no such row stands or `after` is written twice. */
function withRowAfter(text: string, after: string, label: string, value: string): string {
  const rows = routingRows(text).get(after) ?? [];
  const [row] = rows;
  if (row === undefined || rows.length > 1) return text;
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const at = lines[row.index] ?? "";
  const end = LINE_END.exec(at)?.[0] ?? LINE_END.exec(text)?.[0] ?? "\n";
  if (!LINE_END.test(at)) lines[row.index] = `${at}${end}`;
  lines.splice(row.index + 1, 0, `| ${label} | ${value} |${end}`);
  return lines.join("");
}

/** The text with a row of that label and value written on the line before the one row of the label `before`, in the shape `| <label> | <value> |` with that line's end, and the text as it is where no such row stands or `before` is written twice. */
function withRowBefore(text: string, before: string, label: string, value: string): string {
  const rows = routingRows(text).get(before) ?? [];
  const [row] = rows;
  if (row === undefined || rows.length > 1) return text;
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const end = LINE_END.exec(lines[row.index] ?? "")?.[0] ?? LINE_END.exec(text)?.[0] ?? "\n";
  lines.splice(row.index, 0, `| ${label} | ${value} |${end}`);
  return lines.join("");
}

/** The text without every row of that label, each line a renderer shows as such a row, and every other line as it is. */
function withoutRows(text: string, label: string): string {
  const gone = new Set((routingRows(text).get(label) ?? []).map(({ index }) => index));
  if (gone.size === 0) return text;
  return (text.match(LINES_WITH_ENDS) ?? []).filter((_, index) => !gone.has(index)).join("");
}

/** The text without each `route` block that reads, and without the blank lines that follow each. */
function withoutRouteBlocks(text: string): string {
  const { blocks } = routeBlocks(text);
  if (blocks.length === 0) return text;
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const dropped = new Set<number>();
  for (const block of blocks) {
    let index = block.line - 1;
    for (; index < block.end; index += 1) dropped.add(index);
    while (index < lines.length && stripped(lines[index] ?? "") === "") dropped.add(index++);
  }
  return lines.filter((_, index) => !dropped.has(index)).join("");
}

/** The text with the line given at the end of its *Why this way*, after a blank line, and a blank line before the heading that follows where one does. Where no such heading stands, it is written at the text's end with the line under it. */
function withWhyLine(text: string, said: string): string {
  const end = LINE_END.exec(text)?.[0] ?? "\n";
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const walked = walk(gfmLines(text));
  const live = (index: number): boolean => walked.kinds[index] === "live";
  const heading = lines.findIndex((line, index) => live(index) && stripped(line) === "## Why this way");
  if (heading === -1) {
    const ended = text === "" || LINE_END.test(text.slice(-1)) ? text : `${text}${end}`;
    return `${ended}${end}## Why this way${end}${end}${said}${end}`;
  }
  const next = lines.findIndex((line, index) => index > heading && live(index) && /^#{1,6}(?:[ \t]|$)/u.test(stripped(line)));
  const stop = next === -1 ? lines.length : next;
  let last = stop - 1;
  while (last > heading && stripped(lines[last] ?? "") === "") last -= 1;
  const kept = lines.slice(0, last + 1);
  const tail = kept[last] ?? "";
  if (!LINE_END.test(tail)) kept[last] = `${tail}${end}`;
  return [...kept, end, `${said}${end}`, ...(next === -1 ? [] : [end, ...lines.slice(stop)])].join("");
}

/** The sentence a routing says the person's grounds in, `Grounds: <grounds>`, the grounds on one line (`oneLine`), with a full stop after them where they end with none of `.`, `!` and `?`. */
export function groundsSaid(grounds: string): string {
  const said = oneLine(grounds);
  return `Grounds: ${said}${/[.!?]$/u.test(said) ? "" : "."}`;
}

/** A value as a block's line holds it: the white space at its two ends taken off, and each run of line breaks inside it written as one space. */
function oneLine(value: string): string {
  return value.trim().replace(/(?:\r\n|\r|\n)+/g, " ");
}

/** The lines `assemble` builds between the opener and the closer, for a block of those kinds. */
function body(pairs: [string, string][], kinds: readonly Kind[] = KINDS): string[] {
  return assemble(pairs, kinds).split("\n").slice(1, -2);
}

/** The id a new block takes: one above the highest id any block of the text holds, a block the reader refused among them where its first line names one. */
function nextId(text: string): number {
  const got = blocksOf(text);
  const lines = gfmLines(text);
  // The block of a batch that held no question holds no id.
  const ids = got.blocks.filter((block) => block.kind !== BATCH_BLOCK).map(idOf);
  for (const refusal of got.refusals) {
    if (refusal.block === null) continue;
    const named = /^(?:decision|question|step): ([1-9][0-9]{0,14})(?: |$)/.exec(lines[refusal.block] ?? "")?.[1];
    if (named !== undefined) ids.push(Number(named));
  }
  return Math.max(0, ...ids) + 1;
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
function rewritten(text: string, block: Block, pairs: [string, string][], kinds: readonly Kind[] = KINDS): string {
  const lines = text.match(LINES_WITH_ENDS) ?? [];
  const end = LINE_END.exec(lines[block.line - 1] ?? "")?.[0] ?? "\n";
  return [...lines.slice(0, block.line), ...body(pairs, kinds).map((line) => `${line}${end}`), ...lines.slice(block.end - 1)].join("");
}

/** The block's lines as pairs, in the file's order, with the `state:` line replaced by the new state and the lines given placed directly after it. */
function moved(block: Block, state: string, after: [string, string][] = []): [string, string][] {
  const fields = [...block.fields].flatMap(([key, held]) => held.map((each) => ({ key, ...each }))).sort((a, b) => a.line - b.line);
  return fields.flatMap(({ key, value }): [string, string][] => (key === "state:" ? [[key, state], ...after] : [[key, value]]));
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
  const fallback = question.default ?? null;
  return [
    ["question:", `${id}`],
    ["asks:", oneLine(question.asks)],
    ["grounds:", oneLine(question.grounds)],
    ...(by === null ? [] : ([["by:", oneLine(by)]] as [string, string][])),
    ...asked,
    ...(question.options ?? []).map(({ label, implies }): [string, string] => ["option:", `\`${oneLine(label)}\`${oneLine(implies) === "" ? "" : ` ${oneLine(implies)}`}`]),
    ...(fallback === null ? [] : ([["default:", `\`${oneLine(fallback)}\``]] as [string, string][])),
    ["state:", "open"],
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

/** The text with the person's reversal of a decision that stands `decided`: the state becomes `reversed`, and the message follows it. */
export function withReversal(text: string, id: number, message: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "decided") throw new Error(`decision ${id} is ${state}, and only a decision that stands decided is reversed`);
  return rewritten(text, block, moved(block, "reversed", [["reversal:", oneLine(message)]]));
}

/** The text with a `reversed` decision written `applied`, naming the commit that took the reversal in. */
export function withApplied(text: string, id: number, commit: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "reversed") throw new Error(`decision ${id} is ${state}, and only a reversed decision is written applied`);
  return rewritten(text, block, moved(block, `applied ${oneLine(commit)}`));
}

/** The text with a `reversed` decision written `carried`, naming the issue or the work item the reversal went to. */
export function withCarried(text: string, id: number, home: string): string {
  const block = found(text, DECISION_BLOCK, id);
  const state = decisionOf(block).state.is;
  if (state !== "reversed") throw new Error(`decision ${id} is ${state}, and only a reversed decision is written carried`);
  return rewritten(text, block, moved(block, `carried ${oneLine(home)}`));
}

/** The text with the person's answer to an `open` question: the state becomes `answered`, and the answer follows it. */
export function withAnswer(text: string, id: number, answer: string): string {
  const block = found(text, QUESTION_BLOCK, id);
  if (questionOf(block).state.is !== "open") throw new Error(`question ${id} is answered, and only an open question is answered`);
  return rewritten(text, block, moved(block, "answered", [["answer:", oneLine(answer)]]));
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

/** The text with the person's mark on a step that stands `left`: the state becomes `taken`. It throws, in the words the window shows, where the record holds no step of that id that the reader returns, and where the step is taken already. */
export function withStepTaken(text: string, id: number): string {
  const block = blocksOf(text).blocks.find((each) => each.kind === STEP_BLOCK && idOf(each) === id);
  if (block === undefined) throw new Error(`No step ${String(id)} stands in the work item's record.`);
  if (stepOf(block).state === "taken") throw new Error(`Step ${String(id)} is taken already.`);
  return rewritten(text, block, moved(block, "taken"));
}

/** What a record the module creates opens with. */
function head(workItem: string): string {
  return [
    `# Decisions and questions: ${workItem}`,
    "",
    "Each `iadd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.",
    "",
  ].join("\n");
}

/**
 * The text of the record of the work item's directory as the change leaves
 * it, beside the text that stood, or null where none stood, and writes
 * nothing. Where no record stands, the change is given the head of a new
 * one. A record that stands and cannot be read throws: one that is a link,
 * one that is no plain file and one over `REPOSITORY_FILE_BYTES` among them,
 * as `repositoryFileText` refuses each. It throws what the change throws.
 */
export function changedRecord(directory: string, change: (text: string) => string): { before: string | null; after: string } {
  const before = repositoryFileText(join(directory, RECORD_FILE));
  return { before, after: change(before ?? head(basename(directory))) };
}

/**
 * Reads the record of the work item's directory, a folder of the worktree,
 * applies the change and puts the whole file back, then returns the record
 * as it now reads (`changedRecord`). A record that stands and cannot be read
 * throws, and is left as it is, so a write never replaces a link it read
 * with a file. The write goes
 * through `record-writer.ts#writeRecordFile`, which throws, with nothing
 * written, where the directory or a folder above it is a link or a link
 * stands at the partial file's path. The write's rename does replace a link
 * put at the record's path after the writer's check. A change that throws
 * leaves the file as it is, and creates none.
 */
export function writeRecord(worktree: string, directory: string, change: (text: string) => string): DecisionRecord {
  const { before, after } = changedRecord(directory, change);
  if (after !== before) writeRecordFile(worktree, join(directory, RECORD_FILE), after);
  return readDecisionRecord(after);
}
