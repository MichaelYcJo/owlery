// A delegated merge of a pull request that declares no work item
// (`frame/design.md` H1 and *Scope* item 4 of #1107): the merge the close of a
// release makes of the release's pull request into the default branch
// (`daemon-release-close.ts`). The caller has judged the pull request from its
// view and from git, with no further read of GitHub, and the merge is owed on
// those. `delegatedMerge` then takes the merge's turn of the pull request's
// base (`merge-turns.ts`) and asks nothing of GitHub before the turn is ready;
// in the turn it first reads the pull request of another merge into the base
// whose end no read has said, which holds this one while GitHub does not
// answer for it; it then reads the repository's merge methods with every review of the
// pull request, the method the base's rules allow, the workflow runs at the
// head and whether the head holds the base's tip, all at once, and judges the
// runs as a work item's merge does (`merge-runs.ts`).
// Where the head lacks commits of the base and the caller gave a read of what
// they change, as the close gives one for the release's pull request
// (`base-adds-nothing.ts`), it makes that read too, of the tip GitHub's
// comparison names, and a tip whose commits change nothing stands as one the
// head holds. It hands the reads to the
// caller's judgment, a request for changes first; it
// reads the message GitHub would write into the merge's commit
// (`merge-message.ts`), but for a rebase; it reads the pull request's base again (`base-again.ts#readBaseAgain`), as its
// last read of GitHub, against the base the caller judged; and it calls `gh pr
// merge` with the method, the message where GitHub's would close an issue the
// description does not, and `--match-head-commit` at the head the caller
// read, with no call of `gh` between that read and the merge. Once that call
// has ended, whatever it answered, it reads the pull request again in the
// turn, and that read says what became of the merge (`merge-end.ts`, #1641).
// It ends the turn whatever came of those steps, once each read it began in
// the turn has settled. Where a step holds, no later step runs. It stores
// nothing, and keeps in the memory the caller gives it the call that left the
// pull request open: the caller keeps the sentence it gives.
import type { GhRead } from "./check-output";
import { readBaseAgain } from "./base-again";
import { type BaseTip, readBaseTip } from "./base-tip";
import type { MergeMethod, MergeReads } from "./chain/pull-request";
import { type GitHubCli, type Viewed, ghCall, mergePullRequest, repositoryFacts, viewPullRequest } from "./github";
import { readRuns } from "./head-runs";
import { CLOSE_ASKS_AGAIN, LET_GO_SAYS, type MergeCalls, TOOK_SAYS, asksAt, failedLine, mergeBecame } from "./merge-end";
import { readMergeMessage } from "./merge-message";
import { readMergeMethod } from "./merge-method";
import { readQueue } from "./merge-queue";
import { readMergeReviews } from "./merge-reviews";
import { runsForMerge } from "./merge-runs";
import { type MergeTurns, unreadSays } from "./merge-turns";
import { type CloseWait, closeWait, waitOf } from "./release-close-stops";

/** The caller's judgment of the reads the merge makes in its turn: the merge owed with its method, or not owed with what holds it. `read` stands for an answer that asks for the reads again, which a judgment given the reads does not give, and holds the merge with no sentence. */
export type MergeJudged = { owed: true; method: MergeMethod } | ({ owed: false } & CloseWait) | { owed: "read" };

/** What of the commits of the base a head lacks holds its merge, as one sentence, with `readFailed` where that was not read, so a later read may answer otherwise. */
export interface Lacked {
  why: string;
  readFailed?: true;
}

/** What a delegated merge is given. */
export interface DelegatedMerge {
  /** The repository's folder, which keys the turns of its bases (`merge-turns.ts#MergeTurns.take`). */
  folder: string;
  /** The person's `gh` in that folder; its `ended` ends each call under way and starts none after it fired. */
  cli: GitHubCli;
  /** The turns of the merges into each base, which the watch's merges and a person's press of "Merge" take too. */
  turns: Pick<MergeTurns, "take" | "answered" | "leaveUnread" | "unreadInto">;
  /** What the merge merges, as a sentence names it (`merge-turns.ts#UnreadMerge.of`). */
  of: string;
  /** The calls of these merges the daemon made before (`merge-end.ts#MergeCalls`), which every read of a release's close is given. */
  calls: MergeCalls;
  /** The pull request as the caller's view read and judged it: its address, its number, the base it judged, the head the merge names, and its checks. */
  pullRequest: Pick<Viewed, "url" | "number" | "base" | "head" | "list" | "listCount">;
  /** Judges the reads of the turn. */
  judge: (reads: MergeReads) => MergeJudged;
  /** What of the commits of the base that the head lacks holds the merge (`Lacked`), or null where they change nothing and the merge goes on over them (`base-adds-nothing.ts#baseChangeSays`). It is asked in the turn, only where GitHub's comparison read and says the head lacks some, with the commit it names as the base's tip, or none where it names none, and never throws. A merge given none is held on any commit the head lacks. */
  lacked?: (tip: string | undefined) => Promise<Lacked | null>;
  /** Begins the merge where what the caller judged of the store still stands, and gives what ends it, or null where that stands no more. It is asked after the turn of the base and GitHub answered, which can take minutes. Between it and the start of the merge's `gh` only git's configuration is read. Where it gives null, no merge is asked and no sentence given, and the caller's next read judges anew. Its end comes once the read after the call has ended, or the call where no read follows. */
  begins: () => (() => void) | null;
}

/** How a delegated merge ended: Owlery asked it and GitHub reads the pull request merged after the call, as that read gave it; or no read found it merged, with the sentence of what held it or of what became of the call, and null where nothing is to be said, as where the daemon's close ended the turn's wait or what the caller judged stands no more (`DelegatedMerge.begins`), and who ends it, as a `CloseWait` says it. A hold of the judgment is the judgment's; a call GitHub refused at the head it named and a merge GitHub took and let go are the stop `merge` at the head, and a pull request closed after the call is `held` there; a read that failed is a read's to end, and one of the merge queue that failed says nothing (`undecided`). */
export type DelegatedMergeEnd = { asked: true; after: Viewed } | ({ asked: false } & Omit<CloseWait, "says"> & { says: string | null });

/** Merges the pull request given in its turn of its base, after the reads of the turn, the caller's judgment of them and the reads of its message and of its base again, and judges what became of the call from the read after it. One that GitHub took a merge of at the same head and checks, and that the caller's view reads open still, is asked no second one: a read says whether GitHub still has it in hand (`merge-queue.ts`), and one GitHub let go is the person's; one whose call did not end well is asked again at the caller's next read, which has read it open first. A read after the call that fails gives the sentence that Owlery does not know, which `calls` keeps. A call of `gh` that throws in the reads of the turn, `gh repo view`, throws out of it, after the turn has ended. Where one of the turn's reads made at once throws, the others are waited for before the turn ends, so no `gh` of the merge runs on after it or after the throw (#1755). */
export async function delegatedMerge({ folder, cli, turns, of, calls, pullRequest, judge, lacked, begins }: DelegatedMerge): Promise<DelegatedMergeEnd> {
  const { url, number, base, head } = pullRequest;
  const ask: GhRead = (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd);
  const readTip = async (): Promise<BaseTip> => {
    const tip = await readBaseTip(ask, base, head);
    if (tip.holds || tip.behind === null || lacked === undefined) return tip;
    const why = await lacked(tip.tip);
    if (why === null) return { holds: true, why: null };
    // What was not read holds as a comparison that was not.
    return { ...tip, why: why.why, ...(why.readFailed === true ? { behind: null } : {}) };
  };
  // The caller has just read the pull request open.
  const asks = asksAt(head, pullRequest);
  calls.answered(url);
  turns.answered(url);
  const closed = (): boolean => cli.ended?.aborted === true;
  if (calls.took(url, asks)) {
    const { is } = await readQueue(ask, url, number);
    if (closed()) return { asked: false, says: null };
    const holds = calls.letGo(url, is) ? closeWait(LET_GO_SAYS, "merge", head) : closeWait(TOOK_SAYS, "itself", head);
    return { asked: false, ...holds, ...(is === "unread" ? { undecided: true as const } : {}) };
  }
  const turn = turns.take(folder, base);
  let ends: (() => void) | null = null;
  try {
    await turn.ready;
    if (closed()) return { asked: false, says: null };
    // Another merge into the base whose end no read has said is read before the turn reads the tip that merge may have moved.
    const unread = await turns.unreadInto(folder, base, (other) => viewPullRequest(cli, other));
    const reads = [readMergeReviews(ask, url, number), repositoryFacts(cli).then(({ methods }) => readMergeMethod(ask, base, methods)), readRuns(ask, head), readTip()] as const;
    // `Promise.all` throws at the first read that fails, while the others' processes still run.
    const [reviews, method, read, tip] = await Promise.all(reads).finally(() => Promise.allSettled(reads));
    const owing = judge({ reviews, method, runs: await runsForMerge(ask, read, reviews, { number, head }), tip });
    if (owing.owed === "read") return { asked: false, says: null };
    if (!owing.owed) return { asked: false, ...waitOf(owing) };
    if (unread !== null) return { asked: false, says: unreadSays(base, unread) };
    const message = await readMergeMessage(ask, url, owing.method);
    if (message.is === "unread") return { asked: false, ...closeWait(message.why, "read", head) };
    // `--match-head-commit` pins the head on GitHub and nothing pins the base, so the base is the last read of GitHub before the merge.
    const again = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), url, base);
    if (!again.stands) return { asked: false, ...closeWait(again.why, again.unread === true ? "read" : "itself", head) };
    ends = begins();
    if (ends === null) return { asked: false, says: null };
    let failed: string | null = null;
    try {
      await mergePullRequest(cli, url, owing.method, head, message.message);
    } catch (error) {
      failed = failedLine(error);
    }
    // The daemon's close ended the call or comes before the read after it: the next daemon reads the pull request before any call.
    if (closed()) return { asked: false, says: null };
    const became = await mergeBecame(() => viewPullRequest(cli, url), { head, base, required: method.why === null ? (method.required ?? []) : [], failed }, CLOSE_ASKS_AGAIN);
    if (became.is === "merged") return { asked: true, after: became.after };
    if (became.is === "closed") return { asked: false, ...closeWait("GitHub reads the pull request closed without a merge after Owlery asked to merge it.", "held", head) };
    if (became.is === "unread") turns.leaveUnread(folder, base, { url, of });
    calls.keep(url, { asks, took: failed === null, unread: became.is === "unread" ? became.held : null });
    return { asked: false, ...closeWait(became.held, became.is === "unread" ? "read" : became.personHold === undefined ? "itself" : "merge", head) };
  } finally {
    ends?.();
    turn.end();
  }
}
