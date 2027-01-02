// The pass on a failure of a check: the crafter's session that answers one
// failure record of the work item (`gate-failure-record.ts`), the prompt it
// is handed (`failureStage`, `failurePrompt`), which carries what the failed
// run printed and the notes it left, and the commit of the close its answer
// hands back (`recordFailure`), checked against that same text
// (`failureCloseOf`). The daemon's chain runs the pass as a stage of the
// kind `fix-pass` under the last round's number (`failurePassRound`, H3 of
// #147), and the order owes a verifying round after a `fixed` close
// (`chain/step.ts#stepOwed`), whose prompt names the record
// (`chain/prompts.ts#FAILURES_LINE`).
//
// The module runs no session and no command, keeps no stage and no ledger,
// reads no stored work item, and keeps nothing a run printed: it is given a
// worktree, the work item's directory, the standing the order was read from,
// the failure record and what its run left on the machine. Each refusal is
// thrown as a `ChainStop`, with nothing written.
import { join, relative } from "node:path";
import { type StageRefusals, blocksOf, firstDifference } from "./chain/answers";
import { heldCases } from "./chain/failed-gate";
import { addedSentencesLine } from "./chain/added-sentences";
import { type HeavyRuns, type StagePrompt, TAKES_NO_UNMERGED_WORK, draftLines, heavyRunsLines, memoLine, openingLine, stoppedLine } from "./chain/prompts";
import { BUILT_BY_TRAILER, failurePassSubject } from "./chain/record-names";
import { ChainStop, gateName } from "./chain/says";
import type { ChainBase } from "./chain/standing";
import type { FailureStanding, Standing } from "./chain/step";
import { heavyRunsOf } from "./build-stages";
import { commitNamed, fileAt, holdsCommit, uncommittedPaths, worktreeHead } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { type Failure, type FailureClose, withFailureClose } from "./gate-failure-record";
import { shellQuote } from "./hooks";
import { fenced } from "./issue-record";
import type { MemoStop } from "./memo-hold";
import { FAILURE_CLOSE_BLOCK, field, isSessionId } from "./record-blocks";
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { AT_ONCE, CommitKept, type InTurn, type Place, commitRecords, memoStops, noChangeOutside } from "./stage-commit";
import { gitIn } from "./worktree-git";

/**
 * What a failed run of a check left on the machine, which the pass is handed
 * and its close is checked against: the last characters its command printed
 * (`gate.ts#GateEnd.output`), whether the command printed more than those
 * (`gate.ts#outputCut`), and the text it left in the file of its notes
 * (`gate-folder.ts#gateFolder`), null where it left none; and what Owlery's reads
 * of the files git ignores came to before it ran (`gate-where.ts#ignoredSays`),
 * which an earlier build kept none of. No commit holds any of it.
 */
export interface FailedRunText {
  output: string;
  cut: boolean;
  notes: string | null;
  ignored?: string;
}

/** What a failed run left as the daemon keeps it beside the failure record that names it (`daemon-gate.ts#GateSubject`): the record's number, its check and its `head:`, so a record that a reset of the branch or another machine wrote under the same number is handed no other run's text, and the run's text. */
export interface KeptFailure extends Pick<Failure, "number" | "check" | "head"> {
  ran: FailedRunText;
}

/** The text of a failed run, from what the daemon kept of it as a value read back (`KeptFailure`, its `ran` written beside the three fields), where that value names the failure record `failure` by its number, its check and its head and holds a run's text; otherwise null, for a value of another record, of no record, or cut short. */
export function keptRunOf(value: unknown, failure: Pick<Failure, "number" | "check" | "head">): FailedRunText | null {
  if (typeof value !== "object" || value === null) return null;
  const { number, check, head, output, cut, notes, ignored } = value as Record<string, unknown>;
  if (number !== failure.number || check !== failure.check || head !== failure.head) return null;
  if (typeof output !== "string" || typeof cut !== "boolean" || (typeof notes !== "string" && notes !== null)) return null;
  return { output, cut, notes, ...(typeof ignored === "string" ? { ignored } : {}) };
}

/** The round the pass on a failure is entered under in the chain's stages and the ledger, as a stage of the kind `fix-pass`: the newest round record's at the pass's start, or 0 where none stands. */
export function failurePassRound(standing: Pick<Standing, "rounds">): number {
  return standing.rounds.at(-1)?.round ?? 0;
}

/** The chain's sentence while the pass on a failure runs, which names the failure and its check by the name a chain gives it (`chain/says.ts#gateName`), as `chain/says.ts#runningSays` words a stage's. */
export function failurePassSays(failure: Pick<Failure, "number" | "check">): string {
  return `The fix pass of failure ${String(failure.number)} of ${gateName(failure.check).replace(/^The /u, "the ")} is running.`;
}

/** What a pass writes, as each refusal of its record ends. */
export const FAILURE_PASS_RULE = "a pass hands back one close block for its failure, and edits no line of the failure record";

/** The failure record as the commit the order was read at holds it, which the pass's close is placed under (`recordFailure`), and an empty text where that commit holds none. */
export async function failureCommitted(place: Pick<Place, "worktree">, standing: Pick<Standing, "head">, failure: Pick<FailureStanding, "path">): Promise<string> {
  return (await fileAt(place.worktree, standing.head, failure.path)) ?? "";
}

/**
 * The close a pass's answer hands back for its failure: the one `aicd`
 * block of the answer opened by `verdict:`, read as the close block of a
 * failure record (`record-blocks.ts#FAILURE_CLOSE_BLOCK`), `fixed` with its
 * commit, each `case:` line in the answer's order and its `answer:` where it
 * holds one, or `rejected` with its answer. It throws a `ChainStop` where the
 * answer holds no such block, where it holds a second, where the reader
 * refuses a line of one, as it refuses a `deferred` verdict, a `fixed` close
 * with no `case:` line and a `rejected` close with one, each naming the
 * line, and where a `case:` line names a text that neither what the failed
 * run printed nor the notes it left hold as written
 * (`chain/failed-gate.ts#heldCases`), naming that line too: a later failure
 * is told to repeat by the same reading of the same texts.
 */
export function failureCloseOf(answer: string, failure: Pick<Failure, "number">, ran: FailedRunText): FailureClose {
  const [block, second] = blocksOf(answer, FAILURE_CLOSE_BLOCK, "its answer's close");
  if (block === undefined) throw new ChainStop(`the pass on failure ${String(failure.number)} handed back no close block: ${FAILURE_PASS_RULE}`);
  if (second !== undefined) throw new ChainStop(`its answer holds a second close block, at line ${String(second.line)}: ${FAILURE_PASS_RULE}`);
  const verdict = field(block, "verdict:");
  const answered = field(block, "answer:")?.value ?? null;
  if (verdict?.value === "rejected") return { verdict: "rejected", answer: answered ?? "" };
  const cases = block.fields.get("case:") ?? [];
  const texts = [ran.output, ran.notes ?? ""];
  const unheld = cases.find(({ value }) => heldCases([value], texts).length === 0);
  if (unheld !== undefined) throw new ChainStop(`line ${String(unheld.line)} of its answer names the case \`${unheld.value}\`, which neither what the failed run printed nor the notes it left hold: a \`case:\` line names a failing case as the run printed it`);
  return { verdict: "fixed", commit: verdict?.groups.commit ?? "", cases: cases.map(({ value }) => value), answer: answered };
}

/**
 * The prompt of the pass on a failure: the failure record's path, the check,
 * the commit it failed alone on and the code its command exited with, the
 * path of the record of decisions, and where the daemon's chain gives one
 * the sentence the chain's last pass stopped with (`prompts.ts#stoppedLine`),
 * with a line after it where the pass's stage wrote the committed record
 * back over the worktree's (`rewritten`, `failureStage`), and a line that says
 * why the work item's closing memo would stop the pass's record commit where
 * it would (`memo`, `stage-commit.ts#memoStops`, `prompts.ts#memoLine`). Then where the check ran, that
 * a file git ignores there can be why it failed, which of them changed while a stage ran (`ran.ignored`), and that what the
 * run printed and the notes it left follow the prompt, stand in no commit
 * and may hold a secret, so no file the pass commits quotes more of them
 * than a case's name; that each fix is made and committed in the worktree,
 * with `git -C` and its path quoted for a POSIX shell
 * (`hooks.ts#shellQuote`), with `TAKES_NO_UNMERGED_WORK` after that
 * sentence, and that the pass runs the typecheck contract rule 2 of the
 * bundle owes it; the form of the close block it hands back, what a `fixed`
 * and a `rejected` close hold and what each leads to, and what Owlery
 * refuses (`failureCloseOf`); that it edits no line of the record, which
 * Owlery writes and commits with each other record of the work item's
 * directory the pass corrected, and each shot of its `screenshots/` folder it took again, and left uncommitted; then each path no commit holds, which an earlier
 * stage or the person may have left (`drafts`, `chain/prompts.ts#draftLines`), the read of the sentences the pass adds about the
 * code (`chain/added-sentences.ts#addedSentencesLine`), and the heavy runs
 * the pass owes (`prompts.ts#heavyRunsLines`). What the run printed, with the sentence
 * that it is the output's end where the command printed more (`ran.cut`),
 * and the notes it left, or the sentence that it left none, each in a fence
 * of its own (`issue-record.ts#fenced`), are the part the agent is given
 * after what a window shows (`prompts.ts#StagePrompt.diff`).
 */
export function failurePrompt(given: { failure: Failure & Pick<FailureStanding, "path">; worktree: string; directory: string; ran: FailedRunText; drafts: readonly string[]; stopped?: string | null; rewritten?: boolean; memo?: MemoStop | null; runs: HeavyRuns }): StagePrompt {
  const { failure, ran } = given;
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const shown = [
    openingLine(`The fix pass of failure ${String(failure.number)} of a check of the work item \`${workItem}\``, given.worktree),
    "",
    `- The failure record: \`${failure.path}\``,
    `- The check: \`${failure.check}\`, which failed alone on \`${failure.head}\`, its command exiting with code ${String(failure.exit)}`,
    `- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``,
    ...stoppedLine(given.stopped ?? null),
    ...(given.rewritten === true ? ["- The worktree did not hold the failure record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for the failure."] : []),
    ...memoLine(given.memo ?? null),
    "",
    `The check's command exited by itself with that code, with the machine not over its load or in a run alone, so neither the load nor a stop is why. It ran in the work item's worktree, on that commit and with the files there that git ignores, such as an installed package or a build's output. No commit holds such a file and no diff shows it, so where nothing in the tree explains the failure, read whether one of them does before you change the tree.${ran.ignored ? ` ${ran.ignored}` : ""} What the run printed and the notes it left follow this prompt. Neither stands in any commit, and either can hold a secret of the person's environment: write no more of them into a file you commit than a case's name.`,
    "",
    `Make each fix in that worktree, and commit it yourself there with \`git -C ${shellQuote(given.worktree)}\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back your answer, over each project a file you changed belongs to. Fix what it finds in this pass. Then hand back, in your final message, one close block for the failure, in this form:`,
    "",
    "```aicd",
    "verdict: <`fixed <commit>` or `rejected`>",
    "case: <a failing case, as the run printed it>",
    "answer: <what the pass did, or why it made no change, on one line>",
    "```",
    "",
    "A `fixed` close names the commit that made the fix, and holds one `case:` line for each failing case the fix answers, each a text that what the run printed or its notes hold as written, such as the case's name or its file's path, and an `answer:` line where you write one. Where a later run of the check fails alone and what it printed holds one of those texts, the chain stops for the person, so name what failed and nothing every run prints. A `rejected` close holds no `case:` line and an `answer:` line that says why no change of the work answers the failure, such as a case that fails at the base too, or a file git ignores that is the cause and that no commit can mend, which the line then names: the check then runs again, and where it fails alone the chain stops for the person. Owlery refuses a `deferred` close, a `fixed` close with no `case:` line, and a `case:` line that neither text holds.",
    "",
    "Edit no line of the failure record and commit none of it: Owlery writes your close block under the record's block and commits it after the pass, with each other record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted, and a review round then reads your fix against the failure.",
    "",
    ...(given.drafts.length === 0 ? [] : [...draftLines(given.drafts), ""]),
    addedSentencesLine(null),
    "",
    ...heavyRunsLines(given.runs),
  ].join("\n");
  const printed = ran.cut ? `What the run printed, its last ${String(ran.output.length)} characters: the command printed more before them.` : "What the run printed:";
  const notes = ran.notes === null ? ["The run left no notes."] : ["The notes the run left:", "", fenced(ran.notes, "text")];
  return { shown, diff: [printed, "", fenced(ran.output, "text"), ...notes].join("\n") };
}

/**
 * The pass's prompt (`failurePrompt`), with each path of the worktree no
 * commit holds but the record of decisions, which a pass the daemon's end
 * cut left (`commit-reads.ts#uncommittedPaths`), the heavy runs the pass owes
 * read against the chain's base (`build-stages.ts#heavyRunsOf`),
 * the sentence the last pass of the kind `fix-pass` stopped with where the
 * daemon's chain gives one (`stopped`), why the work item's closing memo
 * would stop the pass's record commit, read at the commits `recordFailure`
 * reads it at (`stage-commit.ts#memoStops`), and the failure record as the commit
 * the order was read at holds it (`failureCommitted`). Before it lists those
 * paths it writes that record over the worktree's where a line of the
 * worktree's differs from it or none stands, or where the index holds it
 * otherwise than the worktree's head, and then takes its path out of the
 * index again, as `build-stages.ts#fixPassStage` writes a round record, and
 * the prompt then says so. It gives the record it read with the prompt.
 */
export async function failureStage(place: Place, standing: Standing, failure: FailureStanding, ran: FailedRunText, base: ChainBase, stopped: string | null = null): Promise<{ prompt: StagePrompt; committed: string }> {
  const committed = await failureCommitted(place, standing, failure);
  const file = join(place.worktree, failure.path);
  const left = repositoryFileText(file);
  // A cut between `commitPaths`' `git add` and its commit leaves Owlery's text in the index as well as in the file.
  const staged = (await gitIn(place.worktree, ["diff", "--cached", "--quiet", "--", failure.path])).failed;
  const rewritten = staged || left === null || firstDifference(committed, left) !== null;
  if (rewritten) {
    writeRecordFile(place.worktree, file, committed);
    await gitIn(place.worktree, ["reset", "--quiet", "--", failure.path]);
  }
  // The person's words stand in the record of decisions until their commit, and are no draft of a stage's.
  const record = relative(place.worktree, join(place.directory, RECORD_FILE));
  const drafts = (await uncommittedPaths(place.worktree)).filter((path) => path !== record).sort();
  return { prompt: failurePrompt({ failure, worktree: place.worktree, directory: standing.directory, ran, drafts, stopped, rewritten, memo: await memoStops(place.worktree, place.directory, { held: [standing.head, failure.head], started: standing.head }), runs: await heavyRunsOf(place.worktree, standing, base) }), committed };
}

/**
 * Commits the failure record with the close the pass's answer hands back
 * (`failureCloseOf`, `gate-failure-record.ts#withFailureClose`) written under
 * `committed`, the record as it was committed before the pass, and each
 * record of the work item's directory a pass writes that no commit holds, `gaps.md`, `changelog.md`, the files of
 * `frame/` and the shots of `screenshots/`, the records and shots the pass corrected or took again (`stage-commit.ts#commitRecords`, `corrected`), in the
 * worktree's turn, with the subject `chain/record-names.ts#failurePassSubject`
 * and the trailer `AICD-Built-By:` with `builtBy` where that is an id a
 * verdict block can name (`record-blocks.ts#isSessionId`), where each of
 * these holds: the worktree's head descends from the head the order was read
 * at (`standing.head`), so a pass that rewrote a commit of the branch leaves
 * no close committed; the worktree holds no change outside the work item's
 * directory; the record in the worktree differs from `committed` in no line
 * (`chain/answers.ts#firstDifference`), since the pass edits none of it;
 * `failureCloseOf` takes the answer against `ran`, the text the pass was
 * handed; the record takes a close block; and a `fixed <commit>` names a
 * commit the worktree's head holds and the failure's `head:` does not; and
 * the work item's closing memo reads, or no memo stands in the worktree, at
 * the head the order was read at, at the commit the check failed on (the
 * failure's `head:`) or at a commit since, and no row of it stops the
 * commit (`stage-commit.ts#memoStops`). Where one does not hold it throws a `ChainStop` whose sentence says which, and
 * nothing is written or committed. Where the record's commit is refused
 * after Owlery wrote its text, git refusing it among the causes,
 * and the daemon keeps that commit, everything Owlery wrote stays in the
 * worktree, and it throws the `stage-commit.ts#CommitKept` that says the
 * chain's next start makes the commit again. Where none is kept, as where the
 * run folder took no file, it writes `committed` back and throws a
 * `ChainStop` that gives git's first words, says that the record stands as
 * committed again, or names it where it could not be written back with why,
 * and says that the next pass of the daemon's chain hands back its close
 * again. It gives the close it committed.
 */
export async function recordFailure(place: Place, standing: Standing, failure: FailureStanding, given: { committed: string; answer: string; ran: FailedRunText; builtBy: string | null; refused?: StageRefusals }, inTurn: InTurn = AT_ONCE): Promise<{ close: FailureClose }> {
  const { worktree, directory } = place;
  const file = join(worktree, failure.path);
  const head = await worktreeHead(worktree);
  if (!(await holdsCommit(worktree, head, standing.head))) throw new ChainStop(`the worktree's head ${head.slice(0, 7)} does not descend from ${standing.head.slice(0, 7)}, the head the chain read before the pass`);
  await noChangeOutside(worktree, directory);
  const left = repositoryFileText(file);
  if (left === null) throw new ChainStop(`the failure record no longer stands at ${failure.path}: ${FAILURE_PASS_RULE}`);
  const differs = firstDifference(given.committed, left);
  if (differs !== null) throw new ChainStop(`the failure record at ${failure.path} differs from the committed one at line ${String(differs)}: ${FAILURE_PASS_RULE}`);
  const close = failureCloseOf(given.answer, failure, given.ran);
  if (close.verdict === "fixed") {
    const said = `failure ${String(failure.number)} is closed \`fixed ${close.commit}\``;
    const commit = await commitNamed(worktree, close.commit);
    if (commit === null || !(await holdsCommit(worktree, head, commit))) throw new ChainStop(`${said}, and the branch holds no such commit`);
    // A failure whose `head:` the repository no longer holds holds no commit.
    const failedOn = await commitNamed(worktree, failure.head);
    if (failedOn !== null && (await holdsCommit(worktree, failedOn, commit))) throw new ChainStop(`${said}, and the commit the check failed on already held that commit`);
  }
  let text: string;
  try {
    text = withFailureClose(given.committed, close);
  } catch (error) {
    throw new ChainStop(`the failure record at ${failure.path} takes no close block: ${error instanceof Error ? error.message : String(error)}`);
  }
  const trailers = given.builtBy !== null && isSessionId(given.builtBy) ? [`${BUILT_BY_TRAILER}: ${given.builtBy}`] : [];
  await inTurn(async () => {
    try {
      await commitRecords(place, [file], failurePassSubject(failure.number), { texts: [[file, text]], refused: given.refused, trailers, corrected: true, swept: true, memo: { held: [standing.head, failure.head], started: standing.head } });
    } catch (error) {
      // A commit the daemon keeps is made again by the chain's next start, from the text as it stands.
      if (!(error instanceof ChainStop) || error instanceof CommitKept) throw error;
      // The worktree's failure record is Owlery's alone to write, so where no commit of it is kept, as in a pane, its text the commit did not land is taken back.
      let stands = `the failure record at ${failure.path} stands as committed again`;
      try {
        writeRecordFile(worktree, file, given.committed);
      } catch (refused) {
        stands = `Owlery could not write the failure record at ${failure.path} back as committed (${refused instanceof Error ? refused.message : String(refused)})`;
      }
      throw new ChainStop(`${error.message}; ${stands}, and the pass hands back its close again: in the daemon's chain the next pass does`);
    }
  });
  return { close };
}
