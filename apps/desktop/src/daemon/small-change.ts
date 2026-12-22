// The `Small change` key of a records root's `config.json` and the count of
// the commits after a commit, as the pull request check counts them
// (`pr-check/lib/small_change.py`, which `test/small-change.test.ts` holds
// this reader to): the key's grammar, and the one reader of the commits
// whose paths and lines git counts. The order reads the answer to know
// whether a fix pass is small by count (`docs/aicd.md` *The inspection and
// its check*), and the judgment of a route is told it of the branch's build
// (`stages-before-build.ts#routeStage`). It writes nothing, and git is the
// parser of the globs: this module holds no glob grammar of its own.
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";
import { repositoryFileText } from "./repository-file";

/** The key of a records root's `config.json` this module reads. */
export const SMALL_CHANGE_KEY = "Small change";
const LINES = "lines";
const TESTS = "tests";
const MEMBERS: readonly string[] = [LINES, TESTS];
/** The bound a key that leaves `lines` out reads. */
export const LINES_DEFAULT = 50;
/** The globs a key that leaves `tests` out reads. */
export const TESTS_DEFAULT: readonly string[] = ["**/tests/**", "**/test/**", "**/__tests__/**"];

/**
 * One reading: the counted `paths` in the order the commits first change
 * them; the `lines` added and deleted in them; whether the commits are
 * `small` by count; the `notices`, each a member the key holds that its
 * grammar does not name; `why` there is no count, or why the commits are
 * not small where a change holds lines git does not count, else null; and
 * the `bound`, the key's `lines`, null where the key will not read.
 */
export interface SmallChange {
  paths: string[];
  lines: number;
  small: boolean;
  notices: string[];
  why: string | null;
  bound: number | null;
}

/** A JSON value as `parseMembers` reads it: an object keeps its members in file order, so a key written twice is seen twice, and a number keeps its lexeme, so a whole number is told from a fraction. */
type Json = { kind: "object"; members: [string, Json][] } | { kind: "array"; items: Json[] } | { kind: "string"; text: string } | { kind: "number"; lexeme: string } | { kind: "bool" } | { kind: "null" };

const WHITESPACE = /[ \t\n\r]/u;
const NUMBER = /-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/uy;
const WHOLE = /^-?(?:0|[1-9][0-9]*)$/u;

/** A JSON text as Python's `json.loads` reads it, the three names it adds to JSON among them, or an error where it does not parse. */
function parseMembers(text: string): Json {
  let at = 0;
  const fail = (): never => {
    throw new Error(`the text is no JSON at character ${String(at)}`);
  };
  const skip = (): void => {
    while (at < text.length && WHITESPACE.test(text[at] ?? "")) at += 1;
  };
  const string = (): string => {
    at += 1;
    let out = "";
    for (;;) {
      const char = text[at];
      if (char === undefined) return fail();
      at += 1;
      if (char === '"') return out;
      if (char < " ") {
        at -= 1;
        return fail();
      }
      if (char !== "\\") {
        out += char;
        continue;
      }
      const escape = text[at];
      at += 1;
      if (escape !== undefined && '"\\/bfnrt'.includes(escape)) out += { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" }[escape] ?? escape;
      else if (escape === "u" && /^[0-9a-fA-F]{4}$/u.test(text.slice(at, at + 4))) {
        out += String.fromCharCode(Number.parseInt(text.slice(at, at + 4), 16));
        at += 4;
      } else return fail();
    }
  };
  const value = (): Json => {
    skip();
    const char = text[at];
    if (char === "{") {
      at += 1;
      const members: [string, Json][] = [];
      skip();
      if (text[at] === "}") {
        at += 1;
        return { kind: "object", members };
      }
      for (;;) {
        skip();
        if (text[at] !== '"') return fail();
        const key = string();
        skip();
        if (text[at] !== ":") return fail();
        at += 1;
        members.push([key, value()]);
        skip();
        const next = text[at];
        at += 1;
        if (next === "}") return { kind: "object", members };
        if (next !== ",") {
          at -= 1;
          return fail();
        }
      }
    }
    if (char === "[") {
      at += 1;
      const items: Json[] = [];
      skip();
      if (text[at] === "]") {
        at += 1;
        return { kind: "array", items };
      }
      for (;;) {
        items.push(value());
        skip();
        const next = text[at];
        at += 1;
        if (next === "]") return { kind: "array", items };
        if (next !== ",") {
          at -= 1;
          return fail();
        }
      }
    }
    if (char === '"') return { kind: "string", text: string() };
    for (const [word, kind] of [["true", "bool"], ["false", "bool"], ["null", "null"]] as const) {
      if (text.startsWith(word, at)) {
        at += word.length;
        return { kind };
      }
    }
    // Python reads these three names, each as a number that is no whole one.
    for (const word of ["NaN", "Infinity", "-Infinity"]) {
      if (text.startsWith(word, at)) {
        at += word.length;
        return { kind: "number", lexeme: `${word}.0` };
      }
    }
    NUMBER.lastIndex = at;
    const found = NUMBER.exec(text);
    if (found === null) return fail();
    at += found[0].length;
    return { kind: "number", lexeme: found[0] };
  };
  const parsed = value();
  skip();
  if (at < text.length) fail();
  return parsed;
}

/** The type of a JSON value as a refusal names it. */
function typeOf(value: Json): string {
  return value.kind === "bool" ? "boolean" : value.kind;
}

/** The sentence for a key written twice. */
const appearsTwice = (name: string, count: number): string => `\`${name}\` appears ${String(count)} times — one value`;

/** The sentence for a key that will not read, with why. */
const willNotRead = (why: string): string => `\`${SMALL_CHANGE_KEY}\` will not read, so no line is counted: ${why}`;

/** The key as written: each member, a member left out at its default. */
interface Key {
  lines: number;
  tests: string[];
}

/** What a config's members hold of `Small change`: the key and its notices, or the sentence for what will not read. */
function declared(members: [string, Json][] | null): { key: Key; notices: string[]; refusal: null } | { key: null; notices: string[]; refusal: string } {
  const values = (members ?? []).filter(([name]) => name === SMALL_CHANGE_KEY).map(([, value]) => value);
  if (values.length === 0) return { key: { lines: LINES_DEFAULT, tests: [...TESTS_DEFAULT] }, notices: [], refusal: null };
  const unreadable = (why: string): { key: null; notices: string[]; refusal: string } => ({ key: null, notices: [], refusal: willNotRead(why) });
  if (values.length > 1) return unreadable(appearsTwice(SMALL_CHANGE_KEY, values.length));
  const value = values[0];
  if (value?.kind !== "object") return unreadable(`its value is a JSON ${value === undefined ? "null" : typeOf(value)}, and it is an object`);
  const counts = new Map<string, number>();
  for (const [name] of value.members) counts.set(name, (counts.get(name) ?? 0) + 1);
  const whys = [...counts].filter(([, count]) => count > 1).map(([name, count]) => appearsTwice(name, count));
  const notices = [...counts.keys()].filter((name) => !MEMBERS.includes(name)).map((name) => `not read: \`${SMALL_CHANGE_KEY}\` holds \`${name}\`, a member its grammar does not name`);
  const named = (name: string): Json | undefined => value.members.find(([member]) => member === name)?.[1];
  const lines = named(LINES);
  let bound = LINES_DEFAULT;
  if (lines !== undefined) {
    if (lines.kind !== "number" || !WHOLE.test(lines.lexeme) || lines.lexeme.startsWith("-") || lines.lexeme === "0") whys.push(`\`${LINES}\` is not a whole number of 1 or more`);
    else bound = Number(lines.lexeme);
  }
  const tests = named(TESTS);
  let globs: string[] = [...TESTS_DEFAULT];
  if (tests !== undefined) {
    if (tests.kind !== "array") {
      whys.push(`\`${TESTS}\` is not an array of strings`);
      globs = [];
    } else {
      globs = [];
      for (const item of tests.items) {
        if (item.kind !== "string" || item.text === "") whys.push(`an entry of \`${TESTS}\` is not a string of one character or more`);
        else globs.push(item.text);
      }
    }
  }
  if (whys.length > 0) return unreadable(whys.join("; "));
  return { key: { lines: bound, tests: globs }, notices, refusal: null };
}

/** The refusal-free members of the config in `home`, null where no `config.json` stands there, or the sentence for one that will not read. */
function configMembers(home: string | null): { members: [string, Json][] | null; refusal: string | null } {
  if (home === null) return { members: null, refusal: null };
  const path = join(home, "config.json");
  let text: string | null;
  try {
    text = repositoryFileText(path, "followed");
  } catch (error) {
    return { members: null, refusal: `${path} is there and cannot be read (${(error as Error).message})` };
  }
  if (text === null) {
    // A name that stands but will not open, a link to nowhere, is a file that will not read.
    try {
      lstatSync(path);
    } catch {
      return { members: null, refusal: null };
    }
    return { members: null, refusal: `${path} is there and cannot be read` };
  }
  return membersOf(text, path);
}

/** The members of a config's text, which `path` names in a refusal, or the sentence for one that will not read. */
function membersOf(text: string, path: string): { members: [string, Json][] | null; refusal: string | null } {
  try {
    const parsed = parseMembers(text.replace(/^\uFEFF/u, ""));
    if (parsed.kind !== "object") return { members: null, refusal: `${path} holds a JSON ${typeOf(parsed)} where the config is one object of keys` };
    return { members: parsed.members, refusal: null };
  } catch (error) {
    return { members: null, refusal: `${path} does not parse as JSON (${(error as Error).message})` };
  }
}

/** Runs git in a worktree: what it printed, or null where it exited with an error. */
async function printed(worktree: string, args: string[]): Promise<string | null> {
  try {
    return await git(worktree, args, BRANCH_OUTPUT_BYTES);
  } catch {
    return null;
  }
}

const none = (notices: string[], why: string, bound: number | null): SmallChange => ({ paths: [], lines: 0, small: false, notices, why, bound });

/**
 * The reading of the commits `worktree`'s HEAD holds that neither `commit`
 * nor `base` holds, merge commits left out, for the `Small change` key of
 * the `config.json` in the folder `home` (null where the repository has no
 * records root) and the work item whose directory from the top of the
 * repository is `item`. Each commit is read by git's `--numstat` alone, no
 * rename followed, with the work item's directory and each glob of `tests`
 * left out under git's `glob` magic, so neither is counted. The commits are
 * small where the counted paths number one or none and their lines are fewer
 * than `lines`; they are not where a counted path holds a change whose lines
 * git does not count, as a binary file's, or where the key will not read, a
 * glob git refuses or git does not list the commits, and then `why` says it.
 */
export async function readSmallChange(worktree: string, home: string | null, item: string, commit: string, base: string): Promise<SmallChange> {
  return counted(worktree, "HEAD", configMembers(home), item, commit, base);
}

/**
 * The reading `readSmallChange` gives, of the commits the commit `head`
 * holds that neither `commit` nor `base` holds, for the key as `head` holds
 * the file `config`, a path from the worktree's top, whose absence reads
 * the defaults. So the order reads the count from the branch's head and its
 * committed config alone, whatever the worktree's checkout holds
 * (`chain/standing.ts#standingOf`).
 */
export async function smallChangeAt(worktree: string, head: string, config: string, item: string, commit: string, base: string): Promise<SmallChange> {
  return counted(worktree, head, await membersAt(worktree, head, config), item, commit, base);
}

/** The bound of a small change with no commit counted: the key's `lines`, or its default, and `why` null; or `lines` null and `why` the key will not read, which leaves no commits small by count. */
export type SmallChangeBound = { lines: number; why: null } | { lines: null; why: string };

/** The bound of the key as the commit `head` holds the file `config`, read as `smallChangeAt` reads it. The weighing of a round's `should` findings names it (`chain/should-weighing.ts#weighingPrompt`). */
export async function smallChangeBoundAt(worktree: string, head: string, config: string): Promise<SmallChangeBound> {
  const { members, refusal: unread } = await membersAt(worktree, head, config);
  if (unread !== null) return { lines: null, why: willNotRead(unread) };
  const { key, refusal } = declared(members);
  return key === null ? { lines: null, why: refusal } : { lines: key.lines, why: null };
}

/** The members of the config file `config` as the commit `head` holds it, null where it holds none, or the sentence for one that will not read. */
async function membersAt(worktree: string, head: string, config: string): Promise<{ members: [string, Json][] | null; refusal: string | null }> {
  const text = await printed(worktree, ["show", `${head}:${config}`]);
  if (text !== null) return membersOf(text, config);
  // A file the head holds that git will not print, as one past the output's bound, is a file that will not read, and never the defaults.
  const stands = (await printed(worktree, ["cat-file", "-e", `${head}:${config}`])) !== null;
  return { members: null, refusal: stands ? `${config} at ${head.slice(0, 7)} is there and cannot be read` : null };
}

/** The count of the commits `head` holds that neither `commit` nor `base` holds, under the config's members as read. */
async function counted(worktree: string, head: string, config: { members: [string, Json][] | null; refusal: string | null }, item: string, commit: string, base: string): Promise<SmallChange> {
  const { members, refusal: unread } = config;
  if (unread !== null) return none([], willNotRead(unread), null);
  const { key, notices, refusal } = declared(members);
  if (key === null) return none(notices, refusal, null);
  const listed = await printed(worktree, ["rev-list", "--reverse", "--no-merges", head, `^${commit}`, `^${base}`]);
  if (listed === null) return none(notices, `git does not list the commits after \`${commit}\` (git exited with an error), so no line is counted`, key.lines);
  const leftOut = [`:(exclude,literal)${item}`, ...key.tests.map((glob) => `:(exclude,glob)${glob}`)];
  const paths: string[] = [];
  let total = 0;
  let uncounted: string | null = null;
  for (const later of listed.split(/\s+/u).filter((word) => word !== "")) {
    const done = await printed(worktree, ["diff-tree", "--no-commit-id", "--numstat", "-z", "-r", "--root", "--no-renames", later, "--", ".", ...leftOut]);
    if (done === null) return none(notices, `\`${SMALL_CHANGE_KEY}\` will not read, so no line is counted: git does not read the globs of \`${TESTS}\` as pathspecs (git exited with an error)`, key.lines);
    for (const entry of done.split("\0")) {
      if (entry === "") continue;
      const [added = "", deleted = "", ...rest] = entry.split("\t");
      const path = rest.join("\t");
      if (!paths.includes(path)) paths.push(path);
      if (added === "-" || deleted === "-") uncounted = uncounted ?? path;
      else total += Number(added) + Number(deleted);
    }
  }
  const why = uncounted === null ? null : `\`${uncounted}\` holds a change whose lines git does not count, as a binary file's, so the commits are not small by count`;
  return { paths, lines: total, small: uncounted === null && paths.length <= 1 && total < key.lines, notices, why, bound: key.lines };
}
