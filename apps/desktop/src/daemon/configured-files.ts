// The files that git's configuration names by its values, beside those it is
// read from: a filter's script, a program that signs, a hook, a file of
// attributes (#2086). Git starts or reads each outside every sandbox, so a
// crafter writes none of them where its commands or its file tools reach:
// in the repository's git folder, or in its worktree. `role-grants.ts` refuses
// the places these files give.
//
// No list says which settings name a file, since any program can keep its own
// in git's configuration. So each value is read for the paths in it, as
// `git-programs.ts#partsNamed` reads a command, and what is left out is named
// here:
//
// - A path that opens with the full path of a linked worktree, as an installer
//   that ran in one writes it, where the setting names a program that Owlery's
//   git for a linked worktree starts from the main checkout in its place, or
//   does not start (`neverThere`). The work can build such a program, as in a
//   `.venv`. Where the path comes to the worktree in another way, by a link or
//   a `..`, git starts the worktree's own, so the file is refused.
// - A relative path is the main checkout's, which no session writes, also where
//   the worktree holds a file of the same name, or where git itself reads it
//   from the worktree, as a `core.hooksPath`.
// - The value of a setting that names a branch or a remote's refs (`OF_REFS`),
//   which a repository can hold thousands of.
// - What git or a program of its writes and nothing starts (`WRITTEN`): a commit
//   of the session writes it.
//
// A way that a command puts together as it runs is not known, as at the head of
// `git-programs.ts`, and neither is a file that a program loads by itself.
import { inMain, ofProgram, partsNamed, type Setting } from "./git-programs";

/** A file git's configuration is read from, includes or names, by the path it gives, whether or not one stands there. `setting` is the key that names it, as `settingShown` gives it, null where no setting does, and `whole` says that what is named is a folder whose every file counts. */
export interface ConfiguredFile {
  file: string;
  setting: string | null;
  whole: boolean;
}

/** The settings that have git read a file as its configuration. */
export const INCLUDES = /^include(?:if\..*)?\.path$/su;

/** What stands in a path for a name that a shell fills in, as of `tools/$1`: the folder before it is on the way to a file, and is none. */
export const FILLED_IN_NAME = "$";

/** The settings that name a folder of programs: git's hooks, and the template whose hooks each new repository gets. */
const OF_A_FOLDER = /^(?:core\.hookspath|init\.templatedir)$/u;

/** The settings that name where git or a program of its writes: the files `git-lfs` stores, a trace, and a socket. */
const WRITTEN = /^(?:lfs\.storage|trace2\..*|fsmonitor\.socketdir)$/u;

/** The settings whose values are names of branches, of remotes and of refs. */
const OF_REFS = /^(?:branch\..*|remote\..*\.(?:fetch|push))$/su;

/** Whether Owlery's git for a linked worktree starts no file of that worktree for a setting that names one by its full path: a program of `git-programs.ts`, a hook of the hooks folder (`git-hooks.ts`), or what shows a diff (`git-past-settings.ts`). */
const neverThere = (key: string): boolean => ofProgram(key) || key === "core.hookspath" || /^diff\.(?:.*\.)?(?:textconv|command|external)$/su.test(key);

/** The key of a setting as a person and an agent are shown it: an address in it, as of `credential.<address>.helper`, can hold a login, which is left out. */
export const settingShown = (key: string): string => key.replace(/:\/\/[^/]*@/gu, "://");

/** The files the settings name, as the head of this file states, for the repository whose main checkout is `main` and whose linked worktrees are `worktrees`. `home` is the person's. */
export function filesNamed(settings: readonly Setting[], place: { main: string; worktrees: readonly string[] }, home: string | undefined): ConfiguredFile[] {
  const named = new Map<string, ConfiguredFile>();
  for (const [key, value] of settings) {
    if (value === null || !value.includes("/") || OF_REFS.test(key) || WRITTEN.test(key) || INCLUDES.test(key)) continue;
    // A value that is one path can hold a space, which ends a path in a command.
    const readings: Setting[] = [[key, value], ...(value.startsWith("~/") && home !== undefined ? [[key, `${home}${value.slice(1)}`] as const] : [])];
    for (const { path, cut } of partsNamed(readings, { HOME: home }, place.main)) {
      const is = neverThere(key) ? inMain(path, place) : path;
      const file = cut ? `${is}/${FILLED_IN_NAME}` : is;
      const whole = OF_A_FOLDER.test(key);
      if (!named.has(file) || whole) named.set(file, { file, setting: settingShown(key), whole });
    }
  }
  return [...named.values()];
}
