// The programs Claude Code starts by itself in a session, outside the sandbox
// it gives the session's commands, are found by name on the session's `PATH`
// and start in the worktree (#2201). A version manager's shim would there start
// what a file of the worktree names. So a session in a linked worktree, or in a
// repository that Owlery made from a main checkout (`made-from.ts`), is given a
// `PATH` that opens with a folder of Owlery's, which no session writes:
//
// - `git` starts by the rule of `worktree-starts.ts`: in the main checkout, and
//   told by `-C` the folder it was called in. It is the first `git` that the
//   rest of the `PATH` gives there, and it is given that rest alone, so a
//   program that looks for the next `git` does not come back here.
// - In a repository Owlery made, whose session's commands read nothing of the
//   main checkout (`unread-checkouts.ts`), a shim started there could not read
//   which program that checkout names. So Owlery asks it once, as the session
//   starts, and `git` is the file it gave (`gitOfMain`).
// - Each name of `OF_MACOS` is the system's own file.
//
// A command of the session finds the same names, where nothing it read on the
// way put another folder first.
import { createHash } from "node:crypto";
import { chmodSync, lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { heldIn, realPlace } from "./credential-places";
import { quoted } from "./git-programs";
import { madeFrom } from "./made-from";
import { partialOf } from "./whole-file";
import { git } from "./worktree-git";

/** The programs of macOS that Claude Code starts by name, each with its file. */
export const OF_MACOS: Readonly<Record<string, string>> = { security: "/usr/bin/security" };

/** The script that stands for `git` in the folder `names`, for a session of a worktree whose main checkout is `main`. It leaves out each folder of `PATH` that is its own, however that one is spelled, since it would start itself from there without end. */
const gitScript = (names: string, main: string): string => `#!/bin/sh
# Owlery's sessions find git by this script, which starts it in the main checkout for the folder it was called in.
here=$(pwd -P) || exit 128
rest=
set -f
IFS=:
for folder in $PATH; do [ "$folder" -ef ${quoted(names)} ] || rest=$rest:$folder; done
unset IFS
set +f
PATH=\${rest#:}
export PATH
cd ${quoted(main)} || cd / || exit 128
exec git -C "$here" "$@"
`;

/** The git that stands where the system has one of its own, for a session whose `PATH` gives none it may read. */
const SYSTEM_GIT = "/usr/bin/git";

/** The script that stands for `git` in a repository Owlery made: the file, started in the folder it was called in. It reads none of the person's configuration, which can stand in a folder the session is refused, as one that links into a repository of settings does, and git stops at one it cannot read. */
const fileScript = (file: string): string => `#!/bin/sh
# Owlery's judgments find git by this script, which starts the one the main checkout picked as the session started.
GIT_CONFIG_GLOBAL=/dev/null
export GIT_CONFIG_GLOBAL
exec ${quoted(file)} "$@"
`;

/** Puts what `make` writes in the place of `file`, whole. */
function put(file: string, make: (partial: string) => void): void {
  const partial = partialOf(file);
  rmSync(partial, { force: true });
  make(partial);
  renameSync(partial, file);
}

/** What `read` gives of a file, or null where it gives nothing. */
function orNull<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** The full path of the folder of names for the sessions whose worktree has `main` as its main checkout, below `folder`. What does not stand there as it should is written. */
export const namesIn = (folder: string, main: string): string => written(folder, main, (names) => gitScript(names, main));

/**
 * The file of the git that the main checkout `main` picks from `env`'s `PATH`,
 * outside each place of `unread`, where no command of the session starts one.
 * A git names the folder its own programs stand in, git itself among them, so
 * one behind a shim is found too. It is the system's where none is found so.
 */
async function gitOfMain(main: string, env: NodeJS.ProcessEnv, unread: readonly string[]): Promise<string> {
  const read = (path: string): boolean => heldIn(unread, [realPlace(path)]).length === 0;
  const path = (env.PATH ?? "").split(":").filter((folder) => folder !== "" && read(folder)).join(":");
  const own = await git(main, ["--exec-path"], undefined, { ...env, PATH: path }).catch(() => "");
  const file = join(own.trimEnd(), "git");
  return own !== "" && orNull(() => statSync(file).isFile()) === true && read(file) ? file : SYSTEM_GIT;
}

/**
 * The folder of names for a session in `cwd` whose programs start in the main
 * checkout `main`, as `namesIn` gives it for the sessions of a worktree. A
 * repository Owlery made has a folder apart from those, with the git that
 * `gitOfMain` gives for `env` and for the places `unread` of its commands.
 */
export async function namesFor(folder: string, cwd: string, main: string, env: NodeJS.ProcessEnv, unread: readonly string[]): Promise<string> {
  if (madeFrom(realpathSync(cwd)) === null) return namesIn(folder, main);
  const file = await gitOfMain(main, env, unread);
  return written(folder, `${main}\0made`, () => fileScript(file));
}

/** The folder of names below `folder` that `key` has a place of its own for, with the script `text` gives for `git`. What does not stand there as it should is written. */
function written(folder: string, key: string, text: (names: string) => string): string {
  const at = join(folder, createHash("sha256").update(key).digest("hex").slice(0, 16));
  mkdirSync(at, { recursive: true, mode: 0o700 });
  const names = realpathSync(at);
  const script = join(names, "git");
  const wanted = text(names);
  if (orNull(() => readFileSync(script, "utf8")) !== wanted || (lstatSync(script).mode & 0o100) === 0)
    put(script, (partial) => {
      writeFileSync(partial, wanted);
      // The mode of a write holds only for a file the write made.
      chmodSync(partial, 0o700);
    });
  for (const [name, file] of Object.entries(OF_MACOS)) if (orNull(() => readlinkSync(join(names, name))) !== file) put(join(names, name), (partial) => symlinkSync(file, partial));
  return names;
}
