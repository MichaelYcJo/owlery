// A build's daemon files outside the app's folder. A daemon outlives the app
// and goes on reading its script, the chain command, the second thread of its
// stop, the thread that reads the files git ignores, the program a crafter's
// git stores the records by, the role bundle and the modules the build leaves outside those scripts, and an update or a
// person replaces the app's folder whole. So the packaged app starts its
// daemon from a copy of those files in `builds/` of the run folder, under the
// name of the daemon's build, and removes each copy but the one the daemon
// that answers was started from. It also says whether a daemon was started
// from inside the app's folder, which the update's restart reads (./update).
// The build writes into the daemon's script
// the hash of the copy's other files (`copyHash`), so a change of any of them
// makes another build. An app started from a checkout starts its
// daemon from `dist/`, which a developer rebuilds on purpose. The folders,
// whether the app is packaged and the acts that find and start a daemon are
// passed in, and the module imports nothing of Electron, so the cases run
// without the app.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { copyFile, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { buildOf } from "../daemon/discovery";
import { DaemonEnded } from "./daemon-client";

/** The files of the app's `dist/` a daemon reads from the folder of its script: the script, the chain command, the second thread of its stop (`src/daemon/held-stop.ts`), the thread that reads the files git ignores (`src/daemon/ignored-reads.ts`), the program a crafter's git stores the records by (`src/daemon/record-filter-main.ts`) and the role bundle. A source map is none of them. */
export const DIST_MEMBERS = ["daemon.js", "chain.js", "held-stop.js", "ignored-files.js", "record-filter.js", "bundle"] as const;

/**
 * The modules `build.mjs` leaves outside the daemon's script and the chain
 * command, which Node finds under `node_modules` above the script. A copy
 * holds the folder of each one the app's `node_modules` holds: a package
 * holds `node-pty` and `ws`, and `ws` loads the other two only where they
 * stand. `build.mjs` leaves these out of the daemon's script by this list,
 * and the case of the built daemon run from a copy holds it against the build.
 */
export const OUTSIDE_MODULES = ["node-pty", "ws", "bufferutil", "utf-8-validate"] as const;

/**
 * The hash of every member of a copy but `daemon.js`, read from the folders a
 * copy is made from: `chain.js`, `held-stop.js`, `ignored-files.js`, `record-filter.js` and the
 * folder `bundle` of the build's output `dist`, and the folder of each module of `OUTSIDE_MODULES` that
 * `nodeModules` holds. It is the SHA-256 over each folder's and each file's
 * path in the copy, in the order of their names, and each file's bytes, so
 * a file's bytes, a file added, removed or renamed, and a module that stands
 * in one app alone each change it. Symbolic links are followed, as a copy
 * follows them. `build.mjs` writes it into the bytes of `daemon.js`, so the
 * build `buildOf` names changes with any file of the copy. Throws where a
 * member of the output cannot be read.
 */
export function copyHash(dist: string, nodeModules: string): string {
  const hash = createHash("sha256");
  const add = (from: string, path: string): void => {
    if (statSync(from).isDirectory()) {
      hash.update(`folder ${path}\0`);
      for (const name of readdirSync(from).sort()) add(join(from, name), `${path}/${name}`);
      return;
    }
    const bytes = readFileSync(from);
    hash.update(`file ${path} ${bytes.length}\0`).update(bytes);
  };
  for (const name of DIST_MEMBERS) if (name !== "daemon.js") add(join(dist, name), name);
  for (const name of OUTSIDE_MODULES) {
    const from = join(nodeModules, name);
    if (existsSync(from)) add(from, `node_modules/${name}`);
  }
  return hash.digest("hex");
}

/** A copy that a start is writing stands under a name that is no build's, as `buildOf` gives one, and names the process that writes it. */
const PARTIAL_NAME = /^\.partial-(\d+)-[0-9a-f]+$/u;

/** The folder of a run folder that holds the copies of builds. */
export function buildsFolder(runDir: string): string {
  return join(runDir, "builds");
}

/** What the window shows where the copy cannot be made: the folder, and what refused. */
export function copyRefusal(folder: string, refused: string): string {
  return `Owlery could not copy the files of its background process into ${folder}, so it started none: ${refused}`;
}

/** Whether a copy may be run: its script has the bytes of the build it is named for. A script that is absent or cannot be read has none. */
export function mayRun(copy: string, build: string): boolean {
  return buildOf(join(copy, "daemon.js")) === build;
}

/**
 * Whether a daemon runs from inside the app's folder `app`, which an update
 * replaces whole: the script its `daemon.json` names stands under `app`, or
 * the file names none, as a daemon of a build before the copies left it
 * (`Discovery.script`). A daemon started from a copy under `builds/` stands
 * outside it.
 */
export function startedInside(script: string | undefined, app: string): boolean {
  if (script === undefined) return true;
  const path = relative(app, script);
  return path !== "" && path !== ".." && !path.startsWith(`..${sep}`);
}

/** True while a process with this id exists. One of another user is there, and answers EPERM. */
function exists(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** Whether a name under `builds/` is that of a copy a living process is writing. */
function beingWritten(name: string): boolean {
  const writer = PARTIAL_NAME.exec(name)?.[1];
  return writer !== undefined && exists(Number(writer));
}

/**
 * Copies a file, or a folder with everything under it, following each
 * symbolic link, so the copy names no place of the app. Each file keeps its
 * mode, an executable's among them, and takes none of its source's extended
 * attributes: Node's `copyFile` copies the bytes and the mode alone, so no
 * file of the copy carries `com.apple.quarantine`.
 */
async function copyTree(from: string, to: string): Promise<void> {
  if ((await stat(from)).isDirectory()) {
    await mkdir(to, { recursive: true });
    for (const name of await readdir(from)) await copyTree(join(from, name), join(to, name));
    return;
  }
  await copyFile(from, to);
}

/**
 * The script of a copy of the app's daemon files that may be run, in
 * `builds/<build>/` of the run folder, where `<build>` is the build of the
 * app's own `dist/daemon.js`. A copy that stands there and may be run is
 * given as it is, with no file written. Otherwise the copy is written under
 * a name of its own beside it and takes the build's name once every member
 * stands in it, so a folder under a build's name is whole or not there. A
 * folder under that name that may not be run is replaced, and a whole copy
 * another start placed first is taken in place of this one.
 *
 * Rejects with `copyRefusal`'s sentence where the copy cannot be made, and
 * leaves no part of its own copy then.
 */
export async function wholeCopy(appDir: string, runDir: string): Promise<string> {
  const builds = buildsFolder(runDir);
  const appScript = join(appDir, "dist", "daemon.js");
  const build = buildOf(appScript);
  if (build === undefined) throw new Error(copyRefusal(builds, `${appScript} cannot be read`));
  const copy = join(builds, build);
  const script = join(copy, "daemon.js");
  if (mayRun(copy, build)) return script;
  const partial = join(builds, `.partial-${process.pid}-${randomBytes(6).toString("hex")}`);
  try {
    await mkdir(builds, { recursive: true });
    await mkdir(partial);
    for (const name of DIST_MEMBERS) await copyTree(join(appDir, "dist", name), join(partial, name));
    for (const name of OUTSIDE_MODULES) {
      const from = join(appDir, "node_modules", name);
      if (existsSync(from)) await copyTree(from, join(partial, "node_modules", name));
    }
    try {
      await rename(partial, copy);
      return script;
    } catch (error) {
      // Something stands under the build's name: a whole copy another start placed, or one that may not be run.
      if (!existsSync(copy)) throw error;
    }
    if (mayRun(copy, build)) {
      await rm(partial, { recursive: true, force: true });
      return script;
    }
    await rm(copy, { recursive: true, force: true });
    await rename(partial, copy);
    return script;
  } catch (error) {
    await rm(partial, { recursive: true, force: true }).catch(() => undefined);
    throw new Error(copyRefusal(builds, error instanceof Error ? error.message : String(error)));
  }
}

/**
 * Removes each folder under `builds/` of the run folder but the one that
 * holds `script`, the script the daemon that answers runs, and a copy a
 * living process is writing. Where `script` stands in no folder under
 * `builds/`, as for a daemon of a build before `daemon.json` named its
 * script and one started from a checkout, no copy stays. A folder that cannot
 * be removed stays until the next removal, and the daemon that answers is
 * given all the same.
 */
export async function removeOtherCopies(runDir: string, script: string | undefined): Promise<void> {
  const builds = buildsFolder(runDir);
  const kept = script !== undefined && resolve(dirname(dirname(script))) === resolve(builds) ? basename(dirname(script)) : undefined;
  let names: string[];
  try {
    names = await readdir(builds);
  } catch {
    // No copy was ever made on this run folder.
    return;
  }
  for (const name of names) {
    if (name === kept || beingWritten(name)) continue;
    await rm(join(builds, name), { recursive: true, force: true }).catch(() => undefined);
  }
}

/** What `findOrStart` is handed. */
export interface DaemonStartActs<Found extends { script?: string }> {
  /** The folder that holds the app's `dist/` and `node_modules/`. */
  appDir: string;
  /** The run folder, which holds `builds/`. */
  runDir: string;
  /** Whether the app is packaged. Only a packaged app starts its daemon from a copy. */
  packaged: boolean;
  /** The daemon that answers on the run folder, or nothing. */
  answering: () => Promise<Found | undefined>;
  /** Finds the daemon that answers, or starts one from `script`. Rejects with a `DaemonEnded` where the process it started ended before it answered, and not where another daemon's hold on the run folder ended it (./daemon-client, `ensureDaemon`). */
  start: (script: string) => Promise<Found>;
}

/**
 * The daemon a start of the app attaches to: the one that answers, or one it
 * starts where none does. A packaged app starts it from the copy `wholeCopy`
 * gives, and an app started from a checkout from its own `dist/daemon.js`.
 * Once a daemon answers, found or started, it removes each copy but the one
 * that daemon was started from (`removeOtherCopies`).
 *
 * Rejects with `copyRefusal`'s sentence where the copy cannot be made, and
 * starts no daemon then, not from inside the app's folder either. Rejects
 * with the start's error where the start fails, and where that is a
 * `DaemonEnded` of a process started from a copy, removes that copy, so the
 * next start makes it again. Another daemon's hold on the run folder
 * makes no such error, and that daemon may run from the copy.
 */
export async function findOrStart<Found extends { script?: string }>(acts: DaemonStartActs<Found>): Promise<Found> {
  const found = (await acts.answering()) ?? (await startFromFiles(acts));
  await removeOtherCopies(acts.runDir, found.script);
  return found;
}

/** Starts the daemon from the copy where the app is packaged, and from `dist/` otherwise. */
async function startFromFiles<Found extends { script?: string }>(acts: DaemonStartActs<Found>): Promise<Found> {
  if (!acts.packaged) return acts.start(join(acts.appDir, "dist", "daemon.js"));
  const script = await wholeCopy(acts.appDir, acts.runDir);
  try {
    return await acts.start(script);
  } catch (error) {
    if (error instanceof DaemonEnded) await rm(dirname(script), { recursive: true, force: true }).catch(() => undefined);
    throw error;
  }
}
