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
// nothing. The functions of `node:fs` and `node:child_process` are built-in
// modules a worker keeps across its test files, so it wraps each once in a
// worker, and each test file's run of this setup points the wrappers at that
// file and the places its own run declares.
import { createRequire, syncBuiltinESMExports } from "node:module";
import { delimiter, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { expect } from "vitest";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** The folders under the top whose reads the suite already owns: git's own, the built app's (K8), and the suite's own files and fixtures. Each `node_modules` folder is excluded too, wherever it stands. */
const EXCLUDED = [".git", "apps/desktop/dist", "apps/desktop/test"];

/** The mark of a wrapper, and the key of what a worker's wrappers share. */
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

/** The folder each pattern of a glob reads first: its names up to the first that holds a character of a pattern. */
function globRoots(patterns: unknown): string[] {
  return (Array.isArray(patterns) ? patterns : [patterns]).flatMap((pattern) => {
    if (typeof pattern !== "string") return [];
    const names = pattern.split("/");
    const first = names.findIndex((name) => /[*?[\]{}()!]/.test(name));
    return [(first === -1 ? names : names.slice(0, first)).join("/") || "."];
  });
}

/** The path a function reads first, its first argument. */
const first = (args: unknown[]): Named => ({ targets: [args[0]] });

/** Each function of `node:fs` that reads a file's content or a folder's entries, with what it reads. A function taking a descriptor names no path, and a copy reads its source. */
const FS_READS: Record<string, (args: unknown[]) => Named> = {
  readFileSync: first,
  readFile: first,
  readdirSync: first,
  readdir: first,
  opendirSync: first,
  opendir: first,
  createReadStream: first,
  openAsBlob: first,
  copyFileSync: first,
  copyFile: first,
  cpSync: first,
  cp: first,
  openSync: (args) => ({ targets: readsWith(args[1]) ? [args[0]] : [] }),
  open: (args) => ({ targets: readsWith(args[1]) ? [args[0]] : [] }),
  globSync: (args) => ({ targets: globRoots(args[0]), base: optionsOf(args[1]).cwd }),
  glob: (args) => ({ targets: globRoots(args[0]), base: optionsOf(args[1]).cwd }),
};

/** The same of `node:fs/promises`, which is `promises` of `node:fs`. */
const PROMISES_READS: Record<string, (args: unknown[]) => Named> = {
  readFile: first,
  readdir: first,
  opendir: first,
  copyFile: first,
  cp: first,
  open: FS_READS.open as (args: unknown[]) => Named,
  glob: FS_READS.glob as (args: unknown[]) => Named,
};

/** The command, the arguments and the options of a starter that takes `(command, args?, options?)`. */
function withArguments(args: unknown[]): Named {
  const [command, list, options] = Array.isArray(args[1]) ? [args[0], args[1] as unknown[], args[2]] : [args[0], [], args[1]];
  return started(command, list, optionsOf(options));
}

/** The same of a starter that takes a shell's command line and options, whose line is the command. */
const shellLine = (args: unknown[]): Named => started(args[0], [], optionsOf(args[1]));

/** What a start names: its command, each argument, and each part of each value of its environment that the worker's environment did not hold when the test file began. */
function started(command: unknown, list: unknown[], { cwd, env }: { cwd?: unknown; env?: unknown }): Named {
  const began = running()?.environment ?? {};
  const given = (env !== null && typeof env === "object" ? env : process.env) as Record<string, unknown>;
  const values = Object.entries(given).flatMap(([name, value]) => (typeof value === "string" && value !== began[name] ? value.split(delimiter) : []));
  return { targets: [command, ...list, ...values], base: cwd, start: true };
}

/** Each starter of `node:child_process`, with what it names. */
const STARTS: Record<string, (args: unknown[]) => Named> = {
  spawn: withArguments,
  spawnSync: withArguments,
  execFile: withArguments,
  execFileSync: withArguments,
  fork: withArguments,
  exec: shellLine,
  execSync: shellLine,
};

/** The running test file, its declarations, the environment it began with and the file its reaches go to; and the functions the guard itself calls. */
type Running = { file: string; declared: () => readonly string[]; environment: Record<string, string | undefined>; reaches: string; busy: boolean };
type Shared = { running: Running | null; append: (path: string, text: string) => void; exists: (path: string) => boolean };

const shared = globalThis as { [MARK]?: Shared };
const running = (): Running | null => shared[MARK]?.running ?? null;

/** Appends a line for each undeclared reach `named` gives, as `act`, unless no test file runs or the line is the guard's own. */
function note(act: "read" | "start", named: Named): void {
  const state = shared[MARK];
  const now = state?.running;
  if (state === undefined || now === null || now === undefined || now.busy) return;
  now.busy = true;
  try {
    const base = pathOf(named.base) ?? process.cwd();
    const declared = now.declared();
    for (const target of named.targets) {
      const path = pathOf(target);
      if (path === null || path === "") continue;
      // The folder a process starts in is no reach of it, and neither is an argument that names that folder.
      if (named.start && resolve(base, path) === resolve(base)) continue;
      const reach = reachOf(path, { top: TOP, base, declared, exists: state.exists });
      if (reach !== null) state.append(now.reaches, `${now.file}\t${act}\t${reach}\n`);
    }
  } finally {
    now.busy = false;
  }
}

type Callable = ((...args: unknown[]) => unknown) & { [MARK]?: true; [promisify.custom]?: unknown };

/** `original`, which notes what each call names as `act` before it runs. */
function noting(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper: Callable = function (this: unknown, ...args: unknown[]) {
    note(act, names(args));
    return original.apply(this, args);
  };
  wrapper[MARK] = true;
  return wrapper;
}

/** `noting` of `original`, with its promised form, which `promisify` runs in its place, noting too: that form of `exec` and `execFile` starts the process without them. */
function guarded(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper = noting(original, act, names);
  const promised = original[promisify.custom];
  if (typeof promised === "function") wrapper[promisify.custom] = noting(promised as Callable, act, names);
  return wrapper;
}

/** Wraps each function of `module` that `table` names and that is no wrapper already. */
function wrapEach(module: Record<string, unknown>, table: Record<string, (args: unknown[]) => Named>, act: "read" | "start"): void {
  for (const [name, names] of Object.entries(table)) {
    const original = module[name] as Callable | undefined;
    if (typeof original === "function" && !original[MARK]) module[name] = guarded(original, act, names);
  }
}

const reaches = process.env.OWLERY_REACHES;
if (reaches !== undefined && reaches !== "") {
  const required = createRequire(import.meta.url);
  const fs = required("node:fs") as typeof import("node:fs") & Record<string, unknown>;
  const state: Shared = shared[MARK] ?? { running: null, append: fs.appendFileSync.bind(fs), exists: fs.existsSync.bind(fs) };
  shared[MARK] = state;
  // Each time, since a guard of a lighter layer, `process-guard.ts`, replaces the starters before this setup in each test file.
  wrapEach(fs, FS_READS, "read");
  wrapEach(fs.promises as unknown as Record<string, unknown>, PROMISES_READS, "read");
  wrapEach(required("node:child_process") as Record<string, unknown>, STARTS, "start");
  // An import of a built-in module takes its exports as they stood when it was first imported, which vitest's own worker did before this file.
  syncBuiltinESMExports();
  const { declaredPlaces } = await import("./own-repository");
  state.running = {
    file: relative(TOP, expect.getState().testPath ?? "").split(sep).join("/"),
    declared: declaredPlaces,
    environment: { ...process.env },
    reaches: resolve(reaches),
    busy: false,
  };
}
