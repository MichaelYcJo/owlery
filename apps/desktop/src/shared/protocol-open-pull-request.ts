// A person's press of the view's control that opens a work item's pull
// request (H4 of #64): the client's request and the daemon's answer, which
// `protocol.ts` carries. What the press offers stands in
// `pull-request-offer.ts`.

/** Which exception a press opened a pull request under: a cleared head, or a hotfix branch without a cleared inspection. */
export type OpenedUnder = "cleared" | "hotfix";

/** A client's press for the work item's pull request. */
export interface OpenPullRequest {
  type: "openPullRequest";
  requestId: number;
  workItemId: number;
}

/** The daemon's answer once the pull request is stored with the work item: its number and address, whether the press opened it (false where it tied the branch's one open pull request), and what it opened under. */
export interface PullRequestOpened {
  type: "pullRequestOpened";
  requestId: number;
  workItemId: number;
  number: number;
  url: string;
  opened: boolean;
  under: OpenedUnder;
}
