// Whether GitHub still has in hand a merge it took from Owlery (*Scope* item 3
// of #2016, F6 of its grounds): a `gh pr merge` that ended with 0 can leave
// the pull request open, in the base's merge queue or set to merge by itself
// once its checks pass, and the queue can let it go again. The watch asks this
// for a work item's merge (`daemon-pull-request.ts#PullRequestSubject.mergeRead`),
// and the close of a release for its own (`release-merge.ts#delegatedMerge`),
// each at a read after the one that found the merge taken, with the head and
// the checks still those it was asked at. `queueOf` reads one answer alone;
// `readQueue` makes the call through the person's `gh`, never throws, and
// stores nothing.
import { type GhRead, repositoryOf } from "./check-output";

/** The query of the read: whether the pull request is open, stands in a merge queue, and is set to merge by itself. It opens with `query`, holds no `mutation`, and its name tells it from Owlery's other reads of `gh api graphql`. */
export const QUEUE_QUERY = "query MergeQueue($owner: String!, $name: String!, $number: Int!) { repository(owner: $owner, name: $name) { pullRequest(number: $number) { state isInMergeQueue autoMergeRequest { enabledAt } } } }";

/** What one read says of a merge GitHub took: GitHub `holds` it, in a queue, set to merge by itself, or no longer open, which the next read of the pull request then says; it `let-go`, the pull request being open with neither; or the read did not say, with why, as the end of a sentence with no full stop. */
export type QueueRead = { is: "holds" } | { is: "let-go" } | { is: "unread"; why: string };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** What the text `gh api graphql` printed for `QUEUE_QUERY` says. An answer that names an error or lacks one of the three fields says nothing, so a field GitHub did not give is never read as a pull request let go. */
export function queueOf(text: string): QueueRead {
  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    value = undefined;
  }
  if (isRecord(value) && Array.isArray(value.errors) && value.errors.length > 0) {
    const [first] = value.errors as unknown[];
    return { is: "unread", why: `GitHub answered with an error: ${isRecord(first) && typeof first.message === "string" ? first.message.replace(/\.+$/u, "") : JSON.stringify(first)}` };
  }
  const data = isRecord(value) ? value.data : undefined;
  const repository = isRecord(data) ? data.repository : undefined;
  const pullRequest = isRecord(repository) ? repository.pullRequest : undefined;
  if (!isRecord(pullRequest) || typeof pullRequest.state !== "string" || typeof pullRequest.isInMergeQueue !== "boolean" || (pullRequest.autoMergeRequest !== null && !isRecord(pullRequest.autoMergeRequest))) return { is: "unread", why: "gh api graphql printed nothing Owlery reads of the pull request's merge queue" };
  return { is: pullRequest.state !== "OPEN" || pullRequest.isInMergeQueue || pullRequest.autoMergeRequest !== null ? "holds" : "let-go" };
}

/** Reads through the person's `gh` whether GitHub still has in hand the merge it took of the pull request at the address, by its number, with one call of `gh api graphql` that writes nothing. */
export async function readQueue(read: GhRead, url: string, number: number): Promise<QueueRead> {
  try {
    const { host, owner, name } = repositoryOf(url);
    return queueOf(await read("api", "graphql", ["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-F", `number=${String(number)}`, "-f", `query=${QUEUE_QUERY}`]));
  } catch (error) {
    return { is: "unread", why: (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "") };
  }
}
