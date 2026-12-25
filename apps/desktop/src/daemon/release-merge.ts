// A delegated merge of a pull request that declares no work item
// (`frame/design.md` H1 and *Scope* item 4 of #1107): the merge the close of a
// release makes of the release's pull request into the default branch
// (`daemon-release-close.ts`). The caller has judged the pull request from its
// view and from git, with no further read of GitHub, and the merge is owed on
// those. `delegatedMerge` then takes the merge's turn of the pull request's
// base (`merge-turns.ts`) and asks nothing of GitHub before the turn is ready;
// in the turn it reads the repository's merge methods with every review of the
// pull request, the method the base's rules allow, the newest run of each
// workflow at the head and whether the head holds the base's tip, all at once.
// Where the head lacks commits of the base and the caller gave a read of what
// they change, as the close gives one for the release's pull request
// (`base-adds-nothing.ts`), it makes that read too, of the tip GitHub's
// comparison names, and a tip whose commits change nothing stands as one the
// head holds. It hands the reads to the
// caller's judgment, a request for changes first; it
// reads the pull request's base again (`base-again.ts#readBaseAgain`), as its
// last read of GitHub, against the base the caller judged; and it calls `gh pr
// merge` with the method and `--match-head-commit` at the head the caller
// read, with no call of `gh` between that read and the merge. It ends the turn
// whatever came of those steps, once each read it began in the turn has
// settled, and reads the pull request again where the merge went through.
// Where a step holds, no later step runs. It stores nothing and keeps no
// sentence: the caller keeps what it gives.
import type { GhRead } from "./check-output";
import { readBaseAgain } from "./base-again";
import { type BaseTip, readBaseTip } from "./base-tip";
import type { MergeMethod, MergeReads } from "./chain/pull-request";
import { type GitHubCli, type Viewed, ghCall, mergePullRequest, repositoryFacts, viewPullRequest } from "./github";
import { readHeadRuns } from "./head-runs";
import { readMergeMethod } from "./merge-method";
import { readMergeReviews } from "./merge-reviews";
import type { MergeTurns } from "./merge-turns";
import { mergeRefusedSays } from "./pull-request-watch";

/** The caller's judgment of the reads the merge makes in its turn: the merge owed with its method, or not owed with the sentence of the hold. `read` stands for an answer that asks for the reads again, which a judgment given the reads does not give, and holds the merge with no sentence. */
export type MergeJudged = { owed: true; method: MergeMethod } | { owed: false; says: string } | { owed: "read" };

/** What a delegated merge is given. */
export interface DelegatedMerge {
  /** The repository's folder, which keys the turns of its bases (`merge-turns.ts#MergeTurns.take`). */
  folder: string;
  /** The person's `gh` in that folder; its `ended` ends each call under way and starts none after it fired. */
  cli: GitHubCli;
  /** The turns of the merges into each base, which the watch's merges and a person's press of "Merge" take too. */
  turns: Pick<MergeTurns, "take">;
  /** The pull request as the caller's view read and judged it: its address, its number, the base it judged and the head the merge names. */
  pullRequest: Pick<Viewed, "url" | "number" | "base" | "head">;
  /** Judges the reads of the turn. */
  judge: (reads: MergeReads) => MergeJudged;
  /** What of the commits of the base that the head lacks holds the merge, as one sentence, or null where they change nothing and the merge goes on over them (`base-adds-nothing.ts#baseChangeSays`). It is asked in the turn, only where GitHub's comparison read and says the head lacks some, with the commit it names as the base's tip, or none where it names none, and never throws. A merge given none is held on any commit the head lacks. */
  lacked?: (tip: string | undefined) => Promise<string | null>;
}

/** How a delegated merge ended: the merge went through, with the pull request as GitHub read it again after; or no merge went through, with the sentence of what held it or of GitHub's refusal, and null where nothing is to be said, as where the daemon's close ended the turn's wait. */
export type DelegatedMergeEnd = { asked: true; after: Viewed } | { asked: false; says: string | null };

/** Merges the pull request given in its turn of its base, after the reads of the turn, the caller's judgment of them and the read of its base again. A call of `gh` that throws in the reads of the turn, `gh repo view` or a read of the pull request again after the merge, throws out of it, after the turn has ended. Where one of the turn's reads made at once throws, the others are waited for before the turn ends, so no `gh` of the merge runs on after it or after the throw (#1755). */
export async function delegatedMerge({ folder, cli, turns, pullRequest, judge, lacked }: DelegatedMerge): Promise<DelegatedMergeEnd> {
  const { url, number, base, head } = pullRequest;
  const ask: GhRead = (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd);
  const readTip = async (): Promise<BaseTip> => {
    const tip = await readBaseTip(ask, base, head);
    if (tip.holds || tip.behind === null || lacked === undefined) return tip;
    const why = await lacked(tip.tip);
    return why === null ? { holds: true, why: null } : { ...tip, why };
  };
  const turn = turns.take(folder, base);
  try {
    await turn.ready;
    if (cli.ended?.aborted === true) return { asked: false, says: null };
    const reads = [readMergeReviews(ask, url, number), repositoryFacts(cli).then(({ methods }) => readMergeMethod(ask, base, methods)), readHeadRuns(ask, head), readTip()] as const;
    // `Promise.all` throws at the first read that fails, while the others' processes still run.
    const [reviews, method, runs, tip] = await Promise.all(reads).finally(() => Promise.allSettled(reads));
    const owing = judge({ reviews, method, runs, tip });
    if (owing.owed !== true) return { asked: false, says: owing.owed === false ? owing.says : null };
    // `--match-head-commit` pins the head on GitHub and nothing pins the base, so the base is the last read of GitHub before the merge.
    const again = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), url, base);
    if (!again.stands) return { asked: false, says: again.why };
    try {
      await mergePullRequest(cli, url, owing.method, head);
    } catch (error) {
      return { asked: false, says: mergeRefusedSays(error) };
    }
  } finally {
    turn.end();
  }
  return { asked: true, after: await viewPullRequest(cli, url) };
}
