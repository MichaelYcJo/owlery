// The broad gate's runs of the test files that failed in the suite's whole
// run, each alone, and its judgment of them. `scripts/gate.mjs` runs the
// suite through `children` with `FAILURES_VARIABLE` naming a file of a
// folder made for that run, and calls `reruns` once the whole run has
// failed. The reporter `apps/desktop/scripts/test-failures.mjs` writes that
// file at the run's end.
//
// No file runs alone, and the gate fails with the whole run's code, where the
// record names no file to run: it is absent, no JSON or not of the reporter's
// shape, the run was interrupted, it holds an unhandled error, it names no
// failing file, or it names a file outside `apps/desktop/`. Nor where no
// remote-tracking branch of `origin/main` or `origin/release/*` stands to read
// the work's change from, where the change since the nearest of them holds a
// path of the suite's harness, or a failing file, or a path under
// `apps/desktop/test/` a failing file reads, as the listing
// `apps/desktop/scripts/tests-reading.mjs` reads it. The harness is
// `HARNESS`, each path the `install` entry of `Check inputs` in
// `agentory/config.json` selects, and each module under `apps/desktop/test/`
// that `apps/desktop/vitest.config.mts` loads for a layer, as its
// `setupFiles`, `globalSetup` or `alias`, read from the projects vitest
// resolves from it. A case reaches those modules and the fixtures through no
// import, so the listing names none of their readers. Otherwise each failing
// file runs alone once, in the record's order, through the app's `test` script, whose
// launcher takes the machine's turn for a `pty` or built-app file. The first
// that fails again ends the reruns, and the gate fails with the whole run's
// code. Where each passes, the gate goes on as after a suite that passed, to
// its slowed run (`scripts/gate-slowed.mjs`), with one note line for each
// file, which holds the load when the whole run ended and when the file's own
// run ended, read as `scripts/gate-load.mjs#load` reads it:
// in the file `NOTES_VARIABLE` names where the gate's runner gives one,
// otherwise appended to the `trail/gate.md` of the work item whose routing
// names HEAD's branch, and otherwise printed only. A signal that ends the
// gate ends the run it waits on with it, and the gate writes no note
// (apps/desktop/test/gate-reruns.test.ts).
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "./gate-load.mjs";

/** The variable that names the file of the whole run's failures (`apps/desktop/scripts/test-failures.mjs`). */
export const FAILURES_VARIABLE = "OWLERY_TEST_FAILURES";

/** The variable that names the file the gate's runner takes the notes from (`apps/desktop/src/daemon/gate.ts#GATE_NOTES_VARIABLE`). */
const NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/** The app whose suite the gate runs, by its folder from the repository's top and its package's name. */
const APP = "apps/desktop/";
const APP_PACKAGE = "@owlery/desktop";

/** The folder of the suite's test files and helpers, from the repository's top. */
const TESTS = "apps/desktop/test/";

/**
 * The paths of the suite's harness beside the `install` entry and the modules
 * the configuration loads, as pathspecs from the repository's top: the
 * configuration, the app's scripts, and the scripts and data under
 * `fixtures/`, which a case runs or reads where they stand (docs/testing.md
 * *Stand-ins*).
 */
const HARNESS = ["apps/desktop/vitest.config.mts", "apps/desktop/scripts/", "apps/desktop/test/fixtures/"];

/** The configuration that holds the `install` entry of `Check inputs`, from the repository's top. */
const CONFIG = "agentory/config.json";

/** The end of each line that stops the gate before any file runs alone. */
const stopped = (/** @type {number} */ status) => `so no file runs alone and the gate fails with the whole run's code, ${status}.`;

/** A signal that ended the gate while it ran a command, which the gate ends with once it has removed what it made. */
export class Ended extends Error {
  constructor(/** @type {NodeJS.Signals} */ signal) {
    super(`The gate was ended by ${signal}.`);
    this.signal = signal;
  }
}

/**
 * The gate's runs of commands, one at a time, each with the gate's own output
 * and error output. While `children` stands, an interrupt, a `SIGTERM` or a
 * `SIGHUP` sent to the gate is kept, a `SIGTERM` or a `SIGHUP` is sent on to
 * the command that runs, and `run` throws `Ended` once that command has
 * ended, and before it starts another. An interrupt from the terminal
 * reaches the command itself. `stop` gives the signals their own action again.
 */
export function children() {
  /** @type {import("node:child_process").ChildProcess | null} */
  let child = null;
  /** @type {NodeJS.Signals | null} */
  let ended = null;
  const gone = new AbortController();
  const signals = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"]);
  const handlers = signals.map((signal) => {
    const handle = () => {
      ended ??= signal;
      gone.abort();
      if (signal !== "SIGINT") child?.kill(signal);
    };
    process.on(signal, handle);
    return () => process.off(signal, handle);
  });
  return {
    /** Aborts once a signal that ends the gate was kept, so a wait (`scripts/gate-load.mjs#around`) ends with it. */
    gone: gone.signal,
    /**
     * Runs `command` with `args` and `env`, and gives its exit code, 1 where it ended with no code, or the error that kept it from starting.
     * @returns {Promise<{ status: number, error: Error | null }>}
     */
    async run(/** @type {string} */ command, /** @type {string[]} */ args, /** @type {NodeJS.ProcessEnv} */ env) {
      if (ended !== null) throw new Ended(ended);
      const done = await new Promise(
        /** @param {(done: { status: number, error: Error | null }) => void} give */ (give) => {
          child = spawn(command, args, { stdio: "inherit", env });
          child.once("error", (error) => give({ status: 1, error }));
          child.once("exit", (code) => give({ status: code ?? 1, error: null }));
        },
      );
      child = null;
      if (ended !== null) throw new Ended(ended);
      return done;
    },
    stop() {
      for (const off of handlers) off();
    },
  };
}

/**
 * The failing test files the record at `path` names, each with its failed
 * cases, or the sentence that says why it names none to run alone.
 * @returns {{ files: { file: string, cases: string[] }[] } | { why: string }}
 */
function failing(/** @type {string} */ path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { why: "The whole run left no record of its failures" };
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch {
    return { why: "The whole run's record of its failures is no JSON" };
  }
  const isCase = (/** @type {unknown} */ entry) => typeof entry === "object" && entry !== null && typeof (/** @type {{ file?: unknown }} */ (entry).file) === "string" && Array.isArray(/** @type {{ cases?: unknown }} */ (entry).cases) && /** @type {{ cases: unknown[] }} */ (entry).cases.every((name) => typeof name === "string");
  if (typeof record !== "object" || record === null || !["passed", "failed", "interrupted"].includes(record.reason) || !Number.isInteger(record.unhandled) || record.unhandled < 0 || !Array.isArray(record.files) || !record.files.every(isCase)) {
    return { why: "The whole run's record of its failures is not of the reporter's shape" };
  }
  /** @type {{ file: string, cases: string[] }[]} */
  const files = record.files;
  if (record.reason === "interrupted") return { why: "The whole run was interrupted" };
  if (record.unhandled > 0) return { why: `The whole run holds ${record.unhandled} unhandled ${record.unhandled === 1 ? "error, which names" : "errors, which name"} no file` };
  if (files.length === 0) return { why: "The whole run's record names no failing test file, as after a type error" };
  const outside = files.find(({ file }) => !file.startsWith(APP));
  if (outside !== undefined) return { why: `The whole run's record names ${outside.file}, which is no file of ${APP}` };
  return { files };
}

/**
 * The pathspecs of the suite's harness, or the sentence that says why the
 * `install` entry, or the modules the suite's configuration loads, could not
 * be read. The modules are read only where `tested` says the change holds a
 * path under `TESTS`, since each of them stands there, by vitest's own
 * loader of the configuration, as the listing loads it: the configuration is
 * TypeScript, which the Node.js the gate runs on may not load.
 */
async function harness(/** @type {boolean} */ tested) {
  let install;
  try {
    install = JSON.parse(readFileSync(CONFIG, "utf8"))?.["Check inputs"]?.install;
  } catch {
    // An absent or unparsed configuration names no harness, as an absent entry does.
  }
  if (!Array.isArray(install) || !install.every((spec) => typeof spec === "string")) return { why: `The entry install of Check inputs in ${CONFIG} names no list of paths, so the suite's harness is not known` };
  if (!tested) return { specs: [...HARNESS, ...install] };
  const top = process.cwd();
  try {
    // This checkout's vitest, as the listing's, loads the configuration of the app at the working folder.
    const { createVitest } = await import(pathToFileURL(createRequire(join(import.meta.dirname, "..", APP, "package.json")).resolve("vitest/node")).href);
    const vitest = await createVitest("test", { root: join(top, APP), watch: false, run: true, cache: false, configLoader: "runner" });
    try {
      const folder = join(top, TESTS);
      /** @type {unknown[]} */
      const loaded = vitest.projects.flatMap((/** @type {{ config: { setupFiles?: unknown, globalSetup?: unknown, alias?: unknown } }} */ { config }) => [
        ...[config.setupFiles ?? []].flat(),
        ...[config.globalSetup ?? []].flat(),
        ...(Array.isArray(config.alias) ? config.alias.map((/** @type {{ replacement?: unknown }} */ { replacement }) => replacement) : Object.values(config.alias ?? {})),
      ]);
      const modules = loaded.filter((path) => typeof path === "string" && path.startsWith(folder)).map((path) => relative(top, /** @type {string} */ (path)).split(sep).join("/"));
      return { specs: [...HARNESS, ...install, ...new Set(modules)] };
    } finally {
      await vitest.close();
    }
  } catch (error) {
    return { why: `The modules ${APP}vitest.config.mts loads for a layer could not be read: ${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}` };
  }
}

/** The test files under `TESTS` that read `paths`, each from the repository's top, as the listing reads them for the repository at the working folder. The gate's slowed run lists its files with it too (`scripts/gate-slowed.mjs`). */
export async function reading(/** @type {string[]} */ paths) {
  // Loaded where it is asked for: it loads vitest, which the job that runs the gate's `--decide` has not installed. The specifier is a literal, so the listing follows the gate's imports to it (`apps/desktop/scripts/import-closure.mjs`).
  const { testsReading } = await import("../apps/desktop/scripts/tests-reading.mjs");
  const top = process.cwd();
  // The listing's own readers and folders, as the command `Tests reading paths` gives them.
  return /** @type {string[]} */ (await testsReading(paths, { desktop: join(top, APP), top }));
}

/** The note of H2 for `file`, which passed alone: the commit, its failed cases and the two loads. */
function noteOf(/** @type {{ head: string, file: string, cases: string[], whole: string, own: string }} */ given) {
  const cases = given.cases.length === 0 ? "outside any case" : `on ${given.cases.map((name) => JSON.stringify(name)).join(", ")}`;
  return `The gate passed over ${given.file} at ${given.head.slice(0, 12)}: it failed in the whole run ${cases} and passed alone; the 1-minute load was ${given.whole} when the whole run ended and ${given.own} when its own run ended.`;
}

/**
 * Writes the note lines `lines` where `NOTES_VARIABLE` names a file,
 * otherwise appends them to the `trail/gate.md` of `workItem`, made with its
 * heading where none stands, and gives the sentence that says where they
 * stand. A write that fails throws.
 */
function written(/** @type {string[]} */ lines, /** @type {{ workItem: string | null, branch: string | null }} */ where) {
  const text = `${lines.join("\n")}\n`;
  const named = process.env[NOTES_VARIABLE];
  if (named !== undefined && named !== "") {
    appendFileSync(named, text);
    return `The notes stand in ${named}.`;
  }
  if (where.workItem === null) return `No ${NOTES_VARIABLE} was given and no work item's routing names ${where.branch ?? "HEAD's branch"}, so the notes are printed only.`;
  const record = `${where.workItem}/trail/gate.md`;
  if (existsSync(record)) {
    const before = readFileSync(record, "utf8");
    appendFileSync(record, `${before.endsWith("\n") ? "" : "\n"}\n${text}`);
  } else {
    mkdirSync(`${where.workItem}/trail`, { recursive: true });
    writeFileSync(record, `# Broad gate: ${where.workItem.split("/").at(-1)}\n\n${text}`);
  }
  return `The notes stand in ${record}.`;
}

/**
 * The reruns' exit code after a whole run that exited `status`, not 0, and
 * whose record stands at `record`: 0 where each failing file passed alone
 * and the work's change reaches none of them, after which the gate goes on
 * as after a suite that passed, and `status` otherwise. `whole`
 * is the load when the whole run ended. `base` gives the nearest base, or
 * null, `changed` the paths the change since a ref holds, of the pathspecs
 * given where any is, `head` HEAD's commit, `where` the work item's
 * directory whose routing names HEAD's branch, and the branch, `run` runs a
 * command (`children`), and `say` prints a line.
 *
 * @param {{ status: number, record: string, whole: string, base: () => { ref: string } | null, changed: (ref: string, specs?: string[]) => string[], head: () => string, where: () => { workItem: string | null, branch: string | null }, run: (command: string, args: string[], env: NodeJS.ProcessEnv) => Promise<{ status: number, error: Error | null }>, say: (line: string) => void }} given
 */
export async function reruns(given) {
  const { status, say } = given;
  const found = failing(given.record);
  if ("why" in found) {
    say(`${found.why}, ${stopped(status)}`);
    return status;
  }
  const base = given.base();
  if (base === null) {
    say(`No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, ${stopped(status)}`);
    return status;
  }
  const since = `the change since ${base.ref}`;
  const paths = given.changed(base.ref);
  const tests = paths.filter((path) => path.startsWith(TESTS));
  const suite = await harness(tests.length > 0);
  if ("why" in suite) {
    say(`${suite.why}, ${stopped(status)}`);
    return status;
  }
  const [touched] = given.changed(base.ref, suite.specs);
  if (touched !== undefined) {
    say(`The change since ${base.ref} holds ${touched}, a path of the suite's harness, ${stopped(status)}`);
    return status;
  }
  let readers = /** @type {string[]} */ ([]);
  const held = [];
  for (const { file } of found.files) {
    if (paths.includes(file)) held.push(`${file} failed in the whole run, and ${since} holds it`);
  }
  const unheld = found.files.filter(({ file }) => !paths.includes(file));
  if (tests.length > 0 && unheld.length > 0) {
    try {
      readers = await reading(tests);
    } catch (error) {
      say(`The listing of the test files that read ${since} under ${TESTS} failed: ${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}, ${stopped(status)}`);
      return status;
    }
  }
  for (const { file } of unheld) {
    if (readers.includes(file)) held.push(`${file} failed in the whole run, and it reads what ${since} holds under ${TESTS}: ${tests.join(", ")}`);
  }
  if (held.length > 0) {
    for (const line of held) say(`${line}, so the gate fails with the whole run's code, ${status}.`);
    return status;
  }
  const head = given.head();
  const notes = [];
  for (const { file, cases } of found.files) {
    const args = ["--filter", APP_PACKAGE, "run", "test", file.slice(APP.length)];
    say(`${file} runs alone: pnpm ${args.join(" ")}.`);
    const ran = await given.run("pnpm", args, process.env);
    const own = load();
    if (ran.error !== null) {
      say(`${file} could not run alone: ${ran.error.message}, so the gate fails with the whole run's code, ${status}.`);
      return status;
    }
    if (ran.status !== 0) {
      say(`${file} failed again alone, so the gate fails with the whole run's code, ${status}.`);
      return status;
    }
    say(`${file} passed alone.`);
    notes.push(noteOf({ head, file, cases, whole: given.whole, own }));
  }
  let where;
  try {
    where = written(notes, given.where());
  } catch (error) {
    say(`The notes could not be written: ${error instanceof Error ? error.message : String(error)}, so the gate fails with the whole run's code, ${status}.`);
    return status;
  }
  for (const line of notes) say(line);
  say(where);
  return 0;
}
