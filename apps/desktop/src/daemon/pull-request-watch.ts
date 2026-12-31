// The watch of a work item's pull request, decided from what the watch's
// subject (`daemon-pull-request.ts#PullRequestSubject`) reads: which work
// items the watch follows, whether a read rewrites the body of an
// open pull request for the head GitHub holds, and the sentence it stores
// with the pull request where that rewrite was owed and did not go, and, around
// `chain/pull-request.ts#mergeOwed`, whether the person chose the merge, what
// of the record the person has still to read or take before it, and what a
// read does with `mergeOwed`'s answer and the merge it asked before, and what
// a read that failed leaves standing and says, for an hour too. Each
// function takes what the subject read, and a read it needs only once a check
// passed as a function it calls after that check, so a read the subject
// skipped stays skipped. None of them calls git or `gh`, stores, logs or
// sends a message: the subject keeps each of those acts, and their order.
import { holdingStep, isFindingStep } from "../shared/finding-step";
import { heavyUnread, refusedLines } from "../shared/heavy-decision";
import { LAST_READ_FAILED, heldBefore } from "../shared/merge-left";
import type { Decision, HeavyRead, LeftStep, Unread } from "../shared/protocol-decisions";
import type { PersonHold, PullRequest, RecordHold } from "../shared/protocol-github";
import type { RouteChoice } from "../shared/protocol-route";
import type { MergeOwed, MergeReads } from "./chain/pull-request";
import { type HeadBeside, type UnreadCounts, headApartSays } from "./chain/says";
import { ASKED_OPEN_SAYS, LET_GO_SAYS, type MergeCall, type OpenAfter, TOOK_SAYS, UNKNOWN_SAYS, askedAt, askedBefore, asksAt } from "./merge-end";
import type { QueueRead } from "./merge-queue";
import type { BranchReading } from "./daemon-work-items";
import { mergeWords, owedWords, readDecisionRecord } from "./decision-record-text";

/** A work item as the watch reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface WatchedItem {
  id: number;
  archivedAt: number | null;
  route: Pick<RouteChoice, "destination"> | null;
  pullRequest: Pick<PullRequest, "state"> | null;
}

/** What the watch reads of the daemon beside the store, by the work item's id. */
export interface WatchReads {
  /** Whether the daemon's chain of the work item runs. */
  chainRuns: (id: number) => boolean;
  /** What the daemon last read of the work item's branch, or undefined where it holds no reading. */
  reading: (id: number) => Pick<BranchReading, "route"> | undefined;
}

/** Whether the person chose the merge for the work item in Owlery's window: its stored route's destination is the merge (`repositories.ts#StoredWorkItem`'s `route`), which no file of the branch changes. */
export function mergeChosen(item: Pick<WatchedItem, "route">): boolean {
  return item.route?.destination === "merge";
}

/**
 * Whether a work item owes Owlery a merge, as the watch reads it whether or
 * not a client is connected: the person chose the merge (`mergeChosen`), or
 * the last read of its branch found a routing whose `Merge` row answers
 * `Owlery` (`WorkItem.route`). Whether the merge is made is
 * `chain/pull-request.ts#mergeOwed`'s, read at each read of the pull request,
 * which holds a routing's `Owlery` where the stored route is not the merge
 * and says so on the pull request.
 */
export function owesMerge(item: Pick<WatchedItem, "id" | "route">, reads: Pick<WatchReads, "reading">): boolean {
  return mergeChosen(item) || reads.reading(item.id)?.route?.destination === "merge";
}

/**
 * Whether the watch follows a work item, and reads its pull request on its
 * timer from the daemon's start, whether or not a client is connected: it is
 * not archived, its chain does not run, since its pull request stage stores a
 * newer pull request and its turns and stages read the stored one for a merge
 * (`merged-meanwhile.ts`), and its stored pull request is open. A work item that
 * stores none, or a closed one, is looked for instead
 * (`pull-request-find.ts#lookedFor`). The pull request of an archived work
 * item that a resting chain waits for is read by `archived-pull-request.ts`,
 * which takes none of the decisions here.
 */
export function watches(item: WatchedItem, reads: Pick<WatchReads, "chainRuns">): boolean {
  return item.archivedAt === null && !reads.chainRuns(item.id) && item.pullRequest?.state === "open";
}

/** A rewrite of a pull request's body that failed: the head on GitHub it was for, and the machine's clock when it failed. */
export interface FailedRewrite {
  head: string;
  at: number;
}

/** A rewrite that failed, with the sentence the read that tried it stored (`rewriteFailureSays`), which each read within its rest wait stores again (`unrewrittenSays`). */
export interface SaidRewrite extends FailedRewrite {
  says: string;
  /** Whether only a person's edit of the body lets a later try go (`pull-request-send.ts#followCleared`). */
  heldForPerson?: true;
  /** Whether the head is one of marks Owlery itself sent, whose body then did not go, so a second failed write there is the person's (`pull-request-follow.ts#PullRequestFollow.send`). */
  sent?: true;
}

/** What a read of the watch takes to judge a rewrite of the body, the directory read as `rewriteOf` asks for it. */
export interface RewriteReads {
  /** The daemon's last reading of the branch where it stands at GitHub's head, and otherwise what was read at the branch's head where git names GitHub's head, or undefined where neither stands (`pull-request-follow.ts#PullRequestFollow.follow`). */
  reading: Pick<BranchReading, "head" | "inspection"> | undefined;
  /** The rewrite of the work item's body that last failed, or undefined where none did. */
  failed: FailedRewrite | undefined;
  /** The machine's clock, on which the watch's turns are measured. */
  now: number;
  /** How long a rewrite that failed at a head waits before that head is tried again (`prRestPollMs`). */
  restMs: number;
  /** The one directory of the worktree's records that names the branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: (branch: string) => string | null;
}

/**
 * Whether a read of the watch rewrites the body of the pull request it read
 * (`read`) for the head GitHub holds, with the branch and the directory of the
 * records the body is composed from where it does. It rewrites only an open
 * pull request whose head on GitHub is not the commit the daemon sent, as one
 * the person pushed, of a work item with a branch, where the reading it is
 * given found that head with a cleared inspection, and, where a
 * rewrite at that head failed, only once `restMs` has passed since it failed,
 * so a failure that holds at every try asks `gh` at most once in each rest
 * wait. It then reads the directory, and rewrites nothing where the worktree
 * holds none. The daemon's last reading of the branch can be older than the
 * branch, so the caller asks git whether the branch stands at that head
 * before it rewrites (`pull-request-follow.ts#PullRequestFollow.follow`).
 * Where it gives none, `unrewrittenSays` gives the sentence the read stores.
 */
export function rewriteOf(read: Pick<PullRequest, "state" | "head" | "pushed">, branch: string | null, reads: RewriteReads): { branch: string; directory: string } | null {
  if (branch === null || !rewriteOwed(read, branch, reads.reading)) return null;
  if (rests(read.head, reads)) return null;
  const directory = reads.directory(branch);
  return directory === null ? null : { branch, directory };
}

/** Whether a read owes a rewrite of the body at GitHub's head, `rewriteOf`'s conditions before its rest wait: the pull request is open, its head on GitHub is not the commit the daemon sent, the work item has a branch, and the reading given found that head with a cleared inspection. */
function rewriteOwed(read: Pick<PullRequest, "state" | "head" | "pushed">, branch: string | null, reading: RewriteReads["reading"]): boolean {
  return read.state === "open" && read.head !== read.pushed && branch !== null && reading?.head === read.head && reading.inspection?.state === "cleared";
}

/** Whether a rewrite that failed at the head given still rests: its rest wait has not passed. */
function rests(head: string, reads: Pick<RewriteReads, "failed" | "now" | "restMs">): boolean {
  return reads.failed?.head === head && reads.now - reads.failed.at < reads.restMs;
}

/** What each sentence of a rewrite that was tried and did not go opens with (`rewriteFailureSays`). */
export const NOT_REWRITTEN = "Owlery did not rewrite the pull request's body";

/** Why a rewrite of the body a read owed did not go: a step failed, with its error; the worktree holds no one directory of the work item's records that names the branch; or GitHub listed other than one open pull request of the branch, with how many and the name it listed them under. */
export type Unrewritten = { failed: unknown } | { directory: null } | { listed: number; branch: string };

/**
 * The sentence a read of the watch stores with the pull request
 * (`PullRequest.rewriteFailure`) where it owed a rewrite of the body at
 * GitHub's head and the rewrite did not go: it names that head by its first
 * seven characters, says Owlery did not rewrite the body for it, and gives
 * why, a failed step's own sentence, `gh`'s first line where `gh` failed,
 * with one full stop at its end. Where GitHub listed other than one open
 * pull request, it names the branch it listed them under.
 */
export function rewriteFailureSays(head: string, why: Unrewritten): string {
  const because =
    "failed" in why
      ? (why.failed instanceof Error ? why.failed.message : String(why.failed)).replace(/\.+$/u, "")
      : "directory" in why
        ? "the worktree holds no one directory of the work item's records that names the branch"
        : `GitHub lists ${why.listed === 0 ? "no open pull request" : `${String(why.listed)} open pull requests`} of the branch \`${why.branch}\`, and Owlery rewrites the body only where it lists one`;
  return `${NOT_REWRITTEN} for its head on GitHub, \`${head.slice(0, 7)}\`: ${because}.`;
}

/**
 * The sentence a read stores with the pull request where `rewriteOf` gave
 * it no rewrite, given the same reads, the failed rewrite with the sentence
 * its read stored: none where the read owes no rewrite at GitHub's head;
 * within the rest wait of a failed try at that head, that try's sentence;
 * and otherwise the sentence of a worktree that holds no directory, the one
 * other answer `rewriteOf` gives none for.
 */
export function unrewrittenSays(read: Pick<PullRequest, "state" | "head" | "pushed">, branch: string | null, reads: Pick<RewriteReads, "reading" | "now" | "restMs"> & { failed: SaidRewrite | undefined }): string | undefined {
  if (!rewriteOwed(read, branch, reads.reading)) return undefined;
  if (reads.failed !== undefined && rests(read.head, reads)) return reads.failed.says;
  return rewriteFailureSays(read.head, { directory: null });
}

/** What `unreadBeforeMerge` counts from: the record as the daemon last read it in the worktree, and the record's text at the branch's head and in the worktree. */
export interface UnreadReads {
  /** The record of the work item as the daemon last read it in the worktree (`daemon-record.ts#RecordRead`), each heavy decision with whether the person read it (`heavy-reads.ts#HeavyReads.marked`), or undefined where it holds none. */
  read: { decisions: readonly Pick<Decision, "id" | "says" | "state" | "heavy" | "read">[]; steps: readonly Pick<LeftStep, "does" | "by" | "state">[]; unread: readonly Unread[] } | undefined;
  /** The record's text at the branch's head, or null where the head holds none. */
  committed: string | null;
  /** The record's text in the worktree, or null where the worktree holds none. */
  text: string | null;
  /** The branch, and the record's path from the worktree's top, which a hold on it names. */
  branch: string;
  path: string;
  /** Whether the person read a heavy decision with these texts (`heavy-reads.ts#HeavyReads.holds`). */
  holds: (read: HeavyRead) => boolean;
}

/** What the worktree's record is beside the head's, given its text, null where it holds none or nothing reads it, and whether the daemon refused it or a line of it. */
export function fileHere(text: string | null, refused: boolean): HeadBeside["file"] {
  if (refused) return "unread";
  return text === null || text.trim() === "" ? "gone" : "read";
}

/**
 * What of a work item's record the person has still to read or take before a
 * merge Owlery makes, which `chain/pull-request.ts#mergeOwed` takes as
 * `unread`: how many heavy decisions stand `decided` in the record the daemon
 * last read that the person has not read (`shared/heavy-decision.ts#heavyUnread`),
 * `refused`, the lines of `decisions.md` that were not read, since what stands
 * there may be such a decision (`shared/heavy-decision.ts#refusedLines`);
 * how many steps but those that hold a finding
 * (`shared/finding-step.ts#isFindingStep`) stand `left`, counting as left too each
 * such step the worktree's record holds taken and the record at the head does not,
 * as while the commit of a "Mark taken" is still being made
 * (`decision-record-text.ts#owedWords`). Such a step still holds the merge:
 * its commit is still owed, and the merge carries it, so no merge goes out
 * at the head before it, and `marked` counts those among them
 * (`decision-record-text.ts#mergeWords`); and `apart`, the sentence of what the
 * head alone holds.
 *
 * The merge takes the head and the person reads the worktree, so both are
 * judged. A heavy decision that stands decided at the head holds the merge
 * unless the person read it with the head's own texts. Where the worktree's
 * record shows the same one, it is counted there once. Where the worktree
 * holds it reversed, it counts as a reversal alone. In every other state of
 * the worktree's record, which is missing, emptied, unreadable, reworded or
 * changed in another way, it is `apart`. So is a step the head holds left that
 * the worktree's record does not hold, or holds as a finding's under the same
 * id, and each line of the head's record that was not read, whatever the
 * worktree's holds, since only a commit ends that one.
 * A finding's step is counted neither left nor marked, in either record: the
 * issue it files or the list it stands in changes nothing of the pull request,
 * and a mark that held the merge would have the person wait for what the step
 * left alone does not hold. Neither is the step beside a decision whose
 * reversal `reversed` counts: the merge waits for that reversal, whose commit
 * holds the step taken too.
 * A reversal of the person's holds the merge whatever its decision weighs,
 * since the merge would go out without that word, and stands in one of two
 * counts. `reversed` counts each that the worktree's record holds and the
 * record at the head does not (`owedWords`), which waits for Owlery's own
 * commit of it. `unanswered` counts each decision that stands `reversed` at
 * the head, which no fix pass has taken in.
 * A heavy decision with no mark counts as unread, and where the worktree
 * holds no record no step is counted as marked.
 */
export function unreadBeforeMerge(given: UnreadReads): UnreadCounts {
  const here = readDecisionRecord(given.text ?? "");
  const head = readDecisionRecord(given.committed ?? "");
  const holding = (given.read?.steps ?? []).filter(holdingStep).length;
  const findings = new Set(here.steps.filter(isFindingStep).map((step) => step.id));
  const owed = given.text === null ? { taken: [], reversed: [] } : mergeWords(here.steps, owedWords(given.committed, given.text));
  const marked = owed.taken.length;
  const refused = refusedLines(given.read?.unread ?? []);
  const weighed = head.decisions.flatMap(({ id, decided, heavy, state }) => (state.is === "decided" && heavy !== null ? [{ id, says: decided, heavy }] : []));
  const undone = new Set(owed.reversed);
  const reversed = undone.size;
  const unanswered = head.decisions.filter(({ state }) => state.is === "reversed").length;
  // Only a decision the daemon's own read gives the lists is counted there, and shown to the person there.
  const shown = (read: HeavyRead): boolean => (given.read?.decisions ?? []).some(({ id, says, heavy, state }) => state === "decided" && id === read.id && says === read.says && heavy === read.heavy);
  const alone = weighed.filter((read) => !undone.has(read.id) && !given.holds(read) && !shown(read)).length;
  const lost = head.steps.filter((step) => holdingStep(step) && !here.steps.some(({ id }) => id === step.id && !findings.has(id))).length;
  const unread = head.refusals.length + head.notices.length;
  return {
    heavy: (given.read?.decisions ?? []).filter(heavyUnread).length,
    steps: holding + marked,
    refused,
    ...(marked === 0 ? {} : { marked }),
    ...(reversed === 0 ? {} : { reversed }),
    ...(unanswered === 0 ? {} : { unanswered }),
    ...(alone + lost + unread === 0 ? {} : { apart: headApartSays({ branch: given.branch, path: given.path, file: fileHere(given.text, refused.length > 0) }, { heavy: alone, steps: lost, refused: unread }) }),
  };
}

/** A merge the watch asked of GitHub that no read has found merged: the head and the checks it was asked at (`merge-end.ts#asksAt`); the hold it left, as the read after it judged it, whether that hold is the person's, and `took` where GitHub took the merge; and `unread`, how the call ended, only while no read of the pull request has answered since, by which the next that answers judges it. */
export interface MergeAsk extends Pick<OpenAfter, "personHold" | "took"> {
  asked: string;
  held: string | null;
  unread?: MergeCall;
}

/** The merge GitHub took that the stored pull request (`stored`) says, for a daemon that started since and holds none of its own asks, or null where it says none at the address and the base the read gave: the hold it stores says that GitHub took the merge or let it go, and its head and checks are those the merge was asked at, as each later read at others would have judged the merge anew. So a daemon that starts again asks no second merge of a pull request that stands in a merge queue. */
export function tookBefore(stored: PullRequest | null, viewed: Pick<PullRequest, "url" | "base">): MergeAsk | null {
  if (stored === null || stored.url !== viewed.url || stored.base !== viewed.base) return null;
  const asked = askedAt(stored);
  if (stored.personHold === "queue") return { asked, held: LET_GO_SAYS, personHold: "queue", took: true };
  return stored.held?.startsWith(TOOK_SAYS) === true ? { asked, held: TOOK_SAYS, took: true } : null;
}

/**
 * The merge asked before (`ask`), as a read of the queue finds it now
 * (*Scope* item 3 of #2016): where GitHub took it and it was asked at the head
 * and the checks this read names (`asks`), `queue` is asked whether GitHub
 * still has it in hand. One GitHub let go is the person's, one it holds waits
 * for nobody, and a read that failed leaves the ask as it was and says so in
 * `unread`. Any other ask is given as it is, and asks nothing.
 */
export async function askInQueue(ask: MergeAsk | undefined, asks: string, queue: () => Promise<QueueRead>): Promise<{ ask: MergeAsk | undefined; unread: boolean }> {
  if (ask?.took !== true || ask.asked !== asks) return { ask, unread: false };
  const { is } = await queue();
  if (is === "unread") return { ask, unread: true };
  return { ask: is === "let-go" ? { asked: ask.asked, held: LET_GO_SAYS, personHold: "queue", took: true } : { asked: ask.asked, held: TOOK_SAYS, took: true }, unread: false };
}

/** What a read of the watch does with `mergeOwed`'s answer: gives the pull request with the hold it names, or with none where that is null, and with the version of the release that holds the merge, `release`, only where one does, and `personHold` only where the line waits for the person on the hold (`PersonHold`), a call GitHub did not make (`merge-end.ts#openAfter`) and one its queue let go among them, `heldForPerson` only where a person's act alone ends the hold, `readFailed` only where the hold is a read that failed, `unlisted` only where a check GitHub does not list holds it, `running` only where one that still runs does, with `recordHold` where the record holds the merge; or takes the base's turn and reads what the merge takes of GitHub (`chain/pull-request.ts#MergeReads`), for a merge at the head and the checks `reads` names. */
export type MergeTurn = { holds: string | null; release?: string; personHold?: PersonHold; heldForPerson?: true; readFailed?: true; unlisted?: string; running?: true; recordHold?: RecordHold } | { reads: string };

/** Whether a merge of the pull request at `url` whose end no read has said still holds the merges into its base, from the work item as the store holds it (`merge-turns.ts#UnreadMerge.stands`): it stands listed and not archived, and does not store that pull request merged or closed. */
export function unreadStands(item: { archivedAt: number | null; pullRequest: Pick<PullRequest, "state" | "url"> | null } | undefined, url: string): boolean {
  return item !== undefined && item.archivedAt === null && !(item.pullRequest?.url === url && item.pullRequest.state !== "open");
}

/**
 * What a read of the watch does with `chain/pull-request.ts#mergeOwed`'s
 * answer (`owed`), at the branch's head it read (`head`) and the checks GitHub
 * listed (`viewed`): where the merge is not owed, the hold `mergeOwed` gives, with
 * the release whose close it names and whether it waits for the person's read, which is none where nothing was asked of
 * Owlery; where it is owed, or waits on `MergeReads`, and a merge was asked
 * before at the same head and checks (`earlier`), the hold that merge left,
 * whether it went through or not, so a merge is asked again only once the
 * head or the checks change; and otherwise it reads for the merge.
 */
export function mergeTurn(owed: MergeOwed, head: string, viewed: Pick<PullRequest, "list" | "listCount">, earlier: MergeAsk | undefined): MergeTurn {
  if (owed.owed === false) return { holds: owed.why, ...(owed.tip === true || owed.release === undefined ? {} : { release: owed.release }), ...(owed.tip === true || owed.personHold === undefined ? {} : { personHold: owed.personHold }), ...(owed.tip === true || owed.heldForPerson === undefined ? {} : { heldForPerson: owed.heldForPerson }), ...(owed.tip === true || owed.readFailed === undefined ? {} : { readFailed: owed.readFailed }), ...(owed.tip === true || owed.unlisted === undefined ? {} : { unlisted: owed.unlisted }), ...(owed.tip === true || owed.running === undefined ? {} : { running: owed.running }), ...(owed.tip === true || owed.recordHold === undefined ? {} : { recordHold: owed.recordHold }) };
  const asks = asksAt(head, viewed);
  if (earlier?.asked === asks) return { holds: earlier.held, ...(earlier.personHold === undefined ? {} : { personHold: earlier.personHold }), ...(earlier.personHold === "queue" ? { heldForPerson: true as const } : {}) };
  return { reads: asks };
}

/** A pull request a read of the watch gave, with the hold on its merge: the sentence, and of the rest only what the hold gives (`chain/pull-request.ts#MergeOwed`). */
export function withHold(read: PullRequest, hold: { why: string; changes?: (string | null)[]; release?: string; personHold?: PersonHold; heldForPerson?: true; recordHold?: RecordHold }): PullRequest {
  const { why, changes, release, personHold, heldForPerson, recordHold } = hold;
  return { ...read, held: why, ...(changes === undefined ? {} : { changesHold: changes }), ...(release === undefined ? {} : { releaseHold: release }), ...(personHold === undefined ? {} : { personHold }), ...(heldForPerson === undefined ? {} : { heldForPerson }), ...(recordHold === undefined ? {} : { recordHold }) };
}

/**
 * How a read of the watch ended for a merge the person gave Owlery (H7 of
 * #2016): it judged the merge, whatever it answered; it judged none and failed
 * at nothing, as where the worktree was busy or a change of the route waits
 * for its commit, or where the read of the merge queue failed; or `gh` or git
 * failed or gave an answer that does not read,
 * with `why` as a sentence, or null where the pull request's `failure` says
 * it, and in `past` the holds of the person's that this read found ended
 * before it failed, or `all` where it found the merge owed.
 */
export type ReadCame = { is: "judged" } | { is: "neither" } | { is: "failed"; why: string | null; past: Past };

/** What a read can find ended: a hold of the person's, or the `changes` a review requested, which no `PersonHold` names. */
type Ended = PersonHold | "changes";

/** The holds of the person's a read found ended before it failed, or `all` of them. */
type Past = readonly Ended[] | "all";

/** The holds that a merge judged beyond the repository's facts has none of (`chain/pull-request.ts#mergeOwed`): each comes before its checks, which are the next it can fail to read. */
const BEFORE_CHECKS: readonly PersonHold[] = ["into", "draft", "head", "several", "body"];

/** The holds that a merge owed on every condition but the reads of GitHub has none of (`chain/pull-request.ts#mergeOwed`'s `read`). */
const BEFORE_READS: readonly PersonHold[] = [...BEFORE_CHECKS, "read", "record", "reversal", "step"];

/** The holds a read that judged the merge up to a read that failed found ended (`ReadCame`'s `past`): the folder and the branch stand, the two heads are one commit where they are (`oneHead`), and `listed` counts the open pull requests of the branch where the read listed them; where it read the repository's `facts`, what the merge is judged by before its checks; and where `read` the merge was owed but for the reads of GitHub. */
export function endedBefore({ oneHead, listed, facts, read }: { oneHead: boolean; listed: number | undefined; facts: boolean; read: boolean }): readonly PersonHold[] {
  return ["folder", "branch", ...(read ? BEFORE_READS : facts ? BEFORE_CHECKS : [...(oneHead ? ["head" as const] : []), ...(listed !== undefined && listed <= 1 ? ["several" as const] : [])])];
}

/** The holds the reads of GitHub for a merge found ended, each by a read of its own that came through, whatever became of the others: the reviews hold nothing, a merge method is allowed, the head holds the base's tip, and nothing of the head's workflow runs holds the merge, which ends a hold on a check, or the one GitHub does not list still holds it (`unlisted`). */
export function readsEnded({ reviews, method, tip, runs }: MergeReads, unlisted: boolean): readonly Ended[] {
  return [...(reviews.holds ? [] : ["changes" as const]), ...(method.method === null ? [] : ["method" as const]), ...(tip.holds ? ["local" as const, "base" as const, "start" as const] : []), ...(runs.ended && !unlisted ? ["check" as const] : [])];
}

/** What the hold of a read that failed ends with. */
export const READS_AGAIN = "Owlery reads it again at its next read of the pull request.";

/** What a read of the watch made of a merge: the pull request to store, and how the read ended for the merge (`ReadCame`). */
export interface MergeRead {
  read: PullRequest;
  came: ReadCame;
  /** Whether this read sent marks to GitHub (`pull-request-follow.ts#PullRequestFollow.send`), so the next one is due soon: GitHub lists the checks a push starts some seconds after it. */
  sent?: true;
}

/** A read that judged the merge. */
export const judgedAs = (read: PullRequest): MergeRead => ({ read, came: { is: "judged" } });

/** A read that judged no merge and failed at nothing, with the sentence that says why (`merge-waits.ts#askedNoneSays`). */
export const askedNone = (read: PullRequest, why: string): MergeRead => ({ read: { ...read, held: why }, came: { is: "neither" } });

/** A read of the merge that failed, with its sentence and the hold it leaves, and the holds it found ended before that. */
export const failedAs = (read: PullRequest, hold: Parameters<typeof withHold>[1], past: Past): MergeRead => ({ read: withHold(read, { ...hold, why: `${hold.why} ${READS_AGAIN}` }), came: { is: "failed", why: hold.why, past } });

/** Whether a check that will not judge still stands as it did, by what a read gave of the checks: the same head and base, the same state of the check `inspection` and of the one named in `Test runner`, and no check that runs or failed since, as one run again does. */
function checksStand(before: PullRequest, read: PullRequest): boolean {
  const named = ({ head, base, inspectionCheck, testRunner }: PullRequest): string => JSON.stringify([head, base, inspectionCheck?.state, testRunner?.name, testRunner?.state]);
  return named(read) === named(before) && (read.checks === before.checks || (read.checks !== "pending" && read.checks !== "failed"));
}

/**
 * Whether the hold the last read to come through left is still the line's
 * after a read that failed, given what that read learnt of the pull request
 * before it failed, and what the daemon itself tells ended
 * (`merge-holds.ts#endedHere`), both in `past`: a request for changes, or a hold of the person's that
 * nothing the read gave ends. A merge GitHub refused, a conflict and a head
 * that was not the branch's were found at a head, so another head ends them; a
 * second pull request, and a body Owlery cannot write into, end once the body
 * carries the inspection at GitHub's
 * head; a check that will not judge once the checks stand otherwise
 * (`checksStand`); and a merge the queue let go once the head or the checks
 * change, as Owlery asks again there.
 */
function holdKept(before: PullRequest, read: PullRequest, past: Past): boolean {
  if (past === "all") return false;
  if ((before.changesHold ?? []).length > 0) return !past.includes("changes");
  const { personHold } = before;
  if (personHold === undefined || personHold === "unread" || past.includes(personHold)) return false;
  if (personHold === "draft") return read.draft !== false;
  if (personHold === "head") return read.head === before.head;
  if (personHold === "several" || personHold === "body") return read.pushed !== read.head;
  if (personHold === "check") return checksStand(before, read);
  if (personHold === "queue") return askedAt(read) === askedAt(before) && read.base === before.base;
  if (personHold === "call" || personHold === "base") return read.head === before.head && read.base === before.base;
  return !(personHold === "into" || personHold === "local" || personHold === "method" || personHold === "start") || read.base === before.base;
}

/** Whether a read that gave no pull request (`why` null) still carries a stored hold that has ended. The lists judge one on the record anew at each send (`heavy-reads.ts#holdShown`), so that one stays. */
const stale = (before: PullRequest, read: PullRequest, why: string | null, past: Past): boolean => why === null && before.recordHold === undefined && read.personHold !== undefined && past.includes(read.personHold);

/** The pull request without the hold of the person's it carries. */
export function withoutHold({ held: _, personHold: __, heldForPerson: ___, ...rest }: PullRequest): PullRequest {
  return rest;
}

/** The sentence of a merge whose reads have failed since `since`, for an hour at least, at `now`: how long, the last failure's own words where the pull request's `failure` does not say them, and what ends it. Where Owlery `asked` GitHub for the merge before (`merge-end.ts#askedBefore`), GitHub may have made it, and the sentence says so; but a failure with words of its own (`ReadCame`) comes after the pull request was read open, unless it is the read after that very call. */
export function unreadHourSays(since: number, now: number, why: string | null, asked: boolean): string {
  const hours = Math.floor((now - since) / 3_600_000);
  const span = hours > 1 ? `${String(hours)} hours` : "an hour";
  const words = why === null ? "" : ` ${why}`;
  const became = why === null ? `${UNKNOWN_SAYS}.` : askedBefore(why) ? why : `${ASKED_OPEN_SAYS}.${words}`;
  if (asked) return `For ${span} Owlery could not read ${why === null ? "the pull request, whose merge it asked GitHub for" : "what the merge needs"}. ${became} Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.`;
  return `For ${span} Owlery could not read what the merge needs, so it does not merge the pull request.${words} Owlery goes on reading, and judges the merge at the first read that comes through. Where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right, or merge the pull request on GitHub yourself.`;
}

/** The pull request to store after a read that judged no merge and failed at nothing: with the hold of an hour of failed reads that the stored one carries, which only a read that judges the merge ends, and otherwise as the read gave it. */
export function withNoJudgment(before: PullRequest, read: PullRequest): PullRequest {
  return before.personHold !== "unread" || before.unreadSince === undefined ? read : { ...withHold(read, { why: before.held ?? "", personHold: "unread", heldForPerson: true }), unreadSince: before.unreadSince };
}

/**
 * The pull request to store after a read that failed (`ReadCame`), `before`
 * being the stored one and `read` what the read gave. A hold the last read to
 * come through left keeps its place (`holdKept`), with the failure said after
 * it (`merge-left.ts#LAST_READ_FAILED`), since the line waits for the person
 * already. Otherwise `hour` says that the reads have failed for an hour: the
 * hold is then `unread`, the person's, where the inspection reads cleared,
 * and the sentence with no such value before that. With neither, the read
 * stands as it was given, without a stored hold that has ended, which a read
 * that gave no pull request still carries.
 */
export function withFailedRead(before: PullRequest, read: PullRequest, { why, past }: Extract<ReadCame, { is: "failed" }>, hour: { since: number; now: number; cleared: boolean } | null): PullRequest {
  if (holdKept(before, read, past)) {
    // A call of `gh pr view` that failed left everything of the read before it, and says so in `failure`.
    if (why === null) return read;
    const { held, changesHold, personHold, heldForPerson, recordHold } = before;
    return withHold(read, { why: `${heldBefore(held ?? "")}${LAST_READ_FAILED}${why} ${READS_AGAIN}`, changes: changesHold, personHold, heldForPerson, recordHold });
  }
  if (hour === null) return stale(before, read, why, past) ? withoutHold(read) : read;
  const { held: _, changesHold: __, releaseHold: ___, personHold: ____, unreadSince: _____, recordHold: ______, ...rest } = read;
  return { ...rest, held: unreadHourSays(hour.since, hour.now, why, askedBefore(before.held ?? "") || askedBefore(why ?? "")), ...(hour.cleared ? { personHold: "unread" as const, unreadSince: hour.since } : {}), heldForPerson: true };
}
