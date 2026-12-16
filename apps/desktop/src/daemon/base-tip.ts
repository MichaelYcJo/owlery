// Whether a pull request's head holds its base's tip (`frame/design.md` H4 of
// #918): GitHub runs no check of a pull request again when its base moves, so
// a head that lacks a commit of the base was tested against a base that is no
// more. The read is one `gh api` of the comparison of the head with the base,
// through the person's `gh` in a work item's worktree. `baseTipOf` decides
// from the answer alone; `readBaseTip` makes the call, never throws, and
// stores nothing.
import type { GhRead } from "./check-output";
import { branchPath } from "./merge-method";

/** Whether the head holds the base's tip, or that it lacks `behind` commits of the base (null where the answer says none), or that the read did not give it (`behind` null), with why. */
export type BaseTip = { holds: true; why: null } | { holds: false; behind: number | null; why: string };

/**
 * Whether the head holds the base's tip, from the answer of `gh api
 * repos/{owner}/{repo}/compare/<base>...<head>`: it holds it where
 * `behind_by` reads 0 and lacks it where it reads more, and the answer says
 * no more than that where `behind_by` is no count.
 */
export function baseTipOf(base: string, answer: unknown): BaseTip {
  const behind = typeof answer === "object" && answer !== null ? (answer as Record<string, unknown>).behind_by : undefined;
  if (typeof behind !== "number" || !Number.isInteger(behind) || behind < 0) return { holds: false, behind: null, why: `Owlery could not read how the pull request's head compares with ${base}, so it does not merge it: gh api printed no comparison Owlery reads.` };
  if (behind === 0) return { holds: true, why: null };
  return { holds: false, behind, why: `The pull request's head lacks ${String(behind)} ${behind === 1 ? "commit" : "commits"} of ${base}, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.` };
}

/** Reads how `head` compares with `base`, as GitHub names the base, and judges it (`baseTipOf`). A call that fails gives a hold with its sentence. */
export async function readBaseTip(read: GhRead, base: string, head: string): Promise<BaseTip> {
  let text: string;
  try {
    text = await read("api", `repos/{owner}/{repo}/compare/${branchPath(base)}...${encodeURIComponent(head)}`, []);
  } catch (error) {
    return { holds: false, behind: null, why: `Owlery could not read how the pull request's head compares with ${base}, so it does not merge it: ${error instanceof Error ? error.message : String(error)}.` };
  }
  let answer: unknown;
  try {
    answer = JSON.parse(text) as unknown;
  } catch {
    answer = undefined;
  }
  return baseTipOf(base, answer);
}
