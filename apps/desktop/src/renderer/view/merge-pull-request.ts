// The words and the values of the merge button in a work item's view, after
// its pull request section's rows: "Merge" at a cleared head whose pull
// request's head is its stored `pushed` and the branch's head, or on a hotfix
// branch whose head is the pull request's head, with how many pull requests
// merged that way, disabled with why where the merge is not offered, a cleared
// head whose pull request stage stopped, whose head on GitHub is not its stored
// `pushed` and a branch whose head is not the pull request's head on GitHub
// among them, and "Archive" once the pull request
// merged (`../../shared/merge-offer.ts#mergeOffer`), with what GitHub says of
// the merge, the check `inspection` that failed at a cleared head, and the
// daemon's refusal of a press. Like every module of this
// folder, it draws nothing: `../merge-pull-request.ts` draws it.
import { authorsSaid, changesRequested } from "../../shared/changes-requested";
import { type GitHubSays, mergeOffer } from "../../shared/merge-offer";
import type { WorkItem } from "../../shared/protocol-work-item";
import { uninspectedRoute } from "../../shared/uninspected-route";
import { pullRequestOf } from "../../shared/work-item-reads";
import { mergeApartSays } from "../../shared/inspection-apart";
import { counted } from "./words";

/** What the button does at a press: merge the pull request, or open the archive as the work item's menu's "Archive" does. */
export type MergeAct = "merge" | "archive";

/** The button and its sentences, as `../merge-pull-request.ts` draws them. */
export interface MergeShown {
  act: MergeAct;
  /** The button's words. */
  label: string;
  disabled: boolean;
  /** The sentence above the button: what a press does, with what GitHub says of the merge, or why the merge is not offered. */
  says: string;
  /** The daemon's refusal of the last press, or empty. */
  refused: string;
  /** Whether the place of the way back stands beside the button: where the merge is refused or offered on a hotfix branch, but on the person's direct route, where the daemon refuses a start of the chain, so #66's control stands there where the work item offers a start of its chain. */
  wayBack: boolean;
}

/** What the press is doing: whether the daemon has not answered a press yet, and its last refusal, or null. */
export interface MergePress {
  pressing: boolean;
  refusal: string | null;
}

/** The sentence of what GitHub says of the merge, naming the base where the pull request names one, or empty where GitHub says nothing of it. */
export function githubSentence(github: GitHubSays, base: string | undefined): string {
  const named = base ?? "the base";
  if (github === "conflict") return `GitHub reports a conflict with ${named}.`;
  if (github === "blocked") return `GitHub reports that the rules of ${named} block the merge.`;
  if (github === "behind") return `GitHub reports that the head is out of date with ${named}.`;
  return "";
}

/** The sentence of the requests for changes the press merges over, `authors` being those whose request stands (`changes-requested.ts#changesRequested`), oldest first, or empty where none stands. */
function mergesOverSays(authors: readonly (string | null)[]): string {
  return authors.length === 0 ? "" : `It merges over the changes ${authorsSaid(authors)} requested.`;
}

/** How many pull requests merged from Owlery on a hotfix branch without a cleared inspection in the repository, as the hotfix sentence ends. */
export function hotfixMergedSays(count: number): string {
  if (count === 0) return "No pull request has merged that way in this repository yet.";
  return count === 1 ? "1 pull request has merged that way in this repository." : `${String(count)} pull requests have merged that way in this repository.`;
}

/** What the section says of a merged pull request, `number` as it is said, `#13`: that it merged, and where the branch goes on past it (`WorkItem.sinceMerge`), how many commits the pull request does not hold and what takes them on, or that Owlery cannot tell. */
function mergedSays(number: string, since: WorkItem["sinceMerge"]): string {
  const merged = `Pull request ${number} merged.`;
  if (since === undefined) return merged;
  if (since.commits === null) return `${merged} This clone does not hold the commit that merged, so Owlery cannot tell whether the branch goes on.`;
  return `${merged} It does not hold ${counted(since.commits, "commit", "commits")} of the branch, which a new work item takes on.`;
}

/**
 * The button of a work item's view, or null where the merge offers nothing.
 * At a cleared head whose chain does not stand stopped where its pull request
 * stage failed, whose pull request's head on GitHub is its stored `pushed`,
 * the commit Owlery last sent with the body, and is the branch's head, and
 * whose named check passed there where the base names one, it reads "Merge",
 * and its sentence says that it merges the pull request into its base, where the stored pull request names one,
 * through the person's `gh`, then, where GitHub's check `inspection` failed at
 * that head, that it failed, with its title (`inspection-apart.ts#mergeApartSays`),
 * then what GitHub says of the merge. The button stays pressable over that
 * check too: the press is the person's own merge, and GitHub refuses it where
 * the base's rules require the check. On a hotfix
 * branch without a cleared inspection the sentence says that it merges
 * without one because of the branch's prefix where the pull request's head is
 * the branch's head, and how many pull requests
 * merged that way in the repository, `hotfixMerges` being the repository's
 * count (`Repository.hotfixMerges`, 0 where the daemon sends none). Where a
 * review of a login requests changes that nobody dismissed and no later
 * review of that login approves (`changes-requested.ts#changesRequested`,
 * over the review events the pull request stores), the sentence ends with
 * the logins whose request stands (`mergesOverSays`), and the button stays
 * pressable, since the press is the person's own merge. While a
 * press waits for the daemon it reads "Merging…", disabled. Where the merge
 * is not offered it reads "Merge", disabled, and its sentence is why. Once
 * the pull request merged it reads "Archive", and its sentence says that the
 * pull request merged and what the branch holds past it (`mergedSays`). The daemon's refusal of the last press stands under it.
 * The place of the way back stands beside a refused button and a hotfix
 * branch's, and not beside a cleared head's nor the archive, nor on the
 * person's direct route, where the daemon refuses a start of the chain.
 */
export function mergeShown(workItem: WorkItem, press: MergePress, hotfixMerges = 0): MergeShown | null {
  const pullRequest = pullRequestOf(workItem);
  const offer = mergeOffer(workItem);
  if (offer === null || pullRequest === null) return null;
  const refused = press.refusal ?? "";
  const starts = uninspectedRoute(workItem) !== "direct";
  const number = `#${String(pullRequest.number)}`;
  if (offer.is === "archive") return { act: "archive", label: "Archive", disabled: false, says: mergedSays(number, workItem.sinceMerge), refused: "", wayBack: false };
  if (offer.is === "refused") return { act: "merge", label: "Merge", disabled: true, says: offer.why, refused, wayBack: starts };
  const into = pullRequest.base === undefined ? "" : ` into ${pullRequest.base}`;
  const github = githubSentence(offer.github, pullRequest.base);
  const how = offer.is === "hotfix" ? ` without a cleared inspection, since the branch's name starts with the hotfix prefix \`${offer.prefix}\`. ${hotfixMergedSays(hotfixMerges)}` : ", at the head where the inspection is cleared.";
  const over = mergesOverSays(changesRequested(pullRequest.comments ?? []));
  const merges = `Merges pull request ${number}${into} through your gh${how}`;
  const says = [merges, mergeApartSays(workItem) ?? "", github, over].filter((sentence) => sentence !== "").join(" ");
  return { act: "merge", label: press.pressing ? "Merging…" : "Merge", disabled: press.pressing, says, refused, wayBack: offer.is === "hotfix" && starts };
}
