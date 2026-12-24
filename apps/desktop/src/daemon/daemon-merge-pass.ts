// The hand-over of a merge of the base that git cannot finish to the work
// item's crafter, in the daemon's chain (#920, `frame/design.md` *Scope* item
// 4): whether the chain hands a merge over at a head (`handsMergeAt`), which
// the bring-up of a branch to its base reads before it starts the chain on a
// conflict (`daemon-bring-up.ts#BringUpSubject.onTip`), and the pass itself
// once the chain's run left the merge under way in the worktree
// (`runMergePass`): the crafter's session as a stage of the kind `fix-pass`
// under the last round's number, the judgment of the branch once it ended,
// however it ended, and the commit of the merge record for a merge it made
// (`merge-pass-stages.ts`). The chain's run
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) calls the pass, and the
// order owes the verifying round after it from the merge commit
// (`chain/standing.ts#standingOf`). Nothing here pushes, and nothing here
// stores a stage: the chain's stage subject does
// (`daemon-chain-stage.ts#ChainStageSubject.runStage`).
import { join, relative } from "node:path";
import type { ChainStage } from "../shared/protocol-chain";
import type { SkeletonName } from "../shared/protocol-skeletons";
import type { Ask } from "./chain/answers";
import { handsOver } from "./chain/failed-gate";
import { ChainStop, StageStopped } from "./chain/says";
import { type Standing, failedPass } from "./chain/step";
import { fileAt } from "./commit-reads";
import type { ChainStageSubject } from "./daemon-chain-stage";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import { failurePassRound } from "./gate-failure-stages";
import { type HandedMerge, type LeftMerge, type MergeJudgment, afterMergePass, mergePassSays, mergeStage, mergesNow, recordMerge } from "./merge-pass-stages";
import { type TakenBack, takeMergeBack, takenBackSays } from "./merge-take-back";
import type { Held } from "./repositories";
import { routeRows } from "./routing-declaration";
import type { TakenBase } from "./take-base";
import { UsageHeld } from "./usage-hold";

/**
 * Whether the daemon's chain hands a merge of the base that git cannot make
 * to the work item's crafter at the head given, as it hands a failed check
 * over (`chain/failed-gate.ts#handsOver`): the route of the work item's
 * `routing.md` at that head takes review rounds, and the skeleton of its
 * workflow at that head, which `skeletonAt` reads
 * (`daemon-chain-stage.ts#ChainStageSubject.skeletonAt`), holds a stage of the
 * kind `fix-pass`. The daemon's chain settles, so only those two are read.
 * False where the work item has no directory or no branch, where its routing
 * does not read at the head, and where its workflow does not read.
 */
export async function handsMergeAt(item: Pick<Held["item"], "worktree" | "branch">, head: string, skeletonAt: (worktree: string, directory: string | null, head: string) => Promise<SkeletonName>): Promise<boolean> {
  const directory = item.branch === null ? null : workItemDirectory(item.worktree, item.branch);
  if (directory === null) return false;
  try {
    const rows = routeRows((await fileAt(item.worktree, head, join(relative(item.worktree, directory), ROUTING_FILE))) ?? "");
    if (rows === null) return false;
    return handsOver({ settles: true, skeleton: await skeletonAt(item.worktree, directory, head) }, rows);
  } catch {
    return false;
  }
}

/** What the pass takes of the chain's stage subject and of the chain's run, each by name. */
export interface MergePassUses {
  runStage: ChainStageSubject["runStage"];
  placeOf: ChainStageSubject["placeOf"];
  turnOf: ChainStageSubject["turnOf"];
  /** Whether a merge under way is left as it stands: the daemon closed, and the next one takes it back (`daemon-chain-start.ts#ChainStartSubject.beginChain`), or the work item left the daemon's lists, and no sentence of its chain would name a copy. */
  left: () => boolean;
  /** The work item's folder of the copies kept before a merge is taken back (`taken-back-copies.ts#takenBackFolder`), or null for a daemon with no run folder. */
  kept: string | null;
  /** Names the copy a take-back left on the stage this pass listed, whose failure was stored before it, with `before` the chain's newest stage before the pass (`daemon-chain-start.ts#ChainStartSubject.nameCopy`), and gives whether it did. */
  namesCopy: (back: TakenBack, before: ChainStage | undefined) => boolean;
  /** The orchestrator's ruling on the questions the pass's answer asks, under the round the pass ran under (`daemon-chain-run.ts#ChainRunSubject.runRuling`). */
  ruling: (round: number, asks: Ask[]) => Promise<void>;
}

/** A stop's sentence with the judgment of the branch after it, where one was made: the stop's own words, a semicolon, and the judgment's sentence. */
function withJudgment(said: string, judgment: Pick<MergeJudgment & { says: string }, "says"> | null): string {
  return judgment === null ? said : `${said.replace(/\.+$/u, "")}; ${judgment.says}.`;
}

/** Logs the judgment's sentence where the take-back left a copy and no chain is written any more, since the daemon closed or the work item left its lists, so the log at least names the copy. */
function logsCopy(judgment: MergeJudgment | null, left: boolean): void {
  if (left && judgment?.case === "under way" && judgment.back.copies.length > 0) console.error(judgment.says);
}

/**
 * Runs the crafter's pass on the merge of `base` that the chain's run left
 * under way in the work item's worktree, with the head it was merged into
 * and what the worktree held uncommitted before it (`begun`): the stage of
 * the kind `fix-pass` under the newest round's number (`gate-failure-stages.ts#failurePassRound`), with the
 * sentence `merge-pass-stages.ts#mergePassSays`, handed the prompt
 * `merge-pass-stages.ts#mergeStage` writes, with the sentence the newest
 * pass of that round failed with (`chain/step.ts#failedPass`). Once the
 * session ended well, the branch is judged with its answer
 * (`merge-pass-stages.ts#afterMergePass`): a merge made has its record
 * written and committed with the trailer that names the session
 * (`merge-pass-stages.ts#recordMerge`), and then the orchestrator rules on
 * the questions the answer asks; every other case fails the stage with the
 * judgment's sentence, so the chain stops. Where the session did not end
 * well, or the stage never began its session, the branch is judged with no
 * answer, which takes the merge back where it is still under way, and the
 * stage's stop carries the judgment's sentence after its own; a stage a usage limit that
 * names its reset time holds, or ended, rests the chain on that hold as any
 * stage does, after the same judgment, and a stage ended by a limit that
 * names none stops it. Where the branch was rewritten, the chain stops at
 * once with the judgment's sentence in place of the rest, since no reset of
 * the limit changes that (#1738). Where the take-back failed, as on a lock
 * another git held, or git could not say where the branch stands, the chain
 * rests, and its start after the rest asks for the take-back again
 * (`daemon-chain-start.ts#ChainStartSubject.beginChain`). Where the prompt
 * could not be written, the merge is taken back too where it is still under
 * way, and the stop says so where a copy of what was written in it stands or
 * the take-back failed. Every copy goes into `uses.kept`. Where the stage was stored as
 * failed before a take-back that left a copy, the stage's failure names the
 * copy too (`uses.namesCopy`), since the chain's own sentence is written again
 * at its next start. Where the limit held the pass before it listed a stage,
 * no stage can name such a copy, so the chain stops with the judgment's
 * sentence in place of the rest. Where the daemon closed, or the work item
 * left its lists, nothing is judged and nothing taken back (`uses.left`).
 */
export async function runMergePass(held: Held, directory: string, standing: Standing, base: TakenBase, begun: LeftMerge, uses: MergePassUses): Promise<void> {
  const { item } = held;
  const place = uses.placeOf(item, directory);
  const round = failurePassRound(standing);
  let merge: HandedMerge | null = null;
  let judged = false;
  const before = item.chain?.stages.at(-1);
  try {
    const staged = await mergeStage(place, base, begun, failedPass(item.chain?.stages ?? [], round));
    const handed = staged.merge;
    merge = handed;
    const { asks } = await uses.runStage(
      item.id,
      "fix-pass",
      round,
      { role: "crafter", stage: "fix-pass" },
      item.worktree,
      staged.prompt,
      async (answer, refused, named, left, keep) => {
        judged = true;
        const judgment = await afterMergePass(place, handed, answer, uses.kept);
        logsCopy(judgment, uses.left());
        if (judgment.case !== "made") throw new ChainStop(judgment.says);
        return recordMerge({ ...place, left, keep }, handed, { merged: judgment.merged, account: judgment.account, answer, builtBy: named?.id ?? null, refused, round }, uses.turnOf(item));
      },
      mergePassSays(base),
    );
    if (asks.length > 0) await uses.ruling(round, asks);
  } catch (error) {
    if (judged || uses.left()) throw error;
    let judgment: Exclude<MergeJudgment, { case: "made" }> | null = null;
    if (merge === null) {
      // The prompt was not written, so no session ran: the chain's merge, where it is still under way, is taken back, and another, as one the person began meanwhile, is left as it is.
      const back = (await mergesNow(item.worktree).catch(() => null))?.join() === base.commit ? await takeMergeBack(item.worktree, uses.kept) : null;
      if (back !== null && (back.failed !== null || back.copies.length > 0)) judgment = { case: "under way", back, says: `the merge was still under way, and Owlery ${takenBackSays(back)}` };
    } else {
      const after = await afterMergePass(place, merge, "", uses.kept).catch((unread: unknown) => {
        throw error instanceof UsageHeld ? error : unread;
      });
      // A session that ended with no answer gives no account, so a merge it made is judged `no account`, and no record is written for it.
      judgment = after.case === "made" ? null : after;
    }
    // A daemon that closed meanwhile writes its store no more, since the next one may have read it.
    logsCopy(judgment, uses.left());
    if (uses.left()) throw error;
    const unnamed = judgment?.case === "under way" && judgment.back.copies.length > 0 && !uses.namesCopy(judgment.back, before);
    if (error instanceof UsageHeld) {
      // A branch whose commit was rewritten is the person's to put right, and no reset of the limit changes that, so the chain stops on it. A take-back that failed, as on a lock, is asked again at the chain's start after the rest.
      if (judgment !== null && (judgment.case === "rewritten" || unnamed)) throw new ChainStop(judgment.says);
      throw error;
    }
    const said = error instanceof Error ? error.message : String(error);
    throw error instanceof StageStopped ? new StageStopped(withJudgment(said, judgment)) : new ChainStop(withJudgment(said, judgment));
  }
}
