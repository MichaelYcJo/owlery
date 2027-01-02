// The restore of a work item whose folder an archive removed, apart from the
// page that draws it: what the restore dialog says of the plan the daemon
// answered with, and what its restore sends. Like every module of this
// folder, it draws nothing.
import type { RestorePlan } from "../../shared/protocol-work-item";
import { keptWords } from "./removal";
import { unapproved } from "./setup-approval";
import { COPIES_SAYS, shownText, whoseCommand } from "./shown-command";

/** What the restore dialog says, from the plan the daemon answered with, or none while it is read (`restoreDialog`). */
export interface RestoreDialog {
  /** What the restore does, or why it cannot run, in the lead's place. */
  lead: string;
  /** The folder the worktree comes back to, after the lead in the fixed-width face, or null where the lead says why the restore cannot run, or the plan has not arrived. */
  folder: string | null;
  /** What it puts back, in the archive dialog's words. */
  puts: string;
  /** The two commits of a branch that moved since the archive, or the branch that is gone, or null where neither. */
  moved: string | null;
  /** That git runs the hooks named after it, or null where it runs none. */
  hooksSay: string | null;
  /** Each hook git runs as it makes the folder, a line each, in the fixed-width face, or null where it runs none. */
  hooks: string | null;
  /** What the setup does before its command, or null where it does nothing. */
  setupSays: string | null;
  /** The setup's command, last, in the fixed-width face, or null where the work item gets none. */
  setupCommand: string | null;
  /** Whether "Restore" can be pressed: the plan has arrived and does not block the restore. */
  enabled: boolean;
}

/** The first seven characters of a commit's hash, as git shows a short hash. */
const short = (commit: string): string => commit.slice(0, 7);

/**
 * What the restore dialog says, for the plan the daemon answered with, or
 * for none while it is read: the folder the worktree comes back to, what it
 * puts back, a branch that moved or is gone since the archive, each hook
 * git runs as it makes the folder, and the
 * setup, as the "New work item" form says it: the copy of the ignored files it
 * names, and its command, with whether it is the person's own or the
 * repository's, or one of the repository's the person has not approved, with
 * the sentence that it does not run. Where
 * the restore cannot run, its sentence stands in the lead's place and
 * "Restore" is off.
 */
export function restoreDialog(plan: RestorePlan | null): RestoreDialog {
  if (plan === null) return { lead: "Reading what the restore puts back.", folder: null, puts: "", moved: null, hooksSay: null, hooks: null, setupSays: null, setupCommand: null, enabled: false };
  const kept = keptWords(plan.kept);
  const moved = plan.moved === null ? null : plan.moved.to === null ? `The branch is gone since the archive, so the restore makes it again at the archived commit ${short(plan.moved.from)}.` : `The branch moved since the archive, from ${short(plan.moved.from)} to ${short(plan.moved.to)}. The worktree comes back on ${short(plan.moved.to)}, with the kept files laid over it.`;
  const hooks = plan.hooks ?? [];
  const setupSays = [plan.includes ? COPIES_SAYS : null, plan.setupCommand === null ? null : unapproved(plan) ? "This command does not run, since you have not approved it. The repository's settings approve it:" : `Then runs ${whoseCommand(plan.setupCommandFrom)}:`].filter((sentence) => sentence !== null).join(" ");
  return {
    lead: plan.blocked ?? "The worktree comes back at the folder it had:",
    folder: plan.blocked === null ? plan.folder : null,
    puts: kept === "" ? "Puts back no file: the archive kept none, and the branch holds the work." : `Puts back ${kept}.`,
    moved,
    hooksSay: hooks.length === 0 ? null : `As it makes the folder, git runs ${hooks.length === 1 ? "this hook" : "these hooks"}, which can run files of the branch:`,
    hooks: hooks.length === 0 ? null : hooks.map(shownText).join("\n"),
    setupSays: setupSays === "" ? null : setupSays,
    setupCommand: plan.setupCommand === null ? null : shownText(plan.setupCommand),
    enabled: plan.blocked === null,
  };
}

/** What a restore the dialog holds sends beside its work item: the stamp of the plan the person read, the setup's command the dialog showed, which the daemon runs only where it is still the one a new worktree runs, and the person approved it or set it as their own, and the size of the setup's pane. */
export function restoreRequest(plan: RestorePlan, size: { cols: number; rows: number }): { stamp: string; setupCommand: string | null; cols: number; rows: number } {
  return { stamp: plan.stamp, setupCommand: plan.setupCommand, ...size };
}
