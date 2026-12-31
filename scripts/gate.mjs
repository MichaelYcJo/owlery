// The repository's broad gate, the command `agentory/config.json` names under
// `Broad gate`. Run from the repository's top with no argument, it runs the
// documents' leg (`scripts/documents-check.mjs`), then the check of the
// records the pull request will meet (`scripts/records-check.mjs`), and then
// its course. It exits with the leg's code where the leg fails. After the leg
// it prints the notice of the files past the guide that the work item's whole
// change grew (`scripts/file-sizes-notice.mjs`), against the nearest
// remote-tracking branch of `origin/main` and each `origin/release/*`,
// whatever the gate's course reads its change from, since the commit of a last
// run would name only what came after that run. The notice decides nothing:
// where no such branch stands or the notice fails, it says so in one line and
// the gate goes on, so the gate's exit code is what it would be without it.
// The check of the records runs against that same branch with `--inspecting`,
// under which the gate record and the inspection, which come after the gate,
// refuse nothing, and over the branch the gate's course runs for
// (`scripts/gate-course.mjs#gateBranch`). Where it refuses, the gate exits with 1 before its course,
// so it runs no typecheck and no test file and writes no line. Where it could
// not run, as with no network, or where no such branch stands, the gate says
// so in one line and goes on. The course ends the gate with its code: the
// typecheck and the test files the change since its last run reaches, every
// test file at a work item's first gate, the files that failed run once more,
// and one line of each run in the work item's record, with the line of the
// test files the run skipped whole below the line of each run of test files
// (`scripts/gate-course.mjs`, `scripts/gate-record.mjs`,
// `scripts/gate-skipped.mjs`).
//
// `--decide --base <ref>` prints `documents` or `suite` against that ref,
// `documents` where the change since its merge base with HEAD, with each path
// the working tree changes or does not track, is not empty and every path of
// it is a document the suite does not read, with the line that says why on the
// error output. It prints no notice, checks no records, reads no load, writes
// no line and runs nothing: the job `changes` of `.github/workflows/check.yml`
// runs it, and runs the notice as a step of its own. A document is
// `CLAUDE.md`, either README or a path under `docs/` or `agentory/`, and
// `scripts/suite-reads.mjs` names the documents the suite reads. A stale
// remote-tracking branch gives an older base and so a larger change, which
// errs toward more files.
//
// `--work-item --head <commit> --branch <name>` prints `named` where one
// `routing.md` at that commit names that branch in its one `Branch` row, and
// `none` otherwise, with the line that says why on the error output. The same
// job runs it over the pull request's head and its branch, and reads one of
// the two words, so nothing of the branch's name reaches the job's output.
// `--reading --base <ref>` runs the course of a pull request that no work item
// names, over its change since its merge base with that ref: the typecheck and
// the test files that read it, or every test file where the change reaches
// what each runs under (`scripts/gate-course.mjs#readingCourse`). The job
// `reading` of that workflow runs it, and it runs no documents' leg, no notice
// and no check of the records, and writes no line into a record.
//
// A call of git that fails ends the gate at 1 with the call and what git
// wrote, but for the calls of the notice and its reads of the tree and for
// those of the check of the records, which it names in one line and goes past
// (apps/desktop/test/repository-gate.test.ts).
import { spawnSync } from "node:child_process";
import { realpathSync, writeSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { runDocumentsCheck } from "./documents-check.mjs";
import { grewNotice, NoticeFailure } from "./file-sizes-notice.mjs";
import { course, decide, declared, Ended, gateBranch, nearestBase, readingCourse, Refusal } from "./gate-course.mjs";
import { recordsCheck } from "./records-check.mjs";

/** Writes a line to the output, or with `stream` 2 to the error output, before anything a command prints. */
const say = (/** @type {string} */ line, stream = 1) => writeSync(stream, `${line}\n`);

/** What an error says, on one line. */
const said = (/** @type {unknown} */ error) => (error instanceof Error ? error.message : String(error)).trim().split(/\s*\n\s*/u).join(" ");

/**
 * The remote-tracking branch the notice and the check of the records read
 * against, the nearest one, or null with one line that says why neither runs:
 * no such branch stands, or git could not read one.
 */
function base() {
  const neither = "the notice names no file past the guide and the records are not checked";
  try {
    const nearest = nearestBase();
    if (nearest !== null) return nearest.ref;
    say(`No remote-tracking branch origin/main or origin/release/* stands, so ${neither}.`);
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    say(`No base could be read, so ${neither}: ${said(error)}`);
  }
  return null;
}

/**
 * Prints the notice's lines of the files past the guide that the change since
 * `ref` grew, or one line that says the notice failed. It throws nothing a
 * call of git or a read of the tree makes, so the gate's exit code is what it
 * would be without it.
 */
function notice(/** @type {string} */ ref) {
  try {
    for (const { line } of grewNotice(process.cwd(), ref)) say(line);
  } catch (error) {
    if (!(error instanceof NoticeFailure)) throw error;
    say(`The notice of the files past the guide against ${ref} failed: ${error.message}`);
  }
}

/**
 * Whether the check the pull request into `ref` will meet refuses the records
 * at HEAD, with its refusals printed. A check that could not run refuses
 * nothing and is one line, and so is an error of the check's own, which the
 * command ends with 2 at too.
 */
async function recordsRefused(/** @type {string} */ ref) {
  try {
    return (await recordsCheck(process.cwd(), ref, { inspecting: true, branch: gateBranch() }, say)) === 1;
  } catch (error) {
    say(`The records were not checked: ${said(error)}`);
    return false;
  }
}

/** The commit `named` names, the value of the argument `option`, refused where it names none. */
function commitOf(/** @type {string} */ option, /** @type {string} */ named) {
  const found = spawnSync("git", ["rev-parse", "--verify", "--quiet", "--end-of-options", `${named}^{commit}`], { encoding: "utf8" });
  if (found.error !== undefined || found.status !== 0) throw new Refusal(`${option} ${named} names no commit of this repository.`);
  return found.stdout.trim();
}

/** Prints the word a step of the workflow reads, and the sentence that says why on the error output, and gives the exit code 0. */
function answered(/** @type {{ word: string, why: string }} */ { word, why }) {
  say(word);
  say(`${why}.`, 2);
  return 0;
}

async function main(/** @type {string[]} */ args) {
  if (args.length === 0) {
    const leg = runDocumentsCheck(process.cwd());
    if (leg !== 0) return leg;
    const ref = base();
    if (ref !== null) {
      notice(ref);
      if (await recordsRefused(ref)) {
        say("So the typecheck does not run, no test file runs, and the gate writes no line and fails with 1.");
        return 1;
      }
    }
    return course(say);
  }
  if (args.length === 3 && args[0] === "--decide" && args[1] === "--base") {
    const ref = /** @type {string} */ (args[2]);
    return answered(decide(ref, commitOf("--base", ref)));
  }
  if (args.length === 5 && args[0] === "--work-item" && args[1] === "--head" && args[3] === "--branch") {
    return answered(declared(commitOf("--head", /** @type {string} */ (args[2])), /** @type {string} */ (args[4])));
  }
  if (args.length === 3 && args[0] === "--reading" && args[1] === "--base") {
    const ref = /** @type {string} */ (args[2]);
    return readingCourse(ref, commitOf("--base", ref), say);
  }
  throw new Refusal("The gate takes no argument, --decide --base <ref>, --work-item --head <commit> --branch <name>, or --reading --base <ref>.");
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
