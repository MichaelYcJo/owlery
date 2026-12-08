// The run's world store: a world that several test files of one run name is
// built once, by the first file of the run that asks for it, and every other
// file of the run waits for that build and copies it (issue #1020). vitest
// runs each test file in a process of its own, so a world one file kept in
// its memory was built again by each file that named it. The launcher
// (`scripts/test-in-electron.mjs`) makes the store, a folder inside the run's
// own folder, names it to every process of the run in `OWLERY_TEST_WORLDS`,
// and removes each world it holds once vitest has exited. A run by any other
// means names no store, and each file builds its worlds itself
// (`worlds.ts#sharedWorld`).
//
// A world stands in the store under the SHA-256 of its key, in up to four
// files: the claim, which the first file that asks links into place, holding
// that file's process id; the base, the world's folder, written once the
// build has returned, which the launcher reads to remove the world; and the
// read of the world as JSON, or the build's failure. Each is written whole
// beside its place and moved into it, so a reader finds it whole or not at
// all.
import { createHash, randomUUID } from "node:crypto";
import { existsSync, linkSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";

/** The variable in which the launcher names the run's world store to every process of the run. */
export const WORLDS = "OWLERY_TEST_WORLDS";

/** The ending of the file that holds a stored world's folder, which the launcher reads to remove the world (`scripts/test-in-electron.mjs#removeWorlds`). */
export const BASE = ".base";

/** The folder of the suite's files, from which a key names its module. */
const TEST = __dirname;

/** What a value is, as a sentence names it. */
function kind(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "function") return "a function";
  if (typeof value === "number") return String(value);
  if (typeof value !== "object" || value === null) return `a ${typeof value}`;
  const made = (Object.getPrototypeOf(value) as { constructor?: { name?: string } } | null)?.constructor?.name;
  return made === undefined || made === "" ? "an object of a class" : `a ${made}`;
}

/**
 * Where in `value` a value stands that JSON cannot write as it is, as the
 * path of keys from `at` with what it is, or null where JSON writes all of
 * it and reads it back the same: null, a boolean, a string, a finite number,
 * and arrays with no hole and plain objects with no symbol key that hold
 * only such values.
 */
export function unwritable(value: unknown, at = "the arguments"): string | null {
  if (value === null || typeof value === "string" || typeof value === "boolean") return null;
  if (typeof value === "number" && Number.isFinite(value)) return null;
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index++) {
      const found = index in value ? unwritable(value[index], `${at}[${String(index)}]`) : `a hole at ${at}[${String(index)}]`;
      if (found !== null) return found;
    }
    return null;
  }
  if (typeof value === "object") {
    const prototype = Object.getPrototypeOf(value) as unknown;
    if (prototype !== Object.prototype && prototype !== null) return `${kind(value)} at ${at}`;
    if (Object.getOwnPropertySymbols(value).length > 0) return `a symbol key at ${at}`;
    for (const [key, item] of Object.entries(value)) {
      const found = unwritable(item, `${at}.${key}`);
      if (found !== null) return found;
    }
    return null;
  }
  return `${kind(value)} at ${at}`;
}

/**
 * The key of a shared build: the path of `module` from `apps/desktop/test`,
 * the function's name and its arguments as JSON, as
 * `chain-run.ts#stageWorld("built")`, so two files share a build only where
 * all three are the same. It throws where `module` stands outside
 * `apps/desktop/test`, and where the arguments hold a value JSON cannot
 * write (`unwritable`), since no other file could name the same build.
 */
export function worldKey(module: string, name: string, args: readonly unknown[]): string {
  const path = relative(TEST, resolve(TEST, module));
  if (path === "" || path.startsWith("..") || isAbsolute(path)) throw new Error(`A shared world names its build's module ${module}, which is no module of apps/desktop/test.`);
  const found = unwritable(args);
  if (found !== null) throw new Error(`A shared world of ${path}#${name} is given ${found}, which JSON cannot write, so no other file could name the same build: a world built from it is its file's own, world(build).`);
  return `${path}#${name}(${JSON.stringify(args).slice(1, -1)})`;
}

/** Throws where `module`, from `apps/desktop/test`, exports no `build` under the build's own name, which the key names. */
export async function exportedBy(module: string, build: (...args: never[]) => unknown): Promise<void> {
  const exported = (await import(resolve(TEST, module))) as Record<string, unknown>;
  if (exported[build.name] !== build) throw new Error(`A shared world names the build ${module}#${build.name}, and ${module} exports no such function under that name: its key names the module that exports the build and the build's own name.`);
}

/** How an asker is known and waits: its process id, the time between two looks at the store, and whether a process still runs. */
export interface Asking {
  pid: number;
  pollMs: number;
  alive: (pid: number) => boolean;
}

/** Whether the process of `pid` still runs: a signal 0 reaches it, or reaches a process this one may not signal. */
function running(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** Writes `text` whole beside `path`, then moves it into place. */
function settle(path: string, text: string): void {
  const beside = `${path}-${randomUUID()}`;
  writeFileSync(beside, text);
  renameSync(beside, path);
}

/** Links a claim holding `pid` into the place of the claim of `at`, and gives whether this asker made it: false where another asker's claim stood there. */
function claimed(at: string, pid: number): boolean {
  const beside = `${at}.claim-${randomUUID()}`;
  writeFileSync(beside, String(pid));
  try {
    linkSync(beside, `${at}.claim`);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw error;
  } finally {
    rmSync(beside, { force: true });
  }
}

/** The place in `store` of the files of the world of `key`, to which each file's ending is added. It throws where `store` is no absolute path. */
export function placeOf(store: string, key: string): string {
  if (!isAbsolute(store)) throw new Error(`A world store is an absolute path the launcher names in ${WORLDS}, and the store given is ${JSON.stringify(store)}.`);
  return join(store, createHash("sha256").update(key).digest("hex"));
}

/** The read the store holds for `at`, undefined where the build has not finished, and a throw that names `key` with the build's error where it failed. */
function outcome<R>(at: string, key: string): R | undefined {
  if (existsSync(`${at}.world`)) return JSON.parse(readFileSync(`${at}.world`, "utf8")) as R;
  if (existsSync(`${at}.failed`)) throw new Error(`The shared world ${key} failed in the file that built it, and no file of this run builds it again: ${readFileSync(`${at}.failed`, "utf8")}`);
  return undefined;
}

/**
 * The world of `key` in the run's world store `store`, as `read` reads it.
 * The first asker of the run builds it with `build` and `read`, writes the
 * world's folder and then its read or its failure in the store, and gives the
 * read or throws the build's error. Every other asker waits for that build
 * and gives its read, or throws naming `key` with the build's error, or with
 * the building process where that process ended before the build finished;
 * no asker builds it again. What each asker gives is the read as JSON wrote
 * it and read it back, so the builder's files and every other file take the
 * same value. Nothing here removes a world: the launcher does, by the base.
 * It throws where `store` is no absolute path, which no launcher names.
 */
export async function storedWorld<T extends { base: string }, R>(store: string, key: string, build: () => T | Promise<T>, read: (value: T) => R, asking: Partial<Asking> = {}): Promise<R> {
  const { pid = process.pid, pollMs = 20, alive = running } = asking;
  const at = placeOf(store, key);
  if (claimed(at, pid)) {
    try {
      const value = await build();
      settle(`${at}${BASE}`, value.base);
      const given = JSON.parse(JSON.stringify(read(value))) as R;
      settle(`${at}.world`, JSON.stringify(given));
      return given;
    } catch (error) {
      settle(`${at}.failed`, error instanceof Error ? error.message : String(error));
      throw error;
    }
  }
  for (;;) {
    const given = outcome<R>(at, key);
    if (given !== undefined) return given;
    const builder = Number(readFileSync(`${at}.claim`, "utf8"));
    if (!alive(builder)) {
      const late = outcome<R>(at, key);
      if (late !== undefined) return late;
      throw new Error(`The shared world ${key} was not built: the process ${String(builder)} that built it ended before its build finished, and no file of this run builds it again.`);
    }
    await new Promise((done) => setTimeout(done, pollMs));
  }
}
