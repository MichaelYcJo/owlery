// Whether a `package.json` moved its version and nothing else, which
// `scripts/gate-course.mjs` asks of each such path among the paths of the
// suite's harness. The version stands in the top-level field `version`,
// which neither an install nor the suite's configuration reads, so a gate
// after such a move runs the files the listing names and not every file.
//
// The answer is no wherever the two texts do not show that the version alone
// moved, since a yes narrows the run: where a side is absent, does not parse
// as JSON, or holds no object or no string `version`, where the versions are
// equal, and where any other field differs, a nested field `version` among
// them. Objects whose fields stand in another order differ, since the order
// of an `exports` field's conditions decides what an import resolves to. The
// order of the version among the fields, white space and the spelling of a
// string do not count.
//
// The module imports nothing: `scripts/gate.mjs --decide` loads it in a job
// that installs nothing. (apps/desktop/test/version-alone.test.ts)

/** The object a `package.json`'s text holds where its top-level `version` is a string, and null otherwise. */
function packageIn(/** @type {string | null} */ text) {
  if (text === null) return null;
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return Object.hasOwn(value, "version") && typeof value.version === "string" ? /** @type {Record<string, unknown> & { version: string }} */ (value) : null;
}

/** Whether two parsed JSON values are the same value, with the fields of each object in the same order. */
function same(/** @type {unknown} */ a, /** @type {unknown} */ b) {
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return Object.is(a, b);
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const [left, right] = [Object.entries(a), Object.entries(b)];
  return left.length === right.length && left.every(([name, value], at) => name === right[at]?.[0] && same(value, right[at]?.[1]));
}

/**
 * Whether the texts of a `package.json` before and after a change hold two
 * objects that differ in their top-level string `version` and in no other
 * field. A text is null where the file does not stand on that side or could
 * not be read.
 *
 * @param {string | null} before
 * @param {string | null} after
 * @returns {boolean}
 */
export function versionAloneMoved(before, after) {
  const [was, is] = [packageIn(before), packageIn(after)];
  return was !== null && is !== null && was.version !== is.version && same(Object.entries(was).filter(([name]) => name !== "version"), Object.entries(is).filter(([name]) => name !== "version"));
}
