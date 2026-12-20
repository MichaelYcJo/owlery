// The messages of a release's proposal (issue #1237, `frame/design.md` H4): a
// window's ask that the orchestrator propose the number a release is planned
// to take and the order of the issues a person picked for it, the daemon's
// answer, and the window's withdrawal of its ask. The proposal is the reading
// of the orchestrator's answer (`daemon/release-proposal.ts#proposalOf`), and
// the ask keeps none of it: the press that opens a release carries it, and the
// release keeps it (issue #1677, `frame/design.md` H1 and H2, in
// `protocol-release.ts`). The order's text of a proposal's tracks is composed
// here, so the window and the daemon write it alike (H3).

/** A client asks for the proposal of a release of the repository `repo` is inside, for the picked issues' numbers in the person's order. */
export interface ProposeRelease {
  type: "proposeRelease";
  requestId: number;
  repo: string;
  issues: number[];
}

/** One issue of a track: its number, and its one line of grounds. */
export interface ProposedIssue {
  number: number;
  grounds: string;
}

/** A track of the proposal: its issues in the order they run. The tracks run beside each other. */
export interface ProposedTrack {
  issues: ProposedIssue[];
}

/** What the orchestrator proposed: the number the release is planned to take, its one line of grounds, the tracks in the order of their numbers, and the number of the issue whose pull request moves the version. */
export interface Proposal {
  version: string;
  versionGrounds: string;
  tracks: ProposedTrack[];
  versionMove: number;
}

/** The daemon's one answer to a `proposeRelease` where the proposal reads: the proposal, the last release's tag the judgment was given or null, and the id of the headless session that judged. Every other answer to it is an `error` that holds one sentence of why. */
export interface ReleaseProposal extends Proposal {
  type: "releaseProposal";
  requestId: number;
  lastTag: string | null;
  session: number;
}

/** A client withdraws its `proposeRelease` whose `requestId` is `asked`. The daemon answers it with `done`, and with an `error` where no such ask of that client runs. */
export interface WithdrawProposal {
  type: "withdrawProposal";
  requestId: number;
  asked: number;
}

/** The proposal's issues track by track (issue #1677, `frame/design.md` H3): the issues of the first track in their order, then those of the second, and so on. */
export function issuesByTrack(tracks: readonly ProposedTrack[]): number[] {
  return tracks.flatMap((track) => track.issues.map((issue) => issue.number));
}

/** The order's text of a proposal's tracks (issue #1677, `frame/design.md` H3): for each track, counted from 1, `Track <n>: ` and its issues in their order as `#<number>`, joined by `, `, and a full stop, the tracks' texts joined by one space, as `Track 1: #12, #14. Track 2: #13.`. */
export function orderText(tracks: readonly ProposedTrack[]): string {
  return tracks.map((track, at) => `Track ${String(at + 1)}: ${track.issues.map((issue) => `#${String(issue.number)}`).join(", ")}.`).join(" ");
}
