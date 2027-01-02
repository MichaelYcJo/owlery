// The decisions of a release's number at its close (issue #1673,
// `frame/design.md` *Scope* item 1): whether the number is owed (N1 to N3),
// the set of changes the orchestrator's judgment is given (H3), the
// judgment's prompt (N5), the reading of its answer (H2, N7, N8), the
// sentence of each number the release keeps as planned (N7, N9), whether the
// release's milestone owes its rename and what the rename writes (M1 to M5),
// and the paragraph the body of the release's pull request gains (B1, B2).
// The person's word on the number (issue #1699, `frame/design.md` *Scope*
// item 3) adds why a word is refused (W6), that no rename is owed while the
// release waits for the word (W10), the line a renamed milestone's
// description gains after a word (W10), the paragraph after a word (B1), and
// the sentence the close keeps while it waits for the word (W1).
// The judgment is the release's proposal of `release-proposal.ts`, asked a
// second time at the close, for the number alone, so this module composes
// that module's parts.
//
// This module reads no git, no `gh`, no store and no session.
import { type Release, type TakenNumber, isReleaseVersion, releaseMilestoneTitle, releaseTag, takesWord, waitsForWord } from "../shared/protocol-release";
import type { HeadlessInfo } from "../shared/protocol-sessions";
import type { StagePrompt } from "./chain/prompts";
import { dayOf } from "./chain/routing";
import { listedWords } from "./chain/says";
import { type Kind, PROPOSED_NUMBER_BLOCK, type Spec } from "./record-blocks";
import { type CloseFacts, type MergedPullRequest, closeOwed, codeSpan } from "./release-close";
import { type Change, PROPOSAL_ISSUES, type Reading, bodyGiven, changeOf, changesShown, lastTagShown, versionOfAnswer } from "./release-proposal";
import { ANY_FINDING, lineTold } from "./withheld-findings";

/**
 * Whether the release owes the judgment of its number (N1 to N3): it reads
 * `open`, it has taken no number (`taken`), and its close is owed by the
 * work and the pull requests into its branch as `release-close.ts#closeOwed`
 * reads them: one work item or more is not archived, each that is not
 * archived holds a pull request that reads merged, and no pull request is
 * open into the branch. Neither the settle nor the version files are read
 * (#1698's `frame/design.md` H5), since the number is taken before the
 * settle starts and is the number they are read against. A release that
 * reads `closing`, or a state this build does not give, owes none.
 */
export function numberOwed(release: Pick<Release, "state" | "branch">, taken: boolean, facts: Pick<CloseFacts, "workItems" | "openPullRequests">): boolean {
  if (release.state !== "open" || taken) return false;
  return closeOwed({ branch: release.branch, number: "", workItems: facts.workItems, openPullRequests: facts.openPullRequests, unsettled: [], settles: false, tip: "", version: { is: "none" }, begun: false }).owed;
}

/** The sentence that stands in place of the text of a change past the bound of the set (H3). */
export const TEXT_LEFT_OUT = `Owlery leaves this change's text out: the judgment is given the texts of the first ${String(PROPOSAL_ISSUES)} changes alone.`;

/**
 * The set of changes of a close (H3): one change for each pull request
 * given, the release's own of those merged into its branch, in the order
 * they merged, as `release-proposal.ts#changeOf` gives one, with its
 * reference `#<number>`, its title, no label, the
 * state `merged`, and as its text its description cut as
 * `release-proposal.ts#bodyGiven` cuts an issue's body; each change past
 * the `PROPOSAL_ISSUES`th holds `TEXT_LEFT_OUT` as its text.
 */
export function closeChangesOf(merged: readonly Pick<MergedPullRequest, "number" | "title" | "body">[]): Change[] {
  return merged.map(({ number, title, body }, at) => changeOf({ number, title, labels: [], state: "merged", body }, at < PROPOSAL_ISSUES ? bodyGiven(body, "the pull request's description") : TEXT_LEFT_OUT));
}

/**
 * The prompt of a release's number at its close (N5): its first line names
 * the folder the session works in, a repository made for it, and says the
 * judgment is the proposal of a release's number at its close, which belongs
 * to no work item; then the last release's tag, the number the release was
 * planned to take, and the versions of the repository's other releases the daemon holds that are not
 * closed, each with a sentence in its place where it is absent, the set of
 * changes, and the form of the answer (H2). It gives no line of cost.
 */
export function numberPrompt(given: { checkout: string; changes: readonly Change[]; lastTag: string | null; planned: string; held: readonly string[] }): StagePrompt {
  const count = given.changes.length === 1 ? "one change" : `${String(given.changes.length)} changes`;
  const shown = [
    `The proposal of a release's number at its close, for the repository checked out at \`${given.checkout}\`, a git repository made for this session that holds the one commit the main checkout stands at, and no other: a judgment made for the repository, which belongs to no work item. Owlery refuses the session's commands the files of the main checkout and of every other folder it keeps. Every path below is from that checkout's top.`,
    "",
    lastTagShown(given.lastTag),
    `- The number the release was planned to take, given at its opening: \`${given.planned}\`.`,
    given.held.length === 0
      ? "- The other releases Owlery holds for the repository that are not closed: none. Owlery holds no other release of it."
      : `- The other releases Owlery holds for the repository that are not closed: ${listedWords(given.held.map((version) => `\`${version}\``))}. A number of one of these does not read.`,
    "",
    `The release closes: its work has merged into its branch, and the number it takes now is its own. Propose that number by the rule of your definition. The branch gained ${count}, in the order they merged:`,
    "",
    ...changesShown(given.changes),
    "Your answer holds one `aicd` block of the release, written so:",
    "",
    "```aicd",
    "number: <the version the release takes at its close>",
    "grounds: <why that number, on one line>",
    "```",
    "",
    "It holds no `moves:` line and no `track:` block, since the release's changes have merged. Owlery reads the block, and the release takes the number with its grounds. Write no file and run no command: read the repository's documents in that checkout.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The release's block of an answer at a close (H2): the opening's
 * (`record-blocks.ts#PROPOSED_NUMBER_BLOCK`), whose `moves:` line it holds
 * at most once, so a block that holds one reads, and that line is not read
 * (N8).
 */
export const CLOSE_NUMBER_BLOCK: Kind = {
  ...PROPOSED_NUMBER_BLOCK,
  keys: new Map(
    [...PROPOSED_NUMBER_BLOCK.keys].map(([key, spec]): [string, Spec] => {
      if (key === "number:") return [key, { ...spec, says: "it is the version the release takes at its close, one word" }];
      return [key, key === "moves:" ? { ...spec, many: "at most one" } : spec];
    }),
  ),
};

/** The number a release takes at its close and its grounds. */
export interface NumberTaken {
  version: string;
  grounds: string;
}

/**
 * The number of an answer at a close (H2, N7, N8), read against the last
 * release's tag or null and the versions of the repository's other releases
 * the daemon holds that are not closed: the version and the grounds of its
 * one block of `CLOSE_NUMBER_BLOCK`, or why, for the first defect
 * `release-proposal.ts#versionOfAnswer` meets. A `moves:` line and the
 * `track:` blocks are not read. A number that is the planned one reads.
 */
export function closeNumberOf(answer: string, given: { lastTag: string | null; held: readonly string[] }): Reading<NumberTaken> {
  const number = versionOfAnswer(answer, CLOSE_NUMBER_BLOCK, given);
  if ("why" in number) return number;
  return { read: { version: number.read.version, grounds: number.read.grounds } };
}

/** A clause as the end of a sentence takes it: without the full stops at its end. Each sentence that takes one is posted, in a pull request's body or a milestone's description, so a clause that names a finding of a review round gives way (`withheld-findings.ts#lineTold`). */
const clause = (text: string): string => lineTold(text, ANY_FINDING).replace(/\.+$/u, "");

/** The sentence the close of a release keeps while the orchestrator judges its number (N1, N4) and while it waits for the person's word on it (issue #1699's W1), the sentences of a release kept as planned at its close (N7, N9), which the release keeps in `numberTaken.says`, and the sentence of its milestone that kept its title (M5), which it keeps in `numberTaken.milestoneSays`, each one sentence a person reads as it is. */
export const NUMBER_SAYS = {
  /** The judgment of the release's number runs, so the close waits for it (N1, N4). */
  proposing: (planned: string): string => `The orchestrator is proposing the release's number from the pull requests that merged into its branch, and the close waits for its answer: the release was planned as ${planned}.`,
  /** The set held no change, so no session started (N9). */
  noChange: (planned: string): string => `No pull request of this release merged into its branch, so Owlery asked the orchestrator for no number, and the release keeps its planned number ${planned}.`,
  /** The answer gave no number, from why (`closeNumberOf`, N7), which may quote the answer's own lines, so it stands as a code span, and GitHub reads no closing keyword, reference or mention in it where the body of the release's pull request gives the sentence (round 1's finding 1). */
  unread: (planned: string, why: string): string => `The orchestrator's answer gives no number, so the release keeps its planned number ${planned}: ${codeSpan(clause(why))}.`,
  /**
   * The session ended with no answer to read (N9): one that never started,
   * as an adapter that launched no role or a stage whose budget is spent;
   * one stopped at its limit, its time or its stage's budget; one stopped at
   * a request; and one that failed otherwise, each with the session's error
   * where it has one.
   */
  sessionEnded: (info: Pick<HeadlessInfo, "error" | "stopped">, started: boolean, planned: string): string => {
    const kept = `so the release keeps its planned number ${planned}`;
    const words = info.error === null ? "" : `: ${clause(info.error)}`;
    if (info.stopped === "limit") return `The orchestrator's session stopped at its limit, ${kept}${words}.`;
    if (info.stopped === "request") return `The orchestrator's session was stopped before it answered, ${kept}${words}.`;
    if (!started) return `The orchestrator's session did not start, ${kept}${words}.`;
    return `The orchestrator's session failed, ${kept}${words}.`;
  },
  /** The release's milestone keeps its planned number's title, since a read or the change of the rename failed or GitHub refused it, with the call's words, and each read of the close tries the rename again (M5). */
  milestoneKept: (rename: Pick<MilestoneRename, "from" | "to">, words: string): string => `The release's milestone keeps its title "${rename.from}", since Owlery could not rename it "${rename.to}", and each read of the close tries again: ${clause(words)}.`,
  /** The close of a release that waits for the person's word after its number (`protocol-release.ts#waitsForWord`, issue #1699's W1 and issue #1777's H3) waits for it, whatever the step gave. */
  waitsForWord: (version: string): string => `The close waits for your word on the release's number in the dialog "Open a release": take ${version} or give another number there, and the close goes on with it.`,
} as const;

/** The rename of a release's milestone that its close owes (M1): the milestone's number, the title it bears, the title it takes, the number the release takes, the number the orchestrator proposed and the grounds the release keeps of it, and whether the number is one the person gave (issue #1699's W10). */
export interface MilestoneRename {
  milestone: number;
  from: string;
  to: string;
  version: string;
  proposed: string | null;
  grounds: string | null;
  word: boolean;
}

/**
 * The rename of the release's milestone that its close owes, or null where
 * it owes none (M1, M3, M4, and issue #1699's W10): the release reads `open`
 * or `closing`, it took a number other than its planned one, and the title
 * it keeps of its milestone is the planned number's, `release: <planned>`. A
 * release that kept its planned number owes none (M3), and so does one whose
 * kept title is any other, as after a rename that held or after a read that
 * found the title a person gave (M4), so no later read asks again. A release
 * that waits for the person's word owes none either
 * (`protocol-release.ts#waitsForWord`): a title renamed to the orchestrator's
 * number before the word would read as one a person gave after the word
 * gave another number.
 */
export function renameOwed(release: Pick<Release, "state" | "version" | "milestone" | "numberTaken" | "answers" | "defaultBranch">): MilestoneRename | null {
  const { milestone, numberTaken } = release;
  if (release.state !== "open" && release.state !== "closing") return null;
  if (milestone === null || numberTaken === null || numberTaken.planned === release.version || waitsForWord(release)) return null;
  const from = releaseMilestoneTitle(numberTaken.planned);
  if (milestone.title !== from) return null;
  return { milestone: milestone.number, from, to: releaseMilestoneTitle(release.version), version: release.version, proposed: numberTaken.proposed, grounds: numberTaken.grounds, word: numberTaken.word !== null };
}

/**
 * The one line a renamed milestone's description gains (M2, and issue
 * #1699's W10): the day of the daemon's clock `at`, the title the milestone
 * bore, that the release takes its number at its close, which is the number
 * the person gave where the person gave it, and the grounds where the
 * release keeps any, as a code span, since an agent wrote them (round 1's
 * finding 1). After a word that gave another number than the orchestrator
 * proposed, the grounds are named as those of the number the orchestrator
 * proposed.
 */
export function renameLine(rename: Omit<MilestoneRename, "milestone">, at: number): string {
  const apart = rename.word && rename.proposed !== null && rename.proposed !== rename.version;
  const grounds = rename.grounds === null ? "" : apart ? ` The orchestrator proposed ${String(rename.proposed)}, on the grounds: ${codeSpan(clause(rename.grounds))}.` : ` The orchestrator's grounds: ${codeSpan(clause(rename.grounds))}.`;
  return `On ${dayOf(at)} Owlery renamed this milestone from "${rename.from}": the release takes ${rename.version} at its close${rename.word ? ", the number the person gave" : ""}.${grounds}`;
}

/** The description a renamed milestone takes (M2): the one GitHub held at the read, without the white space at its end, then a blank line and the line of `renameLine`. An empty description takes the line alone, with no blank line before it. */
export function renamedDescription(description: string, rename: Omit<MilestoneRename, "milestone">, at: number): string {
  const kept = description.trimEnd();
  return [...(kept === "" ? [] : [kept]), renameLine(rename, at)].join("\n\n");
}

/**
 * The paragraph the body of the release's pull request gains after its
 * first one, or null where the release took no number (B1 to B3): a release
 * that took another number than its planned one names both and the grounds
 * (B1), one whose judgment gave its planned number says it keeps it, with
 * the grounds (B2), and one kept as planned with no answer read gives the
 * sentence it keeps of why (N7, N9). The grounds are a line an agent wrote,
 * so they stand as a code span (`release-close.ts#codeSpan`), as the body
 * writes each pull request's title, and GitHub reads no closing keyword,
 * reference or mention in them (round 1's finding 1). A release that took
 * the person's word gives the paragraph of `wordParagraph` in place of
 * those (issue #1699's B1).
 */
export function numberParagraph(release: Pick<Release, "version" | "numberTaken">): string | null {
  const taken = release.numberTaken;
  if (taken === null) return null;
  if (taken.word !== null) return wordParagraph(release.version, taken);
  if (taken.grounds === null) return taken.says;
  if (taken.planned === release.version) return `The release keeps its planned number ${taken.planned} at its close, on the orchestrator's grounds: ${codeSpan(clause(taken.grounds))}.`;
  return `The release was planned as ${taken.planned} and takes ${release.version} at its close, on the orchestrator's grounds: ${codeSpan(clause(taken.grounds))}.`;
}

/**
 * The paragraph of a release that took a person's word (issue #1699's B1,
 * issue #1777's A1 and A2): the planned number and the number the person
 * gave, then the number the orchestrator proposed with its grounds. Where it
 * proposed none, the daemon's sentence of why follows as it stands where the
 * person gave the planned number, and marked as what held before the word
 * where they gave another, since that sentence says the release keeps its
 * planned number. Where the person gave the number before the orchestrator
 * answered, the store holds no sentence, and the paragraph says so.
 */
function wordParagraph(version: string, taken: TakenNumber): string {
  const first = taken.planned === version ? `The release keeps its planned number ${taken.planned} at its close, the number the person gave.` : `The release was planned as ${taken.planned} and takes ${version} at its close, the number the person gave.`;
  if (taken.proposed !== null && taken.grounds !== null) return `${first} The orchestrator proposed ${taken.proposed}, on the grounds: ${codeSpan(clause(taken.grounds))}.`;
  if (taken.says === null) return `${first} ${WORD_SAYS.beforeAnswer}`;
  return `${first} ${taken.planned === version ? taken.says : `${WORD_SAYS.heldBefore} ${taken.says}`}`;
}

/** The sentences of the word apart from a refusal: where the person gave the number before the orchestrator answered, whether before the close's step or while its judgment ran, which the store tells apart no more than the word's write does (issue #1777's A2), and the words that mark the daemon's sentence as what held before a word of another number (A1). */
export const WORD_SAYS = {
  beforeAnswer: "The person gave the number before the orchestrator answered, so the release takes none of the orchestrator's numbers.",
  heldBefore: "Before the person's word this held:",
} as const;

/** What a read of the remote's tags gave: the tags, or why the read failed, in git's words (W6). */
export type TagsRead = { tags: readonly string[] } | { why: string };

/** The sentences with which the daemon refuses a person's word on a release's number (issue #1699's W6), each one sentence a person reads as it is. */
export const WORD_REFUSED = {
  noRelease: "Owlery keeps no such release, so it takes no word on its number.",
  turnedOff: "This Owlery does not take a release's number at its close, so it takes no word on it.",
  state: (version: string, state: string): string => `The release ${version} reads ${state}, and only a release that reads open takes a word on its number.`,
  delegated: (version: string): string => `The release ${version} took its number, and Owlery merges and tags it, so it takes no word on its number: the person handed its close over.`,
  taken: (version: string): string => `The release ${version} took the person's word on its number already, and takes one word.`,
  earlier: (version: string): string => `The release ${version} took its number under an earlier build of Owlery, whose close went on from the number to the settle, so the number is the one its settle carries and the release takes no word on it.`,
  notVersion: (word: string): string => `${codeSpan(word)} is no number a release can be opened for: it starts with a digit, holds only ASCII letters, digits, "." and "-", holds no "..", and ends with neither ".", "-" nor ".lock".`,
  held: (word: string): string => `${codeSpan(word)} is the number of another release of this repository that Owlery holds and that is not closed.`,
  tagged: (word: string): string => `The remote already holds the tag ${releaseTag(word)}, so the release cannot be tagged ${releaseTag(word)}.`,
  unread: (why: string): string => `Owlery could not read the remote's tags, so it takes no word: ${clause(why)}.`,
} as const;

/**
 * Why the daemon refuses the person's word `word` on a release's number
 * before it reads the remote's tags (issue #1699's W6), or null where none of
 * these holds, in this order: the daemon keeps no release of that id
 * (`release` undefined); its options do not turn the number on (`option`);
 * the release does not take the word (`protocol-release.ts#takesWord`),
 * which is a state other than `open`, one with Owlery's merge whose step has
 * run, one whose number release 0.15.0 took (issue #1777's A7), or one that
 * took a word; the text is no version a release can be
 * opened for (`isReleaseVersion`); or it is the version of another release of
 * the repository the daemon keeps that is not closed (`held`, which lists
 * those other releases' versions and so leaves out the release itself, whose
 * own number a word may repeat).
 */
export function wordRefusal(given: { release: Pick<Release, "version" | "state" | "numberTaken" | "answers" | "defaultBranch"> | undefined; option: boolean; word: string; held: readonly string[] }): string | null {
  const { release, option, word, held } = given;
  if (release === undefined) return WORD_REFUSED.noRelease;
  if (!option) return WORD_REFUSED.turnedOff;
  if (!takesWord(release)) {
    if (release.state !== "open") return WORD_REFUSED.state(release.version, release.state);
    if (release.numberTaken?.earlier === true) return WORD_REFUSED.earlier(release.version);
    return release.numberTaken !== null && release.numberTaken.word !== null ? WORD_REFUSED.taken(release.version) : WORD_REFUSED.delegated(release.version);
  }
  if (!isReleaseVersion(word)) return WORD_REFUSED.notVersion(word);
  if (held.includes(word)) return WORD_REFUSED.held(word);
  return null;
}

/** Why the daemon refuses the word `word` after it read the remote's tags (W6): the remote holds the tag `v<word>`, or the read failed, in which case nothing of the word is kept. Null where the read gave the tags and none is the release's. */
export function tagsRefusal(word: string, read: TagsRead): string | null {
  if ("why" in read) return WORD_REFUSED.unread(read.why);
  return read.tags.includes(releaseTag(word)) ? WORD_REFUSED.tagged(word) : null;
}
