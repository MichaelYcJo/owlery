// The person's approval of a repository's setup command (#1094), apart from
// the page that draws it: what the "New work item" form asks and sends, what
// a repository's settings show, tick and send, and whether a plan's command
// is one the person has not approved, which the release dialog and the restore
// dialog ask for their sentences. The daemon says of each command it sends
// whether it is the approved one, and the form asks nothing about a command
// it says nothing of, as a daemon of an earlier build. Like every module of
// this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { SetupCommandFrom } from "../../shared/protocol-work-item";
import { type FormPlan, planOf } from "./form";
import { type PlanAnswered } from "./plan";
import { holdsCommand, type OwnFields, repositoryCommand } from "./repository-setup";
import { shownText } from "./shown-command";

/** A command the person ticked or cleared the box of, whole. The mark is of that text, so a box drawn for another text stands as if untouched. */
export interface CommandMark {
  /** The repository the command was shown for: the form's folder, or a repository's folder in its settings. */
  repo: string;
  command: string;
  ticked: boolean;
}

/** What an approval of the command covers and what it does not (#2012). The form and the settings, which take the approval, both say it. */
export const APPROVAL_SAYS = "Your approval is of this text, and not of what the command runs from the worktree, such as a script or a package's install step that a later commit changes.";

/** What the form says under the command it asks about. */
export const ASK_SAYS = `This repository names this command. With the box ticked, it runs with your rights in each new worktree of the repository until its text changes. ${APPROVAL_SAYS} With the box clear, the work is made and the command does not run: you can approve it later in the repository's settings, then press "Run setup again" in a work item's view.`;

/** The form's question about the repository's setup command: whether it stands, the command whole, and whether its box is ticked. */
export interface SetupAsk {
  shown: boolean;
  command: string;
  ticked: boolean;
  /** How long the command is, as the settings' part says it (`CommandRow.length`). */
  length: string;
}

/**
 * The form's question, for the plan it holds and the repository field's text:
 * it stands where the plan names a command the person has not approved, and
 * its box is ticked only where the person ticked it for that command in that
 * folder. A plan that names another command, as after the file changed, clears
 * the box.
 */
export function setupAsk(plan: FormPlan | null, repo: string, mark: CommandMark | null): SetupAsk {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown || shown.setupCommand === null || shown.setupCommandFrom !== "unapproved") return { shown: false, command: "", ticked: false, length: "" };
  // The command is the repository's, which the settings show the same way, and no approval of it stands.
  const { command, ticked, length } = commandRow({ folder: shown.repo, setupApproved: null }, shown, mark);
  return { shown: true, command, ticked, length };
}

/** What a creation sends of the approval, beside the command the form showed: nothing unless the form asks about that command and its box is ticked. */
export function approvesField(ask: SetupAsk): { approvesSetup?: true } {
  return ask.shown && ask.ticked ? { approvesSetup: true } : {};
}

/** The part of a repository's settings that shows its setup command and approves it. */
export interface CommandRow {
  shown: boolean;
  /** The whole text of `.worktreesetup`, which an approval sends. The dialog draws it as `shown-command.ts#shownText` has it. */
  command: string;
  ticked: boolean;
  /**
   * What the box's label adds after its words, since a long command may reach
   * past what the window shows while the box is in view: how many lines the
   * command has as the window shows it, the blank ones among them, where it
   * has more than one, and how many characters where a line of it holds more
   * than 100, which the window wraps. Nothing for a command of one line of
   * 100 characters or fewer.
   */
  length: string;
  /** Whether the box takes a press: not while a command of the person's own runs in place of this one. */
  enabled: boolean;
  says: string;
}

const COMMAND_SAYS = "This repository names this command. While the box is ticked, it runs with your rights in each new worktree.";

const CHANGED_SAYS = "It changed since you approved it, so it does not run until you approve it again.";

const REPLACED_SAYS = "This repository names this command. Your setup command below runs in each new worktree in place of it, so this one does not run. An approval you gave it stays as it is.";

/**
 * The settings' part of the repository's setup command, for the plan the
 * dialog asked: the command whole, and a box ticked while that command is the
 * approved one, or as the person left it for that command. While the field of
 * the person's own command, in `own`, holds one, saved or typed, the box is
 * clear and takes no press. The part does not stand
 * until the plan answered, where `.worktreesetup` holds no command, nor
 * against a daemon of an earlier build.
 */
export function commandRow(repository: Pick<Repository, "folder" | "setupApproved">, plan: PlanAnswered | null, mark: CommandMark | null, own: OwnFields | null = null): CommandRow {
  const { setupApproved } = repository;
  const command = repositoryCommand(plan);
  if (setupApproved === undefined || command === null) return { shown: false, command: "", ticked: false, length: "", enabled: false, says: "" };
  const lines = shownText(command).split("\n");
  const parts: string[] = [];
  if (lines.length > 1) parts.push(`${lines.length.toLocaleString("en-US")} lines`);
  if (lines.some((line) => [...line].length > 100)) parts.push(`${[...lines.join("\n")].length.toLocaleString("en-US")} characters`);
  const length = parts.length === 0 ? "" : `, of ${parts.join(" and ")}`;
  if (holdsCommand(own)) return { shown: true, command, ticked: false, length, enabled: false, says: REPLACED_SAYS };
  const marked = mark !== null && mark.repo === repository.folder && mark.command === command;
  const changed = setupApproved !== null && setupApproved !== command;
  const says = [COMMAND_SAYS, ...(changed ? [CHANGED_SAYS] : []), APPROVAL_SAYS].join(" ");
  return { shown: true, command, ticked: marked ? mark.ticked : setupApproved === command, length, enabled: true, says };
}

/** What the settings send of the approval at "Save": the command shown where its box is ticked and it is not the approved one, null where the box is clear and an approval stands, and nothing otherwise, as where the part does not stand or its box takes no press. */
export function approvalField(repository: Pick<Repository, "setupApproved">, row: CommandRow): { setupApproved?: string | null } {
  const { setupApproved } = repository;
  if (!row.shown || !row.enabled || setupApproved === undefined) return {};
  if (row.ticked) return setupApproved === row.command ? {} : { setupApproved: row.command };
  return setupApproved === null ? {} : { setupApproved: null };
}

/** Whether a plan's setup command is one the person has not approved, as the daemon says. */
export function unapproved(plan: { setupCommand: string | null; setupCommandFrom?: SetupCommandFrom | undefined }): boolean {
  return plan.setupCommand !== null && plan.setupCommandFrom === "unapproved";
}
