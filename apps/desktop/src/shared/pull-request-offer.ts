// What a person's press of the view's control offers for a work item's pull
// request (H5 of #64), read from the work item as the daemon lists it alone,
// so the window draws the control from it and the daemon reads it again at
// the press (`daemon/daemon-open-pull-request.ts`), whose decision
// (`daemon/pull-request-press.ts#pressPlan`) refuses where it gives nothing
// or a refusal. Owlery's chain opens no pull request without a
// cleared inspection; a person's press opens one at a cleared head, and on a
// hotfix branch (`daemon/hotfix-prefix.ts`) without one. Where the route
// takes no inspection (`./uninspected-route.ts`), no press opens one
// elsewhere, so the control has no button there and its sentence says how the
// pull request opens (#2064). Beside a refusal
// stands the start of the chain that #66's control offers (`./new-inspection.ts`). Where
// the work item offers its stopped pull request stage again
// (`./pull-request-retry.ts`, #1374), the press yields to that one.
import { type InspectionOffer, NO_RECORDS, inspectionOffer } from "./new-inspection";
import type { WorkItem } from "./protocol-work-item";
import { pullRequestRetry } from "./pull-request-retry";
import { type UninspectedRoute, uninspectedRoute } from "./uninspected-route";

/** What the press offers: the cleared head by its commit, the hotfix branch by its prefix, or a refusal with the sentence that says why and the start of the chain #66's control offers beside it, null where it offers none. `noPress` stands on the refusal of a route that takes no inspection, where the window draws no button, and a press an earlier window sends is refused with the same sentence. */
export type PullRequestOffer = { offers: "cleared"; commit: string } | { offers: "hotfix"; prefix: string } | { offers: "refused"; says: string; wayBack: InspectionOffer | null; noPress?: true };

/** The sentence a refusal ends with where the work item's route takes an inspection, #66's control offers nothing beside it, the daemon's own chain neither runs nor waits, and no build is owed that only that chain hands to a crafter: where the way to a cleared inspection stands. */
const PANE_TAKES_IT = "The work item's pane takes the inspection through its chain.";

/** A commit as a sentence names it: its first seven characters. */
const short = (commit: string): string => commit.slice(0, 7);

/**
 * What the press offers for the work item: nothing where it is archived,
 * has no branch, its stored pull request is open or merged, the daemon
 * holds no reading of its branch (`inspection` absent), or it offers its
 * stopped pull request stage again (`pullRequestRetry`); the cleared head
 * where its head holds a cleared inspection; otherwise the hotfix branch
 * where `hotfix` reads one, and a refusal where it does not, an absent
 * `hotfix` read as none. Under a route that takes no inspection
 * (`uninspectedRoute`) the refusal says so and how the pull request opens
 * (`opensByHand`), stands with no press, and carries the start #66's control
 * offers but on the person's direct route, where that start is refused too.
 * Under every other the refusal names the commit that lapsed the
 * inspection, or the newest verdict that cleared nothing, where the records
 * at the head name one (`commitMarks`), and carries the start #66's
 * control offers for the work item (`inspectionOffer`); where it offers
 * none, the sentence ends with `NO_RECORDS` on a branch with
 * no records root, where no chain runs, ends with the offer's own sentence while the daemon's
 * chain runs, is parked or rests on a hold, since that chain is the way to the
 * inspection, says no more where the routing names a crafter and the branch
 * holds no build, which a pane's chain does not hand to one, and names the
 * pane's chain otherwise.
 */
export function pullRequestOffer(item: Pick<WorkItem, "archivedAt" | "branch" | "pullRequest" | "inspection" | "hotfix" | "commitMarks" | "chain"> & Partial<Pick<WorkItem, "built" | "noRecords" | "recorded" | "reviewed" | "roles" | "route">>): PullRequestOffer | null {
  if (item.archivedAt !== null || item.branch === null || item.inspection === undefined) return null;
  if (item.pullRequest !== null && item.pullRequest.state !== "closed") return null;
  if ("commit" in pullRequestRetry(item)) return null;
  const { inspection } = item;
  if (inspection?.state === "cleared") return { offers: "cleared", commit: inspection.commit };
  if (item.hotfix) return { offers: "hotfix", prefix: item.hotfix.prefix };
  const way = inspectionOffer(item);
  const route = uninspectedRoute(item);
  if (route !== null) return { offers: "refused", says: opensByHand(item, route), wayBack: route === "kept" && "offers" in way ? way.offers : null, noPress: true };
  if ("offers" in way) return { offers: "refused", says: whyNot(item), wayBack: way.offers };
  const ends = wayElsewhere(item, way.refused);
  return { offers: "refused", says: ends === null ? whyNot(item) : `${whyNot(item)} ${ends}`, wayBack: null };
}

/**
 * How the pull request of a route that takes no inspection opens. On the
 * person's direct route, that nothing is built where the branch is known to
 * hold no build, and otherwise that the pane's agent or the person opens it,
 * or opens a closed one again, and that the check `inspection` does not judge
 * it, since no record of the work item stands for the check to read. On a
 * route that keeps records, `NO_RECORDS` where the head has no place for
 * them, and otherwise that one opened by hand fails that check, which holds
 * once a routing at the head declares the work item, as the review alone has
 * none before its chain's first start, and that "Route…" gives another route.
 */
function opensByHand({ built, noRecords, pullRequest }: Pick<WorkItem, "pullRequest"> & Partial<Pick<WorkItem, "built" | "noRecords">>, route: UninspectedRoute): string {
  const says = "The work item's route takes no inspection, so Owlery opens no pull request on it.";
  if (route === "direct") {
    if (built === false) return `${says} Nothing is built on the branch, so there is nothing to open one for.`;
    const opens = pullRequest === null ? "open it" : `reopen #${String(pullRequest.number)}, or open another,`;
    return `${says} The pane's agent or you ${opens} with \`gh\` or on GitHub, and Owlery shows it here once it is open from a branch of the same name in this repository. The check \`inspection\` does not judge it.`;
  }
  if (noRecords === true) return `${says} ${NO_RECORDS}`;
  return `${says} One you ${pullRequest === null ? "open" : "reopen or open"} by hand fails the check \`inspection\` where the branch holds the work item's records. "Route…" in the work item's menu gives the work item a route that takes an inspection.`;
}

/** What the refusal ends with where the work item's route takes an inspection and it offers no start of its chain, whose sentence is `refused`: where the way to an inspection stands, or null where a crafter's build is owed, which the pane's chain does not hand out. */
function wayElsewhere({ built, chain, noRecords, roles }: Pick<WorkItem, "chain"> & Partial<Pick<WorkItem, "built" | "noRecords" | "roles">>, refused: string): string | null {
  if (noRecords === true) return NO_RECORDS;
  const chainGoes = chain?.state === "running" || chain?.state === "parked" || (chain?.state === "rested" && chain.waits !== undefined);
  if (chainGoes) return refused;
  return roles?.implementation === "crafter" && built !== true ? null : PANE_TAKES_IT;
}

/** Why the head opens no pull request, as the records at the head say it. */
function whyNot({ inspection, commitMarks = [] }: Pick<WorkItem, "inspection" | "commitMarks">): string {
  if (inspection?.state === "lapsed") {
    const lapse = commitMarks.find((mark) => mark.by === "lapse");
    const at = lapse === undefined ? "" : ` at \`${short(lapse.commit)}\``;
    return [`The inspection cleared at \`${short(inspection.commit)}\` lapsed${at}, so the pull request does not open.`, inspection.why].filter((part) => part !== null).join(" ");
  }
  const verdict = commitMarks.find((mark) => mark.by === "verdict");
  if (verdict?.by === "verdict" && verdict.is !== "cleared") return `The newest verdict, \`${verdict.is}\` at \`${short(verdict.commit)}\`, clears nothing, so the pull request does not open.`;
  return "The head commit holds no inspection, so the pull request does not open.";
}
