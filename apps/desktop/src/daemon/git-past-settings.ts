// What the daemon's git is told so that no setting of how git shows commits and
// changes, the person's or the repository's, changes what Owlery makes of what
// git prints (#583).
//
// `log.showSignature` puts a signature's check before each signed commit of a
// log, `diff.external` a program's words in the place of a diff,
// `diff.noprefix` other paths in a diff's head, and so on for each setting an
// option below stands against. A reader that parses git's output by its form
// then reads no commit, or a wrong one. So git is given the option that
// stands over the setting, by the command it runs:
//
// - `log` and `show`: no check of a signature, text as UTF-8, a first commit
//   with its paths, one path followed into no other, and what a `diff` takes.
// - `diff`: no colour, no external program, no text conversion, the paths in
//   git's own order, with the prefixes `a/` and `b/` and from the top, and no
//   context fused between hunks.
// - A list of paths of one of these (`LISTS`): no renames, so a moved file is
//   both of its paths, since a list decides what a change owes and the path a
//   file left is one of those changed. A diff's text: renames, so a move is
//   one entry that names both.
// - `status`: no renames, as in a list.
// - `rev-list` and `blame`: text as UTF-8, and `blame` no text conversion, which
//   a program the configuration names does.
// - Every other command: nothing.
//
// Git has no option against `trailer.separators`, so a `log` that prints
// trailers is told that setting itself, with `-c` before the command's name.
// The options stand directly after that name, so an option a caller writes
// stands later and wins. A caller that hands a diff to a reader as text asks
// for its lines of context itself, `-U3`: given here, it would have git print
// a patch where a list is asked for.
//
// What a setting tells git to do is followed: what it ignores, what it counts
// as a change of a file, how it merges, which signing program it runs, and in
// a linked worktree where (`git-programs.ts`), which
// hook it runs where `git-hooks.ts` leaves the hooks on, and in which submodule the repository's configuration has it pass over
// changed files (`submodule-loose.ts`). So is a setting under which what git
// prints stays true in another shape: the algorithm of a diff, the length of a
// short hash, the limit of renames, a file declared binary or larger than the
// size git reads as text, a path quoted in a text, and an empty line of
// context without its space, which `diff-text.ts` reads as one with it.
//
// The rule stands here alone in the daemon. The starts of git that apply it
// are `bounded-git.ts#begin`, `release-close-github.ts#releaseGit`,
// `settle.ts#git` and `github.ts#gitRun`.
// A git whose output one of these settings changes starts through one of them.
import { commandAt } from "./submodule-pointers";

/** What a command that prints a diff is told, whatever else it is asked for. */
const DIFF = ["--no-color", "--no-ext-diff", "--no-textconv", "-O/dev/null", "--src-prefix=a/", "--dst-prefix=b/", "--inter-hunk-context=0", "--no-relative"];

/** The options by which a command that prints a diff is asked for a list of paths. */
const LISTS = ["--name-only", "--name-status", "--numstat", "--raw"];

/** The option that has git print text as UTF-8, the encoding the daemon reads. */
const UTF8 = "--encoding=UTF-8";

/** What a `diff`, a `log` or a `show` with the arguments `own` before `--` is told of the diff it prints. */
const diffTold = (own: readonly string[]): string[] => [...DIFF, own.some((arg) => LISTS.includes(arg)) ? "--no-renames" : "--find-renames"];

/** What git is told after the name of a command with the arguments `own` before `--`. */
function toldOf(command: string, own: readonly string[]): string[] {
  if (command === "log" || command === "show") return ["--no-show-signature", UTF8, "--root", "--no-follow", ...diffTold(own)];
  if (command === "diff") return diffTold(own);
  if (command === "status") return ["--no-renames"];
  if (command === "blame") return [UTF8, "--no-textconv"];
  return command === "rev-list" ? [UTF8] : [];
}

/** A git's arguments with the options its command takes by the rule above, as a list of its own. */
export function pastSettings(args: readonly string[]): string[] {
  const at = commandAt(args);
  const command = args[at] ?? "";
  const end = args.indexOf("--", at + 1);
  const own = args.slice(at + 1, end === -1 ? undefined : end);
  const trailers = command === "log" && own.some((arg) => arg.includes("%(trailers")) ? ["-c", "trailer.separators=:"] : [];
  return [...args.slice(0, at), ...trailers, ...args.slice(at, at + 1), ...toldOf(command, own), ...args.slice(at + 1)];
}
