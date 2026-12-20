// The decisions of a release's opening that read no git, no `gh` and no
// store (issue #919, `frame/design.md` A4, A7, A8 and H4): whether the
// person's input opens a release, whether a merge of each work item into the
// release branch is offered, whether what already stands refuses the
// version, the answers as the release keeps them, the paragraph the
// milestone's description gains, which picked issues the opening moves
// into the milestone, and the sentences a release's work item reads in its
// routing and in its frame stage's prompt (H5, H6), the order the person gave
// the release among them (#1250). The paragraph holds the sentences of the
// proposal the release keeps, and the input's proposal is read, by
// `release-opening-proposal.ts` (issue #1677). The daemon's subject that runs
// an opening reads the facts these take, and does what they decide.
import { type OpenRelease, type Release, type ReleaseAnswers, isReleaseVersion, releaseBranch, releaseMilestoneTitle, releaseTag } from "../shared/protocol-release";
import { DESTINATION_LABELS, ROUTE_OPTIONS, isRouteChoice, mergesInto } from "../shared/protocol-route";
import { dayOf } from "./chain/routing";
import { fenced } from "./issue-record";
import { proposalRefusal, proposalSentences } from "./release-opening-proposal";

/** What an opening's press names, as a client's `openRelease` carries it. */
export type OpeningInput = Pick<OpenRelease, "version" | "issues" | "versionMove" | "order" | "route" | "releaseMerge" | "words" | "proposal">;

/**
 * Whether the dialog offers, and the daemon takes, a merge of each cleared
 * work item into the release's branch (`docs/aicd.md` *A work item's
 * route*): where the branch is no branch the person merges, `personMerges`,
 * and the default branch is known (`../shared/protocol-route.ts#mergesInto`).
 */
export function mergeOffered(version: string, personMerges: readonly string[], defaultBranch: string | null): boolean {
  return mergesInto(releaseBranch(version), false, personMerges, defaultBranch);
}

const isIssueNumber = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 1;

/**
 * The sentence an opening's press is refused with before anything is
 * pushed, written or kept, or null where its input opens a release: no
 * version, or one `../shared/protocol-release.ts#isReleaseVersion` does not
 * read; no issue picked, a number that is no issue's, an issue picked
 * twice, and an issue named for the version's move that is not among the
 * picked; an order that is no text; a route that does not read, and the
 * direct route, which makes no records and which a hand-over of issues does
 * not take; a merge of each work item where `mergeOffered` offers none, as
 * the plan's `personMerges` and `defaultBranch` give them; no answer on who
 * merges the release; words of the two answers that are no text; and a
 * proposal that does not read (`release-opening-proposal.ts#proposalRefusal`).
 * The input comes from a client, so each field is read as any value.
 */
export function inputRefusal(input: OpeningInput, personMerges: readonly string[], defaultBranch: string | null): string | null {
  const { version, issues, versionMove, order, route, releaseMerge, words, proposal } = input as Partial<Record<keyof OpeningInput, unknown>>;
  if (typeof version !== "string" || version === "") return "Type the version of the release";
  if (!isReleaseVersion(version)) return `"${String(version)}" is no version a release opens for: a version starts with a digit, holds only letters, digits, dots and hyphens with no two dots together, and ends with a letter or a digit, and not with ".lock"`;
  if (!Array.isArray(issues) || issues.length === 0) return "Pick one issue at least for the release";
  const wrong = issues.find((number) => !isIssueNumber(number));
  if (wrong !== undefined) return `${JSON.stringify(wrong) ?? "nothing"} is no issue's number: an issue is named by a whole number from 1`;
  const twice = issues.find((number, at) => issues.indexOf(number) !== at) as number | undefined;
  if (twice !== undefined) return `Issue #${String(twice)} is picked twice: pick each issue once`;
  if (!isIssueNumber(versionMove) || !issues.includes(versionMove)) return `The issue whose pull request moves the version${isIssueNumber(versionMove) ? `, #${String(versionMove)},` : ""} is none of the picked issues: name one of them`;
  if (typeof order !== "string") return "The order of the issues for the milestone's description is no text";
  if (!isRouteChoice(route)) return "The route of the release's work items is none the dialog offers: choose it again";
  if (route.route === "direct") return "A release's issues are handed over on a route that keeps records, so the direct route is not one of them";
  if (route.destination === "merge" && !mergeOffered(version, personMerges, defaultBranch)) {
    return defaultBranch === null
      ? `Owlery merges no work item into ${releaseBranch(version)}, since the repository's default branch is not known: choose to open the pull request or to stop at the branch`
      : `Owlery merges no work item into ${releaseBranch(version)}, since it is one of the branches you merge: choose to open the pull request or to stop at the branch`;
  }
  if (releaseMerge !== "person" && releaseMerge !== "owlery") return "Say who merges the release into the default branch and tags it";
  const said = words as Partial<Record<"workItemMerges" | "releaseMerge", unknown>> | null | undefined;
  if (typeof said !== "object" || said === null || typeof said.workItemMerges !== "string" || typeof said.releaseMerge !== "string") return "The words of the two answers did not reach the daemon: open the dialog again";
  return proposalRefusal(proposal);
}

/** What stands for a version before the press, as the daemon reads it: whether the remote holds the release's tag, whether the repository holds a closed milestone of the release's title, and whether the daemon holds an `open` release of that version for the repository. */
export interface Standing {
  tagStands: boolean;
  milestoneClosed: boolean;
  heldOpen: boolean;
}

/** The sentence a press is refused with where what stands refuses the version (`frame/design.md` A8), or null where nothing does. An opening of that version the daemon holds is continued and refused by nothing here. */
export function standingRefusal(version: string, standing: Standing): string | null {
  if (standing.heldOpen) return `Release ${version} of this repository is already open in Owlery`;
  if (standing.tagStands) return `The remote holds the tag ${releaseTag(version)}, so release ${version} was made already: type another version`;
  if (standing.milestoneClosed) return `The repository holds a closed milestone "${releaseMilestoneTitle(version)}": reopen it on GitHub, or type another version`;
  return null;
}

/** The answers a release keeps of a press, each at the daemon's clock `at`: the route, Owlery as the one that merges each work item exactly where the route ends in a merge, and who merges the release. */
export function answersOf(input: Pick<OpeningInput, "route" | "releaseMerge" | "words">, at: number): ReleaseAnswers {
  return {
    route: { route: input.route.route, destination: input.route.destination },
    workItemMerges: { by: input.route.destination === "merge" ? "owlery" : "person", words: input.words.workItemMerges, at },
    releaseMerge: { by: input.releaseMerge, words: input.words.releaseMerge, at },
  };
}

/** The first sentence's opening of the paragraph of the version's release, by which a description that holds the paragraph already is told, whatever day it names. */
export function paragraphLead(version: string): string {
  return `Owlery opened release ${version} from these issues.`;
}

/** An issue's number as the paragraph writes it. */
const issueOf = (number: number): string => `#${String(number)}`;

/** The words of a release's route as the paragraph writes them: the route's words in the form, and where the run of each work item ends. */
function routeWords(release: Release): string {
  const { route, destination } = release.answers.route;
  const named = ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? route;
  const end = destination === null ? null : destination === "merge" ? `Merge into ${release.branch}` : DESTINATION_LABELS[destination];
  return end === null ? named : `${named}, ${end}`;
}

/**
 * The paragraph a release's milestone description gains at its opening
 * (`frame/design.md` H4): `paragraphLead`, then the day of the press, the
 * branch and the default branch with the commit the branch was cut from, or
 * that the branch already stood, the picked issues in their order, the issue
 * whose pull request moves the version, the sentences of the proposal the
 * release keeps (`release-opening-proposal.ts#proposalSentences`), none where
 * it keeps none, and the three answers with their words.
 */
export function openingParagraph(release: Release): string {
  const cut = release.cutFrom === null ? `the branch ${release.branch} already stood on ${release.remote}, and was taken as it stood` : `the branch ${release.branch} was cut from ${release.defaultBranch} at ${release.cutFrom}`;
  return [
    paragraphLead(release.version),
    `On ${dayOf(release.openedAt)} ${cut}.`,
    `The issues run in this order: ${release.issues.map(issueOf).join(", ")}.`,
    `The pull request of ${issueOf(release.versionMove)} moves the version to ${release.version}.`,
    ...proposalSentences(release),
    `Route: ${routeWords(release)}.`,
    `The merge of each cleared work item into ${release.branch}: "${release.answers.workItemMerges.words}".`,
    `Who merges the release into ${release.defaultBranch} and tags it: "${release.answers.releaseMerge.words}".`,
  ].join(" ");
}

/** The description a milestone takes with the release's paragraph: the text as it stands where it holds the paragraph's lead already, the paragraph alone where the text is empty, and otherwise the text, a blank line and the paragraph. A made milestone's text is the person's order, and a taken one's the description it held. */
export function describedWith(text: string, release: Release): string {
  if (text.includes(paragraphLead(release.version))) return text;
  const kept = text.trimEnd();
  return kept === "" ? openingParagraph(release) : `${kept}\n\n${openingParagraph(release)}`;
}

/** The description a person wrote on a milestone the opening of `version` took as it stood (#1250): the text the opening read, as it stands where it holds no paragraph of that version, and otherwise the text before the paragraph's lead, without the white space that ends it, since an opening that stopped after its paragraph was written reads it back at the next press. */
export function takenDescription(text: string, version: string): string {
  const at = text.indexOf(paragraphLead(version));
  return at === -1 ? text : text.slice(0, at).trimEnd();
}

/**
 * The sentences that end *Why this way* of the routing a release's hand-over
 * commits for the work item of `issue` (`frame/design.md` H5): the release's
 * version and branch, the day the person opened it in the dialog "Open a
 * release", the answer on the merge of each work item and the answer on who
 * merges the release and tags it, each with its words and its day, and that
 * the second grants the work item nothing (A6). The routing of the issue the
 * release names for the version's move says, last, that its pull request is
 * the release's first and moves the version (`versionMoveSays`).
 */
export function routingSays(release: Release, issue: number): string {
  const { workItemMerges, releaseMerge } = release.answers;
  return [
    `The work item belongs to release ${release.version}, whose branch is ${release.branch}: the person opened the release on ${dayOf(release.openedAt)} in the dialog "Open a release" of Owlery's window.`,
    `On the merge of each cleared work item into ${release.branch}, the person answered "${workItemMerges.words}" on ${dayOf(workItemMerges.at)}.`,
    `On who merges the release into ${release.defaultBranch} and tags it, the person answered "${releaseMerge.words}" on ${dayOf(releaseMerge.at)}, which grants this work item nothing.`,
    ...(issue === release.versionMove ? [versionMoveSays(release.version)] : []),
  ].join(" ");
}

/** What the work item of the issue a release names for the version's move is told, in its routing and in its frame stage's prompt (`frame/design.md` H5, H6): its pull request is the release's first, and moves the version as the repository's documents give the move. */
export function versionMoveSays(version: string): string {
  return `This work item's pull request is the first of release ${version}, and moves the repository's version to ${version}, as the repository's documents give the move.`;
}

/**
 * The paragraph of the frame stage's prompt of each work item of a release,
 * whatever its issue and whatever the release's state (#1250, `frame/design.md`
 * A1, A2, A4 to A6): that the work item is one of the release's, the order the
 * person gave the release, quoted whole in a fence no line of it closes
 * (`issue-record.ts#fenced`), or that the person gave none where the order is
 * blank, the release's issues in the release's order, and that the order is
 * one more source of the `build-after:` block while a place in it alone holds
 * no build back. Where the release took a milestone that stood on GitHub and
 * keeps a description a person wrote on it that is not blank
 * (`takenDescription`), the paragraph names that milestone by its title and
 * address and quotes the description whole in a fence of its own, beside the
 * order, a blank order then reading as none given in the dialog, and the
 * order's sentence closes the paragraph; a milestone the daemon made, whose
 * description is the order the release keeps, a taken one with no such
 * description, and a taken one whose description holds the release's order
 * and nothing else, its line ends and the white space that opens or ends it
 * aside, are named nowhere. That last is the text the opening wrote on a
 * milestone it made before a step that then failed, which the next press took
 * as standing, or a repeat of the dialog's order. The caller builds it from the release as the
 * daemon keeps it at each frame stage, which makes no call to GitHub, and
 * nothing stores it.
 */
export function releaseOrderSays(release: Pick<Release, "version" | "order" | "issues" | "milestone">): string {
  const issues = `The release's issues, in the release's order: ${release.issues.map(issueOf).join(", ")}.`;
  const { milestone } = release;
  const same = (text: string): string => text.replace(/\r\n?/gu, "\n").trim();
  // A taken description that holds the release's own order and nothing else is the text this opening wrote on a milestone it made before a step that then failed, which the next press took as standing (`daemon-releases.ts`, the `milestone` case), or a repeat of the dialog's order: it is named nowhere, as a made milestone's is.
  const written = milestone !== null && !milestone.made && milestone.description !== null && milestone.description.trim() !== "" && same(milestone.description) !== same(release.order) ? milestone.description : null;
  const described = milestone === null || written === null ? [] : [`The release took the milestone "${milestone.title}" (${milestone.url}), which stood on GitHub before the release opened, and the person wrote this description on it, which may hold the release's order, quoted whole as the opening read it:`, fenced(written, "text").slice(0, -1)];
  const ordered = release.order.trim() !== "";
  const said = ordered
    ? [`This work item is one of release ${release.version}'s, and the person who opened the release gave it this order, quoted whole as the release keeps it:`, fenced(release.order, "text").slice(0, -1)]
    : [`This work item is one of release ${release.version}'s, and the person who opened the release gave it no order${described.length === 0 ? "" : ` in the dialog "Open a release"`}.`];
  const last =
    ordered || described.length > 0
      ? "The order is one more source you judge the `build-after:` block from, since a dependency between the release's issues that no issue states may be written there. An order alone is no prerequisite: the tracks of a release run beside each other, so name an issue of the order only where this work item's build cannot start without its work."
      : "No issue's place in that list holds this work item's build back: name an issue in the `build-after:` block only where this build cannot start without its work.";
  return [...said, ...described, issues, last].join("\n");
}

/** The picked issues the opening moves into the milestone: each that is not among the milestone's issues, in the person's order. */
export function issuesToMove(picked: readonly number[], inMilestone: readonly number[]): number[] {
  const standing = new Set(inMilestone);
  return picked.filter((number) => !standing.has(number));
}
