// The routing a first start writes: the rows of each route and destination,
// the route questions a pane puts and the batch asks, the questions of a
// model in the batch, the text of a `routing.md` and its rewrites after the
// orchestrator's judgment, the person's answer in the batch and a change in
// the work item's view, and the route a pane's environment names
// (`routeAnswerOf`).
import { type DestinationChoice, type RouteName, DESTINATION_LABELS, JUDGED_LABEL, ROUTE_OPTIONS } from "../../shared/protocol-route";
import { OWL_CHAIN_SKELETON, SKELETONS, type SkeletonName } from "../../shared/protocol-skeletons";
import { AFTER_BATCH, MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type ModelRecommendation, STAGE_WORDS, type StageName, isModelChoice } from "../../shared/stage-models";
import type { NewBatchQuestion } from "../decision-record-text";
import { ROUTE_BLOCK, assemble } from "../record-blocks";
import { type AppliesLine, type RouteRows, groundsSaid, inViewSaid, modelsValue, routeRecommends, routeRows, withRoute, withRouteJudgment } from "../routing-declaration";
import { listed as namesListed } from "../stage-models";
import type { OrchestratorRoute } from "./judgments";
import { OPEN_PULL_REQUEST } from "./pull-request";

/** The person's answer on a work item's route that a routing is written from: the route, which is never the direct one, since that route makes no records, the destination, the day it was answered, `YYYY-MM-DD`, and where the person answered: `in` `pane` in a Claude Code pane, `in` `view` in the work item's view of Owlery's window (`daemon-route.ts#RouteSubject.commitRouteChange`), and no `in` in the "New work item" form. No store holds `view`: the store keeps the view's answer with no `in`, and the declaration of a directory says where it was given, where the change in the view makes that directory or still waits as a pane's `start` does. */
export interface RouteAnswer {
  route: Exclude<RouteName, "direct">;
  destination: DestinationChoice;
  answered: string;
  in?: "pane" | "view";
}

/** The words of each route, as the form and a pane's route question offer them (`shared/protocol-route.ts#ROUTE_OPTIONS`). */
function routeWords(route: RouteName): string {
  return ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? "";
}

/** The rows of each route a routing is written with, and the route's words in the window, as `docs/aicd.md` *A work item's route* gives them. A route left to the orchestrator writes the whole Owl Chain's rows, which stand until the orchestrator's judgment rewrites `Review` and `Inspection` (`judgedRoutingText`). */
const ROUTES: Record<RouteAnswer["route"], { review: RouteRows["review"]; inspection: RouteRows["inspection"]; words: string }> = {
  whole: { review: "through the review chain", inspection: "the inspector", words: routeWords("whole") },
  left: { review: "through the review chain", inspection: "the inspector", words: routeWords("left") },
  inspection: { review: "straight to the PR", inspection: "the inspector", words: routeWords("inspection") },
  review: { review: "through the review chain", inspection: "none", words: routeWords("review") },
};

/** The `Review` and `Inspection` rows each route the orchestrator judges writes: the person's routes' rows as `ROUTES` holds them, and direct as `straight to the PR` with `none`, which keeps the work item's directory and runs no review round, broad gate or inspection. */
export const JUDGED_ROWS: Readonly<Record<OrchestratorRoute["route"], { review: RouteRows["review"]; inspection: RouteRows["inspection"] }>> = {
  whole: { review: ROUTES.whole.review, inspection: ROUTES.whole.inspection },
  inspection: { review: ROUTES.inspection.review, inspection: ROUTES.inspection.inspection },
  review: { review: ROUTES.review.review, inspection: ROUTES.review.inspection },
  direct: { review: "straight to the PR", inspection: "none" },
};

/** The rows of each destination, as the same section gives them, with no `Merge` row under a destination that stops before the pull request, and its words in the window (`shared/protocol-route.ts#DESTINATION_LABELS`), where the merge names the work item's base in place of the base's name, which a routing is not given. */
const DESTINATIONS: Record<DestinationChoice, { destination: RouteRows["destination"]; merge: RouteRows["merge"] | null; words: string }> = {
  stop: { destination: "stop before the pull request", merge: null, words: DESTINATION_LABELS.stop },
  "pull-request": { destination: OPEN_PULL_REQUEST, merge: "the person", words: DESTINATION_LABELS["pull-request"] },
  merge: { destination: OPEN_PULL_REQUEST, merge: "Owlery", words: "Merge into the work item's base" },
};

/** One question of an `AskUserQuestion` call, in the tool's input shape: the question, the short header Claude Code shows as its tab, two to four options, and one answer. */
export interface RouteQuestion {
  question: string;
  header: string;
  options: { label: string; description: string }[];
  multiSelect: false;
}

/** The option of a pane's first route question that stands for the review alone and the direct route, which the second call, `apart`, chooses between. */
export const APART_LABEL = "Review only, or direct";

/**
 * The route question a Claude Code pane puts before its first edit, as the
 * input of two `AskUserQuestion` calls, from the form's own words
 * (`shared/protocol-route.ts#ROUTE_OPTIONS`, `#DESTINATION_LABELS`). The tool
 * takes two to four options a question, so `ask` holds two questions, the
 * route and where the run ends, and its route question offers the whole
 * Owl Chain, a route left to the orchestrator and the inspection alone,
 * with one option for the two routes outside AICD, which `apart` then
 * chooses between. Where the run ends offers no merge: only the person's
 * answer in Owlery's window grants one, in the form, in the dialog that
 * opens a release or in the work item's view.
 *
 * It offers the routes of `skeleton`, the work item's
 * (`shared/protocol-skeletons.ts#SKELETONS`), and no other. A route left to
 * the orchestrator is offered where the skeleton holds the whole Owl Chain,
 * since its hint in `ROUTE_OPTIONS` names that chain's four routes. A skeleton
 * that holds one route outside AICD offers it in the first call as its own
 * option, and one that holds none leaves out the option and holds no `apart`,
 * so the call has only the options the skeleton holds.
 */
export function routeQuestions(skeleton: SkeletonName = OWL_CHAIN_SKELETON): { ask: { questions: RouteQuestion[] }; apart?: { questions: RouteQuestion[] } } {
  const held = SKELETONS[skeleton].routes;
  const offered = (routes: readonly RouteName[]) => ROUTE_OPTIONS.filter(({ value }) => routes.includes(value)).map(({ label, hint }) => ({ label, description: hint }));
  const own = offered(["whole", "left", "inspection"].filter((route) => held.includes(route as RouteName) && (route !== "left" || held.includes("whole"))) as RouteName[]);
  const outside = (["review", "direct"] as const).filter((route) => held.includes(route));
  const grouped = outside.length > 1;
  return {
    ask: {
      questions: [
        {
          question: "Which route does this work take?",
          header: "Route",
          options: [...own, ...(grouped ? [{ label: APART_LABEL, description: "A route outside AICD, which you alone choose: review rounds with no inspection, or one agent with no records. The next question chooses one." }] : offered(outside))],
          multiSelect: false,
        },
        {
          question: `Where does the run end? Owlery merges a pull request only where the person chose it in Owlery's window, so this pane offers no merge. The answer is not read under ${outside.includes("review") ? `"${routeWords("review")}", which stops at the branch, or under ` : ""}"${routeWords("direct")}".`,
          header: "Done",
          options: [
            { label: DESTINATION_LABELS["pull-request"], description: "This session opens the pull request once the inspection is cleared." },
            { label: DESTINATION_LABELS.stop, description: "The branch stays where the chain leaves it." },
          ],
          multiSelect: false,
        },
      ],
    },
    ...(grouped ? { apart: { questions: [{ question: "Which route outside AICD does this work take?", header: "Route", options: offered(outside), multiSelect: false as const }] } } : {}),
  };
}

/**
 * The `routing.md` of a directory a first start makes for a work item. The
 * planner and the implementer are `the session`, since a first start and a
 * creation make the directory of a branch the person's own session frames
 * and builds. With no answer given, the branch was built
 * in the person's own session and its chain was started for an inspection
 * of it: the routing holds the rows of the whole Owl Chain with no
 * `Inspection` and no `Merge` row, as before routes were offered. With the
 * person's answer it holds the rows of the route and the destination
 * (`ROUTES`, `DESTINATIONS`), the day of the answer, and a *Why this way*
 * in the window's words, which says where the person answered: in the
 * "New work item" form, in a Claude Code pane before its first edit, where
 * the answer's `in` is `pane`, or in the work item's view of Owlery's
 * window, where it is `view`. Where `grounds` is given, as a change in the
 * view gives the person's (`daemon-route.ts#RouteSubject.commitRouteChange`), the sentence that
 * says the answer is followed by `Grounds: <grounds>.`, on one line
 * (`routing-declaration.ts#groundsSaid`). A route left to the orchestrator
 * holds `Automation` `yes`, and ends *Why this way* with `LEFT_SAYS` and the
 * `route` block that waits for the orchestrator's judgment
 * (`record-blocks.ts#ROUTE_BLOCK`). Otherwise
 * it holds the `Automation` row with the answer given, which the chain
 * command's `start` takes from a pane's session, and no such row where none
 * is given: nothing the daemon reads says whether a run stops for a
 * question, and the pull request check reads the file as a declaration
 * without the row. Where `issue` names the issue a work item was made from,
 * the routing is written at the work item's creation
 * (`stages-before-build.ts#recordIssue`): with no answer given, it says that
 * Owlery answered it at that creation, in place of the first start, and the
 * work item was made from the issue `issue.md` holds; with the person's answer,
 * its *Why this way* closes with that issue. Where `models` holds a stage,
 * it holds the `Models` row before the `Branch` row, as
 * `routing-declaration.ts#modelsValue` writes its value. Where `handedOver`
 * says the person handed the work over in the "New work item" form, with
 * no pane (`daemon-creation.ts#CreationSubject.handOver`), it holds `Planning` `framer` and
 * `Implementation` `crafter`, whether or not an answer is given, and *Why
 * this way* says the work was handed over on `date` in place of the
 * sentence that names the person's own session; every other routing holds
 * `the session` in both rows. Where `answer` is null, `skeleton` is the work
 * item's, and a skeleton whose route where nobody chose is the inspection
 * alone writes that route's rows and says so in *Why this way*. Where
 * `release` gives the sentences of a release's work item
 * (`release-opening.ts#routingSays`), the hand-over was made at the opening of
 * that release: the routing names the dialog "Open a release" where it would
 * name the "New work item" form, and *Why this way* ends with the sentences
 * (`frame/design.md` H5 of #919).
 */
export function routingText(workItem: string, branch: string, date: string, automation: "yes" | "no" | null = null, answer: RouteAnswer | null = null, issue: number | null = null, models: ReadonlyMap<StageName, ModelChoice> = new Map(), grounds: string | null = null, handedOver = false, skeleton: SkeletonName = OWL_CHAIN_SKELETON, release: string | null = null): string {
  const chosen = modelsValue(models);
  const left = answer?.route === "left";
  const automated = left ? "yes" : automation;
  // Where nobody chose a route, the routing holds the rows of the route the work item's skeleton writes then (`shared/protocol-skeletons.ts#Skeleton.unchosen`): the whole Owl Chain's, which this text writes with no `Inspection` row, or the inspection alone's.
  const unchosen = answer === null && SKELETONS[skeleton].unchosen === "inspection";
  const route = answer === null ? (unchosen ? ROUTES.inspection : null) : ROUTES[answer.route];
  const destination = answer === null ? null : DESTINATIONS[answer.destination];
  // A route left to the orchestrator says why it holds `Automation` `yes` in its own sentence.
  const gave = automation === null ? "" : " The session that started the chain gave the answer on `Automation`.";
  // Where the person answered: the form of a work item, or the dialog that opened the release the work item was handed over for.
  const form = release === null ? `the "New work item" form` : `the dialog "Open a release"`;
  // A hand-over names the framer and the crafter, so no sentence of it names the person's own session.
  const handed = ` Handed over ${date} by the person, in ${form} of Owlery's window.`;
  const session = handedOver ? handed : " The person's own session plans and builds the work.";
  const pane = answer?.in === "pane" ? " in a Claude Code pane of Owlery" : answer?.in === "view" ? " in the work item's view of Owlery's window" : "";
  // A pane's answer is given before the pane's first edit, and the view's whenever the person changes the route.
  const when = answer?.in === "pane" ? ", before its first edit" : "";
  const reasons = grounds === null ? "" : ` ${groundsSaid(grounds)}`;
  // The issue `issue.md` holds, which closes the Why this way of a work item made from one.
  const picked = issue === null ? "" : ` The work item was made from issue #${String(issue)}, which \`issue.md\` beside this file holds as it stood then.`;
  // The sentence of a routing written where nobody chose a route and the skeleton runs no review round.
  const alone = `The work item's workflow runs the skeleton ${skeleton}, which runs no review round, so the routing holds the inspection alone.`;
  const said =
    answer === null
      ? issue === null
        ? `The branch was built in the person's own session, and its chain was started for an inspection of it.${unchosen ? ` ${alone}` : ""}${gave}`
        : handedOver
          ? `${picked.trimStart()}${handed} ${unchosen ? `${alone} The work goes to a pull request once the inspection is cleared.` : "The work goes through the review chain to a pull request."}`
          : `${picked.trimStart()} The person's own session plans and builds the work${unchosen ? `. ${alone} The work goes to a pull request once the inspection is cleared.` : ", and the work goes through the review chain to a pull request."}`
      : left
        ? `The person left the route to the orchestrator${pane} and chose "${destination?.words ?? ""}".${reasons} The run goes on without stopping for a question.${session} ${LEFT_SAYS}${picked}`
        : `The person chose the route "${route?.words ?? ""}" and "${destination?.words ?? ""}"${pane}${when}.${reasons}${session}${gave}${picked}`;
  const why = release === null ? said : `${said} ${release}`;
  const answeredBy = answer === null ? "" : left ? `Answered ${answer.answered} by the person, who left the route to the orchestrator${pane}.` : pane === "" ? `Answered ${answer.answered} by the person, in ${form} of Owlery's window.` : `Answered ${answer.answered} by the person,${pane}.`;
  const text = [
    `# Routing: ${workItem}`,
    "",
    "| Axis | Answer |",
    "|---|---|",
    `| Review | ${route?.review ?? "through the review chain"} |`,
    `| Destination | ${destination?.destination ?? OPEN_PULL_REQUEST} |`,
    ...(route === null ? [] : [`| Inspection | ${route.inspection} |`]),
    ...(destination === null || destination.merge === null ? [] : [`| Merge | ${destination.merge} |`]),
    `| Planning | ${handedOver ? "framer" : "the session"} |`,
    `| Implementation | ${handedOver ? "crafter" : "the session"} |`,
    ...(automated === null ? [] : [`| Automation | ${automated} |`]),
    ...(chosen === "" ? [] : [`| Models | ${chosen} |`]),
    `| Branch | ${branch} |`,
    "",
    answer === null ? `Answered ${date} by Owlery, at ${issue === null ? "the first start of the work item's chain" : `the work item's creation from issue #${String(issue)}`}.` : answeredBy,
    "",
    "## Why this way",
    "",
    why,
    "",
  ].join("\n");
  return left ? `${text}\n${assemble([["route:", "left to the orchestrator"]], [ROUTE_BLOCK])}` : text;
}

/** What *Why this way* of a routing whose route was left to the orchestrator says above its `route` block. */
const LEFT_SAYS = "The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.";

/**
 * The text of a routing whose route was left to the orchestrator, with the
 * orchestrator's judgment written in
 * (`routing-declaration.ts#withRouteJudgment`): the `Review` and `Inspection`
 * rows of the route judged, as `JUDGED_ROWS` holds them, and the block's four
 * lines, the day, the commit `read` or `nothing built` where it is null,
 * `orchestrator` and the grounds, a line `recommends: <stage> <model>:
 * <grounds>` for each recommendation of `recommends`, which its caller gives
 * where the judgment's prompt listed the models, and a line `applies:` for
 * each model of `applies`, which its caller gives where the judgment applied
 * a model inside a stage's range, or kept the lines of the judgment before it
 * (`stages-before-build.ts#recordRouteJudgment`). Every other row stays as it
 * stood, `Destination` and `Merge` among them. It throws what that writer
 * throws.
 */
export function judgedRoutingText(text: string, judged: Omit<OrchestratorRoute, "models">, read: string | null, day: string, recommends: readonly ModelRecommendation[] = [], applies: readonly Omit<AppliesLine, "line">[] = []): string {
  return withRouteJudgment(text, JUDGED_ROWS[judged.route], { day, read, by: "orchestrator", grounds: judged.grounds }, recommends, applies);
}

/** The routes a person's answer in the batch rewrites a routing to: the four the orchestrator judges among, the whole Owl Chain, the inspection alone, the review alone and direct. */
export type BatchRoute = Exclude<RouteName, "left">;

/**
 * The text of a routing with the route a person chose in the batch written
 * in (`routing-declaration.ts#withRoute`): the rows of the route as
 * `JUDGED_ROWS` holds them, direct as `straight to the PR` with `none`, the
 * line that says the change on the day given in the route's words of
 * `shared/protocol-route.ts#JUDGED_LABEL`, no `route` block and, in the `Models` row, no model that block's `applies:` lines named. It throws for
 * a route that leaves the route to the orchestrator, and what that writer
 * throws.
 */
export function rerouted(text: string, route: BatchRoute, day: string): string {
  if (!Object.hasOwn(JUDGED_ROWS, route)) throw new Error(`the batch rewrites a route to one the orchestrator judges among, and ${String(route)} is none of them`);
  return withRoute(text, { ...JUDGED_ROWS[route], words: JUDGED_LABEL[route] }, day);
}

/** The choice a person makes in the work item's view that a routing is rewritten to: a route that makes records, and where its run ends. */
export interface ViewChoice {
  route: Exclude<RouteName, "direct">;
  destination: DestinationChoice;
}

/**
 * The text of a routing with the route and the destination a person chose
 * in the work item's view written in (`routing-declaration.ts#withRoute`, its
 * arm for the view): the rows of the route as `ROUTES` holds them and of the
 * destination as `DESTINATIONS` holds them, the block that waits for the
 * orchestrator's judgment for a route left to it, and the line that says
 * the change on the day given, in the route's words of
 * `shared/protocol-route.ts#ROUTE_OPTIONS` and the destination's of
 * `DESTINATIONS`, with the person's grounds. It throws what that writer
 * throws.
 */
export function changedInView(text: string, choice: ViewChoice, grounds: string, day: string): string {
  const route = ROUTES[choice.route];
  const destination = DESTINATIONS[choice.destination];
  return withRoute(text, { review: route.review, inspection: route.inspection, words: viewWords(choice), view: { destination: destination.destination, merge: destination.merge, left: choice.route === "left", grounds } }, day);
}

/** The line a change in the work item's view adds to a routing's *Why this way*, as `changedInView` writes it. */
export function viewSaid(choice: ViewChoice, grounds: string, day: string): string {
  return inViewSaid(viewWords(choice), grounds, day);
}

/** The words of a choice in the work item's view, as the line of a change says them: the route's of `shared/protocol-route.ts#ROUTE_OPTIONS` and the destination's of `DESTINATIONS`, each in double quotes, joined with "and". */
export function viewWords(choice: ViewChoice): string {
  return `"${ROUTES[choice.route].words}" and "${DESTINATIONS[choice.destination].words}"`;
}

/** What the route question of the batch asks. */
const ROUTE_ASKS = "Which route does this work item take?";

/**
 * The question of the batch that asks the person the route the orchestrator
 * judged, where the routing holds a `route` block with its judgment
 * (`RouteRows.left`), and null where it holds none, or one with no
 * judgment yet. It offers the routes the "New work item" form offers under
 * the routing's destination that keep the records, the whole Owl Chain and
 * the inspection alone, and the review alone too where the destination
 * stops before the pull request, and the judged route besides where it is
 * none of them: the review alone under a destination that opens the pull
 * request, or direct. Each option is the route's words of
 * `shared/protocol-route.ts#JUDGED_LABEL`, with what it implies: its hint of
 * `shared/protocol-route.ts#ROUTE_OPTIONS`, and for direct the sentence that
 * the person's look decides and the work ends at the branch. Its default is
 * always the judged route, read from the rows (`routeChoiceOf`), so a
 * person who takes every default keeps the orchestrator's judgment, and the
 * judgment made again on the built diff with it. Its grounds are the
 * judgment's, and it is asked by `orchestrator`. The answer is an option's
 * label: one that names another route than the rows hold rewrites the
 * routing and takes its `route` block out with the models its `applies:` lines
 * named (`rerouted`), and one that names
 * the route the rows hold leaves the routing as it stands
 * (`word-taken.ts#routeRewrite`). It offers only the routes
 * the work item's `skeleton` holds (`shared/protocol-skeletons.ts#SKELETONS`),
 * and asks nothing where the judged route is none of them.
 */
export function routeQuestion(routing: string, skeleton: SkeletonName = OWL_CHAIN_SKELETON): NewBatchQuestion | null {
  const rows = routeRows(routing);
  const judged = rows?.left?.judged ?? null;
  if (rows === null || judged === null) return null;
  const taken = routeChoiceOf(rows).route;
  const held = SKELETONS[skeleton].routes;
  // A route the skeleton does not hold is no option, so a routing whose judged route is none of them asks nothing: the step refuses that routing (`skeletons.ts#skeletonRefusesSays`).
  if (!held.includes(taken)) return null;
  const kept: BatchRoute[] = rows.destination === "stop before the pull request" ? ["whole", "inspection", "review"] : ["whole", "inspection"];
  const offered = (["whole", "inspection", "review", "direct"] as const).filter((route) => held.includes(route) && (kept.includes(route) || route === taken));
  const implies = (route: BatchRoute): string => (route === "direct" ? "No review round, broad gate or inspection: your look decides that the work is done, and the work ends at the branch." : (ROUTE_OPTIONS.find(({ value }) => value === route)?.hint ?? ""));
  return {
    asks: ROUTE_ASKS,
    grounds: judged.grounds,
    by: "orchestrator",
    sets: "route",
    options: offered.map((route) => ({ label: JUDGED_LABEL[route], implies: implies(route) })),
    default: JUDGED_LABEL[taken],
  };
}

/** What a question of a model implies on the option the orchestrator recommended. */
export const MODEL_RECOMMENDED = "The orchestrator's recommendation for this work item.";

/** The names of the stages after the batch, in the order of `CHAIN_STAGES`. */
export const afterBatch = (): StageName[] => AFTER_BATCH.map(({ stage }) => stage);

/**
 * The questions of the batch that ask the person each model the
 * orchestrator recommended in its judgment of the route, one for each
 * `recommends:` line of the routing's judged `route` block, in its order
 * (`routing-declaration.ts#routeRecommends`), and none where the block holds no
 * such line. Each asks which model the stage runs on by its word of
 * `STAGE_WORDS`, with the line's grounds, by `orchestrator`, sets
 * `model <stage>`, offers the words of `MODEL_WORDS` in the order of
 * `MODEL_CHOICES`, the recommended one implying `MODEL_RECOMMENDED`, and
 * takes the recommendation as its default. The answer is an option's label,
 * which `daemon-word.ts#WordSubject.answerBatch` writes into the routing's `Models` row. It
 * throws, naming the line, for a stage none of `AFTER_BATCH` and a model
 * none of `MODEL_CHOICES`, which only a hand's edit writes.
 */
export function modelQuestions(routing: string): NewBatchQuestion[] {
  const after = afterBatch();
  return routeRecommends(routing).map(({ stage, model, grounds, line }) => {
    const named = after.find((known) => known === stage);
    if (named === undefined) throw new Error(`line ${String(line)} of the routing recommends a model for \`${stage}\`, and the orchestrator recommends one for a stage of ${namesListed(after, "or")}`);
    if (!isModelChoice(model)) throw new Error(`line ${String(line)} of the routing recommends the model \`${model}\`, and a model is one of ${namesListed(MODEL_CHOICES, "or")}`);
    return {
      asks: `Which model does "${STAGE_WORDS[named]}" run on?`,
      grounds,
      by: "orchestrator",
      sets: `model ${named}`,
      options: MODEL_CHOICES.map((choice) => ({ label: MODEL_WORDS[choice], implies: choice === model ? MODEL_RECOMMENDED : "" })),
      default: MODEL_WORDS[model],
    };
  });
}

/** The day of a time as the person's own clock has it, `YYYY-MM-DD`, as a routing names the day of an answer. */
export function dayOf(now: number): string {
  const at = new Date(now);
  return `${String(at.getFullYear())}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
}

/** The route and the destination the rows of a routing declare (`routing-declaration.ts#routeRows`), as `JUDGED_ROWS` writes each judged route: direct where the review goes straight to the pull request and no inspection follows, the inspection alone where the review goes straight to the pull request and the inspector follows, the review alone where the review chain runs and no inspection follows, and the whole Owl Chain otherwise, which a route left to the orchestrator also writes; the branch where the run stops before the pull request, the merge where Owlery merges, and the pull request otherwise. A judged direct keeps the destination its rows give, the person's. */
export function routeChoiceOf(rows: RouteRows): { route: Exclude<RouteName, "left">; destination: DestinationChoice } {
  const straight = rows.review === "straight to the PR";
  const route = straight && rows.inspection === "none" ? "direct" : straight ? "inspection" : rows.inspection === "none" ? "review" : "whole";
  const destination = rows.destination === "stop before the pull request" ? "stop" : rows.merge === "Owlery" ? "merge" : "pull-request";
  return { route, destination };
}

/** The day an answer of `OWLERY_ROUTE` names, `YYYY-MM-DD`. */
const ANSWERED = /^\d{4}-\d{2}-\d{2}$/u;

/**
 * The route a pane's environment names in `OWLERY_ROUTE`, one line of JSON
 * such as `{"route":"review","destination":"stop","answered":"2026-11-29"}`:
 * the answer, `direct` for the direct route, whose destination is null, or
 * null where the value does not read. A value reads where it names one of
 * the routes, a destination that route takes (the review alone takes the
 * branch alone, and the direct route none) and a day, and where its
 * optional `in`, who answered, is `pane` or `form`. The answer holds `in`
 * `pane` where the value says `pane`, and no `in` otherwise, as the form's
 * answer and every value an earlier build wrote hold none.
 */
export function routeAnswerOf(value: string): RouteAnswer | "direct" | null {
  let read: unknown;
  try {
    read = JSON.parse(value);
  } catch {
    return null;
  }
  if (typeof read !== "object" || read === null || Array.isArray(read)) return null;
  const { route, destination, answered, in: by } = read as Record<string, unknown>;
  if (typeof answered !== "string" || !ANSWERED.test(answered)) return null;
  if (by !== undefined && by !== "pane" && by !== "form") return null;
  if (route === "direct") return destination === null ? "direct" : null;
  const named = Object.keys(ROUTES).find((name) => name === route) as RouteAnswer["route"] | undefined;
  const going = Object.keys(DESTINATIONS).find((name) => name === destination) as DestinationChoice | undefined;
  if (named === undefined || going === undefined) return null;
  if (named === "review" && going !== "stop") return null;
  return { route: named, destination: going, answered, ...(by === "pane" ? { in: by } : {}) };
}
