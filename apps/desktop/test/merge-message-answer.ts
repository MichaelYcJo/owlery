// The read of a merge's message (`src/daemon/merge-message.ts`): the call of
// `gh` a case expects, and what the stand-ins for `gh` answer it with.
import { MESSAGE_QUERY } from "../src/daemon/merge-message";

/** The arguments of the read for the pull request of this number of `owner/project`, merged by the method given in GitHub's word for it. */
export const messageArgs = (number: number, method: "MERGE" | "SQUASH"): string[] =>
  ["api", "graphql", "--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", `number=${String(number)}`, "-f", `method=${method}`, "-f", `query=${MESSAGE_QUERY}`];

/** GitHub's answer: the pull request's description, and the subject and the body it would write into the merge's commit. None of the three closes an issue where the case gives no other. */
export const messageAnswer = ({ description = "What the work does.", subject = "feat: the work (#1)", body = "" }: { description?: string; subject?: string; body?: string } = {}): string =>
  JSON.stringify({ data: { repository: { pullRequest: { body: description, viewerMergeHeadlineText: subject, viewerMergeBodyText: body } } } });
