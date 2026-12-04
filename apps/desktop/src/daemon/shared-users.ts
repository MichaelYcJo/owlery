// Who uses a source on GitHub (docs/iadd.md, *Where a workflow is stored, and
// how one is shared*): the copies of a source's workflows and inspector
// modules that GitHub's search of code finds, through one `gh search code`
// for the source's stated address, and the reading of its hits into the
// repositories that hold a copy of each file. A copy stands at its source's
// path and names the source's address in its key `source`
// (`copy-source.ts`), so a hit counts for the file at its path where its
// repository is not the source's and a fragment of its text matches holds
// the address between double quotes. GitHub's search of code matches the
// words of a query and not its text, so only the fragment tells a copy of
// `<owner>/<repo>` from one of `<owner>/<repo>-two`. The search reads the
// default branches of the repositories the person can read, and a copy it
// has not indexed is not found, so the count is a floor and no census. The
// call runs through `github-search.ts#callGh`, counted in GitHub's bucket
// `code_search`.
//
// This module reads no stored state and writes none.
import type { FileUsers } from "../shared/protocol-adoption";
import { ROOT } from "../shared/protocol-repository";
import type { GitHubCli } from "./github";
import { callGh } from "./github-search";
import { gitHubNameOf } from "./publish-mark";

/** How many hits a count asks GitHub's search of code for at most, the most one page of its answer holds. Where the hits fill it, each count is that number or more. */
export const HITS_READ = 100;

/** The fields a count asks `gh search code` for. */
export const HIT_FIELDS = "path,repository,textMatches";

/** The path of a workflow's or a module's file, `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json`, a name in the grammar of `workflow-repository.ts#WORKFLOW_NAME`. */
const SHARED_FILE = new RegExp(`^${ROOT}/(?:workflows|inspectors)/[a-z0-9]+(?:-[a-z0-9]+)*\\.json$`, "u");

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The repositories that hold a copy of each file of the source at `address`,
 * from the hits `gh search code` printed with `HIT_FIELDS`: a hit counts
 * where its path is a workflow's or a module's file, its repository's
 * `nameWithOwner` is not the source's, and a fragment of its `textMatches`
 * holds the address between double quotes. Each repository is named once
 * for each file, in the order of the hits, and the files stand in the order
 * of their paths. It throws, with a sentence, where the text is no list of
 * hits.
 */
export function usersOf(text: string, address: string): FileUsers[] {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    value = undefined;
  }
  if (!Array.isArray(value)) throw new Error("gh search code printed no list Owlery reads");
  const source = gitHubNameOf(address)?.toLowerCase();
  const quoted = JSON.stringify(address);
  const byFile = new Map<string, string[]>();
  for (const hit of value) {
    if (!isRecord(hit) || typeof hit.path !== "string" || !SHARED_FILE.test(hit.path)) continue;
    const name = isRecord(hit.repository) && typeof hit.repository.nameWithOwner === "string" ? hit.repository.nameWithOwner : null;
    if (name === null || name.toLowerCase() === source) continue;
    const matches = Array.isArray(hit.textMatches) ? hit.textMatches : [];
    if (!matches.some((match) => isRecord(match) && typeof match.fragment === "string" && match.fragment.includes(quoted))) continue;
    const held = byFile.get(hit.path) ?? [];
    if (!held.includes(name)) byFile.set(hit.path, [...held, name]);
  }
  return [...byFile].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([file, repositories]) => ({ file, repositories }));
}

/**
 * Who holds a copy of each file of the source at `address`, an address on
 * `github.com`, as one call of GitHub's search of code finds them: the
 * address between double quotes in JSON files, `HITS_READ` hits at most,
 * with whether they filled it. It throws, with a sentence, for an address on
 * another host, before `gh` runs.
 */
export async function countUsers(cli: GitHubCli, address: string): Promise<{ users: FileUsers[]; cut: boolean }> {
  if (gitHubNameOf(address) === null) throw new Error(`\`${address}\` is no address on GitHub, and who uses a source is counted on GitHub alone`);
  const args = ["search", "code", "--extension", "json", "--limit", String(HITS_READ), "--json", HIT_FIELDS, "--", JSON.stringify(address)];
  const text = await callGh(cli, args, { does: "count who uses the source", again: "list the source again", bucket: "code_search" });
  const users = usersOf(text, address);
  return { users, cut: (JSON.parse(text) as unknown[]).length >= HITS_READ };
}
