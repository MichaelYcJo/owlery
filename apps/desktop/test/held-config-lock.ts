// The stand-in for `git` that holds the lock of a repository's `config` while
// one write of that file runs, for the cases of the turns those writes take
// (`src/daemon/config-turns.ts`): git holds the lock for so short a time that
// two writes at once seldom meet, and a held one is met every time.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Cleanups } from "./chain-work-item";
import { standIn } from "./stand-ins";

export interface HeldConfigLock {
  /** Whether the write that is held has come, with git's lock of the file standing. */
  holding: () => boolean;
  /** Lets the held write take the lock away and run. */
  release: () => void;
  /** Each git the stand-in ran that has ended, in the order of their ends, as `<exit code> <arguments>`. */
  ended: () => string[];
  /** Each write of the `config` in the order of what came: `began <arguments>` as it came, and `ended <exit code> <arguments>` once git ended. */
  writes: () => string[];
}

/**
 * Puts a `git` before the real one on `PATH` for the case's own process and
 * for what it starts. A write of `config` is `git config branch.<key> <value>`,
 * `git branch -m`, `git branch -D` and `git branch --quiet`, the forms the
 * writers `src/daemon/config-turns.ts` names run, a creation's making of its
 * branch, which takes the turn and writes no `config`, among the last. The first write that `when` holds for, a test of the
 * shell over git's arguments, makes `config.lock` beside the `config` of the
 * repository `repo`, whose `.git` is a folder, and waits until `release`; then
 * it removes the lock and runs. Every other git runs at once, so a write that
 * comes meanwhile meets the lock.
 */
export function heldConfigLock(cleanups: Cleanups | (() => void)[], base: string, repo: string, when = "true"): HeldConfigLock {
  const bin = join(base, "config-lock-bin");
  const lock = join(repo, ".git", "config.lock");
  const [first, holds, released, ended, writes] = ["first", "holds", "released", "ended.txt", "writes.txt"].map((name) => join(bin, name)) as [string, string, string, string, string];
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  // A held write also ends its wait once this stand-in is gone, with the temporary folder of a case that failed before its release.
  standIn(
    join(bin, "git"),
    `case "$1 $2" in "config branch."* | "branch -m" | "branch -D" | "branch --quiet") writes=1 ;; *) writes=0 ;; esac
[ $writes = 1 ] && echo "began $*" >> '${writes}'
if [ $writes = 1 ] && ${when} && mkdir '${first}' 2>/dev/null; then
  touch '${lock}' '${holds}'
  while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done
  rm -f '${lock}'
fi
PATH='${path}' git "$@"
code=$?
echo "$code $*" >> '${ended}'
[ $writes = 1 ] && echo "ended $code $*" >> '${writes}'
exit $code`,
  );
  process.env.PATH = `${bin}:${path}`;
  const release = (): void => writeFileSync(released, "");
  cleanups.push(() => {
    process.env.PATH = path;
    release();
  });
  const lines = (file: string): string[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((line) => line !== "") : []);
  return { holding: () => existsSync(holds), release, ended: () => lines(ended), writes: () => lines(writes) };
}

/** The read by which a write of the `config` learns which repository's turn it takes, as `HeldConfigLock.ended` lists it. */
export const TURN_READ = "0 rev-parse --path-format=absolute --git-common-dir";

/** Whether the writes ran one at a time, each ending well before the next began, as `HeldConfigLock.writes` lists them. */
export function oneAtATime(writes: readonly string[]): boolean {
  return writes.length % 2 === 0 && writes.every((line, at) => (at % 2 === 0 ? line.startsWith("began ") : line === `ended 0 ${(writes[at - 1] ?? "").slice("began ".length)}`));
}
