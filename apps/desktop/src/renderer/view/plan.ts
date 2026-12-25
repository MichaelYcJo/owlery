// What several parts of the window read of the daemon's plan of a work
// item: what the daemon answered a plan with, and the branches the
// worktrees of the repository hold, which the "New work item" form, the
// route dialog and a repository's settings read. Like every module of this
// folder, it draws nothing.
import type { PlanDisk } from "../../shared/protocol-machine";
import type { SetupCommandFrom } from "../../shared/protocol-work-item";

/** A local branch a worktree of the repository has checked out, and that worktree's folder, as a `workItemPlan` names it. */
export interface HeldBranch {
  branch: string;
  folder: string;
}

/** What the daemon answered a plan with: what a `workItemPlan` carries, its `disk` null where it sent none, its `held` null where it sent none, as a daemon of an earlier build, which cuts the plan's branch at the creation, its `setupCommandFrom` and its `repositorySetup` absent where it sent none, and `owl`, `defaultBranch` and `personMerges` false, null and `PERSON_MERGES_DEFAULT` where it sent none; or the error it refused the plan with. */
export type PlanAnswered = { branch: string; worktree: string; localBases: string[]; remoteBases: string[]; held: HeldBranch[] | null; defaultBase: string | null; setupCommand: string | null; setupCommandFrom?: SetupCommandFrom | undefined; repositorySetup?: { command: string | null; patterns: string | null } | undefined; includes: boolean; disk: PlanDisk | null; owl: boolean; defaultBranch: string | null; personMerges: string[] } | { error: string };
