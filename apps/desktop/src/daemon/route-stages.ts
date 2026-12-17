// Which stages of the daemon's chain a work item runs, so which budgets can
// hold a session of it (docs/architecture.md, State lives in three places):
// a budget holds only a headless session the chain launches, and the chain
// launches the stage kinds its workflow's skeleton runs
// (`chain/skeletons.ts#stagesRun`) less those its route and its routing's
// rows owe none of (`chain/step.ts#stepOwed`), and none at all for a work
// item on "Direct, no records" (`chain-start-refusal.ts#DIRECT_NO_CHAIN`).
// It reads the work item as the lists carry it, and no file.
import { OWL_CHAIN_SKELETON } from "../shared/protocol-skeletons";
import type { WorkItem } from "../shared/protocol-work-item";
import type { StageName } from "../shared/stage-models";
import { stagesRun } from "./chain/skeletons";

/**
 * The stages a work item runs, in the order `stagesRun` gives them for the
 * skeleton its `skeleton` names, the Owl Chain's where it names none. Left
 * out are the review round under "Inspection only", the inspection under
 * "Review only", both under a direct route with a destination, as the
 * orchestrator's judgment writes it, the frame where `roles` stands and its
 * `planning` is not `framer`, and the build where `roles` stands and its
 * `implementation` is not `crafter`. A route left to the orchestrator, and an
 * absent route, leave out nothing until they are judged. A direct route with
 * no destination, the person's "Direct, no records", runs none.
 */
export function stagesOf(workItem: Pick<WorkItem, "route" | "skeleton" | "roles">): StageName[] {
  const route = workItem.route ?? null;
  if (route?.route === "direct" && route.destination === null) return [];
  const roles = workItem.roles ?? null;
  const skipped = new Set<StageName>();
  if (route?.route === "inspection" || route?.route === "direct") skipped.add("round");
  if (route?.route === "review" || route?.route === "direct") skipped.add("inspection");
  if (roles !== null && roles.planning !== "framer") skipped.add("frame");
  if (roles !== null && roles.implementation !== "crafter") skipped.add("build");
  return stagesRun(workItem.skeleton ?? OWL_CHAIN_SKELETON).filter((stage) => !skipped.has(stage));
}
