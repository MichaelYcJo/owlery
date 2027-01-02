// The reads of the disk that say what a folder is to git and what its
// configuration names (`worktree-starts.ts`, `git-hooks.ts`), written once and
// taken in two ways: while the event loop turns, under a bound
// (`git-hooks.ts#waited`), or with no turn of it, as the daemon's start needs.
// Each reading is a generator that gives a step for each read it waits for. A
// file or a folder that cannot be read says nothing, and no step throws for it.
import { type BigIntStats, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { lstat, readdir, readFile, readlink, realpath, stat } from "node:fs/promises";
import { dirname, isAbsolute, join } from "node:path";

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

/** What each of the steps gives, in their order, with no more than `atOnce` of them under way together. */
export const together = <T>(steps: readonly Step<T>[], atOnce: number): Step<T[]> => ({
  wait: async (ended) => {
    const given: T[] = [];
    const left = steps.entries();
    const lane = async (): Promise<void> => {
      for (const [at, step] of left) given[at] = await step.wait(ended);
    };
    await Promise.all(Array.from({ length: atOnce }, lane));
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

/** The way the system takes along a full path: each folder it comes to, `/` first, with the parts of the path still to go, those of each link followed so far among them; the place the way ends at; and whether anything stands there. The part of a path that does not stand is taken as it is written. */
export interface Way {
  passed: { at: string; rest: readonly string[] }[];
  place: string;
  stands: boolean;
}

/** How many links a way follows before its next one counts as nothing that stands. macOS follows 32. */
const LINKS = 32;

/** What stands at a path: the text of a link, true for anything else, and false for nothing. */
type There = string | boolean;

/** Goes along a full path, and asks of each part what stands there. */
function* along(path: string): Generator<string, Way, There> {
  const way: Way = { passed: [], place: "/", stands: true };
  const rest: string[] = [];
  const goes = (text: string): void => void rest.unshift(...text.split("/").filter((part) => part !== "" && part !== "."));
  const comes = (at: string): void => void way.passed.push({ at: (way.place = at), rest: [...rest] });
  goes(path);
  comes("/");
  for (let links = 0, part = rest.shift(); part !== undefined; part = rest.shift()) {
    const next = part === ".." ? dirname(way.place) : join(way.place, part);
    const there = part === ".." || (way.stands && (yield next));
    if (typeof there === "string" && links++ < LINKS) {
      goes(there);
      if (isAbsolute(there)) comes("/");
      continue;
    }
    way.stands &&= there === true;
    comes(next);
  }
  return way;
}

/** The way along each full path. What stands at a place is asked once for all of them. */
export const waysOf = (paths: readonly string[]): Step<Way[]> => ({
  wait: () => {
    const asked = new Map<string, Promise<There>>();
    const look = (path: string): Promise<There> => lstat(path).then((stands): There | Promise<There> => (stands.isSymbolicLink() ? readlink(path) : true)).catch(() => false);
    const goes = async (path: string): Promise<Way> => {
      const way = along(path);
      let step = way.next();
      while (step.done !== true) {
        const there = asked.get(step.value) ?? look(step.value);
        asked.set(step.value, there);
        step = way.next(await there);
      }
      return step.value;
    };
    return Promise.all(paths.map(goes));
  },
  now: () => {
    const asked = new Map<string, There>();
    const look = (path: string): There => orNull(() => (lstatSync(path).isSymbolicLink() ? readlinkSync(path) : true)) ?? false;
    return paths.map((path) => {
      const way = along(path);
      let step = way.next();
      while (step.done !== true) {
        const there = asked.get(step.value) ?? look(step.value);
        asked.set(step.value, there);
        step = way.next(there);
      }
      return step.value;
    });
  },
});

/** What the system says of each path, null for each where nothing stands. */
export const statsOf = (paths: readonly string[]): Step<(BigIntStats | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => stat(path, { bigint: true }).catch(() => null))),
  now: () => paths.map((path) => orNull(() => statSync(path, { bigint: true }))),
});
