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
// `HARNESS` and each path the `install` entry of `Check inputs` in
// `agentory/config.json` selects. Otherwise each failing file runs alone
// once, in the record's order, through the app's `test` script, whose
// launcher takes the machine's turn for a `pty` or built-app file. The first
// that fails again ends the reruns, and the gate fails with the whole run's
// code. Where each passes, the gate passes, with one note line for each file:
// in the file `NOTES_VARIABLE` names where the gate's runner gives one,
// otherwise appended to the `trail/gate.md` of the work item whose routing
// names HEAD's branch, and otherwise printed only. A signal that ends the
// gate ends the run it waits on with it, and the gate writes no note
// (apps/desktop/test/gate-reruns.test.ts).
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The variable that names the file of the whole run's failures (`apps/desktop/scripts/test-failures.mjs`). */
export const FAILURES_VARIABLE = "OWLERY_TEST_FAILURES";

/** The variable that names the file the gate's runner takes the notes from (`apps/desktop/src/daemon/gate.ts#GATE_NOTES_VARIABLE`). */
const NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/** The app whose suite the gate runs, by its folder from the repository's top and its package's name. */
const APP = "apps/desktop/";
const APP_PACKAGE = "@owlery/desktop";

/** The folder of the suite's test files and helpers, from the repository's top. */
const TESTS = "apps/desktop/test/";

/** The paths of the suite's harness beside the `install` entry, as pathspecs from the repository's top. */
const HARNESS = ["apps/desktop/vitest.config.mts", "apps/desktop/scripts/"];

/** The configuration that holds the `install` entry of `Check inputs`, from the repository's top. */
const CONFIG = "agentory/config.json";

/** The end of each line that stops the gate before any file runs alone. */
const stopped = (/** @type {number} */ status) => `so no file runs alone and the gate fails with the whole run's code, ${status}.`;

/** The machine's 1-minute load average, as a note writes it. */
export const load = () => (loadavg()[0] ?? 0).toFixed(2);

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
  const signals = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"]);
  const handlers = signals.map((signal) => {
    const handle = () => {
      ended ??= signal;
      if (signal !== "SIGINT") child?.kill(signal);
    };
    process.on(signal, handle);
    return () => process.off(signal, handle);
  });
  return {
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

/** The pathspecs of the suite's harness, or the sentence that says why the `install` entry could not be read. */
function harness() {
  try {
    const install = JSON.parse(readFileSync(CONFIG, "utf8"))?.["Check inputs"]?.install;
    if (Array.isArray(install) && install.every((spec) => typeof spec === "string")) return { specs: [...HARNESS, ...install] };
  } catch {
    // An absent or unparsed configuration names no harness, as an absent entry does.
  }
  return { why: `The entry install of Check inputs in ${CONFIG} names no list of paths, so the suite's harness is not known` };
}

/** The test files under `TESTS` that read `paths`, each from the repository's top, as the listing reads them for the repository at the working folder. */
async function reading(/** @type {string[]} */ paths) {
  // Loaded where it is asked for: it loads vitest, which the job that runs the gate's `--decide` has not installed.
  const [{ testsReading }, { FOLDERS }, { SCRIPT_READERS, SUITE_READERS }] = await Promise.all([
    import(pathToFileURL(join(import.meta.dirname, "..", "apps", "desktop", "scripts", "tests-reading.mjs")).href),
    import("./file-sizes.mjs"),
    import("./suite-reads.mjs"),
  ]);
  const top = process.cwd();
  const within = Object.fromEntries(FOLDERS.map((/** @type {string} */ folder) => [folder, ["apps/desktop/test/file-sizes.test.ts"]]));
  return /** @type {string[]} */ (await testsReading(paths, { desktop: join(top, APP), top, readers: [SUITE_READERS, SCRIPT_READERS], within }));
}

/** The note of H2 for `file`, which passed alone: the commit, its failed cases and the two loads. */
function noteOf(/** @type {{ head: string, file: string, cases: string[], whole: string, own: string }} */ given) {
  const cases = given.cases.length === 0 ? "outside any case" : `on ${given.cases.map((name) => JSON.stringify(name)).join(", ")}`;
  return `The gate passed over ${given.file} at ${given.head.slice(0, 12)}: it failed in the whole run ${cases} and passed alone; the 1-minute load was ${given.whole} when the whole run started and ${given.own} when its own run started.`;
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
 * The gate's exit code after a whole run that exited `status`, not 0, and
 * whose record stands at `record`: 0 where each failing file passed alone
 * and the work's change reaches none of them, and `status` otherwise. `whole`
 * is the load when the whole run started. `base` gives the nearest base, or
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
  const suite = harness();
  if ("why" in suite) {
    say(`${suite.why}, ${stopped(status)}`);
    return status;
  }
  const [touched] = given.changed(base.ref, suite.specs);
  if (touched !== undefined) {
    say(`The change since ${base.ref} holds ${touched}, a path of the suite's harness, ${stopped(status)}`);
    return status;
  }
  const paths = given.changed(base.ref);
  const tests = paths.filter((path) => path.startsWith(TESTS));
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
      say(`The listing of the test files that read ${since} under ${TESTS} failed: ${error instanceof Error ? error.message : String(error)}, ${stopped(status)}`);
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
    const own = load();
    const ran = await given.run("pnpm", args, process.env);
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
