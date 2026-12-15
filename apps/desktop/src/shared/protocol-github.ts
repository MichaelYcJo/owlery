// What the daemon reads from GitHub through the person's `gh`: an issue,
// and a work item's pull request with its checks and what GitHub says of its
// merge.

/** One check of a pull request, as GitHub last listed it: its name, its state read into one of three, and its address, or null where GitHub gave none. */
export interface PullRequestCheck {
  name: string;
  state: "pending" | "passed" | "failed";
  link: string | null;
}

/** A release of a repository whose GitHub Release waits as a draft, as the daemon read it through the person's `gh`: the release's title as GitHub gives it, which may be empty, its tag, the address of its page, where the person reads, edits and publishes it, and when GitHub made it, in ISO 8601. */
export interface DraftRelease {
  name: string;
  tag: string;
  url: string;
  createdAt: string;
}

/** The issue a work item was picked from, as the daemon read it from the `issue.md` of the work item's directory: its number, its title and its address on GitHub. */
export interface WorkItemIssue {
  number: number;
  title: string;
  url: string;
}

/** An issue of a repository on GitHub, as the daemon read it through the person's `gh`: its number, its title, its address, the names of its labels, the logins of its assignees, and when GitHub last changed it. */
export interface ListedIssue {
  number: number;
  title: string;
  url: string;
  labels: string[];
  assignees: string[];
  updatedAt: string;
}

/** A work item's pull request, as the daemon last read it from GitHub through the person's `gh`. */
export interface PullRequest {
  number: number;
  url: string;
  state: "open" | "merged" | "closed";
  /** The commit GitHub held as the pull request's head at the last read. */
  head: string;
  /** The commit the pull request stage or a person's press last pushed; for a pull request the watch found open for a work item that owes a merge and the daemon pushed none of, its head when it was found; and for a cleared head the person pushed, whose body the watch rewrote (`daemon-pull-request.ts#PullRequestSubject.followHead`), that head. */
  pushed: string;
  /** The result of its checks: `none` where GitHub lists no check, `failed` where one failed, `pending` where none failed and one is pending, and `passed` otherwise. */
  checks: "none" | "pending" | "passed" | "failed";
  /** Its checks, 50 at most. */
  list: PullRequestCheck[];
  /** How many checks GitHub listed in all. */
  listCount: number;
  /** The daemon's clock at the last read that succeeded. */
  readAt: number;
  /** Why the last read failed, as one sentence with `gh`'s first line, or null where it succeeded. */
  failure: string | null;
  /** The branch the pull request merges into, as GitHub names it, at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  base?: string;
  /** Whether GitHub held the pull request as a draft at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  draft?: boolean;
  /** Why Owlery did not merge a pull request whose work item delegated the merge to it (`daemon/chain/pull-request.ts#mergeOwed`), or why GitHub refused the merge, as a sentence the work item's view shows under the pull request. It stands only where it holds a sentence, and a client reads its absence as none. */
  held?: string | null;
  /** What GitHub said of whether the pull request can merge, at the last read that gave it. A daemon of an earlier build, a store it wrote, and a read whose `gh` did not send both fields hold none, which a client reads as nothing said. */
  mergeState?: MergeState;
  /** The whole id of the commit GitHub gives as the merge commit of a pull request that reads `merged`, set by a read that found it merged, which the hold of a work item built after this one reads (`daemon/prerequisite-hold.ts`). Absent on any other, and on one a daemon of an earlier build stored. */
  mergeCommit?: string;
}

/** What `gh pr view` gives of whether a pull request can merge: its `mergeable` and its `mergeStateStatus`, each value GitHub sends that is none of these read as `UNKNOWN`. The window says it beside the merge button, and no merge reads it. */
export interface MergeState {
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  status: "DIRTY" | "UNKNOWN" | "BLOCKED" | "BEHIND" | "UNSTABLE" | "HAS_HOOKS" | "CLEAN";
}
