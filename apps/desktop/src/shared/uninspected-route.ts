// Whether a work item's route takes an inspection, read from its values as
// the daemon lists them, for the two controls of its view's pull request
// section (`./pull-request-offer.ts`, `./merge-offer.ts`): on a route that
// takes none, neither speaks of an inspection the work item waits for
// (#2064).
import type { WorkItem } from "./protocol-work-item";

/** A route that takes no inspection: `direct`, the person's own direct route, which makes no records, so the daemon refuses a start of the chain (`daemon/chain-start-refusal.ts#DIRECT_NO_INSPECTION`) and the check `inspection` judges no pull request of it; and `kept`, one that keeps the work item's records, the review alone or a direct the routing names, as the orchestrator's judgment writes it, whose pull request that check fails. */
export type UninspectedRoute = "direct" | "kept";

/**
 * The work item's route where it takes no inspection, or null where it takes
 * one, a route left to the orchestrator and not judged among them, and where
 * the work item carries no route. The person's direct carries no destination
 * and a routing's always does, and `reviewed` holds a commit only under a
 * route that takes no inspection.
 */
export function uninspectedRoute({ reviewed, route }: Partial<Pick<WorkItem, "reviewed" | "route">>): UninspectedRoute | null {
  if (route?.route === "direct" && route.destination === null) return "direct";
  return route?.route === "direct" || route?.route === "review" || Boolean(reviewed) ? "kept" : null;
}
