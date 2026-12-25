// What a work item whose chain does not run offers at its inspection's
// place: a start of the daemon's chain, as a new inspection, a first one or
// the chain gone on with, or nothing, with the sentence a press is refused
// with where it offers nothing. The rule is docs/architecture.md, *Code runs
// the order, the orchestrator judges*, the paragraph opening "A work item
// whose chain does not run has one way on". It reads the values of the work
// item as the daemon sends it alone, so the daemon judges a press
// (`daemon/daemon-chain-start.ts#ChainStartSubject.startInspection`) by the
// rule the window draws the control by (`renderer/new-inspection.ts`).
import type { WorkItem } from "./protocol-work-item";
import { pullRequestRetry } from "./pull-request-retry";

/** What a press of the inspection's place asks for, each a start of the work item's chain at the step its records owe: `new`, an inspection again where the newest one lapsed or cleared nothing; `chain`, the chain gone on with, where it stopped, where the route is the review alone and its rounds do not hold a build, or where the branch came to hold the build or the frame its chain rests for; and `first`, the first inspection of a branch that holds a build or whose pull request is open. */
export type InspectionOffer = "new" | "first" | "chain";

/** What a work item offers: a start of its chain, or the sentence a press is refused with, which the window shows as it is. */
export type Offered = { offers: InspectionOffer } | { refused: string };

/** Why a press is refused while the chain rests on a hold (`Chain.waits`), whatever the hold is: what ends the hold starts the chain. */
const CHAIN_WAITS = "The work item's chain waits, and what it waits for starts it again.";

/** Why nothing is offered on a branch whose head holds no records root (`WorkItem.noRecords`): neither the daemon's chain nor a pane's has a place for its records there. A root in the earlier form is none too (`daemon/records-migration.ts`), so the sentence names the dialog that sets the records up and moves such a root. The pull request's section says it too (`pull-request-offer.ts`, `merge-offer.ts`). */
export const NO_RECORDS = "The work item's branch holds no place for work records that Owlery reads, so no chain runs for it. \"Records and check…\" in the repository's menu sets the records up, or moves the ones in the earlier form. Bring them onto this branch after that.";

/** Why nothing is offered at a cleared head whose chain stopped at its pull request stage: that stage alone runs again, by its own control (`pull-request-retry.ts`). */
const STAGE_RETRIES = "The work item's chain stopped where its pull request stage failed, and \"Retry pull request\" runs that stage again.";

/** Why nothing is offered where none of the reasons to start the chain holds. */
const NOTHING_TO_OFFER = "The work item's chain did not stop, no inspection of its branch lapsed, no verdict withholds or stays undecided, and neither a build whose route takes an inspection nor an open pull request waits for a first one, and the branch came to hold nothing its chain rests for, so Owlery offers no start of the chain.";

/**
 * What a work item offers, read from its values alone, by the first of these
 * that holds. Nothing, with its sentence, where the daemon holds no reading
 * of the branch (`inspection` absent), where the work item is archived,
 * where its chain is `running` or `parked`, where its pull request merged,
 * which leaves no step of its route to run, where its branch's head holds no
 * records root (`noRecords`), where its chain rests on a hold
 * (`Chain.waits`), and where it offers its pull request stage again
 * (`pullRequestRetry`), whatever its route. Under a route that takes no inspection (`reviewed`
 * holds a commit, or the route is the review alone, which takes no
 * inspection at any step), `chain` where the chain stopped, or where the
 * route is the review alone, its rounds do not hold at the head and the
 * branch holds a build, or a plan with a phase still to build and nothing
 * built where the routing names a crafter, and nothing otherwise. `new`
 * where the inspection lapsed. Where the inspection is cleared, `chain` where the chain stopped,
 * and nothing otherwise. `new` where the newest verdict
 * block reads `withheld` or `undecided`. `chain` where the chain stopped.
 * `first` where the records hold no verdict and the pull request is open, or
 * the branch holds a build (`built`) and the route is not direct.
 * `chain` where the records hold no verdict and the branch holds what a chain
 * rests for that nothing starts by itself: a build, where the orchestrator
 * judged the route direct with nothing built, a judgment made again on the
 * build; or a plan the head holds with a phase still to build
 * (`buildOwed`), where nothing is built and the routing names a crafter
 * (`roles`), who builds to it. And nothing otherwise. A null `built`, which
 * git could not read, is neither a build nor none, so it offers nothing that
 * stands on either. An absent one is
 * a daemon's of an earlier build, which refuses "Continue chain" and a first
 * inspection with no pull request open: neither is offered, and a chain that
 * stopped is read as it reads one. Any other value such a daemon does not send,
 * `reviewed`, `waits`, `noRecords`, `roles`, `buildOwed` or `route.left`, is
 * read as none.
 */
export function inspectionOffer(workItem: Pick<WorkItem, "archivedAt" | "branch" | "chain" | "pullRequest"> & Partial<Pick<WorkItem, "buildOwed" | "built" | "inspection" | "noRecords" | "recorded" | "reviewed" | "roles" | "route">>): Offered {
  const { inspection, recorded, reviewed, archivedAt, chain, pullRequest, route } = workItem;
  if (inspection === undefined) return { refused: "Owlery has not read the work item's branch yet, so it offers no inspection." };
  if (archivedAt !== null) return { refused: "The work item is archived, so it takes no inspection." };
  if (chain?.state === "running") return { refused: "The work item's chain is running already." };
  if (chain?.state === "parked") return { refused: "The work item's chain waits for the answers to its questions. Answer them first." };
  if (pullRequest?.state === "merged") return { refused: `The work item's pull request #${String(pullRequest.number)} merged, so no step of its route is left to run.` };
  if (workItem.noRecords === true) return { refused: NO_RECORDS };
  // A hold is a hold whatever it is named, so one that a daemon of a later build names is read as one too.
  if (chain?.state === "rested" && chain.waits !== undefined) return { refused: CHAIN_WAITS };
  if ("commit" in pullRequestRetry(workItem)) return { refused: STAGE_RETRIES };
  const built = workItem.built === true;
  // Only a daemon that sends `built` goes on with a stopped chain at a press.
  const stopped = chain?.state === "stopped" && workItem.built !== undefined;
  // The plan a named crafter builds to, which its chain rests for on every route.
  const planned = workItem.built === false && workItem.buildOwed === true && workItem.roles?.implementation === "crafter";
  // `reviewed` holds the head only where the rounds hold, so the review alone is read from its route as well.
  const roundsHold = reviewed !== undefined && reviewed !== null;
  if (roundsHold || route?.route === "review") return stopped || (!roundsHold && (built || planned)) ? { offers: "chain" } : { refused: "The work item's route takes no inspection." };
  if (inspection?.state === "lapsed") return { offers: "new" };
  if (inspection?.state === "cleared") return stopped ? { offers: "chain" } : { refused: "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again." };
  const verdict = recorded?.verdict ?? null;
  if (verdict !== null && (verdict.is === "withheld" || verdict.is === "undecided")) return { offers: "new" };
  if (stopped) return { offers: "chain" };
  if (verdict === null && (pullRequest?.state === "open" || (built && route?.route !== "direct"))) return { offers: "first" };
  const judged = route?.left?.judged ?? null;
  const judgedAgain = built && route?.route === "direct" && judged !== null && judged.read === null;
  if (verdict === null && (judgedAgain || planned)) return { offers: "chain" };
  return { refused: NOTHING_TO_OFFER };
}
