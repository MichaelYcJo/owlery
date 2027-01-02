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
// not know, such as one on another disk; a known folder whose path a longer
// one holds, such as a copy of the home on another disk; and the name of a
// file.
import { readFileSync, realpathSync } from "node:fs";
import { homedir, userInfo } from "node:os";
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
  /** The home the system holds for the account, which `HOME` need not name. */
  account: string | null;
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

/** The home the system holds for the account the process runs as, or null where it holds none. */
function accountHome(): string | null {
  try {
    return userInfo().homedir;
  } catch {
    return null;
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
    account: accountHome(),
  };
}

const escaped = (text: string): string => text.replace(/[\\^$.*+?()[\]{}|]/gu, "\\$&");

/** The signs a file's name goes on with. Others, such as a comma or a colon, can stand in a name too, and end a folder here: a record then names less of the machine, and not more. */
const NAMED = String.raw`\p{L}\p{N}\p{M}_@+~\-`;
/** The letters of a script other than the Latin one. */
const OTHER = String.raw`[^\p{Script=Latin}\P{L}]`;
/** The signs of a name that are no letter and no digit: alone they close Markdown's emphasis, or are a sentence's own, as in `->`. */
const SIGNS = String.raw`[_@+~.\-]`;
/**
 * Where a folder ends that gives way to a name, the home among them: its own
 * name goes on neither with a letter of the Latin script, a digit or a mark,
 * nor with `SIGNS` that one of these or a `/` follows. A letter of another
 * script ends it, since a sentence in Korean or Japanese puts a word right
 * after a name, as in `/Users/ada에`. So a folder beside the home whose name
 * goes on in such a letter is written `~` with the rest of its name, which
 * names a folder that does not stand and not the person.
 */
const ENDS = `(?!${SIGNS}*[\\p{Script=Latin}\\p{Nd}\\p{M}]|${SIGNS}+/)`;
/** Where a checkout ends: its name goes on with no sign of `NAMED`, and with no dots that one of them or a `/` follows. So a folder beside it, such as `app백업`, is not read as a path of the repository. A word right after the checkout is taken for such a name too, and what then names the person, the home above it, gives way all the same. */
const CHECKOUT_ENDS = `(?![${NAMED}]|\\.+[${NAMED}/])`;
/** The part of an address that stands before a path of this machine. */
const ADDRESS = "(?:file://[A-Za-z0-9][A-Za-z0-9.-]*|://(?:file|localhost)|/@fs)";
/**
 * What stands before a folder where its path begins, and not a longer one that
 * holds it, such as `test/fixtures/Users/ada`. A longer path has a name there,
 * and a name has two letters or digits, or a `.`, or more of the path before
 * it. So a path begins after signs with one letter or digit at most, whatever
 * put them there: an option's `-I`, a diff's `+`, Markdown's `_` and git's `a`
 * of a side, which `side` is for. It begins too after what stands for no text:
 * a sign that `\` or `%` and its letter or number spell, and a terminal's
 * colour. And it begins after `ADDRESS`, as `/@fs` of a web development server is.
 * Right after a word that ends in a letter of another script than the Latin one
 * it begins as well, since a sentence in Japanese puts no space there. `side`
 * is for that word too.
 *
 * What it leaves, since each reads like a name: a folder right after a word in
 * Latin letters or an option of more letters, and one in an address of another
 * form. What it takes with the rest is a folder of one letter, or of a name in
 * another script with no `/` before it, that holds the whole path.
 */
const begins = (side: boolean): string => `(?:(?<![${NAMED}.]/*)|(?<![${NAMED}./])(?:[-+@_]${side ? "*" : "+"}[\\p{L}\\p{N}]?|~~)|${side ? `(?<!/|${OTHER})${OTHER}+|` : ""}[\\\\%](?:[a-z]|[ux]?[0-9A-Fa-f]{2,4})|\\[[0-9;]*[A-Za-z]|${ADDRESS}/*)`;
/** Where a path's own `/` parts it from what stands before, which a path from the repository's top then keeps: git's letter of a side, and an address. */
const PARTED = new RegExp(`(?<=(?<![${NAMED}./\\\\%]|\\u001b\\[)[\\p{Script=Latin}\\p{N}]|${ADDRESS})`, "uy");
/** What follows a checkout's folder where a path inside it goes on. */
const GOES_ON = "(?:/+(?=[^\\s/`'\",;:>\\p{Pe}\\p{Pf}、。·…]))?";

/** One spelling of a folder, with what stands for it, or null for a checkout, whose paths are written from its top. */
interface Spelling {
  folder: string;
  as: string | null;
}

/** Where macOS shows the disk of the homes a second time. */
const DATA_DISK = "/System/Volumes/Data";

/** Every spelling of the folders, as given and with every link resolved, each below `DATA_DISK` too, the longest first. */
function spellings({ worktree, main, worktrees, run, home, account }: MachineFolders): Spelling[] {
  const found = new Map<string, string | null>();
  const add = (folder: string | null, as: string | null): void => {
    if (folder === null) return;
    // The disk's own top is no folder of the person's.
    for (const each of [resolve(folder), real(resolve(folder))]) if (each !== "/") for (const at of [each, `${DATA_DISK}${each}`]) if (!found.has(at)) found.set(at, as);
  };
  const inHome = (folder: string): boolean => [home, account].some((each) => each !== null && `${real(resolve(folder))}/`.startsWith(`${real(resolve(each))}/`));
  add(worktree, null);
  add(main, null);
  if (worktrees !== null && !inHome(worktrees)) add(worktrees, WORKTREES_NAME);
  if (run !== null && !inHome(run)) add(run, RUN_NAME);
  add(home, HOME_NAME);
  add(account, HOME_NAME);
  return [...found].map(([folder, as]) => ({ folder, as })).sort((a, b) => b.folder.length - a.folder.length);
}

/** The home's spellings as Claude Code names a project's folder by them: none of a home at the disk's top, such as `/root`, which names no person and whose name there reads as an option of a command. */
const projectsOf = (each: readonly Spelling[]): string[] => [...new Set(each.filter(({ folder, as }) => as === HOME_NAME && folder.lastIndexOf("/") > 0).map(({ folder }) => folder.replace(/[^A-Za-z0-9]/gu, "-")))].sort((a, b) => b.length - a.length);

/** What finds one spelling, where a path begins with it. A folder at the disk's top has one short name, which git's letter of a side or a folder's name can stand before in a path of the repository, such as `a/app/page.ts`. What stands before it is read once the folder's own text is met, so a text is walked once however it is made. */
function found({ folder, as }: Spelling): string {
  const text = escaped(folder);
  return `${text}(?<=${begins(folder.lastIndexOf("/") > 0)}${text})${as === null ? `${CHECKOUT_ENDS}${GOES_ON}` : ENDS}`;
}

/**
 * The rule for the folders given: each spelling of one, wherever it stands in
 * a text, gives way, the longest first. The worktree and the main checkout give
 * way to the path from the repository's top, or to `.` for the folder itself,
 * and each other folder to its name above. A folder is met where a path begins
 * with it (`begins`) and its name goes on no further (`ENDS`,
 * `CHECKOUT_ENDS`), so a path that only begins like one stays, and so does one that
 * holds a folder's path further in. The home's name in the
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
  const once = (text: string, top: "" | "./"): string =>
    text.replace(pattern, (met, at: number) => {
      if (projects.includes(met)) return HOME_PROJECT_NAME;
      const folder = met.replace(/\/+$/u, "");
      const name = as.get(folder);
      if (name) return name;
      PARTED.lastIndex = at;
      return `${PARTED.test(text) ? "/" : ""}${folder === met ? "." : top}`;
    });
  return (text) => {
    const is = once(text, "");
    // What is left of a path can close up into another spelling, and that one into a next. Written from `./` no path closes up, so the text is walked three times at most.
    return is === text || once(is, "") === is ? is : once(text, "./");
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

/** The fixed texts one of which stands in each text the rule changes, none of them in another, for a search that reads many files at once. */
export function searchedFor(folders: MachineFolders): string[] {
  const each = spellings(folders);
  const texts = [...each.map(({ folder }) => folder), ...projectsOf(each)];
  return texts.filter((text) => !texts.some((other) => other !== text && text.includes(other)));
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
