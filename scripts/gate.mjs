// The repository's broad gate, the command `agentory/config.json` names
// under `Broad gate`. Run from the repository's top with no argument, it runs
// the documents' leg (`scripts/documents-check.mjs`) and exits with its code
// where the leg fails. It then prints the notice of the files past the guide
// that the work item's whole change grew (`scripts/file-sizes-notice.mjs`),
// against the nearest remote-tracking branch named below whatever base decides
// the suite, since the commit of a newest run would name only what came after
// that run. The notice decides nothing: where no such branch stands or the
// notice fails, it says so in one line and the gate goes on, so the gate's
// exit code is what it would be without it. It then takes a base and reads
// the change: each path that differs between the base's merge base with HEAD
// and HEAD, with each path the working tree changes or does not track. The
// base is the commit
// of the work item's newest run, where the one routing of `agentory/threads/`
// whose `Branch` row names HEAD's branch, in the spelling of the template
// `| Branch | <name> |`, has a `trail/gate.md` whose last `iadd` block, as
// HEAD holds the file, is a run line `run: <commit> against <commit>` of a
// commit HEAD holds, alone or with the one `plugin:` line AgenticSeal's gate
// writes below it (`newestRun`). So a merge of the base after a run that
// brought documents alone runs no suite, and one that brought code runs it.
// Where any of that does not hold, the base is the remote-tracking branch,
// of `origin/main` and each `origin/release/*`, that leaves the fewest
// commits to HEAD. Where the change is not empty and every
// path of it is a document the suite does not read, it says so in one line
// and exits 0. Otherwise it says why and runs the suite, `pnpm -r run check`,
// and exits as its slowed runs below decide where it passed, and otherwise as
// its reruns below decide. A
// document is `CLAUDE.md`, either README or a
// path under `docs/` or `agentory/`, and `scripts/suite-reads.mjs` names the
// documents the suite reads. A stale remote-tracking branch gives an older
// base and so a larger change, which errs toward the suite.
//
// `--decide --base <ref>` prints `documents` or `suite` by the same rule
// against that ref, with the line that says why on the error output, prints
// no notice, and runs nothing: the job `changes` of
// `.github/workflows/check.yml` runs it, and runs the notice as a step of its own.
// A call of git that fails ends the gate at 1 with the call and what git
// wrote, but for the questions `newestRun` asks, where a failure is the
// answer no, and for the calls of the notice and its reads of the tree, which
// it names in one line and goes past (apps/desktop/test/repository-gate.test.ts).
//
// The suite runs with `OWLERY_TEST_FAILURES` naming a file of a folder made
// for that run, which the suite's reporter writes the run's failures to, and
// the folder is removed after the run. Where the suite fails, the gate runs
// each failing file alone and goes on where it passes over each of them, and
// otherwise exits with the suite's code (`scripts/gate-reruns.mjs`). Before the
// whole run and before each slowed run the gate waits for a calm machine and
// says the load before and after the run (`scripts/gate-load.mjs`). Once the
// suite has passed, at once or past those reruns, the gate runs once more,
// slowed, the files of the layers `process`, `pty` and `app` that the change
// it read for its decision reaches under `apps/desktop/test/`, and exits as
// those runs decide (`scripts/gate-slowed.mjs`). Where no base stood, the gate read no
// change, so it lists no file to run slowed and fails after the suite passed.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { runDocumentsCheck } from "./documents-check.mjs";
import { grewNotice, NoticeFailure } from "./file-sizes-notice.mjs";
import { around, load } from "./gate-load.mjs";
import { children, Ended, FAILURES_VARIABLE, reruns } from "./gate-reruns.mjs";
import { slowed } from "./gate-slowed.mjs";
import { SUITE_READS } from "./suite-reads.mjs";

/** The suite, as the line that runs it says it. */
const SUITE = "pnpm -r run check";

/** The documents at the repository's top, and the folders whose every file is one. */
const DOCUMENT_FILES = ["CLAUDE.md", "README.md", "README.ko.md"];
const DOCUMENT_FOLDERS = ["docs/", "agentory/"];

/** The folder of the work items' records, from the repository's top. */
const THREADS = "agentory/threads";

/** A refusal that ends the gate at 1, with its line. */
class Refusal extends Error {}

/** Writes a line to the output, or with `stream` 2 to the error output, before anything the suite prints. */
const say = (/** @type {string} */ line, stream = 1) => writeSync(stream, `${line}\n`);

/** What git printed for `args`, refused where git did not start or exited non-zero. */
function git(/** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { encoding: "utf8" });
  if (ran.error !== undefined) throw new Refusal(`git ${args.join(" ")} could not start: ${ran.error.message}`);
  if (ran.status !== 0) throw new Refusal(`git ${args.join(" ")} exited ${ran.status}: ${ran.stderr.trim()}`);
  return ran.stdout;
}

/** The paths of git's output that `-z` ends each with a NUL. */
const nulSeparated = (/** @type {string} */ text) => text.split("\0").filter((path) => path !== "");

/**
 * Each path that differs between `ref`'s merge base with HEAD and HEAD, and
 * each path the working tree changes, stages or does not track, in the order
 * of the paths, of those `specs` selects where it holds any pathspec. A moved
 * file is named at both of its paths.
 */
function changedPaths(/** @type {string} */ ref, /** @type {string[]} */ specs = []) {
  const committed = nulSeparated(git(["diff", "--name-only", "-z", "--no-renames", `${ref}...HEAD`, "--", ...specs]));
  // Each entry of the porcelain is the two letters of its state, a space, and the path.
  const working = nulSeparated(git(["status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames", "--", ...specs])).map((entry) => entry.slice(3));
  return [...new Set([...committed, ...working])].sort();
}

/** Whether a path is a document. */
const isDocument = (/** @type {string} */ path) => DOCUMENT_FILES.includes(path) || DOCUMENT_FOLDERS.some((folder) => path.startsWith(folder));

/**
 * `documents` where the change since `ref`, at the commit `sha`, holds
 * documents alone, none of them one the suite reads, and `suite` otherwise,
 * with the sentence that says why, which names the base as `named`.
 */
function decide(/** @type {string} */ ref, /** @type {string} */ sha, named = ref) {
  const paths = changedPaths(ref);
  const since = `The change since ${named} at ${sha.slice(0, 12)}`;
  if (paths.length === 0) return { word: "suite", why: `${since} is empty` };
  for (const path of paths) {
    if (!isDocument(path)) return { word: "suite", why: `${since} holds ${path}, which is no document` };
    if (SUITE_READS.includes(path)) return { word: "suite", why: `${since} holds ${path}, which the suite reads (scripts/suite-reads.mjs)` };
  }
  return { word: "documents", why: `${since} is ${paths.length === 1 ? "1 path, a document" : `${paths.length} paths, each a document`} the suite does not read` };
}

/** The remote-tracking branch of `origin/main` and each `origin/release/*` that leaves the fewest commits to HEAD, with its commit, or null where none stands. */
function nearestBase() {
  /** @type {{ ref: string; sha: string; count: number } | null} */
  let nearest = null;
  for (const line of git(["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin/main", "refs/remotes/origin/release/"]).split("\n")) {
    const [sha = "", refname = ""] = line.split(" ");
    // A pattern of for-each-ref also takes the refs below a name, such as origin/main/x.
    if (refname !== "refs/remotes/origin/main" && !refname.startsWith("refs/remotes/origin/release/")) continue;
    const count = Number(git(["rev-list", "--count", `${refname}..HEAD`]).trim());
    if (nearest === null || count < nearest.count) nearest = { ref: refname.slice("refs/remotes/".length), sha, count };
  }
  return nearest;
}

/** What git printed for `args`, or null where git did not start or exited non-zero: a question whose answer may be no. */
function asked(/** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { encoding: "utf8" });
  return ran.error === undefined && ran.status === 0 ? ran.stdout : null;
}

/** The run line of a run block (`apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`). */
const RUN_LINE = /^run: ([0-9a-f]{7,40}) against [0-9a-f]{7,40}$/u;
/** The `plugin:` line a run block may hold once below its run line, a release's version as `record-blocks.ts#RUN_BLOCK` spells it, which AgenticSeal 0.50.0's gate writes. */
const PLUGIN_LINE = /^plugin: (?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)$/u;

/**
 * The run line of the last `iadd` block of a gate record's text, or null
 * where the last block is not a run line alone or a run line with one
 * `plugin:` line below it, or a fence is left open.
 */
function lastRun(/** @type {string} */ text) {
  /** @type {string[][]} */
  const blocks = [];
  /** @type {string[] | null} */
  let open = null;
  for (const line of text.split("\n")) {
    if (open === null && line === "```iadd") open = [];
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

/**
 * HEAD's branch, or null where HEAD is on no branch, and the directory of
 * `agentory/threads/` whose `routing.md` names it in its one `Branch` row,
 * or null where no directory or two do. The routing is read from the working
 * tree, as the daemon finds a work item
 * (`decision-record.ts#workItemDirectories`), in the one spelling its writer
 * gives.
 * @returns {{ branch: string | null, workItem: string | null }}
 */
function workItemOfBranch() {
  const branch = asked(["symbolic-ref", "--quiet", "--short", "HEAD"])?.trim();
  if (branch === undefined || branch === "") return { branch: null, workItem: null };
  let names;
  try {
    names = readdirSync(THREADS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  } catch {
    return { branch, workItem: null };
  }
  const row = `| Branch | ${branch} |`;
  const naming = names.filter((name) => {
    let text;
    try {
      text = readFileSync(join(THREADS, name, "routing.md"), "utf8");
    } catch {
      return false;
    }
    const rows = text.split("\n").filter((line) => line.startsWith("| Branch |"));
    return rows.length === 1 && rows[0] === row;
  });
  return { branch, workItem: naming.length === 1 ? `${THREADS}/${naming[0]}` : null };
}

/**
 * The work item's newest run, `{ record, sha }`, with the path of its
 * `trail/gate.md` and the commit the run names, whole, or null where no work
 * item's routing names HEAD's branch (`workItemOfBranch`), where HEAD holds
 * no `trail/gate.md` there or its last block is no run block, and where HEAD
 * does not hold the run's commit. The record is read as HEAD holds it, as the
 * daemon reads a run (`chain/standing.ts#standingOf`), in the one spelling
 * its writer gives, and anything else is no run, so the gate decides from the
 * nearest base.
 */
function newestRun() {
  const { workItem } = workItemOfBranch();
  if (workItem === null) return null;
  const record = `${workItem}/trail/gate.md`;
  const text = asked(["show", `HEAD:${record}`]);
  const named = text === null ? null : lastRun(text);
  if (named === null) return null;
  const sha = asked(["rev-parse", "--verify", "--quiet", `${named}^{commit}`])?.trim();
  if (sha === undefined || sha === "" || asked(["merge-base", "--is-ancestor", sha, "HEAD"]) === null) return null;
  return { record, sha };
}

/**
 * Prints the notice's lines of the files past the guide that the change since
 * the nearest base grew, or one line that says why it names none: no such
 * base stands, the base could not be read, or the notice failed. It throws
 * nothing a call of git or a read of the tree makes, so the gate's exit code
 * is what it would be without it.
 */
function notice() {
  let base;
  try {
    base = nearestBase();
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    say(`The notice of the files past the guide could not take a base: ${error.message.split("\n").join(" ")}`);
    return;
  }
  if (base === null) {
    say("No remote-tracking branch origin/main or origin/release/* stands, so the notice names no file past the guide.");
    return;
  }
  try {
    for (const { line } of grewNotice(process.cwd(), base.ref)) say(line);
  } catch (error) {
    if (!(error instanceof NoticeFailure)) throw error;
    say(`The notice of the files past the guide against ${base.ref} failed: ${error.message}`);
  }
}

/**
 * Runs the suite with the gate's own output and error output, and where it
 * failed, its reruns (`scripts/gate-reruns.mjs#reruns`). Where it passed, at
 * once or past its reruns, it gives the exit code of the slowed runs of the
 * files of the layers `process`, `pty` and `app` the change since `base`
 * reaches (`scripts/gate-slowed.mjs#slowed`), and otherwise the reruns' code. `base`
 * is the base the gate's decision read the change from, `{ ref, sha, named }`,
 * or null where no base stood. The record of its failures stands in a folder
 * made for the run, which is removed after it, as it is where a signal ends
 * the gate (`Ended`).
 */
async function suite(/** @type {{ ref: string, sha: string, named: string } | null} */ base) {
  const runs = children();
  const folder = mkdtempSync(join(tmpdir(), "owlery-gate-failures-"));
  try {
    const record = join(folder, "record.json");
    const ran = await around({ name: "the whole run", say, gone: runs.gone, start: () => runs.run("pnpm", ["-r", "run", "check"], { ...process.env, [FAILURES_VARIABLE]: record }) });
    // Read once the run has ended, when its failures are known: a reading before it holds the machine's load before the gate ran.
    const whole = load();
    if (ran.error !== null) throw new Refusal(`${SUITE} could not start: ${ran.error.message}`);
    if (ran.status !== 0) {
      const after = await reruns({
        status: ran.status,
        record,
        whole,
        base: nearestBase,
        changed: changedPaths,
        head: () => git(["rev-parse", "HEAD"]).trim(),
        where: workItemOfBranch,
        run: runs.run,
        say,
      });
      if (after !== 0) return after;
    }
    return await slowed({ base, changed: changedPaths, run: runs.run, gone: runs.gone, say });
  } finally {
    rmSync(folder, { recursive: true, force: true });
    runs.stop();
  }
}

async function main(/** @type {string[]} */ args) {
  if (args.length === 0) {
    const leg = runDocumentsCheck(process.cwd());
    if (leg !== 0) return leg;
    notice();
    const run = newestRun();
    if (run !== null) {
      const named = `the newest run of ${run.record}`;
      const { word, why } = decide(run.sha, run.sha, named);
      if (word === "documents") {
        say(`${why}, so the suite did not run.`);
        return 0;
      }
      say(`${why}, so the suite runs: ${SUITE}.`);
      return suite({ ref: run.sha, sha: run.sha, named });
    }
    const base = nearestBase();
    if (base === null) {
      say(`No remote-tracking branch origin/main or origin/release/* stands, so the suite runs: ${SUITE}.`);
      return suite(null);
    }
    const { word, why } = decide(base.ref, base.sha);
    if (word === "documents") {
      say(`${why}, so the suite did not run.`);
      return 0;
    }
    say(`${why}, so the suite runs: ${SUITE}.`);
    return suite({ ref: base.ref, sha: base.sha, named: base.ref });
  }
  if (args.length === 3 && args[0] === "--decide" && args[1] === "--base") {
    const ref = /** @type {string} */ (args[2]);
    const found = spawnSync("git", ["rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`], { encoding: "utf8" });
    if (found.error !== undefined || found.status !== 0) throw new Refusal(`--base ${ref} names no commit of this repository.`);
    const { word, why } = decide(ref, found.stdout.trim());
    say(word);
    say(`${why}.`, 2);
    return 0;
  }
  throw new Refusal("The gate takes no argument, or --decide --base <ref>.");
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    process.exit(await main(process.argv.slice(2)));
  } catch (error) {
    // A signal kept while a command ran ends the gate by that signal, now that what it made is gone.
    if (error instanceof Ended) process.kill(process.pid, error.signal);
    else if (!(error instanceof Refusal)) throw error;
    else {
      say(error.message, 2);
      process.exit(1);
    }
  }
}
