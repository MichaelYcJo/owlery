// The repository's broad gate, the command `agentory/config.json` names
// under `Broad gate`. Run from the repository's top with no argument, it runs
// the documents' leg (`scripts/documents-check.mjs`) and exits with its code
// where the leg fails. It then takes as the base the remote-tracking branch,
// of `origin/main` and each `origin/release/*`, that leaves the fewest
// commits to HEAD, and reads the change: each path that differs between
// that branch's merge base with HEAD and HEAD, with each path the working
// tree changes or does not track. Where the change is not empty and every
// path of it is a document the suite does not read, it says so in one line
// and exits 0. Otherwise it says why and runs the suite, `pnpm -r run check`,
// and exits with its code. A document is `CLAUDE.md`, either README or a
// path under `docs/` or `agentory/`, and `scripts/suite-reads.mjs` names the
// documents the suite reads. A stale remote-tracking branch gives an older
// base and so a larger change, which errs toward the suite.
//
// `--decide --base <ref>` prints `documents` or `suite` by the same rule
// against that ref, with the line that says why on the error output, and
// runs nothing: the job `changes` of `.github/workflows/check.yml` runs it.
// A call of git that fails ends the gate at 1 with the call and what git
// wrote (apps/desktop/test/repository-gate.test.ts).
import { spawnSync } from "node:child_process";
import { realpathSync, writeSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { runDocumentsCheck } from "./documents-check.mjs";
import { SUITE_READS } from "./suite-reads.mjs";

/** The suite, as the line that runs it says it. */
const SUITE = "pnpm -r run check";

/** The documents at the repository's top, and the folders whose every file is one. */
const DOCUMENT_FILES = ["CLAUDE.md", "README.md", "README.ko.md"];
const DOCUMENT_FOLDERS = ["docs/", "agentory/"];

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
 * of the paths. A moved file is named at both of its paths.
 */
function changedPaths(/** @type {string} */ ref) {
  const committed = nulSeparated(git(["diff", "--name-only", "-z", "--no-renames", `${ref}...HEAD`, "--"]));
  // Each entry of the porcelain is the two letters of its state, a space, and the path.
  const working = nulSeparated(git(["status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames"])).map((entry) => entry.slice(3));
  return [...new Set([...committed, ...working])].sort();
}

/** Whether a path is a document. */
const isDocument = (/** @type {string} */ path) => DOCUMENT_FILES.includes(path) || DOCUMENT_FOLDERS.some((folder) => path.startsWith(folder));

/**
 * `documents` where the change since `ref`, at the commit `sha`, holds
 * documents alone, none of them one the suite reads, and `suite` otherwise,
 * with the sentence that says why.
 */
function decide(/** @type {string} */ ref, /** @type {string} */ sha) {
  const paths = changedPaths(ref);
  const since = `The change since ${ref} at ${sha.slice(0, 12)}`;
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

/** Runs the suite with the gate's own output and error output, and gives its exit code. */
function suite() {
  const ran = spawnSync("pnpm", ["-r", "run", "check"], { stdio: "inherit" });
  if (ran.error !== undefined) throw new Refusal(`${SUITE} could not start: ${ran.error.message}`);
  return ran.status ?? 1;
}

function main(/** @type {string[]} */ args) {
  if (args.length === 0) {
    const leg = runDocumentsCheck(process.cwd());
    if (leg !== 0) return leg;
    const base = nearestBase();
    if (base === null) {
      say(`No remote-tracking branch origin/main or origin/release/* stands, so the suite runs: ${SUITE}.`);
      return suite();
    }
    const { word, why } = decide(base.ref, base.sha);
    if (word === "documents") {
      say(`${why}, so the suite did not run.`);
      return 0;
    }
    say(`${why}, so the suite runs: ${SUITE}.`);
    return suite();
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
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    say(error.message, 2);
    process.exit(1);
  }
}
