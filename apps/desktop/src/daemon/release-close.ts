// The decisions of a release's close that read no git, no `gh` and no store
// (issue #1107, `frame/design.md` *Scope* item 8, A1 to A4, H3 and H4):
// whether a close is owed and what holds it, the title and the body of the
// release's pull request into the default branch, whether Owlery merges that
// pull request and what the merge waits for, the name and the message of its
// tag, and the sentences of a close that waits. A commit of the release's
// branch reads settled only where each file the key `Version files` names
// there holds the release's number, so the close tags no tree that names
// another version (#1698's `frame/design.md` H5). The daemon's subject that
// runs a close (`daemon-release-close.ts`) reads the facts these take, and
// does what they decide.
import { INSPECTION_CHECK, type PullRequest } from "../shared/protocol-github";
import { type Release, releaseTag } from "../shared/protocol-release";
import type { MergeMethod, MergeReads } from "./chain/pull-request";
import { type ClosingCommit, closingCommitsSays } from "./closing-commits";
import { closingIssues } from "./closing-issues";
import { joinedWithAnd } from "./daemon-text";
import { changesStandSays } from "./merge-reviews";
import { quietText } from "./quiet-text";
import { type CloseWait, type WaitEnds, closeWait } from "./release-close-stops";
import type { UnsettledDirectory } from "./settle";
import type { VersionMove, VersionOwed } from "./version-files";

/** A work item of a release as the close reads it: its issue's number and its branch where it holds them, whether it is archived, and its stored pull request. */
export interface CloseWorkItem {
  issue: number | null;
  branch: string | null;
  archived: boolean;
  pullRequest: { number: number; state: "open" | "merged" | "closed" } | null;
}

/** A pull request into the release's branch that is open on GitHub. */
export interface OpenPullRequest {
  number: number;
  title: string;
}

/** What a close is owed from: the release's branch, the release's number, the work items of the release (`../shared/release-members.ts#membersOf`), the pull requests open into that branch, both without what the release's hold keeps back (`release-hold.ts#heldBack`, #1739's H2), the directories its tip holds that the close waits for (`settle.ts#readSettledAt`), each with why no settle removes it or null where a settle does (`daemon-release-close.ts#withOwnWork`), whether the repository's setting has the daemon start the settle of its releases, that tip, and what the version files owe there against the number (`version-files-git.ts#versionAt`, #1698's `frame/design.md` H5); and `begun`, whether the close has begun, so a pull request of its own may stand open, and nothing its hold keeps back goes on in its place (`daemon-release-close.ts#ReleaseCloseSubject.openClose`). */
export interface CloseFacts {
  branch: string;
  number: string;
  workItems: readonly CloseWorkItem[];
  openPullRequests: readonly OpenPullRequest[];
  unsettled: readonly UnsettledDirectory[];
  settles: boolean;
  tip: string;
  version: VersionOwed;
  begun: boolean;
}

/** What the version files owe at a commit where it holds the close: a move owed, or a refusal of the key or of a file. */
type VersionHolds = Extract<VersionOwed, { is: "moves" | "refused" }>;

/** Whether what the version files owe at a commit holds the close: a move owed or a refusal, and not where no file is named or every named file holds the number. */
const versionHolds = (version: VersionOwed): version is VersionHolds => version.is === "moves" || version.is === "refused";

/** Who ends a version that holds the close where no settle of Owlery's moves it. */
const versionEnds = (version: VersionHolds): WaitEnds => (version.is === "refused" && version.readFailed === true ? "read" : "settle");

/** Whether a close is owed, or what holds it, with the one sentence of it and who ends it, and `othersOpen`, only where it waits for a pull request open into the release's branch that no work item of it holds. */
export type CloseOwed = { owed: true } | ({ owed: false; othersOpen?: true } & CloseWait);

/** A work item by its issue and its branch, as the sentence names it. */
function named({ issue, branch }: CloseWorkItem): string {
  const issued = issue === null ? "a work item with no issue" : `#${String(issue)}`;
  return branch === null ? issued : `${issued} (${branch})`;
}

/** What holds one work item that has not merged. */
function holding({ pullRequest }: CloseWorkItem): string {
  if (pullRequest === null) return "holds no pull request";
  return pullRequest.state === "open" ? `has its pull request #${String(pullRequest.number)} open` : `has its pull request #${String(pullRequest.number)} closed without a merge`;
}

/**
 * Whether the release's close is owed (`frame/design.md` *Scope* item 1):
 * at least one work item of the release is not archived, each that is not
 * archived holds a pull request that reads `merged`, no pull request into the
 * release's branch is open, no directory stands at the branch's tip that
 * the close waits for a settle or the person to remove, and the version files there owe no move and no
 * refusal against the release's number (#1698's `frame/design.md` H5, C1).
 * Where it is not, the sentence says what holds it, and says the first of
 * these that does not hold, in that order: the work, the open pull requests,
 * the settle (`closeSays.settleWaits`), the version
 * (`closeSays.versionWaits`). An archived work item holds nothing. Each is
 * the person's to end (`heldForPerson`), the work among them, since a release
 * that holds leaves out the merges the person gave Owlery, and the mark of one
 * that does not hold is read by nothing (`release-hold.ts#mergeHold`), but
 * where the repository's setting has a settle bring what the close waits for: a
 * directory it removes, or a move of the version files. A read of the version
 * files that git failed is a later read's to end. What stands for the settle or
 * the version and is the person's is the stop `settle` at the tip (H3 of
 * #2016). Once the close has begun (`begun`), an open pull request and a release
 * with no work item left are the stop `held`, since no line of a work item says
 * either: the first at the number of the pull request opened first, so one that
 * comes beside it is no other stop, and the second at the tip. Before that they
 * are none, since no merge of the release stopped there, and the work is none
 * throughout, since each work item says its own hold.
 */
export function closeOwed({ branch, number, workItems, openPullRequests, unsettled, settles, tip, version, begun }: CloseFacts): CloseOwed {
  const waits = (says: string, ends: WaitEnds, at = tip): CloseOwed => ({ owed: false, ...closeWait(says, ends, at) });
  const live = workItems.filter((item) => !item.archived);
  if (live.length === 0) return waits("No work item of this release is left that is not archived, so there is nothing to close.", begun ? "held" : "person");
  const waiting = live.filter((item) => item.pullRequest?.state !== "merged");
  if (waiting.length > 0) return waits(`Waits for the work to merge: ${joinedWithAnd(waiting.map((item) => `${named(item)} ${holding(item)}`))}.`, "person");
  // One that a work item stores merged was merged after the list was read, so a later read finds it gone, and no person is called for it.
  const others = openPullRequests.filter(({ number: open }) => live.every(({ pullRequest }) => pullRequest?.number !== open)).map(({ number: open }) => open);
  if (openPullRequests.length > 0) return { ...waits(`Waits for the pull requests open into \`${branch}\` to merge or close: ${joinedWithAnd(openPullRequests.map(({ number, title }) => `#${String(number)} (${title})`))}.`, begun && others.length > 0 ? "held" : "person", `#${String(Math.min(...others))}`), ...(others.length > 0 ? { othersOpen: true as const } : {}) };
  if (unsettled.length > 0) return waits(closeSays.settleWaits(unsettled, branch, settles), settles && unsettled.some(({ why }) => why === null) ? "itself" : "settle");
  if (versionHolds(version)) return waits(closeSays.versionWaits(version, number, branch), settles && version.is === "moves" ? "itself" : versionEnds(version));
  return { owed: true };
}

/** A pull request merged into the release's branch, with the description its work item wrote and the full id of the commit its merge made on that branch, or null where GitHub names none. */
export interface MergedPullRequest {
  number: number;
  title: string;
  body: string;
  mergeCommit: string | null;
}

/** The title of the release's pull request: `Release <version>`. */
export function pullRequestTitle(version: string): string {
  return `Release ${version}`;
}

/**
 * A text as a code span of Markdown: fenced by one more backtick than the
 * longest run of backticks it holds, with a space inside each fence where it
 * begins or ends with a backtick, so GitHub reads no keyword and no reference
 * inside it.
 */
export function codeSpan(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/gu)].map(([run]) => run.length));
  const fence = "`".repeat(longest + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

/**
 * What a sentence says after what git could not sign (#2065's
 * `frame/design.md` H3): `ended`, why Owlery ended git, where it did; each
 * line git and the signing program printed; and what the person does, with
 * `setting`, the setting that has git sign there, after which Owlery goes on
 * by itself. An hour is the longest wait between two tries
 * (`release-signature-tries.ts`), and a setting turned off waits for none.
 * Git gives a failed signature no code of its own, so the sentence names the
 * key as what is wrong most often, and leaves the rest to git's lines.
 * `offCosts` is what turning the setting off costs there, as a sentence after
 * a space.
 */
export function signatureSays(setting: string, { ended, lines }: { ended: string | null; lines: readonly string[] }, offCosts = ""): string {
  const printed = lines.length === 0 ? "Git printed nothing." : `Git printed: ${lines.map(codeSpan).join(", ")}.`;
  return `${ended === null ? "" : `, since ${ended}`}. ${printed} Put right what git names, such as a locked or missing signing key, and Owlery tries again by itself in about an hour at most. Or turn ${codeSpan(setting)} off for this repository, and Owlery goes on without a signature at its next read.${offCosts}`;
}

/**
 * The body of the release's pull request (`frame/design.md` H3): the
 * paragraph that says who opened it and what it merges, the paragraph
 * `number` of the number the release took at its close where it took one
 * (`release-number.ts#numberParagraph`, #1673's B1 to B3), which may hold a
 * session's error as it stands and is quieted (`quiet-text.ts#quietText`), the heading
 * `## Pull requests of the release` and a line `- #<number> <title>` for each
 * pull request given, the release's own of those merged into its branch
 * (`release-close-github.ts#unreleasedOf`, #1672's H4), in the order they
 * merged, the title as a code span (`codeSpan`), so a title that holds a
 * closing keyword before a reference closes no issue, and, where there is
 * one, the heading `## Issues it closes` and a line `Closes #<number>` for
 * each issue those pull requests' descriptions close (`closing-issues.ts#closingIssues`). The
 * heading of the list stands only where a pull request is given. Last, under
 * `## Commits that close an issue`, stands what `closing-commits.ts#closingCommitsSays`
 * says of `commits`, the commits the release brings to the default branch
 * whose own message closes an issue, or null where they were not read, but
 * for each issue a line `Closes #<number>` names.
 */
export function pullRequestBody(release: Pick<Release, "version" | "branch" | "defaultBranch">, repository: string, merged: readonly Pick<MergedPullRequest, "number" | "title" | "body">[], number: string | null = null, commits: readonly ClosingCommit[] | null = []): string {
  const lines = [`Owlery opened this pull request to close release ${release.version}, merging \`${release.branch}\` into \`${release.defaultBranch}\`.`];
  if (number !== null) lines.push("", quietText(number));
  if (merged.length > 0) lines.push("", "## Pull requests of the release", "", ...merged.map(({ number, title }) => `- #${String(number)} ${codeSpan(title)}`));
  const closes = [...new Set(merged.flatMap(({ body }) => closingIssues(body, repository)))].sort((a, b) => a - b);
  if (closes.length > 0) lines.push("", "## Issues it closes", "", ...closes.map((issue) => `Closes #${String(issue)}`));
  const named = (closing: ClosingCommit["closings"][number]): boolean => closing.repository.toLowerCase() === repository.toLowerCase() && closes.includes(closing.number);
  const says = closingCommitsSays(commits?.map((each) => ({ ...each, closings: each.closings.filter((closing) => !named(closing)) })) ?? null);
  if (says !== null) lines.push("", "## Commits that close an issue", "", says);
  return lines.join("\n");
}

/** The tag the close makes (`frame/design.md` H4): its name `v<version>` and its message `Release <version>`. */
export function releaseTagOf(version: string): { name: string; message: string } {
  return { name: releaseTag(version), message: `Release ${version}` };
}

/** The release's pull request as `github.ts#viewPullRequest` gives it, with what the merge reads of it. */
export type ClosePullRequest = Pick<PullRequest, "number" | "state" | "head" | "checks" | "list" | "inspectionCheck"> & { base: string; draft: boolean; inspected: boolean };

/** What `closeMergeOwed` answers: the merge owed with its method; none, with the sentence of what it waits for and who ends it, and `unlisted`, the check the merge needs that GitHub does not list, only where that holds it, which is a stop once it has stayed unlisted (`merge-holds.ts#UnlistedChecks`); or, where `reads` was not given, that it is owed on every other condition and waits on `MergeReads`, the reviews read among them. */
export type CloseMergeOwed = { owed: true; method: MergeMethod } | ({ owed: false; unlisted?: string } & CloseWait) | { owed: "read" };

/**
 * Whether the close owes Owlery's merge of the release's pull request, which
 * is open, where the person gave Owlery that merge (`frame/design.md` *Scope*
 * item 3, A5): it merges into the release's default branch, it is no draft,
 * no newest run of a check GitHub lists at its head failed or still runs, a
 * neutral or a skipped one letting the merge go, with the check
 * `INSPECTION_CHECK` concluded `SUCCESS` among them (#918's H2, G8), its
 * head holds no directory the close waits for (`unsettled`, H2), and the
 * version files at its head owe no move and no refusal against the release's
 * number `number` (`version`, #1698's `frame/design.md` H5, C2,
 * `closeSays.versionHeld`), so its head reads settled as the close reads
 * the release branch's tip (`closeOwed`). A head
 * whose `INSPECTION_CHECK` reads `passed` and that is still not inspected,
 * as where `github.ts#viewPullRequestUpdated` could not read a status's
 * description, holds with the sentence that Owlery could not read whether
 * the check judged the work. Where all
 * of those hold and `reads` is null, it answers `read`, so the reads of GitHub
 * a merge takes are made only for a merge owed on every other condition.
 * Given `reads`, it owes the merge with the method the repository and the
 * base's rules allow (#918's H1), only where the reviews were read and no
 * request for changes stands among them (#1436's *Scope* item 1,
 * `merge-reviews.ts`), the head holds the base's tip (H4) or lacks only
 * commits of it that change nothing (`base-adds-nothing.ts`, #1696), and every
 * newest run of each workflow of GitHub's Actions at the head ended and passed
 * (H3). Where it does not, `says` is the first that fails. A request for
 * changes waits for a person's answer on GitHub, so it is the first of the
 * holds of `reads`, as in a work item's merge
 * (`chain/pull-request.ts#mergeOwed`), and its sentence is the close's own
 * (`closeSays.changesHeld`), since a release has no work item's view; a
 * read of the reviews that failed holds with the read's own sentence. Each
 * hold says who ends it, as in a work item's merge: a check that runs, a read
 * GitHub did not answer and what the next read of the close brings end by
 * themselves, and so does an inspection GitHub does not list yet at the read
 * that opened the pull request (`opened`); what else holds is the person's,
 * and names which stop it is, at the pull request's head (H3 of #2016), but for
 * a check GitHub does not list, which `unlisted` names for the reads that tell
 * one that stays unlisted from one GitHub lists a moment later. A read of
 * GitHub or of git that failed says so in `readFailed`.
 */
export function closeMergeOwed({ defaultBranch, number, pullRequest, opened, unsettled, version, reads }: { defaultBranch: string; number: string; pullRequest: ClosePullRequest; opened: boolean; unsettled: readonly UnsettledDirectory[]; version: VersionOwed; reads: MergeReads | null }): CloseMergeOwed {
  const held = (says: string, ends: WaitEnds): { owed: false } & CloseWait => ({ owed: false, ...closeWait(says, ends, pullRequest.head) });
  const named = `the release's pull request #${String(pullRequest.number)}`;
  if (pullRequest.base !== defaultBranch) return held(`Owlery merges ${named} only into ${defaultBranch}, the release's default branch, and it merges into ${pullRequest.base}.`, "held");
  if (pullRequest.draft) return held(`Owlery merges ${named} once it is no draft.`, "held");
  if (pullRequest.checks === "pending") return held(`A check on the head of ${named} still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.`, "itself");
  const failed = pullRequest.list.find((check) => check.state === "failed");
  if (pullRequest.checks === "failed") return held(`The check ${failed?.name ?? "of the pull request"} failed on the head of ${named}, so Owlery does not merge it.`, "check");
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) {
    if (pullRequest.inspectionCheck?.state === "passed") return held(`Owlery could not read from GitHub whether the check ${INSPECTION_CHECK} on the head of ${named} judged the work, so it does not merge it until a later read does.`, "read");
    const says = `GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the head of ${named}, so Owlery does not merge it.`;
    return pullRequest.inspectionCheck === undefined ? { ...held(says, opened ? "itself" : "person"), unlisted: INSPECTION_CHECK } : held(says, "check");
  }
  if (unsettled.length > 0) return held(`The head of ${named} holds ${joinedWithAnd(unsettled.map(({ directory }) => directory))}, which the settle removes, so Owlery does not merge it.`, "itself");
  if (versionHolds(version)) return held(closeSays.versionHeld(version, number, pullRequest.number), version.is === "moves" ? "itself" : versionEnds(version));
  if (reads === null) return { owed: "read" };
  if (reads.reviews.holds) return reads.reviews.changes.length > 0 ? held(closeSays.changesHeld(pullRequest.number, reads.reviews.changes), "changes") : held(reads.reviews.why, "read");
  if (reads.method.method === null) return held(reads.method.why, reads.method.disallowed === true ? "held" : "read");
  if (!reads.tip.holds) return held(reads.tip.why, reads.tip.behind === null ? "read" : "held");
  if (!reads.runs.ended) return held(reads.runs.why, reads.runs.reason === "failed" ? "check" : reads.runs.reason === "unread" ? "read" : "itself");
  return { owed: true, method: reads.method.method };
}

/** Each file of `moves` with the version it names, as the sentences of a version that does not hold the number name them. */
const namesOf = (moves: readonly VersionMove[]): string => joinedWithAnd(moves.map(({ path, version }) => `\`${path}\` names \`${version}\``));

/** The sentences of a close that waits after its pull request opened or stopped (A8, A9, A11, and #1436's A1 and A4), of one that waits for the settle (#139's `frame/design.md` A12 and A13), and of one that waits for the version (#1698's `frame/design.md` H5). */
export const closeSays = {
  /**
   * The tip of the release's branch `branch` holds directories the close
   * waits for (#139's A12, A13). Each a settle removes is named first, with
   * what settles it: with the repository's setting off (`settles`), the
   * dialog "Settle the records…" on that branch and the push of its commit,
   * or the setting, by its label; with it on, Owlery's own settle, and
   * nobody is asked for anything. Each no settle removes is named apart with
   * why, for the person to mend or remove by hand, and where only such
   * directories stand, no way to settle is named.
   */
  settleWaits: (unsettled: readonly UnsettledDirectory[], branch: string, settles: boolean): string => {
    const removed = unsettled.filter(({ why }) => why === null).map(({ directory }) => directory);
    const kept = unsettled.filter(({ why }) => why !== null).map(({ directory, why }) => `${directory} (${why ?? ""})`);
    const stands = (directories: readonly string[]): string => `${joinedWithAnd(directories)} stand${directories.length === 1 ? "s" : ""} on \`${branch}\``;
    const them = (directories: readonly string[]): string => (directories.length === 1 ? "it" : "them");
    const byHand = `and no settle removes ${them(kept)}: mend or remove ${them(kept)} by hand on that branch and push the change.`;
    if (removed.length === 0) return `Waits for the records of the release: ${stands(kept)}, ${byHand}`;
    const waits = settles
      ? `Waits for the settle of the release: ${stands(removed)}, and Owlery's settle removes ${them(removed)}.`
      : `Waits for the settle of the release: ${stands(removed)}, and a settle removes ${them(removed)}. With the main checkout on \`${branch}\` and level with the remote, press "Settle the records…" in the repository's menu and push the commit it makes, or turn on "Settle a release once its work has merged" in the repository's settings.`;
    return kept.length === 0 ? waits : `${waits} ${joinedWithAnd(kept)} also stand${kept.length === 1 ? "s" : ""} there, ${byHand}`;
  },
  /** The tip of the release's branch `branch` holds a file of the key `Version files` that names an older version than the release's number `number`, each named with its version, or the key or a file there does not read, with the refusal's own sentence (`version-files.ts#versionOwed`), so the close opens no pull request; a change into `branch` that mends it lets the close go on (C1). */
  versionWaits: (version: VersionHolds, number: string, branch: string): string =>
    version.is === "moves"
      ? `Waits for the version on \`${branch}\` to be the release's number \`${number}\`: ${namesOf(version.moves)}, and a change into \`${branch}\` that moves ${version.moves.length === 1 ? "it" : "each"} to \`${number}\` lets the close go on.`
      : `Waits for the version on \`${branch}\` to read: ${version.says}. A change into \`${branch}\` that mends it lets the close go on.`,
  /** The head of the release's pull request `pull` names another version than the release's number `number` in a file of the key `Version files`, or the key or a file there does not read, so Owlery does not merge it (C2). */
  versionHeld: (version: VersionHolds, number: string, pull: number): string =>
    version.is === "moves"
      ? `The head of the release's pull request #${String(pull)} names another version than the release's number \`${number}\`: ${namesOf(version.moves)}, so Owlery does not merge it.`
      : `The version at the head of the release's pull request #${String(pull)} does not read, so Owlery does not merge it: ${version.says}.`,
  /** Owlery's merge of the release's pull request holds while the requests for changes of `authors` stand, oldest first (`merge-reviews.ts#changesStandSays`), and the person's own merge on GitHub goes over them. */
  changesHeld: (number: number, authors: readonly (string | null)[]): string => `Owlery holds the merge of the release's pull request #${String(number)} ${changesStandSays(authors)}, and your own merge of the pull request on GitHub goes over ${authors.length > 1 ? "them" : "it"}.`,
  /** The person kept the merge, and the pull request is open. */
  personMerges: (number: number, defaultBranch: string, tag: string): string => `The release's pull request #${String(number)} waits for your merge into \`${defaultBranch}\`, then for the tag \`${tag}\` on its merge commit.`,
  /** The pull request merged, and the remote holds no tag of the release. */
  tagWaits: (number: number, commit: string, tag: string): string => `The release's pull request #${String(number)} merged as ${commit.slice(0, 7)}, and the close waits for the tag \`${tag}\` on that commit.`,
  /** The pull request was closed without a merge. */
  closed: (number: number): string => `The release's pull request #${String(number)} was closed without a merge, so the close stopped: reopen it to continue the close.`,
  /** GitHub read the pull request merged and gave no merge commit. */
  noMergeCommit: (number: number): string => `GitHub reads the release's pull request #${String(number)} as merged and gave no merge commit, so the close reads it again.`,
  /** A tag of the release's name stands on another commit, on the remote or in the clone. */
  tagElsewhere: (tag: string, where: string, at: string, merge: string): string => `The tag \`${tag}\` stands ${where} at ${at.slice(0, 7)}, not on the merge commit ${merge.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.`,
  /** The pull request merged, and git made no tag, since the person's settings have it sign tags and it could not (#2065's H3). */
  tagUnsigned: (number: number, commit: string, tag: string, failure: { ended: string | null; lines: readonly string[] }): string =>
    `The release's pull request #${String(number)} merged as ${commit.slice(0, 7)}, and the tag \`${tag}\` was not made: your git signs tags here, and git could not make the signed tag${signatureSays("tag.gpgSign", failure)}`,
  /** A read of the close that failed, with the call's own words. */
  failed: (version: string, words: string): string => `Owlery could not read the close of release ${version}, and reads it again: ${words.replace(/\.+$/u, "")}.`,
};
