// The home of the bound on a file's size: the guide and the limit in lines,
// the folders they hold for, the list of the files allowed past the limit
// with one line of why each, and the judgments on a tree's counts. No other
// file of code states either count or the folders; each reader imports them
// from here. The module imports nothing and reads no file, no environment and
// no git, so a `logic` test file and a job with Node alone can import it.
//
// The case `apps/desktop/test/file-sizes.test.ts` counts the folders in the
// working tree and hands the counts to `refusals`, so a file past the limit
// that the list does not name fails the suite, and so does a line of the list
// with no reason or with no file past the limit at its path. The notice
// `scripts/file-sizes-notice.mjs` counts them the same way and hands them to
// `pastGuide`, and with the counts at a base to `grown`, and decides nothing.

/** The size a file stands around, in lines. Past it a file is named, and nothing is decided. */
export const GUIDE = 800;

/** The size no file passes, in lines, unless `EXCEPTIONS` names it. */
export const LIMIT = 1000;

/** The folders the bound holds for, each from the repository's top. */
export const FOLDERS = ["apps/desktop/src", "apps/desktop/test"];

/**
 * The files allowed past `LIMIT`, each by its path from the repository's top,
 * with its one line of why. Only a file with no logic stands here, such as a
 * table of message types or of sentences.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const EXCEPTIONS = {
  "apps/desktop/src/renderer/index.html":
    "The window's page, its markup and its style, with no logic: its code loads from renderer.js, and `docs/design.md` *Tokens* names this file as where the page's `:root` stands, which `test/themes.test.ts` reads here.",
};

/**
 * The line count of `text`: its newline characters, plus one where it is not
 * empty and its last line has no newline.
 *
 * @param {string} text
 * @returns {number}
 */
export function lineCount(text) {
  let count = 0;
  for (const character of text) if (character === "\n") count += 1;
  return text === "" || text.endsWith("\n") ? count : count + 1;
}

/**
 * What the bound refuses in a tree whose files under `FOLDERS` are `counts`,
 * each path from the repository's top with its line count: each file past
 * `limit` that `exceptions` does not name, each line of `exceptions` with no
 * reason, and each line whose path is no file of `counts` or a file not past
 * `limit`. One line for each, opening with the path, in the order of the paths.
 *
 * @param {Readonly<Record<string, number>>} counts
 * @param {Readonly<Record<string, string>>} [exceptions]
 * @param {number} [limit]
 * @returns {string[]}
 */
export function refusals(counts, exceptions = EXCEPTIONS, limit = LIMIT) {
  const listed = "listed in EXCEPTIONS of scripts/file-sizes.mjs";
  /** @type {[string, string][]} */
  const found = [];
  for (const [path, count] of Object.entries(counts)) {
    if (count > limit && !(path in exceptions)) found.push([path, `${path}: ${count} lines, past the limit of ${limit}. Split it by subject, or, where it holds no logic, list it in EXCEPTIONS of scripts/file-sizes.mjs with one line of why.`]);
  }
  for (const [path, why] of Object.entries(exceptions)) {
    if (why.trim() === "") found.push([path, `${path}: ${listed} with no reason. Write its one line of why.`]);
    const count = counts[path];
    if (count === undefined) found.push([path, `${path}: ${listed}, and no file under ${FOLDERS.join(" or ")} stands at that path. Remove its line.`]);
    else if (count <= limit) found.push([path, `${path}: ${count} lines, not past the limit of ${limit}, and ${listed}. Remove its line.`]);
  }
  return found.sort(([a], [b]) => byPath(a, b)).map(([, line]) => line);
}

/**
 * Each file of `counts` past `guide`, with its count, in the order of the
 * paths. A listed file is named as any other: past the guide a file is named,
 * and nothing is decided.
 *
 * @param {Readonly<Record<string, number>>} counts
 * @param {number} [guide]
 * @returns {{ path: string, count: number }[]}
 */
export function pastGuide(counts, guide = GUIDE) {
  return Object.entries(counts)
    .filter(([, count]) => count > guide)
    .sort(([a], [b]) => byPath(a, b))
    .map(([path, count]) => ({ path, count }));
}

/**
 * Each file of `now` past `guide` whose count is greater than its count in
 * `before`, the counts at the base, where a path `before` does not hold counts
 * zero, so a moved file is named at its new path. Each comes with its count and
 * `was`, its count in `before`, or null where `before` does not hold the path,
 * in the order of the paths.
 *
 * @param {Readonly<Record<string, number>>} now
 * @param {Readonly<Record<string, number>>} before
 * @param {number} [guide]
 * @returns {{ path: string, count: number, was: number | null }[]}
 */
export function grown(now, before, guide = GUIDE) {
  return pastGuide(now, guide)
    .map(({ path, count }) => ({ path, count, was: Object.hasOwn(before, path) ? /** @type {number} */ (before[path]) : null }))
    .filter(({ count, was }) => count > (was ?? 0));
}

/** The order of two paths, by their UTF-16 code units, which does not change with the locale. */
function byPath(/** @type {string} */ a, /** @type {string} */ b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
