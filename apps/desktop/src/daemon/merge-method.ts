// The method of a merge into a base (`frame/design.md` H1 of #918): which of
// `squash`, `merge` and `rebase` both the repository and the rules on the
// base's branch on GitHub allow, and the person's default among them where
// it is one. `mergeMethodOf` decides it from values alone; `readMergeMethod`
// reads the values through the person's `gh` in a work item's worktree, one
// `gh repo view` for the methods the repository allows and the person's
// default, and one `gh api` for the rules on the branch. It stores nothing,
// and it never throws: a call that fails, or an answer it cannot read, gives
// no method and a sentence that names the base.
import type { MergeMethod } from "./chain/pull-request";

/** A call of the person's `gh` as `github.ts#ghCall` makes it for the group `repo` or `api`, which throws, with the second half of a sentence, where the call did not end well. */
export type GhAsk = (group: "repo" | "api", call: string, args: readonly string[]) => Promise<string>;

/** The methods in the order the first that stays is taken where the person's default is not among them. */
const ORDER: readonly MergeMethod[] = ["squash", "merge", "rebase"];

/** What the read gives: the method, or none and the sentence that says why and names the base. */
export type MergeMethodRead = { method: MergeMethod; why: null } | { method: null; why: string };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The methods `gh repo view` names as `SQUASH`, `MERGE` and `REBASE`. */
const NAMED: Record<string, MergeMethod> = { SQUASH: "squash", MERGE: "merge", REBASE: "rebase" };

/** What `gh repo view` gives of the repository's methods: the ones it allows and the person's default, which is null where `gh` names none of the three. */
interface RepositoryMethods {
  allowed: readonly MergeMethod[];
  preferred: MergeMethod | null;
}

/** The repository's methods from the answer of `gh repo view`, or null where an allowance is no boolean. */
function repositoryMethods(value: unknown): RepositoryMethods | null {
  if (!isRecord(value)) return null;
  const { squashMergeAllowed, mergeCommitAllowed, rebaseMergeAllowed, viewerDefaultMergeMethod } = value;
  if (typeof squashMergeAllowed !== "boolean" || typeof mergeCommitAllowed !== "boolean" || typeof rebaseMergeAllowed !== "boolean") return null;
  const allows: Record<MergeMethod, boolean> = { squash: squashMergeAllowed, merge: mergeCommitAllowed, rebase: rebaseMergeAllowed };
  const preferred = typeof viewerDefaultMergeMethod === "string" ? NAMED[viewerDefaultMergeMethod] : undefined;
  return { allowed: ORDER.filter((method) => allows[method]), preferred: preferred ?? null };
}

/**
 * The methods the rules on a branch allow, from the answer of `gh api
 * repos/{owner}/{repo}/rules/branches/<base>`: every method where no rule of
 * the type `pull_request` holds `parameters.allowed_merge_methods`, and
 * otherwise the methods each such rule lists, all of them at once. It gives
 * null where the answer is no list, a rule is no record, or a field is no
 * list of the three methods' names.
 */
function rulesAllow(value: unknown): readonly MergeMethod[] | null {
  if (!Array.isArray(value)) return null;
  let left: readonly MergeMethod[] = ORDER;
  for (const rule of value as unknown[]) {
    if (!isRecord(rule)) return null;
    if (rule.type !== "pull_request" || !isRecord(rule.parameters) || rule.parameters.allowed_merge_methods === undefined) continue;
    const listed: unknown = rule.parameters.allowed_merge_methods;
    if (!Array.isArray(listed) || !listed.every((name): name is MergeMethod => ORDER.includes(name as MergeMethod))) return null;
    left = left.filter((method) => listed.includes(method));
  }
  return left;
}

/**
 * The method of a merge into `base`, from the repository's methods and the
 * rules on `base`: of the methods that both allow, the person's default where
 * it is among them, and otherwise the first of `squash`, `merge` and
 * `rebase`. No method, and the sentence, where no method stays.
 */
export function mergeMethodOf(base: string, repository: RepositoryMethods, rules: readonly MergeMethod[]): MergeMethodRead {
  const stays = repository.allowed.filter((method) => rules.includes(method));
  const method = repository.preferred !== null && stays.includes(repository.preferred) ? repository.preferred : stays[0];
  if (method === undefined) return { method: null, why: `No merge method is allowed both by the repository and by the rules on ${base}, so Owlery merges nothing into it.` };
  return { method, why: null };
}

/** A call's failure, or the sentence that its answer does not read, as the second half of a sentence. */
const unreadable = (base: string, what: string, detail: string): MergeMethodRead => ({ method: null, why: `Owlery could not read ${what} for ${base}, so it merges nothing into it: ${detail}.` });

/** The text of a thrown value. */
const said = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** A branch's name as the path of a call names it: each part between `/` as one path segment. */
export const branchPath = (branch: string): string => branch.split("/").map(encodeURIComponent).join("/");

/** The value of a text of JSON, or undefined where the text is none. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Reads the method of a merge into `base` through the person's `gh`: `gh repo
 * view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod`
 * and `gh api repos/{owner}/{repo}/rules/branches/<base>`, with the base as
 * GitHub names it, in the folder `ask` runs in.
 */
export async function readMergeMethod(ask: GhAsk, base: string): Promise<MergeMethodRead> {
  let repository: RepositoryMethods | null;
  try {
    repository = repositoryMethods(parsed(await ask("repo", "view", ["--json", "squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod"])));
  } catch (error) {
    return unreadable(base, "the merge methods of the repository", said(error));
  }
  if (repository === null) return unreadable(base, "the merge methods of the repository", "gh repo view printed no methods Owlery reads");
  let rules: readonly MergeMethod[] | null;
  try {
    rules = rulesAllow(parsed(await ask("api", `repos/{owner}/{repo}/rules/branches/${branchPath(base)}`, [])));
  } catch (error) {
    return unreadable(base, "the rules", said(error));
  }
  if (rules === null) return unreadable(base, "the rules", "gh api printed no rules Owlery reads");
  return mergeMethodOf(base, repository, rules);
}
