// What the dialog "Open a release" says and sends of the daemon's proposal of
// the release's number and the order of its issues (issue #1677,
// `frame/design.md` *Scope* item 1, A1 to A9): the part's state, which holds
// the ask that runs, the proposal the last answered ask gave as it arrived,
// and the sentence of an ask that failed since; the ask a press sends and the
// state each answer, withdrawal and closed connection leaves; what an answer
// puts into the dialog's fields; the sentence under the press, its label and
// whether it is off, and the line of each picked issue's row; and the proposal
// the press that opens the release carries. Like every module of this folder,
// it draws nothing.
import { type Proposal, type ReleaseProposal, issuesByTrack, orderText } from "../../shared/protocol-release-proposal";
import type { Pick, ReleaseDialog } from "./release";

/** The label of the press that asks for a proposal (`frame/design.md` H5). */
export const PROPOSE_LABEL = "Propose the number and the order";

/** The label of the same press while an ask runs, which withdraws it (H5). */
export const WITHDRAW_LABEL = "Withdraw the ask";

/** What the sentence under the press says before any ask, and after one withdrawn with nothing shown: what a proposal is and what it spends (A1). */
export const PROPOSAL_INTRO = "A proposal is one session of Owlery's orchestrator on the account this repository's sessions run under, which reads the picked issues and proposes the release's number and their order.";

/** What the sentence says while an ask runs (A2). */
export const PROPOSAL_ASKING = "Owlery is asking the orchestrator for the release's number and the order of its issues.";

/** What the sentence says where a proposal is shown, after its number and grounds (A4). */
export const PROPOSAL_FIELDS = "The fields hold the proposal, and each stays yours to change.";

/** What the sentence adds where the picked issues are no longer the ones the proposal names (A5). */
export const PROPOSAL_OTHER_ISSUES = "The proposal was made for other issues than the ones picked now.";

/** What the dialog says of an ask a daemon of an earlier build does not know, in place of the daemon's sentence (A6, A14). */
export const PROPOSAL_OLDER_SAYS = `Owlery's background process is from an earlier build and proposes nothing. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the dialog says of an ask whose connection to the daemon closed before its answer (A7). */
export const PROPOSAL_CUT_SAYS = "The proposal did not arrive: the window's connection to Owlery's background process closed.";

/** A proposal the dialog holds: the four fields the daemon gave, and the last release's tag the judgment was given, or null where no release was tagged. */
export interface Shown {
  proposal: Proposal;
  lastTag: string | null;
}

/** The proposal's part of the dialog: the request of the ask that runs, or null; the proposal the last answered ask gave, or null; and the sentence of an ask that failed since, or null. */
export interface ProposalPart {
  asking: number | null;
  shown: Shown | null;
  failed: string | null;
}

/** The part before any ask: nothing asked, shown or failed. */
export const NO_PROPOSAL: ProposalPart = { asking: null, shown: null, failed: null };

/** The issues an ask names, the picks' numbers in their order, or null where nothing is picked and the press sends nothing (A2). */
export function askedIssues(dialog: ReleaseDialog): number[] | null {
  return dialog.picks.length === 0 ? null : dialog.picks.map((pick) => pick.number);
}

/** The dialog once the ask of `requestId` was sent: it runs, and a proposal shown before it stays for its withdrawal to leave (A2, A3). */
export function asked(dialog: ReleaseDialog, requestId: number): ReleaseDialog {
  return { ...dialog, proposal: { ...dialog.proposal, asking: requestId } };
}

/** The dialog once its ask that runs was withdrawn: its part as it stood before the ask, a proposal shown before it kept, with no sentence of a failure, an earlier ask's among them (A3). Where no ask runs, nothing is withdrawn and the dialog stays as it is. */
export function withdrawn(dialog: ReleaseDialog): ReleaseDialog {
  if (dialog.proposal.asking === null) return dialog;
  return { ...dialog, proposal: { ...dialog.proposal, asking: null, failed: null } };
}

/** The dialog once the person picked an issue or let one go, which leaves `picks` (./release, `toggled`), with the request of the ask that ran, which the change withdraws, or null where none ran (A3). */
export function picksChanged(dialog: ReleaseDialog, picks: readonly Pick[]): { dialog: ReleaseDialog; withdraws: number | null } {
  return { dialog: { ...withdrawn(dialog), picks }, withdraws: dialog.proposal.asking };
}

/** The picks in the order of the proposal's tracks, track by track, and after them each pick the proposal does not name, in its order (A4). */
function picksByTrack(picks: readonly Pick[], proposal: Proposal): Pick[] {
  const order = issuesByTrack(proposal.tracks);
  const named = order.flatMap((number) => picks.filter((pick) => pick.number === number));
  return [...named, ...picks.filter((pick) => !order.includes(pick.number))];
}

/**
 * The dialog once the daemon answered its ask that runs with a proposal: the
 * version's field holds the proposed number, the picks stand in the order of
 * the proposal's tracks, the issue that moves the version is the proposal's,
 * and the order's field holds the text of H3, whatever they held before; the
 * proposal is held as it arrived, and the press offers an ask again (A4). Null
 * where the answer is to no ask that runs, which the dialog takes nothing from
 * (A8).
 */
export function proposalTaken(dialog: ReleaseDialog, answer: ReleaseProposal): ReleaseDialog | null {
  if (dialog.proposal.asking === null || answer.requestId !== dialog.proposal.asking) return null;
  const proposal: Proposal = { version: answer.version, versionGrounds: answer.versionGrounds, tracks: answer.tracks, versionMove: answer.versionMove };
  return { ...dialog, version: proposal.version, picks: picksByTrack(dialog.picks, proposal), versionMove: proposal.versionMove, order: orderText(proposal.tracks), proposal: { asking: null, shown: { proposal, lastTag: answer.lastTag }, failed: null } };
}

/** The dialog once the daemon refused its ask that runs: the daemon's sentence, or the window's own where the daemon does not know the request, stands in the sentence's place, and every field and a proposal shown before stay (A6). Null where the refusal is of no ask that runs (A8). */
export function proposalFailed(dialog: ReleaseDialog, refusal: { requestId?: number; message: string; unknown?: true }): ReleaseDialog | null {
  if (dialog.proposal.asking === null || refusal.requestId !== dialog.proposal.asking) return null;
  return { ...dialog, proposal: { ...dialog.proposal, asking: null, failed: refusal.unknown === true ? PROPOSAL_OLDER_SAYS : refusal.message } };
}

/** The dialog once the window's connection to the daemon closed: an ask that ran stands as one that failed, whose proposal did not arrive (A7). */
export function connectionClosed(dialog: ReleaseDialog): ReleaseDialog {
  if (dialog.proposal.asking === null) return dialog;
  return { ...dialog, proposal: { ...dialog.proposal, asking: null, failed: PROPOSAL_CUT_SAYS } };
}

/** A line of grounds as one sentence: its blanks folded, and a full stop where it ends with none, or that none was given. */
function groundsSentence(grounds: string): string {
  const line = grounds.replace(/\s+/gu, " ").trim();
  if (line === "") return "No grounds were given.";
  return /[.!?]$/u.test(line) ? line : `${line}.`;
}

/** Whether the picks are the issues the proposal names, in any order. */
function sameIssues(picks: readonly Pick[], proposal: Proposal): boolean {
  const named = issuesByTrack(proposal.tracks);
  return picks.length === named.length && picks.every((pick) => named.includes(pick.number));
}

/**
 * The sentence under the press, and whether it stands as a refusal: while an
 * ask runs, that Owlery asks (A2), or `held`, what the window says where the
 * disk holds the ask's session back (./machine, `stageDiskSays`); after an ask failed, its sentence, as a
 * refusal (A6, A7); with a proposal shown, the proposed number with its
 * grounds and the last release's tag the judgment was given, or that no
 * release was tagged, that the fields hold the proposal and stay the person's
 * to change, and that it was made for other issues where the picks are no
 * longer the ones it names (A4, A5); and otherwise what a proposal is and
 * spends (A1).
 */
export function proposalSays(dialog: ReleaseDialog, held: string | null = null): { says: string; refusal: boolean } {
  const { asking, shown, failed } = dialog.proposal;
  if (asking !== null) return { says: held ?? PROPOSAL_ASKING, refusal: false };
  if (failed !== null) return { says: failed, refusal: true };
  if (shown === null) return { says: PROPOSAL_INTRO, refusal: false };
  const { proposal, lastTag } = shown;
  const since = lastTag === null ? "no release was tagged before it" : `the last release was tagged ${lastTag}`;
  const other = sameIssues(dialog.picks, proposal) ? [] : [PROPOSAL_OTHER_ISSUES];
  return { says: [`The orchestrator proposes ${proposal.version}, and ${since}: ${groundsSentence(proposal.versionGrounds)}`, PROPOSAL_FIELDS, ...other].join(" "), refusal: false };
}

/** The line under a picked issue's title: its track's number and its line of grounds where the proposal shown names the issue, and nothing otherwise (A4, A5). */
export function pickLine(dialog: ReleaseDialog, number: number): string {
  const tracks = dialog.proposal.shown?.proposal.tracks ?? [];
  for (const [at, track] of tracks.entries()) {
    const issue = track.issues.find((each) => each.number === number);
    if (issue !== undefined) return `Track ${String(at + 1)}: ${groundsSentence(issue.grounds)}`;
  }
  return "";
}

/** The press's label and whether it is off: it withdraws while an ask runs, and asks otherwise, off while no issue is picked (A1, A2). */
export function proposePress(dialog: ReleaseDialog): { label: string; off: boolean } {
  if (dialog.proposal.asking !== null) return { label: WITHDRAW_LABEL, off: false };
  return { label: PROPOSE_LABEL, off: dialog.picks.length === 0 };
}

/** What the press that opens the release carries of the proposal: the proposal shown, as it arrived, whatever the person changed since, and nothing where none is shown (A9, H1). */
export function carried(proposal: ProposalPart): { proposal: Proposal } | Record<string, never> {
  return proposal.shown === null ? {} : { proposal: proposal.shown.proposal };
}
