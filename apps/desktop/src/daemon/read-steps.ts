// The reads of the disk that say what a folder is to git and what its
// configuration names (`worktree-starts.ts`, `git-hooks.ts`), written once and
// taken in two ways: while the event loop turns, under a bound
// (`git-hooks.ts#waited`), or with no turn of it, as the daemon's start needs.
// Each reading is a generator that gives a step for each read it waits for. A
// file or a folder that cannot be read says nothing, and no step throws for it.
import { type BigIntStats, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

/** One step of a reading, taken while the event loop turns, where `ended` ends what it started, or with no turn of it, under a limit. */
export interface Step<T> {
  wait: (ended: AbortSignal) => Promise<T>;
  now: (limitMs?: number) => T;
}
export type Steps<T> = Generator<Step<unknown>, T, unknown>;

export function* take<T>(step: Step<T>): Steps<T> {
  return (yield step) as T;
}

/** What `read` gives, or null where it throws. */
export function orNull<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** The texts of the files at the paths, null for each that is no file to read. */
export const textsOf = (paths: readonly string[]): Step<(string | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => readFile(path, "utf8").catch(() => null))),
  now: () => paths.map((path) => orNull(() => readFileSync(path, "utf8"))),
});

/** The names in a folder, none where it cannot be read. */
export const namesIn = (folder: string): Step<string[]> => ({ wait: () => readdir(folder).catch(() => []), now: () => orNull(() => readdirSync(folder)) ?? [] });

/** The folder with every link resolved, or null where none stands. */
export const realOf = (folder: string): Step<string | null> => ({ wait: () => realpath(folder).catch(() => null), now: () => orNull(() => realpathSync(folder)) });

/** Each full path with every link resolved of the part of it that stands, and the rest, which does not stand yet, after it. */
export const placesAt = (paths: readonly string[]): Step<string[]> => {
  const waited = async (path: string): Promise<string> => realpath(path).catch(async () => (dirname(path) === path ? path : join(await waited(dirname(path)), basename(path))));
  const now = (path: string): string => orNull(() => realpathSync(path)) ?? (dirname(path) === path ? path : join(now(dirname(path)), basename(path)));
  return { wait: () => Promise.all(paths.map(waited)), now: () => paths.map(now) };
};

/** What the system says of each path, null for each where nothing stands. */
export const statsOf = (paths: readonly string[]): Step<(BigIntStats | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => stat(path, { bigint: true }).catch(() => null))),
  now: () => paths.map((path) => orNull(() => statSync(path, { bigint: true }))),
});
