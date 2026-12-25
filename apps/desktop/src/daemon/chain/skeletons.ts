// The step a work item's skeleton owes (docs/aicd.md, A workflow as data): the
// function a skeleton's name picks, from values alone, as `step.ts` reads
// them. `rounds-then-inspection`'s function is the Owl Chain's order,
// `step.ts#stepOwed`. `inspection-alone`'s is that order under a routing
// whose `Review` row reads `straight to the PR`, where it owes no round,
// reads no round record and owes no fix pass, and it refuses every step but
// the ruling on a stage's questions, a park and the judgment of a route left to the orchestrator where the
// routing names a `Review` row the skeleton holds no route of. A skeleton
// that holds no fix pass refuses the pass of a batch of the person's line
// comments, which runs as one (`stepUnder`). Every reader
// of the step owed asks it here, with the skeleton of the workflow the work
// item runs at the head the standing was read at, and nothing of the
// skeleton is stored. Nothing here reads a worktree.
import { JUDGED_LABEL, ROUTE_OPTIONS } from "../../shared/protocol-route";
import { INSPECTION_PAIR, OWL_CHAIN_SKELETON, SKELETONS, type SkeletonName } from "../../shared/protocol-skeletons";
import type { StageName } from "../../shared/stage-models";
import { ROUTING_FILE } from "../decision-record";
import type { RouteRows } from "../routing-declaration";
import { listed as namesListed } from "../stage-models";
import type { Workflow } from "../workflow";
import { JUDGED_ROWS } from "./routing";
import { ChainStop, listedWords } from "./says";
import { type Standing, type Step, stepOwed } from "./step";

/** The skeleton a work item runs under the workflow read for it: the workflow's, and the Owl Chain's where none was read, as where the daemon was given no role bundle. */
export function skeletonOf(workflow: Pick<Workflow, "skeleton"> | null): SkeletonName {
  return workflow?.skeleton ?? OWL_CHAIN_SKELETON;
}

/** The stage kinds a skeleton runs: those of its workflow file, then the inspection, in that order. */
export function stagesRun(skeleton: SkeletonName): StageName[] {
  return [...SKELETONS[skeleton].stages, INSPECTION_PAIR].map(({ stage }) => stage);
}

/** The `Review` answers of the routes a skeleton holds, as the orchestrator's judgment writes each (`routing.ts#JUDGED_ROWS`). A route left to the orchestrator writes no row of its own. */
function reviewsHeld(skeleton: SkeletonName): RouteRows["review"][] {
  return [...new Set(SKELETONS[skeleton].routes.flatMap((route) => (route === "left" ? [] : [JUDGED_ROWS[route].review])))];
}

/** The routes a skeleton holds, as a person reads them: the words of each judged route in the window (`shared/protocol-route.ts#JUDGED_LABEL`), in double quotes, and a route left to the orchestrator in the form's words, until it is judged. */
function routesSaid(skeleton: SkeletonName): string {
  const { routes } = SKELETONS[skeleton];
  const left = ROUTE_OPTIONS.find(({ value }) => value === "left")?.label ?? "";
  return listedWords(routes.map((route) => (route === "left" ? `"${left}" until the orchestrator judges it` : `"${JUDGED_LABEL[route]}"`)));
}

/** The routes of a skeleton a person picks in "Route…", by the words of `shared/protocol-route.ts#ROUTE_OPTIONS`, in double quotes: each route it holds but direct, since the direct route of that list is the person's own, with no records, and a judged direct is the orchestrator's alone. */
function routesPicked(skeleton: SkeletonName): string {
  const { routes } = SKELETONS[skeleton];
  return namesListed(ROUTE_OPTIONS.filter(({ value }) => value !== "direct" && routes.includes(value)).map(({ label }) => `"${label}"`), "or");
}

/** Why a skeleton refuses the step a routing's `Review` row owes, as a `ChainStop` says it: the routing by its path from the repository's top, the row and its answer, the skeleton, the routes it holds and those of them a person picks in "Route…". */
export function skeletonRefusesSays(skeleton: SkeletonName, standing: Pick<Standing, "directory" | "review">): string {
  return `the routing ${standing.directory}/${ROUTING_FILE} answers \`Review\` with \`${standing.review}\`, and the work item's workflow runs the skeleton ${skeleton}, which holds no route with that answer: it holds ${routesSaid(skeleton)}, so change the route with "Route…" to ${routesPicked(skeleton)}`;
}

/**
 * The order of a skeleton that holds only some of the Owl Chain's routes:
 * `stepOwed`, after the ruling on a stage's questions, after a park and after
 * the judgment of a route left to the orchestrator, which a routing of any
 * rows owes first, and otherwise only
 * where the routing's `Review` row is one a route of the skeleton writes. It
 * throws a `ChainStop` (`skeletonRefusesSays`) where it is not, and Owlery
 * rewrites no row for it.
 */
function holding(skeleton: SkeletonName): (standing: Standing) => Step {
  return (standing) => {
    const step = stepOwed(standing);
    if (step.is === "ruling" || step.is === "parked" || step.is === "route") return step;
    if (!reviewsHeld(skeleton).includes(standing.review)) throw new ChainStop(skeletonRefusesSays(skeleton, standing));
    return step;
  };
}

/** The function each skeleton's name picks. */
const ORDERS: Readonly<Record<SkeletonName, (standing: Standing) => Step>> = {
  "rounds-then-inspection": stepOwed,
  "inspection-alone": holding("inspection-alone"),
};

/** Why a skeleton refuses the pass a batch of line comments owes, as a `ChainStop` says it: the batch, the skeleton, and that it holds no fix pass to run the pass as. */
export function commentsRefusedSays(skeleton: SkeletonName, batch: number): string {
  return `the work item holds batch ${String(batch)} of the person's line comments, and its workflow runs the skeleton ${skeleton}, which holds no fix pass to run their pass as`;
}

/**
 * The step a chain owes under `skeleton`, from the standing alone: the
 * order `ORDERS` gives the skeleton. It throws a `ChainStop` where the
 * skeleton refuses the routing's `Review` row (`holding`), and where the
 * step is the pass of a batch of line comments and the skeleton holds no
 * stage of the kind `fix-pass`, which the pass runs as
 * (`commentsRefusedSays`).
 */
export function stepUnder(skeleton: SkeletonName, standing: Standing): Step {
  const step = ORDERS[skeleton](standing);
  if (step.is === "comments" && !SKELETONS[skeleton].stages.some(({ stage }) => stage === "fix-pass")) throw new ChainStop(commentsRefusedSays(skeleton, step.batch));
  return step;
}
