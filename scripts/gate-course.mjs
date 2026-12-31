// What a run of the broad gate takes, after the documents' leg, the notice and
// the check of the records of `scripts/gate.mjs`: one course for every run of
// a work item's gate (`course`), and the run of a pull request that no work
// item names, which `check` makes (`readingCourse`).
//
// The record is the `trail/gate.md`, as the working tree holds it, of the one
// work item whose `routing.md` names the gate's branch in its one `Branch`
// row, in the spelling of the template `| Branch | <name> |`; a branch no work
// item names so has no record. The gate's branch is the one the variable
// `OWLERY_GATE_BRANCH` names, which Owlery gives the command of a work item's
// check, and HEAD's where the variable is unset or empty, as where a person
// runs the gate by hand (`gateBranch`). The last run is the newest line of the gate's
// in the record (`scripts/gate-record.mjs`) whose commit HEAD holds, HEAD
// itself among them; where none stands, the commit of the record's last
// `iadd` block, opened by three backticks and `iadd` or `aicd` (the method's
// new name, AICD), where that block is a run line `run: <commit> against
// <commit>`, alone or with the one `plugin:` line AgenticSeal's gate writes
// below it, and HEAD holds the commit, which reads a record an earlier build
// of the gate left; otherwise there is none. The change is each path that
// differs between the last run's commit and HEAD, with each path the working
// tree changes or does not track. With no last run it is read from the merge
// base of HEAD with the remote-tracking branch, of `origin/main` and each
// `origin/release/*`, that leaves the fewest commits to HEAD (`nearestBase`),
// and with no such branch no change is read.
//
// The typecheck runs where the change holds a path that is no document, or a
// document the suite reads (`scripts/suite-reads.mjs`), and where no change
// is read; a typecheck that fails ends the gate with its code. Every test file
// runs where no change is read, at a work item's first gate, which has no last
// run, where its change holds what the typecheck runs for, where the change
// holds a path of the suite's harness, and where the listing fails or the
// `Check inputs` of `agentory/config.json` does not read. The harness is
// `HARNESS` and each path the `install` entry of `Check inputs` selects: each
// file runs under it, and the listing names the readers of its text alone.
// A `package.json` the entry selects and `HARNESS` does not is no path of the
// harness where the last run's commit and the working tree hold it with its
// top-level `version` moved and nothing else (`scripts/version-alone.mjs`):
// no install and no configuration reads that field, and the listing names the
// files that do. Where either side cannot be read, it stays one.
// Otherwise the files are each file the listing `Tests reading paths`
// (`apps/desktop/scripts/tests-reading.mjs`) names for the change's paths,
// each built-app file where the change holds a path the `test:app` entry of
// `Check inputs` selects, and each file the last run's line names after
// `failed in` that the tree still holds. A change of documents the suite
// does not read runs the files the last run failed in, and no other. The files
// run through the app's launcher, which takes their slots on the machine.
//
// Where that run fails and the reporter's record
// (`apps/desktop/scripts/test-failures.mjs`) names the files that failed,
// those files run once more, at once, at the same tree. The gate passes where
// no file was owed, where the run passed, or where the second run passed and
// the work item's change holds none of the files that failed in the first.
// The work item's change is each path that differs between the merge base
// with the nearest remote-tracking branch and HEAD, with each path the
// working tree changes, whatever the last run. Where the second run passed
// and the work item's change holds a file that failed in the first, the gate
// fails with the first run's code; where the second run failed, with its own,
// and its line names after the files that failed in it each file of the work
// item's change that failed in the first run and passed in the second, which
// the next gate then runs again with them. A failure the reporter's record
// places on no file ends the gate with the run's code and no second run. Each
// run that ends with its files' result gives one line
// (`scripts/gate-record.mjs`), and a run of one test file or more, passed or
// failed, gives right below it the line of the files it skipped whole, read
// from that run's own record of the reporter (`scripts/gate-skipped.mjs`); a
// typecheck that fails and a failure placed on no file give neither, and a
// line that cannot be written ends the gate with 1.
// The gate runs no file slowed, waits on no reading of the load, and makes no
// third run.
//
// A pull request that no work item names has no gate record, so the job `reading` of
// `.github/workflows/check.yml` runs `readingCourse` over it: the same course,
// which reads the change from the pull request's base as a gate reads it from
// its last run, and so runs the typecheck and the files the listing names, or
// every test file where the change holds a path of the harness or the listing
// fails. Its files that fail run once more by the same rule, against the pull
// request's own change. It prints its lines and writes none into a record, and
// it keeps no record of times and lists nothing slower than usual, since the
// runner that made it keeps no earlier run. Whether a work item names the pull
// request is `declared`'s to say, which reads the pull request's head commit
// and not the merge of it into its base that the job checks out: the check
// `inspection` judges that head, and a work item that stands on the base alone
// has no gate at it.
//
// The first run of test files writes its records of the files' and the
// cases' times (`OWLERY_TEST_TIMES`, `OWLERY_CASE_TIMES`), and the gate prints
// after that run the list of each file and case that ran slower than its
// usual time in the runs kept in the folder `owlery-run-times` of the clone's
// shared git folder, which `git rev-parse --git-common-dir` names, by more
// than the Mac's share (`apps/desktop/scripts/slowdowns.mjs`, H9 of #1142).
// Only a run of every test file is kept: its records go to that folder as
// `<start>-<process>-test-times.json` and `<start>-<process>-case-times.json`,
// and the folder keeps the newest eight such runs. A run of the files that
// read a change runs fewer files at once and reads times shorter, so its
// records go to the gate's own folder, which goes at the gate's end, and it
// is listed against the kept runs and kept as none (round 1 of #1142). The
// list fails nothing. Where the folder cannot be made, the gate says so
// in one line, names no record to the run and runs as before; where the run
// wrote no record, it prints no list.
//
// A call of git that fails ends the gate at 1 with the call and what git
// wrote, but for the questions `asked` puts, where a failure is the answer
// no. A signal that ends the gate ends the command it waits on with it
// (`children`). (apps/desktop/test/gate-course.test.ts,
// apps/desktop/test/gate-reruns.test.ts, apps/desktop/test/repository-gate.test.ts)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { filesByLayer } from "../apps/desktop/scripts/layers.mjs";
import { gateLines, keptNames } from "../apps/desktop/scripts/slowdowns.mjs";
import { AGAIN, lineOf, linesIn, loadNow, loadOf, NO_BASE, since, written } from "./gate-record.mjs";
import { skippedLineOf } from "./gate-skipped.mjs";
import { SUITE_READS } from "./suite-reads.mjs";
import { versionAloneMoved } from "./version-alone.mjs";

/** The variable that names the file of a run's failures (`apps/desktop/scripts/test-failures.mjs`). */
const FAILURES_VARIABLE = "OWLERY_TEST_FAILURES";

/** The variable that names the work item's branch where Owlery runs the gate (`apps/desktop/src/daemon/gate.ts#GATE_BRANCH_VARIABLE`). */
const BRANCH_VARIABLE = "OWLERY_GATE_BRANCH";

/** The app whose suite the gate runs, by its folder from the repository's top and its package's name. */
const APP = "apps/desktop/";
const APP_PACKAGE = "@owlery/desktop";

/**
 * The paths of the suite's harness beside the `install` entry, as pathspecs
 * from the repository's top: the configuration, the app's scripts, and the
 * scripts and data under `fixtures/`, which a case runs or reads where they
 * stand (docs/testing.md *Stand-ins*).
 */
const HARNESS = ["apps/desktop/vitest.config.mts", "apps/desktop/scripts/", "apps/desktop/test/fixtures/"];

/** The configuration that holds `Check inputs`, from the repository's top. */
const CONFIG = "agentory/config.json";

/** The documents at the repository's top, and the folders whose every file is one. */
const DOCUMENT_FILES = ["CLAUDE.md", "README.md", "README.ko.md"];
const DOCUMENT_FOLDERS = ["docs/", "agentory/"];

/** The folder of the work items' records, from the repository's top. */
const THREADS = "agentory/threads";

/** A refusal that ends the gate at 1, with its line. */
export class Refusal extends Error {}

/** A signal that ended the gate while it ran a command, which the gate ends with once it has removed what it made. */
export class Ended extends Error {
  constructor(/** @type {NodeJS.Signals} */ signal) {
    super(`The gate was ended by ${signal}.`);
    this.signal = signal;
  }
}

/** What git printed for `args`, refused where git did not start or exited non-zero. */
function git(/** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { encoding: "utf8" });
  if (ran.error !== undefined) throw new Refusal(`git ${args.join(" ")} could not start: ${ran.error.message}`);
  if (ran.status !== 0) throw new Refusal(`git ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
  return ran.stdout;
}

/** What git printed for `args`, or null where git did not start or exited non-zero: a question whose answer may be no. */
function asked(/** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { encoding: "utf8" });
  return ran.error === undefined && ran.status === 0 ? ran.stdout : null;
}

/** The paths of git's output that `-z` ends each with a NUL. */
const nulSeparated = (/** @type {string} */ text) => text.split("\0").filter((path) => path !== "");

/**
 * Each path that differs between `ref`'s merge base with HEAD and HEAD, and
 * each path the working tree changes, stages or does not track, in the order
 * of the paths, of those `specs` selects where it holds any pathspec. A moved
 * file is named at both of its paths.
 */
export function changedPaths(/** @type {string} */ ref, /** @type {string[]} */ specs = []) {
  const committed = nulSeparated(git(["diff", "--name-only", "-z", "--no-renames", `${ref}...HEAD`, "--", ...specs]));
  // Each entry of the porcelain is the two letters of its state, a space, and the path.
  const working = nulSeparated(git(["status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames", "--", ...specs])).map((entry) => entry.slice(3));
  return [...new Set([...committed, ...working])].sort();
}

/** Whether a path is a document. */
export const isDocument = (/** @type {string} */ path) => DOCUMENT_FILES.includes(path) || DOCUMENT_FOLDERS.some((folder) => path.startsWith(folder));

/**
 * `documents` where `paths`, the change since `named` at the commit `sha`,
 * holds documents alone, none of them one the suite reads, and `suite`
 * otherwise, with the sentence that says why.
 */
function told(/** @type {string[]} */ paths, /** @type {string} */ named, /** @type {string} */ sha) {
  const opened = `The change since ${named} at ${sha.slice(0, 12)}`;
  if (paths.length === 0) return { word: "suite", why: `${opened} is empty` };
  for (const path of paths) {
    if (!isDocument(path)) return { word: "suite", why: `${opened} holds ${path}, which is no document` };
    if (SUITE_READS.includes(path)) return { word: "suite", why: `${opened} holds ${path}, which the suite reads (scripts/suite-reads.mjs)` };
  }
  return { word: "documents", why: `${opened} is ${paths.length === 1 ? "1 path, a document" : `${paths.length} paths, each a document`} the suite does not read` };
}

/**
 * `documents` where the change since `ref`, at the commit `sha`, holds
 * documents alone, none of them one the suite reads, and `suite` otherwise,
 * with the sentence that says why, which names the base as `named`. The
 * gate's `--decide` prints it for `.github/workflows/check.yml`.
 */
export const decide = (/** @type {string} */ ref, /** @type {string} */ sha, named = ref) => told(changedPaths(ref), named, sha);

/** The remote-tracking branch of `origin/main` and each `origin/release/*` that leaves the fewest commits to HEAD, with its commit, or null where none stands. A release branch wins a tie with `origin/main`: a work item merges into the release branch, and one cut at a release's last commit leaves as many commits to both. */
export function nearestBase() {
  /** @type {{ ref: string; sha: string; count: number } | null} */
  let nearest = null;
  for (const line of git(["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin/main", "refs/remotes/origin/release/"]).split("\n")) {
    const [sha = "", refname = ""] = line.split(" ");
    // A pattern of for-each-ref also takes the refs below a name, such as origin/main/x.
    if (refname !== "refs/remotes/origin/main" && !refname.startsWith("refs/remotes/origin/release/")) continue;
    const count = Number(git(["rev-list", "--count", `${refname}..HEAD`]).trim());
    // Git lists origin/main before each origin/release/*, so the later of two equal counts is a release branch.
    if (nearest === null || count <= nearest.count) nearest = { ref: refname.slice("refs/remotes/".length), sha, count };
  }
  return nearest;
}

/** The run line of a run block (`apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`). */
const RUN_LINE = /^run: ([0-9a-f]{7,40}) against [0-9a-f]{7,40}$/u;
/** The `plugin:` line a run block may hold once below its run line, a release's version as `record-blocks.ts#RUN_BLOCK` spells it, which AgenticSeal 0.50.0's gate writes. */
const PLUGIN_LINE = /^plugin: (?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)$/u;

/**
 * The commit the run line of the last `iadd` block of a gate record's text,
 * opened by three backticks and `iadd` or `aicd`, names, or null where the last block is not a run line alone or a run line
 * with one `plugin:` line below it, or a fence is left open.
 */
function lastRunBlock(/** @type {string} */ text) {
  /** @type {string[][]} */
  const blocks = [];
  /** @type {string[] | null} */
  let open = null;
  for (const line of text.split("\n")) {
    if (open === null && (line === "```iadd" || line === "```aicd")) open = [];
    else if (open !== null && line === "```") {
      blocks.push(open);
      open = null;
    } else if (open !== null) open.push(line);
  }
  const last = blocks.at(-1);
  if (open !== null || last === undefined || last.length > 2) return null;
  if (last.length === 2 && !PLUGIN_LINE.test(last[1] ?? "")) return null;
  return RUN_LINE.exec(last[0] ?? "")?.[1] ?? null;
}

/** Whether `lines`, a `routing.md`'s, name `branch` in their one `Branch` row, in the one spelling its writer gives. */
function rowNames(/** @type {string[]} */ lines, /** @type {string} */ branch) {
  const rows = lines.filter((line) => line.startsWith("| Branch |"));
  return rows.length === 1 && rows[0] === `| Branch | ${branch} |`;
}

/**
 * `named` where one `routing.md` of `agentory/threads/` at the commit `sha`
 * names `branch` in its one `Branch` row, and `none` where no one or more
 * than one does, with the sentence that says why. A read git could not make
 * is `none` too, under which the pull request's test files run.
 */
export function declared(/** @type {string} */ sha, /** @type {string} */ branch) {
  /** @type {Map<string, string[]>} */
  const rows = new Map();
  // Each line of the output is the commit and the path, a NUL, and the line git found.
  for (const found of (asked(["grep", "--null", "--no-color", "--no-line-number", "--fixed-strings", "-e", "| Branch |", sha, "--", `:(glob)${THREADS}/*/routing.md`]) ?? "").split("\n")) {
    const at = found.indexOf("\0");
    if (at === -1) continue;
    const path = found.slice(sha.length + 1, at);
    rows.set(path, [...(rows.get(path) ?? []), found.slice(at + 1)]);
  }
  const naming = [...rows].filter(([, lines]) => rowNames(lines, branch)).map(([path]) => path);
  const head = `at the head ${sha.slice(0, 12)}`;
  if (naming.length === 1) return { word: "named", why: `${naming[0]} ${head} names the branch ${branch} in its one Branch row, so its work item's broad gate runs the test files` };
  const none = naming.length === 0 ? `No routing.md of ${THREADS}/ ${head} names the branch ${branch} in its one Branch row` : `${naming.join(" and ")} ${head} each name the branch ${branch}, which is not one work item`;
  return { word: "none", why: `${none}, so no record of a broad gate stands for this pull request` };
}

/** The branch whose work item the gate runs for: the one `BRANCH_VARIABLE` names, HEAD's where that is unset or empty, or null where HEAD is on no branch either. */
export function gateBranch() {
  return process.env[BRANCH_VARIABLE] || asked(["symbolic-ref", "--quiet", "--short", "HEAD"])?.trim() || null;
}

/**
 * The environment the gate runs its commands with: its own, without the
 * branch it was given. A case of the suite runs the gate in a repository of
 * its own, whose branch is another.
 */
function commandEnvironment() {
  const env = { ...process.env };
  delete env[BRANCH_VARIABLE];
  return env;
}

/**
 * The gate's branch (`gateBranch`), and the directory of
 * `agentory/threads/` whose `routing.md` names it in its one `Branch` row,
 * or null where no directory or two do. The routing is read from the working
 * tree, as the daemon finds a work item
 * (`decision-record.ts#workItemDirectories`), in the one spelling its writer
 * gives.
 * @returns {{ branch: string | null, workItem: string | null }}
 */
function workItemOfBranch() {
  const branch = gateBranch();
  if (branch === null) return { branch, workItem: null };
  let names;
  try {
    names = readdirSync(THREADS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  } catch {
    return { branch, workItem: null };
  }
  const naming = names.filter((name) => {
    try {
      return rowNames(readFileSync(join(THREADS, name, "routing.md"), "utf8").split("\n"), branch);
    } catch {
      return false;
    }
  });
  return { branch, workItem: naming.length === 1 ? `${THREADS}/${naming[0]}` : null };
}

/** The whole commit `named` names where HEAD holds it, and null otherwise. */
function held(/** @type {string} */ named) {
  const sha = asked(["rev-parse", "--verify", "--quiet", `${named}^{commit}`])?.trim();
  if (sha === undefined || sha === "" || asked(["merge-base", "--is-ancestor", sha, "HEAD"]) === null) return null;
  return sha;
}

/**
 * The last run the record at `record` holds, as the working tree holds it:
 * the commit of the newest line of the gate's whose commit HEAD holds, with
 * the files after its first `failed in`, or the commit of its last run block
 * where no such line stands and HEAD holds it; null otherwise.
 * @returns {{ sha: string, failed: string[] } | null}
 */
function lastRunIn(/** @type {string} */ record) {
  let text;
  try {
    text = readFileSync(record, "utf8");
  } catch {
    return null;
  }
  for (const line of linesIn(text).reverse()) {
    const sha = held(line.head);
    if (sha !== null) return { sha, failed: line.failed };
  }
  const named = lastRunBlock(text);
  const sha = named === null ? null : held(named);
  return sha === null ? null : { sha, failed: [] };
}

/** The `install` and `test:app` entries of `Check inputs`, or the sentence that says which does not read. */
function checkInputs() {
  /** @type {Record<string, unknown>} */
  let inputs = {};
  try {
    inputs = JSON.parse(readFileSync(CONFIG, "utf8"))?.["Check inputs"] ?? {};
  } catch {
    // An absent or unparsed configuration names no entry, as an absent entry does.
  }
  const list = (/** @type {string} */ name) => {
    const entry = inputs?.[name];
    return Array.isArray(entry) && entry.every((spec) => typeof spec === "string") ? /** @type {string[]} */ (entry) : null;
  };
  const install = list("install");
  const app = list("test:app");
  if (install === null) return { why: `the entry install of Check inputs in ${CONFIG} names no list of paths, which the suite's harness is read from` };
  if (app === null) return { why: `the entry test:app of Check inputs in ${CONFIG} names no list of paths, which the built-app files a change reaches are read from` };
  return { install, app };
}

/** The text of the file at `path` in the working tree, or null where no regular file stands there or it cannot be read. */
function textNow(/** @type {string} */ path) {
  try {
    return lstatSync(path).isFile() ? readFileSync(path, "utf8") : null;
  } catch {
    return null;
  }
}

/**
 * The change since the commit `sha` of the suite's harness: `harness`, its
 * first path of the harness, or undefined where it holds none, and `moved`,
 * each `package.json` that `install` alone selects and whose version alone
 * moved between that commit and the working tree, which is no such path.
 */
function harnessChanged(/** @type {string} */ sha, /** @type {string[]} */ install) {
  const paths = changedPaths(sha, [...HARNESS, ...install]);
  const own = changedPaths(sha, HARNESS);
  const moved = paths.filter((path) => /(?:^|\/)package\.json$/u.test(path) && !own.includes(path) && versionAloneMoved(asked(["cat-file", "blob", `${sha}:${path}`]), textNow(path)));
  return { harness: paths.find((path) => !moved.includes(path)), moved };
}

/** The test files under the app that read `paths`, each from the repository's top, as the listing reads them for the repository at the working folder. */
async function reading(/** @type {string[]} */ paths) {
  // Loaded where it is asked for: it loads vitest, which the job that runs the gate's `--decide` has not installed. The specifier is a literal, so the listing follows the gate's imports to it (`apps/desktop/scripts/import-closure.mjs`).
  const { testsReading } = await import("../apps/desktop/scripts/tests-reading.mjs");
  const top = process.cwd();
  // The listing's own readers and folders, as the command `Tests reading paths` gives them.
  return /** @type {string[]} */ (await testsReading(paths, { desktop: join(top, APP), top }));
}

/**
 * The gate's runs of commands, one at a time, each with the gate's own output
 * and error output. While `children` stands, an interrupt, a `SIGTERM` or a
 * `SIGHUP` sent to the gate is kept, a `SIGTERM` or a `SIGHUP` is sent on to
 * the command that runs, and `run` throws `Ended` once that command has
 * ended, and before it starts another. An interrupt from the terminal
 * reaches the command itself. `stop` gives the signals their own action again.
 */
function children() {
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
 * The failing test files the record at `path` names, each from the
 * repository's top, or the sentence that says why it names none to run again.
 * @returns {{ files: string[] } | { why: string }}
 */
function failing(/** @type {string} */ path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { why: "The run left no record of its failures" };
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch {
    return { why: "The run's record of its failures is no JSON" };
  }
  const isCase = (/** @type {unknown} */ entry) => typeof entry === "object" && entry !== null && typeof (/** @type {{ file?: unknown }} */ (entry).file) === "string" && Array.isArray(/** @type {{ cases?: unknown }} */ (entry).cases) && /** @type {{ cases: unknown[] }} */ (entry).cases.every((name) => typeof name === "string");
  if (typeof record !== "object" || record === null || !["passed", "failed", "interrupted"].includes(record.reason) || !Number.isInteger(record.unhandled) || record.unhandled < 0 || !Array.isArray(record.files) || !record.files.every(isCase)) {
    return { why: "The run's record of its failures is not of the reporter's shape" };
  }
  /** @type {string[]} */
  const files = record.files.map((/** @type {{ file: string }} */ { file }) => file);
  if (record.reason === "interrupted") return { why: "The run was interrupted" };
  if (record.unhandled > 0) return { why: `The run holds ${record.unhandled} unhandled ${record.unhandled === 1 ? "error, which names" : "errors, which name"} no file` };
  if (files.length === 0) return { why: "The run's record names no failing test file, as after a type error" };
  const outside = files.find((file) => !file.startsWith(APP));
  if (outside !== undefined) return { why: `The run's record names ${outside}, which is no file of ${APP}` };
  return { files };
}

/** `files` named one after another, or `every test file`. */
const named = (/** @type {string[] | "every"} */ files) => (files === "every" ? "every test file" : files.length === 1 ? `1 test file, ${files[0]}` : `${files.length} test files, ${files.join(", ")}`);

/**
 * What the run of the gate takes, with the line that says why: whether the
 * typecheck runs, and the test files, each from the repository's top, or
 * `every`. `last` is the last run, or for a pull request that no work item
 * names the merge base its change is read from, which failed in no file;
 * `from` is the change's base, or null where no change is read.
 * @returns {Promise<{ typecheck: boolean, files: string[] | "every" }>}
 */
async function taken(
  /** @type {{ sha: string, failed: string[] } | null} */ last,
  /** @type {{ ref: string, sha: string, named: string } | null} */ from,
  /** @type {(line: string) => void} */ say,
) {
  const every = (/** @type {string} */ why) => {
    say(`${why}, so the typecheck and every test file run.`);
    return { typecheck: true, files: /** @type {"every"} */ ("every") };
  };
  if (from === null) return every("No remote-tracking branch origin/main or origin/release/* stands and the gate has no last run to read a change from");
  const paths = changedPaths(from.ref);
  const { word, why: opening } = told(paths, from.named, from.sha);
  let why = opening;
  const failedBefore = (last?.failed ?? []).filter((file) => file.startsWith(APP) && existsSync(file));
  if (word === "documents" || paths.length === 0) {
    say(`${why}, so the typecheck does not run, and ${failedBefore.length === 0 ? "no test file runs" : `the files the last run failed in run: ${failedBefore.join(", ")}`}.`);
    return { typecheck: false, files: failedBefore };
  }
  if (last === null) return every(`${why}, and the gate has no last run in this work item`);
  const inputs = checkInputs();
  if ("why" in inputs) return every(`${why}; ${inputs.why}`);
  const { harness, moved } = harnessChanged(last.sha, inputs.install);
  if (harness !== undefined) return every(`${why}, and it holds ${harness}, a path of the suite's harness`);
  if (moved.length > 0) why = `${why}, and of ${moved.join(" and ")} the top-level version alone differs`;
  /** @type {string[]} */
  let listed;
  /** @type {string[]} */
  let app = [];
  try {
    listed = await reading(paths);
    if (changedPaths(from.ref, inputs.app).length > 0) app = filesByLayer(APP).app.map((file) => `${APP}${file}`);
  } catch (error) {
    return every(`${why}; the listing of the test files that read it failed: ${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}`);
  }
  const files = [...new Set([...listed, ...app, ...failedBefore])].sort();
  say(`${why}, so the typecheck runs, and ${files.length === 0 ? "no test file reads it" : `${named(files)}, which read it${failedBefore.length === 0 ? "" : " or the last run failed in"}, run`}.`);
  return { typecheck: true, files };
}

/**
 * The folder of the clone's shared git folder where the gate keeps its runs'
 * records, and the names of this run's, or null after the line that says why
 * none is kept. Nothing it meets ends the gate.
 */
function keeping(/** @type {(line: string) => void} */ say) {
  const found = spawnSync("git", ["rev-parse", "--git-common-dir"], { encoding: "utf8" });
  if (found.error !== undefined || found.status !== 0) {
    say("The run's records could not be kept, since git rev-parse --git-common-dir failed, so the gate lists nothing slower than usual.");
    return null;
  }
  const folder = join(resolve(found.stdout.trim()), "owlery-run-times");
  try {
    return { folder, names: keptNames(folder, new Date(), process.pid) };
  } catch (error) {
    say(`The run's records could not be kept in ${folder}: ${error instanceof Error ? error.message : String(error)}, so the gate lists nothing slower than usual.`);
    return null;
  }
}

/**
 * Runs the gate's course from its record, its last run and its change, and
 * gives its exit code. `say` prints a line.
 */
export async function course(/** @type {(line: string) => void} */ say) {
  const where = workItemOfBranch();
  const record = where.workItem === null ? null : `${where.workItem}/trail/gate.md`;
  const last = record === null ? null : lastRunIn(record);
  const base = nearestBase();
  /** @type {{ ref: string, sha: string, named: string, range: string } | null} */
  let from = null;
  if (last !== null) from = { ref: last.sha, sha: last.sha, named: `the last run of ${record}`, range: since("its last run", last.sha) };
  else if (base !== null) from = { ref: base.ref, sha: base.sha, named: base.ref, range: since(base.ref, git(["merge-base", base.ref, "HEAD"]).trim()) };
  return run(say, { last, from, where, work: { ref: base?.ref ?? null, whose: "work item" } });
}

/**
 * Runs the course of a pull request that no work item names, over its change
 * since its merge base with `ref`, at the commit `sha`, and gives its exit
 * code. `say` prints a line, and no line is written into a record.
 */
export async function readingCourse(/** @type {string} */ ref, /** @type {string} */ sha, /** @type {(line: string) => void} */ say) {
  const from = git(["merge-base", sha, "HEAD"]).trim();
  return run(say, { last: { sha: from, failed: [] }, from: { ref: from, sha: from, named: ref, range: since(ref, from) }, where: null, work: { ref, whose: "pull request" } });
}

/**
 * Runs the typecheck and the test files `taken` gives for the change since
 * `from`, with the files that failed once more, and gives the exit code.
 * `where` is the branch and the work item whose record takes the lines, or
 * null for a pull request that no work item names, whose lines are printed
 * alone and whose times are not kept. `work` is what the run is of, as a line
 * names it, and the base of its whole change, whose files a second run does
 * not excuse, or null where no base stands.
 */
async function run(
  /** @type {(line: string) => void} */ say,
  /** @type {{ last: { sha: string, failed: string[] } | null, from: { ref: string, sha: string, named: string, range: string } | null, where: ReturnType<typeof workItemOfBranch> | null, work: { ref: string | null, whose: "work item" | "pull request" } }} */ { last, from, where, work },
) {
  const head = git(["rev-parse", "HEAD"]).trim();
  const plan = await taken(last, from, say);
  const range = from === null ? NO_BASE : from.range;
  /**
   * Writes the line of a run, and right below it, where the run ran test
   * files and left its reporter's record at `failures`, the line of the files
   * it skipped whole, says them and where they stand, or gives false where
   * they could not be written. With no `where` it says them alone.
   */
  const line = (/** @type {Parameters<typeof lineOf>[0]} */ run, /** @type {string | null} */ failures = null) => {
    const text = failures === null ? lineOf(run) : `${lineOf(run)}\n${skippedLineOf(head, failures)}`;
    say(text);
    if (where === null) return true;
    try {
      say(written(text, where));
      return true;
    } catch (error) {
      say(`The ${failures === null ? "line" : "lines"} could not be written: ${error instanceof Error ? error.message : String(error)}, so the gate fails with 1.`);
      return false;
    }
  };
  const runs = children();
  const folder = mkdtempSync(join(tmpdir(), "owlery-gate-failures-"));
  try {
    const before = loadNow();
    if (plan.typecheck) {
      const checked = await runs.run("pnpm", ["--filter", APP_PACKAGE, "run", "typecheck"], commandEnvironment());
      if (checked.error !== null) throw new Refusal(`pnpm --filter ${APP_PACKAGE} run typecheck could not start: ${checked.error.message}`);
      if (checked.status !== 0) {
        say(`The typecheck failed with ${checked.status}, so no test file runs, and the gate writes no line and fails with its code.`);
        return checked.status;
      }
    }
    if (plan.files !== "every" && plan.files.length === 0) return line({ head, typecheck: plan.typecheck, files: 0, range, failed: [], held: [], load: plan.typecheck ? loadOf(before, loadNow()) : "" }) ? 0 : 1;
    const first = join(folder, "first.json");
    const files = plan.files === "every" ? [] : plan.files.map((file) => file.slice(APP.length));
    const kept = where === null ? null : keeping(say);
    // Only a run of every test file gives a usual time, so a run of a few files writes its records in the gate's own folder.
    const listing = kept === null ? null : { folder: kept.folder, names: plan.files === "every" ? kept.names : { testTimes: join(folder, "test-times.json"), caseTimes: join(folder, "case-times.json") } };
    const timesOf = listing === null ? {} : { OWLERY_TEST_TIMES: listing.names.testTimes, OWLERY_CASE_TIMES: listing.names.caseTimes };
    const ran = await runs.run("pnpm", ["--filter", APP_PACKAGE, "run", "test", ...files], { ...commandEnvironment(), ...timesOf, [FAILURES_VARIABLE]: first });
    const after = loadNow();
    if (ran.error !== null) throw new Refusal(`pnpm --filter ${APP_PACKAGE} run test could not start: ${ran.error.message}`);
    if (listing !== null) {
      try {
        for (const listed of gateLines(listing.folder, listing.names)) say(listed);
      } catch (error) {
        say(`The list of what ran slower than usual could not be made: ${error instanceof Error ? error.message : String(error)}.`);
      }
    }
    const count = plan.files === "every" ? "every" : plan.files.length;
    if (ran.status === 0) return line({ head, typecheck: plan.typecheck, files: count, range, failed: [], held: [], load: loadOf(before, after) }, first) ? 0 : 1;
    const found = failing(first);
    if ("why" in found) {
      say(`${found.why}, so no file runs again, and the gate writes no line and fails with the run's code, ${ran.status}.`);
      return ran.status;
    }
    if (!line({ head, typecheck: plan.typecheck, files: count, range, failed: found.files, held: [], load: loadOf(before, after) }, first)) return 1;
    const second = join(folder, "second.json");
    say(`${named(found.files)}, which failed, run once more: pnpm --filter ${APP_PACKAGE} run test ${found.files.map((file) => file.slice(APP.length)).join(" ")}.`);
    const again = loadNow();
    const rerun = await runs.run("pnpm", ["--filter", APP_PACKAGE, "run", "test", ...found.files.map((file) => file.slice(APP.length))], { ...commandEnvironment(), [FAILURES_VARIABLE]: second });
    const ended = loadNow();
    if (rerun.error !== null) throw new Refusal(`pnpm --filter ${APP_PACKAGE} run test could not start: ${rerun.error.message}`);
    /** @type {{ files: string[] } | { why: string }} */
    const still = rerun.status === 0 ? { files: [] } : failing(second);
    if ("why" in still) {
      say(`${still.why}, so the gate writes no line for the second run and fails with its code, ${rerun.status}.`);
      return rerun.status;
    }
    const changed = work.ref === null ? [] : changedPaths(work.ref);
    // A file of that change that failed in the first run and passed in the second fails the gate whichever way the second run ended, so the line the next gate reads names it. A pull request has no next gate: the first run's line names the file, and so does the sentence below where the second run passed.
    const heldFiles = found.files.filter((file) => !still.files.includes(file) && changed.includes(file));
    if (!line({ head, typecheck: false, files: found.files.length, range: AGAIN, failed: still.files, held: where === null ? [] : heldFiles, load: loadOf(again, ended) }, second)) return 1;
    if (rerun.status !== 0) {
      say(`The second run failed, so the gate fails with its code, ${rerun.status}.`);
      return rerun.status;
    }
    if (heldFiles.length > 0) {
      say(`The ${work.whose}'s change since ${work.ref} holds ${heldFiles.join(", ")}, which failed in the first run, so the gate fails with that run's code, ${ran.status}.`);
      return ran.status;
    }
    say(`The files that failed passed in the second run, and the ${work.whose}'s change holds none of them, so the gate passes.`);
    return 0;
  } finally {
    rmSync(folder, { recursive: true, force: true });
    runs.stop();
  }
}
