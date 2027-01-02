// The reads of the disk that say what a folder is to git and what its
// configuration names (`worktree-starts.ts`, `path-ways.ts`, `git-hooks.ts`), written once and
// taken in two ways: while the event loop turns, under a bound
// (`git-hooks.ts#waited`), or with no turn of it, as the daemon's start needs.
// Each reading is a generator that gives a step for each read it waits for. A
// file or a folder that cannot be read says nothing, and no step throws for it.
import { type BigIntStats, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { readdir, readFile, realpath, stat } from "node:fs/promises";

/** One step of a reading, taken while the event loop turns, where `ended` ends what it started, or with no turn of it, under a limit. */
export interface Step<T> {
  wait: (ended: AbortSignal) => Promise<T>;
  now: (limitMs?: number) => T;
}
export type Steps<T> = Generator<Step<unknown>, T, unknown>;

export function* take<T>(step: Step<T>): Steps<T> {
  return (yield step) as T;
}

/** Takes the steps with no turn of the event loop. */
export function atOnce<T>(steps: Steps<T>, limitMs?: number): T {
  let next = steps.next();
  while (next.done !== true) next = steps.next(next.value.now(limitMs));
  return next.value;
}

/** A reading as one step, which is taken once however often it is asked for. */
export function once<T>(steps: Steps<T>): Step<T> {
  let waits: Promise<T> | undefined;
  let got: { is: T } | undefined;
  const wait = async (ended: AbortSignal): Promise<T> => {
    let next = steps.next();
    while (next.done !== true) next = steps.next(await next.value.wait(ended));
    return next.value;
  };
  return { wait: (ended) => (waits ??= wait(ended)), now: (limitMs) => (got ??= { is: atOnce(steps, limitMs) }).is };
}

/** What `read` gives, or null where it throws. */
export function orNull<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** What each of the steps gives, in their order, with no more than `most` of them under way together. */
export const together = <T>(steps: readonly Step<T>[], most: number): Step<T[]> => ({
  wait: async (ended) => {
    const given: T[] = [];
    const left = steps.entries();
    const lane = async (): Promise<void> => {
      for (const [at, step] of left) given[at] = await step.wait(ended);
    };
    await Promise.all(Array.from({ length: most }, lane));
    return given;
  },
  now: (limitMs) => steps.map((step) => step.now(limitMs)),
});

/** The texts of the files at the paths, null for each that is no file to read. */
export const textsOf = (paths: readonly string[]): Step<(string | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => readFile(path, "utf8").catch(() => null))),
  now: () => paths.map((path) => orNull(() => readFileSync(path, "utf8"))),
});

/** The names in a folder, none where it cannot be read. */
export const namesIn = (folder: string): Step<string[]> => ({ wait: () => readdir(folder).catch(() => []), now: () => orNull(() => readdirSync(folder)) ?? [] });

/** The folder with every link resolved, or null where none stands. */
export const realOf = (folder: string): Step<string | null> => ({ wait: () => realpath(folder).catch(() => null), now: () => orNull(() => realpathSync(folder)) });

/** What the system says of each path, null for each where nothing stands. */
export const statsOf = (paths: readonly string[]): Step<(BigIntStats | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => stat(path, { bigint: true }).catch(() => null))),
  now: () => paths.map((path) => orNull(() => statSync(path, { bigint: true }))),
});
