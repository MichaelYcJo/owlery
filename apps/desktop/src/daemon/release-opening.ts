// The decisions of a release's opening that read no git, no `gh` and no
// store (issue #919, `frame/design.md` A4, A7, A8 and H4): whether the
// person's input opens a release, whether a merge of each work item into the
// release branch is offered, whether what already stands refuses the
// version, which release of the repository holds the integration branch and
// the sentence that refuses another opening while it does (issue #1672, O4
// to O6), the answers as the release keeps them, the paragraph the
// milestone's description gains, which picked issues the opening moves
// into the milestone, and the sentences a release's work item reads in its
// routing and in its frame stage's prompt (#919's H5 and H6, #1672's H5), the
// order the person gave the release among them (#1250). The paragraph holds
// the sentences of the proposal the release keeps, and the input's proposal
// is read, by `release-opening-proposal.ts` (issue #1677). The daemon's
// subject that runs an opening reads the facts these take, and does what
// they decide.
import { INTEGRATION_BRANCH, type OpenRelease, type Release, type ReleaseAnswers, isReleaseVersion, releaseMilestoneTitle, releaseTag } from "../shared/protocol-release";
import { DESTINATION_LABELS, ROUTE_OPTIONS, isRouteChoice, mergesInto } from "../shared/protocol-route";
import { SIGN_SAYS, gainsSign, seenText } from "../shared/unseen-text";
import { dayOf } from "./chain/routing";
import { fenced } from "./issue-record";
import { proposalRefusal, proposalSentences } from "./release-opening-proposal";
import { CONFIG_FILE, VERSION_FILES_KEY } from "./version-files";

/** What an opening's press names, as a client's `openRelease` carries it. */
export type OpeningInput = Pick<OpenRelease, "version" | "issues" | "versionMove" | "order" | "route" | "releaseMerge" | "words" | "proposal">;

/**
 * Whether the dialog offers, and the daemon takes, a merge of each cleared
 * work item into the release's branch `branch` (`docs/aicd.md` *A work
 * item's route*): where the branch is no branch the person merges,
 * `personMerges`, and the default branch is known
 * (`../shared/protocol-route.ts#mergesInto`).
 */
export function mergeOffered(branch: string, personMerges: readonly string[], defaultBranch: string | null): boolean {
  return mergesInto(branch, false, personMerges, defaultBranch);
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
 * not take; a merge of each work item into the integration branch where
 * `mergeOffered` offers none, as the plan's `personMerges` and
 * `defaultBranch` give them; no answer on who merges the release; words of
 * the two answers that are no text; and a proposal that does not read
 * (`release-opening-proposal.ts#proposalRefusal`). The input comes from a
 * client, so each field is read as any value.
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
  if (route.destination === "merge" && !mergeOffered(INTEGRATION_BRANCH, personMerges, defaultBranch)) {
    return defaultBranch === null
      ? `Owlery merges no work item into ${INTEGRATION_BRANCH}, since the repository's default branch is not known: choose to open the pull request or to stop at the branch`
      : `Owlery merges no work item into ${INTEGRATION_BRANCH}, since it is one of the branches you merge: choose to open the pull request or to stop at the branch`;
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

/**
 * The release of the repository `repositoryId` that holds the integration
 * branch (issue #1672, `frame/design.md` O4 to O8), or null where none does:
 * a release of that repository on `INTEGRATION_BRANCH` that is not `closed`,
 * so one that is opening, open, closing, or kept by a later build in another
 * state. A release an earlier build opened on a branch `release/v<version>`
 * holds nothing (O9).
 */
export function holderOf(releases: readonly Release[], repositoryId: number): Release | null {
  return releases.find((release) => release.repositoryId === repositoryId && release.branch === INTEGRATION_BRANCH && release.state !== "closed") ?? null;
}

/**
 * The sentence the dialog's plan and an opening's press are refused with
 * while `holder` holds the integration branch (O4, O5): it names the
 * release's number, its state and its branch, says that a repository holds
 * one release on that branch at a time, and says what ends the hold, which
 * is the continue of its opening and then its close for a release still
 * opening, and its close for any other.
 */
export function heldRefusal(holder: Pick<Release, "version" | "branch" | "state">): string {
  const opening = holder.state === "opening";
  const is = opening ? "is still opening" : holder.state === "open" || holder.state === "closing" ? `is ${holder.state}` : `is kept by a later build of Owlery as ${holder.state}`;
  const ends = opening ? "continue its opening from the list of releases, and open the next release once it has closed" : "open the next release once it has closed";
  return `Release ${holder.version} of this repository ${is} on ${holder.branch}, and a repository holds one release on that branch at a time: ${ends}`;
}

/**
 * The sentence a press of the version of a release whose opening stopped is
 * refused with where it names other issues or answers than that opening
 * holds (O6). It offers the continue, and offers another version only where
 * the release keeps a branch of an earlier build, since a release on the
 * integration branch refuses the opening of another version (`heldRefusal`).
 */
export function stoppedRefusal(held: Pick<Release, "version" | "branch" | "issues">): string {
  const other = held.branch === INTEGRATION_BRANCH ? "" : ", or type another version";
  return `Release ${held.version} of this repository stopped while it opened, and it opens with the issues ${held.issues.map((number) => `#${String(number)}`).join(", ")} and the answers its first press gave: continue it from the list of releases${other}`;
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

/** The sentence that says what the number `version` a person gave at an opening is (#1672's H5, P1 and P2): the number the release is planned to take, which names the milestone alone, and the release takes its number at its close. */
export function plannedSays(version: string): string {
  return `The number ${version} is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.`;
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
 * (`frame/design.md` H4 of #919): `paragraphLead`, then the day of the
 * press, the branch and the default branch with the commit the branch was
 * cut from, or that the branch already stood, that the version is the number
 * the release is planned to take (`plannedSays`, #1672's H5), the picked
 * issues in their order, that the pull request of the issue named for the
 * version's move is the release's first and moves the version as
 * `VERSION_MOVE` states, which names no number the version moves to, the
 * sentences of the proposal the release keeps
 * (`release-opening-proposal.ts#proposalSentences`, issue #1677), none where
 * it keeps none, and the three answers with their words.
 */
export function openingParagraph(release: Release): string {
  const cut = release.cutFrom === null ? `the branch ${release.branch} already stood on ${release.remote}, and was taken as it stood` : `the branch ${release.branch} was cut from ${release.defaultBranch} at ${release.cutFrom}`;
  return [
    paragraphLead(release.version),
    `On ${dayOf(release.openedAt)} ${cut}.`,
    plannedSays(release.version),
    `The issues run in this order: ${release.issues.map(issueOf).join(", ")}.`,
    `The pull request of ${issueOf(release.versionMove)} is the release's first, and moves the version ${VERSION_MOVE}.`,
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
 * commits for the work item of `issue` (`frame/design.md` H5 of #919): the
 * release's planned number and its branch, the day the person opened it in
 * the dialog "Open a release", that the number is a planned one that names
 * the milestone alone (`plannedSays`, #1672's P2), the answer on the merge of
 * each work item and the answer on who merges the release and tags it, each
 * with its words and its day, and that the second grants the work item
 * nothing (A6). The routing of the issue the release names for the version's
 * move says, last, that its pull request is the release's first and moves
 * the version as `VERSION_MOVE` states (`versionMoveSays`).
 */
export function routingSays(release: Release, issue: number): string {
  const { workItemMerges, releaseMerge } = release.answers;
  return [
    `The work item belongs to the release planned as ${release.version}, whose branch is ${release.branch}: the person opened the release on ${dayOf(release.openedAt)} in the dialog "Open a release" of Owlery's window.`,
    plannedSays(release.version),
    `On the merge of each cleared work item into ${release.branch}, the person answered "${workItemMerges.words}" on ${dayOf(workItemMerges.at)}.`,
    `On who merges the release into ${release.defaultBranch} and tags it, the person answered "${releaseMerge.words}" on ${dayOf(releaseMerge.at)}, which grants this work item nothing.`,
    ...(issue === release.versionMove ? [versionMoveSays(release.version)] : []),
  ].join(" ");
}

/**
 * How the release's first pull request moves the version, as its routing,
 * its frame stage's prompt and the milestone's paragraph say it (#1698's
 * `frame/design.md` H6): in each file the key `Version files` of the records
 * root's `config.json` names at the release branch, to the marker
 * `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on
 * the remote, a version older than each number after that tag, which the
 * settle's commit moves (`version-files.ts#owes`), and as the
 * repository's documents give the move where the key names no file. It
 * names no number, since the opening reads no tag and the release takes its
 * number at its close.
 */
export const VERSION_MOVE = `in each file the key \`${VERSION_FILES_KEY}\` of \`${CONFIG_FILE}\` names at the release branch to the marker \`<X>.<Y>.<Z+1>-next\`, where \`v<X>.<Y>.<Z>\` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file`;

/** What the work item of the issue a release names for the version's move is told, in its routing and in its frame stage's prompt (`frame/design.md` H5 and H6 of #919, #1672's H5 and P3): its pull request is the first of the release planned as `version`, and moves the repository's version as `VERSION_MOVE` states, which names no number the version moves to (#1698's H6). */
export function versionMoveSays(version: string): string {
  return `This work item's pull request is the first of the release planned as ${version}, and moves the repository's version ${VERSION_MOVE}.`;
}

/**
 * The paragraph of the frame stage's prompt of each work item of a release
 * that has not closed, whatever its issue and whatever its other state
 * (`daemon-releases.ts#ReleasesSubject.releaseOf`, #1250, `frame/design.md`
 * A1, A2, A4 to A6): that the work item is one of the release's, the order the
 * person gave the release, quoted whole in a fence no line of it closes
 * (`issue-record.ts#fenced`), or that the person gave none where the order is
 * blank, the release's issues in the release's order, and that the order is
 * one more source of the `build-after:` block while a place in it alone holds
 * no build back. Where the release took a milestone that stood on GitHub and
 * keeps a description a person wrote on it that is not blank
 * (`takenDescription`), the paragraph names that milestone by its title and
 * address and quotes the description whole in a fence of its own, beside the
 * order, the title and the description as `shared/unseen-text.ts#seenText`
 * gives them, with `SIGN_SAYS` after them where one gains a sign, a blank
 * order then reading as none given in the dialog, and the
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
  const described = milestone === null || written === null ? [] : [`The release took the milestone "${seenText(milestone.title)}" (${milestone.url}), which stood on GitHub before the release opened, and the person wrote this description on it, which may hold the release's order, quoted whole as the opening read it:`, fenced(seenText(written), "text").slice(0, -1), ...(gainsSign(milestone.title) || gainsSign(written) ? [SIGN_SAYS] : [])];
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
