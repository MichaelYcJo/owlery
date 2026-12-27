// The orchestrator's judgments: the role it is launched as, the prompts of
// convergence, the fold, a ruling and the route, the readings of its
// answers, the earlier work items' costs the route's prompt is given
// (`routeHistory`, by `costsOf`, which the settlement's prompt reads too),
// what it is told of a build's count of `Small change` (`countShown`),
// and what is said and recorded of what it judged, the sentences of
// convergence and of the fold among them, which `convergedOf` and `foldsOf`
// read back for the standing. The settlement stands in `settlement.ts`, and
// the weighing in `should-weighing.ts`.
import { guessWords } from "../../shared/guessed-cost";
import type { ChainStageKind } from "../../shared/protocol-chain";
import type { LeftStep } from "../../shared/protocol-decisions";
import type { LedgerEntry } from "../../shared/protocol-ledger";
import type { RoleStage } from "../../shared/protocol-roles";
import { DESTINATION_LABELS } from "../../shared/protocol-route";
import { OWL_CHAIN_SKELETON, SKELETONS, type SkeletonName } from "../../shared/protocol-skeletons";
import { type JudgedModel, MODEL_CHOICES, type StageName, isModelChoice } from "../../shared/stage-models";
import { rangeWords } from "../../shared/stage-ranges";
import { isFindingStep } from "../../shared/finding-step";
import { RECORD_FILE, ROUTING_FILE } from "../decision-record";
import type { DecisionBlock } from "../decision-record-text";
import { CONVERGENCE_BLOCK, FOLD_BLOCK, type FindingKind, RECOMMEND_ANSWER_BLOCK, ROUTE_ANSWER_BLOCK, RULING_BLOCK, field, listed as kindsListed } from "../record-blocks";
import type { Finding } from "../round-record";
import type { RouteRows } from "../routing-declaration";
import type { OpenStage } from "../judged-models";
import { type RouteModels, type Rung, type StageInForce, listed as namesListed, recordSays } from "../stage-models";
import { SMALL_CHANGE_KEY, type SmallChange } from "../small-change";
import { type Ask, blocksOf } from "./answers";
import type { EarlierMust } from "./earlier-musts";
import { type StagePrompt, diffGiven, issueRecordPath, openingLine } from "./prompts";
import { OPEN_PULL_REQUEST } from "./pull-request";
import { FRAME_FILES, FRAME_FOLDER, roundFile } from "./record-names";
import { afterBatch } from "./routing";
import { stagesRun } from "./skeletons";
import { ChainStop, listed, listedWords, stageName } from "./says";
import type { Fold } from "./step";

/** The role and the stage the orchestrator is launched as. */
export const ORCHESTRATOR: RoleStage = { role: "orchestrator", stage: "judgment" };

/**
 * The prompt of the judgment of convergence after a round: the round, the
 * work item's worktree, the work item's directory, the path of every round
 * record, the path of the record of decisions where one stands, that Owlery
 * counted the chains of findings and that no open finding of the round is at
 * a chain's third finding, since the order asks the judgment only then
 * (`step.ts#gateBefore`), and the form of the answer.
 */
export function convergencePrompt(given: { round: number; worktree: string; directory: string; rounds: readonly number[]; decisions: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const shown = [
    openingLine(`The judgment after review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The round records, the oldest first: ${given.rounds.map((round) => `\`${given.directory}/trail/rounds/${roundFile(round)}\``).join(", ")}`,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    `Round ${String(given.round)} left a finding open, and a fix pass on its record is owed. Owlery counted the chains of findings the records' \`reopens:\` and \`recurs:\` lines make, and no open finding of round ${String(given.round)} stands at a chain's third finding. Judge from the records whether the review rounds are converging. Your answer holds one \`aicd\` block, written so:`,
    "",
    "```aicd",
    "converging: <yes or no>",
    "grounds: <why, on one line>",
    "```",
    "",
    "Owlery records the answer as a decision made without asking. `yes` starts the fix pass, and `no` is followed by the settlement of the round's open findings, where Owlery sends each open `should` to a follow-up issue and you fix, reject or carry each other to the person, and the chain does not stop. Write no file and run no command: read the files of that worktree.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/** The kinds of a finding that ground on the frame, which the fold's prompt names: the build broke a handover, changed a decision the frame fixed, or met a gap the frame left. */
const FRAME_KINDS: readonly FindingKind[] = ["handover mismatch", "decision changed", "frame gap"];

/**
 * The prompt of the orchestrator's fold before the fix pass on a round's
 * record, on a work item whose routing names a framer: the round, the work
 * item's worktree and directory, the frame's three files, the round's record
 * with its open findings, each with its kind as `findings` holds it, which
 * are the round record's findings as the reader gives them, or that its
 * block gives none, the path of the record of decisions where one stands, that the
 * kinds `FRAME_KINDS` names ground on the frame and that a kind decides
 * nothing, and the form of the answer, read by `foldOf`.
 */
export function foldPrompt(given: { round: number; worktree: string; directory: string; open: readonly number[]; findings: readonly Pick<Finding, "number" | "kind">[]; decisions: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const frame = `${given.directory}/${FRAME_FOLDER}`;
  const one = given.open.length === 1;
  const kindOf = (number: number): FindingKind | null => given.findings.find((finding) => finding.number === number)?.kind ?? null;
  const shown = [
    openingLine(`The fold after review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The frame: ${listedWords(FRAME_FILES.map((file) => `\`${frame}/${file}\``))}`,
    `- The round's record: \`${given.directory}/trail/rounds/${roundFile(given.round)}\`, whose open ${one ? "finding is" : "findings are"} ${listed(given.open)}, ${one ? "with" : "each with"} the kind its \`kind:\` line gives:`,
    ...given.open.map((number) => {
      const kind = kindOf(number);
      return `  - finding ${String(number)}: ${kind === null ? "its block gives no kind" : `\`${kind}\``}`;
    }),
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    `Round ${String(given.round)} left findings open, and a fix pass on its record is owed. Judge from the records whether an open finding changes the design: whether the frame's scope, its scenarios, its data and interfaces or its plan must change for the fix to hold. A finding of the kind ${kindsListed([...FRAME_KINDS], "or")} grounds on the frame. The kind is the proofer's reading and decides nothing: judge each open finding from its block and the frame. Your answer holds one \`aicd\` block, written so:`,
    "",
    "```aicd",
    "fold: <yes or no>",
    "findings: <under yes alone: the open findings that change the design, by number, joined by `, `>",
    "grounds: <why, on one line>",
    "```",
    "",
    "Owlery records the answer as a decision made without asking. `yes` starts the framer, which rewrites the frame for those findings before the fix pass, and `no` starts the fix pass on the frame as it stands. Write no file and run no command: read the files of that worktree.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The prompt of the judgment on the questions a stage asked: the round, or
 * the phase of a build that asked, the work item's worktree, the work item's directory, the path of the record of
 * decisions where one stands, who asks and in which stage, each question
 * under its number with its grounds, its options and its default, and the
 * form of the answer. Where `defers` is true, which the ruling on an
 * inspector's question past the ceiling of rulings gives, the form also
 * offers `defer`, which carries the question to the person, with its rule
 * and its block.
 */
export function rulingPrompt(given: { round: number; worktree: string; directory: string; by: string; asked: ChainStageKind; asks: readonly Ask[]; decisions: boolean; defers?: boolean }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const stage = stageName(given.asked, given.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase());
  const during = given.asked === "build" ? `The judgment during the build of phase ${String(given.round)}` : `The judgment after review round ${String(given.round)}`;
  const shown = [
    openingLine(`${during} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    `- Who asks: the ${given.by}, in ${stage}`,
    "",
    given.asks.length === 1 ? "Its question:" : "Its questions:",
    "",
    ...given.asks.flatMap((ask, index) => [
      `${String(index + 1)}. ${ask.asks}`,
      `   - Why the ${given.by} cannot answer it: ${ask.grounds}`,
      ...ask.options.map((option) => `   - Option \`${option.label}\`${option.implies === "" ? "" : `: ${option.implies}`}`),
      ...(ask.default === null ? [] : [`   - Its default: \`${ask.default}\``]),
    ]),
    "",
    "Decide each question from the code and the policy: no question waits for the person. Where no document and no default answers one, take the choice easiest to undo, as `chosen`. Where its answer is an action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push, leave the action to the person as a `step`. Your answer holds one `aicd` block for each question, written so:",
    "",
    "```aicd",
    `rules: <the question's number> <${given.defers === true ? "default, scope, answered, chosen, step or defer" : "default, scope, answered, chosen or step"}>`,
    "decided: <what was decided, on one line; a step holds no such line>",
    "does: <under step alone: what the action does, on one line>",
    "how: <under step alone: the command or the instructions that take it, on one line>",
    "heavy: <at most one, and none under step: why the decision is costly to undo, where it is, as a data format, an outside API's design or a migration is>",
    "grounds: <why, on one line>",
    "```",
    "",
    "Owlery records each decision as one made without asking, shows a heavy one to the person first and at the top of the pull request, and leaves each step for the person while the work goes on. Write no file and run no command: read the files of that worktree.",
    "",
    ...(given.defers === true ? DEFER_SHOWN : []),
  ].join("\n");
  return { shown, diff: "" };
}

/** What the ruling on an inspector's question past the ceiling of rulings is told of `defer`, ending with a blank line (`rulingPrompt`). */
const DEFER_SHOWN = [
  "The inspector has asked more questions than the ceiling of rulings, so the rule that no question waits for the person has one exception here: where neither the code nor a policy settles its question, you may carry it to the person with a `defer` in place of the rulings above. Its block holds a `grounds:` line, which says why neither settles it, and no other line:",
  "",
  "```aicd",
  "rules: <the question's number> defer",
  "grounds: <why neither the code nor a policy settles it, on one line>",
  "```",
  "",
  "Owlery records it as a heavy decision, which the person reads in the work item's view before the merge, and the inspector's later runs answer `cleared` or `withheld` alone.",
  "",
];

/**
 * The prompt of the judgment of a route the person left to the
 * orchestrator: the work item's worktree and directory, its routing, the
 * record of the issue it was picked from where `issue` says one stands, and
 * that it names none otherwise, the folder of the records of the
 * repository's earlier work items, the routes it may choose with what
 * each runs, which are the routes `skeleton`, the work item's, holds
 * (`judgedRoutesOf`), and where that is not the four, that an answer naming
 * another route stops the chain, the routing's `Destination` in the form's words and, where its
 * `Merge` names Owlery, that the person delegated the merge, with the
 * sentence that a route with no inspection ends at the branch whatever the
 * destination, the form of the answer, whose `look:` line stands under
 * `direct` alone, the costs of
 * those work items as `history` gives them, one line each, or that Owlery
 * read none where it is null, as for the chain command, which gives no
 * work item's costs, and the earlier work items that hold a `must` finding, with
 * the files those findings name, as `musts` gives them (`mustsShown`; null where
 * Owlery read none), and what the branch changed outside the work item's directory
 * against `base`: each path with the lines it added and removed, and the
 * diff, cut at `PROMPT_DIFF_CHARS` characters with a line that says so,
 * and, where the branch holds a build, whether its commits are small by the
 * count of `Small change` that `count` gives (`countShown`).
 * `built` is the order's reading (`Standing.built`), which the judgment's
 * `read:` line records: where it is false the prompt says nothing is built
 * and holds no diff, and where it is true and `paths` is empty the prompt
 * says the branch holds a build whose paths Owlery did not read, so it
 * never calls a branch unbuilt that the judgment records as built. Where
 * `models` is given, which its caller gives where
 * `stages-before-build.ts#modelsAsked` says the judgment's choices are still
 * to be applied or asked, it also lists each stage open to
 * the orchestrator's choice of a model (`RouteModels.open`), with the model
 * in force, where it came from, and whether its choice is applied inside
 * the person's range or asked in the batch, the lines of the record of the
 * models the stages ran on, and the `recommend:` block of a choice; where no
 * stage is open it says so and asks for no block, and where it is null it
 * lists none, and asks for no choice. Every path but the worktree's is from the top of the
 * worktree the prompt names (`openingLine`).
 */
export function routePrompt(given: { worktree: string; directory: string; issue: boolean; base: string; built: boolean; paths: readonly { path: string; added: number; removed: number }[]; diff: string; history: readonly string[] | null; musts: readonly EarlierMust[] | null; destination: RouteRows["destination"]; merge: RouteRows["merge"]; models: RouteModels | null; count: SmallChange | null; skeleton?: SkeletonName }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const threads = given.directory.slice(0, given.directory.lastIndexOf("/"));
  const { built } = given;
  const held = judgedRoutesOf(given.skeleton ?? OWL_CHAIN_SKELETON);
  const chose = DESTINATION_LABELS[given.destination === "stop before the pull request" ? "stop" : "pull-request"];
  const merge = given.destination === OPEN_PULL_REQUEST && given.merge === "Owlery" ? ", and delegated the merge to Owlery" : "";
  const shown = [
    openingLine(`The judgment of the route of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The routing: \`${given.directory}/${ROUTING_FILE}\``,
    given.issue ? `- The issue: \`${issueRecordPath(given.directory)}\`` : "- The issue: the work item names none, so no issue's text is among what you read",
    `- The records of the repository's earlier work items: \`${threads}/\``,
    "",
    `The person left the route to you. Choose one, by the rule of your definition: ${held.map((route) => ROUTE_RUNS[route]).join("; ")}.${held.length === JUDGED_ROUTES.length ? "" : ` The work item's workflow runs the skeleton ${given.skeleton ?? OWL_CHAIN_SKELETON}, which holds these routes alone: an answer that names another route stops the chain.`}`,
    "",
    `The person chose "${chose}"${merge}. A route with no inspection ends at the branch whatever the destination: the Owl Chain opens no pull request without a cleared inspection, and merges only an inspected one, and a pull request a person opens from the branch fails the inspection's check unless the branch is a hotfix branch.`,
    "",
    "Your answer holds one `aicd` block, written so:",
    "",
    "```aicd",
    `route: <${namesListed(held, "or")}>`,
    "grounds: <what decided it, on one line>",
    "look: <under direct alone: what the person looks at and how, on one line>",
    "```",
    "",
    "Owlery writes the route you chose into the routing's rows and your grounds into its `route` block, and commits it. Write no file and run no command: read the files of that worktree.",
    "",
    ...modelsShown(given.models),
    given.history === null ? "Owlery read no cost of this repository's earlier work items: the chain runs in a pane." : given.history.length === 0 ? "Owlery holds no cost of this repository's earlier work items." : "What the repository's earlier work items cost, the most recent first:",
    ...(given.history ?? []).map((line) => `- ${line}`),
    "",
    ...mustsShown(given.musts),
    !built ? `Nothing is built yet: the branch changed no path outside the work item's directory against \`${given.base}\`.` : given.paths.length === 0 ? `The branch holds a build, and Owlery read no path it changed outside the work item's directory against \`${given.base}\`: read its commits.` : `The branch changed these paths outside the work item's directory against \`${given.base}\`, with the lines each added and removed:`,
    ...given.paths.map(({ path, added, removed }) => `- \`${path}\`: ${String(added)} added, ${String(removed)} removed`),
    "",
    ...(built ? countShown(given.count, given.base) : []),
  ].join("\n");
  return { shown, diff: built ? diffGiven(given.diff) : "" };
}

/**
 * What the judgment of a route is told of the count of `Small change` over
 * the commits from `base` to the head (`small-change.ts#smallChangeAt`),
 * ending with a blank line, and nothing where `count` is null: whether they
 * are small by it, with the paths it counted outside the tests and the work
 * item's directory, their lines in all and the key's bound, or, where the
 * reading gives one, the reason it holds them not small, as a key that will
 * not read or a change whose lines git does not count. So the agent judges
 * the counted clause by the reading the pull request check makes, and counts
 * nothing itself.
 */
export function countShown(count: SmallChange | null, base: string): string[] {
  if (count === null) return [];
  const by = `By the count of \`${SMALL_CHANGE_KEY}\`, as the pull request check makes it, the commits from \`${base}\` to the head are`;
  if (count.why !== null) return [`${by} not small: ${count.why}.`, ""];
  const outside = "outside the tests and the work item's directory they change";
  if (count.paths.length === 0) return [`${by} small: ${outside} no path.`, ""];
  const changed = `${outside} ${listedWords(count.paths.map((path) => `\`${path}\``))}, ${String(count.lines)} ${count.lines === 1 ? "line" : "lines"} in all`;
  const bound = `the key's bound of ${String(count.bound)}`;
  return [count.small ? `${by} small: ${changed}, fewer than ${bound}.` : `${by} not small: ${changed}, where a small change holds one such path or none and fewer lines than ${bound}.`, ""];
}

/** What the judgment of a route is told of the earlier work items' `must` findings (`routePrompt`, `earlier-musts.ts#earlierMusts`), ending with a blank line: each work item that holds one with the files its findings name, or that none does, or that Owlery read none. */
export function mustsShown(musts: readonly EarlierMust[] | null): string[] {
  if (musts === null) return ["Owlery read none of the earlier work items' round records, so no list of their `must` findings stands: where you cannot tell, the rule of your definition stands.", ""];
  if (musts.length === 0) return ["No earlier work item holds a `must` finding.", ""];
  return ["The earlier work items whose round records hold a `must` finding, each with the files that its `must` findings and their close blocks name:", ...musts.map(({ directory, paths }) => `- \`${directory}\`: ${paths.map((path) => `\`${path}\``).join(", ")}`), ""];
}

/** How the judgment's prompt names the rung a stage's model came from. */
const FROM_SAYS: Readonly<Record<Rung, string>> = { routing: "the work item's `Models` row", person: "the person's default", workflow: "the workflow's", cli: "Claude Code's own default", range: "the nearest end of the person's range for the stage, which the default stood outside" };

/** One stage open to the judgment's choice, as its prompt lists it: the stage and its role, the model in force and where it came from, and whether its choice is applied inside the person's range or asked in the batch. */
function openSays({ stage, range }: OpenStage, stages: readonly StageInForce[]): string {
  const { role = "", model = null, from = "cli" } = stages.find((each) => each.stage === stage) ?? {};
  const runs = model === null ? FROM_SAYS.cli : `\`${model}\`, ${FROM_SAYS[from]}`;
  return `- \`${stage}\`, the ${role}'s: ${runs}; ${range === null ? "it has no range, so the batch asks your choice" : `its range is ${rangeWords(range)}, so your choice is applied`}`;
}

/** What the judgment of a route is told of the stages' models where it is given them (`routePrompt`), ending with a blank line, and nothing where it is given none: the stages open to its choice (`judged-models.ts#stagesOpen`), or that none is, the record of the models the stages ran on, and the block of a choice. */
function modelsShown(models: RouteModels | null): string[] {
  if (models === null) return [];
  if (models.open.length === 0) return ["The person's ranges leave no stage's model to your choice, so write no `recommend:` block.", ""];
  return [
    "Owlery applies with no question the model you choose for a stage the person gave a range, inside that range, and brings a model outside it to the range's nearest end. The work item's batch asks the person the model you recommend for a stage with no range. The stages whose model is yours to choose, each with the model it runs on now, where that model comes from, and the person's range for it:",
    ...models.open.map((open) => openSays(open, models.stages)),
    "",
    models.record.length === 0 ? "Owlery's ledger names the model of no stage this repository ran." : "The models this repository's stages ran on, from Owlery's ledger:",
    ...models.record.map((line) => `- ${recordSays(line)}`),
    ...(models.unnamed === 0 ? [] : [`${String(models.unnamed)} ${models.unnamed === 1 ? "entry" : "entries"} of the ledger named no model, and no line above counts ${models.unnamed === 1 ? "it" : "them"}.`]),
    "",
    "Where a stage of this list is worth another model, a more capable one for work at the core of a design or a less costly one for a small change, choose it by the rule of your definition, in one more `aicd` block for each such stage, written so:",
    "",
    "```aicd",
    "recommend: <the stage>",
    `model: <${namesListed(MODEL_CHOICES, "or")}>`,
    "grounds: <why, and what the record above says the model costs, on one line>",
    "```",
    "",
    "Write no such block where every stage's model fits the work, and none for a stage this list does not name.",
    "",
  ];
}

/** The orchestrator's ruling on one question: a decision of its kind, with why it is costly to undo or null, or a step left for the person, with what it does and how the person takes it, or a `defer`, which carries the question to the person. `question` is the question's number in the prompt, from 1. */
export type Ruling = { question: number; is: "default" | "scope" | "answered" | "chosen"; decided: string; grounds: string; heavy: string | null } | { question: number; is: "step"; does: string; how: string; grounds: string } | { question: number; is: "defer"; grounds: string };

/**
 * The orchestrator's judgment of whether the rounds are converging, from
 * its answer's one `converging:` block. It throws a `ChainStop` where the
 * reader refuses such a block, and where the answer holds none or more than
 * one.
 */
export function convergenceOf(answer: string): { converging: boolean; grounds: string } {
  const blocks = blocksOf(answer, CONVERGENCE_BLOCK, "its judgment");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer holds no judgment: no `aicd` block of it opens with `converging:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`converging:\`, and a judgment is one`);
  return { converging: field(block, "converging:")?.value === "yes", grounds: field(block, "grounds:")?.value ?? "" };
}

/**
 * The orchestrator's fold before the fix pass on a round's record, from its
 * answer's one `fold:` block: whether the round's open findings change the
 * design, and the findings it folds into the frame, the lowest first, or
 * none. It throws a `ChainStop` where the reader refuses such a block, where
 * the answer holds none or more than one, and where the block names a
 * finding twice or one that is not among `open`, the findings the round
 * leaves open.
 */
export function foldOf(answer: string, open: readonly number[]): { fold: boolean; findings: number[]; grounds: string } {
  const blocks = blocksOf(answer, FOLD_BLOCK, "its fold");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer holds no fold: no `aicd` block of it opens with `fold:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`fold:\`, and a fold is one`);
  const findings = (field(block, "findings:")?.value.split(", ") ?? []).map(Number);
  const twice = findings.find((finding, at) => findings.indexOf(finding) !== at);
  if (twice !== undefined) throw new ChainStop(`its answer folds finding ${String(twice)} twice`);
  const closed = findings.find((finding) => !open.includes(finding));
  if (closed !== undefined) throw new ChainStop(`its answer folds finding ${String(closed)}, and the round leaves open ${open.length === 1 ? "finding" : "findings"} ${listed(open)} alone`);
  return { fold: field(block, "fold:")?.value === "yes", findings: [...findings].sort((a, b) => a - b), grounds: field(block, "grounds:")?.value ?? "" };
}

/**
 * The orchestrator's rulings on the questions it was given, numbered from 1
 * to `questions`, in the questions' order. It throws a `ChainStop` where the
 * reader refuses a `rules:` block, where a ruling names a number that is no
 * question's, where two name one question, where a question has none, and
 * where a ruling is a `defer` and `defers` is not true: only the ruling on an
 * inspector's question past the ceiling of rulings may carry a question to
 * the person.
 */
export function rulingsOf(answer: string, questions: number, defers = false): Ruling[] {
  const rulings = new Map<number, Ruling>();
  for (const block of blocksOf(answer, RULING_BLOCK, "its ruling")) {
    const { question: digits = "", ruling = "" } = field(block, "rules:")?.groups ?? {};
    const question = Number(digits);
    if (question > questions) throw new ChainStop(`its answer rules on question ${digits}, and it was given ${questions === 1 ? "one question" : `${String(questions)} questions`}`);
    if (rulings.has(question)) throw new ChainStop(`its answer rules on question ${digits} twice`);
    if (ruling === "defer" && !defers) throw new ChainStop(`its answer rules on question ${digits} as \`defer\`, which only the ruling on an inspector's question past the ceiling of rulings may give`);
    const value = (key: string): string => field(block, key)?.value ?? "";
    // As a step a role leaves by its answer (`answers.ts#leftStepsOf`): an action that opened as a finding's step does would hold no merge.
    const does = value("does:").trim();
    rulings.set(
      question,
      ruling === "step"
        ? { question, is: "step", does: isFindingStep({ does, by: null }) ? `Take this action: ${does}` : does, how: value("how:"), grounds: value("grounds:") }
        : ruling === "defer"
          ? { question, is: "defer", grounds: value("grounds:") }
          : { question, is: ruling as "default" | "scope" | "answered" | "chosen", decided: value("decided:"), grounds: value("grounds:"), heavy: field(block, "heavy:")?.value ?? null },
    );
  }
  const asked = Array.from({ length: questions }, (_, index) => index + 1);
  const unruled = asked.filter((question) => !rulings.has(question));
  if (unruled.length > 0) throw new ChainStop(`its answer holds no ruling on ${unruled.length === 1 ? "question" : "questions"} ${listed(unruled)}: no \`aicd\` block of it opens with \`rules: ${String(unruled[0] ?? 0)} \``);
  return asked.flatMap((question) => rulings.get(question) ?? []);
}

/** The routes the orchestrator may judge a route the person left to it to be, in the order its prompt names them. */
const JUDGED_ROUTES = ["whole", "inspection", "review", "direct"] as const;

/** The routes of `JUDGED_ROUTES` that `skeleton` holds (`shared/protocol-skeletons.ts#SKELETONS`), in that order: the routes the orchestrator is offered for a work item of that skeleton, and no other. */
export function judgedRoutesOf(skeleton: SkeletonName): (typeof JUDGED_ROUTES)[number][] {
  return JUDGED_ROUTES.filter((route) => SKELETONS[skeleton].routes.includes(route));
}

/** What each route the orchestrator may judge runs, as its prompt words it. */
const ROUTE_RUNS: Readonly<Record<(typeof JUDGED_ROUTES)[number], string>> = {
  whole: "`whole`, review rounds with their fix passes, the broad gate and the inspection",
  inspection: "`inspection`, the broad gate and the inspection, with no review round",
  review: "`review`, review rounds with their fix passes, with no broad gate and no inspection",
  direct: "`direct`, no review round, broad gate or inspection, with the person's look left as their step",
};

/** How a refusal of an answer names each route the orchestrator may judge. */
const ROUTE_NAMES: Readonly<Record<(typeof JUDGED_ROUTES)[number], string>> = { whole: "the whole Owl Chain", inspection: "the inspection alone", review: "the review alone", direct: "direct" };

/** The orchestrator's judgment of a route the person left to it: the whole Owl Chain, the inspection alone, the review alone or direct, its grounds, under direct alone what the person looks at and how, which is null under every other route, and its choices of a model, each with the person's range of its stage as its prompt listed it, in the answer's order. */
export interface OrchestratorRoute {
  route: (typeof JUDGED_ROUTES)[number];
  grounds: string;
  look: string | null;
  models: readonly JudgedModel[];
}

/**
 * The orchestrator's judgment of a route left to it, from its answer's one
 * `route:` block. It throws a `ChainStop` where the reader refuses such a
 * block, where the answer holds none or more than one, where the block
 * names a route other than those `skeleton`, the work item's, holds among
 * `whole`, `inspection`, `review` and `direct` (`judgedRoutesOf`), whose
 * sentence names them and, under another skeleton than the Owl Chain's,
 * the skeleton,
 * where a judgment of `direct` holds no `look:` line, and where a `look:`
 * line stands under any other route; and, for its `recommend:` blocks,
 * where the reader refuses one, where one names a stage `open` does not
 * list, the stages its prompt listed as open to a choice
 * (`judged-models.ts#stagesOpen`), or, where `open` is null, as for a prompt
 * that listed no model, a stage none of `AFTER_BATCH` that `skeleton`, the
 * work item's, runs (`skeletons.ts#stagesRun`), where one names a model
 * none of `MODEL_CHOICES`, and where two name one stage. Each choice holds
 * the range `open` lists for its stage, and none where `open` is null.
 */
export function routeJudgmentOf(answer: string, skeleton: SkeletonName = OWL_CHAIN_SKELETON, open: readonly OpenStage[] | null = null): OrchestratorRoute {
  const blocks = blocksOf(answer, ROUTE_ANSWER_BLOCK, "its judgment of the route");
  const [block] = blocks;
  if (block === undefined) throw new ChainStop("its answer names no route: no `aicd` block of it opens with `route:`");
  if (blocks.length > 1) throw new ChainStop(`its answer holds ${String(blocks.length)} blocks that open with \`route:\`, and a judgment is one`);
  const named = field(block, "route:")?.value ?? "";
  const held = judgedRoutesOf(skeleton);
  const route = held.find((known) => known === named);
  if (route === undefined) throw new ChainStop(`the orchestrator chooses ${namesListed(held.map((known) => ROUTE_NAMES[known]), "or")}${skeleton === OWL_CHAIN_SKELETON ? "" : ` under the skeleton ${skeleton}`}, and the answer named \`${named}\``);
  const look = field(block, "look:")?.value ?? null;
  if (route === "direct" && look === null) throw new ChainStop("a judgment of direct names what the person looks at on a `look:` line, and the answer holds none");
  if (route !== "direct" && look !== null) throw new ChainStop(`a \`look:\` line stands under a judgment of direct alone, and the answer named \`${route}\``);
  return { route, grounds: field(block, "grounds:")?.value ?? "", look, models: recommendationsOf(answer, skeleton, open) };
}

/** The stages after the batch that `skeleton` runs, in the order of `AFTER_BATCH`: those a choice may name where its prompt listed no model. */
function afterBatchRun(skeleton: SkeletonName): StageName[] {
  const run = stagesRun(skeleton);
  return afterBatch().filter((stage) => run.includes(stage));
}

/** Why a `recommend:` block that names `stage` is refused, where its prompt listed `open` as the stages open to a choice, or no model where it is null, under `skeleton`, the work item's. */
function unlistedSays(stage: string, skeleton: SkeletonName, open: readonly OpenStage[] | null): string {
  if (open === null) return `a \`recommend:\` block names \`${stage}\`, and the orchestrator recommends a model for a stage of ${namesListed(afterBatchRun(skeleton), "or")}`;
  const names = open.map((each) => each.stage);
  return `a \`recommend:\` block names \`${stage}\`, and its prompt lists ${names.length === 0 ? "no stage whose model the orchestrator chooses" : `the stages whose model the orchestrator chooses: ${namesListed(names, "and")}`}`;
}

/** The orchestrator's choices of a model, from its answer's `recommend:` blocks, in its order, each with the range `open` lists for its stage, or, where `open` is null, each for a stage after the batch that `skeleton` runs. It throws as `routeJudgmentOf` says. */
function recommendationsOf(answer: string, skeleton: SkeletonName, open: readonly OpenStage[] | null): JudgedModel[] {
  const listed: readonly OpenStage[] = open ?? afterBatchRun(skeleton).map((stage) => ({ stage, range: null }));
  const models: JudgedModel[] = [];
  for (const block of blocksOf(answer, RECOMMEND_ANSWER_BLOCK, "its recommendation of a model")) {
    const stage = field(block, "recommend:")?.value ?? "";
    const model = field(block, "model:")?.value ?? "";
    const named = listed.find((known) => known.stage === stage);
    if (named === undefined) throw new ChainStop(unlistedSays(stage, skeleton, open));
    if (!isModelChoice(model)) throw new ChainStop(`a \`recommend:\` block names the model \`${model}\`, and a model is one of ${namesListed(MODEL_CHOICES, "or")}`);
    if (models.some((each) => each.stage === named.stage)) throw new ChainStop(`the answer recommends a model for \`${named.stage}\` twice`);
    models.push({ stage: named.stage, model, grounds: field(block, "grounds:")?.value ?? "", range: named.range });
  }
  return models;
}

/** How many earlier work items of a repository the judgment of a route is given the costs of, the most recent first. */
export const ROUTE_HISTORY_ITEMS = 20;

/** The kinds of stage whose cost `routeHistory` counts as the review's, and as the gate's and the inspection's. */
const REVIEW_COSTS: readonly ChainStageKind[] = ["route", "round", "fix-pass", "judgment", "ruling"];
const CLOSING_COSTS: readonly ChainStageKind[] = ["gate", "inspection"];

/** The words of a set of entries of agents' stages none of which reported a cost, as a pane's stages are: a sum of $0.00 would read as free. */
export const NO_COST_REPORTED = "no cost reported";

/** A sum of costs in US dollars, as a line of `routeHistory` gives it, marked where a usage in it was converted at API prices and with how much of it is a guess, or `NO_COST_REPORTED` where the set holds an entry of an agent's stage and none reported a cost. A broad gate runs no agent, so its entry is no stage that failed to report, and a set with none stays a sum. */
function costLine(entries: readonly LedgerEntry[]): string {
  const reported = entries.flatMap(({ usage }) => (usage === null || usage.costUsd === null ? [] : [usage]));
  if (reported.length === 0 && entries.some(({ stage }) => stage?.role !== null)) return NO_COST_REPORTED;
  const dollars = (usd: number): string => `$${usd.toFixed(2)}`;
  const sum = reported.reduce((total, usage) => total + (usage.costUsd ?? 0), 0);
  const guess = guessWords(reported, dollars);
  return `${dollars(sum)}${reported.some((usage) => usage.converted) ? ", converted at API prices" : ""}${guess === null ? "" : ` ${guess}`}`;
}

/**
 * One line for each earlier work item of the repository `repo` in the
 * ledger's entries, the most recent first by its last stage's end, at most
 * `ROUTE_HISTORY_ITEMS` of them: its branch, its review rounds, counted as
 * the highest round of a `round` entry, the cost of its judgments of the
 * route, rounds, fix passes, judgments and rulings, and the cost of its broad
 * gate and inspection, each marked where a usage in it was converted and with
 * how much of it is a guess. The work item `workItemId` names has no line, nor
 * has one with no entry that names a chain's stage. A set of agents' stages
 * none of which reported a cost says `NO_COST_REPORTED` in place of a sum.
 */
export function routeHistory(entries: readonly LedgerEntry[], repo: string, workItemId: number): string[] {
  const items = new Map<number, LedgerEntry[]>();
  for (const entry of entries) {
    if (entry.repo !== repo || entry.workItemId === workItemId || entry.chain === null) continue;
    items.set(entry.workItemId, [...(items.get(entry.workItemId) ?? []), entry]);
  }
  const last = (held: readonly LedgerEntry[]): number => Math.max(...held.map(({ endedAt }) => endedAt));
  return [...items.values()]
    .sort((a, b) => last(b) - last(a))
    .slice(0, ROUTE_HISTORY_ITEMS)
    .map((held) => {
      const branch = [...held].reverse().find(({ branch: named }) => named !== null)?.branch ?? "no branch";
      return `${branch}: ${costsOf(held)}`;
    });
}

/**
 * What one work item's entries of the ledger cost, as a line of
 * `routeHistory` gives it after the branch, and as the settlement's prompt
 * gives the work item's own (`settlement.ts#settlementPrompt`): its review
 * rounds, counted as the highest round of a `round` entry, the cost of its
 * judgments of the route, rounds, fix passes, judgments and rulings, and the
 * cost of its broad gate and inspection, each marked where a usage in it was
 * converted and with how much of it is a guess, or marked `NO_COST_REPORTED`
 * where the set holds an agent's stage and none reported a cost. An entry that
 * names no chain's stage counts toward neither cost.
 */
export function costsOf(held: readonly LedgerEntry[]): string {
  const rounds = Math.max(0, ...held.flatMap(({ chain }) => (chain?.kind === "round" ? [chain.round] : [])));
  const of = (kinds: readonly ChainStageKind[]): LedgerEntry[] => held.filter(({ chain }) => chain !== null && kinds.includes(chain.kind));
  const counted = rounds === 0 ? "no review round" : rounds === 1 ? "1 review round" : `${String(rounds)} review rounds`;
  return `${counted}; rounds, fix passes and judgments ${costLine(of(REVIEW_COSTS))}; broad gate and inspection ${costLine(of(CLOSING_COSTS))}`;
}

/** How `routeJudgedSays` names each route the orchestrator may judge. */
const JUDGED_SAYS: Record<OrchestratorRoute["route"], string> = {
  whole: "the whole Owl Chain",
  inspection: "the inspection alone",
  review: "the review alone, which ends at the branch",
  direct: "direct, and your look decides that the work is done",
};

/**
 * What is said once the orchestrator judged a route left to it: the route it
 * chose, then, where the judgment's commit wrote the route question of the
 * batch (`asked`, `stages-before-build.ts#recordRouteJudgment`), that the route
 * is asked in the batch on the question screen, whether or not the branch
 * holds a build, and otherwise, where the branch holds no build yet, what
 * goes on with the chain once the work is built, which nothing does by
 * itself: a start of the daemon's chain, or in a pane (`inPane`), whose
 * session runs the chain's steps, the command's `owed`. A chain of the daemon rests
 * `parked` with it where the question was written, and `rested` where
 * nothing is built.
 */
export function routeJudgedSays(route: OrchestratorRoute["route"], built: boolean, asked: boolean, inPane = false): string {
  const then = asked ? " The route is asked in the work item's batch, on the question screen." : built ? "" : inPane ? " Once the work is built and committed, run `owed` again." : " Once the work is built, start the chain again.";
  return `The orchestrator judged the route: ${JUDGED_SAYS[route]}.${then}`;
}

/** What the person's look does, as the step a judgment of direct leaves reads it (`lookStep`). */
const LOOK_DOES = "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.";

/** The step a judgment of direct on a built branch leaves for the person (`stages-before-build.ts#recordRouteJudgment`): the look, how to look as the answer's `look:` line says it, the judgment's grounds, and the orchestrator, who left it. */
export function lookStep(judged: Pick<OrchestratorRoute, "grounds" | "look"> & { route: "direct" }): Omit<LeftStep, "id" | "state"> {
  return { does: LOOK_DOES, how: judged.look ?? "", grounds: judged.grounds, by: "orchestrator" };
}

/** What the daemon records of the orchestrator's fold after a round, as a decision's text, which `foldsOf` reads back: the findings it folds into the frame, or none. */
export function foldDecided(round: number, findings: readonly number[]): string {
  const after = `round ${String(round)}`;
  if (findings.length === 0) return `Round ${String(round)}'s open findings change no design.`;
  return findings.length === 1 ? `Finding ${listed(findings)} of ${after} changes the design, so the framer reframes it.` : `Findings ${listed(findings)} of ${after} change the design, so the framer reframes it.`;
}

/** The numbers of a list as `listed` names them, `2`, `2 and 3` or `2, 3 and 5`, or null where the text is no such list. */
function numbersListed(text: string): number[] | null {
  const said = /^([1-9][0-9]*)$|^((?:[1-9][0-9]*, )*[1-9][0-9]*) and ([1-9][0-9]*)$/u.exec(text);
  if (said === null) return null;
  return said[1] !== undefined ? [Number(said[1])] : [...(said[2] ?? "").split(", "), said[3] ?? ""].map(Number);
}

/** The folds a record of decisions holds: each decision of the kind `fold` whose `decided:` line reads as `foldDecided` writes it, in the record's order. A fold of another sentence is none, so the gate asks the fold of its round again (`gateBefore`). */
export function foldsOf(decisions: readonly Pick<DecisionBlock, "kind" | "decided" | "grounds">[]): Fold[] {
  return decisions.flatMap(({ kind, decided, grounds }): Fold[] => {
    if (kind !== "fold") return [];
    const none = /^Round ([1-9][0-9]*)'s open findings change no design\.$/u.exec(decided);
    if (none !== null) return [{ round: Number(none[1]), findings: [], grounds }];
    const some = /^Findings? (.+) of round ([1-9][0-9]*) changes? the design, so the framer reframes it\.$/u.exec(decided);
    const findings = some === null ? null : numbersListed(some[1] ?? "");
    if (some === null || findings === null || decided !== foldDecided(Number(some[2]), findings)) return [];
    return [{ round: Number(some[2]), findings, grounds }];
  });
}

/** What the daemon records of the judgment of convergence, as a decision's text, which `convergedOf` reads back. Owlery's own decision at a chain's third finding writes the sentence of a `no` too (`judgment-records.ts#unconvergedRecord`). */
export function convergenceDecided(round: number, converging: boolean): string {
  return converging ? `The review rounds are converging after round ${String(round)}, so the fix pass on its record runs.` : `The review rounds are not converging after round ${String(round)}, so the orchestrator settles its open findings.`;
}

/**
 * The rounds after which a record of decisions holds the orchestrator's
 * judgment of convergence that answered as given, each decision of the kind
 * `route` whose `decided:` line reads as `convergenceDecided` writes it, in
 * the record's order. The sentence an earlier build wrote for a `no`, that
 * the chain stops for the person, is none, so the judgment after that round
 * is asked again (`step.ts#gateBefore`).
 */
export function convergedOf(decisions: readonly Pick<DecisionBlock, "kind" | "decided">[], converging: boolean): number[] {
  return decisions.flatMap(({ kind, decided }) => {
    const round = /^The review rounds are (?:not )?converging after round ([1-9][0-9]*), /u.exec(decided)?.[1];
    return kind === "route" && round !== undefined && decided === convergenceDecided(Number(round), converging) ? [Number(round)] : [];
  });
}
