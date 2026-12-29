// The words of the control in a work item's view that opens its pull request
// (H5 and H7 of #64): what the press offers, read from the work item alone
// (`../../shared/pull-request-offer.ts`), said as one sentence under the
// button, with the repository's count of pull requests opened under the
// hotfix exception, and the daemon's refusal of a press. The page's control
// stands in `../open-pull-request.ts`.
import { pullRequestOffer } from "../../shared/pull-request-offer";
import type { WorkItem } from "../../shared/protocol-work-item";
import { uninspectedRoute } from "../../shared/uninspected-route";

/** The button's label. */
export const OPEN_LABEL = "Open pull request";

/** What the control shows: the button's label, null where it has no button, and whether it takes a press, its sentence, the daemon's refusal of the last press, empty where none stands, and whether the place of the way back stands beside it, where #66's control stands where the work item offers a start of its chain. */
export interface OpenPullRequestWords {
  label: string | null;
  enabled: boolean;
  says: string;
  answer: string;
  wayBack: boolean;
}

/** How many pull requests have opened under the hotfix exception in the repository, as a sentence. */
export function hotfixCountSays(count: number): string {
  if (count === 0) return "No pull request has opened that way in this repository yet.";
  return count === 1 ? "1 pull request has opened that way in this repository." : `${String(count)} pull requests have opened that way in this repository.`;
}

/**
 * The control's words for the work item, `hotfixCount` being its
 * repository's count (`Repository.hotfixPullRequests`), and `press` whether a
 * press of it is under way and the sentence the daemon refused the last one
 * with. Null where the press offers nothing. The button takes a press beside
 * a refusal too, as the daemon reads the head again at the press and
 * says why it refuses, and none while a press is under way. Where the route
 * takes no inspection the refusal has no button, and no answer of an earlier
 * press. The place of the way back stands but on the person's direct route,
 * where the daemon refuses a start of the chain.
 */
export function openPullRequestWords(item: WorkItem, hotfixCount: number, press: { pressing: boolean; answer: string | null }): OpenPullRequestWords | null {
  const offer = pullRequestOffer(item);
  if (offer === null) return null;
  const says =
    offer.offers === "cleared"
      ? `The head commit \`${offer.commit.slice(0, 7)}\` holds a cleared inspection, so the pull request opens with the inspection in its body.`
      : offer.offers === "hotfix"
        ? `The branch's name starts with the hotfix prefix \`${offer.prefix}\`, so the pull request opens without a cleared inspection, and its check \`inspection\` concludes neutral until one is cleared. ${hotfixCountSays(hotfixCount)}`
        : offer.says;
  const wayBack = uninspectedRoute(item) !== "direct";
  if (offer.offers === "refused" && offer.noPress === true) return { label: null, enabled: false, says, answer: "", wayBack };
  return { label: press.pressing ? "Opening…" : OPEN_LABEL, enabled: !press.pressing, says, answer: press.answer ?? "", wayBack };
}
