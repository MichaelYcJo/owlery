// The one rule by which a record names no folder of the person's machine
// (#2163, `frame/design.md` H5): each spelling of a folder Owlery knows gives
// way to a name that says what the folder is and not whose. A home folder's
// name is usually the person's account name, and a record is committed and
// pushed, where a later commit takes nothing out of the history.
//
// The module decides on a text alone. It reads the disk for where the folders
// stand (`machineFolders`), starts no git and no program, and writes nothing,
// so a program of its own can carry the rule. Which files of a commit it is
// asked about is `respelled-records.ts`'s.
//
// What it does not see: a folder spelled another way than a path is, such as
// in letters of another case or with each `/` escaped; a folder Owlery does
// not know, such as one on another disk; and the name of a file.
import { readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";

/** The names that stand for a folder Owlery keeps outside the home: the variable that sets each. */
export const WORKTREES_NAME = "$OWLERY_WORKTREES";
export const RUN_NAME = "$OWLERY_RUN_DIR";
/** What stands for the home, and for the home in the form in which Claude Code names a project's folder. */
export const HOME_NAME = "~";
export const HOME_PROJECT_NAME = "-home";

/** The folders a record does not name, each by a full path, or null where Owlery knows none. */
export interface MachineFolders {
  /** The top of the worktree the record stands in, and of the repository's main checkout. A path in either is written from the repository's top. */
  worktree: string | null;
  main: string | null;
  worktrees: string | null;
  run: string | null;
  home: string | null;
}

/** A text as a record holds it. */
export type Respell = (text: string) => string;

/** The folder with every link resolved, or as given where it does not stand. */
function real(folder: string): string {
  try {
    return realpathSync(folder);
  } catch {
    return folder;
  }
}

/** The text of a file, or null where none reads. */
function textOf(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

/** The top of the checkout a folder stands in and of its repository's main checkout, by the `.git` git itself goes by: a folder in the main checkout, and a file that names a git directory in a linked worktree. The main checkout is null where that directory's shared one is no folder's `.git`, as a bare repository's is not. */
function checkoutsOf(folder: string): Pick<MachineFolders, "worktree" | "main"> {
  for (let at = resolve(folder); ; at = dirname(at)) {
    const named = /^gitdir: (.*?)[\r\n]*$/su.exec(textOf(join(at, ".git")) ?? "")?.[1];
    if (named !== undefined) {
      const own = resolve(at, named);
      const shared = resolve(own, textOf(join(own, "commondir"))?.replace(/[\r\n]+$/u, "") ?? ".");
      return { worktree: at, main: basename(shared) === ".git" ? dirname(shared) : null };
    }
    if (textOf(join(at, ".git", "HEAD")) !== null) return { worktree: at, main: at };
    if (dirname(at) === at) return { worktree: null, main: null };
  }
}

/**
 * The folders of the machine as a process with the environment `env` knows
 * them, for a record of the checkout `folder` stands in. Owlery's own two are
 * those the environment names: the daemon and a pane of it hold the run folder
 * in `OWLERY_RUN_DIR`, and a pane also by the launcher in `OWLERY_CHAIN`, as
 * `chain-command-here.ts` reads it. The folder of worktrees that no variable
 * names stands in the home.
 */
export function machineFolders(folder: string, env: NodeJS.ProcessEnv = process.env): MachineFolders {
  return {
    ...checkoutsOf(folder),
    worktrees: env.OWLERY_WORKTREES || null,
    run: env.OWLERY_RUN_DIR || (env.OWLERY_CHAIN ? dirname(env.OWLERY_CHAIN) : null),
    home: env.HOME || homedir(),
  };
}

const escaped = (text: string): string => text.replace(/[\\^$.*+?()[\]{}|]/gu, "\\$&");

/** The signs a file's name goes on with. Others, such as a comma or a colon, can stand in a name too, and end a folder here: a record then names less of the machine, and not more. */
const NAMED = String.raw`\p{L}\p{N}\p{M}_@+~\-`;
/** Where a folder ends: the text goes on with no sign of `NAMED`, and with no dots that one of them or a `/` follows. */
const ENDS = `(?![${NAMED}]|\\.+[${NAMED}/])`;
/** What follows a checkout's folder where a path inside it goes on. */
const GOES_ON = "(?:/+(?=[^\\s/`'\"),;:\\]}>]))?";

/** One spelling of a folder, with what stands for it, or null for a checkout, whose paths are written from its top. */
interface Spelling {
  folder: string;
  as: string | null;
}

/** Every spelling of the folders, as given and with every link resolved, the longest first. */
function spellings({ worktree, main, worktrees, run, home }: MachineFolders): Spelling[] {
  const found = new Map<string, string | null>();
  const add = (folder: string | null, as: string | null): void => {
    if (folder === null) return;
    // The disk's own top is no folder of the person's.
    for (const each of [resolve(folder), real(resolve(folder))]) if (each !== "/" && !found.has(each)) found.set(each, as);
  };
  const inHome = (folder: string): boolean => home !== null && `${real(resolve(folder))}/`.startsWith(`${real(resolve(home))}/`);
  add(worktree, null);
  add(main, null);
  if (worktrees !== null && !inHome(worktrees)) add(worktrees, WORKTREES_NAME);
  if (run !== null && !inHome(run)) add(run, RUN_NAME);
  add(home, HOME_NAME);
  return [...found].map(([folder, as]) => ({ folder, as })).sort((a, b) => b.folder.length - a.folder.length);
}

/** The home's spellings as Claude Code names a project's folder by them: none of a home at the disk's top, such as `/root`, which names no person and whose name there reads as an option of a command. */
const projectsOf = (each: readonly Spelling[]): string[] => [...new Set(each.filter(({ folder, as }) => as === HOME_NAME && folder.lastIndexOf("/") > 0).map(({ folder }) => folder.replace(/[^A-Za-z0-9]/gu, "-")))].sort((a, b) => b.length - a.length);

/** What finds one spelling. A folder at the disk's top has one short name, which a longer path such as `src/app` can hold, so it is met only where a path opens. */
function found({ folder, as }: Spelling): string {
  const opens = folder.lastIndexOf("/") === 0 ? `(?<![${NAMED}.])` : "";
  return `${opens}${escaped(folder)}${ENDS}${as === null ? GOES_ON : ""}`;
}

/**
 * The rule for the folders given: each spelling of one, wherever it stands in
 * a text, gives way, the longest first. The worktree and the main checkout give
 * way to the path from the repository's top, or to `.` for the folder itself,
 * and each other folder to its name above. A folder is met where the text goes
 * on with `/`, ends, or goes on with a sign that no name of a file goes on with
 * (`NAMED`), so a path that only begins like one stays. The home's name in the
 * form Claude Code gives a project's folder, each sign but a letter or a digit
 * written `-`, goes on with a `-` in the place of a `/`. A text the rule gave
 * is one it leaves as it is.
 */
export function respelling(folders: MachineFolders): Respell {
  const each = spellings(folders);
  const as = new Map(each.map((spelling) => [spelling.folder, spelling.as]));
  const projects = projectsOf(each);
  const parts = [...each.map((spelling) => `(?:${found(spelling)})`), ...projects.map((name) => `(?<![A-Za-z0-9])${escaped(name)}(?![A-Za-z0-9])`)];
  if (parts.length === 0) return (text) => text;
  const pattern = new RegExp(parts.join("|"), "gu");
  const once = (text: string): string =>
    text.replace(pattern, (met) => {
      if (projects.includes(met)) return HOME_PROJECT_NAME;
      const folder = met.replace(/\/+$/u, "");
      return as.get(folder) ?? (folder === met ? "." : "");
    });
  return (text) => {
    // What is left of a path can close up into another spelling. Each pass takes a sign out of the text, so the passes end.
    let [was, is] = [text, once(text)];
    while (is !== was) [was, is] = [is, once(is)];
    return is;
  };
}

/** The text of the bytes, a byte order mark kept as its first character, or null where they are no text: not UTF-8, or with a null byte. */
export function textOfBytes(bytes: Buffer): string | null {
  if (bytes.includes(0)) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The rule for a record of the checkout `folder` stands in, by `machineFolders`. */
export const recordRespelling = (folder: string, env?: NodeJS.ProcessEnv): Respell => respelling(machineFolders(folder, env));

/** The fixed texts one of which stands in each text the rule changes, for a search that reads many files at once. */
export function searchedFor(folders: MachineFolders): string[] {
  const each = spellings(folders);
  return [...each.map(({ folder }) => folder), ...projectsOf(each)];
}

/**
 * A record's text by the rule, but for each line that `stood`, the text a
 * commit holds already, holds too. Such a line is published, so a change of it
 * hides nothing, and it can be one a verdict stands on: a commit that changes a
 * line of `decisions.md` beside a mark makes the inspection lapse
 * (`left-steps.ts`).
 */
export function respelledOver(text: string, stood: string | null, respell: Respell): string {
  const changed = respell(text);
  if (changed === text || stood === null) return changed;
  const held = new Set(stood.split(/\r?\n/u));
  return text.replace(/[^\n]+/gu, (line) => (held.has(line.replace(/\r$/u, "")) ? line : respell(line)));
}
