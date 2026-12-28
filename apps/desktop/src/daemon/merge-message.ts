// The message of a merge Owlery makes (issue #2063's `frame/design.md` H2):
// GitHub writes a merge's message by the repository's setting, from the pull
// request's title, its commits' messages or its description, and closes each
// issue a closing word in it names once the commit reaches the default
// branch. A role wrote some of those words, and a commit's message is no
// Markdown, so a closing word that a description holds in code closes too.
//
// So before a merge by squash or by a merge commit Owlery reads the message
// GitHub would write and the description, in one call of `gh api graphql`
// that writes nothing, and hands `gh` a message of its own only where
// GitHub's would close an issue that the description does not close: the same
// one with that reference in backticks (`quiet-text.ts#quietMessage`). What
// `closing-issues.ts` is not certain of counts as not closed.
//
// A rebase makes no message: each commit keeps its own, and nothing is read.
// A base with a merge queue takes no message either: the queue makes the
// commit later, by its own method, and GitHub's reference of
// `EnablePullRequestAutoMergeInput` says that it ignores the message and the
// method a call gives. GitHub's own message then closes what it names, as it
// does where a person merges on GitHub. In both, the pull request's body
// names the commits whose own message closes an issue
// (`closing-commits.ts`).
//
// `messageOf` decides from the answer alone. `readMergeMessage` makes the
// call, never throws, and stores nothing. A read that fails holds the merge
// (`merge-ask.ts`, `release-merge.ts`), since nobody finds an issue that a
// merge closed unseen.
import type { MergeMethod } from "./chain/pull-request";
import { type GhRead, repositoryOf } from "./check-output";
import { issuesClosed } from "./closing-issues";
import { isRecord, json } from "./json-values";
import { quietMessage } from "./quiet-text";

/** The query of the read: the description, and the subject and the body GitHub would write by the method. It opens with `query`, holds no `mutation`, and its name tells it from Owlery's other reads of `gh api graphql`. */
export const MESSAGE_QUERY = "query MergeMessage($owner: String!, $name: String!, $number: Int!, $method: PullRequestMergeMethod!) { repository(owner: $owner, name: $name) { pullRequest(number: $number) { body viewerMergeHeadlineText(mergeType: $method) viewerMergeBodyText(mergeType: $method) } } }";

/** A commit's message in the two parts `gh pr merge` takes it in. */
export interface MergeMessage {
  subject: string;
  body: string;
}

/** What a merge hands to `gh`: a message, or null where it leaves the message to GitHub; or, where the message was not read, the sentence that says so. */
export type MessageRead = { is: "read"; message: MergeMessage | null } | { is: "unread"; why: string };

/** The sentence of a read that gave no message, with its second half. */
const unread = (detail: string): MessageRead => ({ is: "unread", why: `Owlery could not read the message GitHub would write into the merge's commit, so it does not merge the pull request: ${detail.replace(/\.+$/u, "")}.` });

/** What a merge of a pull request of `repository`, as `<owner>/<name>`, hands to `gh`, from the text `gh api graphql` printed for `MESSAGE_QUERY`. An answer that names an error, or gives no subject, no body or no description, is not read. */
export function messageOf(text: string, repository: string): MessageRead {
  const value = json(text);
  if (isRecord(value) && Array.isArray(value.errors) && value.errors.length > 0) {
    const [first] = value.errors as unknown[];
    return unread(`GitHub answered with an error: ${isRecord(first) && typeof first.message === "string" ? first.message : JSON.stringify(first)}`);
  }
  const data = isRecord(value) ? value.data : undefined;
  const held = isRecord(data) ? data.repository : undefined;
  const pullRequest = isRecord(held) ? held.pullRequest : undefined;
  const { body: description, viewerMergeHeadlineText: subject, viewerMergeBodyText: body } = isRecord(pullRequest) ? pullRequest : {};
  if (typeof description !== "string" || typeof subject !== "string" || subject === "" || typeof body !== "string") return unread("gh api graphql printed no message Owlery reads");
  // One text, as a closing word that ends the subject may reach a reference that opens the body. A subject is one line, so the first empty line parts the two again.
  const message = `${subject}\n\n${body}`;
  const quiet = quietMessage(message, repository, issuesClosed(description, repository));
  if (quiet === message) return { is: "read", message: null };
  const end = quiet.indexOf("\n\n");
  return { is: "read", message: { subject: quiet.slice(0, end), body: quiet.slice(end + 2) } };
}

/** Reads through the person's `gh` what a merge of the pull request at the address, by the method given, hands to `gh` (`messageOf`). A rebase hands nothing, and nothing is read for it. */
export async function readMergeMessage(read: GhRead, url: string, method: MergeMethod): Promise<MessageRead> {
  if (method === "rebase") return { is: "read", message: null };
  try {
    const { host, owner, name } = repositoryOf(url);
    const number = /(\d+)\/?$/u.exec(url)?.[1] ?? "";
    return messageOf(await read("api", "graphql", ["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-F", `number=${number}`, "-f", `method=${method.toUpperCase()}`, "-f", `query=${MESSAGE_QUERY}`]), `${owner}/${name}`);
  } catch (error) {
    return unread(error instanceof Error ? error.message : String(error));
  }
}
