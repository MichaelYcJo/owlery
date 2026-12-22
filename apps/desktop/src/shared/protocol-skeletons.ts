// The skeletons Owlery holds (docs/aicd.md, A workflow as data): each
// skeleton's name, the stage kinds of a workflow file it holds with the role
// each runs as, and the routes it holds. Every skeleton ends in the
// inspection of the workflow's inspector module, run as the inspector, so no
// skeleton names that stage here. The daemon reads the table where a
// workflow file names a skeleton (`src/daemon/workflow.ts`) and where the
// step a skeleton owes is read (`src/daemon/chain/skeletons.ts`), and the
// window reads the same table.
import type { RouteName } from "./protocol-route";
import type { RoleStage } from "./protocol-roles";

/** The names of the skeletons, the Owl Chain's first. */
export const SKELETON_NAMES = ["rounds-then-inspection", "inspection-alone"] as const;

/** One of `SKELETON_NAMES`. */
export type SkeletonName = (typeof SKELETON_NAMES)[number];

/** The Owl Chain's skeleton, which a work item runs where no workflow was read. */
export const OWL_CHAIN_SKELETON: SkeletonName = "rounds-then-inspection";

/** What a skeleton holds: the pairs whose content a workflow file's `stages` holds, each under its stage kind, in the order the file states them, the routes (`docs/aicd.md` *A work item's route*) whose stages it runs, `left` among them where a route left to the orchestrator stands until it is judged, and the route a routing is written with where nobody chose one, which is one of those routes. */
export interface Skeleton {
  stages: readonly RoleStage[];
  routes: readonly RouteName[];
  unchosen: Extract<RouteName, "whole" | "inspection">;
}

/**
 * The skeletons. `rounds-then-inspection` runs the frame, the build, review
 * rounds with their fix passes and the orchestrator's judgments between
 * them, then the checks of the inspector module and the inspection, and
 * holds every route.
 * `inspection-alone` runs the frame, the build, the orchestrator's judgment
 * of a route left to it, then those checks and the inspection, and no
 * review round, so it holds the routes whose `Review` row reads `straight to
 * the PR`. The broad gate is among the checks but where the base names the
 * check on GitHub that runs it (`daemon/chain/step.ts#checkOwed`).
 */
export const SKELETONS: Readonly<Record<SkeletonName, Skeleton>> = {
  "rounds-then-inspection": {
    stages: [
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "proofer", stage: "round" },
      { role: "crafter", stage: "fix-pass" },
      { role: "orchestrator", stage: "judgment" },
    ],
    routes: ["whole", "left", "inspection", "review", "direct"],
    unchosen: "whole",
  },
  "inspection-alone": {
    stages: [
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "orchestrator", stage: "judgment" },
    ],
    routes: ["left", "inspection", "direct"],
    unchosen: "inspection",
  },
};

/** The pair every skeleton ends in, whose content the inspector module's `stage` holds. */
export const INSPECTION_PAIR: RoleStage = { role: "inspector", stage: "inspection" };

/** Whether a skeleton runs a stage of a role: the inspector's inspection ends every skeleton, and each other role runs the stage kinds the skeleton holds, so the approval line puts a role's place in the route only where this holds, and draws it skipped elsewhere until something says of it (`renderer/view/approval-line.ts#approvalPlaces`). */
export function skeletonRuns(skeleton: SkeletonName, role: RoleStage["role"]): boolean {
  return role === INSPECTION_PAIR.role || SKELETONS[skeleton].stages.some((pair) => pair.role === role);
}

/** Whether a value is one of `SKELETON_NAMES`. */
export function isSkeletonName(value: unknown): value is SkeletonName {
  return SKELETON_NAMES.some((name) => name === value);
}
