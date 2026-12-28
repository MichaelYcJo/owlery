// What the crafter of the pass of a batch of the person's line comments, or
// of comments others wrote on the pull request and checks that failed on it
// that the person handed over, is given: the one message that carries every
// open comment of the batch, read from the batch's record at the head
// (`comment-batch.ts#readBatchRecord`), with the rules a fix pass's prompt
// carries (`prompts.ts#fixPassPrompt`), and, in the daemon's chain, what the
// daemon keeps of each handed check's failure after it (`frame/design.md` W3
// of #72). `comment-stages.ts#commentsStage` builds it for the daemon's chain
// and for the chain command.
import { SIGN_SAYS, gainsSign, seenText } from "../../shared/unseen-text";
import type { HandedFailure } from "../check-output";
import { RECORD_FILE } from "../decision-record";
import { shellQuote } from "../hooks";
import { type BatchCommentRead, WHOLE_PULL_REQUEST } from "../comment-batch";
import { fenced } from "../issue-record";
import type { MemoStop } from "../memo-hold";
import { addedSentencesLine } from "./added-sentences";
import { closesForm } from "./answer-forms";
import { type HeavyRuns, type StagePrompt, TAKES_NO_UNMERGED_WORK, draftLines, heavyRunsLines, memoLine, openingLine, stoppedLine } from "./prompts";
import { COMMENTS_FOLDER, batchFile } from "./record-names";
import { listed } from "./says";

/** The path of a batch's record, from the worktree's top, as a prompt names it. */
export function batchRecordPath(directory: string, batch: number): string {
  return `${directory}/${COMMENTS_FOLDER.split("\\").join("/")}/${batchFile(batch)}`;
}

/** The line under the place of a comment the person handed from the pull request. */
export const HANDED_SAYS = "From the pull request: another login wrote this there, as the line below names, and the person handed it to you. Answer it in the code as you answer the person's own.";

/** What the prompt of a batch that holds a comment handed from the pull request says of GitHub. */
export const NOTHING_ON_GITHUB = "Write nothing on GitHub: no reply, no review, no resolve of a thread and no reaction. Your close block is the answer, and the person answers the author on GitHub.";

/** The line under the place of a failed check the person handed from the pull request. */
export const CHECK_HANDED_SAYS = "From the pull request: this check failed there at the head the line below names, and the person handed it to you. Fix in the code what made it fail, or answer why no change of the work does.";

/** What the prompt of a batch that holds a failed check says of the check's runs, after `NOTHING_ON_GITHUB`. */
export const NO_RERUN = "Rerun no check on GitHub and push nothing: the checks run again on the head Owlery pushes once a new inspection clears.";

/** What the prompt says where the daemon's chain gives the text of a handed check's failure after it. */
export const FAILURES_FOLLOW = "What GitHub gave of each failure Owlery keeps follows this prompt. No commit holds it, and it can hold a secret of the person's environment: write no more of it into a file you commit than a case's name.";

/**
 * The line after a handed check's section that says what the prompt carries
 * of its failure (`failure`, `check-output.ts#HandedFailure`), or, where the
 * prompt is a pane's chain command's and given none (null), that it carries
 * none of it. Each but a kept text names where the crafter reads it: the
 * check's `address`, or the pull request's checks where GitHub gave none.
 */
export function failureSays(failure: HandedFailure | null, address: string | null): string {
  const readAt = address === null ? "read it from the pull request's checks on GitHub, since GitHub gave no address of it" : `read it at the check's address, ${address}`;
  if (failure === null) return `This prompt carries none of what the check printed: ${readAt}.`;
  if (typeof failure === "object") return "What GitHub gave of this failure follows this prompt, under the line that names the check.";
  if (failure === "none") return `GitHub gave no text of this failure: ${readAt}.`;
  if (failure === "unread") return `Owlery read no text of this failure from GitHub: ${readAt}.`;
  if (failure === "gone") return `The failed run the batch handed no longer stands at that head: the check passed since, or ran again, and a later run may have failed again, so Owlery holds no text of the run handed: ${readAt}.`;
  return `Owlery no longer keeps the text of this failure: ${readAt}.`;
}

/** What is handed from the pull request, as the prompt's first line names it: the comments, the failed checks, or both. */
function handedWhat(comments: boolean, checks: boolean): string {
  return `${comments && checks ? "the comments and the failed checks" : checks ? "the failed checks" : "the comments"} handed from the pull request`;
}

/** The sentence over the findings: who left them, and how they reached the crafter. */
function cameSays(mine: boolean, comments: boolean, checks: boolean): string {
  if (!comments && !checks) return "The person left these comments on the work item's lines and sent them together.";
  if (mine) return `The person left some of these comments on the work item's lines, and handed the others from what ${checks ? "came back on" : "other people wrote on"} its pull request, and sent them together.`;
  if (checks && comments) return "Other people wrote these comments on the work item's pull request, these checks failed on it, and the person handed them to you together.";
  return checks ? "These checks failed on the work item's pull request, and the person handed them to you together." : "Other people wrote these comments on the work item's pull request, and the person handed them to you together.";
}

/** A comment's place as the prompt names it: its path and its line or its span, its path alone where it names no line, and the pull request as a whole for `.` (`comment-batch.ts#WHOLE_PULL_REQUEST`). */
function placeSaid({ path, first, last }: Pick<BatchCommentRead, "path" | "first" | "last">): string {
  if (first === null || last === null) return path === WHOLE_PULL_REQUEST ? `the pull request as a whole, \`${WHOLE_PULL_REQUEST}\`` : `\`${path}\``;
  return `\`${path}:${first === last ? String(first) : `${String(first)}-${String(last)}`}\``;
}

/**
 * The prompt of the pass of a batch of line comments: the work item's
 * worktree, the path of the batch's record, the numbers of its open
 * comments, the path of the record of decisions, then each open comment in
 * the record's order as its section holds it, its heading with its number
 * and the first line of the person's words, its place, and the section's
 * text, which names the side and the span, holds the span's lines each with
 * the mark of its kind, and the person's words. A comment the person handed
 * from the pull request (`comment-batch.ts#HandedComment`) has its place
 * named as its `location:` names it, a path alone or the pull request as a
 * whole, and a line under its place that says another login wrote it on the
 * pull request and the person handed it over, and the prompt then names
 * those comments in its first line and says that the pass writes nothing on
 * GitHub. Then that each fix is made
 * and committed in that worktree, with `git -C` and its path quoted for a
 * POSIX shell (`hooks.ts#shellQuote`), with `TAKES_NO_UNMERGED_WORK` after
 * that sentence; that the pass runs the typecheck contract rule 2 of the
 * bundle owes it, as a fix pass does; that the pass hands back one `closes:`
 * block for every comment in its final message, in the form
 * `answer-forms.ts#closesForm` shows, `fixed <commit>`, or `rejected` with an
 * `answer:` where the crafter does not make the change asked; and that it
 * edits no line of the record, which Owlery writes and commits only where
 * every comment holds a close block. Then each path no commit holds
 * (`drafts`), which an earlier stage or the person may have left
 * (`prompts.ts#draftLines`), where one stands, the read of the sentences the pass adds about the code
 * (`added-sentences.ts#addedSentencesLine`), and the heavy runs the pass
 * owes (`prompts.ts#heavyRunsLines`).
 * Where the daemon's chain gives the sentence the chain's last pass stopped
 * with (`stopped`), a line of the list names it (`prompts.ts#stoppedLine`),
 * and where the pass's stage wrote the committed batch's record back over
 * the worktree's (`rewritten`, `comment-stages.ts#commentsStage`), a line
 * after it says so and that any close block the worktree's text held was
 * never committed. Where the work item's closing memo would stop the pass's
 * record commit (`memo`, `stage-commit.ts#memoStops`), the list's last line
 * says why (`prompts.ts#memoLine`).
 *
 * A failed check the person handed from the pull request
 * (`comment-batch.ts#HandedCheck`) stands at the pull request as a whole,
 * with `CHECK_HANDED_SAYS` under its place and, after its section, the line
 * of `failureSays`, of what the daemon's chain holds at the pass's start of
 * the failure the batch handed, asked by the check and the batch's number
 * (`failureOf`, `check-output.ts#handedFailure`), or that the
 * prompt carries none of it where no `failureOf` is given, as in a pane's
 * chain command, which reads no run folder. The prompt then names the
 * failed checks in its first line, says `NO_RERUN` after
 * `NOTHING_ON_GITHUB`, and, where the chain keeps a text of an open check's
 * failure, says `FAILURES_FOLLOW`; each such text, the end alone where the
 * daemon cut its start, as `shared/unseen-text.ts#seenText` gives it, is the part the agent is given after what a window
 * shows (`prompts.ts#StagePrompt.diff`), in the record's order, as the pass
 * of a failure record of a check carries what its run printed
 * (`gate-failure-stages.ts#failurePrompt`), so the window that shows the
 * prompt holds none of it. Where a handed section of the record gained a
 * sign (`signed`, `comment-batch.ts#BatchRecord`) or a failure's text does,
 * the prompt says `SIGN_SAYS` once.
 */
export function commentsPrompt(given: { batch: number; worktree: string; directory: string; comments: readonly BatchCommentRead[]; signed?: boolean; drafts: readonly string[]; stopped?: string | null; rewritten?: boolean; memo?: MemoStop | null; runs: HeavyRuns; failureOf?: (check: { name: string; head: string }, batch: number) => HandedFailure }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const record = batchRecordPath(given.directory, given.batch);
  const open = given.comments.filter(({ close }) => close === null);
  const handed = given.comments.some((comment) => comment.handed);
  const mine = given.comments.some((comment) => !comment.handed);
  const comments = given.comments.some((comment) => comment.handed && comment.check === null);
  const checks = given.comments.some((comment) => comment.check !== null);
  const what = !handed ? "the person's line comments" : mine ? `the person's line comments and ${handedWhat(comments, checks)}` : handedWhat(comments, checks);
  const failures = open.flatMap(({ check }) => (check === null ? [] : [{ check, failure: given.failureOf === undefined ? null : given.failureOf(check, given.batch) }]));
  const kept = failures.flatMap(({ check, failure }) => (failure !== null && typeof failure === "object" ? [{ check, failure }] : []));
  const said = (comment: BatchCommentRead): string[] => {
    if (comment.check === null) return [`Place: ${placeSaid(comment)}`, ...(comment.handed ? ["", HANDED_SAYS] : []), "", comment.body, ""];
    const failure = failures.find(({ check }) => check === comment.check)?.failure ?? null;
    return [`Place: ${placeSaid(comment)}`, "", CHECK_HANDED_SAYS, "", comment.body, "", failureSays(failure, comment.check.address), ""];
  };
  const shown = [
    openingLine(`The fix pass of ${what}, batch ${String(given.batch)}, of the work item \`${workItem}\``, given.worktree),
    "",
    `- The batch's record: \`${record}\``,
    `- Its open comments: ${open.length === 0 ? "none" : listed(open.map(({ number }) => number))}`,
    `- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``,
    ...stoppedLine(given.stopped ?? null),
    ...(given.rewritten === true ? ["- The worktree did not hold the batch's record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each comment you answer."] : []),
    ...memoLine(given.memo ?? null),
    "",
    `${cameSays(mine, handed && comments, checks)} Each is a finding of the record, as the record holds it:`,
    "",
    ...open.flatMap((comment) => [comment.heading, "", ...said(comment)]),
    `Make each fix in that worktree, and commit it yourself there with \`git -C ${shellQuote(given.worktree)}\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back your answer, over each project a file you changed belongs to. Fix what it finds in this pass. Then hand back, in your final message, one \`closes:\` block for every comment of the record, in this form: \`verdict: fixed <commit>\` with the commit that made the change, or \`verdict: rejected\` with an \`answer:\` line that says why, where you do not make the change the person asked. A block may leave out its \`location:\` line, and the \`answer:\` line of a fix.`,
    "",
    ...closesForm("comment"),
    "",
    ...(handed ? [checks ? `${NOTHING_ON_GITHUB} ${NO_RERUN}` : NOTHING_ON_GITHUB, ""] : []),
    ...(kept.length === 0 ? [] : [FAILURES_FOLLOW, ""]),
    ...(given.signed === true || kept.some(({ failure }) => gainsSign(failure.text)) ? [SIGN_SAYS, ""] : []),
    "Edit no line of the batch's record and commit none of it: Owlery places the lines of each block below its `closes:` line as one close block at the end of its comment's section, and commits the record after the pass, with each other record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted, only once every comment holds a close block. It refuses the pass where the record in the worktree differs from the committed one, where two blocks close one comment, and where a block closes a comment the record does not hold open.",
    "",
    ...(given.drafts.length === 0 ? [] : [...draftLines(given.drafts), ""]),
    addedSentencesLine(null),
    "",
    ...heavyRunsLines(given.runs),
  ].join("\n");
  const diff = kept.map(({ check, failure }) => [`The failure of the check \`${seenText(check.name)}\` at \`${check.head}\`${failure.cut ? `, its last ${String(failure.text.length)} characters: GitHub gave more before them.` : ", as GitHub gave it:"}`, "", fenced(seenText(failure.text), "text")].join("\n")).join("\n");
  return { shown, diff };
}
