// What the words of a run of the launcher (`test-in-electron.mjs`) say: the
// words it hands vitest, the test files they name and the projects they name.
// The words are read once, by vitest's own reader of its command line, so an
// option and its value are told from a file as the run itself tells them, in
// either spelling (issue #581). The launcher refuses an empty list of files by
// this reading, and `suite-turn.mjs` counts the slots of the machine by it.
// The cases of the words stand in `test/launcher-words.test.ts`, and those of
// the count in `test/suite-turn-slots.test.ts`.

/** The word that asks for a run of every file of the projects the other words select. */
export const ALL = "--all";

/**
 * What vitest reads from a run's words: the filters, or null where nothing
 * read them, the values of `--project`, and whether they name another root,
 * configuration or folder of tests, whose files the tree's own layers do not
 * hold.
 * @typedef {{ filters: string[] | null; projects: string[]; elsewhere: boolean }} WordsRead
 */

/** The reading of words nothing read, which say neither a file nor a project. */
const UNREAD = /** @type {WordsRead} */ ({ filters: null, projects: [], elsewhere: false });

/**
 * What vitest's reader of its command line (`parseCLI`) reads from `words`,
 * which hold no `--all`: it gives each option by its long name whichever name
 * and spelling the words use, and words it refuses are unread. No words need
 * no reader, so none is loaded for them. It throws where vitest cannot be
 * loaded.
 */
export async function readWords(/** @type {readonly string[]} */ words) {
  if (words.length === 0) return /** @type {WordsRead} */ ({ filters: [], projects: [], elsewhere: false });
  const { parseCLI } = await import("vitest/node");
  let read;
  try {
    read = parseCLI(["vitest", "run", ...words]);
  } catch {
    return UNREAD;
  }
  const { project = [], root, config, dir } = read.options;
  // A `--project` with no value is read as `true`, which is the name of no layer.
  return /** @type {WordsRead} */ ({ filters: read.filter, projects: [project].flat().map(String), elsewhere: [root, config, dir].some((place) => place !== undefined) });
}

/**
 * The words the launcher hands vitest for its own words `words`, with what
 * vitest reads from them: `words` with each `--all` taken out, where they
 * hold `--all` or name a test file, and null where they do neither. The
 * value of an option written as the word after it, as in `-t <name>` or
 * `--reporter <name>`, names no file. Words vitest's reader refuses are
 * handed on, so vitest says what it refused. Words that hold `--all` are
 * handed on unread where the reader cannot be loaded, as in a copy of the
 * launcher in a tree that holds no vitest of its own, since their list of
 * files is never refused.
 */
export async function launcherWords(/** @type {readonly string[]} */ words) {
  const given = words.filter((word) => word !== ALL);
  const all = given.length < words.length;
  const read = await (all ? readWords(given).catch(() => UNREAD) : readWords(given));
  return all || read.filters === null || read.filters.length > 0 ? { given, read } : null;
}
