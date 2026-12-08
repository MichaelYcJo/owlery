// A world built once and copied for each case: the repositories, worktrees,
// remotes and run folders a case starts from, under one temporary folder.
// Building a world starts git some tens of times, and copying it starts
// nothing. A world whose build is a function another module of the suite
// exports is built once for a run of the launcher, by the first file that
// asks, and every file of the run copies that build (`world-store.ts`); a
// world whose build is its file's own body is built once in its file. A
// stand-in of a world (`test/stand-ins.ts`) stays a hard link to the run's
// wrapper in each copy, so a copy holds no newly written executable.
import { chmodSync, copyFileSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { inflateSync } from "node:zlib";
import { afterAll, beforeAll } from "vitest";
import { removeFolder } from "./remove-folder";
import { exportedBy, storedWorld, WORLDS, worldKey } from "./world-store";

/** What a case does at its end, in the reverse of the order it was pushed. */
type Cleanups = (() => Promise<void> | void)[];

/** A built world as `readWorld` read it: its value, which of its files name its folder, and which are stand-ins. */
export interface WorldRead<T extends { base: string }> {
  value: T;
  /** The name of the world's folder, which a copy writes as its own wherever the build wrote it. */
  name: string;
  /** Each regular file, from the folder, whose bytes hold the name. */
  naming: string[];
  /** The wrapper `OWLERY_TEST_STAND_IN` named at the read, and each file, from the folder, that is a hard link to it. */
  standIns: { wrapper: string; files: string[] };
}

/** Each entry under the folder, from it, with what kind of entry it is, the folders before what they hold. */
function entries(folder: string, under = ""): { path: string; kind: "folder" | "file" | "link" }[] {
  return readdirSync(join(folder, under), { withFileTypes: true }).flatMap((entry) => {
    const path = join(under, entry.name);
    if (entry.isSymbolicLink()) return [{ path, kind: "link" as const }];
    if (entry.isDirectory()) return [{ path, kind: "folder" as const }, ...entries(folder, path)];
    if (entry.isFile()) return [{ path, kind: "file" as const }];
    throw new Error(`A world holds ${path}, which is no folder, file or link, and a copy copies those alone.`);
  });
}

/** Whether a path is a loose object of a repository's git, which git stores compressed. */
const LOOSE_OBJECT = /(?:^|\/)objects\/[0-9a-f]{2}\/[0-9a-f]{38}$/u;

/** Each place in a value that holds a function, by its keys from the value. */
function functionsIn(value: unknown, at: string[] = []): string[] {
  if (typeof value === "function") return [at.join(".")];
  if (Array.isArray(value)) return value.flatMap((item, index) => functionsIn(item, [...at, String(index)]));
  if (value !== null && typeof value === "object") return Object.entries(value).flatMap(([key, item]) => functionsIn(item, [...at, key]));
  return [];
}

/** The value with the name written as the other wherever a string of it holds the name. */
function renamed<T>(value: T, from: string, to: string): T {
  if (typeof value === "string") return value.split(from).join(to) as T;
  if (Array.isArray(value)) return value.map((item: unknown) => renamed(item, from, to)) as T;
  if (value !== null && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, renamed(item, from, to)])) as T;
  return value;
}

/**
 * Reads a built world: which of its files name its folder, by the folder's
 * own name, which `mkdtemp` made unique, so each spelling of the folder's
 * path is found, and which are stand-ins, by their device and inode, which
 * are the wrapper's. It throws where a value of the world holds a function,
 * and where a loose object of a repository holds the name, which a copy
 * could not rewrite. A pack git made is not read.
 */
export function readWorld<T extends { base: string }>(value: T): WorldRead<T> {
  const [held] = functionsIn(value);
  if (held !== undefined) throw new Error(`A world's value holds a function at ${held}, and a copy gives the value with each string that names the build's folder rewritten, which a function's own text is not.`);
  const name = basename(value.base);
  const bytes = Buffer.from(name);
  const naming: string[] = [];
  const wrapper = process.env.OWLERY_TEST_STAND_IN ?? "";
  const linked = wrapper === "" ? undefined : statSync(wrapper);
  const standIns: string[] = [];
  for (const { path, kind } of entries(value.base)) {
    if (kind !== "file") continue;
    const stat = statSync(join(value.base, path));
    if (linked !== undefined && stat.ino === linked.ino && stat.dev === linked.dev) {
      standIns.push(path);
      continue;
    }
    const text = readFileSync(join(value.base, path));
    if (LOOSE_OBJECT.test(path) && inflateSync(text).includes(bytes)) throw new Error(`A world's git keeps the name of its folder, ${name}, in an object of ${path}, and a copy cannot rewrite what git stores compressed, so a world keeps its paths out of what it commits.`);
    if (text.includes(bytes)) naming.push(path);
  }
  return { value, name, naming, standIns: { wrapper, files: standIns } };
}

/**
 * Copies a world read by `readWorld` to a new temporary folder beside its
 * own, with no process: each folder, file and link, each with its mode,
 * the name of the new folder written in place of the build's in each file
 * that held it and in each link's target, and each stand-in as a hard link
 * to the wrapper, whose text beside it is such a file, and gives the value
 * with the same written in each of its strings. The copy is removed at the
 * case's cleanup.
 */
export function copyWorld<T extends { base: string }>(read: WorldRead<T>, cleanups: Cleanups): T {
  const from = read.value.base;
  const to = realpathSync(mkdtempSync(join(dirname(from), "owlery-world-")));
  cleanups.push(() => removeFolder(to));
  const name = basename(to);
  const naming = new Set(read.naming);
  const standIns = new Set(read.standIns.files);
  const all = entries(from);
  for (const { path, kind } of all) {
    const source = join(from, path);
    const target = join(to, path);
    if (kind === "folder") mkdirSync(target);
    else if (kind === "link") symlinkSync(readlinkSync(source).split(read.name).join(name), target);
    else if (standIns.has(path)) linkSync(read.standIns.wrapper, target);
    else if (naming.has(path)) writeFileSync(target, Buffer.from(readFileSync(source, "latin1").split(read.name).join(name), "latin1"), { mode: statSync(source).mode & 0o7777 });
    else copyFileSync(source, target);
  }
  // A folder takes its mode once what it holds is written, the deepest first, since a folder the build made unwritable takes no file.
  for (const { path } of all.filter(({ kind }) => kind === "folder").reverse()) chmodSync(join(to, path), statSync(join(from, path)).mode & 0o7777);
  return renamed(read.value, read.name, name);
}

/**
 * A world of the file or the group whose body calls it alone: built by
 * `build` in a `beforeAll`, so no case's time holds the build, read there by
 * `readWorld`, and removed in an `afterAll`. `copy` gives a case a copy of it
 * (`copyWorld`). A world whose build is a function another module exports is
 * `sharedWorld`'s.
 */
export function world<T extends { base: string }>(build: () => T | Promise<T>): { copy(cleanups: Cleanups): Promise<T> } {
  let read: WorldRead<T> | undefined;
  beforeAll(async () => {
    read = readWorld(await build());
  });
  afterAll(() => {
    if (read !== undefined) removeFolder(read.value.base);
  });
  return {
    copy: async (cleanups) => {
      if (read === undefined) throw new Error("A world is built in a beforeAll of the file or the group that names it, so a copy is taken in a case.");
      return copyWorld(read, cleanups);
    },
  };
}

/**
 * A world whose build is `build`, a function `module`, a path from
 * `apps/desktop/test`, exports, given `args`, for the cases of the file or
 * the group whose body calls it. In a run that names a world store
 * (`world-store.ts#WORLDS`), it is built once for the run, in a `beforeAll`
 * of the first file that asks for it, and every other file of the run waits
 * there for that build; no file removes it, and the launcher does. In a run
 * that names none, it is built and removed in the file as `world` builds
 * one. It throws where it is called where `args` hold a value JSON cannot
 * write (`world-store.ts#worldKey`), and in its `beforeAll` where `module`
 * exports no `build` under the build's name.
 */
export function sharedWorld<A extends unknown[], T extends { base: string }>(module: string, build: (...args: A) => T | Promise<T>, ...args: A): { copy(cleanups: Cleanups): Promise<T> } {
  const key = worldKey(module, build.name, args);
  const store = process.env[WORLDS] ?? "";
  if (store === "")
    return world(async () => {
      await exportedBy(module, build);
      return build(...args);
    });
  let read: WorldRead<T> | undefined;
  beforeAll(async () => {
    await exportedBy(module, build);
    read = await storedWorld(store, key, () => build(...args), (value) => readWorld(value));
  });
  return {
    copy: async (cleanups) => {
      if (read === undefined) throw new Error("A world is built in a beforeAll of the file or the group that names it, so a copy is taken in a case.");
      return copyWorld(read, cleanups);
    },
  };
}
