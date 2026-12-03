// The earlier work items of a repository that hold a `must` finding, as the
// prompt of the orchestrator's judgment of a route lists them
// (`judgments.ts#routePrompt`): the third ground of the definition
// (`role-bundle/agents/orchestrator.md`) rules out the inspection alone only
// where an earlier work item's `must` finding names a file the change changes,
// and the agent compares paths, so the daemon hands it the paths.
//
// The records are read as the commit `head` holds them, with
// `round-record.ts#readRoundRecord`, the reader of the form the chain already
// has. No second parser stands here, and no text search for `severity: must`.
import { join, posix, relative } from "node:path";
import { fileAt, filesAt } from "../commit-reads";
import { readRoundRecord } from "../round-record";
import { ROUNDS_FOLDER, roundNumber } from "./record-names";
import { firstRefusal } from "./says";

/** An earlier work item that holds a `must` finding: its directory from the worktree's top, and the paths of its `must` findings and their close blocks, each once, in the order its round records list them. */
export interface EarlierMust {
  directory: string;
  paths: string[];
}

/** The folder of the work item's directory, from the worktree's top, in git's spelling. */
function topOf(worktree: string, directory: string): string {
  return relative(worktree, directory).split("\\").join("/");
}

/**
 * Each earlier work item, by directory name, whose round records the commit
 * `head` holds with a finding of `severity: must`, and the paths that finding
 * and its close block name. The work item whose directory is `directory`
 * is not among them; a path under the folder of the work items' records is
 * left out, since a change of records is no kind of change; an item left
 * with no path is not listed. A record the reader refuses counts for
 * nothing. `directory` is the judged work item's, absolute or from the
 * worktree's top. Null where the folder of the work items' records cannot be
 * read at `head`.
 */
export async function earlierMusts(worktree: string, head: string, directory: string): Promise<EarlierMust[] | null> {
  const own = posix.normalize(directory.startsWith("/") ? topOf(worktree, directory) : directory);
  const threads = posix.dirname(own);
  let items: string[];
  try {
    items = (await filesAt(worktree, head, threads)).filter((path) => path !== own).sort();
  } catch {
    return null;
  }
  const listed: EarlierMust[] = [];
  for (const item of items) {
    const rounds = (await filesAt(worktree, head, join(item, ROUNDS_FOLDER)).catch((): string[] => []))
      .flatMap((path) => {
        const round = roundNumber(path.slice(path.lastIndexOf("/") + 1));
        return round === null ? [] : [{ round, path }];
      })
      .sort((a, b) => a.round - b.round);
    const paths: string[] = [];
    for (const { path } of rounds) {
      const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");
      if (firstRefusal(record, path) !== null) continue;
      for (const finding of record.findings) {
        if (finding.severity !== "must") continue;
        for (const named of [...finding.located, ...(finding.close?.located ?? [])]) {
          if (!named.startsWith(`${threads}/`) && !paths.includes(named)) paths.push(named);
        }
      }
    }
    if (paths.length > 0) listed.push({ directory: item, paths });
  }
  return listed;
}
