// Where a program that git's configuration names runs, at a git Owlery starts
// in a linked worktree, in a repository inside one, or for the making of one
// (#314). A role session writes such a worktree, and git starts the program at
// its top: a script of the tree runs as a stage left it, and so does a file of
// the tree that a program from elsewhere loads by its working folder, as
// `python3 -m <module>` does. No list says which files a program loads, and no
// session writes the main checkout. So the program is neither read nor judged:
// it starts in the main checkout, where a relative path is that checkout's.
//
// - `filter.<driver>.clean`, `smudge` and `process` start there, and their
//   failure fails git whether or not the driver is marked `required`: git
//   would otherwise take the content unchanged and say nothing. Where the
//   configuration names one direction of a driver alone, the other is given a
//   program that changes nothing, since git fails a `required` driver at a
//   direction it has no program for.
// - `gpg.program`, `gpg.<format>.program` and `gpg.ssh.defaultKeyCommand` start
//   there too. Git starts the first two with no shell, by a path alone, so what
//   it starts is a script of Owlery's own (`starterOf`), which goes to the
//   main checkout and hands the program all it was given.
// - A command of `core.fsmonitor` does not start: it would answer for the main
//   checkout's files. Git's own monitor stays as the person set it.
// - The cleaning git starts by itself is off where `gc.recentObjectsHook` is
//   set, which that cleaning would run.
//
// A command that names a linked worktree of the repository by its full path is
// given the main checkout's path in its place, since an installer that ran in a
// worktree writes such a path. A path that reaches a worktree in another way,
// through a link or by `..`, is not known here.
//
// The settings stand over each file of the configuration through git's
// environment, as the hooks' do. `git-hooks.ts` reads the configuration once
// for both, gives this module what it lists, and hands git the two answers. A
// text conversion of a diff is turned off by an option (`git-past-settings.ts`).
// A program that merges a file, and one that reaches a remote, still start in
// the worktree.
import { chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commandAt } from "./submodule-pointers";
import { partialOf } from "./whole-file";

/** One setting of a configuration as git lists it: its key, and its value, null where the configuration writes the key alone. */
export type Setting = readonly [key: string, value: string | null];

/** The keys `startedElsewhere` reads, as git lists them: the section and the name in lower case. */
const READS = /^(?:filter\..*\.(?:clean|smudge|process|required)|gpg\.(?:.*\.)?program|gpg\.ssh\.defaultkeycommand|core\.fsmonitor|gc\.recentobjectshook)$/su;

/** Whether a setting of the key says anything of the programs git starts. */
export const ofProgram = (key: string): boolean => READS.test(key);

/** Where the programs of one git start: the main checkout, or `/` where none is known, and each linked worktree of the repository, by its full path. */
export interface ProgramPlace {
  main: string;
  worktrees: readonly string[];
}

/** What git is given so that its programs start in the main checkout: the settings, and the variables the script of `starterOf` reads. */
export interface Elsewhere {
  settings: [key: string, value: string][];
  variables: Record<string, string>;
}

/** A text as one word of `sh`. */
const quoted = (text: string): string => `'${text.replaceAll("'", "'\\''")}'`;

/** One letter of a command as `sh` reads it: the letter, where its spelling stands in the command, the quote it stands in, and whether it is spelt as itself. */
interface Letter {
  is: string;
  from: number;
  to: number;
  quote: "" | "'" | '"';
  plain: boolean;
}

/** The letters of a command, without the marks that quote them. With `percent`, git writes a `%%` as one `%` before the shell reads it. */
function lettersOf(command: string, percent: boolean): Letter[] {
  const letters: Letter[] = [];
  let quote: Letter["quote"] = "";
  for (let at = 0; at < command.length; ) {
    const is = command[at] ?? "";
    const next = command[at + 1];
    if (is === "\\" && quote !== "'" && next !== undefined && (quote === "" || '$`"\\'.includes(next))) {
      letters.push({ is: next, from: at, to: at + 2, quote, plain: false });
      at += 2;
    } else if (quote === "" ? is === "'" || is === '"' : is === quote) {
      quote = quote === "" ? (is as "'" | '"') : "";
      at += 1;
    } else {
      const to = at + (percent && is === "%" && next === "%" ? 2 : 1);
      letters.push({ is, from: at, to, quote, plain: true });
      at = to;
    }
  }
  return letters;
}

/** What stands between two words of a command, or between a word's parts, as in `PYTHONPATH=<path>:<path>`. */
const PARTS = /[\s=:,;|&()<>'"`]/u;

/** A path written into a command inside the quote it is to stand in. */
function writtenIn(quote: Letter["quote"], path: string): string {
  if (quote === "'") return path.replaceAll("'", "'\\''");
  if (quote === '"') return path.replace(/[\\"$`]/gu, "\\$&");
  return /^[\w./@+:,-]+$/u.test(path) ? path : quoted(path);
}

/** The spellings of a folder a command can hold, each with whether a letter spelt there gives the folder: the full path, and the forms of the person's home that a shell reads. */
function spellingsOf(folder: string, home: string | undefined): [spelt: string, holds: (letter: Letter, first: boolean) => boolean][] {
  const below = home !== undefined && home !== "" && folder.startsWith(`${home}/`) ? folder.slice(home.length) : null;
  const variable = (letter: Letter): boolean => letter.plain && letter.quote !== "'";
  return [
    [folder, () => true],
    ...(below === null ? [] : ([[`~${below}`, (letter, first) => letter.plain && letter.quote === "" && first], [`$HOME${below}`, variable], [`\${HOME}${below}`, variable]] as [string, (letter: Letter, first: boolean) => boolean][])),
  ];
}

/** A command with the main checkout's path wherever it names a linked worktree of the repository, or a place in one, by its full path. */
function moved(command: string, place: ProgramPlace, home: string | undefined, percent = false): string {
  // The longest first, so a worktree that stands inside another is taken as itself.
  const spellings = [...place.worktrees].sort((a, b) => b.length - a.length).flatMap((worktree) => spellingsOf(worktree, home));
  const letters = lettersOf(command, percent);
  const text = letters.map(({ is }) => is).join("");
  const main = percent ? place.main.replaceAll("%", "%%") : place.main;
  let made = "";
  let done = 0;
  for (let at = 0; at < letters.length; at += 1) {
    const first = letters[at] as Letter;
    const hit = spellings.find(([spelt, holds]) => {
      if (!text.startsWith(spelt, at)) return false;
      const after = letters[at + spelt.length];
      if (after !== undefined && after.is !== "/" && (!PARTS.test(after.is) || (!after.plain && after.quote === ""))) return false;
      // What stands before it in the same part of the word: a folder there makes it the end of another path, and `-I` does not.
      let from = at;
      while (from > 0 && !PARTS.test(letters[from - 1]?.is ?? "")) from -= 1;
      const before = text.slice(from, at);
      return holds(first, at === from) && (!before.includes("/") || before === "//");
    });
    if (hit === undefined) continue;
    const last = letters[at + hit[0].length - 1] as Letter;
    // The path stands in the quote its first letter stood in, and the text after it in the quote its last one did.
    made += `${command.slice(done, first.from)}${writtenIn(first.quote, main)}${first.quote === last.quote ? "" : `${first.quote}${last.quote}`}`;
    done = last.to;
    at += hit[0].length - 1;
  }
  return `${made}${command.slice(done)}`;
}

/** Whether git reads a value as true, null where it is no boolean to git. */
function booleanOf(value: string | null): boolean | null {
  if (value === null || /^(?:true|yes|on)$/iu.test(value)) return true;
  if (/^(?:false|no|off|)$/iu.test(value)) return false;
  return /^\s*[-+]?\d+[kmg]?$/iu.test(value) ? !/^\s*[-+]?0+[kmg]?$/iu.test(value) : null;
}

/** The program of a `gpg.program` as a path the main checkout's `sh` starts, or null for a spelling that git alone reads, which names no place of a worktree. */
function programPath(value: string, place: ProgramPlace, home: string | undefined): string | null {
  const own = value.startsWith(":(optional)") ? value.slice(":(optional)".length) : value;
  const path = own.startsWith("~/") && home !== undefined ? join(home, own.slice(2)) : own;
  if (path.startsWith("~") || path.startsWith("%(prefix)/")) return null;
  const inside = [...place.worktrees].sort((a, b) => b.length - a.length).find((worktree) => path.startsWith(`${worktree}/`));
  return inside === undefined ? path : `${place.main}${path.slice(inside.length)}`;
}

/** The formats of a signature git knows, by the name that stands in the setting of the program that makes one. */
const FORMATS = ["openpgp", "x509", "ssh"] as const;

/** Whether one of the settings holds a path, so `startedElsewhere` needs the repository's linked worktrees. */
export const holdsPath = (settings: readonly Setting[]): boolean => settings.some(([, value]) => value?.includes("/") === true);

/** Whether a git with the arguments makes a linked worktree, whose files its programs write. */
export function makesWorktree(args: readonly string[]): boolean {
  const at = commandAt(args);
  return args[at] === "worktree" && args[at + 1] === "add";
}

/**
 * What git is given for the settings `settings`, those of `ofProgram` in the
 * order git lists them, so that each program starts as the head of this file
 * states. `home` is the person's home in git's environment. A configuration
 * that names no program gives nothing, and so does an empty setting, which
 * names none.
 */
export function startedElsewhere(settings: readonly Setting[], place: ProgramPlace, home: string | undefined): Elsewhere {
  const last = new Map(settings);
  const given: Elsewhere = { settings: [], variables: {} };
  const there = (command: string, percent: boolean): string => `cd ${quoted(percent ? place.main.replaceAll("%", "%%") : place.main)} || exit 1; ${moved(command, place, home, percent)}`;

  const drivers = new Set(settings.map(([key]) => /^filter\.(.*)\.[a-z]+$/su.exec(key)?.[1]).filter((driver) => driver !== undefined));
  for (const driver of drivers) {
    const of = (name: string): string | null | undefined => last.get(`filter.${driver}.${name}`);
    const process = of("process");
    const required = of("required");
    // Git asks a driver's `process` in the place of the two others, an empty one among them, which turns the driver off.
    const commands = process === undefined ? (["clean", "smudge"] as const).map((name) => [name, of(name) ?? ""] as const) : [["process", process ?? ""] as const];
    if (commands.every(([, command]) => command === "")) continue;
    const marked = required !== undefined && booleanOf(required) === true;
    // Git writes a path for a `%f` of `clean` and `smudge`, and reads `process` as it stands.
    for (const [name, command] of commands) {
      if (command !== "") given.settings.push([`filter.${driver}.${name}`, there(command, name !== "process")]);
      else if (!marked) given.settings.push([`filter.${driver}.${name}`, "cat"]);
    }
    if (!marked) given.settings.push([`filter.${driver}.required`, "true"]);
  }

  for (const format of FORMATS) {
    // `gpg.program` is the older name of `gpg.openpgp.program`, and the later of the two holds.
    const named = settings.filter(([key]) => key === `gpg.${format}.program` || (format === "openpgp" && key === "gpg.program")).at(-1)?.[1];
    const program = named === undefined || named === null || named === "" ? null : programPath(named, place, home);
    if (program === null) continue;
    given.settings.push([`gpg.${format}.program`, starterOf(format)]);
    Object.assign(given.variables, { [STARTS_AT]: place.main, [variableOf(format)]: program });
  }
  const key = last.get("gpg.ssh.defaultkeycommand") ?? "";
  // Git splits this command into its words itself and starts it with no shell.
  if (key.trim() !== "") given.settings.push(["gpg.ssh.defaultKeyCommand", `sh -c 'cd "$0" && exec "$@"' ${quoted(place.main)} ${moved(key, place, home)}`]);

  if (last.has("core.fsmonitor") && booleanOf(last.get("core.fsmonitor") ?? null) === null) given.settings.push(["core.fsmonitor", "false"]);
  if (settings.some(([name, value]) => name === "gc.recentobjectshook" && value !== "")) given.settings.push(["maintenance.auto", "false"]);
  return given;
}

/** The variable that names the folder the script of `starterOf` goes to. */
const STARTS_AT = "OWLERY_PROGRAMS_AT";

/** The variable that names the program of a format to its script. */
const variableOf = (format: string): string => `OWLERY_PROGRAM_${format.toUpperCase()}`;

/** The folder the scripts of `starterOf` stand in, or null where this process was given none. */
let starters: string | null = null;

/** Has the scripts of `starterOf` stand in `folder`, where no session writes. The daemon's process gives its run folder (`main.ts`). Another process, such as the chain command's, keeps them in a folder of the person's own below the system's temporary one. */
export function startersIn(folder: string | null): void {
  starters = folder;
}

/** The folder of a process that was given none: one for the person, which they alone can read, and which each such process shares, since macOS checks a new script at its first run. Where another's folder stands at its name, one of this process's own. */
function ownStarters(): string {
  const folder = join(tmpdir(), `owlery-programs-${String(process.getuid?.() ?? 0)}`);
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const is = lstatSync(folder);
  return is.isDirectory() && is.uid === (process.getuid?.() ?? is.uid) && (is.mode & 0o777) === 0o700 ? folder : mkdtempSync(join(tmpdir(), "owlery-programs-"));
}

/** The script git starts in the place of the program that signs in a format, which it writes where it does not stand as it should. */
function starterOf(format: (typeof FORMATS)[number]): string {
  starters ??= ownStarters();
  const file = join(starters, `git-signs-${format}`);
  const text = `#!/bin/sh\n# Owlery's git in a worktree starts the program that signs by this script, which runs it in the main checkout.\ncd "$${STARTS_AT}" || exit 1\nexec "$${variableOf(format)}" "$@"\n`;
  try {
    if (readFileSync(file, "utf8") === text && (lstatSync(file).mode & 0o100) !== 0) return file;
  } catch {
    // It does not stand yet.
  }
  mkdirSync(starters, { recursive: true, mode: 0o700 });
  const partial = partialOf(file);
  writeFileSync(partial, text, { mode: 0o700 });
  // The mode of a write holds only for a file the write made.
  chmodSync(partial, 0o700);
  renameSync(partial, file);
  return file;
}
