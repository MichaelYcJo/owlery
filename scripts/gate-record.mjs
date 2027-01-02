// The line the broad gate writes of each of its runs, passed or failed, and
// its reading of those lines at the next gate (`scripts/gate-course.mjs`).
// One line of the gate's stands for each run, the second run of the files
// that failed among them, in the one form `lineOf` writes:
//
//   The gate at <head> ran <what> <range>: <result>.<load>
//
// `<head>` is the first 12 characters of HEAD's commit. `<what>` is
// `the typecheck and ` where the typecheck ran, then `no test file`,
// `1 test file`, `<n> test files` or `every test file`. `<range>` is
// `for the change since <name> at <commit>`, with the remote-tracking
// branch's name or `its last run` and the first 12 characters of the commit
// the change was read from, `with no base to read a change from`, or, for a
// second run, `again, since the run before failed`. `<result>` is `passed`,
// or `failed in` with each failing file's path from the repository's top in
// backticks, separated by a comma and a space. Where a file failed in the
// first run, passed in the second and the work item's change holds it, the
// second run's result goes on, after `passed` or after its own failing files,
// with `, and the gate failed in <those files>, which the work item's change
// holds`, so the line of a second run names each file of that change that
// failed in either run of its gate. `<load>` is the machine's 1-minute load
// when the run started and when it ended, with the count of cores
// (`scripts/gate-load.mjs`), the sentence that it was not read, or nothing
// where the gate ran neither the typecheck nor a test file.
//
// The line of a run of one test file or more has right below it, on a line
// of its own, the line of the test files that run skipped whole
// (`scripts/gate-skipped.mjs`), and the two are written together.
//
// The line goes to the file `OWLERY_GATE_NOTES` names where the gate's
// runner gives one, whose text the daemon's chain writes above the run block
// of a passing gate (`apps/desktop/src/daemon/gate-folder.ts#GATE_NOTES_VARIABLE`);
// otherwise it is appended to the work item's `trail/gate.md`, made with its
// heading where none stands; with neither it is printed only. It stands
// outside every `iadd` block and in no fence, where the plugin's reader of the
// record takes it as prose. The next gate reads of a line its `<head>` and
// each path in backticks after the line's first `failed in`, and a line that
// does not read as this form, or stands in a fence, is no line of the gate's,
// the line of the skipped files among them
// (apps/desktop/test/gate-course.test.ts, apps/desktop/test/gate-reruns.test.ts).
// The path of the work item reads the whole line, and the line of the skipped
// files, each in the form its writer gives it
// (`apps/desktop/src/daemon/gate-lines.ts`), so a form that changes here
// changes there too (apps/desktop/test/gate-lines.test.ts).
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { reading } from "./gate-load.mjs";

/** The variable that names the file the gate's runner takes the lines from (`apps/desktop/src/daemon/gate-folder.ts#GATE_NOTES_VARIABLE`). */
const NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/** The range of a second run, of the files that failed in the run before it. */
export const AGAIN = "again, since the run before failed";

/** The range of a run that read no change. */
export const NO_BASE = "with no base to read a change from";

/** The range of a run that read the change since `name`, the commit `commit`. */
export const since = (/** @type {string} */ name, /** @type {string} */ commit) => `for the change since ${name} at ${commit.slice(0, 12)}`;

/** Each path in backticks, separated by a comma and a space. */
const quoted = (/** @type {string[]} */ files) => files.map((file) => `\`${file}\``).join(", ");

/** The machine's load and cores as `scripts/gate-load.mjs` reads them, when a run starts or ends. */
export const loadNow = reading;

/**
 * The `<load>` of a line: the load `before` the run and `after` it, on the
 * cores read before it, or the sentence that it was not read.
 */
export function loadOf(/** @type {{ load: number | null, cores: number | null }} */ before, /** @type {{ load: number | null, cores: number | null }} */ after) {
  if (before.load === null || before.cores === null || after.load === null) return " The machine's load was not read.";
  return ` The 1-minute load was ${before.load.toFixed(2)} when the run started and ${after.load.toFixed(2)} when it ended, on ${before.cores} cores.`;
}

/**
 * The line of a run: at `head`, with the typecheck where `typecheck`, of
 * `files` test files or `every`, over `range`, with the files it `failed` in,
 * then the files the work item's change holds that the gate `held` it failed
 * over, and `load`.
 * @param {{ head: string, typecheck: boolean, files: number | "every", range: string, failed: string[], held: string[], load: string }} run
 */
export function lineOf(run) {
  const count = run.files === "every" ? "every test file" : run.files === 0 ? "no test file" : run.files === 1 ? "1 test file" : `${run.files} test files`;
  const own = run.failed.length > 0 ? `failed in ${quoted(run.failed)}` : "passed";
  const result = run.held.length > 0 ? `${own}, and the gate failed in ${quoted(run.held)}, which the work item's change holds` : own;
  return `The gate at ${run.head.slice(0, 12)} ran ${run.typecheck ? "the typecheck and " : ""}${count} ${run.range}: ${result}.${run.load}`;
}

/** The paths of a result, in backticks. */
const PATHS = "`[^`]+`(?:, `[^`]+`)*";

/** A line of the gate's, as `lineOf` writes it, with its head and its result. */
const LINE = new RegExp(
  "^The gate at ([0-9a-f]{12}) ran (?:the typecheck and )?(?:no test file|1 test file|(?:[2-9]|[1-9][0-9]+) test files|every test file) " +
    "(?:for the change since (?:its last run|\\S+) at [0-9a-f]{12}|with no base to read a change from|again, since the run before failed): " +
    `((?:passed|failed in ${PATHS})(?:, and the gate failed in ${PATHS}, which the work item's change holds)?)\\.` +
    "(?: The 1-minute load was [0-9]+\\.[0-9]{2} when the run started and [0-9]+\\.[0-9]{2} when it ended, on [1-9][0-9]* cores\\.| The machine's load was not read\\.)?$",
  "u",
);

/**
 * Each line of the gate's in `text`, a record's, in the order they stand,
 * with its head and each path after its first `failed in`. A line in a fence
 * is none.
 * @returns {{ head: string, failed: string[] }[]}
 */
export function linesIn(/** @type {string} */ text) {
  const read = [];
  let fenced = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const found = LINE.exec(line);
    if (found === null) continue;
    const result = found[2] ?? "";
    const at = result.indexOf("failed in ");
    read.push({ head: found[1] ?? "", failed: at === -1 ? [] : [...result.slice(at).matchAll(/`([^`]+)`/gu)].map((path) => path[1] ?? "") });
  }
  return read;
}

/**
 * Writes `line`, a run's line or a run's line with the line of the files it
 * skipped below it, to the file `NOTES_VARIABLE` names, otherwise appends it
 * to the `trail/gate.md` of `where.workItem`, made with its heading where none
 * stands, and gives the sentence that says where it stands. A write that
 * fails throws.
 */
export function written(/** @type {string} */ line, /** @type {{ workItem: string | null, branch: string | null }} */ where) {
  const lines = line.includes("\n") ? "The lines stand" : "The line stands";
  const named = process.env[NOTES_VARIABLE];
  if (named !== undefined && named !== "") {
    const before = existsSync(named) ? readFileSync(named, "utf8") : "";
    appendFileSync(named, `${before === "" ? "" : before.endsWith("\n") ? "\n" : "\n\n"}${line}\n`);
    return `${lines} in ${named}.`;
  }
  if (where.workItem === null) return `No ${NOTES_VARIABLE} was given and no work item's routing names ${where.branch ?? "HEAD's branch"}, so ${line.includes("\n") ? "the lines are" : "the line is"} printed only.`;
  const record = `${where.workItem}/trail/gate.md`;
  if (existsSync(record)) {
    const before = readFileSync(record, "utf8");
    appendFileSync(record, `${before.endsWith("\n") ? "" : "\n"}\n${line}\n`);
  } else {
    mkdirSync(`${where.workItem}/trail`, { recursive: true });
    writeFileSync(record, `# Broad gate: ${where.workItem.split("/").at(-1)}\n\n${line}\n`);
  }
  return `${lines} in ${record}.`;
}
