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
// - Each name of `OF_MACOS` is the system's own file.
//
// A command of the session finds the same names, where nothing it read on the
// way put another folder first.
import { createHash } from "node:crypto";
import { chmodSync, lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { quoted } from "./git-programs";
import { partialOf } from "./whole-file";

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
export function namesIn(folder: string, main: string): string {
  const at = join(folder, createHash("sha256").update(main).digest("hex").slice(0, 16));
  mkdirSync(at, { recursive: true, mode: 0o700 });
  const names = realpathSync(at);
  const git = join(names, "git");
  const text = gitScript(names, main);
  if (orNull(() => readFileSync(git, "utf8")) !== text || (lstatSync(git).mode & 0o100) === 0)
    put(git, (partial) => {
      writeFileSync(partial, text);
      // The mode of a write holds only for a file the write made.
      chmodSync(partial, 0o700);
    });
  for (const [name, file] of Object.entries(OF_MACOS)) if (orNull(() => readlinkSync(join(names, name))) !== file) put(join(names, name), (partial) => symlinkSync(file, partial));
  return names;
}
