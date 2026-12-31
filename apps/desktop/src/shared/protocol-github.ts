// What the daemon reads from GitHub through the person's `gh`: an issue,
// and a work item's pull request with its checks, what GitHub says of its
// merge, and what logins other than the person's own wrote on it.

/** One check of a pull request, as GitHub last listed it, or a workflow run of its head that counts as one (`daemon/head-runs.ts#runChecksOf`), which GitHub's list does not hold: its name, the workflow's for a run, its state read into one of five, its address, or null where GitHub gave none, and its run's start, the text `gh pr view --json statusCheckRollup` prints as the entry's `startedAt`, as printed, the zero date of a run that has not begun among them, and absent where the entry gives none as text. For a commit status the start is when its newest status was posted, so a status posted again has a start of its own, and for a workflow run it is when its last attempt began. */
export interface PullRequestCheck {
  name: string;
  state: "pending" | "passed" | "failed" | "skipped" | "neutral";
  link: string | null;
  startedAt?: string;
}

/** How often GitHub ran one run of a workflow at a head of a pull request, more than once: `workflow`, its name, and `count`, the attempt GitHub gives a run of it there, the highest where it gives several runs. Another pull request that stands on the same commit shares its runs, and so the count. */
export interface WorkflowAttempts {
  head: string;
  workflow: string;
  count: number;
}

/** The name of the check Owlery's pull request check posts, which a merge waits for among the newest runs of the checks GitHub lists, and whose newest run the window sets beside the daemon's own reading of the inspection (`PullRequest.inspectionCheck`, `inspection-apart.ts`). */
export const INSPECTION_CHECK = "inspection";

/**
 * What the last read of a pull request that succeeded found of the check
 * `INSPECTION_CHECK` at its head (`frame/design.md` H1 of #1387): its
 * verdict among every entry of the `statusCheckRollup`, by its name alone, as
 * the reading for Owlery's delegated merge picks it
 * (`daemon/pull-request-checks.ts#inspectionCheckIn`): the first status
 * context of that name where the rollup lists one, since Owlery's check posts
 * its verdict as a commit status (`frame/design.md` H3 of #1640), and the
 * newest check run of that name otherwise. Its `state` is read as a check's
 * row reads the entry, a status titled as a result of the check that judged
 * nothing reading `neutral`, and its `link` is the entry's address, or null
 * where GitHub gives none. So `state` reads `passed` wherever the delegated
 * merge reads the head inspected, and on one head more: one whose status of
 * that name reads `SUCCESS` and whose description the read of the head's
 * statuses did not give, which leaves the head not inspected
 * (`daemon/github.ts#viewPullRequestUpdated`).
 */
export interface InspectionCheck {
  state: PullRequestCheck["state"];
  link: string | null;
}

/**
 * The check a repository names in the key `Test runner` of the records
 * root's `config.json`, the one that runs its suite, as a base of
 * the work item holds the key (`PullRequest.testRunner`), and what the last read of a pull request found of it at the
 * head that read gave (`daemon/test-runner-check.ts#testRunnerCheckOf`):
 * `absent` where GitHub lists no check of that name, `failed` where one
 * failed, was cancelled or timed out, `pending` where one has not ended,
 * `neutral` and `skipped` where one ended so, and `passed` where every one of
 * that name passed, the one state that lets a merge of Owlery's through.
 */
export interface TestRunnerCheck {
  name: string;
  state: "absent" | "failed" | "pending" | "neutral" | "skipped" | "passed";
}

/** A release of a repository whose GitHub Release waits as a draft, as the daemon read it through the person's `gh`: the release's title as GitHub gives it, which may be empty, its tag, the address of its page, where the person reads, edits and publishes it, and when GitHub made it, in ISO 8601. */
export interface DraftRelease {
  name: string;
  tag: string;
  url: string;
  createdAt: string;
}

/**
 * A release the daemon read as a draft and a later read of the same
 * repository read as published (H5 of #1259): its tag, its title as that
 * later read gives it, which may be empty, and whether installed signed apps
 * are offered it, as that read gave it. `offer` is null for a repository that
 * is not the one a signed Owlery updates from (`releases.ts#RELEASES`);
 * otherwise `"offered"` where GitHub marks the release latest and it holds the
 * update's file, `"not-latest"` where GitHub does not mark it latest, and
 * `"no-update"` where it marks it latest and it holds no update's file.
 */
export interface PublishedDraft {
  tag: string;
  title: string;
  offer: "offered" | "not-latest" | "no-update" | null;
}

/** A tag of a repository whose run at its push failed and that no release names, as the daemon read it through the person's `gh` (H1 of #1260): the tag's name, the name of the workflow whose failed run GitHub updated last, its check suite's conclusion as GitHub spells it, such as `FAILURE` or `CANCELLED`, the address of the run's page, and when GitHub last updated the suite, in ISO 8601. */
export interface FailedTag {
  tag: string;
  workflow: string;
  conclusion: string;
  url: string;
  endedAt: string;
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

/** Which hold of a delegated merge the person ends: `"call"` where the read after Owlery's call of the merge found the pull request still open at the head the call named, and the call had not ended with 0, and no later read judged the merge otherwise; `"base"` where git cannot merge the base into the branch alone and no pass of the crafter makes that merge (`daemon/base-bring-up.ts#conflictHold`); and `"read"` where a heavy decision of the work item stands unread and nothing the merge is judged by before it holds it (`daemon/chain/pull-request.ts#mergeOwed`); and `"record"` where none does and a line of the work item's `decisions.md` was not read, so a heavy decision may stand there (`heavy-decision.ts#refusedLines`), or the branch's head holds what the worktree does not show, or what was not read there (`RecordHold.apart`), or that head holds no one directory of the work item on a pull request Owlery has sent a cleared inspection with, and waits for no commit of the branch's new name, which Owlery makes itself, or a routing that does not give Owlery the merge the person gave it; and `"reversal"` where none of these does and that head holds a decision the person reversed that no fix pass has answered (`RecordHold.unanswered`); and `"step"` where none of these does and a step of the record left for the person does (`finding-step.ts#holdingStep`); `"into"` where the pull request merges into another base than the person chose, the work item stores none, or the base is one the person merges themselves; `"draft"` where it is a draft; `"local"` where its head lacks the tip of a base that is a branch of this clone or that the clone holds no branch of, or git names no remote to tell the base by; `"method"` where the repository and the rules of the base allow no merge method between them; `"folder"` where the folder of the worktree is gone; `"branch"` where the clone holds no branch of the work item's name, nothing of the work item runs and its chain does not stand stopped; `"head"` where the pull request's head is not the branch's, nothing of the work item runs and its chain does not stand stopped, and either Owlery did not send the branch's head or the branch does not hold GitHub's, but where commits of marks alone part the two (`PullRequest.marksUnsent`), which Owlery sends itself, only once two sends of one commit failed at reads at least five minutes apart, until a send goes or the head moves (`daemon/pull-request-follow.ts#PullRequestFollow.send`); `"several"` where GitHub lists more than one open pull request of the branch, so Owlery does not write the inspection into the body; `"body"` where the write of the inspection into the body was refused for what only the person ends, as marker lines they removed or doubled, or failed twice for marks Owlery itself had sent, nothing of the work item runs and its chain does not stand stopped; `"start"` where the head lacks the base's tip and the start of the chain that merges the base in was refused, at two reads at least five minutes apart, for what only the person ends, as a file no commit holds, and the chain does not stand stopped (`daemon/daemon-bring-up.ts#BringUpSubject.onTip`); `"check"` where a check the merge needs ended without judging, the two bases name different checks, a workflow failed that no failed check of the list shows, an earlier run of a workflow did not pass and can be the pull request's own, or its base was changed after GitHub had started workflows of the head (`daemon/merge-runs.ts#runsForMerge`), GitHub waits for a person's approval of a workflow run of the head, or GitHub did not list such a check at two reads of the head at least five minutes apart, with no workflow run of it still to end (`daemon/merge-holds.ts#UnlistedChecks`); `"queue"` where GitHub took Owlery's merge and holds the open pull request in no merge queue, nor set to merge by itself (`daemon/merge-queue.ts`); `"commit"`, which the lists alone carry, where the last try of a commit that Owlery owes the work item and the merge waits for was refused (`refusedCommit`, `daemon/merge-waits.ts#waitShown`); `"route"` where the routing at the branch's head takes no inspection, so Owlery never makes the merge the person gave it, that head owes nothing more of its route, nothing of the work item runs and its chain does not stand stopped; and `"unread"` where the reads that judge the merge have failed for an hour (`daemon/read-failures.ts`) and no other hold of these stands from the last read that came through. `"into"`, `"draft"`, `"local"`, `"method"`, `"reversal"`, `"step"`, `"head"`, `"several"`, `"body"`, `"start"`, `"check"` and `"queue"` stand only while the inspection is cleared at the branch's head, since the merge waits for the work before that, and so does `"unread"`, as the daemon last read the inspection. What each says, and whether a push tells the person again, is `merge-left.ts`'s, and a value of a later build is dropped there and in the store as none. */
export type PersonHold = "call" | "base" | "read" | "record" | "reversal" | "step" | "into" | "draft" | "local" | "method" | "folder" | "branch" | "head" | "several" | "body" | "start" | "check" | "queue" | "commit" | "route" | "unread";

/** What the daemon stores of a hold on the work item's record beside its sentence (`daemon/chain/says.ts#UnreadCounts`), which the record in the worktree does not tell: how many of the steps counted are marked taken with no commit of the mark yet, the step beside a decision that `reversed` counts not among them, how many decisions the person reversed, whatever each weighs, with no commit of that yet, how many stand reversed at the branch's head, where no fix pass has answered them, and the sentence of what the branch's head holds that the worktree does not show, or that was not read there. A decision stands in one of the two counts of reversals and never in both. Each stands only where there is any, and a store of an earlier build holds no `unanswered`. */
export interface RecordHold {
  marked?: number;
  reversed?: number;
  unanswered?: number;
  apart?: string;
}

/**
 * A work item's pull request, as the daemon last stored it from a read of
 * GitHub through the person's `gh`. "The last read" below is the last one that
 * stored. The read a running chain makes stores a merge alone
 * (`daemon/merged-meanwhile.ts`). While a resting chain waits for an archived
 * work item (`daemon/archived-pull-request.ts`), a read that finds its stored
 * pull request still open, or that fails, stores nothing, so `readAt` and
 * `failure` stay as they were, and one that stores adds no event to
 * `failedChecks`, so a check can stand failed in `list` with none.
 */
export interface PullRequest {
  number: number;
  url: string;
  state: "open" | "merged" | "closed";
  /** The commit GitHub held as the pull request's head at the last read. */
  head: string;
  /** The commit the pull request stage, a person's press or the send of marks (`pull-request-follow.ts#PullRequestFollow.send`) last pushed; for a pull request the look found open for a work item that stored no open one and the daemon pushed none of (`daemon-pull-request.ts#PullRequestSubject.adopt`, and for an archived work item `archived-pull-request.ts#ArchivedPullRequest.adopt`), the empty string until the daemon has written the inspection cleared at its head into the body, which it begins for no archived work item, and then that head; for a pull request a person opened and merged, which the daemon found right before it would open one (`daemon/merged-meanwhile.ts#MergedMeanwhile.beforeCreate`) or at the look (`MergedMeanwhile.adopt` there), the empty string where the work item stored none at its address; and for a cleared head the person pushed, whose body the watch rewrote (`pull-request-follow.ts#PullRequestFollow.follow`), that head. */
  pushed: string;
  /** The result of the checks in `list` and of those it was cut before, the newest run of each check read alone: `none` where there is none, `failed` where one failed, `pending` where none failed and one is pending, and `passed` otherwise. */
  checks: "none" | "pending" | "passed" | "failed";
  /** Its checks, 50 at most. Where the pull request is open and none that GitHub lists runs or failed, the workflow runs of its head that count for a pull request (`daemon/head-runs.ts`) and have not ended, or ended without passing, stand among them (`daemon/run-checks.ts`). */
  list: PullRequestCheck[];
  /** How many checks GitHub listed in all, with the workflow runs that stand in `list`, a run that a later run of the same check by the same workflow for the same event replaced not counted where Owlery read the event of each run of that check, nor a check run of `INSPECTION_CHECK` where a commit status of that name stands (`daemon/pull-request-checks.ts#newestRuns`). */
  listCount: number;
  /** The daemon's clock at the last read that succeeded. */
  readAt: number;
  /** Why the last read failed, as one sentence with `gh`'s first line, or null where it succeeded. */
  failure: string | null;
  /** Why Owlery's rewrite of the body for the head GitHub holds did not go, as one sentence the work item's view shows under an open pull request (`daemon/pull-request-watch.ts#rewriteFailureSays`). On an open pull request it stands only where the watch's last read that stored owed a rewrite at GitHub's head and that rewrite did not go; a pull request the press of "Merge" stored merged may keep it, and a client reads it on an open one alone. A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as none. */
  rewriteFailure?: string;
  /** The branch the pull request merges into, as GitHub names it, at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  base?: string;
  /** Whether GitHub held the pull request as a draft at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  draft?: boolean;
  /** Why Owlery did not merge a pull request whose work item delegated the merge to it (`daemon/chain/pull-request.ts#mergeOwed`), or what became of the merge Owlery asked for where no read has found it merged (`daemon/merge-end.ts`), and after it, or alone, that the work item no longer holds its base's turn (`daemon/base-bring-up.ts#passedOverSays`), as text the work item's view shows under the pull request. The lists say in it what the merge waits for while the work item's chain runs or its route's change waits for its commit, why that commit, or one of the person's marks and reversals or of the branch's new name, was refused where it was, and that the next read judges the merge where the store holds no sentence (`daemon/merge-waits.ts#waitShown`). It stands only where it holds a sentence, and a client reads its absence as none. */
  held?: string | null;
  /** Each author whose request for changes held Owlery's delegated merge at the watch's last read of the pull request, as a login, or as null for a review GitHub gives no login for, oldest first by the time of that request (`shared/changes-requested.ts#changesRequested`). It stands only where that read held the merge for requests for changes, beside `held`, and the watch's read and a person's press drop it where they drop `held`. A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such hold. */
  changesHold?: (string | null)[];
  /** The version of the release whose close held Owlery's delegated merge at the watch's last read of the pull request that succeeded (`daemon/release-hold.ts#mergeHold`). It stands only where that read held the merge for the release, beside `held`, whose sentence then says so, and the watch's read and a person's press drop it where they drop `held`. A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such hold. */
  releaseHold?: string;
  /** Whether the hold of an open pull request is one the person ends (`PersonHold`), set beside `held` by a read of the watch. Each read that stores sets it again or leaves it out, a read of GitHub that failed keeps it, and so does one after which the merge could not be judged, but for a hold that read showed to have ended, or that ended on this Mac (`daemon/pull-request-watch.ts#withFailedRead`, `daemon/merge-holds.ts#endedHere`), and a person's press of "Merge" drops it with `held` where it merges, or reads the pull request merged, closed or at another head, and leaves both otherwise. A hold on the work item's record is said anew in each of the lists, from the record as it then stands (`daemon/heavy-reads.ts#holdShown`), and the lists leave each hold out while the work item's chain runs or its route's change waits for its commit, but for `folder` and `branch` under such a change, and carry `commit` where a commit the merge waits for was refused (`daemon/merge-waits.ts#waitShown`). A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such hold. */
  personHold?: PersonHold;
  /** The machine's clock in milliseconds at the first failed read counted of the hour that `personHold` `unread` says (`daemon/read-failures.ts#ReadFailures`), which tells one such hour from another. It stands beside that value alone, and is dropped with it. A daemon of an earlier build, and a store it wrote, hold none. */
  unreadSince?: number;
  /** Which commit `personHold` `commit` says was refused, as `daemon/merge-waits.ts#RefusedCommit.of` names it, which tells one such hold from another. It stands beside that value alone, in the lists and never in the store, and no person reads it. */
  refusedCommit?: string;
  /** Whether only a person's act ends what keeps Owlery from the merge of an open pull request, but where `changesHold` says so, or `personHold` with one of `call`, `base`, `read` and `record`: every other `personHold`, and what holds the merge with none, as a failed check, a commit on GitHub the branch does not hold, a draft no inspection is cleared at, the close of a release that itself waits for a person, or a body Owlery does not rewrite while GitHub lists other than one open pull request of the branch or while the body refuses the rewrite (`daemon/chain/pull-request.ts#mergeOwed`, `daemon/release-hold.ts#mergeHold`, `daemon/base-bring-up.ts#BringUp`, `daemon/pull-request-follow.ts#PullRequestFollow.follow`). It is set beside `held`, or beside `rewriteFailure` for such a body, and dropped where `held` is, and a hold on the work item's record gives it anew in each of the lists. The judgment that sets such a `personHold` sets this field with it. No row of `line-state.ts#lineState` reads it: a build that waits for this work item does (`line-state.ts#withLineStates`). A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such hold. */
  heldForPerson?: true;
  /** Whether the commits that part the branch from an open pull request are marks of steps taken alone, over GitHub's head of it, in a work item whose merge into the pull request's base the person gave Owlery, so Owlery pushes them itself once nothing else it judges holds the merge (`daemon/unsent-marks.ts#marksAlone`, `daemon/chain/pull-request.ts#mergeOwed`). The watch's read judges it anew, and so does the commit of a mark (`daemon/daemon-pull-request.ts#PullRequestSubject.marksCommitted`); a read that failed keeps it, and one whose push failed a second time at the same commit drops it, since the push is then the person's too (`daemon/pull-request-follow.ts#PullRequestFollow.send`). A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such push to come. */
  marksUnsent?: true;
  /** What the store alone keeps of a hold on the work item's record, whose sentence then stands in `held`. No client is sent it. A store of an earlier build holds none. */
  recordHold?: RecordHold;
  /** What GitHub said of whether the pull request can merge, at the last read that gave it. A daemon of an earlier build, a store it wrote, and a read whose `gh` did not send both fields hold none, which a client reads as nothing said. */
  mergeState?: MergeState;
  /** One event for each check the last read listed failed at the head, in the order of `list` (`daemon/check-failures.ts#failuresAfter`), then the event of each workflow run GitHub last gave as failed at the head where that read lists none. It is absent where no check failed at the head, and a daemon of an earlier build and a store it wrote hold none, which a client reads as no event. */
  failedChecks?: FailedCheck[];
  /** What the last read that succeeded found of the newest run of the check `INSPECTION_CHECK` at the head (`InspectionCheck`), which each store of a successful read writes with the read's other facts, and a read that failed keeps. It is absent where that read listed no check run and no status context of that name, and a daemon of an earlier build and a store it wrote hold none, which a client reads as no reading of the check. */
  inspectionCheck?: InspectionCheck;
  /** The check that the work item's stored base, or the base the pull request merges into on GitHub, names as the one that runs the repository's suite, and its state at `head` (`TestRunnerCheck`), as the last read that succeeded found both; a read that failed keeps it. It is absent where neither names a check, where the two name different ones, where git could not read one of them, and after the reads of a press of "Merge" that merges a hotfix branch without a cleared inspection, until the watch reads the pull request again; a daemon of an earlier build and a store it wrote hold none. A client reads its absence as no hold of its own. */
  testRunner?: TestRunnerCheck;
  /** The whole id of the commit GitHub gives as the merge commit of a pull request that reads `merged`, set by a read that found it merged, which the hold of a work item built after this one reads (`daemon/prerequisite-hold.ts`). Absent on any other, and on one a daemon of an earlier build stored. */
  mergeCommit?: string;
  /** One event for each review, comment on the diff and comment of the conversation that a login other than the person's own wrote, as the last comments read that succeeded gave them, oldest first (`daemon/comment-events.ts#commentsAfter`). It carries no text, which a client asks for with `readPullRequestComments`. It is absent where no such event stands, and a daemon of an earlier build and a store it wrote hold none, which a client reads as no event. */
  comments?: CommentEvent[];
  /** How often GitHub ran a workflow again, one entry for each head and each workflow of which GitHub ran one run more than once there, by the answers about a head's workflow runs that count for a pull request (`daemon/workflow-attempts.ts`), the head read last at the end and 20 at most. It holds none of a workflow whose runs there each ran once, and none at the head where a check began since the last answer and no answer came after it, so a client says no count there and never that nothing ran again. A daemon of an earlier build and a store it wrote hold none. */
  attempts?: WorkflowAttempts[];
}

/**
 * What a login other than the person's own wrote on a followed pull request,
 * as the daemon stores it: one event while its `kind` and its `id` are the
 * same across reads. `kind` is `review` for a review, `line` for a comment on
 * a line or a file of the diff, and `conversation` for a comment of the pull
 * request's conversation; `id` the whole number GitHub gives it as its
 * `databaseId`; `author` the author's login, or null where GitHub gives none,
 * as for a deleted account; `bot` whether GitHub names the author's type
 * `Bot`; `review` what a review says, and null for the other kinds; `place`
 * where a comment on the diff stands, and null for the other kinds; `url` its
 * address on GitHub; `written` GitHub's time of it in ISO 8601; `since` the
 * daemon's clock in milliseconds at the first comments read that listed it;
 * `words` whether its text holds more than white space; and `taken` null while
 * the person has neither handed it to the crafter nor set it aside,
 * `set aside`, or the number of the batch it was handed in.
 */
export interface CommentEvent {
  kind: "review" | "line" | "conversation";
  id: number;
  author: string | null;
  bot: boolean;
  review: "approved" | "changes-requested" | "commented" | null;
  place: CommentPlace | null;
  url: string;
  written: string;
  since: number;
  words: boolean;
  taken: null | "set aside" | number;
}

/**
 * Where a comment on the diff stands: the file's `path`; its `lines`, the
 * first and the last, from GitHub's `startLine` and `line`, or from
 * `originalStartLine` and `originalLine` where GitHub reads the thread as
 * outdated, and null for a comment on a file with no line; its `side`, `old`
 * for GitHub's `LEFT` and `new` for `RIGHT`; `commit`, the whole id of the
 * commit GitHub gives the comment, or its original commit where the thread is
 * outdated; and `outdated` and `resolved` as GitHub reads the thread.
 */
export interface CommentPlace {
  path: string;
  lines: { first: number; last: number } | null;
  side: "old" | "new";
  commit: string;
  outdated: boolean;
  resolved: boolean;
}

/**
 * A check that failed at a followed pull request's head, as the daemon stores
 * it: one event while its `name`, its `head` and its `link` are the same
 * across reads and its `startedAt` is the same as text, `link` compared as
 * text, null equal only to null, and an event or a listing that holds no
 * `startedAt` equal to any. A later run of the check that fails at the same
 * head is another event, since GitHub gives each run an address of its own or
 * a start of its own, and a commit status posted failed again is another
 * event, since its start is when it was posted.
 * `name` is the check's name as the read's list gives it; `link` its address
 * as GitHub gave it, or null; `startedAt` its run's start as the read's list
 * gives it (`PullRequestCheck`), absent where the list gave none, and absent
 * in an event a daemon of an earlier build stored until a read lists its run
 * at its address, whose start it then takes; `head` the whole id of the head
 * commit the same read gave, at which it failed; `since` the daemon's clock in
 * milliseconds at the first read that listed that run failed at that head, so
 * two events of one check's name at one head, one after the other, hold
 * different values and a client tells them apart by it. `output` says what
 * the daemon holds of what GitHub gives of the failure
 * (`daemon/check-output.ts`): `kept` where it keeps its text, which a client
 * asks for with `readCheckOutput`, `none` where GitHub gave no text or the
 * event is a workflow run's, of which none is asked, and
 * `unread` where no read of its text has succeeded. `title` is the title of
 * the output of the check run that read matched, as GitHub's REST answer
 * gives it in `output.title`, or the description of the commit status it
 * matched, where Owlery's check posts its result's title (`frame/design.md`
 * H3 of #1640), or null where the run's output or the status has none or the
 * read matched neither (`frame/design.md` H2 of #1387): the store that sets `output` to `kept` or
 * `none` sets it in the same write, and a read keeps it with the event while
 * the event stands. It is absent while `output` is `unread`, and on an event a
 * daemon of an earlier build stored or kept, which a reader reads as no title
 * read. `taken` is the number of
 * the batch the person handed it to the crafter in, once that batch's commit
 * stands, and is absent or null while it is open; a daemon of an earlier
 * build, and a store it wrote, hold none, which a reader reads as open.
 */
export interface FailedCheck {
  name: string;
  link: string | null;
  startedAt?: string;
  head: string;
  since: number;
  output: "kept" | "none" | "unread";
  title?: string | null;
  taken?: number | null;
}

/** A failed-check event as a client names it in a hand to the crafter: the kind `check` and the check's name, which names the event of that name at the stored pull request's head (`frame/design.md` H3 of #72). */
export interface FailedCheckRef {
  kind: "check";
  name: string;
}

/** A comment event as a client names it in a hand to the crafter: its kind and its id, with `text`, the text the person picked it on, as the `pullRequestComments` the client showed it from gave it. The daemon hands the event only where the text it keeps is that one (`frame/design.md` H2 of #2044). A client of an earlier build sends no `text`, and a daemon of an earlier build reads none. */
export type HandedCommentRef = Pick<CommentEvent, "kind" | "id"> & { text?: string };

/** What `gh pr view` gives of whether a pull request can merge: its `mergeable` and its `mergeStateStatus`, each value GitHub sends that is none of these read as `UNKNOWN`. The window says it beside the merge button, and the daemon's delegated merge reads from it whether the pull request conflicts with its base, where GitHub does not list a check that merge needs (`daemon/chain/pull-request.ts#mergeOwed`). */
export interface MergeState {
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  status: "DIRTY" | "UNKNOWN" | "BLOCKED" | "BEHIND" | "UNSTABLE" | "HAS_HOOKS" | "CLEAN";
}
