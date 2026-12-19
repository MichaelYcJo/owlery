// The guard of every layer against a reach of this repository by a path no
// declaration covers, which the configuration loads as a setup file of each
// project (`vitest.config.mts`). A reach is one of two acts of a case's own
// process: the read of a file's content or of a folder's entries, and the
// start of a process whose command, one of its arguments, or a part, split at
// the path delimiter, of an environment value that differs from the value its
// variable held when the test file began names a path. A value the test file
// began with is no reach, since under `pnpm` that environment names the
// repository's folders on every start. A reach is undeclared where its
// path exists under the repository's top, stands under none of the excluded
// roots, and is no place, nor under one, that `ownFile` or `ownPath` of
// `own-repository.ts` returned in the running test file's run.
//
// The guard throws at an undeclared reach, before the act, with a sentence
// that names the test file, the path and `ownPath`, and where the case's own
// code catches the throw, the case fails all the same once it ends. It wraps
// the functions of the built-in modules `node:fs` and `node:child_process`
// that read or start, so a case reaches them wrapped whether it imports or
// requires them, and so does code of a package.
import { createRequire, syncBuiltinESMExports } from "node:module";
import { delimiter, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterEach, expect } from "vitest";
import { declaredPlaces } from "./own-repository";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** The folders under the top whose reads the suite already owns: git's own, and the suite's own files and fixtures. Each `node_modules` folder is excluded too, wherever it stands. The worktree's `apps/desktop/dist` is none of them: a run's apps run from a folder of the run's own (`run-app.ts`), and a case that reaches the worktree's build reads whatever `pnpm start` or the packager last wrote there (issue #1607). */
const EXCLUDED = [".git", "apps/desktop/test"];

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
 * one it holds, so the read is judged all the same: `createReadStream` opens
 * its file with `open`, `cpSync`, `cp` and `cp` of `node:fs/promises` copy a
 * file with a `copyFile` this list holds, and `globSync` and `glob` list each
 * folder with `readdirSync` or `readdir` (`test/reach-guard.test.ts`).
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
  openSync: opened,
  open: opened,
};

/** The same of `node:fs/promises`, which is `promises` of `node:fs`. */
const PROMISES_READS: Record<string, (args: unknown[]) => Named> = {
  readFile: first,
  readdir: first,
  opendir: first,
  copyFile: first,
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
  const began = guarded().running.environment;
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

/** The running test file, the count of the places declared in the process before it began, the environment it began with, and each sentence the guard refused an act of it with. */
type Running = { file: string; from: number; environment: Record<string, string | undefined>; refused: string[] };

/** What the guard judges against: the running test file, the places declared in the process, and whether a path exists, by the function of `node:fs` that wraps nothing. */
type Guard = { running: Running; declared: () => readonly string[]; exists: (path: string) => boolean };

/**
 * Where the guard's state stands for the process. A run that keeps vitest's
 * default `isolate`, as the configuration does, runs each test file in a
 * process of its own. A run with `isolate` off runs this setup again for each
 * test file in one process, over functions an earlier run of it wrapped, and
 * keeps the modules a test file imported. So each wrapper judges against the
 * state of the test file that runs, and against the places declared since
 * that file began.
 */
const GUARD = Symbol.for("owlery.reach-guard");
const holder = globalThis as { [GUARD]?: Guard };

/** The guard's state for the process, which this file's setup below sets before it wraps any act. */
const guarded = (): Guard => holder[GUARD] as Guard;

/** Throws, before the act, at the first undeclared reach `named` gives as `act`, naming the running test file, the path and `ownPath`, and keeps the sentence for the case's end. */
function judge(act: "read" | "start", named: Named): void {
  const { running, declared, exists } = guarded();
  const base = pathOf(named.base) ?? process.cwd();
  const places = declared().slice(running.from);
  for (const target of named.targets) {
    const path = pathOf(target);
    if (path === null || path === "") continue;
    // The folder a process starts in is no reach of it, and neither is an argument that names that folder.
    if (named.start && resolve(base, path) === resolve(base)) continue;
    const reach = reachOf(path, { top: TOP, base, declared: places, exists });
    if (reach === null) continue;
    const sentence = `${running.file} ${act === "read" ? "reads" : "starts a process that names"} ${reach} of this repository, and no place that ownPath or ownFile of apps/desktop/test/own-repository.ts returned in its run is that path or a folder above it. Take the path from ownPath, or from ownFile for a document scripts/suite-reads.mjs names, with the file that takes it among the readers of its place there, so the listing of the test files that read given paths names ${running.file}.`;
    running.refused.push(sentence);
    throw new Error(sentence);
  }
}

type Callable = ((...args: unknown[]) => unknown) & { [promisify.custom]?: unknown };

/** `original`, which judges what each call names as `act` before it runs. */
function judging(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper: Callable = function (this: unknown, ...args: unknown[]) {
    judge(act, names(args));
    return original.apply(this, args);
  };
  return wrapper;
}

/** `judging` of `original`, with its promised form, which `promisify` runs in its place, judging too: that form of `execFile` starts the process without it. */
function wrapped(original: Callable, act: "read" | "start", names: (args: unknown[]) => Named): Callable {
  const wrapper = judging(original, act, names);
  const promised = original[promisify.custom];
  if (typeof promised === "function") wrapper[promisify.custom] = judging(promised as Callable, act, names);
  return wrapper;
}

/** Wraps each function of `module` that `table` names. */
function wrapEach(module: Record<string, unknown>, table: Record<string, (args: unknown[]) => Named>, act: "read" | "start"): void {
  for (const [name, names] of Object.entries(table)) {
    const original = module[name];
    if (typeof original === "function") module[name] = wrapped(original as Callable, act, names);
  }
}

const required = createRequire(import.meta.url);
const fs = required("node:fs") as typeof import("node:fs") & Record<string, unknown>;
const running: Running = { file: relative(TOP, expect.getState().testPath ?? "").split(sep).join("/"), from: declaredPlaces().length, environment: { ...process.env }, refused: [] };
holder[GUARD] = { running, declared: declaredPlaces, exists: fs.existsSync.bind(fs) };
wrapEach(fs, FS_READS, "read");
wrapEach(fs.promises as unknown as Record<string, unknown>, PROMISES_READS, "read");
wrapEach(required("node:child_process") as Record<string, unknown>, STARTS, "start");
// An import of a built-in module takes its exports as they stood when it was first imported, which vitest's own worker did before this file.
syncBuiltinESMExports();

// A refusal the case's code caught fails the case at its end, with each sentence its failure does not already hold.
afterEach(({ task }) => {
  const shown = new Set((task.result?.errors ?? []).map(({ message }) => message));
  const unseen = running.refused.splice(0).filter((sentence) => !shown.has(sentence));
  if (unseen.length > 0) throw new Error(unseen.join("\n"));
});
