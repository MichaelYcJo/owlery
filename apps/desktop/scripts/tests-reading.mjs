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
// given paths, each test file `SUITE_READERS` of `scripts/suite-reads.mjs`
// names for a given document, and each test file `SCRIPT_READERS` of the same
// file names for a given script, which a case runs as a process by its path
// and no import names, `SIZE_CASE` for a given path under a folder of
// `FOLDERS` of `scripts/file-sizes.mjs`, since that case counts every file
// there and imports none, and `CITATIONS_CASE` for a given path that is or
// stands under a place of `CASE_READS` of
// `apps/desktop/scripts/citations.mjs`, whose citations that case judges.
// Vitest's Node API reads the graph by transforming each module, and loads no
// test module, so no case runs. With its results cache off and the
// configuration read in place, the listing writes no file.
//
// A built-app file reads the built app, which no import names, so this listing
// names it only where its imports reach a path; its run is the heavy command
// `test:app`, which `Check inputs` gives its own input.
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createVitest } from "vitest/node";
import { FOLDERS } from "../../../scripts/file-sizes.mjs";
import { SCRIPT_READERS, SUITE_READERS } from "../../../scripts/suite-reads.mjs";
import { CASE_READS } from "./citations.mjs";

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

/**
 * The test files under `desktop` that read `paths`, each from `top`, once each
 * and sorted: those vitest's graph lists for the paths, those each map of
 * `readers` names for a path, and those `within` names for a place a path is
 * or stands under. Each path and each place is from `top`. Where `readers` or
 * `within` is not given, it is the command's own: the two maps of
 * `scripts/suite-reads.mjs`, and `OWN_WITHIN`.
 *
 * @param {readonly string[]} paths
 * @param {{ desktop: string, top: string, readers?: readonly Readonly<Record<string, readonly string[]>>[], within?: Readonly<Record<string, readonly string[]>> }} where
 * @returns {Promise<string[]>}
 */
export async function testsReading(paths, { desktop, top, readers = [SUITE_READERS, SCRIPT_READERS], within = OWN_WITHIN }) {
  // The loader `runner` reads the configuration in place, where the default one writes a bundle of it under `node_modules`.
  const vitest = await createVitest("test", { root: desktop, related: paths.map((path) => resolve(top, path)), watch: false, run: true, cache: false, configLoader: "runner" });
  try {
    const listed = (await vitest.getRelevantTestSpecifications()).map((spec) => relative(top, spec.moduleId).split(sep).join("/"));
    const named = paths.flatMap((path) => readers.flatMap((map) => map[path] ?? []));
    const under = paths.flatMap((path) => Object.entries(within).flatMap(([place, files]) => (path === place || path.startsWith(`${place}/`) ? files : [])));
    return [...new Set([...listed, ...named, ...under])].sort();
  } finally {
    await vitest.close();
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await testsReading(process.argv.slice(2), { desktop: DESKTOP, top: TOP });
  for (const file of files) process.stdout.write(`${file}\n`);
}
