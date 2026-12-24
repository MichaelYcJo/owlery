// A repository's hotfix prefix (docs/aicd.md, *The inspection and its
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
import { execFile } from "node:child_process";
import { ROOT } from "../shared/protocol-repository";
import { jsonType, topKeyCount } from "./accepted-inspectors";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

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
 * name in `folder`, the worktree or the repository's own folder, which share
 * their branches: a local branch of the name where one exists, and the
 * remote's branch otherwise (`WorkItem.baseBranch`). A work item with no base
 * branch, and one whose base branch git cannot resolve, reads `none`, so its
 * branch is no hotfix branch; a base that holds no `config.json` reads the
 * default, and one that holds a folder or a link there reads it as a file
 * that does not parse, so none. A read git fails reads `none` too. One git process reads it (`fileAtName`), since the daemon reads it
 * at each move of a branch's head and no other read of that move resolves
 * the base's name to its commit.
 */
export async function basePrefix(folder: string, baseBranch: string | null): Promise<HotfixPrefix> {
  if (baseBranch === null) return { is: "none" };
  try {
    const read = await fileAtName(folder, baseBranch, CONFIG_FILE);
    return read === null ? { is: "none" } : hotfixPrefix(read.text);
  } catch {
    return { is: "none" };
  }
}

/**
 * The commit the name `name` gives, whole, and the text of the file at `path` in it, read
 * by one `git cat-file --batch` asked `<name>^{commit}` and
 * `<name>^{commit}:<path>`, each on a line of its input: null where the name
 * gives no commit and where it holds a line's end, which would be two lines
 * of that input. It throws git's first line where git fails, as in a
 * worktree that is gone or at a name git cannot read, such as a branch's
 * upstream where none is set (`main@{u}`). Its text
 * is null where the commit holds no object at the path, or a submodule's
 * commit the repository does not hold there, and empty where the object
 * there is no file, such as a folder, so it reads as a `config.json` that
 * does not parse, as the check's `git show` prints such an object as text
 * that is no JSON (`test/hotfix-prefix-cases.ts#PREFIX_OBJECTS`). A link
 * is a file whose text is its target. Git prints for each
 * line asked either `<object> <type> <size>`, the object's bytes and a line's
 * end, or the name asked and a word such as `missing` or `ambiguous`. The
 * key `Committed env files` is read through it too
 * (`env-files.ts#baseCommittedEnv`).
 */
export async function fileAtName(worktree: string, name: string, path: string): Promise<{ commit: string; text: string | null } | null> {
  if (/[\r\n]/u.test(name)) return null;
  const printed = await new Promise<Buffer>((resolve, reject) => {
    const child = execFile("git", ["cat-file", "--batch"], { cwd: worktree, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error) reject(new Error((stderr.toString("utf8").trim() || error.message).split("\n")[0] ?? ""));
      else resolve(stdout);
    });
    // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell (`commit-reads.ts#commitsNamed`).
    child.stdin?.on("error", () => {});
    child.stdin?.end(`${name}^{commit}\n${name}^{commit}:${path}\n`);
  });
  const objects: { name: string; type: string; bytes: Buffer }[] = [];
  let at = 0;
  for (let line = 0; line < 2; line += 1) {
    const end = printed.indexOf(10, at);
    if (end < 0) return null;
    const [name = "", type = "", size = ""] = printed.subarray(at, end).toString("utf8").split(" ");
    if (!/^\d+$/u.test(size)) {
      objects.push({ name: "", type: "", bytes: Buffer.alloc(0) });
      at = end + 1;
      continue;
    }
    objects.push({ name, type, bytes: printed.subarray(end + 1, end + 1 + Number(size)) });
    at = end + 1 + Number(size) + 1;
  }
  if (objects[0]?.type !== "commit") return null;
  // Git prints a type of "" here only for a line it answered `missing` or `ambiguous`: a path the commit lacks, or a submodule's commit the repository does not hold.
  const object = objects[1];
  return { commit: objects[0].name, text: object === undefined || object.type === "" ? null : object.type === "blob" ? object.bytes.toString("utf8") : "" };
}
