// The mark a repository publishes its workflows and inspector modules to the
// search by (docs/iadd.md, *Where a workflow is stored, and how one is
// shared*): the GitHub topic `MARK_TOPIC`, which the search finds a
// repository by (`shared-search.ts`), and which the dialog of a repository's
// shared workflows reads through `gh repo view` and sets through
// `gh repo edit --add-topic` at the person's confirmed press alone
// (docs/product.md, *What we promise*). Owlery removes no topic: a person
// removes the mark on GitHub, and the next read finds it absent. Each call
// runs through `github-search.ts#callGh`.
//
// This module reads no stored state and writes none.
import type { GitHubCli } from "./github";
import { callGh } from "./github-search";

/** The GitHub topic a repository carries to publish its workflows and inspector modules to the search. */
export const MARK_TOPIC = "owlery-workflow";

/** The `<owner>/<repo>` of a repository's stated address on GitHub, `https://github.com/<owner>/<repo>`, or null for an address on another host or of a file. */
export function gitHubNameOf(address: string): string | null {
  const match = /^https:\/\/github\.com\/([^/]+\/[^/]+)$/u.exec(address);
  return match?.[1] ?? null;
}

/** Whether what `gh repo view --json repositoryTopics` printed names `MARK_TOPIC` among the repository's topics, each an object with its `name`. A repository with none prints the field as null. It throws, with a sentence, where the text holds no such field. */
export function markedOf(text: string): boolean {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    value = undefined;
  }
  const topics = typeof value === "object" && value !== null && "repositoryTopics" in value ? value.repositoryTopics : undefined;
  if (topics === null) return false;
  if (!Array.isArray(topics)) throw new Error("gh repo view printed no topics Owlery reads");
  return topics.some((topic: unknown) => typeof topic === "object" && topic !== null && "name" in topic && topic.name === MARK_TOPIC);
}

/** Whether the repository `<owner>/<repo>` carries the mark, as GitHub gives its topics now. */
export async function readMark(cli: GitHubCli, repository: string): Promise<boolean> {
  return markedOf(await callGh(cli, ["repo", "view", repository, "--json", "repositoryTopics"], { does: "read whether the repository carries the mark", again: "open the dialog again", bucket: null }));
}

/** Sets the mark on the repository `<owner>/<repo>`. GitHub keeps a topic once however often it is added. */
export async function setMark(cli: GitHubCli, repository: string): Promise<void> {
  await callGh(cli, ["repo", "edit", repository, "--add-topic", MARK_TOPIC], { does: "set the mark", again: "set it again", bucket: null });
}
