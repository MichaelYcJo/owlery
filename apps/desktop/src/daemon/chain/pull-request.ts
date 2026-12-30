// Whether a chain owes its pull request stage (`pullRequestOwed`) and whether
// the watch merges the open pull request (`mergeOwed`), from values alone,
// with the facts of the repository and the reads of GitHub the merge takes.
import { githubSays } from "../../shared/merge-offer";
import type { Inspection } from "../../shared/protocol-chain";
import { INSPECTION_CHECK, type PersonHold, type PullRequest, type RecordHold } from "../../shared/protocol-github";
import { matchesBranch, mergesInto } from "../../shared/protocol-route";
import { testRunnerHeldSays } from "../../shared/test-runner-says";
import type { BaseTip } from "../base-tip";
import type { HeadRuns } from "../head-runs";
import type { MergeMethodRead } from "../merge-method";
import type { MergeReviews } from "../merge-reviews";
import type { MergeHold } from "../release-hold";
import type { RouteRows } from "../routing-declaration";
import type { BaseTestRunner } from "../test-runner";
import { type UnreadCounts, bodyRefusedSays, bodyUnwrittenSays, recordHoldOf, severalSays } from "./says";

/** The `Destination` answer of a `routing.md` that sends the work to a pull request, as `pr-check/lib/routing.py#OPEN_PR` spells it. */
export const OPEN_PULL_REQUEST = "open the pull request";

/**
 * Whether the step `cleared` owes the pull request stage: the work item's
 * `routing.md` at the branch's head answers `Destination` with
 * `OPEN_PULL_REQUEST`, and the pull request the daemon stores for the work
 * item is none, is `closed`, or is `open` and was last pushed at a commit
 * that is not the branch's head. A `merged` one owes nothing. It reads no
 * record but the answer given, and what GitHub holds is the stored pull
 * request's: `stepOwed` stays a function of the records and git.
 */
export function pullRequestOwed(destination: string | null, stored: PullRequest | null, head: string): boolean {
  if (destination !== OPEN_PULL_REQUEST) return false;
  if (stored === null || stored.state === "closed") return true;
  return stored.state === "open" && stored.pushed !== head;
}

/** How GitHub merges a pull request: the methods `gh pr merge` names as `--squash`, `--merge` and `--rebase`. */
export type MergeMethod = "squash" | "merge" | "rebase";

/** The merge methods the repository on GitHub allows, in the order `squash`, `merge`, `rebase`, and the person's default method, which is null where `gh` names none of the three (`merge-method.ts#repositoryMethods`). */
export interface RepositoryMethods {
  allowed: readonly MergeMethod[];
  preferred: MergeMethod | null;
}

/** What `github.ts#repositoryFacts` reads of the repository on GitHub: its default branch, and the merge methods it allows with the person's default. */
export interface RepositoryFacts {
  defaultBranch: string;
  methods: RepositoryMethods;
}

/** What the watch, for a work item's merge, and the close of a release, for the release's merge, read of GitHub for a merge owed on every other condition, and the watch also for a pull request in conflict with its base that only a needed check GitHub does not list, or both of them, holds back (`mergeOwed`), through the person's `gh` (`frame/design.md` H1, H3 and H4 of #918): whose request for changes stands among the pull request's reviews (`merge-reviews.ts`, *Scope* item 2 of #1359 and *Scope* item 1 of #1436), the method the base's rules allow, whether a run of GitHub's Actions on the head, or a base changed since GitHub started one, holds the merge (`merge-runs.ts#runsForMerge`, H3 of #2128), and whether the head holds the base's tip, which for the release's merge reads so too where the commits of the base the head lacks change nothing (`release-merge.ts#delegatedMerge`, #1696). Both merges take this one type, so a read added to it is read for both. */
export interface MergeReads {
  reviews: MergeReviews;
  method: MergeMethodRead;
  runs: HeadRuns;
  tip: BaseTip;
}

/** What `mergeOwed` answers: the merge owed with its method; none, with the sentence of the hold or null where nothing was asked of Owlery, `changes`, the authors whose request for changes holds the merge oldest first, only where they hold it, `readFailed`, only where the hold is a read of GitHub or of git that failed or gave no answer that reads, so the merge was not judged (`read-failures.ts`), `release`, the version of the release whose close holds the merge, only where it does (`release-hold.ts`), `personHold`, only where the hold is one the line waits for the person on (`PersonHold`), `heldForPerson`, only where a person's act alone ends the hold (`PullRequest.heldForPerson`), `unlisted`, the check GitHub does not list, only where that holds it, which waits for the person once it has stayed unlisted (`merge-holds.ts#UnlistedChecks`), `running`, only where a check that still runs holds it, which a workflow that waits for an approval may never end, so the watch asks for one there and where a check is `unlisted` (`merge-holds.ts#Approvals`), `recordHold`, where the work item's record holds it, and `tip`, only where the head lacks commits of the base's tip and nothing judged before the tip holds the merge, so the watch asks the bring-up of the branch to its base (`daemon-bring-up.ts`, #683 *Scope* item 4) without reading the sentence; or, where `reads` was not given, that the merge waits on `MergeReads`, being owed on every other condition or held only on a needed check GitHub does not list, or on both, for a pull request in conflict with its base; or `send`, that commits of marks alone part the branch from the pull request and nothing the daemon judges itself holds the merge, so they are sent first (`pull-request-follow.ts#PullRequestFollow.send`). */
export type MergeOwed = { owed: true; method: MergeMethod } | { owed: false; why: string | null; changes?: (string | null)[]; readFailed?: true; release?: string; personHold?: PersonHold; heldForPerson?: true; unlisted?: string; running?: true; recordHold?: RecordHold; tip?: undefined } | { owed: false; why: string; tip: true } | { owed: "read" } | { owed: "send" };

/** What the hold of a base git names no remote for opens with, by which a later read that failed tells it from the other hold `local` (`merge-holds.ts#endedHere`). */
export const UNNAMED_BASE_SAYS = "Owlery cannot tell how GitHub names the base the person chose the merge into, as ";

/** Why Owlery does not make the merge the person gave it of a pull request whose route takes no inspection. How the person makes it stands beside it (`shared/merge-offer.ts#mergeOffer`). */
export const UNINSPECTED_MERGE_SAYS = "The work item's route takes no inspection, so Owlery leaves the merge of its pull request to you.";

/**
 * Whether the watch owes a pull request Owlery's merge (`docs/aicd.md` *What
 * holds for every workflow* 7), from values alone: the `Merge` and
 * `Destination` answers of the work item's `routing.md` at the branch's
 * head, `chosen`, whether the person's latest answer in Owlery's window, in
 * the "New work item" form, in the dialog "Open a release" or in the work
 * item's view, chose the merge for
 * the work item (`StoredWorkItem.route`), which no file of the branch
 * changes, `chosenBase`, the base
 * the person chose it into, which is the work item's stored base as GitHub
 * names it (`github.ts#pushTarget`), or null where the work item stores
 * none, the pull request as `gh pr view` just gave it, `inspected` among it,
 * the branch's head the daemon read, the inspection the daemon reads at that
 * head, the patterns of the branches the person merges
 * (`daemon-repositories.ts#RepositoriesSubject.personMergesOf`), what `github.ts#repositoryFacts` gave, or
 * null where it gave nothing, with why in `factsUnread`, and what the watch read of GitHub for the merge
 * (`MergeReads`), or null where it has not read it yet. Where the routing
 * delegates no merge or the pull request is not open, nothing was asked of
 * Owlery and `why` is null, so an edit of `routing.md` can take the merge
 * away, which the watch says where the person chose the merge
 * (`merge-waits.ts#routedElsewhereSays`). Otherwise it owes the merge only where the person chose
 * it, since any session on the branch can write the routing, so an edit of
 * the routing never grants a merge; the pull request's base is the base the
 * person chose, since a round's record, a pane's `gh pr create --base` or a
 * `gh pr edit --base` can name another; the base passes `mergesInto`
 * against GitHub's default branch, which the
 * merge is made against; the pull request is no draft; its head is the
 * branch's head the daemon read; the inspection is cleared there, and where
 * that head holds no one directory of the work item on a pull request Owlery has
 * sent a cleared inspection with, `unplaced` says so as the record's hold; the head is
 * `pushed`, the commit Owlery last sent with the pull request's body, so
 * the body carries that inspection (`bodyUnwrittenSays`, judged before the
 * checks); the check the work item's stored base or the pull request's base
 * names in `Test runner`, where one does (`testRunner`), passed at that head,
 * the pull request's state of another check, or none, reading as that check
 * absent, and two bases that name different checks, or one git could not
 * read, holding the merge (`test-runner.ts#baseTestRunner`), both judged before the other checks so
 * the sentence names that check; and every
 * newest run of every check GitHub lists passed, concluded neutral or was skipped, with
 * `INSPECTION_CHECK` concluded `SUCCESS` among them, since a `NEUTRAL` or a
 * `SKIPPED` one, and a commit status of that name whose description is the
 * title of a result of the check that judged nothing, judged nothing
 * (`pull-request-checks.ts#inspectedIn`), and the hold on that check says
 * so where its verdict reads `neutral`, and says that Owlery could not read
 * the result where the verdict reads `passed` and the head is still not
 * inspected, which `github.ts#viewPullRequestUpdated` gives where it could
 * not read a status's description; and
 * `unread` counts no heavy decision that stands decided and that the
 * person has not read (`heavy-reads.ts`), no reversal of the person's that no
 * commit holds or that no fix pass has answered, and no step that stands left but a filing
 * step (`pull-request-watch.ts#unreadBeforeMerge`), so a decision
 * costly to undo, or an action that leaves the machine, is read by the
 * person before the merge (`says.ts#recordHoldOf`), and the answer says in
 * `personHold` that an unread heavy decision holds it, and otherwise that a
 * line of `decisions.md` that was not read does, or a state of the record at
 * the head that the worktree does not show, since such a decision may
 * stand there, and otherwise that a reversal the head holds does, and
 * otherwise that a step left does; and no release's close holds
 * the merges into the base (`releaseHold`, `release-hold.ts#mergeHold`,
 * #1739), so a work item that waits for something of its own says that first,
 * and the answer names in `release` which release holds it. Where all of those hold and
 * `reads` is null, it answers `read`, so the reads of GitHub a merge takes are
 * made only for a merge owed on every other condition, or for a pull request
 * in conflict, as follows. GitHub starts no workflow of the event
 * `pull_request` for a pull request in conflict with its base, so where the
 * same answer of `gh pr view` says it conflicts
 * (`shared/merge-offer.ts#githubSays`), a named check or an `INSPECTION_CHECK`
 * that GitHub does not list holds the merge only after the base's tip was
 * judged: a head that lacks the tip is then held on the tip, whose merge into
 * the branch ends the conflict, and a head that holds it on the missing check,
 * the named one where both are missing, so no merge is owed there whatever
 * `reads` gives. An `UNKNOWN`, which GitHub answers while it works the merge
 * out, is no conflict, and the missing check then holds before the reads.
 * Given `reads`, it owes
 * the merge, with the method the repository and the base's rules on GitHub
 * allow, the person's default among them where it is (`merge-method.ts`),
 * only where the reviews were read and no review's request for changes
 * stands among them (`merge-reviews.ts`), such a method stands, the head
 * holds the base's tip as GitHub holds it, since GitHub runs no check again
 * when a base moves
 * (`base-tip.ts`), and no run of GitHub's Actions on the head can still judge
 * the merge (`merge-runs.ts#runsForMerge`), since a run that has listed no job
 * yet stands in no list of checks. Where it
 * does not, `why` is the first of those that fails, as a sentence the window
 * shows, which at the base names the default branch or the patterns that
 * match the base. A request for changes waits for a person's answer on
 * GitHub, so it is the first of the holds of `reads`, and its answer
 * names in `changes` whose request holds the merge. A hold on the base's tip
 * where GitHub counted the commits of the base the head lacks is marked
 * `tip`, since the daemon can merge those commits into the branch; one whose
 * comparison was not read is not, as it says nothing of what the head lacks.
 * Each hold says who ends it, and `heldForPerson` marks the ones only a
 * person's act ends, but for a request for changes, an unread heavy decision,
 * and a record that does not read or that the branch's head holds otherwise
 * than the worktree shows, which `changes` and `personHold` say; it is
 * what a build that waits for this merge reads
 * (`shared/line-state.ts#withLineStates`). One of the pull request's base, of
 * a base on GitHub that git names no remote for, of a draft, of a merge method,
 * of a head that is not the branch's, of a second open pull request, of a check
 * that will not judge, of a reversal at the head and of a step names its `personHold` beside that mark, which the line of the
 * work item itself reads, only while the inspection is cleared at the head:
 * before that the merge waits for the work. `into`, `draft`, `local`, `method` and
 * `head` are judged so here, and the others come after the inspection. A hold that a later read, a check
 * under way, the bring-up of the branch or a commit Owlery owes ends by itself
 * carries no mark, and the hold of a release's close carries the one
 * `mergeHold` gives it, since such a close may itself wait for a person. Where
 * the pull request's head is not the branch's, the hold carries none only where
 * Owlery pushed the branch's head and that head holds GitHub's (`ahead`), so
 * GitHub has still to take the push: a head Owlery did not push is the person's
 * to push, and a commit GitHub holds and the branch does not is the person's to
 * bring in. It names `head` only where the work item stands still (`still`),
 * since a session or a chain at work may push or take that commit itself. Where
 * the body does not carry the inspection, it names `several` where the branch has
 * more than one open pull request, `body` where the write of the inspection was
 * refused for what only the person ends (`bodyRefused`) and the work item
 * stands still, since a chain that stopped over that body has told of it, and
 * otherwise Owlery's next try ends it. A
 * check that failed is marked and names nothing, since the line says that check
 * itself. One that ended without judging names `check`, and so do two bases that
 * name different checks, a workflow that failed, and a base changed after GitHub
 * had started workflows of the head. A check GitHub does not list
 * is marked, since a repository that runs no
 * such check never lists it, though GitHub lists the check of a new push a
 * moment after it and the read between them is marked too, and `unlisted` names
 * it for the reads that tell the two apart. A hold on an
 * inspection not cleared is not marked, since the line then reads no cleared
 * inspection, or reads one newer than this read, and the next read judges it.
 * A hold on a read that failed says so in `readFailed`: the repository's facts,
 * a base's `Test runner` that git could not read, whether the check `inspection`
 * judged, the reviews, the rules, the comparison with the base and the workflow
 * runs.
 *
 * Two answers come before these. Where the routing takes no inspection and the
 * head owes nothing more of its route (`uninspected`), no inspection comes, so
 * the merge is the person's, whatever else holds it, and the line waits on it
 * as `route` once the work item stands still. And where commits of marks alone part the branch
 * from the pull request (`marks`), no hold on the two heads is given: the
 * merge is judged by what the daemon itself holds of it at the branch's head,
 * the inspection, the record and a release's close, and answers `send` where
 * none of these holds it. What GitHub lists at the old head, and whether the
 * body carries it, is not asked, since the push replaces both.
 */
export function mergeOwed(given: {
  merge: RouteRows["merge"];
  destination: string | null;
  chosen: boolean;
  chosenBase: string | null;
  /** Why git names no remote to tell the chosen base's name on GitHub by, as the end of a sentence (`github.ts#NoRemoteNamed`), only where it names none. */
  unnamedBase?: string;
  pullRequest: Pick<PullRequest, "state" | "head" | "checks" | "list" | "mergeState" | "inspectionCheck" | "testRunner"> & { base: string; draft: boolean; inspected: boolean };
  head: string;
  /** Why the branch's head holds no one directory of the work item (`merge-waits.ts#headUnplacedSays`), only where it holds none or more than one. */
  unplaced?: string;
  /** Whether the branch's head is or holds the pull request's: where they differ, GitHub then has still to take the branch's, and otherwise its head is a commit made elsewhere, which nothing here brings into the branch. */
  ahead: boolean;
  /** Whether the commits that part the branch from the pull request, which Owlery has not pushed yet, are marks of steps taken alone (`unsent-marks.ts#marksAlone`). */
  marks: boolean;
  /** Whether the routing at the branch's head takes no inspection and that head owes the step `reviewed` (`inspection-state.ts#routeAt`), so no start of the chain is offered. */
  uninspected: boolean;
  /** Whether nothing of the work item runs and its chain does not stand stopped (`merge-holds.ts#standsStill`). */
  still: boolean;
  /** Whether the branch has more than one open pull request (`merge-holds.ts#severalOpen`). */
  several: boolean;
  /** Whether this read owed a write of the inspection into the body and only the person ends what refused it (`pull-request-follow.ts#PullRequestFollow.follow`). */
  bodyRefused: boolean;
  /** The stored pull request's `pushed`, after the read's rewrite of the body. */
  pushed: string;
  inspection: Inspection | null;
  /** What the work item's stored base and the pull request's base say under `Test runner`, at the read that gave the pull request. */
  testRunner: BaseTestRunner;
  personMerges: readonly string[];
  facts: RepositoryFacts | null;
  /** Why `facts` were not read, as the end of a sentence with no full stop. */
  factsUnread?: string;
  unread: UnreadCounts;
  /** The hold of a release's close on the merges into the pull request's base, as the store holds it when this is asked, or null where none holds them. */
  releaseHold: MergeHold | null;
  reads: MergeReads | null;
}): MergeOwed {
  const { pullRequest, facts } = given;
  if (given.merge !== "Owlery" || given.destination !== OPEN_PULL_REQUEST || pullRequest.state !== "open") return { owed: false, why: null };
  const cleared = given.inspection?.state === "cleared";
  // Who ends a hold: `itself`, the `person`, or the person by the hold named, which the line waits on once the inspection is cleared.
  const held = (why: string, ends: "person" | "itself" | Extract<PersonHold, "into" | "draft" | "local" | "method" | "head" | "several" | "body" | "check">): { owed: false; why: string; personHold?: PersonHold; heldForPerson?: true } => ({ owed: false, why, ...(ends === "itself" || ends === "person" || !cleared ? {} : { personHold: ends }), ...(ends === "itself" ? {} : { heldForPerson: true as const }) });
  // A read that failed, which a later one can end, and which the watch counts (`read-failures.ts`).
  const unread = (why: string, ends: "person" | "itself" = "itself"): MergeOwed => ({ ...held(why, ends), readFailed: true });
  if (!given.chosen) return held("The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.", "person");
  if (!cleared && given.uninspected) return { owed: false, why: UNINSPECTED_MERGE_SAYS, ...(given.still ? { personHold: "route" as const } : {}), heldForPerson: true };
  if (given.unnamedBase !== undefined) return held(`${UNNAMED_BASE_SAYS}${given.unnamedBase.replace(/\.+$/u, "")}. It judges the merge again once git names one remote for it.`, "local");
  if (given.chosenBase === null) return held(`The pull request merges into ${pullRequest.base}, and the work item stores no base the person chose the merge into, so Owlery leaves that merge to you.`, "into");
  if (pullRequest.base !== given.chosenBase) return held(`The pull request merges into ${pullRequest.base}, and the person chose the merge into ${given.chosenBase} in Owlery's window, so Owlery does not merge it until it merges into that base.`, "into");
  if (facts === null) return unread(`Owlery merges no pull request while gh repo view does not give the repository's default branch and the merge methods it allows${given.factsUnread === undefined ? "" : `: ${given.factsUnread}`}.`);
  if (!mergesInto(pullRequest.base, false, given.personMerges, facts.defaultBranch)) {
    if (pullRequest.base === facts.defaultBranch) return held(`Owlery never merges into ${pullRequest.base}, the repository's default branch, so that merge is left to you.`, "into");
    const matching = given.personMerges.filter((pattern) => matchesBranch(pullRequest.base, pattern, facts.defaultBranch));
    return held(`Owlery never merges into ${pullRequest.base}, which matches ${matching.join(", ")} of the branches you merge, so that merge is left to you.`, "into");
  }
  if (pullRequest.draft) return held("The pull request is a draft, and Owlery merges none until it is marked ready for review.", "draft");
  if (pullRequest.head !== given.head && !given.marks) return held(`The pull request's head ${pullRequest.head.slice(0, 7)} is not the branch's head ${given.head.slice(0, 7)}, so Owlery does not merge it until the two are one commit.`, given.head === given.pushed && given.ahead ? "itself" : given.still ? "head" : "person");
  if (!cleared && given.unplaced !== undefined && given.pushed !== "") return { owed: false, why: given.unplaced, personHold: "record" };
  if (!cleared) return held("No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.", "itself");
  // What the daemon itself holds of the merge at the head, the record first, or null.
  const own = (): MergeOwed | null => {
    const recorded = recordHoldOf(given.unread);
    if (recorded !== null) {
      const { marked, reversed, unanswered, apart } = given.unread;
      return { owed: false, why: recorded.held, ...(recorded.personHold === undefined ? {} : { personHold: recorded.personHold }), ...(recorded.heldForPerson === undefined ? {} : { heldForPerson: recorded.heldForPerson }), recordHold: { ...(marked === undefined ? {} : { marked }), ...(reversed === undefined ? {} : { reversed }), ...(unanswered === undefined ? {} : { unanswered }), ...(apart === undefined ? {} : { apart }) } };
    }
    return given.releaseHold === null ? null : { owed: false, why: given.releaseHold.says, release: given.releaseHold.release, ...(given.releaseHold.heldForPerson === undefined ? {} : { heldForPerson: given.releaseHold.heldForPerson }) };
  };
  if (given.marks) return own() ?? { owed: "send" };
  if (pullRequest.head !== given.pushed) return given.several ? held(severalSays, "several") : given.bodyRefused ? held(bodyRefusedSays, given.still ? "body" : "person") : held(bodyUnwrittenSays, "itself");
  const conflicts = githubSays(pullRequest.mergeState) === "conflict";
  // The hold of a check GitHub does not list for a pull request in conflict with its base, judged after the base's tip.
  let missing: { why: string; check: string } | null = null;
  const runs = (why: string): MergeOwed => ({ ...held(why, "itself"), running: true });
  const unlisted = (why: string, check: string): MergeOwed => ({ ...held(why, "person"), unlisted: check });
  if (given.testRunner.is === "unreadable") return given.testRunner.differ === true ? held(given.testRunner.says, "check") : unread(given.testRunner.says, "person");
  if (given.testRunner.is === "named") {
    const { name } = given.testRunner;
    const state = pullRequest.testRunner?.name === name ? pullRequest.testRunner.state : "absent";
    if (state === "absent" && conflicts) missing = { why: testRunnerHeldSays(name, state), check: name };
    else if (state === "absent") return unlisted(testRunnerHeldSays(name, state), name);
    else if (state === "pending") return runs(testRunnerHeldSays(name, state));
    else if (state !== "passed") return held(testRunnerHeldSays(name, state), state === "failed" ? "person" : "check");
  }
  if (pullRequest.checks === "pending") return runs("A check on the pull request's head still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.");
  const failed = pullRequest.list.find((check) => check.state === "failed");
  if (pullRequest.checks === "failed") return held(`The check ${failed?.name ?? "of the pull request"} failed on the pull request's head, so Owlery does not merge it until that check passes.`, "person");
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) {
    if (pullRequest.inspectionCheck?.state === "neutral") return held(`The check ${INSPECTION_CHECK} on the pull request's head judged nothing, as a draft's or a hotfix branch's result does, so Owlery does not merge it until a run of it judges the work.`, "check");
    if (pullRequest.inspectionCheck?.state === "passed") return unread(`Owlery could not read from GitHub whether the check ${INSPECTION_CHECK} on the pull request's head judged the work, so it does not merge it until a later read does.`);
    const says = `GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.`;
    if (pullRequest.inspectionCheck !== undefined) return held(says, pullRequest.inspectionCheck.state === "skipped" ? "check" : "person");
    if (!conflicts) return unlisted(says, INSPECTION_CHECK);
    missing ??= { why: says, check: INSPECTION_CHECK };
  }
  const holds = own();
  if (holds !== null) return holds;
  const { reads } = given;
  if (reads === null) return { owed: "read" };
  if (reads.reviews.holds) return reads.reviews.changes.length > 0 ? { owed: false, why: reads.reviews.why, changes: reads.reviews.changes } : unread(reads.reviews.why);
  if (reads.method.method === null) return reads.method.disallowed === true ? held(`${reads.method.why} Allow one on GitHub, and Owlery judges the merge again.`, "method") : unread(reads.method.why);
  if (!reads.tip.holds) return reads.tip.behind === null ? unread(reads.tip.why) : { owed: false, why: reads.tip.why, tip: true };
  if (missing !== null) return unlisted(missing.why, missing.check);
  if (!reads.runs.ended) return reads.runs.reason === "unread" ? unread(reads.runs.why) : held(reads.runs.why, reads.runs.reason === "running" ? "itself" : "check");
  return { owed: true, method: reads.method.method };
}
