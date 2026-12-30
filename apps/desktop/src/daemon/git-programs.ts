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
//   direction it has no program for. A read that only lists what changed
//   passes over the failure (`failed-filters.ts`).
// - A filter gets the file's content on its input, and the file's name for
//   `%f`. One that asks the disk for the file by that name asks the main
//   checkout, whose file can be another or none. No command says whether its
//   program does. Two that do are known, `git-annex` and `git-lfs`, and load
//   no program from the folder they start in, so each starts in the worktree
//   (`BY_NAME`). A version manager's shim by their name does load one, so it
//   does not start (`byName`). A command that names one of them in any other
//   way does not run either: it fails and says how to write it (`stopped`). A
//   command that the configuration has one of them start, such as an
//   `annex.freezecontent-command` or an `lfs.extension.<name>.clean`, starts
//   there with it.
// - `gpg.program`, `gpg.<format>.program` and `gpg.ssh.defaultKeyCommand` start
//   there too. Git starts the first two with no shell, by a path alone, so what
//   it starts is a script of Owlery's own (`starterOf`), which goes to the
//   main checkout and hands the program all it was given.
// - A command of `core.fsmonitor` does not start: it would answer for the main
//   checkout's files. Git's own monitor stays as the person set it.
// - `merge.<driver>.driver` starts in `/` and not in the main checkout, since
//   such a program can write the file it merges by its path, which in the main
//   checkout is the person's own. What it needs of the tree it does not find
//   there. Where it then fails, or says so and ends as if it had merged, the
//   file is given git's own merge of the text and stays in conflict
//   (`mergedApart`).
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
// A program that reaches a remote still starts in the worktree.
import { randomBytes } from "node:crypto";
import { chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commandAt } from "./submodule-pointers";
import { partialOf } from "./whole-file";

/** One setting of a configuration as git lists it: its key, and its value, null where the configuration writes the key alone. */
export type Setting = readonly [key: string, value: string | null];

/** The keys `startedElsewhere` reads, as git lists them: the section and the name in lower case. */
const READS = /^(?:filter\..*\.(?:clean|smudge|process|required)|gpg\.(?:.*\.)?program|gpg\.ssh\.defaultkeycommand|merge\..*\.driver|core\.fsmonitor|gc\.recentobjectshook)$/su;

/** Whether a setting of the key says anything of the programs git starts. */
export const ofProgram = (key: string): boolean => READS.test(key);

/** Where the programs of one git start: the main checkout, or `/` where none is known, and each linked worktree of the repository, by its full path. */
export interface ProgramPlace {
  main: string;
  worktrees: readonly string[];
}

/** What git is given so that its programs start as the head of this file states: the settings, and the variables the script of `starterOf` reads. */
export interface Elsewhere {
  settings: [key: string, value: string][];
  variables: Record<string, string>;
}

/** The command of a filter that asks the working tree for the file it converts, by the name git gives it: `git-annex`, which reads the file there, and `git-lfs`, which reads its size there. Each word after the program is a name, an option or git's `%f`, so the command starts nothing else. The program is named alone or by its full path, in quotes or not, which can open with the person's home. */
const BY_NAME = /^[ \t]*(?:(?<at>(?:~|\$HOME)?\/[\w./+@-]+\/git-|(?<quote>["'])(?:\$HOME)?\/[\p{L}\p{N}_ ./+@()-]+\/git-)|git[- ])(?<store>annex|lfs)\k<quote>(?<words>(?:[ \t]+(?:%f|[\w-]+))+)[ \t]*$/u;

/** Whether a command names one of the two programs of `BY_NAME` at any place but as a folder, by the letters a shell reads. A program whose name goes on after theirs counts, since it most likely starts one of them. */
const NAMES_ONE = /git-(lfs|annex)(?![^\s"';|&]*\/)|\bgit["']?\s(?:[^;|&\n]*\s)?["']?(lfs|annex)(?![\w./-])/iu;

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

/** What stands in the place of a filter's command that Owlery does not run: it says why and fails. For a `process`, git ends with no filter's name where it gets no answer, so that one answers as a filter that can do nothing, and git then fails at the file with the filter's name. */
const fails = (says: string, percent: boolean): string => `echo ${quoted(says)} >&2; ${percent ? "exit 1" : `printf '0016git-filter-server\\n000eversion=2\\n00000000'; /bin/cat >/dev/null`}`;

/** The words that open what a filter says whose program is a version manager's shim, by which a list knows that failure as Owlery's own (`failed-filters.ts`). */
export const NOT_STARTED = "Owlery does not start git-";

/**
 * The command `command` of a filter where it is one of `BY_NAME`, which starts
 * in the worktree, or null for any other. A program named alone is the one
 * `PATH` finds from the main checkout, by a full path, so a `PATH` that names a
 * folder by a relative path finds none of the tree. The name does not say what
 * the program is: a version manager's shim bears it, and starts what a file of
 * the folder it starts in names, which a stage can write. So the program starts
 * only where its path, with each link followed, still ends in its own name and
 * no folder of either is named `shims`. `percent` is that of `moved`, which
 * gave the command.
 */
function byName(command: string, main: string, percent: boolean): string | null {
  const { at, store = "", words = "" } = BY_NAME.exec(command)?.groups ?? {};
  if (store === "") return null;
  const program = `git-${store}`;
  const found = at === undefined ? `$(cd ${quoted(percent ? main.replaceAll("%", "%%") : main)} && command -v ${program})` : command.trim().slice(0, -words.length);
  const says = `${NOT_STARTED}${store} through a version manager's shim, since a file of the worktree can say what a shim starts. In git's configuration, write the full path of ${program} itself, as "mise which ${program}" or "asdf which ${program}" prints it.`;
  return `owlery_at=${found}; owlery_is=$(/usr/bin/readlink -f "$owlery_at" 2>/dev/null || echo "$owlery_at"); case $owlery_at:$owlery_is in */shims/*) ;; /*/${program}) [ -x "$owlery_at" ] && exec "$owlery_at"${words}; echo "${program}: no program stands at $owlery_at" >&2; exit 127;; [!/]*) echo '${program}: no full path of PATH holds it' >&2; exit 127;; esac; ${fails(says, percent)}`;
}

/**
 * The command that stands in the place of a filter's that names `git-lfs` or
 * `git-annex` in a way `BY_NAME` does not take, or null for one that names
 * neither. It fails, and says how to write the filter: in the main checkout
 * the program would read another file by the name and could store that one, or
 * a file cut to its size, with no word, and in the worktree whatever else the
 * command names would run as a stage left it.
 */
function stopped(command: string, percent: boolean): string | null {
  const [, one, other] = NAMES_ONE.exec(lettersOf(command, percent).map(({ is }) => is).join("")) ?? [];
  const named = one ?? other;
  if (named === undefined) return null;
  const program = `git-${named.toLowerCase()}`;
  return fails(`Owlery cannot tell where to start this filter, since its command names ${program} in a way Owlery does not know. In git's configuration, write ${program} or its full path, then its own arguments, and nothing before or after them.`, percent);
}

/** What `startedElsewhere` puts before the command of a filter that starts in the main checkout. */
const goesTo = (main: string): string => `cd ${quoted(main)} || exit 1; `;
/** The text `goesTo` gives, wherever it stands in what git or a shell says of a filter. */
const GONE_TO = /cd '(?:[^']|'\\'')*' \|\| exit 1; /gu;

/** What git said, with each filter's command as the configuration has it, but for a worktree's path in it (`moved`). */
export const asConfigured = (said: string): string => said.replace(GONE_TO, "");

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

/** What opens the line that `mergedApart` writes to git's error output for a file its program did not merge. The path follows, to the line's end. */
const UNMERGED = "Owlery: git's own merge of the text stands in the place of the program's for ";

/** The files for which a merge of git's that printed `said` says that the program its configuration names did not merge them, each once, by its path from the worktree's top. */
export const leftByPrograms = (said: string): string[] => [...new Set(said.split("\n").flatMap((line) => (line.startsWith(UNMERGED) ? [line.slice(UNMERGED.length)] : [])))];

/** Where `mergedApart` makes its folder: the system's temporary folder, or `/tmp` where the first one's path holds a letter that a command could read as another thing than a letter of a path. */
const apartIn = (): string => (/^\/[\w./+-]*$/u.test(tmpdir()) ? tmpdir() : "/tmp");

/** The parts of a command that can name a place of the tree: each word, and each text between two quotes, which can hold a space. One with a percent sign is left out, since git writes the files it hands over there. */
const placesIn = (command: string): string[] => [...new Set([...command.split(/[\s'"`;|&()<>=$]+/u), ...command.split(/['"]/u)])].filter((part) => /[^./]/u.test(part) && !part.includes("%"));

/**
 * The command of a `merge.<driver>.driver` that has the program `command` start
 * in `/`. Git hands a program three files at the worktree's top by their
 * names, and takes the merge from the second. The program is given copies of
 * them, by full paths, in a folder made for this one merge below the system's
 * temporary folder. The folder's path holds no letter that needs a quote, so it
 * reads alike wherever the command names a file, and the files a program makes
 * beside the one it merges go with the folder.
 *
 * The program's merge is taken where it ended with 0, and where it ended with
 * a conflict it marked in the file. Otherwise the file gets git's own merge of
 * the text, with both sides marked where they meet, and stays in conflict,
 * also where the sides do not meet, since the program and not the text says
 * whether they fit. A file that is no text stays as the branch holds it, as
 * git leaves one. That holds for a program that failed or crashed, for a
 * command `sh` cannot read, and for one that ended with 0 and left one side as
 * it stood, or an empty file, where it wrote to its error output or a word of
 * the command is a file or a folder of the worktree (`placesIn`): a command
 * such as `sh merge.sh %A %B || true` hides that its script was not found, and
 * the other side would be lost with no word. Where git's own merge then comes
 * out clean and the same, nothing was lost, and the program's word holds. Any
 * other command that ends with 0 is taken at its word, as git takes it.
 *
 * A git that is ended at its limit takes none of its three files away, so the
 * command does, with its folder.
 *
 * What the program prints goes to git's error output, since the output of a
 * `git merge-tree` is what the daemon reads its answer from.
 */
function mergedApart(command: string, place: ProgramPlace, home: string | undefined): string {
  const at = `${apartIn()}/owlery-merge-${randomBytes(8).toString("hex")}`;
  const apart = moved(command, place, home, true).replace(/%[%OAB]/gu, (each) => (each === "%%" ? each : `${at}/${each}`));
  const [program, own, said] = [`${at}/%A`, "%A", `${at}/said`];
  return `owlery_ran= owlery_tree=
for owlery_word in ${placesIn(command).map(quoted).join(" ")}; do [ ! -e "./$owlery_word" ] || owlery_tree=yes; done
owlery_ours=%X owlery_base=%S owlery_theirs=%Y
[ "$owlery_ours" != '%%X' ] || { owlery_ours=HEAD owlery_base=base owlery_theirs=theirs; }
owlery_ends() {
  trap - EXIT
  cat ${said} >&2 2>/dev/null
  if [ "$owlery_ran" = ended ]; then
    rm -rf ${at} %O %A %B
    exit 143
  fi
  owlery_takes=
  if [ -n "$owlery_ran" ] && [ -f ${program} ]; then
    if [ "$owlery_ran" -eq 0 ]; then
      { { [ -s ${said} ] || [ -n "$owlery_tree" ]; } && { [ ! -s ${program} ] || cmp -s ${program} ${own} || cmp -s ${program} %B; }; } || owlery_takes=yes
    elif [ "$owlery_ran" -le 128 ] && ! cmp -s ${program} ${own}; then
      LC_ALL=C grep -q '^<\\{%L\\}' ${program} && owlery_takes=yes
    fi
  fi
  if [ -n "$owlery_takes" ]; then
    cat ${program} >${own} || owlery_ran=129
  else
    git merge-file --marker-size=%L -L "$owlery_ours" -L "$owlery_base" -L "$owlery_theirs" ${own} %O %B >&2
    case $? in
      0) [ "$owlery_ran" = 0 ] && cmp -s ${program} ${own} || owlery_ran=1;;
      128) owlery_ran=129;;
      *) owlery_ran=1;;
    esac
    [ "$owlery_ran" = 0 ] || printf '\\n%%s%%s\\n' ${quoted(UNMERGED)} %P >&2
  fi
  rm -rf ${at}
  exit "$owlery_ran"
}
trap owlery_ends EXIT
trap 'owlery_ran=ended; exit 143' HUP INT TERM
mkdir -m 700 ${at} && cp %O %A %B ${at}/ || exit 1
(
cd / || exit 1
${apart}
) >&2 2>${said}
owlery_ran=$?
exit 0`;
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
  const there = (command: string, percent: boolean): string => `${goesTo(percent ? place.main.replaceAll("%", "%%") : place.main)}${moved(command, place, home, percent)}`;

  const stopping = (command: string, percent: boolean): string | null => (byName(moved(command, place, home, percent), place.main, percent) === null ? stopped(command, percent) : null);
  const drivers = new Set(settings.map(([key]) => /^filter\.(.*)\.[a-z]+$/su.exec(key)?.[1]).filter((driver) => driver !== undefined));
  for (const driver of drivers) {
    const of = (name: string): string | null | undefined => last.get(`filter.${driver}.${name}`);
    const process = of("process");
    const required = of("required");
    // Git asks a driver's `process` in the place of the two others, an empty one among them, which turns the driver off.
    const commands = process === undefined ? (["clean", "smudge"] as const).map((name) => [name, of(name) ?? ""] as const) : [["process", process ?? ""] as const];
    if (commands.every(([, command]) => command === "")) continue;
    // Where Owlery itself stops a filter, the failure is Owlery's own, and a list passes over it whatever the configuration marks (`failed-filters.ts`).
    const marked = required !== undefined && booleanOf(required) === true && !commands.some(([name, command]) => stopping(command, name !== "process") !== null);
    // Git writes a path for a `%f` of `clean` and `smudge`, and reads `process` as it stands.
    for (const [name, command] of commands) {
      const percent = name !== "process";
      if (command !== "") given.settings.push([`filter.${driver}.${name}`, stopping(command, percent) ?? byName(moved(command, place, home, percent), place.main, percent) ?? there(command, percent)]);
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
  for (const [name, command] of last) {
    if (/^merge\..*\.driver$/su.test(name) && command !== null && command !== "") given.settings.push([name, mergedApart(command, place, home)]);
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
