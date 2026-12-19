// The repository's broad gate, the command `agentory/config.json` names
// under `Broad gate`. Run from the repository's top with no argument, it runs
// the documents' leg (`scripts/documents-check.mjs`) and exits with its code
// where the leg fails. It then prints the notice of the files past the guide
// that the work item's whole change grew (`scripts/file-sizes-notice.mjs`),
// against the nearest remote-tracking branch of `origin/main` and each
// `origin/release/*`, whatever the gate's course reads its change from, since
// the commit of a last run would name only what came after that run. The
// notice decides nothing: where no such branch stands or the notice fails, it
// says so in one line and the gate goes on, so the gate's exit code is what
// it would be without it. It then runs its course and exits with its code:
// the typecheck and the test files the change since its last run reaches,
// every test file at a work item's first gate, the files that failed run once
// more, and one line of each run in the work item's record, with the line of
// the test files the run skipped whole below the line of each run of test
// files (`scripts/gate-course.mjs`, `scripts/gate-record.mjs`,
// `scripts/gate-skipped.mjs`).
//
// `--decide --base <ref>` prints `documents` or `suite` against that ref,
// `documents` where the change since its merge base with HEAD, with each path
// the working tree changes or does not track, is not empty and every path of
// it is a document the suite does not read, with the line that says why on
// the error output. It prints no notice, reads no load, writes no line and
// runs nothing: the job `changes` of `.github/workflows/check.yml` runs it,
// and runs the notice as a step of its own. A document is `CLAUDE.md`, either
// README or a path under `docs/` or `agentory/`, and `scripts/suite-reads.mjs`
// names the documents the suite reads. A stale remote-tracking branch gives an
// older base and so a larger change, which errs toward more files.
//
// A call of git that fails ends the gate at 1 with the call and what git
// wrote, but for the calls of the notice and its reads of the tree, which it
// names in one line and goes past (apps/desktop/test/repository-gate.test.ts).
import { spawnSync } from "node:child_process";
import { realpathSync, writeSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { runDocumentsCheck } from "./documents-check.mjs";
import { grewNotice, NoticeFailure } from "./file-sizes-notice.mjs";
import { course, decide, Ended, nearestBase, Refusal } from "./gate-course.mjs";

/** Writes a line to the output, or with `stream` 2 to the error output, before anything a command prints. */
const say = (/** @type {string} */ line, stream = 1) => writeSync(stream, `${line}\n`);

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

async function main(/** @type {string[]} */ args) {
  if (args.length === 0) {
    const leg = runDocumentsCheck(process.cwd());
    if (leg !== 0) return leg;
    notice();
    return course(say);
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
