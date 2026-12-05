// The words and the values of the merge button in a work item's view, at the
// foot of its pull request section: "Merge" at a cleared head, disabled with
// why where the merge is not offered, and "Archive" once the pull request
// merged (`../../shared/merge-offer.ts#mergeOffer`), with what GitHub says of
// the merge and the daemon's refusal of a press. Like every module of this
// folder, it draws nothing: `../merge-pull-request.ts` draws it.
import { type GitHubSays, mergeOffer } from "../../shared/merge-offer";
import type { WorkItem } from "../../shared/protocol-work-item";
import { pullRequestOf } from "../../shared/work-item-reads";

/** What the button does at a press: merge the pull request, or open the archive as the work item's menu's "Archive" does. */
export type MergeAct = "merge" | "archive";

/** The button and its sentences, as `../merge-pull-request.ts` draws them. */
export interface MergeShown {
  act: MergeAct;
  /** The button's words. */
  label: string;
  disabled: boolean;
  /** The sentence beside the button: what a press does, with what GitHub says of the merge, or why the merge is not offered. */
  says: string;
  /** The daemon's refusal of the last press, or empty. */
  refused: string;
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

/**
 * The button of a work item's view, or null where the merge offers nothing.
 * At a cleared head it reads "Merge", and its sentence says that it merges
 * the pull request into its base, where the stored pull request names one,
 * through the person's `gh`, then what GitHub says of the merge; while a
 * press waits for the daemon it reads "Merging…", disabled. Where the merge
 * is not offered it reads "Merge", disabled, and its sentence is why. Once
 * the pull request merged it reads "Archive", and its sentence says that the
 * pull request merged. The daemon's refusal of the last press stands under it.
 */
export function mergeShown(workItem: WorkItem, press: MergePress): MergeShown | null {
  const pullRequest = pullRequestOf(workItem);
  const offer = mergeOffer(workItem);
  if (offer === null || pullRequest === null) return null;
  const refused = press.refusal ?? "";
  const number = `#${String(pullRequest.number)}`;
  if (offer.is === "archive") return { act: "archive", label: "Archive", disabled: false, says: `Pull request ${number} merged.`, refused: "" };
  if (offer.is === "refused") return { act: "merge", label: "Merge", disabled: true, says: offer.why, refused };
  const into = pullRequest.base === undefined ? "" : ` into ${pullRequest.base}`;
  const github = githubSentence(offer.github, pullRequest.base);
  const says = `Merges pull request ${number}${into} through your gh, at the head where the inspection is cleared.${github === "" ? "" : ` ${github}`}`;
  return { act: "merge", label: press.pressing ? "Merging…" : "Merge", disabled: press.pressing, says, refused };
}
