// The way the system takes along a full path, with each link on it followed: the
// folders it comes to, and which of them hold something by the name `.git`.
// `worktree-starts.ts` reads from it where a `git` starts and which folders of
// `PATH` it is looked for in. That is asked at every start of a `git` and a
// `gh`, for every folder of `PATH`, so a way is kept with what it stood on
// where a later look can tell whether that is what it was, and a start asks the
// disk no more than that for it (`Kept`). No way is kept on the disk.
import { type BigIntStats, lstatSync, readlinkSync, statfsSync } from "node:fs";
import { lstat, readlink, statfs } from "node:fs/promises";
import { dirname, isAbsolute, join } from "node:path";
import { once, orNull, type Step, type Steps, take } from "./read-steps";

/** What the system says of a path itself, with no link followed: null where nothing stands there, and undefined where it does not say. */
type Look = BigIntStats | null | undefined;

/** What the system says of each of the paths, which are asked at once where the answers are waited for. */
const looksAt = (paths: readonly string[]): Step<Look[]> => ({
  wait: () => Promise.all(paths.map((path) => lstat(path, { bigint: true }).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? null : undefined)))),
  now: () =>
    paths.map((path) => {
      try {
        return lstatSync(path, { bigint: true, throwIfNoEntry: false }) ?? null;
      } catch {
        return undefined;
      }
    }),
});

/** The text of a link, or null where none stands. */
const linkAt = (path: string): Step<string | null> => ({ wait: () => readlink(path).catch(() => null), now: () => orNull(() => readlinkSync(path)) });

/** Whether the path stands on a disk of the kind that `/` stands on. */
const onKindOfRoot = (path: string): Step<boolean> => ({
  wait: () => Promise.all([statfs(path), statfs("/")]).then(([here, root]) => here.type === root.type, () => false),
  now: () => orNull(() => statfsSync(path).type === statfsSync("/").type) ?? false,
});

/** What stands at a path: nothing, a folder, the text of a link, or something else. */
type Entry = "nothing" | "folder" | "other" | { link: string };

/** What stands at a path of a way; what stands in it by the name `.git`; and whether a later reading can tell that both are still so (`Kept`). */
interface There {
  is: Entry;
  mark: Entry;
  sure: boolean;
}

/** What was looked at once: null where nothing stood, and otherwise the disk it stood on and its time there. Another thing in its place has one or the other of its own, or the folder that holds it a new time. */
type Stood = Pick<BigIntStats, "dev" | "ctimeNs"> | null;

/** One reading of some ways: whether they give every folder they come to (`everyFolderOn`), what it looked at that the sure ones stand on, and each path and each disk it asked for, which it asks once. */
interface Reading {
  every: boolean;
  stood: Map<string, Stood>;
  asked: Map<string, Step<There>>;
  disks: Map<bigint, Step<boolean>>;
}

/** Notes what was looked at. What a kept way stands on stays as it was noted first, since a later look can find a change which that way was read before. */
function notes({ stood }: Reading, path: string, look: BigIntStats | null): void {
  if (!stood.has(path)) stood.set(path, look && { dev: look.dev, ctimeNs: look.ctimeNs });
}

/** What stands at the path, with what the system says of it: undefined where it does not say all of it. What stands in `/` is noted, since the time of `/` does not speak for it. */
function* entryAt(path: string, reading: Reading): Steps<{ is: Entry; look: Look }> {
  const [look] = yield* take(looksAt([path]));
  if (look !== undefined && dirname(path) === "/") notes(reading, path, look);
  if (!look) return { is: "nothing", look };
  if (!look.isSymbolicLink()) return { is: look.isDirectory() ? "folder" : "other", look };
  const link = yield* take(linkAt(path));
  return link === null ? { is: "nothing", look: undefined } : { is: { link }, look };
}

/** How long a folder has to have stood as it is before what it is says what it holds. */
const SETTLED_MS = 2000;

/** What stands at the path, which is `/` or stands in what `above` is. */
function* thereAt(path: string, above: There | null, reading: Reading): Steps<There> {
  if (path === "/") {
    const { is, look } = yield* entryAt("/.git", reading);
    return { is: "folder", mark: is, sure: look !== undefined };
  }
  if (above?.is !== "folder") return { is: "nothing", mark: "nothing", sure: above?.sure ?? true };
  // The time is read before the look, so a look that is heard of late does not count as a later one.
  const now = Date.now();
  const { is, look } = yield* entryAt(path, reading);
  const told = above.sure && look !== undefined;
  if (is !== "folder" || !look) return { is, mark: "nothing", sure: told };
  const kind = reading.disks.get(look.dev) ?? once(take(onKindOfRoot(path)));
  reading.disks.set(look.dev, kind);
  const sure = told && now - Number(look.ctimeNs / 1_000_000n) > SETTLED_MS && (yield* take(kind));
  if (sure) notes(reading, path, look);
  const git = yield* entryAt(join(path, ".git"), reading);
  return { is, mark: git.is, sure: sure && git.look !== undefined };
}

/** The way the system takes along a full path: each folder it comes to that holds something by the name `.git`, `/` first, with what that is and the parts of the path still to go, those of each link followed so far among them; the place the way ends at; whether anything stands there; the way to each link and each folder that stands there by one of the names asked for with the path; and whether a later reading can tell that it is still so (`Kept`). The part of a path that does not stand is taken as it is written. */
export interface Way {
  passed: readonly { at: string; mark: Entry; rest: readonly string[] }[];
  place: string;
  stands: boolean;
  below: readonly Way[];
  sure: boolean;
}

/** How many links a way follows before its next one counts as nothing that stands. macOS follows 32. */
const LINKS = 32;

/** Goes along a full path, and asks of each part what stands there. */
function* along(path: string, names: readonly string[], reading: Reading): Steps<Way> {
  const ask = (at: string, above: There | null): Step<There> => {
    const there = reading.asked.get(at) ?? once(thereAt(at, above, reading));
    reading.asked.set(at, there);
    return there;
  };
  const passed: Way["passed"][number][] = [];
  const rest: string[] = [];
  const goes = (text: string): void => void rest.unshift(...text.split("/").filter((part) => part !== "" && part !== "."));
  const comes = (at: string, there: There): { at: string; there: There } => {
    if (reading.every || there.mark !== "nothing") passed.push({ at, mark: there.mark, rest: [...rest] });
    return { at, there };
  };
  goes(path);
  let here = comes("/", yield* take(ask("/", null)));
  let [stands, sure] = [true, here.there.sure];
  for (let links = 0, part = rest.shift(); part !== undefined; part = rest.shift()) {
    const next = part === ".." ? dirname(here.at) : join(here.at, part);
    const there: There = part === ".." || stands ? yield* take(ask(next, here.there)) : { is: "nothing", mark: "nothing", sure };
    sure &&= there.sure;
    if (typeof there.is === "object" && links++ < LINKS) {
      goes(there.is.link);
      if (isAbsolute(there.is.link)) here = comes("/", yield* take(ask("/", null)));
      continue;
    }
    stands &&= there.is === "folder" || there.is === "other";
    here = comes(next, there);
  }
  const below: Way[] = [];
  const end = here;
  for (const name of end.there.is === "folder" ? names : []) {
    const { is, look } = yield* entryAt(join(end.at, name), reading);
    sure &&= look !== undefined;
    if (is !== "folder" && typeof is !== "object") continue;
    const way = yield* along(`${path}/${name}`, [], reading);
    below.push(way);
    sure &&= way.sure;
  }
  return { passed, place: end.at, stands, below, sure };
}

/**
 * The ways along some paths, with what they stood on, in the turns it is asked
 * in (`turnsOf`). They are given again where each of it is what it was, so a
 * start asks the disk no more than that:
 *
 * - each folder on a way. The system writes a folder's time anew when an entry
 *   of it is made, removed, renamed or put in another's place. So one that is
 *   what it was holds by each name what it held: no `.git`, a link of the same
 *   text, a program that is no link, or nothing;
 * - each thing asked for in `/`, which macOS puts folders in with no new time.
 *
 * A way that no such look can speak for is null here, and each start walks it:
 *
 * - one through a folder on a disk of another kind than that of `/`. Such a
 *   disk can write its times seconds apart, as HFS+ and FAT do, or by the clock
 *   of another machine, or not at all, so a second change can carry the time
 *   of the first;
 * - one through a folder written less than `SETTLED_MS` before it was read,
 *   for the same reason. It is kept once it was read later;
 * - one where the system did not say what stands at a path, as in a folder that
 *   the daemon may not open.
 *
 * What a file by the name `.git` holds is no part of a way, and its reader asks
 * at each start. Each thing is asked after a start began, so a start sees what
 * was changed before it.
 */
interface Kept {
  turns: readonly (readonly [string, Stood])[][];
  ways: readonly (Way | null)[];
}

/** The last ways, by their paths and names, for the life of the process. */
const kept = new Map<string, Kept>();

/** How many of them are kept, the oldest given up first. One is kept for the folders of each `PATH`, and for each folder a `git` starts for. */
const KEPT_WAYS = 256;

/** Whether what stands at a path is what stood there. */
const isStill = (was: Stood, is: Look): boolean => (was && is ? was.ctimeNs === is.ctimeNs && was.dev === is.dev : was === null && is === null);

/**
 * What ways stood on, parted into the turns it is asked in. Each ask of a disk
 * that does not answer holds one of the few threads that every read of the
 * daemon takes, and a disk can be put over any folder of a way. So one path
 * alone is asked below a folder that has not answered: a deepest one, whose
 * answer says that each folder above it answers. Those are asked in the next
 * turn, with one path of each branch that leaves them.
 */
function turnsOf(stood: ReadonlyMap<string, Stood>): [string, Stood][][] {
  const turns: [string, Stood][][] = [];
  const answers = new Map<string, number>();
  const deepest = [...stood].map(([path]) => ({ path, depth: path.split("/").length })).sort((a, b) => b.depth - a.depth);
  for (const { path } of deepest) {
    const above: string[] = [];
    for (let at = path; at !== "/" && !answers.has(at); at = dirname(at)) above.push(at);
    const turn = (answers.get(dirname(above.at(-1) ?? "/")) ?? -1) + 1;
    for (const at of above) {
      const was = stood.get(at);
      answers.set(at, turn);
      if (was !== undefined) (turns[at === path ? turn : turn + 1] ??= []).push([at, was]);
    }
  }
  return turns;
}

/** Whether each of it is what it was. */
function* areStill(turns: Kept["turns"]): Steps<boolean> {
  for (const turn of turns) {
    const looks = yield* take(looksAt(turn.map(([path]) => path)));
    if (!turn.every(([, was], at) => isStill(was, looks[at]))) return false;
  }
  return true;
}

/** What each of the steps gives, taken beside each other where they are waited for. */
const allOf = <T>(steps: readonly Step<T>[]): Step<T[]> => ({ wait: (ended) => Promise.all(steps.map((step) => step.wait(ended))), now: (limitMs) => steps.map((step) => step.now(limitMs)) });

/**
 * The way along each full path, with every folder it comes to in `passed`, and
 * not those alone that hold something by the name `.git`. `ledInto` of
 * `worktree-starts.ts` compares them with the worktrees git lists, and one of
 * those counts whatever stands in it. These are walked anew at each ask and
 * not kept: no ordinary start asks for them, and the kept ones stay short.
 */
export function* everyFolderOn(paths: readonly string[]): Steps<readonly Way[]> {
  const reading: Reading = { every: true, stood: new Map(), asked: new Map(), disks: new Map() };
  return yield* take(allOf(paths.map((path) => once(along(path, [], reading)))));
}

/** The way along each full path. What stands at a place is asked once for all of them. */
export function* waysOf(paths: readonly string[], names: readonly string[] = []): Steps<readonly Way[]> {
  const key = JSON.stringify([paths, names]);
  const before = kept.get(key);
  const still = before !== undefined && (yield* areStill(before.turns)) ? before : null;
  const held = (still?.ways ?? []).filter((way) => way !== null);
  if (still !== null && held.length === paths.length) return held;
  const reading: Reading = { every: false, stood: new Map(still?.turns.flat()), asked: new Map(), disks: new Map() };
  const each = paths.map((path, at): Step<Way> => {
    const way = still?.ways[at] ?? null;
    return way === null ? once(along(path, names, reading)) : { wait: () => Promise.resolve(way), now: () => way };
  });
  const ways = yield* take(allOf(each));
  const sure = ways.map((way) => (way.sure ? way : null));
  if (still !== null && sure.filter((way) => way !== null).length === held.length) return ways;
  kept.delete(key);
  kept.set(key, { turns: turnsOf(reading.stood), ways: sure });
  for (const oldest of kept.keys()) {
    if (kept.size <= KEPT_WAYS) break;
    kept.delete(oldest);
  }
  return ways;
}
