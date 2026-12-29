// Where a repository's version stands, and how a file names it (#1698). The
// repository names each file that holds its version in the key `Version
// files` of the records root's `config.json`, a JSON array of paths from the
// repository's top, each matched as written, as `env-files.ts` reads
// `Committed env files`. The daemon moves what it reads and writes, so a file
// is read in one of three forms and no other: a `.json` file whose top-level
// `version` is a string, the workflow Owlery's setup writes
// (`records-place.ts#workflowText`), and a file that holds one word. A form
// read by a guess would move another line.
//
// This module reads no git and no store: the key's text, a file's text and
// the release's number come in, and what each file owes against the number
// goes out. Its reads of a commit stand in `version-files-git.ts`.
import { ROOT } from "../shared/protocol-repository";
import { jsonType, topKeyCount } from "./accepted-inspectors";
import { olderVersion, pinnedVersion, workflowText } from "./records-place";

/** The key of the records root's `config.json` that names the files which hold the repository's version. */
export const VERSION_FILES_KEY = "Version files";

/** The records root's `config.json`, from the repository's top. */
export const CONFIG_FILE = `${ROOT}/config.json`;

/** Which case of a key that does not read is, in the order the reader looks for them: no JSON, no object, the key written twice, a value that is no array, an element that is no string or an empty one, a path of a form no file stands at, a path written twice, and a read git failed. */
export type VersionKeyUnread = "parse" | "object" | "twice" | "value" | "element" | "path" | "repeated" | "git";

/** What a `config.json` says under the key: no file (no text, no key, `null` and `[]`), the paths in their order, or why the key does not read, as a sentence that names the file and the key. */
export type VersionFilesKey = { is: "none" } | { is: "named"; paths: readonly string[] } | { is: "unread"; unread: VersionKeyUnread; says: string };

/** What the value of the key is, as a sentence of a value that does not read says it. */
const WHAT_IT_HOLDS = "and its value is an array of paths from the repository's top, one for each file that holds the version, or null for none";

/** Why a path of the key names no file a commit can hold, or null where its form is right: it opens with `/`, holds `\`, ends with `/`, or holds a segment `.` or `..`. */
function pathFault(path: string): string | null {
  if (path.startsWith("/")) return "opens with `/`";
  if (path.includes("\\")) return "holds `\\`";
  if (path.endsWith("/")) return "ends with `/`";
  if (path.split("/").some((segment) => segment === "." || segment === "..")) return "holds a segment `.` or `..`";
  return null;
}

/**
 * What the text of a records root's `config.json` says under `Version
 * files`, read past a byte order mark an editor wrote: `none` for no text,
 * for an object that holds no such key, for `null` and for `[]`; `named`
 * with the paths of an array in their order; and `unread` for a text that
 * does not parse, that is no object, that names the key twice, whose value
 * is no array, whose array holds an element that is no string or an empty
 * one, a path whose form no file stands at, or one path twice.
 */
export function versionFilesKey(text: string | null): VersionFilesKey {
  if (text === null) return { is: "none" };
  const bare = text.replace(/^﻿/u, "");
  const unread = (kind: VersionKeyUnread, says: string): VersionFilesKey => ({ is: "unread", unread: kind, says });
  let parsed: unknown;
  try {
    parsed = JSON.parse(bare);
  } catch {
    return unread("parse", `\`${CONFIG_FILE}\` does not parse as JSON, so \`${VERSION_FILES_KEY}\` cannot be read`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return unread("object", `\`${CONFIG_FILE}\` holds a JSON ${jsonType(parsed)} where the config is one object of keys, so \`${VERSION_FILES_KEY}\` cannot be read`);
  if (!Object.hasOwn(parsed, VERSION_FILES_KEY)) return { is: "none" };
  const count = topKeyCount(bare, VERSION_FILES_KEY);
  if (count > 1) return unread("twice", `\`${VERSION_FILES_KEY}\` is written ${String(count)} times in \`${CONFIG_FILE}\`, and it holds one list`);
  const value = (parsed as Record<string, unknown>)[VERSION_FILES_KEY];
  if (value === null) return { is: "none" };
  const where = `\`${VERSION_FILES_KEY}\` of \`${CONFIG_FILE}\``;
  if (!Array.isArray(value)) return unread("value", `${where} holds a JSON ${jsonType(value)}, ${WHAT_IT_HOLDS}`);
  const wrong = value.findIndex((element) => typeof element !== "string" || element === "");
  if (wrong >= 0) {
    const element: unknown = value[wrong];
    return unread("element", `${where} holds ${element === "" ? "an empty string" : `a JSON ${jsonType(element)}`} at its place ${String(wrong + 1)}, ${WHAT_IT_HOLDS}`);
  }
  const paths = value as string[];
  for (const [at, path] of paths.entries()) {
    const fault = pathFault(path);
    if (fault !== null) return unread("path", `${where} holds \`${path}\` at its place ${String(at + 1)}, which ${fault}, and a path of the key is written from the repository's top as git names it`);
    const first = paths.indexOf(path);
    if (first !== at) return unread("repeated", `${where} holds \`${path}\` at its places ${String(first + 1)} and ${String(at + 1)}, and it names each file once`);
  }
  return paths.length === 0 ? { is: "none" } : { is: "named", paths };
}

/** What a commit holds at a named path: a file with its git mode and its text, nothing, or an object that is no file. */
export type FileAt = { is: "file"; mode: string; text: string } | { is: "absent" } | { is: "other"; what: "directory" | "link" | "submodule" };

/** Which form a file's text is read as: a `.json` file's top-level `version`, the workflow Owlery's setup writes, or one word. */
export type VersionKind = "json" | "workflow" | "word";

/** The version a named file holds and the form it was read as, or why the file does not read, as a sentence that names the path. */
export type FileVersion = { is: "version"; kind: VersionKind; version: string } | { is: "unread"; says: string };

/** The sentence of a named file that does not read: the path, the key that names it, and why. */
function unreadSays(path: string, why: string): string {
  return `\`${path}\` is named in \`${VERSION_FILES_KEY}\` of \`${CONFIG_FILE}\` and does not read: ${why}`;
}

/** The form of a file that holds one word: the word, then one line end or none. */
const WORD_FILE = /^(\S+)(\r\n|\n)?$/u;

/** The span of the string that is the value of the top-level key `version` of a JSON text that parses to an object, as the offsets of its quotes, or null where the key holds no string. */
function versionSpan(text: string): { start: number; end: number } | null {
  let depth = 0;
  let key = false;
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === '"') {
      let end = at + 1;
      while (end < text.length && text[end] !== '"') end += text[end] === "\\" ? 2 : 1;
      if (key) {
        key = false;
        if (JSON.parse(text.slice(at, end + 1)) === "version") {
          let value = end + 1;
          while (/[\s:]/u.test(text[value] ?? "")) value += 1;
          if (text[value] !== '"') return null;
          let close = value + 1;
          while (close < text.length && text[close] !== '"') close += text[close] === "\\" ? 2 : 1;
          return { start: value, end: close + 1 };
        }
      }
      at = end;
    } else if (char === "{" || char === "[") {
      depth += 1;
      key = depth === 1 && char === "{";
    } else if (char === "}" || char === "]") depth -= 1;
    else if (char === "," && depth === 1) key = true;
  }
  return null;
}

/**
 * The version a named file's text holds, by the form its path and its text
 * give. A path that ends with `.json` is read as JSON with an object at its
 * top level that holds the key `version` once, with a string value. Any
 * other path is the workflow Owlery's setup writes where its text is the one
 * `records-place.ts#workflowText` writes for the version its clone step
 * pins, and otherwise a file that holds one word, followed by one line end
 * or none. A text of none of these does not read, with a sentence that says
 * which form it missed.
 */
function textVersion(path: string, text: string): FileVersion {
  if (path.endsWith(".json")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { is: "unread", says: unreadSays(path, "it does not parse as JSON") };
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return { is: "unread", says: unreadSays(path, `it holds a JSON ${jsonType(parsed)} where a version file is one object with the key \`version\``) };
    const count = topKeyCount(text, "version");
    if (count > 1) return { is: "unread", says: unreadSays(path, `it names the key \`version\` ${String(count)} times`) };
    const version = (parsed as Record<string, unknown>).version;
    if (typeof version !== "string") return { is: "unread", says: unreadSays(path, version === undefined ? "it holds no top-level key `version`" : `its key \`version\` holds a JSON ${jsonType(version)} where a string is read`) };
    return { is: "version", kind: "json", version };
  }
  const pinned = pinnedVersion(text);
  if (pinned !== null && text === workflowText(pinned)) return { is: "version", kind: "workflow", version: pinned };
  const word = WORD_FILE.exec(text)?.[1];
  if (word !== undefined) return { is: "version", kind: "word", version: word };
  return { is: "unread", says: unreadSays(path, "it is no `.json` file with a top-level `version`, no workflow Owlery's setup writes, and no file that holds one word") };
}

/** The version a named file holds at a commit, or why it does not read: a path the commit does not hold, a directory, a link and a submodule, and a text of no form `textVersion` reads. */
export function fileVersion(path: string, at: FileAt): FileVersion {
  if (at.is === "absent") return { is: "unread", says: unreadSays(path, "the commit holds no object at that path") };
  if (at.is === "other") return { is: "unread", says: unreadSays(path, `the commit holds ${at.what === "directory" ? "a directory" : at.what === "link" ? "a link" : "a submodule"} there and no file`) };
  return textVersion(path, at.text);
}

/**
 * The text of a file after a move to `number`: a `.json` file's text with
 * the string of its top-level `version` replaced and each other byte kept, so
 * each line that does not hold that value stays as it was; the workflow the
 * setup writes for `number`; or `number` followed by the line end the file
 * had. Null where the file reads in no form (`fileVersion`).
 */
export function movedText(path: string, text: string, number: string): string | null {
  const read = textVersion(path, text);
  if (read.is !== "version") return null;
  if (read.kind === "workflow") return workflowText(number);
  if (read.kind === "word") return `${number}${WORD_FILE.exec(text)?.[2] ?? ""}`;
  const span = versionSpan(text);
  return span === null ? null : `${text.slice(0, span.start)}${JSON.stringify(number)}${text.slice(span.end)}`;
}

/** What a file owes against the release's number: `holds` where its version is the number, `moves` where it is older than the number (`records-place.ts#olderVersion`), and `stops` otherwise, a version that carries a suffix beside the same numbers and a text that is no version among it. */
export type Owes = "holds" | "moves" | "stops";

/** What the version a file names owes against `number`. */
export function owes(version: string, number: string): Owes {
  if (version === number) return "holds";
  return olderVersion(version, number) ? "moves" : "stops";
}

/** The sentence of a file that names a version Owlery does not move: the path, the version, the number, and that Owlery moves no version that is not older. */
export function stopsSays(path: string, version: string, number: string): string {
  return `\`${path}\` names the version \`${version}\`, which is not older than the release's number \`${number}\`, and Owlery moves no version that is not older`;
}

/** A named file whose version is older than the number, with the text its move writes and the mode git keeps it at. */
export interface VersionMove {
  path: string;
  /** The version the file names. */
  version: string;
  mode: string;
  /** The file's text after the move. */
  text: string;
}

/** What the key and the files it names owe together against the number: no file named, every named file holds it, a move owed with each file that moves in the key's order, or the first refusal of the key, of a file that does not read or of a file that stops, as a sentence, with `readFailed` where git failed at the read, which a later read may answer. */
export type VersionOwed = { is: "none" } | { is: "holds" } | { is: "moves"; moves: VersionMove[] } | { is: "refused"; says: string; readFailed?: true };

/** The files a key named, each with what its commit holds at the path. */
export interface NamedFile {
  path: string;
  at: FileAt;
}

/**
 * What the key and the files it names owe against `number`: the key's
 * refusal where it does not read, no file where it names none, and for the
 * files in the key's order the first that does not read or that stops as a
 * refusal, else the files that move, else that every file holds the number.
 */
export function versionOwed(key: VersionFilesKey, files: readonly NamedFile[], number: string): VersionOwed {
  if (key.is === "none") return { is: "none" };
  if (key.is === "unread") return { is: "refused", says: key.says, ...(key.unread === "git" ? { readFailed: true } : {}) };
  const moves: VersionMove[] = [];
  for (const { path, at } of files) {
    const read = fileVersion(path, at);
    if (read.is === "unread") return { is: "refused", says: read.says };
    const owed = owes(read.version, number);
    if (owed === "stops") return { is: "refused", says: stopsSays(path, read.version, number) };
    if (owed === "holds" || at.is !== "file") continue;
    const text = movedText(path, at.text, number);
    if (text === null) return { is: "refused", says: unreadSays(path, "its text cannot be moved") };
    moves.push({ path, version: read.version, mode: at.mode, text });
  }
  return moves.length === 0 ? { is: "holds" } : { is: "moves", moves };
}
