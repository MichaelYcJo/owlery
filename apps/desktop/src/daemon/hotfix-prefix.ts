// A repository's hotfix prefix (docs/iadd.md, *The inspection and its
// check*): the key `Hotfix prefix` of the records root's `config.json`, a
// string a branch's name starts with to be a hotfix branch, read as the work
// item's base holds it and never at the branch's head, so a branch cannot
// make itself a hotfix branch. Without the key the prefix is `hotfix/`, and
// JSON `null` names none. A value that does not read names none either,
// never the default, so a typo never widens what the check lets through.
//
// The pull request check reads the same key with a reader of its own
// (`pr-check/lib/config.py#hotfix_prefix`), since the app ships none of
// `pr-check/`, and the cases of both readers read the same inputs
// (`test/hotfix-prefix-cases.ts`).
import { ROOT } from "../shared/protocol-repository";
import { jsonType, topKeyCount } from "./accepted-inspectors";
import { blobAt, commitNamed } from "./commit-reads";

/** The key of the records root's `config.json` that holds the prefix. */
export const HOTFIX_KEY = "Hotfix prefix";

/** The first version of Owlery whose pull request check reads the prefix: a workflow that fetches the check of an older version runs a check that fails a hotfix branch's pull request with no cleared inspection. */
export const FIRST_PREFIX_VERSION = "0.5.0";

/** The prefix where the base's `config.json` holds no such key. */
export const DEFAULT_HOTFIX_PREFIX = "hotfix/";

/** The records root's `config.json`, from the repository's top. */
const CONFIG_FILE = `${ROOT}/config.json`;

/** Which case of a value that does not read a text is, in the order the reader looks for them: no JSON, no object, the key written twice, an empty string, a value that is neither a string nor null. */
export type PrefixUnread = "parse" | "object" | "twice" | "empty" | "value";

/** What a `config.json` says under the key: no key, so the default; a prefix it writes; `null`, so none; or why the value does not read, as a sentence that names the file and the key. */
export type HotfixPrefix = { is: "unset"; prefix: string } | { is: "set"; prefix: string } | { is: "none" } | { is: "unread"; unread: PrefixUnread; says: string };

/** What the value of the key is, as a sentence of a value that does not read says it. */
const WHAT_IT_HOLDS = "and its value is the start of a branch's name, or null for none";

/**
 * What the text of a records root's `config.json` says under `Hotfix
 * prefix`, read past a byte order mark an editor wrote: `unset` with the
 * default for no text and for an object that holds no such key, `set` with
 * the string the key holds, `none` for `null`, and `unread` for a text that
 * does not parse, that is no object, that names the key twice, or whose
 * value is an empty string or neither a string nor `null`.
 */
export function hotfixPrefix(text: string | null): HotfixPrefix {
  if (text === null) return { is: "unset", prefix: DEFAULT_HOTFIX_PREFIX };
  const bare = text.replace(/^﻿/u, "");
  const unread = (kind: PrefixUnread, says: string): HotfixPrefix => ({ is: "unread", unread: kind, says });
  let parsed: unknown;
  try {
    parsed = JSON.parse(bare);
  } catch {
    return unread("parse", `\`${CONFIG_FILE}\` does not parse as JSON, so \`${HOTFIX_KEY}\` cannot be read`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return unread("object", `\`${CONFIG_FILE}\` holds a JSON ${jsonType(parsed)} where the config is one object of keys, so \`${HOTFIX_KEY}\` cannot be read`);
  if (!Object.hasOwn(parsed, HOTFIX_KEY)) return { is: "unset", prefix: DEFAULT_HOTFIX_PREFIX };
  const count = topKeyCount(bare, HOTFIX_KEY);
  if (count > 1) return unread("twice", `\`${HOTFIX_KEY}\` is written ${String(count)} times in \`${CONFIG_FILE}\`, and it holds one prefix`);
  const value = (parsed as Record<string, unknown>)[HOTFIX_KEY];
  if (value === null) return { is: "none" };
  if (value === "") return unread("empty", `\`${HOTFIX_KEY}\` of \`${CONFIG_FILE}\` holds an empty string, ${WHAT_IT_HOLDS}`);
  if (typeof value !== "string") return unread("value", `\`${HOTFIX_KEY}\` of \`${CONFIG_FILE}\` holds a JSON ${jsonType(value)}, ${WHAT_IT_HOLDS}`);
  return { is: "set", prefix: value };
}

/** The prefix a read gives, or null where none stands. */
export function prefixOf(read: HotfixPrefix): string | null {
  return read.is === "unset" || read.is === "set" ? read.prefix : null;
}

/** The hotfix reading of a branch named `branch` under `read`: its prefix where the name starts with it, character for character, and null where it does not, where no prefix stands, and where the work item has no branch. */
export function hotfixBranch(read: HotfixPrefix, branch: string | null): { prefix: string } | null {
  const prefix = prefixOf(read);
  return prefix !== null && branch !== null && branch.startsWith(prefix) ? { prefix } : null;
}

/**
 * The prefix as the work item's base branch holds it, as git resolves that
 * name in the worktree: a local branch of the name where one exists, and the
 * remote's branch otherwise (`WorkItem.baseBranch`). A work item with no base
 * branch, and one whose base branch git cannot resolve, reads `none`, so its
 * branch is no hotfix branch; a base that holds no `config.json` reads the
 * default.
 */
export async function basePrefix(worktree: string, baseBranch: string | null): Promise<HotfixPrefix> {
  if (baseBranch === null) return { is: "none" };
  const commit = await commitNamed(worktree, baseBranch);
  if (commit === null) return { is: "none" };
  return hotfixPrefix(await blobAt(worktree, commit, CONFIG_FILE));
}
