// A copy's statement of where it came from: the key `source` at the top of a
// repository's workflow file or inspector module file, which names the
// address of the source repository and the commit the copy was adopted at
// (docs/iadd.md, *Where a workflow is stored, and how one is shared*). A file
// with no `source` is the repository's own. The role bundle's files hold no
// `source`: the bundle's loader reads its files through `workflow.ts` alone,
// whose form holds no such key, so it refuses one there.
//
// The address grammar stands here too: the stated form a copy names, and the
// spellings the dialog takes and states in that form. An address names no
// secret, since a copy commits it and every teammate's git reads it, and it
// has one spelling per repository, so two copies name the same source where
// their `repository` values are equal.
import { type Reading, refuse } from "./workflow";

/** The key of a copy's source, at the top of a repository's workflow or module file. */
export const SOURCE_KEY = "source";

/** Where a copy came from: the source's address, in the stated form `addressOf` gives, and the whole id of the source's commit it was adopted at. */
export interface CopySource {
  repository: string;
  commit: string;
}

/** The whole id of a commit, as git names one under SHA-1 or SHA-256. */
const COMMIT = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** One part of `<owner>/<repo>`: letters, digits, `-`, `_` and `.`, and neither `.` nor `..` alone. */
const GITHUB_PART = /^[A-Za-z0-9_.-]+$/u;

/** The host whose repositories `<owner>/<repo>` names. */
const GITHUB = "github.com";

/** The sentence that says which addresses a source is read at, after a refusal's reason. */
const READ_AT = "Give the source's `https://` address, a `file://` address of an absolute path, or `<owner>/<repo>` for a repository on GitHub.";

/** The path of an address without each `/` and each `.git` at its end, however many stand there, so a repository has one spelling and the path ends in neither. */
function trimmed(path: string): string {
  let bare = path;
  for (let last = ""; last !== bare; ) {
    last = bare;
    bare = bare.replace(/\/+$/u, "");
    if (bare.endsWith(".git")) bare = bare.slice(0, -".git".length);
  }
  return bare;
}

/**
 * The address a person gave, in the stated form a copy names: an
 * `https://<host>/<path>` address with no user, password, query or fragment,
 * whose path ends in neither `/` nor `.git`, or `file://` and an absolute
 * path that ends in no `/`. `<owner>/<repo>` is read as the GitHub
 * repository's https address, an https address that ends in `/` or `.git`
 * is read without them, and a file address that ends in `/` is read without
 * it: a folder's name may end in `.git`, as a bare repository's often does,
 * and is kept as it is. Anything else is refused with a sentence,
 * before any git runs: an empty address, an `http://` one, an https one with
 * a user, a password, a query or a fragment, one over ssh, and a path that
 * is no `file://` address.
 */
export function addressOf(given: string): { address: string } | { refusal: string } {
  const text = given.trim();
  if (text === "") return { refusal: `No address was given. ${READ_AT}` };
  const parts = text.split("/");
  if (parts.length === 2 && parts.every((part) => GITHUB_PART.test(part) && part !== "." && part !== "..")) return addressOf(`https://${GITHUB}/${text}`);
  if (/^http:\/\//iu.test(text)) return { refusal: `\`${text}\` is an \`http://\` address, which anyone between this machine and the host can change on the way. ${READ_AT}` };
  if (/^(ssh|git\+ssh|ssh\+git):\/\//iu.test(text) || /^[^/:@\s]+@[^/:\s]+:/u.test(text)) return { refusal: `\`${text}\` is an address over ssh, which a teammate's git reads only with a key of their own on the host. ${READ_AT}` };
  if (/^https:\/\//iu.test(text)) {
    let url: URL;
    try {
      url = new URL(text);
    } catch {
      return { refusal: `\`${text}\` is no address. ${READ_AT}` };
    }
    // The copy commits the address and pushes it with the repository, so a user or a password in it would travel to every reader.
    if (url.username !== "" || url.password !== "") return { refusal: `\`${text}\` holds a user or a password, which the copy would commit and every push would carry. ${READ_AT}` };
    if (text.includes("?") || text.includes("#")) return { refusal: `\`${text}\` holds a query or a fragment, which no repository's address holds. ${READ_AT}` };
    const path = trimmed(url.pathname);
    if (path === "") return { refusal: `\`${text}\` names a host and no repository on it. ${READ_AT}` };
    return { address: `https://${url.host}${path}` };
  }
  if (/^file:\/\//iu.test(text)) {
    const path = text.slice("file://".length);
    if (!path.startsWith("/")) return { refusal: `\`${text}\` names no absolute path. ${READ_AT}` };
    const bare = path.replace(/\/+$/u, "");
    if (bare === "") return { refusal: `\`${text}\` names the top of the disk and no repository. ${READ_AT}` };
    return { address: `file://${bare}` };
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//iu.test(text)) return { refusal: `\`${text}\` is an address Owlery does not read a source at. ${READ_AT}` };
  return { refusal: `\`${text}\` is a path and no address. ${READ_AT}` };
}

/** Whether a value is an address in the stated form a copy names (`addressOf`), and not a spelling the dialog takes and states otherwise. */
export function isStatedAddress(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const read = addressOf(value);
  return "address" in read && read.address === value;
}

/** The owner a GitHub address names, the first part of its path, or null for an address on another host or of a file. */
export function ownerOf(address: string): string | null {
  const match = /^https:\/\/github\.com\/([^/]+)\/[^/]+$/u.exec(address);
  return match?.[1] ?? null;
}

/**
 * The address another person adopts a repository's own files by, read from
 * the URL of its remote `origin`: the URL in the stated form where it is an
 * https address `addressOf` takes, and `git@github.com:<owner>/<repo>`,
 * with or without `.git`, stated as GitHub's https address. Null for any
 * other URL, a path, a `file://` address, another ssh host and an https URL
 * that holds a user or a password among them, since no other person's git
 * reads it as it stands.
 */
export function publishedAddressOf(url: string | null): string | null {
  if (url === null) return null;
  const text = url.trim();
  const ssh = /^git@github\.com:([^/]+\/[^/]+?)(?:\.git)?\/?$/u.exec(text);
  const given = ssh === null ? text : `https://${GITHUB}/${ssh[1] ?? ""}`;
  if (!/^https:\/\//iu.test(given)) return null;
  const read = addressOf(given);
  return "address" in read ? read.address : null;
}

/** The sentence a refusal of `source` gives after its key, which says what the key holds. */
const SOURCE_FORM = 'a copy\'s source is { "repository": <address>, "commit": <commit> }';

/**
 * The source a copy's file states, read from `value`, the value of its key
 * `source`, as `at` names the file. It throws the refusal, naming the file
 * and the key: a value that is no object, a key other than `repository` and
 * `commit`, a missing one, a `repository` that is no address in the stated
 * form, and a `commit` that is not 40 or 64 lower-case hexadecimal
 * characters.
 */
export function sourceOf(at: Reading, value: unknown): CopySource {
  if (typeof value !== "object" || value === null || Array.isArray(value)) refuse(at, SOURCE_KEY, `it holds no object, and ${SOURCE_FORM}`);
  const object = value as Record<string, unknown>;
  for (const key of Object.keys(object)) if (key !== "repository" && key !== "commit") refuse(at, `${SOURCE_KEY}.${key}`, `it is no key of a copy's source, which holds repository and commit alone`);
  for (const key of ["repository", "commit"]) if (!(key in object)) refuse(at, `${SOURCE_KEY}.${key}`, "it is missing");
  if (!isStatedAddress(object.repository)) refuse(at, `${SOURCE_KEY}.repository`, `it names ${JSON.stringify(object.repository)}, and a copy's source names an https:// address with no user, password, query or fragment that ends in neither / nor .git, or file:// and an absolute path that ends in no /`);
  if (typeof object.commit !== "string" || !COMMIT.test(object.commit)) refuse(at, `${SOURCE_KEY}.commit`, `it names ${JSON.stringify(object.commit)}, and a copy's source names the whole id of the commit it came from, 40 or 64 lower-case hexadecimal characters`);
  return { repository: object.repository as string, commit: object.commit };
}

/**
 * The JSON of a repository's workflow or module file as its form reads it,
 * with `source` read and taken out: the object without the key where it
 * holds one whose value reads (`sourceOf`), and `json` as it is where it is
 * no object or holds no `source`, so the form refuses what it refuses. It
 * throws each refusal of `sourceOf`.
 */
export function withoutSource(at: Reading, json: unknown): unknown {
  if (typeof json !== "object" || json === null || Array.isArray(json) || !(SOURCE_KEY in json)) return json;
  const { [SOURCE_KEY]: value, ...rest } = json as Record<string, unknown>;
  sourceOf(at, value);
  return rest;
}

/**
 * What a file's text states of its source, as a copy and its own are told
 * apart: `own` where it holds a JSON object with no `source`, the source
 * where it holds one that reads, and `unread` where the text holds no JSON
 * object or its `source` does not read. A byte order mark is read past, as
 * the loaders read past it.
 */
export function statedSource(text: string | null): { own: true } | { source: CopySource } | { unread: true } {
  let json: unknown;
  try {
    json = JSON.parse((text ?? "").replace(/^﻿/u, "")) as unknown;
  } catch {
    return { unread: true };
  }
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { unread: true };
  if (!(SOURCE_KEY in json)) return { own: true };
  try {
    return { source: sourceOf({ what: "workflow file", file: "", bundleDir: "" }, (json as Record<string, unknown>)[SOURCE_KEY]) };
  } catch {
    return { unread: true };
  }
}

/**
 * The text of a copy's file: the source's file's JSON object with `source`
 * set to `source`, in place of any `source` the source's file held, and the
 * source's other keys and values as they stand, in their order. A new
 * `source` stands last. Null where the text holds no JSON object, past a
 * byte order mark: such a file has no top to set the key at.
 */
export function copyText(sourceText: string, source: CopySource): string | null {
  let json: unknown;
  try {
    json = JSON.parse(sourceText.replace(/^﻿/u, "")) as unknown;
  } catch {
    return null;
  }
  if (typeof json !== "object" || json === null || Array.isArray(json)) return null;
  const object = json as Record<string, unknown>;
  const stated = { repository: source.repository, commit: source.commit };
  const copy = SOURCE_KEY in object ? Object.fromEntries(Object.entries(object).map(([key, value]) => [key, key === SOURCE_KEY ? stated : value])) : { ...object, [SOURCE_KEY]: stated };
  return `${JSON.stringify(copy, null, 2)}\n`;
}
