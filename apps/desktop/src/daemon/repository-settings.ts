// The settings a person sets on a repository, decided from a client's
// `setRepository`: its name, its icon, its base, whether it is hidden, its
// account, the branches the person merges, whether Owlery settles its
// releases, the setup command the person approves and the setup of their own,
// or the first refusal. The
// repositories' subject (`daemon-repositories.ts#RepositoriesSubject`) calls
// `repositorySettings` where it checked before the decision stood here, hands
// it the read of the account as a function it calls at the point the subject
// read it, and keeps the store's write, the answer and the lists, in their
// order. Each refusal is thrown as an error whose message is the sentence the
// client is sent, and nothing here reads git, a file or the store.
import { unreadPattern } from "../shared/protocol-route";
import type { PersonSetupChange } from "./person-setup";

/**
 * The patterns of the branches the person merges as a `setRepository` sets
 * them: null, an empty list and a list of blank patterns alike for none,
 * which reads as the repository's default branch alone, and otherwise each
 * pattern without the white space at its ends, the blank ones and a pattern
 * written twice left out. Absent leaves the setting as it is. A list that
 * holds a pattern `unreadPattern` names is refused with a sentence that names
 * each such pattern, which the settings dialog shows, and changes nothing.
 * Anything else is refused.
 */
function personMergesSetting(value: unknown): string[] | null | undefined {
  if (value === undefined || value === null) return value;
  if (!Array.isArray(value) || !value.every((pattern) => typeof pattern === "string")) throw new Error("the branches you merge are a list of patterns, each a text");
  const patterns = [...new Set(value.map((pattern: string) => pattern.trim()).filter((pattern) => pattern !== ""))];
  const unread = patterns.filter(unreadPattern);
  if (unread.length > 0) throw new Error(`Owlery does not read ${unread.join(", ")}: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed.`);
  return patterns.length === 0 ? null : patterns;
}

const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

/** How many characters a text holds as a person counts them: an emoji of several code points is one. */
function characters(text: string): number {
  return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length;
}

/** An empty name and an empty icon are none: the repository is then named by its folder, and shows no icon. */
const trimmed = (text: string | null | undefined): string | null | undefined => (typeof text === "string" ? text.trim() || null : text);

/** The fields of a client's `setRepository` the settings read, each as the client sent it. */
export interface SettingMessage {
  name?: unknown;
  icon?: unknown;
  defaultBase?: unknown;
  hidden?: unknown;
  accountId?: unknown;
  personMerges?: unknown;
  settlesReleases?: unknown;
  setupApproved?: unknown;
  setupOwn?: unknown;
}

/** The sentence a `setRepository` whose `settlesReleases` is no boolean is refused with. */
export const SETTLES_RELEASES_REFUSED = "Whether Owlery settles a repository's releases is true or false.";

/** The sentence a `setRepository` whose `setupApproved` is no text, or a blank one, and no null is refused with. */
export const SETUP_APPROVED_REFUSED = "A setup command is approved by its whole text, and the approval is taken back with null.";

/** The approval a `setRepository` sets: the text whole, its white space among it, since another text is another command; null for none; absent leaves it. A blank text names no command (`worktree-setup.ts#readSetup`) and is refused, as is anything else. */
function setupApprovedSetting(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return value;
  if (typeof value !== "string" || value.trim() === "") throw new Error(SETUP_APPROVED_REFUSED);
  return value;
}

/** The sentence a `setRepository` whose `setupOwn` holds anything but texts and nulls is refused with. */
export const SETUP_OWN_REFUSED = "A setup of your own is a command and patterns, each a text, or null for none.";

/** What a `setRepository` sets of the person's own setup: each of its two texts whole, null to clear it, a text of white space alone among it, and an absent one left as it is; absent leaves both. Anything else is refused. */
function setupOwnSetting(value: unknown): PersonSetupChange | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(SETUP_OWN_REFUSED);
  const { command, patterns } = value as { command?: unknown; patterns?: unknown };
  if ((command !== undefined && !isTextOrNull(command)) || (patterns !== undefined && !isTextOrNull(patterns))) throw new Error(SETUP_OWN_REFUSED);
  return { command, patterns };
}

/** The `said` of the `done` that answers a carried-out `setRepository`: that the settings are saved, then each part in its order with an empty line between two, or undefined where no part says anything. */
export function savedSays(parts: readonly (string | undefined)[]): string | undefined {
  const said = parts.filter((part) => part !== undefined);
  return said.length === 0 ? undefined : `The settings are saved. ${said.join("\n\n")}`;
}

/** What the settings read besides the message, each where `repositorySettings` asks for it. */
export interface SettingReads {
  /** The account a setting names, null for none and undefined for no change, or a refusal (`daemon-accounts.ts#AccountsSubject.accountSetting`). */
  accountSetting: (value: unknown) => number | null | undefined;
}

/** The settings the store is given (`repositories.ts#RepositoryStore.setRepository`): undefined leaves a setting as it is. */
export interface RepositorySettings {
  name: string | null | undefined;
  icon: string | null | undefined;
  defaultBase: string | null | undefined;
  hidden: boolean | undefined;
  accountId: number | null | undefined;
  personMerges: string[] | null | undefined;
  /** Whether the daemon starts the settle of the repository's releases once their work has merged (H1 of #239). */
  settlesReleases: boolean | undefined;
  /** The setup command the person approved for the repository, whole, or null where they took the approval back (`setup-command.ts`). */
  setupApproved: string | null | undefined;
  /** What the person sets of a setup of their own (`person-setup.ts`). */
  setupOwn: PersonSetupChange | undefined;
}

/**
 * The settings a `setRepository` sets, or its first refusal, in this order:
 * a name, an icon or a base that is no text or null, and a hidden that is no
 * boolean; a `settlesReleases` that is no boolean
 * (`SETTLES_RELEASES_REFUSED`); a `setupApproved` that is no command and no
 * null (`SETUP_APPROVED_REFUSED`); a `setupOwn` that holds anything but
 * texts and nulls (`SETUP_OWN_REFUSED`); an icon of more than one character once
 * trimmed; the account,
 * which `reads.accountSetting` reads and may refuse, and which a refused icon
 * leaves unread; and the patterns of the branches the person merges
 * (`personMergesSetting`). A name and an icon are trimmed, and an empty one
 * is none.
 */
export function repositorySettings(message: SettingMessage, reads: SettingReads): RepositorySettings {
  const { name, icon, defaultBase, hidden } = message;
  if ((name !== undefined && !isTextOrNull(name)) || (icon !== undefined && !isTextOrNull(icon)) || (defaultBase !== undefined && !isTextOrNull(defaultBase)) || (hidden !== undefined && typeof hidden !== "boolean")) {
    throw new Error("a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false");
  }
  const { settlesReleases } = message;
  if (settlesReleases !== undefined && typeof settlesReleases !== "boolean") throw new Error(SETTLES_RELEASES_REFUSED);
  const setupApproved = setupApprovedSetting(message.setupApproved);
  const setupOwn = setupOwnSetting(message.setupOwn);
  const character = trimmed(icon as string | null | undefined);
  if (typeof character === "string" && characters(character) > 1) throw new Error("An icon is one character.");
  const accountId = reads.accountSetting(message.accountId);
  const personMerges = personMergesSetting(message.personMerges);
  return { name: trimmed(name as string | null | undefined), icon: character, defaultBase: defaultBase as string | null | undefined, hidden: hidden as boolean | undefined, accountId, personMerges, settlesReleases: settlesReleases as boolean | undefined, setupApproved, setupOwn };
}
