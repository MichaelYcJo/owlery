// The search of GitHub for repositories that publish workflows and inspector
// modules (docs/iadd.md, *Where a workflow is stored, and how one is
// shared*): `gh search repos` for the repositories that carry the mark
// (`publish-mark.ts#MARK_TOPIC`) and match the person's words, in GitHub's
// order of the last push, newest first, which a person can name, and the
// reading of what `gh` prints into the results the dialog lists, each at its
// stated address. Owlery orders nothing by a judgment of its own, so an
// archived repository is listed among them and says so. The call runs
// through `github-search.ts#callGh`, counted in GitHub's bucket `search`.
//
// This module reads no stored state and writes none.
import type { FoundSource } from "../shared/protocol-adoption";
import type { GitHubCli } from "./github";
import { callGh } from "./github-search";
import { MARK_TOPIC } from "./publish-mark";

/** How many repositories a search lists at most. The call asks for two more: one that says whether GitHub holds more, and one for the repository the dialog is open on, which is left out. */
export const RESULTS_LISTED = 30;

/** The fields a search asks `gh search repos` for. */
export const SEARCH_FIELDS = "fullName,description,stargazersCount,pushedAt,isArchived";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The words as `gh search repos` takes them, one argument each: split at
 * white space outside double quotes, and a word that is one run in double
 * quotes passed without them, since `gh` searches an argument that holds a
 * space as a phrase, as its help's `gh search repos "vim plugin"` does. Every
 * other word passes as it was typed, a qualifier and `OR` among them.
 */
export function queryOf(words: string): string[] {
  return (words.match(/(?:[^\s"]+|"[^"]*")+/gu) ?? []).map((word) => (/^"[^"]*"$/u.test(word) ? word.slice(1, -1) : word)).filter((word) => word !== "");
}

/** The repositories `gh search repos` printed with `SEARCH_FIELDS`, in its order. It throws, with a sentence, where the text is no list of repositories or one holds no `<owner>/<repo>`. */
export function foundOf(text: string): FoundSource[] {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    value = undefined;
  }
  if (!Array.isArray(value)) throw new Error("gh search repos printed no list Owlery reads");
  return value.map((entry): FoundSource => {
    if (!isRecord(entry) || typeof entry.fullName !== "string" || !/^[^/\s]+\/[^/\s]+$/u.test(entry.fullName)) throw new Error("gh search repos printed a repository with no owner and name");
    return {
      repository: entry.fullName,
      address: `https://github.com/${entry.fullName}`,
      description: typeof entry.description === "string" && entry.description !== "" ? entry.description : null,
      stars: typeof entry.stargazersCount === "number" ? entry.stargazersCount : 0,
      pushedAt: typeof entry.pushedAt === "string" ? entry.pushedAt : "",
      archived: entry.isArchived === true,
    };
  });
}

/**
 * The repositories that carry the mark and match `words`, the last pushed
 * first, as GitHub gives them: `RESULTS_LISTED` and two more at most, which
 * `listedFor` cuts. The words follow `--`, so a word that opens with `-`,
 * such as `-topic:x`, reaches GitHub's search and not `gh`'s flags.
 */
export async function searchShared(cli: GitHubCli, words: string): Promise<FoundSource[]> {
  const args = ["search", "repos", "--topic", MARK_TOPIC, "--sort", "updated", "--order", "desc", "--limit", String(RESULTS_LISTED + 2), "--json", SEARCH_FIELDS, "--", ...queryOf(words)];
  return foundOf(await callGh(cli, args, { does: "search GitHub", again: "search again", bucket: "search" }));
}

/** What a search lists for the repository whose address is `own`, null where it publishes at none: the repositories `searchShared` gave with the one at `own` left out, GitHub's names read without regard to case, `RESULTS_LISTED` at most, and whether GitHub holds more. */
export function listedFor(found: readonly FoundSource[], own: string | null): { found: FoundSource[]; cut: boolean } {
  const others = found.filter((each) => own === null || each.address.toLowerCase() !== own.toLowerCase());
  return { found: others.slice(0, RESULTS_LISTED), cut: others.length > RESULTS_LISTED };
}
