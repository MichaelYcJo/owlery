// The setup of a repository in its settings, beside the approval of the
// repository's command (./setup-approval) and the row of the ready worktree
// (./ready-worktree): the command and the patterns the repository's two files
// hold, and what the settings send of the command and the patterns the person
// sets as their own. Like every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { PlanAnswered } from "./plan";
import { holdsUnseen, shownText } from "./shown-command";

/** The two fields of the person's own setup as the dialog holds them. */
export interface OwnFields {
  command: string;
  patterns: string;
}

/** What the settings say under the field "Your setup command". */
export const OWN_COMMAND_SAYS = "Runs with your rights in each new worktree in place of the repository's setup command, with no question. If your login shell is fish, tcsh, csh or nushell, /bin/sh reads it. Leave it empty to use the repository's.";

/** What the settings say under the field "Your files to copy". */
export const OWN_PATTERNS_SAYS = "One pattern a line, in the syntax of .gitignore: each ignored file they match is copied beside the repository's. One that starts with ! keeps a file, or a folder with all it holds, from being copied, also where the repository names the folder it stands in, and a later pattern of yours takes one in again. Owlery keeps your command and your patterns on this Mac and writes neither into the repository.";

/**
 * What the settings say under a field of the person's own setup, `says` with
 * the text the field holds under it where that text holds a character a
 * person could not see, as one pasted from a page may: the field holds the
 * text as it stands, and the line shows a sign in each such place.
 */
export function ownSays(says: string, text: string): string {
  return holdsUnseen(text) ? `${says}\nIt holds characters you cannot see, shown here by their codes:\n${shownText(text)}` : says;
}

/** Whether a field, or a text the daemon sent, holds nothing: white space alone sets nothing. */
function isBlank(text: string): boolean {
  return text.trim() === "";
}

/** The command `.worktreesetup` holds, whole, as the plan read it, or null where it holds none or the plan has not answered. A daemon of an earlier build knows no command of the person's, so the plan's command is the repository's. */
export function repositoryCommand(plan: PlanAnswered | null): string | null {
  if (plan === null || "error" in plan) return null;
  return plan.repositorySetup === undefined ? plan.setupCommand : plan.repositorySetup.command;
}

/** The patterns `.worktreeinclude` holds, whole, as the plan read them, or null where it holds none or the plan has not answered. */
export function repositoryPatterns(plan: PlanAnswered | null): string | null {
  return plan === null || "error" in plan ? null : (plan.repositorySetup?.patterns ?? null);
}

/** The person's own setup as the dialog's fields hold it at its opening, or null against a daemon of an earlier build, which keeps none: the settings then draw no field of it. */
export function ownFields({ setupOwn }: Pick<Repository, "setupOwn">): OwnFields | null {
  return setupOwn === undefined ? null : { command: setupOwn.command ?? "", patterns: setupOwn.patterns ?? "" };
}

/** Whether the fields hold a command, saved or typed, which runs in place of the repository's. */
export function holdsCommand(fields: OwnFields | null): boolean {
  return fields !== null && !isBlank(fields.command);
}

/** Whether the fields hold a setup of the person's own, a command or patterns. */
export function holdsSetup(fields: OwnFields | null): boolean {
  return fields !== null && !(isBlank(fields.command) && isBlank(fields.patterns));
}

/**
 * What a Save sends of the person's own setup: each field the person changed
 * since the dialog opened, or since the last Save that left it open, `opened`
 * being what the fields held then, and null for one they emptied, so a Save undoes no change another window made to a
 * field they left alone.
 */
export function ownField(opened: OwnFields | null, now: OwnFields | null): { setupOwn?: { command?: string | null; patterns?: string | null } } {
  if (opened === null || now === null) return {};
  const changed = (key: keyof OwnFields): { command?: string | null; patterns?: string | null } => (now[key] === opened[key] || (isBlank(now[key]) && isBlank(opened[key])) ? {} : { [key]: isBlank(now[key]) ? null : now[key] });
  const setupOwn = { ...changed("command"), ...changed("patterns") };
  return Object.keys(setupOwn).length === 0 ? {} : { setupOwn };
}
