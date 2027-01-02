// The way the system takes along a full path, with each link on it followed: the
// folders it comes to, and which of them hold something by the name `.git`.
// `worktree-starts.ts` reads from it where a `git` starts and which folders of
// `PATH` it is looked for in. That is asked at every start of a `git` and a
// `gh`, for every folder of `PATH`, so the ways are kept with what they stood
// on, and a start asks the disk no more than whether that is what it was
// (`Kept`). No way is kept on the disk.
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

/** A folder a way comes to: what stands in it by the name `.git`, and whether what it is says what it holds (`Kept`). */
interface Folder {
  mark: Entry;
  tells: boolean;
}

/** What stands at a path of a way, and the folder where one does. */
interface There {
  is: Entry;
  folder: Folder | null;
}

/** What was looked at once: null where nothing stood, and otherwise the disk it stood on and its time there. Another thing in its place has one or the other of its own, or the folder that holds it a new time. */
type Stood = Pick<BigIntStats, "dev" | "ctimeNs"> | null;

/** One reading of some ways: what it looked at that the ways stand on, whether the system said of everything what stands there, and each path and each disk it asked for, which it asks once. */
interface Reading {
  stood: Map<string, Stood>;
  whole: boolean;
  asked: Map<string, Step<There>>;
  disks: Map<bigint, Step<boolean>>;
}

/** What stands at the path. It is noted for the reading where the folder that holds it does not tell it. */
function* entryAt(path: string, tells: boolean, reading: Reading): Steps<{ is: Entry; look: Look }> {
  const [look] = yield* take(looksAt([path]));
  const link = look?.isSymbolicLink() === true ? yield* take(linkAt(path)) : null;
  if (look === undefined || (look?.isSymbolicLink() === true && link === null)) {
    reading.whole = false;
    return { is: "nothing", look };
  }
  if (!tells) reading.stood.set(path, look && { dev: look.dev, ctimeNs: look.ctimeNs });
  return { is: look === null ? "nothing" : link !== null ? { link } : look.isDirectory() ? "folder" : "other", look };
}

/** How long a folder has to have stood as it is before what it is says what it holds. */
const SETTLED_MS = 2000;

/** What stands at the path, which is `/` or stands in the folder `above`. */
function* thereAt(path: string, above: Folder | null, reading: Reading): Steps<There> {
  if (path === "/") return { is: "folder", folder: { tells: false, mark: (yield* entryAt("/.git", false, reading)).is } };
  if (above === null) return { is: "nothing", folder: null };
  // The time is read before the look, so a look that is heard of late does not count as a later one.
  const now = Date.now();
  const { is, look } = yield* entryAt(path, above.tells, reading);
  if (is !== "folder" || !look) return { is, folder: null };
  const { dev, ctimeNs } = look;
  const kind = reading.disks.get(dev) ?? once(take(onKindOfRoot(path)));
  reading.disks.set(dev, kind);
  const tells = now - Number(ctimeNs / 1_000_000n) > SETTLED_MS && (yield* take(kind));
  reading.stood.set(path, { dev, ctimeNs });
  return { is, folder: { tells, mark: (yield* entryAt(join(path, ".git"), tells, reading)).is } };
}

/** The way the system takes along a full path: each folder it comes to that holds something by the name `.git`, `/` first, with what that is and the parts of the path still to go, those of each link followed so far among them; the place the way ends at; whether anything stands there; and the way to each link and each folder that stands there by one of the names asked for with the path. The part of a path that does not stand is taken as it is written. */
export interface Way {
  passed: readonly { at: string; mark: Entry; rest: readonly string[] }[];
  place: string;
  stands: boolean;
  below: readonly Way[];
}

/** How many links a way follows before its next one counts as nothing that stands. macOS follows 32. */
const LINKS = 32;

/** Goes along a full path, and asks of each part what stands there. */
function* along(path: string, names: readonly string[], reading: Reading): Steps<Way> {
  const ask = (at: string, above: Folder | null): Step<There> => {
    const there = reading.asked.get(at) ?? once(thereAt(at, above, reading));
    reading.asked.set(at, there);
    return there;
  };
  const passed: Way["passed"][number][] = [];
  const rest: string[] = [];
  const goes = (text: string): void => void rest.unshift(...text.split("/").filter((part) => part !== "" && part !== "."));
  const comes = (at: string, folder: Folder | null): { at: string; folder: Folder | null } => {
    if (folder !== null && folder.mark !== "nothing") passed.push({ at, mark: folder.mark, rest: [...rest] });
    return { at, folder };
  };
  goes(path);
  let here = comes("/", (yield* take(ask("/", null))).folder);
  let stands = true;
  for (let links = 0, part = rest.shift(); part !== undefined; part = rest.shift()) {
    const next = part === ".." ? dirname(here.at) : join(here.at, part);
    const there: There = part === ".." || stands ? yield* take(ask(next, here.folder)) : { is: "nothing", folder: null };
    if (typeof there.is === "object" && links++ < LINKS) {
      goes(there.is.link);
      if (isAbsolute(there.is.link)) here = comes("/", (yield* take(ask("/", null))).folder);
      continue;
    }
    stands &&= there.is === "folder" || there.is === "other";
    here = comes(next, there.folder);
  }
  const below: Way[] = [];
  const end = here;
  if (end.folder !== null) {
    for (const name of names) {
      const { is } = yield* entryAt(join(end.at, name), end.folder.tells, reading);
      if (is === "folder" || typeof is === "object") below.push(yield* along(`${path}/${name}`, [], reading));
    }
  }
  return { passed, place: end.at, stands, below };
}

/**
 * The ways along some paths, with what they stood on. They are given again
 * where each of it is what it was, so a start asks the disk no more than that:
 *
 * - each folder on a way. The system writes a folder's time anew when an entry
 *   of it is made, removed, renamed or put in another's place. So one that is
 *   what it was holds by each name what it held: no `.git`, a link of the same
 *   text, a program that is no link, or nothing;
 * - each thing asked for in a folder that does not say so much by what it is.
 *   That is `/`, which macOS puts folders in with no new time; a folder on a
 *   disk of another kind than that of `/`, such as one of a network or a FAT
 *   stick; and one that was written less than `SETTLED_MS` before it was read,
 *   since a second change can carry the same time.
 *
 * Where the system did not say what stands at a path, the ways are not kept.
 * What a file by the name `.git` holds is no part of them, and its reader asks
 * at each start. Each thing is asked after a start began, so a start sees what
 * was changed before it.
 */
interface Kept {
  turns: readonly (readonly [string, Stood])[][];
  ways: readonly Way[];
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

/** The way along each full path. What stands at a place is asked once for all of them. */
export function* waysOf(paths: readonly string[], names: readonly string[] = []): Steps<readonly Way[]> {
  const key = JSON.stringify([paths, names]);
  const before = kept.get(key);
  if (before !== undefined && (yield* areStill(before.turns))) return before.ways;
  const reading: Reading = { stood: new Map(), whole: true, asked: new Map(), disks: new Map() };
  const each = paths.map((path) => once(along(path, names, reading)));
  const ways = yield* take({ wait: (ended) => Promise.all(each.map((way) => way.wait(ended))), now: (limitMs) => each.map((way) => way.now(limitMs)) });
  kept.delete(key);
  if (reading.whole) kept.set(key, { turns: turnsOf(reading.stood), ways });
  for (const oldest of kept.keys()) {
    if (kept.size <= KEPT_WAYS) break;
    kept.delete(oldest);
  }
  return ways;
}
