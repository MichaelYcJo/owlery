// A repository's settings, apart from the page that draws them: the menu of
// the bases its new work items start from, what the settings dialog sends
// and says of the branches the person merges and of the settle of its
// releases, and the rename dialog's choice of a work item's branch. Like
// every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import { idleMergePatterns, idleMergesSay } from "../../shared/idle-merge-patterns";
import { DEFAULT_BRANCH_PATTERN } from "../../shared/protocol-route";
import { type PlanAnswered } from "./plan";

/** What the daemon answered a rename's plan with: what a `renamePlan` carries, or the error it refused the plan with. */
export type RenamePlanned = { branch: string | null; blocked: string | null } | { error: string };

/**
 * The rename dialog's choice "Rename the branch too", given the plan the
 * dialog holds for the name typed, or null until the daemon has answered,
 * and whether the work item has a branch: whether the person can take the
 * choice, whether it stands taken and cannot be taken back (`makes`), and
 * what the dialog says under it. For a work item with a branch it says the
 * branch the rename gives, or why the branch keeps its name. For one with no
 * branch yet, the rename makes its branch (../../shared/protocol, `renameWorkItem`), so
 * the choice stands taken where the plan names the branch it makes, and it
 * says why none can be made where the plan is blocked.
 */
export function renameChoice(plan: RenamePlanned | null, branched: boolean): { enabled: boolean; makes: boolean; says: string } {
  if (plan === null) return { enabled: false, makes: false, says: "" };
  if ("error" in plan) return { enabled: false, makes: false, says: plan.error };
  if (plan.blocked !== null || plan.branch === null) return { enabled: false, makes: false, says: plan.blocked ?? "" };
  if (!branched) return { enabled: false, makes: true, says: `The rename makes the branch ${plan.branch}.` };
  return { enabled: true, makes: false, says: `The branch becomes ${plan.branch}.` };
}

/**
 * The settings dialog's menu of the bases a repository's new work items can
 * start from: the `local` branches and the `remote` ones, whole, as the plan
 * the dialog asked for lists them, and the `value` chosen, the base the
 * repository has, or an empty string for the first choice, the repository's
 * default branch. A base the repository has and the plan does not list
 * stands among the local ones, so the menu shows the choice the daemon
 * keeps. It stands alone until the daemon answers, and where it refuses.
 */
export function settingsBases(plan: PlanAnswered | null, chosen: string | null): { local: string[]; remote: string[]; value: string } {
  const listed = plan !== null && !("error" in plan) ? { local: plan.localBases, remote: plan.remoteBases } : { local: [], remote: [] };
  const known = chosen === null || listed.local.includes(chosen) || listed.remote.includes(chosen);
  return { local: known ? [...listed.local] : [...listed.local, chosen], remote: [...listed.remote], value: chosen ?? "" };
}

/**
 * What the settings dialog sends for a repository: the name where it is
 * another than the one a person gave, null for an empty one, and the base
 * where the menu's value is another than the repository's, null for the
 * first choice, and the account where the menu's value, an account's id, is another than the one
 * set on the repository, null for the first choice, which leaves it to the
 * default, and the patterns of the branches the person merges where the
 * field's patterns (`mergePatterns`) are other than the repository's, null
 * for an empty field, which leaves the default branch alone. A field that
 * did not change is left out, and an object with none is nothing to send.
 */
export function settingsFields(repository: Repository, name: string, base: string, account: string = String(repository.accountId ?? ""), merges: string = mergesText(repository)): { name?: string | null; defaultBase?: string | null; accountId?: number | null; personMerges?: string[] | null } {
  const named = name.trim() || null;
  const chosen = base || null;
  const set = account === "" ? null : Number(account);
  const patterns = mergePatterns(merges);
  return {
    ...(named === repository.customName ? {} : { name: named }),
    ...(chosen === repository.defaultBase ? {} : { defaultBase: chosen }),
    ...(set === (repository.accountId ?? null) ? {} : { accountId: set }),
    ...(JSON.stringify(patterns) === JSON.stringify(repository.personMerges ?? null) ? {} : { personMerges: patterns }),
  };
}

/** The patterns of the branches the person merges as the settings field holds them: separated by commas or white space, the blank ones and one written twice left out, and null where none is left. */
export function mergePatterns(text: string): string[] | null {
  const patterns = [...new Set(text.split(/[\s,]+/u).filter((pattern) => pattern !== ""))];
  return patterns.length === 0 ? null : patterns;
}

/** What the settings field of the branches the person merges holds when the dialog opens: the repository's patterns with a comma and a space between them, and nothing where it holds none, so the field's placeholder names the default. */
export function mergesText(repository: Pick<Repository, "personMerges">): string {
  return (repository.personMerges ?? []).join(", ");
}

/** What the settings dialog says under the field of the branches the person merges: that Owlery merges no work item's pull request into the default branch, whatever the patterns hold, nor into a branch they match (`shared/protocol-route.ts#mergesInto`), naming the default branch the plan gave where it gave one; that into them it merges only a release's pull request and its settle's, where the person gave Owlery the release's merge (`daemon/release-merge.ts#delegatedMerge`, #1107); how a pattern is written; and that the daemon refuses a pattern with the rest of a ruleset's syntax (`shared/protocol-route.ts#unreadPattern`). */
export function mergesHint(defaultBranch: string | null): string {
  return `Owlery merges no work item's pull request into the default branch${defaultBranch === null ? "," : `, ${defaultBranch},`} nor into a branch these patterns match. Into them it merges only a release's pull request and the pull request of its settle, where you gave Owlery the release's merge in "Open a release…". Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ${DEFAULT_BRANCH_PATTERN} names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.`;
}

/** What the settings dialog says under that hint of the patterns the repository holds that match no branch of the clone now (`shared/idle-merge-patterns.ts`), by the plan it asked for as it opened, which holds the patterns, the branches and the default branch of one reading; nothing until the daemon has answered, where it refused, and where each pattern matches a branch. */
export function idleMergesHint(plan: PlanAnswered | null): string {
  return plan === null || "error" in plan ? "" : (idleMergesSay(idleMergePatterns(plan.personMerges, plan)) ?? "");
}

/** What the settings dialog says under the box "Settle a release once its work has merged" (H1 of #239, A14 of #1633): that the settle's one commit removes the released work records Owlery does not keep and moves each version file the key `Version files` names to the release's number (#1698's `frame/design.md` H4, *Scope* item 8); that the person merges the settle's pull request, or Owlery where the person gave Owlery the release's merge in "Open a release…" (#1107, `daemon/daemon-release-settle.ts#mergeSettle`); that where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent's session first writes the rule changes and decides the open rows (`daemon/release-settle-judgment.ts#judgmentOwed`), spends the person's usage, and leaves the pull request to the person's merge where it changed a policy document or a memo (`daemon/release-settle.ts#settleStep`, `settleSays.judged`), a session that changed neither leaving the settle to the removal alone (A11 of #1633); and that where Owlery keeps every released work record, no closing memo reads `old form` or `no block` and the version files owe no move and no refusal (`daemon/release-settle.ts#versionSettles`), no settle is read, so no session runs and no pull request opens (`daemon/release-settle-judgment.ts#judgmentRead`, *Scope* *Out* of #1633). */
export const SETTLES_SAYS = 'Once every work item of a release opened in "Open a release…" has merged, Owlery removes the released work records it does not keep, and moves each version file the repository\'s key "Version files" names to the number the release took, in a commit on a branch of its own and opens its pull request into the release branch, which you merge, or Owlery merges where you gave Owlery the release\'s merge; where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent\'s session first writes the released rule changes into the policy documents and decides the open rows, which spends your usage, and where that session changed a policy document or a memo, you merge that pull request yourself. Where Owlery keeps every released work record, no closing memo is in an earlier form or lacks its blocks and no version file is to move, no session runs and no pull request opens, so the released rule changes stay unwritten.';

/** The settings dialog's box "Settle a release once its work has merged": whether it stands, which it does not against a daemon of an earlier build, which sends no `settlesReleases`, and whether it stands ticked as the dialog opens. */
export function settlesRow(repository: Pick<Repository, "settlesReleases">): { shown: boolean; on: boolean } {
  return { shown: repository.settlesReleases !== undefined, on: repository.settlesReleases === true };
}

/** What the settings dialog sends for the box "Settle a release once its work has merged", given whether it is ticked at Save: nothing where the daemon sends no `settlesReleases` or the box holds what the repository has, and the box's state otherwise. */
export function settlesField(repository: Pick<Repository, "settlesReleases">, ticked: boolean): { settlesReleases?: boolean } {
  if (repository.settlesReleases === undefined || ticked === repository.settlesReleases) return {};
  return { settlesReleases: ticked };
}
