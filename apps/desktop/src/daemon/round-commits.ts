// What a verifying round reads of the commits after the last round's target
// when a merge or a commit of the base stands among them: the merges, each with what its resolution
// changed, and the changes of the commits of the branch's own and of each
// resolution, with none of the content the base alone brought. The order
// reads the merges to owe the round (`chain/standing.ts#standingOf`), and the
// round's prompt reads the changes (`build-stages.ts#roundStage`), which
// also reads the merges, round 1's since the branch left its base among
// them, for the runs of lines each dropped. The pull
// request check's rounds arm reads a merge by the same resolution
// (`pr-check/skills/code-review/scripts/chain_check.py#follows`).
import { mergeResolution, resolutionDiff } from "./merge-resolution";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** A merge among the commits after a round's target, with the paths its resolution changed, and why the resolution cannot be read where it cannot (then it has no path). */
export interface MergeAfter {
  merge: string;
  paths: string[];
  why: string | null;
}

const outsideOf = (outside: string | null): string[] => (outside === null ? [] : [`^${outside}`]);

/**
 * Each merge `git rev-list --reverse --parents <to> ^<from> ^<outside>`
 * lists, the oldest first, with the resolution `merge-resolution.ts#mergeResolution`
 * reads. With the base's own commit as `outside`, no merge the base holds is
 * listed. It throws git's
 * words where a name is no commit.
 */
export async function mergesAfter(worktree: string, from: string, to: string, outside: string | null): Promise<MergeAfter[]> {
  const listed = await git(worktree, ["rev-list", "--reverse", "--parents", to, `^${from}`, ...outsideOf(outside)], BRANCH_OUTPUT_BYTES);
  const merges: MergeAfter[] = [];
  for (const line of listed.split("\n").filter((each) => each !== "")) {
    const [merge = "", ...parents] = line.split(" ");
    if (parents.length < 2) continue;
    const reading = await mergeResolution(worktree, merge);
    merges.push({ merge, paths: reading.paths, why: reading.why });
  }
  return merges;
}

/** Whether `outside`, the base's commit, brought `to` a commit that `from` does not hold, whether or not a merge of `to`'s own took it. None where `outside` is null. It throws git's words where a name is no commit. */
export async function brought(worktree: string, from: string, to: string, outside: string | null): Promise<boolean> {
  if (outside === null) return false;
  const count = (...beyond: string[]): Promise<string> => git(worktree, ["rev-list", "--count", to, `^${from}`, ...beyond]);
  const [all, own] = await Promise.all([count(), count(`^${outside}`)]);
  return all !== own;
}

/** Whether a path is `folder`'s own or below it, `folder` being from the worktree's top. */
function within(path: string, folder: string): boolean {
  const top = folder.split("\\").join("/").replace(/\/+$/u, "");
  return path === top || path.startsWith(`${top}/`);
}

/**
 * The merges of `merges` that owe a verifying round: each whose resolution
 * changed a path outside `folder`, with those paths alone, and each whose
 * resolution cannot be read, which counts as one that did.
 */
export function owingRound(merges: readonly MergeAfter[], folder: string): MergeAfter[] {
  return merges.flatMap((each) => {
    const outside = each.paths.filter((path) => !within(path, folder));
    return each.why !== null || outside.length > 0 ? [{ ...each, paths: outside }] : [];
  });
}

/**
 * The paths and the diff a verifying round over `from..to` reads where
 * `merges`, the merges that range holds, are not empty or the base brought
 * the range a commit of its own (`brought`): the changes of each
 * commit of one parent that `to` holds and neither `from` nor `outside`
 * holds, then the resolution of each merge that can be read. What only the
 * base's commits brought stands in none of them. A file a commit moved is both
 * of its paths among the paths, and one entry that names both in the diff,
 * whose hunks hold three lines of context. A merge that cannot be read
 * adds nothing, and the round's prompt says so. It throws git's words where a
 * name is no commit.
 */
export async function roundChanges(worktree: string, from: string, to: string, outside: string | null, merges: readonly MergeAfter[]): Promise<{ paths: string[]; text: string }> {
  const range = [to, `^${from}`, ...outsideOf(outside)];
  const [named, owns] = await Promise.all([git(worktree, ["log", "--format=", "--name-only", "-z", "--reverse", ...range], BRANCH_OUTPUT_BYTES), git(worktree, ["log", "--format=", "-p", "-U3", "--reverse", ...range], BRANCH_OUTPUT_BYTES)]);
  const paths = new Set(named.split("\0").map((path) => path.replace(/^\n+/u, "")).filter((path) => path !== ""));
  let text = owns;
  for (const each of merges) {
    if (each.why !== null) continue;
    for (const path of each.paths) paths.add(path);
    text += (await resolutionDiff(worktree, each.merge)) ?? "";
  }
  return { paths: [...paths], text };
}
