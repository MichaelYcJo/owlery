// The line of the test files a run of the broad gate skipped whole, which
// `scripts/gate-course.mjs` writes right below the line of each run of test
// files (`scripts/gate-record.mjs`). The files are the list `skipped` of the
// record the reporter `apps/desktop/scripts/test-failures.mjs` writes to the
// file `OWLERY_TEST_FAILURES` names: each test file whose every case vitest
// skipped. The line takes one of three forms:
//
//   The run at <head> skipped <count> whole, so what each reaches stays unrun by this run: <file>; <file>.
//   The run at <head> skipped no test file whole.
//   The run at <head> left no record of the files it skipped whole: <why>.
//
// `<head>` is the first 12 characters of HEAD's commit, as the run's own line
// gives it. `<count>` is `1 test file` or `<n> test files`. Each `<file>` is
// the path in backticks from the repository's top, in the order of the paths,
// then `, run by ` and each script of `apps/desktop/package.json` that runs
// it, in the order the file gives them, separated by a comma and a space,
// each as the script's name in backticks, then ` with ` and its assignments,
// each in backticks with ` and ` between two, or ` with no variable`. A
// script runs the file where one of its commands, its text cut at each `&&`,
// names the file's path from `apps/desktop` as a word after
// `scripts/test-in-electron.mjs`, and its assignments are the words of that
// command before its first word that holds no `=`. Where no script runs a
// file, the file is followed by `, run by no script of
// `apps/desktop/package.json``, as each file is where the package holds no
// key `scripts`. Where the package cannot be read or parsed, or its
// `scripts` is no object, each file stands alone, and the line ends with the
// sentence that says why no script was read.
//
// The line opens with no `The gate at`, so the next gate reads it as no line
// of its own, and holds no fence and no comment, so the daemon's reader of the
// notes takes it as prose. It changes no exit code of the gate. It imports
// Node's own modules alone, since `scripts/gate.mjs` loads it in the job
// `changes` of `.github/workflows/check.yml`, which installs nothing
// (apps/desktop/test/gate-course.test.ts).
import { readFileSync } from "node:fs";

/** The package whose scripts run the app's test files, from the repository's top. */
const PACKAGE = "apps/desktop/package.json";

/** The app's folder, from the repository's top, which a script's path of a test file is read from. */
const APP = "apps/desktop/";

/** The launcher a script runs test files through, as the word that names it. */
const LAUNCHER = "scripts/test-in-electron.mjs";

/**
 * The files the record at `path` names in its list `skipped`, each from the
 * repository's top, or the words that say why it names no list.
 * @returns {{ files: string[] } | { why: string }}
 */
export function skippedIn(/** @type {string} */ path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { why: "the reporter wrote no record of the run" };
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch {
    return { why: "the reporter's record of the run is no JSON" };
  }
  const skipped = typeof record === "object" && record !== null ? record.skipped : undefined;
  if (!Array.isArray(skipped) || !skipped.every((file) => typeof file === "string")) return { why: "the reporter's record of the run holds no list `skipped` of paths" };
  return { files: skipped };
}

/**
 * Each script of the package's `text` with the commands it runs through the
 * launcher, each as the paths of test files it names from the app's folder
 * and its assignments, or the words that say why no script was read.
 * @returns {{ scripts: { name: string, commands: { files: string[], assignments: string[] }[] }[] } | { why: string }}
 */
export function scriptsOf(/** @type {string} */ text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { why: `\`${PACKAGE}\` is no JSON` };
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return { why: `\`${PACKAGE}\` holds no object` };
  // A package with no key `scripts` has no script, which runs no file.
  const scripts = parsed.scripts ?? {};
  if (typeof scripts !== "object" || scripts === null || Array.isArray(scripts)) return { why: `the key \`scripts\` of \`${PACKAGE}\` holds no object` };
  return {
    scripts: Object.entries(scripts)
      .filter(([, command]) => typeof command === "string")
      .map(([name, command]) => ({
        name,
        commands: /** @type {string} */ (command).split("&&").map((part) => {
          const words = part.split(/\s+/u).filter((word) => word !== "");
          const launcher = words.indexOf(LAUNCHER);
          const first = words.findIndex((word) => !word.includes("="));
          return { files: launcher === -1 ? [] : words.slice(launcher + 1), assignments: words.slice(0, first === -1 ? words.length : first) };
        }),
      })),
  };
}

/** The scripts of `scripts` that run `file`, a path from the repository's top, as the line names them. */
function runners(/** @type {{ name: string, commands: { files: string[], assignments: string[] }[] }[]} */ scripts, /** @type {string} */ file) {
  const named = file.startsWith(APP) ? file.slice(APP.length) : null;
  const found = [];
  for (const { name, commands } of scripts) {
    const command = named === null ? undefined : commands.find(({ files }) => files.includes(named));
    if (command === undefined) continue;
    found.push(`\`${name}\` with ${command.assignments.length === 0 ? "no variable" : command.assignments.map((assignment) => `\`${assignment}\``).join(" and ")}`);
  }
  return found.length === 0 ? `no script of \`${PACKAGE}\`` : found.join(", ");
}

/**
 * The line of the files the run at `head` skipped whole, from what
 * `skippedIn` read of its record and from the package's text, or the words
 * that say why the package could not be read.
 */
export function skippedLine(/** @type {string} */ head, /** @type {{ files: string[] } | { why: string }} */ skipped, /** @type {{ text: string } | { why: string }} */ pkg) {
  const at = `The run at ${head.slice(0, 12)}`;
  if ("why" in skipped) return `${at} left no record of the files it skipped whole: ${skipped.why}.`;
  if (skipped.files.length === 0) return `${at} skipped no test file whole.`;
  const count = skipped.files.length === 1 ? "1 test file" : `${skipped.files.length} test files`;
  const read = "why" in pkg ? pkg : scriptsOf(pkg.text);
  const files = [...skipped.files].sort().map((file) => ("why" in read ? `\`${file}\`` : `\`${file}\`, run by ${runners(read.scripts, file)}`));
  const unread = "why" in read ? ` No script that runs a file was read, since ${read.why}.` : "";
  return `${at} skipped ${count} whole, so what each reaches stays unrun by this run: ${files.join("; ")}.${unread}`;
}

/** The line of the files the run at `head` skipped whole, read from the reporter's record at `path` and the package as the working folder holds it. */
export function skippedLineOf(/** @type {string} */ head, /** @type {string} */ path) {
  /** @type {{ text: string } | { why: string }} */
  let pkg;
  try {
    pkg = { text: readFileSync(PACKAGE, "utf8") };
  } catch {
    pkg = { why: `\`${PACKAGE}\` could not be read` };
  }
  return skippedLine(head, skippedIn(path), pkg);
}
