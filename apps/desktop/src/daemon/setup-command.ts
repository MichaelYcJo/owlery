// Whether the command of a repository's setup may run (#1094). A command the
// person set for the repository (`person-setup.ts`) needs no approval: the
// person wrote it. Where they set none, the command is the text
// `.worktreesetup` holds at the top of the main checkout, which whoever
// lands a commit on the checked out branch writes, and it runs with the
// person's rights. So it runs only where it is, whole, the text the person
// approved for that repository, which the store keeps with the repository
// (`repositories.ts#StoredRepository`'s `setupApproved`). A command that
// differs by one character is another command, and an approval of one
// repository says nothing of another's. A repository the store does not keep,
// as one listed in a file the daemon could not read, holds no approval. Each
// path that begins a setup asks here: a setup in a pane through
// `worktree-setup.ts#beginSetup`, and a ready worktree's through its keeper
// (`ready-worktree.ts#ReadyKeeper`).
import type { SetupCommandFrom } from "../shared/protocol-work-item";
import { type PersonSetup, personSetupIn } from "./person-setup";
import type { RepositoryStore } from "./repositories";

/** How a repository's command stands to the approval: no command stands, the command is the approved one, the person approved no command of the repository, or the person approved another. */
export type Approval = "none" | "approved" | "unapproved" | "changed";

/** The sentence of a setup whose `.worktreesetup` held another command than the one the person approved: no command ran. */
export const COMMAND_CHANGED_SINCE_APPROVED = ".worktreesetup changed since you approved its command, so no command ran. Approve the command it holds now in the repository's settings, then run the setup again.";

/** The refusal of an approval whose text the file does not hold as the daemon takes it, because it holds another command now or none. */
export const APPROVAL_MOVED = ".worktreesetup no longer holds the command shown to you, so nothing was approved. If it holds another command now, read that one and choose again.";

/** How `command`, the whole text of `.worktreesetup` or null where it names none, stands to `approved`, the whole text the person approved or null where there is none. */
export function approvalOf(command: string | null, approved: string | null): Approval {
  if (command === null) return "none";
  if (command === approved) return "approved";
  return approved === null ? "unapproved" : "changed";
}

/** The text approved now for the repository whose main checkout is `repo`, or null where the store keeps no such repository or no approval with it. */
export function approvedIn(store: Pick<RepositoryStore, "repositories">, repo: string): string | null {
  return store.repositories().find((repository) => repository.folder === repo)?.setupApproved ?? null;
}

/** What the store keeps of a repository that decides which command its setup runs: the text the person approved, or null, and the setup the person set. */
export interface KeptSetup {
  approved: string | null;
  own: PersonSetup;
}

/** What the store keeps now of the setup of the repository whose main checkout is `repo`. */
export function keptIn(store: Pick<RepositoryStore, "repositories">, repo: string): KeptSetup {
  return { approved: approvedIn(store, repo), own: personSetupIn(store, repo) };
}

/** Whether a new worktree may run `command`, or run none where it is null: while the person's command stands, that command and no other, and otherwise no command but the approved one. */
export function mayRun(command: string | null, { approved, own }: KeptSetup): boolean {
  if (own.command !== null) return command === own.command;
  const approval = approvalOf(command, approved);
  return approval === "approved" || approval === "none";
}

/** What an answer that carries the command of a new worktree's setup to a client says beside it: that it is the person's own, or whether the repository's command is the approved one, and nothing where no command stands. */
export function commandFrom(store: Pick<RepositoryStore, "repositories">, repo: string, command: string | null): { setupCommandFrom?: SetupCommandFrom } {
  if (command === null) return {};
  const { approved, own } = keptIn(store, repo);
  if (command === own.command) return { setupCommandFrom: "person" };
  return { setupCommandFrom: approvalOf(command, approved) === "approved" ? "approved" : "unapproved" };
}
