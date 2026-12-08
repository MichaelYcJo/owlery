// Which inspector modules a repository accepts, in Owlery's chain
// (docs/iadd.md, *The inspection and its check*): the key `Accepted
// inspectors` of the records root's `config.json`, an array of module names
// in the grammar of a workflow's name, read as the work item's base holds it
// and never at the branch's head, so a branch cannot accept its own module.
// Without the key every module is accepted, and an empty array accepts none.
// A list that does not read is refused, never read as absent.
//
// The pull request check reads the same key with a reader of its own
// (`pr-check/lib/config.py#accepted_inspectors`), since the app ships none
// of `pr-check/`, and the cases of both readers read the same inputs. The
// daemon's chain (`daemon-chain-stage.ts#ChainStageSubject.inspectorAccepted`)
// and the chain command (`chain-command-here.ts#acceptedHere`) refuse a step
// with `acceptedRefusal`'s sentence, the dialog of the records place
// shows the list the main checkout's working tree holds
// (`records-place.ts#readRecordsPlace`), and the listing of a shared
// workflow's source notes each entry whose module the list at the checkout's
// commit leaves out (`daemon-adoptions.ts#AdoptionsSubject.listSource`).
import type { AcceptedNote } from "../shared/protocol-adoption";
import { ROOT } from "../shared/protocol-repository";
import { blobAt } from "./commit-reads";
import { WORKFLOW_NAME } from "./workflow-repository";

/** The key of the records root's `config.json` that holds the list. */
export const ACCEPTED_KEY = "Accepted inspectors";

/** The records root's `config.json`, from the repository's top. */
const CONFIG_FILE = `${ROOT}/config.json`;

/** The first version of Owlery whose pull request check reads the list: a workflow that fetches the check of an older version runs a check that reads none. */
export const FIRST_LIST_VERSION = "0.4.0";

/** Which case of a list that does not read a text is, in the order the reader looks for them: no JSON, no object, the key written twice, a value that is no array, a member that is no string, a member that is no module's name. */
export type ListUnread = "parse" | "object" | "twice" | "array" | "member" | "name";

/** What a `config.json` says under the key: no key, the names in their order each once, or why the list does not read, as a sentence that names the file and the key. */
export type AcceptedList = { is: "unset" } | { is: "listed"; names: string[] } | { is: "unread"; unread: ListUnread; says: string };

/** The JSON name of a value's type, as a sentence of a list that does not read says it, and one of a hotfix prefix that does not read (`hotfix-prefix.ts`). */
export function jsonType(value: unknown): string {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value === "object" ? "object" : typeof value;
}

/**
 * How many times the object at the top of `text`, a JSON text that parses
 * to an object, names `key` among its own members. `JSON.parse` keeps the
 * last of a key written twice, so the count reads the text: a string at the
 * object's own depth followed by `:` is one of its keys.
 */
export function topKeyCount(text: string, key: string): number {
  let depth = 0;
  let count = 0;
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === '"') {
      let end = at + 1;
      while (end < text.length && text[end] !== '"') end += text[end] === "\\" ? 2 : 1;
      let next = end + 1;
      while (/\s/u.test(text[next] ?? "")) next += 1;
      if (depth === 1 && text[next] === ":" && JSON.parse(text.slice(at, end + 1)) === key) count += 1;
      at = end;
    } else if (char === "{" || char === "[") depth += 1;
    else if (char === "}" || char === "]") depth -= 1;
  }
  return count;
}

/**
 * What the text of a records root's `config.json` says under `Accepted
 * inspectors`, read past a byte order mark an editor wrote: `unset` for no
 * text and for an object that holds no such key, the names in the array's
 * order with a name written twice kept once, and `unread` for a text that
 * does not parse, that is no object, that names the key twice, whose value
 * is no array, or whose array holds a member that is no string or no
 * module's name. Where a list holds more than one defect, the first in that
 * order is named, the members read in their order.
 */
export function acceptedInspectors(text: string | null): AcceptedList {
  if (text === null) return { is: "unset" };
  const bare = text.replace(/^﻿/u, "");
  const unread = (kind: ListUnread, says: string): AcceptedList => ({ is: "unread", unread: kind, says });
  let parsed: unknown;
  try {
    parsed = JSON.parse(bare);
  } catch {
    return unread("parse", `\`${CONFIG_FILE}\` does not parse as JSON, so \`${ACCEPTED_KEY}\` cannot be read`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return unread("object", `\`${CONFIG_FILE}\` holds a JSON ${jsonType(parsed)} where the config is one object of keys, so \`${ACCEPTED_KEY}\` cannot be read`);
  if (!Object.hasOwn(parsed, ACCEPTED_KEY)) return { is: "unset" };
  const count = topKeyCount(bare, ACCEPTED_KEY);
  if (count > 1) return unread("twice", `\`${ACCEPTED_KEY}\` is written ${String(count)} times in \`${CONFIG_FILE}\`, and it holds one list`);
  const listed = (parsed as Record<string, unknown>)[ACCEPTED_KEY];
  if (!Array.isArray(listed)) return unread("array", `\`${ACCEPTED_KEY}\` of \`${CONFIG_FILE}\` holds a JSON ${jsonType(listed)}, and its value is an array of module names`);
  const names: string[] = [];
  for (const member of listed as unknown[]) {
    if (typeof member !== "string") return unread("member", `\`${ACCEPTED_KEY}\` of \`${CONFIG_FILE}\` holds a JSON ${jsonType(member)} among its members, and each member is a module's name`);
    if (!WORKFLOW_NAME.test(member)) return unread("name", `\`${ACCEPTED_KEY}\` of \`${CONFIG_FILE}\` holds ${JSON.stringify(member)}, which is no module's name: a name is lower-case letters and digits, in parts joined by single hyphens`);
    if (!names.includes(member)) names.push(member);
  }
  return { is: "listed", names };
}

/**
 * Why a step of a work item whose inspector module is `module` is refused
 * under `list`, read at `at`, the base as a sentence names it, or null where
 * the list accepts the module: no list stands, or it names the module. A
 * list that does not read refuses whatever the module.
 */
export function refusalSays(list: AcceptedList, module: string, at: string): string | null {
  if (list.is === "unset") return null;
  if (list.is === "unread") return `The list of accepted inspectors does not read as ${at} holds it: ${list.says}. Owlery starts no stage of this repository's work items until the list on the base reads.`;
  if (list.names.includes(module)) return null;
  const accepted = list.names.length === 0 ? "which accepts no module" : `which accepts ${list.names.join(", ")}`;
  return `The inspector module ${module} the work item's workflow names is not on the list \`${ACCEPTED_KEY}\` of ${CONFIG_FILE}, as ${at} holds it, ${accepted}. Owlery starts no stage of the work item until the list on the base names ${module}, or the workflow names a module the list accepts.`;
}

/**
 * The note the dialog of a repository's shared workflows shows on an entry
 * of a source's listing whose module is `module`, under `list`: that the
 * list leaves the module out, so a work item that runs it is refused until
 * the list names it, or that the list does not read, with its sentence.
 * Null where no list stands, where it names the module, and where `module`
 * is null, an entry whose module does not read.
 */
export function acceptedNote(list: AcceptedList, module: string | null): AcceptedNote | null {
  if (list.is === "unset") return null;
  if (list.is === "unread") return { is: "unread", says: list.says };
  return module === null || list.names.includes(module) ? null : { is: "left-out", module };
}

/** The list as the commit `commit` of the repository at `folder` holds it, and no list where `commit` is null, a checkout with no commit. */
export async function acceptedAt(folder: string, commit: string | null): Promise<AcceptedList> {
  return commit === null ? { is: "unset" } : acceptedInspectors(await blobAt(folder, commit, CONFIG_FILE));
}

/**
 * Why Owlery's chain refuses a step of a work item, with the list read at
 * `reads`, the name git reads the work item's base at, or null where it
 * refuses none. `commitOf` gives the commit a name names, through the reads
 * the caller already holds at the step, so the base's commit costs no git
 * process of its own. `inspector` gives the work item's module at the
 * step's commit, and is asked only where a list reads, so a choice of a
 * workflow that does not read throws there alone, with its own sentence.
 * It throws where `reads` names no commit.
 */
export async function acceptedRefusal(worktree: string, reads: string, commitOf: (name: string) => Promise<string | null>, inspector: () => Promise<string>): Promise<string | null> {
  const commit = await commitOf(reads);
  if (commit === null) throw new Error(`the base ${reads} names no commit, so the list of accepted inspectors cannot be read`);
  const list = acceptedInspectors(await blobAt(worktree, commit, CONFIG_FILE));
  if (list.is === "unset") return null;
  const short = commit.slice(0, 7);
  const at = commit.startsWith(reads) ? short : `${reads} at ${short}`;
  return refusalSays(list, list.is === "unread" ? "" : await inspector(), at);
}
