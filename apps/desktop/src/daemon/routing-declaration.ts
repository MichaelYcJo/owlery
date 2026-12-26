// The text of a work item's routing declaration: the file `routing.md` of the
// work item's directory, beside the record of its decisions
// (`decision-record-text.ts`).
//
// This module reads the route and the choice of models a routing declares,
// with the branch it names (`routeRows`), rewrites that name for a renamed
// branch, writes the `Models` row (`withModels`), writes the orchestrator's
// judgment of a route left to it, and writes the route a person chose in the
// batch or in the work item's view. A write takes the file's text and returns
// the new text: it changes what its function names and leaves every other
// line as it is, and it writes through the lines of the record's writes.
import { CHAIN_STAGES } from "../shared/protocol-roles";
import type { RouteJudgment, RoutedModel } from "../shared/protocol-route";
import { MODEL_CHOICES, type ModelChoice, type ModelRecommendation, type StageName, isChainStageName, isModelChoice } from "../shared/stage-models";
import { LINES_WITH_ENDS, LINE_END, oneLine, rewritten } from "./decision-record-text";
import { gfmLines, stripped, walk } from "./markdown-walk";
import { ROUTE_BLOCK, assemble, field, read, type Block } from "./record-blocks";

/** The answers of each row of a route, as `pr-check/lib/routing.py` spells them: `Review` and `Destination` make a `routing.md` a declaration, and `Inspection` and `Merge` are optional, their first answer being what an absent or unreadable row reads as. */
const REVIEW_ANSWERS = ["through the review chain", "straight to the PR"] as const;
const DESTINATION_ANSWERS = ["open the pull request", "stop before the pull request"] as const;
const INSPECTION_ANSWERS = ["the inspector", "none"] as const;
const MERGE_ANSWERS = ["the person", "Owlery"] as const;
/** The answers of the `Planning` row, which has no default: who draws the frame, a framer or the session that builds. */
const PLANNING_ANSWERS = ["framer", "the session"] as const;
/** The answers of the `Implementation` row, which has no default: who builds, a crafter or the session that builds. */
const IMPLEMENTATION_ANSWERS = ["crafter", "the session"] as const;

/** A work item's route as its `routing.md` answers it (`docs/aicd.md` *A work item's route*), with the branch it declares and its choice of models. */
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
  /** The value of each `Workflow` row, in the file's order: none where no row stands, and two or more where the row is written more than once. Which workflow they name is `workflow-choice.ts#workflowChosen`'s to judge. */
  workflow: readonly string[];
}

/** The label of the row a work item's choice of models stands in. */
const MODELS_LABEL = "Models";

/** The label of the row a work item's workflow stands in, which is the label of the key of `config.json` that names the repository's too. */
export const WORKFLOW_LABEL = "Workflow";

/**
 * A work item's choice of models as its `Models` row reads: each stage the
 * row names with its model, none where no row stands, or the sentence that
 * refuses a row that does not read whole. A refused row is no choice, and
 * no reading of it as absent: `chosenModels` throws it.
 */
export type ModelsRow = { reads: true; choice: ReadonlyMap<StageName, ModelChoice> } | { reads: false; says: string };

/** The refusal of a `Models` row that does not read, whose message is the sentence that names the row and the part it could not read. */
export class ModelsRowRefusal extends Error {}

/** The sentence that refuses a `Models` row, naming the part it could not read. The stages are those of `CHAIN_STAGES` and the models those of `MODEL_CHOICES`. */
function modelsRowSays(part: string): string {
  const stages = CHAIN_STAGES.map(({ stage }) => stage);
  const or = (items: readonly string[]): string => `${items.slice(0, -1).join(", ")} or ${items.at(-1) ?? ""}`;
  return `The routing's row \`${MODELS_LABEL}\` does not read: ${part}. It names each stage as \`<stage>: <model>\`, joined by \`, \`, with a stage of ${or(stages)} and a model of ${or(MODEL_CHOICES)}.`;
}

/**
 * The choice a `Models` row's value holds, or none for null, where no row
 * stands: each part `<stage>: <model>`, joined by `, `, with a stage of
 * `CHAIN_STAGES` named once and a model of `MODEL_CHOICES`, in any order.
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
    if (!isChainStageName(stage) || !isModelChoice(model)) return { reads: false, says: modelsRowSays(`\`${part}\``) };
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

/** The value of a `Models` row that writes a choice: each stage it holds, in the order of `CHAIN_STAGES`, as `<stage>: <model>`, joined by `, `. */
export function modelsValue(choice: ReadonlyMap<StageName, ModelChoice>): string {
  return CHAIN_STAGES.flatMap(({ stage }) => {
    const model = choice.get(stage);
    return model === undefined ? [] : [`${stage}: ${model}`];
  }).join(", ");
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

/** The `recommends:` lines of the routing's one `route` block, in the file's order, where `RouteRows.left` reads that block, and none otherwise. The reader of a recommendation (`chain/routing.ts#modelQuestions`) refuses a name that is no stage or no choice. */
export function routeRecommends(text: string): RecommendsLine[] {
  const { blocks, refused } = routeBlocks(text);
  const [block] = blocks;
  if (block === undefined || blocks.length > 1 || refused.length > 0) return [];
  return (block.fields.get("recommends:") ?? []).map(({ groups, line }) => ({ stage: groups.stage ?? "", model: groups.model ?? "", grounds: groups.grounds ?? "", line }));
}

/** One `applies:` line of a routing's judged `route` block, as it is written: the stage's and the model's names, the name of the model the range brought it from or null, the grounds, and the line's 1-based line. */
export interface AppliesLine {
  stage: string;
  model: string;
  from: string | null;
  grounds: string;
  line: number;
}

/** The `applies:` lines of the routing's one `route` block, in the file's order, where `RouteRows.left` reads that block, and none otherwise. A reader of them reads a name that is no stage or no choice as no model applied. */
export function routeApplies(text: string): AppliesLine[] {
  const { blocks, refused } = routeBlocks(text);
  const [block] = blocks;
  if (block === undefined || blocks.length > 1 || refused.length > 0) return [];
  return (block.fields.get("applies:") ?? []).map(({ groups, line }) => ({ stage: groups.stage ?? "", model: groups.model ?? "", from: groups.from ?? null, grounds: groups.grounds ?? "", line }));
}

/**
 * The stages the routing's `Models` row names, as a work item's view shows
 * them (`shared/protocol-route.ts#RoutedModel`): each in the order of
 * `CHAIN_STAGES`, with its model and, where an `applies:` line of the judged
 * `route` block names the stage and the row's model (`routeApplies`), its
 * grounds and the model it was brought from where that is a choice. Null
 * where no `Models` row stands, where it does not read, and where the text
 * declares no route.
 */
export function routedModelsOf(text: string): RoutedModel[] | null {
  const models = routeRows(text)?.models;
  if (models === undefined || !models.reads || models.choice.size === 0) return null;
  const applies = routeApplies(text);
  return CHAIN_STAGES.flatMap(({ stage }) => {
    const model = models.choice.get(stage);
    if (model === undefined) return [];
    const line = applies.find((each) => each.stage === stage && each.model === model);
    return [{ stage, model, applied: line === undefined ? null : { grounds: line.grounds, from: isModelChoice(line.from) ? line.from : null } }];
  });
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
 * session`. `left` is read from the file's `aicd` blocks
 * (`record-blocks.ts#ROUTE_BLOCK`), which the check does not read. The
 * `Models` row is read by `modelsOf`, and the check reads no answer of it: a
 * row that does not read, or is written twice, gives `models` as refused and
 * declares the route and the branch as before. The `Workflow` row is read as
 * the value of each row of that label, which the check does not read either.
 * The daemon and the chain command read a route through it alone.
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
    workflow: (rows.get(WORKFLOW_LABEL) ?? []).map(({ value }) => value),
  };
}

/** The branch a `routing.md` declares, or null where the text is no declaration, as `routeRows` reads it. */
export function declaredBranch(text: string): string | null {
  return routeRows(text)?.branch ?? null;
}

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
 * given, in its order, and after them a line `applies: <stage> <model>:
 * <grounds>`, or `applies: <stage> <model> in place of <from>: <grounds>`,
 * for each model applied given, in its order, in place of the judgment and
 * the lines it held where it held one. Whether a judgment is
 * owed is the order's (`chain/step.ts#stepOwed`). Every other line stays as it
 * is, and so do the block's opener and closer. It throws where the text
 * declares no route, where it holds no `route` block that reads
 * (`RouteRows.left` is null), where the rows written do not read as the
 * rows given, as where `Inspection` `none` is given and the routing holds
 * no `Inspection` row or two, which read as `the inspector`, and with the
 * block reader's refusal for a value the block does not take, such as a
 * commit of another length than 40 hex digits.
 */
export function withRouteJudgment(text: string, rows: Pick<RouteRows, "review" | "inspection">, judgment: RouteJudgment, recommends: readonly ModelRecommendation[] = [], applies: readonly Omit<AppliesLine, "line">[] = []): string {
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
      ...applies.map(({ stage, model, from, grounds }): [string, string] => ["applies:", `${stage} ${model}${from === null ? "" : ` in place of ${from}`}: ${oneLine(grounds)}`]),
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
 * person stepping in (`docs/aicd.md` *A work item's route*); and *Why this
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
 * The `Models` row loses each stage whose model an `applies:` line of the
 * `route` block taken out names (`withoutAppliedModels`), the orchestrator's
 * judgment having gone with the block, and the row itself where none is left;
 * a model the person chose stays. Every other line stays as it is,
 * `Planning`, `Implementation` and `Branch` among them. It throws where the text declares no route, and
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
export function withRoute(given: string, route: RouteChange, day: string): string {
  const rows = routeRows(given);
  if (rows === null) throw new Error("the routing declares no branch");
  const { view } = route;
  const text = withoutAppliedModels(given, rows);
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
  const said = withWhyLine(withoutRouteBlocks(automated), inViewSaid(route.words, view.grounds, day));
  const end = LINE_END.exec(said)?.[0] ?? "\n";
  // The block stands at the file's end after a blank line, as `chain/routing.ts#routingText` writes it.
  const next = view.left ? `${said}${LINE_END.test(said.slice(-1)) ? "" : end}${end}${assemble([["route:", "left to the orchestrator"]], [ROUTE_BLOCK]).replace(/\n/gu, end)}` : said;
  const read = routeRows(next);
  const mergeRead = view.merge === null ? !routingRows(next).has("Merge") : read?.merge === view.merge && routingAnswer(next, "Merge") === view.merge;
  const leftRead = view.left ? read?.left?.judged === null && routingAnswer(next, "Automation") === "yes" : read?.left === null;
  if (read?.review !== route.review || read.inspection !== route.inspection || read.destination !== view.destination || !mergeRead || !leftRead) throw new Error(unreadable);
  return next;
}

/**
 * The text with the `Models` row without each stage whose model an `applies:`
 * line of the judged `route` block names (`routeApplies`), the row taken out
 * where no stage is left, and the text as it is where the row does not read,
 * names no such stage or the stage holds another model than the line's, which
 * is the person's. A person's route takes the orchestrator's judgment out with
 * its block (`withRoute`), and the models that judgment applied leave with it.
 */
function withoutAppliedModels(text: string, rows: RouteRows): string {
  const { models } = rows;
  if (!models.reads) return text;
  const applied = routeApplies(text).filter(({ stage, model }) => isChainStageName(stage) && models.choice.get(stage) === model);
  if (applied.length === 0) return text;
  const left = new Map([...models.choice].filter(([stage]) => !applied.some((line) => line.stage === stage)));
  return withModels(text, left);
}

/**
 * The text of a `routing.md` with its `Models` row holding the choice given,
 * in the order of `CHAIN_STAGES`: where one row stands, its second cell is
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

/**
 * The text of a `routing.md` with one line added at the end of its *Why this
 * way* that says what the person decided in the work item's view, in the
 * words given, with the grounds, in the form of a change of the route
 * (`inViewSaid`). Every other line stays as it is. It throws where the text
 * declares no route, and where the text written does not read back with the
 * route it held and the line as text a renderer shows, as under a comment
 * that opens above it and never closes.
 */
export function withWordInView(text: string, words: string, grounds: string, day: string): string {
  const rows = routeRows(text);
  if (rows === null) throw new Error("the routing declares no branch");
  const said = inViewSaid(words, grounds, day);
  const next = withWhyLine(text, said);
  const lines = gfmLines(next);
  const walked = walk(lines);
  const at = lines.lastIndexOf(said);
  if (walked.kinds[at] !== "live" || walked.uncertain[at] === true || JSON.stringify(routeRows(next)) !== JSON.stringify(rows)) throw new Error("the line of the person's word would not read as text, or would change what the routing declares");
  return next;
}

/** The line that says a change in the work item's view, of its route or of what its build waits for, in the words given, with the person's grounds. */
export function inViewSaid(words: string, grounds: string, day: string): string {
  return `Changed ${day} by the person, in the work item's view: ${oneLine(words)}. ${groundsSaid(grounds)}`;
}

/** The sentence a routing says the person's grounds in, `Grounds: <grounds>`, the grounds on one line (`oneLine`), with a full stop after them where they end with none of `.`, `!` and `?`. */
export function groundsSaid(grounds: string): string {
  const said = oneLine(grounds);
  return `Grounds: ${said}${/[.!?]$/u.test(said) ? "" : "."}`;
}
