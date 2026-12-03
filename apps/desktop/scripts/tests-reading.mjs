// The test files of the desktop app's suite that read given paths, the
// command `Tests reading paths` of this repository's `agentory/config.json`
// names. The daemon runs it in a work item's worktree before a build or a fix
// pass, over the paths changed since the newest building stage ended, and a
// crafter runs it over the paths its own change touches.
//
//   node apps/desktop/scripts/tests-reading.mjs <path>...
//
// Each path is from the repository's top, and so is each line it prints: once
// each and sorted, every test file whose imports reach a given path, as
// vitest's own graph of a run's modules reads them, each test file among the
// given paths, and each test file whose imports reach a reader the maps name
// for a place a given path reaches, the reader itself where it is a test
// file. The maps are `SUITE_READERS` of `scripts/suite-reads.mjs`, for the
// documents a case opens, and `PATH_READERS` of the same file, for every
// other place a case reaches by its path, which no import names. A path
// reaches a place of those maps where it is the place or stands under it as a
// folder, and where the place is a JavaScript or TypeScript module whose
// imports reach the path at any depth, as `import-closure.mjs` reads them.
// The listing also names `SIZE_CASE` for a given path under a folder of
// `FOLDERS` of `scripts/file-sizes.mjs`, since that case counts every file
// there and imports none, and `CITATIONS_CASE` for a given path that is or
// stands under a place of `CASE_READS` of
// `apps/desktop/scripts/citations.mjs`, whose citations that case judges;
// those cases read text and run none of it, so no import of those places is
// followed. Vitest's Node API reads the graph by transforming each module,
// and loads no test module, so no case runs. With its results cache off and
// the configuration read in place, the listing writes no file.
//
// A built-app file reads the built app, which no import names, so this listing
// names it only where its imports reach a path; its run is the heavy command
// `test:app`, which `Check inputs` gives its own input.
import { existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createVitest } from "vitest/node";
import { FOLDERS } from "../../../scripts/file-sizes.mjs";
import { PATH_READERS, SUITE_READERS } from "../../../scripts/suite-reads.mjs";
import { CASE_READS } from "./citations.mjs";
import { importClosure, isModule } from "./import-closure.mjs";

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOP = join(DESKTOP, "..", "..");

/** The case of the bound on a file's size, from the repository's top, which reads every file under the folders of `FOLDERS`. */
const SIZE_CASE = "apps/desktop/test/file-sizes.test.ts";

/** The case of the citations of a unit, from the repository's top, which judges the citations of the files at the places of `CASE_READS`. */
const CITATIONS_CASE = "apps/desktop/test/citations.test.ts";

/**
 * The command's own places and the cases that read each: `SIZE_CASE` for each
 * folder of `FOLDERS`, and `CITATIONS_CASE` for each place of `CASE_READS`.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
const OWN_WITHIN = (() => {
  /** @type {Record<string, string[]>} */
  const within = {};
  for (const folder of FOLDERS) (within[folder] ??= []).push(SIZE_CASE);
  for (const place of CASE_READS) (within[place] ??= []).push(CITATIONS_CASE);
  return within;
})();

/** Whether `path` is `place` or stands under it as a folder, each from the same top. */
const isUnder = (/** @type {string} */ path, /** @type {string} */ place) => path === place || path.startsWith(`${place}/`);

/**
 * The readers the maps name for the places `paths` reach, each from `top`,
 * once each: for each place of each map of `readers` that a path is or stands
 * under, or that is a module of `top` whose imports reach a path at any
 * depth, and for each place of `within` that a path is or stands under. Each
 * path, place and reader is from `top`. Where `readers` or `within` is not
 * given, it is the command's own, as `testsReading` takes it. It reads the
 * modules it follows and nothing else.
 *
 * @param {readonly string[]} paths
 * @param {{ top: string, readers?: readonly Readonly<Record<string, readonly string[]>>[], within?: Readonly<Record<string, readonly string[]>> }} where
 * @returns {string[]}
 */
export function readersReached(paths, { top, readers = [SUITE_READERS, PATH_READERS], within = OWN_WITHIN }) {
  /** @type {Map<string, string[]>} */
  const cache = new Map();
  const fromTop = (/** @type {string} */ file) => relative(top, file).split(sep).join("/");
  /** Whether a path reaches `place`, a place of `readers`. */
  const reaches = (/** @type {string} */ place) => {
    if (paths.some((path) => isUnder(path, place))) return true;
    const file = resolve(top, place);
    if (!isModule(file) || !existsSync(file) || !statSync(file).isFile()) return false;
    const reached = new Set(importClosure(file, cache).map(fromTop));
    return paths.some((path) => reached.has(path));
  };
  const named = readers.flatMap((map) => Object.entries(map).flatMap(([place, files]) => (reaches(place) ? files : [])));
  const under = Object.entries(within).flatMap(([place, files]) => (paths.some((path) => isUnder(path, place)) ? files : []));
  return [...new Set([...named, ...under])];
}

/**
 * The test files under `desktop` that read `paths`, each from `top`, once each
 * and sorted: those vitest's graph lists for the paths and for the readers
 * `readersReached` gives for them, which are the test files among those paths
 * and readers and each test file whose imports reach one of them. Each path,
 * place and reader is from `top`. Where `readers` or `within` is not given,
 * it is the command's own: the two maps of `scripts/suite-reads.mjs`, and
 * `OWN_WITHIN`.
 *
 * @param {readonly string[]} paths
 * @param {{ desktop: string, top: string, readers?: readonly Readonly<Record<string, readonly string[]>>[], within?: Readonly<Record<string, readonly string[]>> }} where
 * @returns {Promise<string[]>}
 */
export async function testsReading(paths, { desktop, top, readers = [SUITE_READERS, PATH_READERS], within = OWN_WITHIN }) {
  const related = [...paths, ...readersReached(paths, { top, readers, within })].map((path) => resolve(top, path));
  // The loader `runner` reads the configuration in place, where the default one writes a bundle of it under `node_modules`.
  const vitest = await createVitest("test", { root: desktop, related, watch: false, run: true, cache: false, configLoader: "runner" });
  try {
    const listed = (await vitest.getRelevantTestSpecifications()).map((spec) => relative(top, spec.moduleId).split(sep).join("/"));
    return [...new Set(listed)].sort();
  } finally {
    await vitest.close();
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await testsReading(process.argv.slice(2), { desktop: DESKTOP, top: TOP });
  for (const file of files) process.stdout.write(`${file}\n`);
}
