// What a new worktree's setup is, a subject of its own (#1094): the command
// and the patterns the repository's two files hold (`worktree-setup.ts#readSetup`)
// with the ones the person set for that repository. A command of the person's
// runs in place of the repository's, and patterns of the person's add to what
// the repository's give a new worktree, or, with `!` in front, keep a path out
// of it whoever named it (`included-paths.ts`). The person's setup is the daemon's state: the store keeps it with the repository
// (`repositories.ts#StoredRepository`'s `setupOwn`), only a client's
// `setRepository` sets it, and neither text is written in the repository. No
// text a repository's file holds becomes one of the person's here. Whether a
// command may run is `setup-command.ts`'s, and the copy and the start are
// `worktree-setup.ts`'s. Nothing here reads a file or git.
import type { RepositoryStore } from "./repositories";

/** The setup a person set for a repository: the command, whole, and the patterns, one text with a pattern a line, each null where they set none. */
export interface PersonSetup {
  command: string | null;
  patterns: string | null;
}

/** The person's setup as `repositories.json` holds it with its repository: a key is absent where the person set none. */
export interface StoredPersonSetup {
  command?: string;
  patterns?: string;
}

/** What a `setRepository` sets of the person's setup: a text sets the key, null clears it, and an absent key leaves it. */
export interface PersonSetupChange {
  command?: string | null | undefined;
  patterns?: string | null | undefined;
}

/** What the repository's two files hold, as `worktree-setup.ts#readSetup` reads them. */
export interface RepositorySetup {
  /** Whether `.worktreeinclude` stands as a file. */
  include: boolean;
  /** The text `.worktreeinclude` holds, whole, or null where it holds white space alone, does not stand or cannot be read. */
  patterns: string | null;
  /** The text `.worktreesetup` holds, whole, or null where it holds white space alone, does not stand or cannot be read. */
  command: string | null;
  /** Why a `.worktreesetup` that stands could not be read, or null. */
  unread: string | null;
}

/** The setup of a new worktree. */
export interface NewSetup {
  /** The command it runs, whole, or null where it runs none. */
  command: string | null;
  /** Whether it copies paths: `.worktreeinclude` stands, or the person set patterns. */
  includes: boolean;
  /** Why the setup cannot be told, where the repository's command would run and its file could not be read; null otherwise. The setup then names nothing. */
  unread: string | null;
}

/** A text as the person's setup holds one: whole, and null where it holds white space alone, which names nothing. */
export const textOrNone = (text: string | null | undefined): string | null => (typeof text === "string" && text.trim() !== "" ? text : null);

/** Whether a value read from `repositories.json` is a person's setup. */
export function isStoredPersonSetup(value: unknown): value is StoredPersonSetup {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const { command, patterns } = value as Record<string, unknown>;
  return [command, patterns].every((text) => text === undefined || typeof text === "string");
}

/** The person's setup of what the store keeps of a repository, nothing set where it keeps none. */
export function personSetupOf(stored: StoredPersonSetup | undefined): PersonSetup {
  return { command: textOrNone(stored?.command), patterns: textOrNone(stored?.patterns) };
}

/** The person's setup as the store keeps it, or undefined where neither text is set. */
export function storedPersonSetup({ command, patterns }: PersonSetup): StoredPersonSetup | undefined {
  if (command === null && patterns === null) return undefined;
  return { ...(command === null ? {} : { command }), ...(patterns === null ? {} : { patterns }) };
}

/** The person's setup once `change` is made to `own`. */
export function changedPersonSetup(own: PersonSetup, change: PersonSetupChange | undefined): PersonSetup {
  const after = (now: string | null, asked: string | null | undefined): string | null => (asked === undefined ? now : textOrNone(asked));
  return { command: after(own.command, change?.command), patterns: after(own.patterns, change?.patterns) };
}

/** Whether two setups of the person's hold the same two texts, whole. */
export const samePersonSetup = (a: PersonSetup, b: PersonSetup): boolean => a.command === b.command && a.patterns === b.patterns;

/** The setup the person set for the repository whose main checkout is `repo`, nothing set where the store keeps no such repository. */
export function personSetupIn(store: Pick<RepositoryStore, "repositories">, repo: string): PersonSetup {
  return personSetupOf(store.repositories().find((repository) => repository.folder === repo)?.setupOwn);
}

/** The setup a new worktree of the repository gets, from what its files hold and what the person set. A command of the person's is taken whatever `.worktreesetup` holds, and where it cannot be read. */
export function newSetup(files: RepositorySetup, own: PersonSetup): NewSetup {
  if (own.command === null && files.unread !== null) return { command: null, includes: false, unread: files.unread };
  return { command: own.command ?? files.command, includes: files.include || own.patterns !== null, unread: null };
}
