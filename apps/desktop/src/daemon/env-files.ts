// The `.env` files a repository commits on purpose, the paths a push of a
// work item's branch sends that Owlery refuses, the sentence of a `.env`
// file refused, and the `.env` files a stage edited that Owlery marks
// (#547). A `.env` file is one
// whose name is `.env` or opens with `.env.` (`commit-reads.ts#isEnvFile`).
// The repository names each one it commits on purpose in the key `Committed
// env files` of the records root's `config.json`, a JSON array of paths from
// the repository's top, each matched as written, so no pattern lets through a
// file the person did not name. The key is read as the work item's base
// holds it and never at the branch's head, as `hotfix-prefix.ts` reads
// `Hotfix prefix`, so a branch cannot name its own file. A value that does
// not read names no file, so a typo never widens what Owlery sends, and its
// sentence says why; a read of the base's file that git fails names none
// either, and its sentence says git's words. The git reads this judgment
// needs stand in `commit-reads.ts`.
import { ROOT } from "../shared/protocol-repository";
import { jsonType, topKeyCount } from "./accepted-inspectors";
import { type EnvEdit, type EnvEditIs, envEdits } from "./chain/says";
import { envFileHashes, ignoredAmong, isEnvFile, sentPaths, worktreeHead } from "./commit-reads";
import { fileAtName } from "./hotfix-prefix";

/** The key of the records root's `config.json` that names the `.env` files a repository commits on purpose. */
export const ENV_KEY = "Committed env files";

/** The records root's `config.json`, from the repository's top. */
const CONFIG_FILE = `${ROOT}/config.json`;

/** Which case of a value that does not read a text is, in the order the reader looks for them: no JSON, no object, the key written twice, a value that is neither an array nor null, an element that is no string or an empty one. */
export type EnvUnread = "parse" | "object" | "twice" | "value" | "element";

/** What a `config.json` says under the key: the paths it names, none (no text, no key or `null`), or why the value does not read, as a sentence that names the file and the key; and, for the base's file, that git failed to read it, as a sentence that names the file and quotes git's first line. */
export type CommittedEnv = { is: "named"; paths: readonly string[] } | { is: "none" } | { is: "unread"; unread: EnvUnread; says: string } | { is: "failed"; says: string };

/** What the value of the key is, as a sentence of a value that does not read says it. */
const WHAT_IT_HOLDS = "and its value is an array of paths from the repository's top, or null for none";

/**
 * What the text of a records root's `config.json` says under `Committed env
 * files`, read past a byte order mark an editor wrote: `none` for no text,
 * for an object that holds no such key and for `null`, `named` with the
 * strings of an array, and `unread` for a text that does not parse, that is
 * no object, that names the key twice, whose value is neither an array nor
 * `null`, or whose array holds an element that is no string or an empty one.
 */
export function committedEnv(text: string | null): CommittedEnv {
  if (text === null) return { is: "none" };
  const bare = text.replace(/^﻿/u, "");
  const unread = (kind: EnvUnread, says: string): CommittedEnv => ({ is: "unread", unread: kind, says });
  let parsed: unknown;
  try {
    parsed = JSON.parse(bare);
  } catch {
    return unread("parse", `\`${CONFIG_FILE}\` does not parse as JSON, so \`${ENV_KEY}\` cannot be read`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return unread("object", `\`${CONFIG_FILE}\` holds a JSON ${jsonType(parsed)} where the config is one object of keys, so \`${ENV_KEY}\` cannot be read`);
  if (!Object.hasOwn(parsed, ENV_KEY)) return { is: "none" };
  const count = topKeyCount(bare, ENV_KEY);
  if (count > 1) return unread("twice", `\`${ENV_KEY}\` is written ${String(count)} times in \`${CONFIG_FILE}\`, and it holds one list`);
  const value = (parsed as Record<string, unknown>)[ENV_KEY];
  if (value === null) return { is: "none" };
  if (!Array.isArray(value)) return unread("value", `\`${ENV_KEY}\` of \`${CONFIG_FILE}\` holds a JSON ${jsonType(value)}, ${WHAT_IT_HOLDS}`);
  const wrong = value.findIndex((element) => typeof element !== "string" || element === "");
  if (wrong >= 0) {
    const element: unknown = value[wrong];
    return unread("element", `\`${ENV_KEY}\` of \`${CONFIG_FILE}\` holds ${element === "" ? "an empty string" : `a JSON ${jsonType(element)}`} at its place ${String(wrong + 1)}, ${WHAT_IT_HOLDS}`);
  }
  return { is: "named", paths: value as string[] };
}

/**
 * The key as the work item's base branch holds it, as git resolves that name
 * in the worktree (`hotfix-prefix.ts#fileAtName`, one git process): `none`
 * for a work item with no base branch, for a base git cannot resolve and for
 * a base that holds no `config.json`; a folder or a link there reads as a
 * file that does not parse; and `failed`, with git's first line, where git
 * fails to read it.
 */
export async function baseCommittedEnv(worktree: string, baseBranch: string | null): Promise<CommittedEnv> {
  if (baseBranch === null) return { is: "none" };
  let read: Awaited<ReturnType<typeof fileAtName>>;
  try {
    read = await fileAtName(worktree, baseBranch, CONFIG_FILE);
  } catch (error) {
    return { is: "failed", says: `git could not read \`${CONFIG_FILE}\` at the base branch, and said "${error instanceof Error ? error.message : String(error)}"` };
  }
  return read === null ? { is: "none" } : committedEnv(read.text);
}

/** Why a push of Owlery's sends nothing, as a sentence of its own: the branch commits the `.env` files given, which the key does not name as the base holds it, each named, and, where the key's value did not read, why it named no file. */
export function envSentSays(paths: readonly string[], unread: string | null): string {
  const named = paths.map((path) => `\`${path}\``).join(", ");
  return `The branch commits ${named}, and Owlery sends no \`.env\` file that \`${ENV_KEY}\` of \`${CONFIG_FILE}\` at the base branch does not name as one the repository commits on purpose.${unread === null ? "" : ` That key names no file: ${unread}.`}`;
}

/** What a push of a branch would send that Owlery refuses: the paths git ignores, the `.env` files the base's key does not name that git does not ignore, and why the key did not read, or git's words where git failed to read it, where such a file stands. */
export interface Unsent {
  ignored: string[];
  env: string[];
  unread: string | null;
}

/**
 * The paths that the commits of `from..to` add or change
 * (`commit-reads.ts#sentPaths`) that Owlery sends none of: each one the
 * repository's ignore rules ignore, as `git check-ignore --no-index --stdin`
 * names them, whether or not a commit tracks them and whether or not the key
 * names them, with the rules as the worktree holds them, so a branch that
 * also removes the rule that ignores a path sends that path; and each other
 * `.env` file that `Committed env files` does not name as the base branch
 * holds it (`baseCommittedEnv`), which is read only where such a file
 * stands, and which names none where git fails to read it. It throws git's
 * words where a name is no commit, and where `git check-ignore` fails other
 * than by naming no path.
 */
export async function unsentPaths(worktree: string, from: string, to: string, baseBranch: string | null): Promise<Unsent> {
  const sent = await sentPaths(worktree, from, to);
  const ignored = await ignoredAmong(worktree, sent);
  const ignoredSet = new Set(ignored);
  const env = sent.filter((path) => isEnvFile(path) && !ignoredSet.has(path));
  if (env.length === 0) return { ignored, env, unread: null };
  const read = await baseCommittedEnv(worktree, baseBranch);
  const named = new Set(read.is === "named" ? read.paths : []);
  const refused = env.filter((path) => !named.has(path));
  // A value that does not read, and a read git failed, name no file, so `refused` is the whole of `env` there.
  return { ignored, env: refused, unread: read.is === "unread" || read.is === "failed" ? read.says : null };
}

/** What a stage's mark reads of its worktree before its session and after it: the commit its head names and the hash of each `.env` file it holds (`commit-reads.ts#envFileHashes`). */
export interface EnvAround {
  head: string;
  hashes: ReadonlyMap<string, string>;
}

/** The worktree's head and its `.env` files' hashes, as a stage's mark reads them. It throws git's words where git cannot say. */
export async function envAround(worktree: string): Promise<EnvAround> {
  return { head: await worktreeHead(worktree), hashes: await envFileHashes(worktree) };
}

/**
 * The `.env` files a stage edited that Owlery marks, in the order of their
 * paths, from the reads before its session and after it: each file whose
 * hash moved, made, changed or removed (`chain/says.ts#envEdits`), and each
 * file a commit of the stage, `before.head..after.head`, adds or changes
 * (`commit-reads.ts#sentPaths`), made where the worktree held none before
 * the stage, as for a file a later commit of the stage removed, and
 * committed where it held it unchanged. A file `Committed env files` names
 * as the base branch holds it (`baseCommittedEnv`, read only where a file
 * git does not ignore stands among them) is left out, unless git ignores
 * it. A stage whose head did not move and whose hashes did not move asks
 * git nothing more. Each file stands where a commit of the stage carries it, otherwise
 * where git ignores it, otherwise nowhere (`chain/says.ts#EnvCarried`). It
 * throws git's words where git cannot say.
 */
export async function stageEnvEdits(worktree: string, before: EnvAround, after: EnvAround, baseBranch: string | null): Promise<EnvEdit[]> {
  const committed = before.head === after.head ? [] : (await sentPaths(worktree, before.head, after.head)).filter(isEnvFile);
  const moved = envEdits(before.hashes, after.hashes);
  const hashed = new Set(moved.map(({ path }) => path));
  const edits: { path: string; is: EnvEditIs }[] = [...moved, ...committed.filter((path) => !hashed.has(path)).map((path) => ({ path, is: before.hashes.has(path) ? ("committed" as const) : ("made" as const) }))];
  if (edits.length === 0) return [];
  const ignored = new Set(await ignoredAmong(worktree, edits.map(({ path }) => path)));
  const read: CommittedEnv = edits.some(({ path }) => !ignored.has(path)) ? await baseCommittedEnv(worktree, baseBranch) : { is: "none" };
  const named = new Set(read.is === "named" ? read.paths : []);
  const carriedSet = new Set(committed);
  return edits
    .filter(({ path }) => ignored.has(path) || !named.has(path))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
    .map(({ path, is }) => ({ path, is, carried: carriedSet.has(path) ? "commit" : ignored.has(path) ? "ignored" : "none" }));
}
