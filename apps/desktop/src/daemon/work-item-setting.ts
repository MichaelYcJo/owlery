// What a person sets on a work item and its rename, decided from what the
// work items' subject (`daemon-work-items.ts#WorkItemsSubject`) reads:
// whether a `setWorkItem` is taken and what it stores, whether a
// `planRename` and a `renameWorkItem` are taken and which of git's plans
// they ask for, and what a plan git answered gives the rename. Each function takes
// what the subject read, and each read it takes later as a function it
// calls at the point and in the order the subject read it before the
// decisions stood here. None of them reads git, writes, commits or sends a
// message: the subject keeps each of those acts, and their order.
import type { RenamePlan } from "./worktrees";

/** A work item with its repository, as the decisions read it, each member as `repositories.ts#Held` holds it. */
export interface SetHeld {
  repository: { folder: string; groups: readonly { id: number }[] };
  item: { branch: string | null; ownsBranch: boolean; worktree: string; archivedAt: number | null };
}

/** What the decisions answer where the daemon keeps no work item of the id. */
export function noWorkItemSays(id: unknown): string {
  return `no work item ${String(id)}`;
}

/** The fields of a work item a `setWorkItem` stores (`repositories.ts#RepositoryStore.setWorkItem`), each left out where the message leaves it out. */
export interface SettingFields {
  pinned?: boolean;
  muted?: boolean;
  groupId?: number | null;
  accountId?: number | null;
}

/** What a `setWorkItem` reads, each where `settingTaken` asks for it. */
export interface SettingReads {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => Pick<SetHeld, "repository"> | undefined;
  /** The account the message names, as the store keeps it, which throws the refusal of an account that is no id or that no store keeps (`daemon-accounts.ts#AccountsSubject.accountSetting`). */
  accountSetting: (value: unknown) => number | null | undefined;
}

/**
 * Whether a client's `setWorkItem` is taken, and the fields it stores. It
 * refuses with the first of these that holds: a pin or a mute that is
 * given and is no boolean; a group that is given and is neither a number
 * nor null; and a group's id that no group of the work item's repository
 * bears, where the daemon keeps the work item. Then it asks the account of
 * `accountSetting`, whose refusal it lets through as that function throws
 * it. A work item the daemon does not keep is no refusal of this function:
 * the store answers it at the write (`settingStored`).
 */
export function settingTaken(message: { id: number; pinned?: unknown; muted?: unknown; groupId?: unknown; accountId?: unknown }, reads: SettingReads): { refused: string } | { fields: SettingFields } {
  const { pinned, muted, groupId } = message;
  if ((pinned !== undefined && typeof pinned !== "boolean") || (muted !== undefined && typeof muted !== "boolean")) return { refused: "a work item's pin and its mute are each true or false" };
  if (groupId !== undefined && groupId !== null && typeof groupId !== "number") return { refused: "a work item's group is a group's id, or null for none" };
  // A work item stands in a group of its own repository, and in no other's.
  const held = reads.workItem(message.id);
  if (typeof groupId === "number" && held && !held.repository.groups.some((group) => group.id === groupId)) return { refused: `Group ${String(groupId)} is no group of the work item's repository.` };
  const accountId = reads.accountSetting(message.accountId);
  return { fields: { pinned, muted, groupId, accountId } };
}

/** What the store's answer to a setting's write gives the client (`repositories.ts#RepositoryStore.setWorkItem`): whether the work item changed, so the lists are sent, or the refusal where the store keeps no work item of the id. */
export function settingStored(id: number, changed: boolean | undefined): { refused: string } | { changed: boolean } {
  return changed === undefined ? { refused: noWorkItemSays(id) } : { changed };
}

/** Which of git's plans a rename of the work item asks for: the branch a rename makes, for a work item with no branch yet (`worktrees.ts#planBranchMaking`), or the branch's rename, with whether Owlery made it (`worktrees.ts#planBranchRename`). */
export type PlanAsked = { making: true; repo: string; worktree: string; title: string } | { making: false; repo: string; branch: string; title: string; owned: boolean };

/** The plan a rename of the work item to the title asks git for, from its stored branch and whether Owlery made it. */
export function planAsked(held: SetHeld, title: string): PlanAsked {
  const { branch, ownsBranch, worktree } = held.item;
  // A work item with no branch yet is planned the branch a rename makes.
  return branch === null ? { making: true, repo: held.repository.folder, worktree, title } : { making: false, repo: held.repository.folder, branch, title, owned: ownsBranch };
}

/** Whether a client's `planRename` is taken, and the plan it asks git for: refused for a title that is no string and for a work item the daemon does not keep. The title is asked as the message gives it. */
export function planRenameTaken(message: { id: number; title: unknown }, workItem: (id: number) => SetHeld | undefined): { refused: string } | { asked: PlanAsked } {
  if (typeof message.title !== "string") return { refused: "a rename's plan needs the work item's new name" };
  const held = workItem(message.id);
  if (!held) return { refused: noWorkItemSays(message.id) };
  return { asked: planAsked(held, message.title) };
}

/** What a `renameWorkItem` reads, each where `renameTaken` asks for it. */
export interface RenameReads<H extends SetHeld> {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Whether the work item's chain runs, as the daemon's map of running chains holds it when the rename is taken. */
  chainRuns: (id: number) => boolean;
}

/** What a rename of the branch is refused with while the work item's chain runs. */
export const CHAIN_RUNS_SAYS = "The work item's chain is running, and it finds the work item's records by the branch's name. Rename the branch once the chain rests.";

/**
 * Whether a client's `renameWorkItem` is taken before git is asked
 * anything, with the work item, the name without the white space at its
 * ends, and the plan git is asked for where the branch is renamed or made
 * too, or null for a rename of the name alone. It refuses with the first of
 * these that holds: a title that is no string or a branch choice that is no
 * boolean; a name that is empty once its ends are trimmed; a work item the
 * daemon does not keep; and, only where the branch is renamed or made too,
 * an archived work item, as one archived while the rename waited for its
 * turn, and a running chain, which finds the work item's records by the
 * branch's name. A rename of the name alone reads neither.
 */
export function renameTaken<H extends SetHeld>(message: { id: number; title: unknown; branch: unknown }, reads: RenameReads<H>): { refused: string } | { held: H; title: string; asked: PlanAsked | null } {
  if (typeof message.title !== "string" || typeof message.branch !== "boolean") return { refused: "a rename needs the work item's new name, and whether its branch is renamed too" };
  const title = message.title.trim();
  if (title === "") return { refused: "Give the work item a name." };
  const held = reads.workItem(message.id);
  if (!held) return { refused: noWorkItemSays(message.id) };
  if (!message.branch) return { held, title, asked: null };
  if (held.item.archivedAt !== null) return { refused: `Nothing was renamed: work item ${String(message.id)} is archived, restore it first.` };
  // A chain finds the work item's directory by the branch its routing names, at each stage.
  if (reads.chainRuns(message.id)) return { refused: CHAIN_RUNS_SAYS };
  return { held, title, asked: planAsked(held, title) };
}

/** What the plan git answered gives a rename of the branch: the branch it renames to or makes, or, where the plan is blocked or names no branch, the refusal of the whole rename, its name included. */
export function branchPlanned(plan: RenamePlan): { refused: string } | { branch: string } {
  if (plan.blocked !== null || plan.branch === null) return { refused: plan.blocked ?? "The name names no branch." };
  return { branch: plan.branch };
}
