// A release of a repository, as the daemon keeps it in `releases.json` of
// its run folder (`daemon/releases.ts`) and its clients read it, the
// messages of the dialog "Open a release" (issue #919, `frame/design.md` H1
// and H3), the integration branch a release opens on (issue #1672, H1), and
// the names a release's planned number gives its milestone and its tag
// (`docs/roadmap.md` *Releases and the tracker*).
import type { ListedIssue } from "./protocol-github";
import type { Proposal } from "./protocol-release-proposal";
import type { RouteChoice } from "./protocol-route";
import type { SetupCommandFrom } from "./protocol-work-item";

/** The states a release is given: `opening` from the press until its last step held, `open` after it, `closing` from the moment its close opens or takes the pull request into the default branch, and `closed` once that pull request has merged and the remote holds the release's tag on the merge commit. Nothing moves a release back (issue #1107, `frame/design.md` H1). */
export type ReleaseState = "opening" | "open" | "closing" | "closed";

/** The states this build gives a release. A release a later build kept in another state is listed with it and offers no control. */
export const RELEASE_STATES: readonly ReleaseState[] = ["opening", "open", "closing", "closed"];

/** The states a close gives a release, which only a close moves it to. */
export type CloseState = "closing" | "closed";

/** The steps of an opening, in the order they run: the fetch of the remote's default branch, the push of the release branch, the take or the make of the milestone, the move of the picked issues into it, and the hand-over of the issues. */
export type OpeningStep = "fetch" | "push" | "milestone" | "issues" | "hand-over";

/** The steps of an opening in the order they run. */
export const OPENING_STEPS: readonly OpeningStep[] = ["fetch", "push", "milestone", "issues", "hand-over"];

/** A person's answer of the opening: who acts, the person or Owlery, the words of the option the dialog showed, and the daemon's clock at the press in milliseconds. */
export interface Answer {
  by: "person" | "owlery";
  words: string;
  at: number;
}

/** The answers of an opening: the route every work item of the hand-over takes, whether Owlery merges each cleared work item into the release branch, which is `owlery` exactly where the route's destination is `merge`, and who merges the release into the default branch and tags it, which grants nothing by itself. */
export interface ReleaseAnswers {
  route: RouteChoice;
  workItemMerges: Answer;
  releaseMerge: Answer;
}

/** The milestone a release took or made on GitHub: its number, its title, which is the one GitHub held at the close's last rename or read of it once the release took another number than its planned one (`daemon/daemon-release-number.ts#ReleaseNumberSubject.rename`, #1673's H1), its address, whether the daemon made it, and, for a milestone the opening took as it stood, the description a person wrote on it, as the opening read it before adding its paragraph (`daemon/release-opening.ts#takenDescription`, #1250), or null for a milestone the daemon made and for a release an earlier build kept without it. */
export interface ReleaseMilestone {
  number: number;
  title: string;
  url: string;
  made: boolean;
  description: string | null;
}

/** Why an opening stopped: the step that did not hold, and one sentence of why. */
export interface OpeningStop {
  step: OpeningStep;
  says: string;
}

/**
 * What a release's close stopped for that only the person ends, where they
 * gave Owlery the release's merge (H3 of #2016): GitHub did not make the merge
 * Owlery asked for, or its queue let the pull request go (`merge`); a review
 * requests changes (`changes`); a check or a workflow failed or judged nothing,
 * a check the merge needs stays unlisted, or an earlier workflow run or a
 * changed base leaves the merge in doubt (`daemon/merge-runs.ts`) (`check`); the release's pull
 * request, or its settle's, is not one Owlery merges as it stands, such as a
 * draft or one closed without a merge, or, once the close has begun, another
 * pull request is open into the release's branch or no work item of the release
 * is left that is not archived (`held`); the records or the version
 * files wait for something no settle of Owlery's brings, or the person's git
 * could not sign the settle's commits (`settle`); the release's tag stands on
 * another commit, or their git could not sign it (`tag`); or the reads of the close
 * have failed for an hour (`unread`). Its words are `release-stops.ts`'s.
 */
export type ReleaseStopKind = "merge" | "changes" | "check" | "held" | "settle" | "tag" | "unread";

/** A stop of a release's close: its kind, and `at`, which tells it from another of the kind, whatever the close's sentence says at a later read: the head of the pull request, the tip a settle was judged at, the merge commit a tag belongs on, the number of another pull request open into the branch, or, for `unread`, the time of the first failed read counted, in milliseconds. */
export interface ReleaseStop {
  is: ReleaseStopKind;
  at: string;
}

/**
 * A release's close as `releases.json` keeps it (issue #1107, `frame/design.md`
 * H1): the release's pull request into the default branch, once the close
 * opened or took it, or null; its merge commit's full id, once the close read
 * the pull request merged, or null; whether the remote holds the release's tag
 * on that commit; the one sentence of what the close waits for or why it
 * stopped, or null where nothing holds it; the daemon's clock at the last
 * read, in milliseconds; `holdsSince`, since when the release holds the
 * merges a person gave Owlery into its branch (issue #1739, `frame/design.md`
 * H1): the daemon's clock in milliseconds when the hold began, null where a
 * read lifted it, as where a person stopped the close by closing the settle's
 * or the release's pull request, or where no work item of the release was left
 * that is not archived, or absent where the close wrote neither, as in a close
 * an earlier build kept; and `liftedBy`, which pull request, read closed
 * without a merge, lifted the hold last, the settle's of the branch's tip or
 * the release's own, or absent where the hold stands or neither of the two
 * lifted it; and `heldForPerson`, where only a person's act ends what `says`
 * names, as a merge the person kept or a failed check, read only while the
 * release holds, since before that it also stands on work Owlery may merge
 * itself, or absent where a later read may end it, and in a close an earlier build kept;
 * and `stops`, which stop of the person's `says` names, only where the person
 * gave Owlery the release's merge and the close stopped for them, and never
 * beside a wait that work still to merge, a run or Owlery itself ends; and
 * `unsettled`, where the release's branch holds records or a version still to
 * settle beside the release's pull request, as where work merged into it after
 * that one opened (#1004): `holds` where `says` is of that settle, or of what
 * comes before it, and `stands` where the close
 * goes on without it, as while the person's own merge is all it waits for, or
 * once the pull request was closed or has merged; absent where a read found
 * nothing left, and in a close an earlier build kept. Whether the release holds is `daemon/release-hold.ts#holds`'s.
 */
export interface ReleaseClose {
  pullRequest: { number: number; url: string } | null;
  mergeCommit: string | null;
  tagged: boolean;
  says: string | null;
  readAt: number;
  holdsSince?: number | null;
  liftedBy?: "settle" | "release";
  heldForPerson?: true;
  stops?: ReleaseStop;
  unsettled?: "holds" | "stands";
}

/**
 * A release as the daemon keeps it (`frame/design.md` H1 of #919): its id,
 * which only rises; its repository's id in `repositories.json`; its number
 * (`isReleaseVersion`): the planned one the person typed at the opening,
 * which names its milestone alone (#1672's H2), until its close takes the
 * release's own number (`numberTaken`, #1673's H1), or the person gives one
 * (issue #1699's H1), and that number from then on, which the settle's
 * branch, the title of the release's pull request and its tag carry; its branch, the
 * integration branch for a release this build opens (`INTEGRATION_BRANCH`)
 * and `release/v<version>` for one an earlier build opened, which keeps it;
 * the remote's name; the default branch's name at the opening; the commit the
 * branch was cut from, or null where the branch already stood or before the
 * push held; the milestone, or null until that step held; the picked issues'
 * numbers in the person's order; the one of them whose pull request moves
 * the version; the order the person gave for the milestone's description;
 * the answers; the hand-over's request, or null until the hand-over; its
 * state, one of `RELEASE_STATES` or a state a later build gave it; why its
 * opening stopped, or null; the daemon's clock at the press; and its close,
 * or null until the daemon first reads it, as a file that holds none reads;
 * and the daemon's proposal its press carried, as the press carried it, or
 * null where the press carried none, as a file that holds none, or one that
 * does not read, reads (issue #1677, `frame/design.md` H2); and the number
 * its close took (`TakenNumber`), or null until the close took one, as a
 * file that holds none, or one that does not read, reads (issue #1673,
 * `frame/design.md` H1), and which the person's word on the number may have
 * changed (`TakenNumber`, issue #1699's H1).
 * No field names the work items of a release: which release a work item
 * belongs to is read from its base branch and the time it was made
 * (`release-members.ts#releaseOfWorkItem`, #1672's H3).
 */
export interface Release {
  id: number;
  repositoryId: number;
  version: string;
  branch: string;
  remote: string;
  defaultBranch: string;
  cutFrom: string | null;
  milestone: ReleaseMilestone | null;
  issues: number[];
  versionMove: number;
  order: string;
  answers: ReleaseAnswers;
  request: number | null;
  state: string;
  stopped: OpeningStop | null;
  openedAt: number;
  close: ReleaseClose | null;
  proposal: Proposal | null;
  numberTaken: TakenNumber | null;
}

/**
 * The number a release took at its close (issue #1673, `frame/design.md`
 * H1, and issue #1699's H1): `planned`, the version it held before the step,
 * or before a word given before the step; `proposed`, the version the
 * orchestrator's answer gave, or null where no answer was read; `grounds`,
 * the one line of grounds of that answer, or null where the release kept
 * its planned number with no answer read; `says`, the one sentence of why
 * the orchestrator gave no number (N7, N9), or null; `word`, the daemon's
 * clock in milliseconds at the person's word on the number, or null while
 * the person gave none; `milestoneSays`, the one sentence of why the
 * release's milestone kept its title (M5), or null; and `at`, the daemon's
 * clock at the step, or at a word given before it, in milliseconds. From the
 * step on, the release's `version` is the number it took, which is
 * `planned` where the release kept it, and from the person's word on, the
 * number the person gave. An entry an earlier build wrote holds no
 * `proposed`, no `word` and no `milestoneSays`
 * (`daemon/releases.ts#releaseOf`, issue #1699's E1). `earlier` is true for
 * an entry whose `numberTaken` holds no key `word`, which only release
 * 0.15.0 wrote: that build went on from the number to the settle in the same
 * read, so its release takes no word and its close does not wait for one
 * (issue #1777's H1 and H3); this build's entries carry no such field, and a
 * window of an earlier build reads past it.
 */
export interface TakenNumber {
  planned: string;
  proposed: string | null;
  grounds: string | null;
  says: string | null;
  word: number | null;
  milestoneSays: string | null;
  at: number;
  earlier?: true;
}

/** An issue of a release's milestone as the daemon read it from GitHub (#1238, `frame/design.md` H1): its number, its title and its address. */
export interface MilestoneIssue {
  number: number;
  title: string;
  url: string;
}

/** What the last read of a release's milestone that succeeded gave (#1238, `frame/design.md` H1 and H2): its open issues and its closed ones, each by rising number, whether the answer held as many entries as the read asks for, so that more may stand on GitHub, and the daemon's clock at that read in milliseconds. */
export interface MilestoneReading {
  open: MilestoneIssue[];
  closed: MilestoneIssue[];
  cut: boolean;
  readAt: number;
}

/**
 * A release as the messages `ready` and `inbox` carry it: as the daemon keeps
 * it, with its repository's folder, or null where the daemon keeps no
 * repository of its `repositoryId`, a release that then offers no control.
 * While a window is connected the daemon reads the milestone of each release
 * that reads `open` and holds one (`daemon/daemon-release-milestones.ts`), and
 * the release carries what it read (#1238, `frame/design.md` H1):
 * `milestoneIssues`, the last read that succeeded, and `milestoneFailure`,
 * the one sentence of the latest read where it failed, with no full stop at
 * its end. Both are absent before the first read of the release ends, for a
 * release the daemon does not read, and from a daemon whose options do not
 * turn the read on or of an earlier build. Neither is kept in `releases.json`.
 */
export type ListedRelease = Release & { repo: string | null; milestoneIssues?: MilestoneReading; milestoneFailure?: string };

/** A milestone of a repository as the dialog lists it: its number, its title, its description, which is empty where GitHub holds none, its count of open issues, and its address. */
export interface Milestone {
  number: number;
  title: string;
  description: string;
  openIssues: number;
  url: string;
}

/** A client asks for the open milestones of the repository `repo` is inside. `for` names the board where it asks, and is absent where the dialog "Open a release" does. */
export interface ListMilestones {
  type: "listMilestones";
  requestId: number;
  repo: string;
  for?: "board";
}

/** The daemon's answer: the open milestones, and whether the list holds as many as the daemon asked for, so that more may stand on GitHub. */
export interface Milestones {
  type: "milestones";
  requestId: number;
  milestones: Milestone[];
  cut: boolean;
}

/** A client asks for the open issues of the milestone of that number. */
export interface ListMilestoneIssues {
  type: "listMilestoneIssues";
  requestId: number;
  repo: string;
  milestone: number;
}

/** The daemon's answer: the milestone's open issues, each as the "New work item" form's list carries one, and whether the list holds as many as the daemon asked for. */
export interface MilestoneIssues {
  type: "milestoneIssues";
  requestId: number;
  milestone: number;
  issues: ListedIssue[];
  cut: boolean;
}

/** A client asks for every issue of the milestone of that number, open and closed, as the board draws them (#1004). */
export interface ReadMilestone {
  type: "readMilestone";
  requestId: number;
  repo: string;
  milestone: number;
}

/** The daemon's answer: the milestone's issues as it read them from GitHub for this ask. */
export interface MilestoneRead {
  type: "milestoneRead";
  requestId: number;
  milestone: number;
  issues: MilestoneReading;
}

/** A client asks what an opening of the version in the repository would take and make. */
export interface PlanRelease {
  type: "planRelease";
  requestId: number;
  repo: string;
  version: string;
}

/** The daemon's answer: the version, the branch the opening takes, which is the integration branch but where a release of that version whose opening stopped keeps another, the milestone's title the version gives, the remote and the default branch, whether a merge of each work item into the branch is offered, whether the branch and the milestone already stand, and the setup as a creation's plan gives it. */
export interface ReleasePlan {
  type: "releasePlan";
  requestId: number;
  version: string;
  branch: string;
  milestoneTitle: string;
  remote: string | null;
  defaultBranch: string | null;
  mergeOffered: boolean;
  branchStands: boolean;
  milestoneStands: boolean;
  setupCommand: string | null;
  setupCommandFrom?: SetupCommandFrom;
  includes: boolean;
}

/** A person's press that opens a release: the version, the picked issues in their order, the one whose pull request moves the version, the order for the milestone's description, the route, who merges the release, the words of the two answers as the dialog showed them, the setup command as the dialog showed it, as a creation names it, and the daemon's proposal the dialog holds, as it arrived whatever the person changed since, or none (issue #1677, `frame/design.md` H1). A window of an earlier build sends no proposal, and a daemon of an earlier build reads past one. */
export interface OpenRelease {
  type: "openRelease";
  requestId: number;
  repo: string;
  version: string;
  issues: number[];
  versionMove: number;
  order: string;
  route: RouteChoice;
  releaseMerge: "person" | "owlery";
  words: { workItemMerges: string; releaseMerge: string };
  setupCommand?: string | null;
  proposal?: Proposal | null;
}

/**
 * A person's answer again, in the dialog "Open a release", on who merges the
 * release of that id into the default branch and tags it, where the release
 * reads `open` or `closing` and its answer gave Owlery that merge under words
 * that do not grant it (`releaseMergeOf` reads `asked`): who merges, and the
 * words of the option the dialog showed (`releaseMergeWords`). The daemon
 * answers with the lists that carry the release, and with an `error` that
 * holds its sentence where the release asks no answer. A daemon of an
 * earlier build answers with an `error` that carries `unknown`.
 */
export interface AnswerReleaseMerge {
  type: "answerReleaseMerge";
  requestId: number;
  release: number;
  releaseMerge: "person" | "owlery";
  words: string;
}

/**
 * A person's word on the number of the release of that id (issue #1699,
 * `frame/design.md` H2): `version`, the number as the person typed it,
 * without its white space at either end. The daemon answers a word it takes
 * with the lists that carry the release, and every other with an `error` of
 * that `requestId` that holds one sentence. A daemon of an earlier build
 * answers with an `error` that carries `unknown`.
 */
export interface AnswerReleaseNumber {
  type: "answerReleaseNumber";
  requestId: number;
  release: number;
  version: string;
}

/** A person's press that continues the opening of the release of that id, with the setup command as the dialog showed it. */
export interface ContinueRelease {
  type: "continueRelease";
  requestId: number;
  release: number;
  setupCommand?: string | null;
}

/**
 * A person's press that hands over issues of the milestone of the open
 * release of that id (#1238, `frame/design.md` H4): the issues' numbers in
 * the order they are handed over, and the setup command as the window showed
 * it, as a creation names it. The daemon adds each issue's line to the
 * milestone's description, hands the issues over from the release branch as
 * one request and keeps them with the release, and answers with the lists and
 * then `done`, or with an `error` that holds one sentence. A daemon of an
 * earlier build answers with an `error` that carries `unknown`.
 */
export interface TakeOnIssues {
  type: "takeOnIssues";
  requestId: number;
  release: number;
  issues: number[];
  setupCommand?: string | null;
}

/** The daemon's answer to an `openRelease` or a `continueRelease` once the release of that id reads `open`, after the lists that carry it. */
export interface ReleaseOpened {
  type: "releaseOpened";
  requestId: number;
  release: number;
}

/**
 * Whether a text is a version a release can be opened for: it starts with
 * a digit, holds only ASCII letters, digits, `.` and `-`, holds no `..`, and
 * ends with neither `.`, `-` nor `.lock`, which git refuses at the end of a
 * branch's or a tag's name.
 */
export function isReleaseVersion(text: string): boolean {
  return /^[0-9][A-Za-z0-9.-]*$/u.test(text) && !text.includes("..") && !/[.-]$/u.test(text) && !text.endsWith(".lock");
}

/**
 * The integration branch a release opens on, in every repository: its name
 * carries no number, so releases follow each other on it (issue #1672,
 * `frame/design.md` H1). The opening cuts it from the remote's default
 * branch where the remote holds none, and takes it as it stands otherwise.
 */
export const INTEGRATION_BRANCH = "release/next";

/** The tag a release of the version is tagged with, which the remote holds once the release was made: `v<version>`. */
export function releaseTag(version: string): string {
  return `v${version}`;
}

/**
 * The words of each answer on who merges the release into the default branch
 * `into` and tags it, as the dialog "Open a release" shows them and the
 * release keeps them with the answer. Owlery's grants the merge of the
 * release's pull request and its tag in the release's close (issue #1107,
 * `frame/design.md` A14). They name the conditions of the merge and not each
 * state that lets it go: the inspection has passed, no other check has failed
 * or is still running, and a check GitHub skipped lets the merge go (issue
 * #1395, `frame/design.md` H1). A change of these words keeps the earlier ones
 * among `grantingWords`.
 */
export function releaseMergeWords(by: "person" | "owlery", into: string): string {
  return by === "person" ? `I merge it into ${into} and tag it` : `Owlery merges it into ${into} and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go`;
}

/**
 * Each wording of Owlery's answer that granted the release's merge, for the
 * default branch `into`: the words of releases 0.9.0 and 0.10.0 first, which
 * said that every check must pass though the merge went ahead over a check
 * GitHub skipped, then the words `releaseMergeWords` gives now (issue #1395,
 * `frame/design.md` H2). The words from before release 0.9.0 granted no close
 * and are not among them.
 */
export function grantingWords(into: string): string[] {
  return [`Owlery merges it into ${into} and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them`, releaseMergeWords("owlery", into)];
}

/**
 * Who merges the release into its default branch and tags it, as its close
 * reads the answer it keeps: `owlery` where the answer gave Owlery the merge
 * with one of the words that granted it for that branch (`grantingWords`);
 * `asked` where it gave Owlery the merge under other words, as an earlier
 * build's answer that said Owlery closes no release, so the close leaves the
 * merge and the tag to the person and the dialog asks the answer again; and
 * `person` where the person kept them.
 */
export function releaseMergeOf(release: Pick<Release, "answers" | "defaultBranch">): "person" | "owlery" | "asked" {
  const { by, words } = release.answers.releaseMerge;
  if (by === "person") return "person";
  return grantingWords(release.defaultBranch).includes(words) ? "owlery" : "asked";
}

/**
 * Whether the release waits for the person's word on its number (issue
 * #1699, `frame/design.md` H3, and issue #1777's H3): it reads `open`, holds
 * a `numberTaken` that is not of release 0.15.0 (`TakenNumber.earlier`) and
 * whose `word` is null, and its answer on who merges it is not Owlery's
 * (`releaseMergeOf`), so the person merges and tags it. The close of such a
 * release goes no further than its number until the word comes or the
 * person answers again that Owlery merges it. A release whose number release
 * 0.15.0 took waits for none, since its settle's branch, its pull request
 * and its commit already carry that number.
 */
export function waitsForWord(release: Pick<Release, "state" | "numberTaken" | "answers" | "defaultBranch">): boolean {
  return release.state === "open" && release.numberTaken !== null && release.numberTaken.earlier !== true && release.numberTaken.word === null && releaseMergeOf(release) !== "owlery";
}

/** Whether the release takes the person's word on its number (issue #1699, `frame/design.md` H3): it reads `open` and holds no `numberTaken`, so the word is the number it takes, or it waits for the word (`waitsForWord`). */
export function takesWord(release: Pick<Release, "state" | "numberTaken" | "answers" | "defaultBranch">): boolean {
  return release.state === "open" && (release.numberTaken === null || waitsForWord(release));
}

/** The title of a release's milestone: `release: <version>`. */
export function releaseMilestoneTitle(version: string): string {
  return `release: ${version}`;
}

/**
 * Whether the base branch `baseBranch` names the branch `branch`: read
 * without a remote's name, it is that branch, and a base that names the
 * branch itself, as a local branch, does too. A null base names none. It is
 * one condition of a work item's release, whose rule reads the time the work
 * item was made as well (`release-members.ts#releaseOfWorkItem`, #1672's
 * H3), since releases follow each other on one branch.
 */
export function ofRelease(baseBranch: string | null, branch: string): boolean {
  return baseBranch !== null && (baseBranch === branch || baseBranch.slice(baseBranch.indexOf("/") + 1) === branch);
}

/** Whether two work items share a base: both name one, and the two read the same without a remote's name, as `ofRelease` reads a base. */
export function sameBase(one: string | null, other: string | null): boolean {
  return one !== null && other !== null && (ofRelease(one, other) || ofRelease(other, one));
}
