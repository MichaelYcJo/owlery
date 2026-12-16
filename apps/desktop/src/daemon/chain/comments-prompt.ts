// What the crafter of the pass of a batch of the person's line comments, or
// of comments others wrote on the pull request that the person handed over,
// is given: the one message that carries every open comment of the batch, read
// from the batch's record at the head (`comment-batch.ts#readBatchRecord`),
// with the rules a fix pass's prompt carries (`prompts.ts#fixPassPrompt`).
// `comment-stages.ts#commentsStage` builds it for the daemon's chain and for
// the chain command.
import { RECORD_FILE } from "../decision-record";
import { shellQuote } from "../hooks";
import { type BatchCommentRead, WHOLE_PULL_REQUEST } from "../comment-batch";
import { type HeavyRuns, type StagePrompt, TAKES_NO_UNMERGED_WORK, closesForm, heavyRunsLines, openingLine, stoppedLine } from "./prompts";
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
 * `prompts.ts#closesForm` shows, `fixed <commit>`, or `rejected` with an
 * `answer:` where the crafter does not make the change asked; and that it
 * edits no line of the record, which Owlery writes and commits only where
 * every comment holds a close block. Then each path no commit holds that an
 * earlier stage left (`drafts`), as a draft no party has read, where one
 * stands, and the heavy runs the pass owes (`prompts.ts#heavyRunsLines`).
 * Where the daemon's chain gives the sentence the chain's last pass stopped
 * with (`stopped`), a line of the list names it (`prompts.ts#stoppedLine`),
 * and where the pass's stage wrote the committed batch's record back over
 * the worktree's (`rewritten`, `comment-stages.ts#commentsStage`), a line
 * after it says so and that any close block the worktree's text held was
 * never committed.
 */
export function commentsPrompt(given: { batch: number; worktree: string; directory: string; comments: readonly BatchCommentRead[]; drafts: readonly string[]; stopped?: string | null; rewritten?: boolean; runs: HeavyRuns }): StagePrompt {
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const record = batchRecordPath(given.directory, given.batch);
  const open = given.comments.filter(({ close }) => close === null);
  const handed = given.comments.some((comment) => comment.handed);
  const mine = given.comments.some((comment) => !comment.handed);
  const what = !handed ? "the person's line comments" : mine ? "the person's line comments and the comments handed from the pull request" : "the comments handed from the pull request";
  const shown = [
    openingLine(`The fix pass of ${what}, batch ${String(given.batch)}, of the work item \`${workItem}\``, given.worktree),
    "",
    `- The batch's record: \`${record}\``,
    `- Its open comments: ${open.length === 0 ? "none" : listed(open.map(({ number }) => number))}`,
    `- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``,
    ...stoppedLine(given.stopped ?? null),
    ...(given.rewritten === true ? ["- The worktree did not hold the batch's record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each comment you answer."] : []),
    "",
    `${!handed ? "The person left these comments on the work item's lines and sent them together." : mine ? "The person left some of these comments on the work item's lines, and handed the others from what other people wrote on its pull request, and sent them together." : "Other people wrote these comments on the work item's pull request, and the person handed them to you together."} Each is a finding of the record, as the record holds it:`,
    "",
    ...open.flatMap((comment) => [comment.heading, "", `Place: ${placeSaid(comment)}`, ...(comment.handed ? ["", HANDED_SAYS] : []), "", comment.body, ""]),
    `Make each fix in that worktree, and commit it yourself there with \`git -C ${shellQuote(given.worktree)}\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back your answer, over each project a file you changed belongs to. Fix what it finds in this pass. Then hand back, in your final message, one \`closes:\` block for every comment of the record, in this form: \`verdict: fixed <commit>\` with the commit that made the change, or \`verdict: rejected\` with an \`answer:\` line that says why, where you do not make the change the person asked. A block may leave out its \`location:\` line, and the \`answer:\` line of a fix.`,
    "",
    ...closesForm("comment", "`fixed <commit>` or `rejected`"),
    "",
    ...(handed ? [NOTHING_ON_GITHUB, ""] : []),
    "Edit no line of the batch's record and commit none of it: Owlery places the lines of each block below its `closes:` line as one close block at the end of its comment's section, and commits the record after the pass, with each other record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted, only once every comment holds a close block. It refuses the pass where the record in the worktree differs from the committed one, where two blocks close one comment, and where a block closes a comment the record does not hold open.",
    "",
    ...(given.drafts.length === 0 ? [] : ["An earlier stage left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", ...given.drafts.map((path) => `- \`${path}\``), ""]),
    ...heavyRunsLines(given.runs),
  ].join("\n");
  return { shown, diff: "" };
}
