// What a release's opening writes of the daemon's proposal its press carried
// (issue #1677, `frame/design.md` *Scope* item 3, A10, A12 and A13), reading
// no git, no `gh` and no store: whether the proposal a press carries reads in
// the form of H1, the proposal a release keeps as `releases.json` holds it
// (H2), what of the proposal the release takes and what the person gave in
// its place, and the sentences the paragraph of the milestone's description
// gains (`release-opening.ts#openingParagraph`).
import type { Release } from "../shared/protocol-release";
import { type Proposal, type ProposedTrack, issuesByTrack, orderText } from "../shared/protocol-release-proposal";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isIssueNumber = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
const issueOf = (number: number): string => `#${String(number)}`;

/** Why a value is no proposal of H1's form, as the second half of a sentence, or null where it is one. */
function whyNoProposal(value: unknown): string | null {
  if (!isRecord(value)) return "it is no object";
  const { version, versionGrounds, tracks, versionMove } = value;
  if (typeof version !== "string") return "its number is no text";
  if (typeof versionGrounds !== "string") return "the grounds of its number are no text";
  if (!Array.isArray(tracks)) return "its tracks are no list";
  for (const [at, track] of tracks.entries()) {
    const named = `track ${String(at + 1)}`;
    if (!isRecord(track) || !Array.isArray(track.issues)) return `${named} holds no list of issues`;
    for (const issue of track.issues as unknown[]) {
      const number = isRecord(issue) ? issue.number : undefined;
      if (!isIssueNumber(number)) return `${JSON.stringify(number) ?? "nothing"} in ${named} is no issue's number: an issue is named by a whole number from 1`;
      if (typeof (issue as Record<string, unknown>).grounds !== "string") return `the grounds of ${issueOf(number)} in ${named} are no text`;
    }
  }
  if (!isIssueNumber(versionMove)) return `the issue it names for the version's move, ${JSON.stringify(versionMove) ?? "nothing"}, is no issue's number: an issue is named by a whole number from 1`;
  return null;
}

/**
 * The sentence a press is refused with where the proposal it carries does not
 * read in the form of H1 (A10): no object, a number or a line of grounds that
 * is no text, tracks that are no list, a track with no list of issues, an
 * issue whose number is no whole number from 1, or an issue that moves the
 * version that is no such number. A press that carries no proposal, absent or
 * null, is refused by nothing here. The press comes from a client, so the
 * proposal is read as any value.
 */
export function proposalRefusal(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const why = whyNoProposal(value);
  return why === null ? null : `The proposal the press carries does not read, since ${why}: ask for the proposal again`;
}

/** The proposal a value holds, copied with the fields of H1 alone, or null where it holds none of that form: a release keeps the proposal its press carried, and an entry of `releases.json` without one, or with one that does not read, reads as a release that keeps none (A13). */
export function proposalRead(value: unknown): Proposal | null {
  if (whyNoProposal(value) !== null) return null;
  const { version, versionGrounds, tracks, versionMove } = value as Proposal;
  return { version, versionGrounds, tracks: tracks.map((track: ProposedTrack) => ({ issues: track.issues.map(({ number, grounds }) => ({ number, grounds })) })), versionMove };
}

/** Whether the release's order is the one proposed (A12): its issues are the proposal's issues track by track, and its order's text is the text of H3 for the proposal's tracks. */
export function orderAsProposed(release: Pick<Release, "issues" | "order">, proposal: Proposal): boolean {
  const proposed = issuesByTrack(proposal.tracks);
  return release.order === orderText(proposal.tracks) && release.issues.length === proposed.length && release.issues.every((number, at) => number === proposed[at]);
}

/** A line of grounds as the paragraph writes it after a colon: on one line, ending with a full stop where it ends with none of `.`, `!` and `?`, or that none was given. */
function groundsSaid(grounds: string): string {
  const line = grounds.replace(/\s+/gu, " ").trim();
  if (line === "") return "no grounds were given.";
  return /[.!?]$/u.test(line) ? line : `${line}.`;
}

/**
 * The sentences the paragraph of a release's milestone description gains of
 * the proposal the release keeps (A12), or none where it keeps none: the
 * proposed number with its grounds, and whether the release's version is that
 * number or one the person gave in its place; the tracks as proposed, in the
 * text of H3, with each issue's line of grounds, and whether the order is as
 * proposed or the person's, whose order the paragraph's sentence of the
 * issues' order and the order's text state; and the issue proposed for the
 * version's move, and whether the release names that issue or another.
 */
export function proposalSentences(release: Release): string[] {
  const { proposal } = release;
  if (proposal === null) return [];
  const issues = proposal.tracks.flatMap((track, at) => track.issues.map(({ number, grounds }) => `${issueOf(number)}, in track ${String(at + 1)}: ${groundsSaid(grounds)}`));
  return [
    `Owlery's orchestrator proposed the number ${proposal.version}: ${groundsSaid(proposal.versionGrounds)}`,
    proposal.version === release.version ? "The release takes the proposed number." : `The person gave ${release.version} in its place.`,
    `It proposed the tracks in this order: ${orderText(proposal.tracks)}`,
    ...issues,
    orderAsProposed(release, proposal) ? "The issues run in the order proposed." : "The order of the issues is the person's, not the one proposed.",
    proposal.versionMove === release.versionMove ? `It proposed ${issueOf(proposal.versionMove)} for the version's move, and the release names that issue.` : `It proposed ${issueOf(proposal.versionMove)} for the version's move, and the person named ${issueOf(release.versionMove)} in its place.`,
  ];
}
