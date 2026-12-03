// The guard of every layer against a reach of this repository by a path no
// declaration covers, which the configuration loads as a setup file of each
// project (`vitest.config.mts`). A reach is one of two acts of a case's own
// process: the read of a file's content or of a folder's entries, and the
// start of a process whose command, one of its arguments, or the value of one
// of its environment variables names a path. A reach is undeclared where its
// path exists under the repository's top, stands under none of the excluded
// roots, and is no place, nor under one, that `ownFile` or `ownPath` of
// `own-repository.ts` returned in the running test file's run.
//
// This arm records and refuses nothing. Where `OWLERY_REACHES` names a file,
// it appends to that file one line for each undeclared reach, before the act,
// as `<test file>\t<act>\t<path>\n`, the test file and the path each from the
// top and the act `read` or `start`. Where the variable is unset, it wraps
// nothing. It wraps the functions of the built-in modules `node:fs` and
// `node:child_process` that read or start, so a case reaches them wrapped
// whether it imports or requires them, and so does code of a package.
import { createRequire, syncBuiltinESMExports } from "node:module";
import { delimiter, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { expect } from "vitest";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** The folders under the top whose reads the suite already owns: git's own, the built app's (K8), and the suite's own files and fixtures. Each `node_modules` folder is excluded too, wherever it stands. */
const EXCLUDED = [".git", "apps/desktop/dist", "apps/desktop/test"];

/** The mark of a wrapper, which a case reads to see whether a function is wrapped. */
const MARK = Symbol.for("owlery.reach-guard");

/** Where a reach is judged: the top, the folder a relative path resolves against, the places declared, by their absolute paths, and whether a path exists. */
export type Judged = { top: string; base: string; declared: readonly string[]; exists: (path: string) => boolean };

/**
 * The path from `top`, with `/` between names, that `target` names where it
 * is an undeclared reach, and null where it is none. `target` resolves
 * against `base`. It is a reach where it stands under `top` and is not `top`
 * itself, no name of it is `node_modules`, it stands under none of
 * `EXCLUDED`, it is no place of `declared` nor under one, and it exists.
 */
export function reachOf(target: string, { top, base, declared, exists }: Judged): string | null {
  const path = resolve(base, target);
  const fromTop = relative(top, path);
  if (fromTop === "" || fromTop === ".." || fromTop.startsWith(`..${sep}`) || isAbsolute(fromTop)) return null;
  const names = fromTop.split(sep);
  if (names.includes("node_modules")) return null;
  const named = names.join("/");
  if (EXCLUDED.some((root) => named === root || named.startsWith(`${root}/`))) return null;
  if (declared.some((place) => path === place || path.startsWith(`${place}${sep}`))) return null;
  return exists(path) ? named : null;
}

/** What an act names: the paths it reaches, and the folder a relative one resolves against where it is not the process's own. */
type Named = { targets: unknown[]; base?: unknown; start?: boolean };

/** The path a function of `node:fs` or `node:child_process` is given as `value`, or null for a descriptor or anything else that names no path. */
function pathOf(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value instanceof URL) return value.protocol === "file:" ? fileURLToPath(value) : null;
  if (Buffer.isBuffer(value)) return value.toString();
  return null;
}

/** `value` where it is an object of options, and an empty one otherwise. */
const optionsOf = (value: unknown): { cwd?: unknown; env?: unknown } => (value !== null && typeof value === "object" && !Array.isArray(value) ? value : {});

/** Whether an open with `flags` can read: no flags, or a callback in their place, a string that holds `r` or `+`, or a number whose access mode is not write-only. */
function readsWith(flags: unknown): boolean {
  if (typeof flags === "string") return flags.includes("r") || flags.includes("+");
  if (typeof flags === "number") return (flags & 3) !== 1;
  return true;
}

/** The path a function reads first, its first argument. */
const first = (args: unknown[]): Named => ({ targets: [args[0]] });

/** The path an open reads, where its flags let it read. */
const opened = (args: unknown[]): Named => ({ targets: readsWith(args[1]) ? [args[0]] : [] });

/**
 * Each function of `node:fs` that reads a file's content or a folder's
 * entries, with what it reads. A function given a descriptor names no path,
 * and a copy reads its source. A function this list leaves out reads through
 * one it holds, so the read is noted all the same: `createReadStream` opens
 * its file with `open`, `cpSync` copies a file with `copyFileSync`, and
 * `globSync` and `glob` list each folder with `readdirSync` or `readdir`
 * (`test/reach-guard.test.ts`).
 */
const FS_READS: Record<string, (args: unknown[]) => Named> = {
  readFileSync: first,
  readFile: first,
  readdirSync: first,
  readdir: first,
  opendirSync: first,
  opendir: first,
  openAsBlob: first,
  copyFileSync: first,
  copyFile: first,
  cp: first,
  openSync: opened,
  open: opened,
};

/** The same of `node:fs/promises`, which is `promises` of `node:fs`. */
const PROMISES_READS: Record<string, (args: unknown[]) => Named> = {
  readFile: first,
  readdir: first,
  opendir: first,
  copyFile: first,
  cp: first,
  open: opened,
};

/** The command, the arguments and the options of a starter that takes `(command, args?, options?)`. */
function withArguments(args: unknown[]): Named {
  const [command, list, options] = Array.isArray(args[1]) ? [args[0], args[1] as unknown[], args[2]] : [args[0], [], args[1]];
  return started(command, list, optionsOf(options));
}

/** The same of a starter that takes a shell's command line and options, whose line is the command. */
const shellLine = (args: unknown[]): Named => started(args[0], [], optionsOf(args[1]));

/** What a start names: its command, each argument, and each part of each value of its environment that the environment did not hold when the test file began. */
function started(command: unknown, list: unknown[], { cwd, env }: { cwd?: unknown; env?: unknown }): Named {
  const began = running?.environment ?? {};
  const given = (env !== null && typeof env === "object" ? env : process.env) as Record<string, unknown>;
  const values = Object.entries(given).flatMap(([name, value]) => (typeof value === "string" && value !== began[name] ? value.split(delimiter) : []));
  return { targets: [command, ...list, ...values], base: cwd, start: true };
}

/** Each starter of `node:child_process`, with what it names. `exec` is left out, since it starts its shell with `execFile`. */
const STARTS: Record<string, (args: unknown[]) => Named> = {
  spawn: withArguments,
  spawnSync: withArguments,
  execFile: withArguments,
  execFileSync: withArguments,
  fork: withArguments,
  execSync: shellLine,
};

/** The running test file, its declarations, the environment it began with, the file its reaches go to, and the functions of `node:fs` the guard itself calls, as they stood before it wrapped any. */
type Running = { file: string; declared: () => readonly string[]; environment: Record<string, string | undefined>; reaches: string; append: (path: string, text: string) => void; exists: (path: string) => boolean };

/** What this test file's run of the guard notes against, or null where it notes nothing. Each test file runs in a worker of its own, since the configuration keeps vitest's default `isolate`, so the guard wraps once in a worker. */
let running: Running | null = null;

/** Appends a line for each undeclared reach `named` gives, as `act`, unless no test file runs. */
function note(act: "read" | "start", named: Named): void {
  if (running === null) return;
  const base = pathOf(named.base) ?? process.cwd();
  const declared = running.declared();
  for (const target of named.targets) {
    const path = pathOf(target);
    if (path === null || path === "") continue;
    // The folder a process starts in is no reach of it, and neither is an argument that names that folder.
    if (named.start && resolve(base, path) === resolve(base)) continue;
    const reach = reachOf(path, { top: TOP, base, declared, exists: running.exists });
    if (reach !== null) running.append(running.reaches, `${running.file}\t${act}\t${reach}\n`);
  }
}

type Callable = ((...args: unknown[]) => unknown) & { [MARK]?: true; [promisify.custom]?: unknown };

/** `original`, which notes what each call names as `act` before it runs, marked as a wrapper. */
function noting(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper: Callable = function (this: unknown, ...args: unknown[]) {
    note(act, names(args));
    return original.apply(this, args);
  };
  wrapper[MARK] = true;
  return wrapper;
}

/** `noting` of `original`, with its promised form, which `promisify` runs in its place, noting too: that form of `execFile` starts the process without it. */
function guarded(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper = noting(original, act, names);
  const promised = original[promisify.custom];
  if (typeof promised === "function") wrapper[promisify.custom] = noting(promised as Callable, act, names);
  return wrapper;
}

/** Wraps each function of `module` that `table` names. */
function wrapEach(module: Record<string, unknown>, table: Record<string, (args: unknown[]) => Named>, act: "read" | "start"): void {
  for (const [name, names] of Object.entries(table)) {
    const original = module[name];
    if (typeof original === "function") module[name] = guarded(original as Callable, act, names);
  }
}

const reaches = process.env.OWLERY_REACHES;
if (reaches !== undefined && reaches !== "") {
  const required = createRequire(import.meta.url);
  const fs = required("node:fs") as typeof import("node:fs") & Record<string, unknown>;
  const { declaredPlaces } = await import("./own-repository");
  running = {
    file: relative(TOP, expect.getState().testPath ?? "").split(sep).join("/"),
    declared: declaredPlaces,
    environment: { ...process.env },
    reaches: resolve(reaches),
    append: fs.appendFileSync.bind(fs),
    exists: fs.existsSync.bind(fs),
  };
  wrapEach(fs, FS_READS, "read");
  wrapEach(fs.promises as unknown as Record<string, unknown>, PROMISES_READS, "read");
  wrapEach(required("node:child_process") as Record<string, unknown>, STARTS, "start");
  // An import of a built-in module takes its exports as they stood when it was first imported, which vitest's own worker did before this file.
  syncBuiltinESMExports();
}
