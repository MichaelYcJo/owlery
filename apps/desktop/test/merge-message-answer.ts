// What the stand-ins for `gh` answer the read of a merge's message with
// (`src/daemon/merge-message.ts#MESSAGE_QUERY`).

/** GitHub's answer: the pull request's description, and the subject and the body it would write into the merge's commit. None of the three closes an issue where the case gives no other. */
export const messageAnswer = ({ description = "What the work does.", subject = "feat: the work (#1)", body = "" }: { description?: string; subject?: string; body?: string } = {}): string =>
  JSON.stringify({ data: { repository: { pullRequest: { body: description, viewerMergeHeadlineText: subject, viewerMergeBodyText: body } } } });
