// The method of a merge into a base (`frame/design.md` H1 of #918): which of
// `squash`, `merge` and `rebase` both the repository and the rules on the
// base's branch on GitHub allow, and the person's default among them where
// it is one. `mergeMethodOf` decides it from values alone. The repository's
// methods come with its default branch from one `gh repo view`
// (`github.ts#repositoryFacts`, which reads them with `repositoryMethods`), and
// `readMergeMethod` reads the rules on the branch through the person's `gh` for
// a work item's worktree, with one `gh api`, whose answer also gives the
// status checks those rules require (#1641's M3). It stores nothing, and it never
// throws: a call that fails, or an answer it cannot read, gives no method and
// a sentence that names the base.
import type { MergeMethod, RepositoryMethods } from "./chain/pull-request";
import type { GhRead } from "./check-output";

/** The fields of `gh repo view --json` that `repositoryMethods` reads. */
export const METHOD_FIELDS = "squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod";

/** The methods in the order the first that stays is taken where the person's default is not among them. */
const ORDER: readonly MergeMethod[] = ["squash", "merge", "rebase"];

/** A status check a rule on the base requires before a merge: its name as GitHub lists it among a head's checks, and the id of the one GitHub App whose runs of it the rule counts, or null where it counts any. */
export interface RequiredCheck {
  context: string;
  app: number | null;
}

/** What the read gives: the method, with the status checks the base's rules require where they require any, which hold no merge back here and name what is missing where GitHub refused one (`merge-end.ts`); or none and the sentence that says why and names the base, with `disallowed` where the repository and the rules were read and allow none in common, which only a person changes on GitHub, and not where the rules were not read. */
export type MergeMethodRead = { method: MergeMethod; why: null; required?: readonly RequiredCheck[] } | { method: null; why: string; disallowed?: true };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The methods `gh repo view` names as `SQUASH`, `MERGE` and `REBASE`. */
const NAMED: Record<string, MergeMethod> = { SQUASH: "squash", MERGE: "merge", REBASE: "rebase" };

/** The repository's methods from the answer of `gh repo view` with the fields `METHOD_FIELDS`, or null where an allowance is no boolean. A default that names none of the three is no default. */
export function repositoryMethods(value: unknown): RepositoryMethods | null {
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

/** The status checks the rules on a branch require, from the same answer (`rulesAllow`): each entry of each rule of the type `required_status_checks` that names a check. An entry that does not read is left out, since a check named here is one a person looks for. */
function rulesRequire(value: unknown): RequiredCheck[] {
  if (!Array.isArray(value)) return [];
  return (value as unknown[]).flatMap((rule) => {
    if (!isRecord(rule) || rule.type !== "required_status_checks" || !isRecord(rule.parameters) || !Array.isArray(rule.parameters.required_status_checks)) return [];
    return (rule.parameters.required_status_checks as unknown[]).flatMap((entry) => (isRecord(entry) && typeof entry.context === "string" ? [{ context: entry.context, app: typeof entry.integration_id === "number" ? entry.integration_id : null }] : []));
  });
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
  if (method === undefined) return { method: null, why: `No merge method is allowed both by the repository and by the rules on ${base}, so Owlery merges nothing into it.`, disallowed: true };
  return { method, why: null };
}

/** No method, where the rules were not read: the call's failure, or the sentence that its answer does not read, as the second half of a sentence. */
const unreadable = (base: string, detail: string): MergeMethodRead => ({ method: null, why: `Owlery could not read the rules for ${base}, so it merges nothing into it: ${detail}.` });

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
 * Reads the method of a merge into `base` and the status checks its rules
 * require, given the repository's methods,
 * through the person's `gh`: `gh api repos/{owner}/{repo}/rules/branches/<base>`,
 * with the base as GitHub names it, in the folder `read` runs in.
 */
export async function readMergeMethod(read: GhRead, base: string, repository: RepositoryMethods): Promise<MergeMethodRead> {
  let rules: readonly MergeMethod[] | null;
  let answer: unknown;
  try {
    answer = parsed(await read("api", `repos/{owner}/{repo}/rules/branches/${branchPath(base)}`, []));
    rules = rulesAllow(answer);
  } catch (error) {
    return unreadable(base, said(error));
  }
  if (rules === null) return unreadable(base, "gh api printed no rules Owlery reads");
  const found = mergeMethodOf(base, repository, rules);
  const required = rulesRequire(answer);
  return found.method === null || required.length === 0 ? found : { ...found, required };
}
