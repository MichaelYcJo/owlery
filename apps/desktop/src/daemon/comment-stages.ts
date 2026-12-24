// The pass of a batch of the person's line comments, or of comments others
// wrote on the pull request and checks that failed on it that the person
// handed over: the prompt a crafter is handed (`commentsStage`) and the commit of the record its answer's closes
// make (`recordComments`). The daemon's chain
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) runs the pass as a stage
// of the kind `fix-pass`, and the chain command's `comments`
// (`chain-command-comments.ts`) commits the record of the answer a pane's
// session hands it; both commit through `stage-commit.ts#commitRecords`.
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory, the standing the order was read from and the answer. Each
// refusal is thrown as a `ChainStop`, with nothing written.
import { join, relative } from "node:path";
import { type Ask, type PassReading, type StageRefusals, asksOf, firstDifference, passedRecord } from "./chain/answers";
import { commentsPrompt } from "./chain/comments-prompt";
import type { StagePrompt } from "./chain/prompts";
import { BUILT_BY_TRAILER, COMMENTS_FOLDER, batchFile, commentsPassSubject } from "./chain/record-names";
import { ChainStop, listed } from "./chain/says";
import type { ChainBase } from "./chain/standing";
import type { Standing, Step } from "./chain/step";
import { type Lists, heavyRunsOf } from "./build-stages";
import type { HandedFailure } from "./check-output";
import { readBatchRecord } from "./comment-batch";
import { commitNamed, fileAt, holdsCommit, uncommittedPaths, worktreeHead } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { isSessionId } from "./record-blocks";
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { AT_ONCE, CommitKept, type InTurn, type Place, commitRecords, memoStops, noChangeOutside } from "./stage-commit";
import { keptThen } from "./stage-commit-kept";
import { gitIn } from "./worktree-git";

/** The round the pass of a batch is entered under in the chain's stages and the ledger, as a stage of the kind `fix-pass`: the newest round record's at the pass's start, or 0 where none stands. */
export function commentsRound(standing: Pick<Standing, "rounds">): number {
  return standing.rounds.at(-1)?.round ?? 0;
}

/** The batch's record as the commit the order was read at holds it, which the pass's closes are placed in (`recordComments`), and an empty text where that commit holds none. */
export async function commentsCommitted(place: Place, standing: Standing, step: Extract<Step, { is: "comments" }>): Promise<string> {
  const file = join(place.directory, COMMENTS_FOLDER, batchFile(step.batch));
  return (await fileAt(place.worktree, standing.head, relative(place.worktree, file))) ?? "";
}

/** A batch's record as `chain/answers.ts#passedRecord` reads and writes it: each comment as a finding that names its path, and a sentence's names for the record and a comment. */
const BATCH_READING: PassReading = {
  read: (text) => {
    const record = readBatchRecord(text);
    return { refusals: record.refusals, findings: record.comments.map(({ number, path, close }) => ({ number, located: [path], close })) };
  },
  record: "the batch's record",
  item: "comment",
};

/** What the pass that leaves comments open is stopped with: the batch, the comments its answer handed back no close for, and that the record is committed only once each holds one. */
export function commentsLeftOpen(batch: number, open: readonly number[]): string {
  return `the pass of the person's line comments, batch ${String(batch)}, handed back no \`closes:\` block for ${open.length === 1 ? "comment" : "comments"} ${listed(open)}, and the batch's record is committed only once every comment holds a close block`;
}

/**
 * The pass's prompt (`chain/comments-prompt.ts#commentsPrompt`): the open
 * comments of the batch's record as the commit the order was read at holds
 * it (`commentsCommitted`), each path of the worktree no commit holds but the
 * record of decisions, which a pass the daemon's end cut left
 * (`commit-reads.ts#uncommittedPaths`), and the heavy runs the pass owes,
 * read against the chain's base with `lists`
 * (`build-stages.ts#heavyRunsOf`), the sentence the last pass of the
 * kind `fix-pass` stopped with where the daemon's chain gives one
 * (`stopped`), why the work item's closing memo would stop the pass's record
 * commit, read at the commits `recordComments` reads it at
 * (`stage-commit.ts#memoStops`), and what the daemon holds of the failure of each check the
 * batch handed where the daemon's chain gives a read of it (`failureOf`,
 * `check-output.ts#handedFailure`), read now, at the pass's start; the chain
 * command gives none. Before it lists those paths it writes the batch's record
 * over the worktree's where a line of the worktree's differs from it or none
 * stands, or where the index holds it otherwise than the worktree's head,
 * and then takes its path out of the index again, as
 * `build-stages.ts#fixPassStage` writes a round record, and the prompt then
 * says so. It gives the record it read with the prompt.
 */
export async function commentsStage(place: Place, standing: Standing, step: Extract<Step, { is: "comments" }>, base: ChainBase, lists: Lists, stopped: string | null = null, failureOf?: (check: { name: string; head: string }, batch: number) => HandedFailure): Promise<{ prompt: StagePrompt; committed: string }> {
  const committed = await commentsCommitted(place, standing, step);
  const file = join(place.directory, COMMENTS_FOLDER, batchFile(step.batch));
  const path = relative(place.worktree, file);
  const left = repositoryFileText(file);
  // A cut between `commitPaths`' `git add` and its commit leaves Owlery's text in the index as well as in the file.
  const staged = (await gitIn(place.worktree, ["diff", "--cached", "--quiet", "--", path])).failed;
  const rewritten = staged || left === null || firstDifference(committed, left) !== null;
  if (rewritten) {
    writeRecordFile(place.worktree, file, committed);
    await gitIn(place.worktree, ["reset", "--quiet", "--", path]);
  }
  // The person's words stand in the record of decisions until their commit, and are no draft of a stage's.
  const record = relative(place.worktree, join(place.directory, RECORD_FILE));
  const drafts = (await uncommittedPaths(place.worktree)).filter((path) => path !== record).sort();
  const { batch, comments } = readBatchRecord(committed);
  // The batch's `head:`, as `recordComments` reads the memo at it; a name the repository does not hold holds no memo.
  const sent = batch?.head ?? null;
  const before = sent === null ? null : await commitNamed(place.worktree, sent);
  return { prompt: commentsPrompt({ batch: step.batch, worktree: place.worktree, directory: standing.directory, comments, drafts, stopped, rewritten, memo: await memoStops(place.worktree, place.directory, { held: before === null ? [standing.head] : [standing.head, before], started: place.started ?? standing.head }), runs: await heavyRunsOf(place.worktree, standing, base, lists), ...(failureOf === undefined ? {} : { failureOf }) }), committed };
}

/**
 * Commits the batch's record of the pass: `committed`, the record as it was
 * committed before the pass, with a close block placed under each comment a
 * `closes:` block of the pass's answer names
 * (`chain/answers.ts#passedRecord`), and each record of the work item's directory a pass writes
 * that no commit holds, `gaps.md`, `changelog.md`, the files of
 * `frame/` and the shots of `screenshots/`, the records and shots the pass corrected or took again
 * (`stage-commit.ts#commitRecords`, `corrected`), written in the worktree's turn, with the
 * subject `chain/record-names.ts#commentsPassSubject` and the trailer
 * `AICD-Built-By:` with `builtBy` where that is an id a verdict block can
 * name (`record-blocks.ts#isSessionId`), where each of these holds: the
 * worktree holds no change outside the work item's directory; the record
 * in the worktree differs from `committed` in no line
 * (`chain/answers.ts#firstDifference`), since the pass edits no line of it, the answer closes each comment once and only one the record holds
 * open, and the reader refuses no line of the written record; every comment
 * then holds a close block (`commentsLeftOpen`); and each `fixed <commit>`
 * names a commit the worktree's head holds and the batch's `head:` does not;
 * and the work item's closing memo reads, or no memo stands in the worktree,
 * at the head the order was read at, at the batch's `head:` or at a commit
 * since, and no row of it stops the commit (`stage-commit.ts#memoStops`). Where one does not hold it throws a `ChainStop` whose sentence says which,
 * and nothing is written or committed. Where the record's commit is
 * refused after Owlery wrote its text, it leaves that text or writes
 * `committed` back, and throws, as `build-stages.ts#recordFixPass` does then,
 * of the batch's record. It gives the questions the answer asks (`chain/answers.ts#asksOf`).
 */
export async function recordComments(place: Place, standing: Standing, step: Extract<Step, { is: "comments" }>, given: { committed: string; answer: string; builtBy: string | null; refused?: StageRefusals }, inTurn: InTurn = AT_ONCE): Promise<{ asks: Ask[] }> {
  const { worktree, directory } = place;
  const file = join(directory, COMMENTS_FOLDER, batchFile(step.batch));
  const asks = asksOf(given.answer);
  const head = await worktreeHead(worktree);
  await noChangeOutside(worktree, directory);
  const { text, closes, open } = passedRecord({ committed: given.committed, left: repositoryFileText(file), path: relative(worktree, file), answer: given.answer }, BATCH_READING);
  if (open.length > 0) throw new ChainStop(commentsLeftOpen(step.batch, open));
  const sent = readBatchRecord(given.committed).batch?.head ?? "";
  const before = await commitNamed(worktree, sent);
  if (before === null) throw new ChainStop(`the batch's record names the head \`${sent}\`, and the repository holds no such commit`);
  for (const { finding, close } of closes) {
    if (close.commit === null) continue;
    const commit = await commitNamed(worktree, close.commit);
    if (commit === null || !(await holdsCommit(worktree, head, commit))) throw new ChainStop(`comment ${String(finding)} is closed \`fixed ${close.commit}\`, and the branch holds no such commit`);
    if (await holdsCommit(worktree, before, commit)) throw new ChainStop(`comment ${String(finding)} is closed \`fixed ${close.commit}\`, and the branch already held that commit when the batch was sent`);
  }
  const trailers = given.builtBy !== null && isSessionId(given.builtBy) ? [`${BUILT_BY_TRAILER}: ${given.builtBy}`] : [];
  const path = relative(worktree, file);
  await inTurn(async () => {
    try {
      await commitRecords(place, [file], commentsPassSubject(step.batch), { texts: [[file, text]], then: keptThen("fix-pass", commentsRound(standing), asks), refused: given.refused, trailers, corrected: true, memo: { held: [standing.head, before], started: place.started ?? standing.head } });
    } catch (error) {
      // A commit the daemon keeps is made again by the chain's next start, from the text as it stands.
      if (!(error instanceof ChainStop) || error instanceof CommitKept) throw error;
      // The worktree's batch's record is Owlery's alone to write, so where no commit of it is kept, as in a pane, its text the commit did not land is taken back.
      let stands = `${BATCH_READING.record} at ${path} stands as committed again`;
      try {
        writeRecordFile(worktree, file, given.committed);
      } catch (refused) {
        stands = `Owlery could not write ${BATCH_READING.record} at ${path} back as committed (${refused instanceof Error ? refused.message : String(refused)})`;
      }
      throw new ChainStop(`${error.message}; ${stands}, and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended`);
    }
  });
  return { asks };
}
