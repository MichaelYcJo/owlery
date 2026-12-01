// The notice of the files past the guide of `scripts/file-sizes.mjs`, run at
// the repository's top. It names files and decides nothing: whether a file
// past the guide still holds one subject is the round's proofer's to judge.
//
//   node scripts/file-sizes-notice.mjs               each file past the guide
//   node scripts/file-sizes-notice.mjs --grew <ref>  each such file the change grew
//
// With no argument it prints one line for each file under the folders of
// `FOLDERS` past `GUIDE` in the working tree, in the order of the paths, or
// one line that says none stands. With `--grew <ref>` it prints one line for
// each such file whose count in the working tree is greater than its count
// at the merge base of `<ref>` and HEAD, where a path the merge base does not
// hold counts zero, or one line that says no file grew past the guide. Each
// line that names a file opens with its path from the repository's top and
// holds its count, and under GitHub Actions it is also written as a notice
// annotation of that file. Either form exits 0 whatever it names. A ref that
// names no commit, any other call of git that fails, and a folder or a file
// under the folders it cannot read end it at 1 with one line on the error
// output that names the call, the folder or the file.
//
// The broad gate (`scripts/gate.mjs`) prints the lines of `grewNotice` against
// its nearest base, the job `changes` of `.github/workflows/check.yml` runs
// the command with `--grew` against the pull request's base, and the case of
// the limit, `apps/desktop/test/file-sizes.test.ts`, counts the tree with
// `treeCounts`. It imports Node's own modules and `scripts/file-sizes.mjs`
// alone, and starts git alone.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, realpathSync, writeSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { FOLDERS, GUIDE, grown, lineCount, pastGuide } from "./file-sizes.mjs";

/** A failure that ends the notice at 1, with its one line. */
export class NoticeFailure extends Error {}

/** The size of git's output a call takes in, larger than any file of the folders. */
const MAX_BUFFER = 256 * 1024 * 1024;

/**
 * Each file under a folder of `FOLDERS` in the working tree at `top`, by its
 * path from `top` with `/` between its parts, with its line count. It reads the
 * file system and no git, so a file nobody has committed is counted too. A
 * folder that does not stand holds no file. A folder or a file it cannot read
 * is a `NoticeFailure` that names it.
 *
 * @param {string} top
 * @returns {Record<string, number>}
 */
export function treeCounts(top) {
  /** @type {Record<string, number>} */
  const counts = {};
  for (const folder of FOLDERS) {
    let entries;
    try {
      entries = readdirSync(join(top, folder), { recursive: true, withFileTypes: true });
    } catch (error) {
      if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT") continue;
      throw new NoticeFailure(`${folder} could not be read: ${/** @type {Error} */ (error).message}`);
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const file = join(entry.parentPath, entry.name);
      const path = relative(top, file).split(sep).join("/");
      let text;
      try {
        text = readFileSync(file, "utf8");
      } catch (error) {
        throw new NoticeFailure(`${path} could not be read: ${/** @type {Error} */ (error).message}`);
      }
      counts[path] = lineCount(text);
    }
  }
  return counts;
}

/** What git printed for `args` at `top`, or a `NoticeFailure` that names the call where git did not start or exited non-zero. */
function git(/** @type {string} */ top, /** @type {string[]} */ args) {
  const ran = spawnSync("git", args, { cwd: top, encoding: "utf8", maxBuffer: MAX_BUFFER });
  const call = `git ${args.join(" ")}`;
  if (ran.error !== undefined) throw new NoticeFailure(`${call} could not start: ${ran.error.message}`);
  if (ran.status !== 0) {
    const said = ran.stderr.trim().split("\n").join(" ");
    throw new NoticeFailure(said === "" ? `${call} exited ${ran.status}.` : `${call} exited ${ran.status}: ${said}`);
  }
  return ran.stdout;
}

/** The folders, as a sentence names them. */
const FOLDERS_NAMED = FOLDERS.join(" or ");

/**
 * The lines of the notice with no argument, each with the path of the file it
 * names, or null for the line that names none.
 *
 * @param {string} top
 * @returns {{ path: string | null, line: string }[]}
 */
export function pastGuideNotice(top) {
  const past = pastGuide(treeCounts(top));
  if (past.length === 0) return [{ path: null, line: `No file under ${FOLDERS_NAMED} stands past the guide of ${GUIDE} lines.` }];
  return past.map(({ path, count }) => ({ path, line: `${path}: ${count} lines, past the guide of ${GUIDE}.` }));
}

/**
 * The lines of the notice with `--grew <ref>`, each with the path of the file
 * it names, or null for the line that names none. It throws a `NoticeFailure`
 * where `ref` names no commit, a call of git fails, or a folder or a file
 * under the folders cannot be read.
 *
 * @param {string} top
 * @param {string} ref
 * @returns {{ path: string | null, line: string }[]}
 */
export function grewNotice(top, ref) {
  const commit = git(top, ["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`]).trim();
  const base = git(top, ["merge-base", commit, "HEAD"]).trim();
  const now = treeCounts(top);
  const held = new Set(git(top, ["ls-tree", "-r", "-z", "--name-only", base, "--", ...FOLDERS]).split("\0"));
  /** @type {Record<string, number>} */
  const before = {};
  // Only a file past the guide now can be one the change grew past it, so only those are read at the base.
  for (const { path } of pastGuide(now)) if (held.has(path)) before[path] = lineCount(git(top, ["cat-file", "blob", `${base}:${path}`]));
  const files = grown(now, before);
  if (files.length === 0) return [{ path: null, line: `No file under ${FOLDERS_NAMED} grew past the guide of ${GUIDE} lines since the merge base with ${ref}.` }];
  return files.map(({ path, count, was }) => ({
    path,
    line: `${path}: ${count} lines, past the guide of ${GUIDE}, ${was === null ? "and no file at this path" : `and ${was}`} at the merge base with ${ref}.`,
  }));
}

/** A notice annotation of GitHub Actions on the file at `path` with `line` as its message, each value escaped as the runner reads it. */
function annotation(/** @type {string} */ path, /** @type {string} */ line) {
  const data = (/** @type {string} */ text) => text.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
  const property = (/** @type {string} */ text) => data(text).replaceAll(":", "%3A").replaceAll(",", "%2C");
  return `::notice file=${property(path)}::${data(line)}`;
}

function main(/** @type {string[]} */ args) {
  let lines;
  if (args.length === 0) lines = pastGuideNotice(process.cwd());
  else if (args.length === 2 && args[0] === "--grew") lines = grewNotice(process.cwd(), /** @type {string} */ (args[1]));
  else throw new NoticeFailure("The notice takes no argument, or --grew <ref>.");
  const annotated = process.env.GITHUB_ACTIONS === "true";
  for (const { path, line } of lines) {
    writeSync(1, `${line}\n`);
    if (annotated && path !== null) writeSync(1, `${annotation(path, line)}\n`);
  }
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    if (!(error instanceof NoticeFailure)) throw error;
    writeSync(2, `${error.message}\n`);
    process.exit(1);
  }
}
