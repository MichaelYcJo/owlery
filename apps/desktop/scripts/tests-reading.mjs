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
// given paths, and each test file `SUITE_READERS` of `scripts/suite-reads.mjs`
// names for a given document. Vitest's Node API reads the graph by
// transforming each module, and loads no test module, so no case runs. Its
// results cache is off and vite's cache stands in a temporary folder, so the
// listing writes nothing in the worktree.
//
// A built-app file reads the built app, which no import names, so this listing
// names it only where its imports reach a path; its run is the heavy command
// `test:app`, which `Check inputs` gives its own input.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createVitest } from "vitest/node";
import { SUITE_READERS } from "../../../scripts/suite-reads.mjs";

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOP = join(DESKTOP, "..", "..");

/**
 * The test files under `desktop` that read `paths`, each from `top`, once each
 * and sorted: those vitest's graph lists for the paths, and those `readers`
 * names for a path. Each path is from `top`.
 *
 * @param {readonly string[]} paths
 * @param {{ desktop: string, top: string, readers: Readonly<Record<string, readonly string[]>> }} where
 * @returns {Promise<string[]>}
 */
export async function testsReading(paths, { desktop, top, readers }) {
  if (paths.length === 0) return [];
  const cacheDir = mkdtempSync(join(tmpdir(), "owlery-tests-reading-"));
  try {
    // Vitest prints what it sets up to its standard output, so this listing's lines are the only ones there. The loader
    // `runner` reads the configuration in place, where the default one writes a bundle of it under `node_modules`.
    const vitest = await createVitest("test", { root: desktop, related: paths.map((path) => resolve(top, path)), watch: false, run: true, cache: false, configLoader: "runner" }, { cacheDir, logLevel: "silent" }, { stdout: process.stderr, stderr: process.stderr });
    try {
      const listed = (await vitest.getRelevantTestSpecifications()).map((spec) => relative(top, spec.moduleId).split(sep).join("/"));
      const named = paths.flatMap((path) => readers[path] ?? []);
      return [...new Set([...listed, ...named])].sort();
    } finally {
      await vitest.close();
    }
  } finally {
    rmSync(cacheDir, { recursive: true, force: true });
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await testsReading(process.argv.slice(2), { desktop: DESKTOP, top: TOP, readers: SUITE_READERS });
  for (const file of files) process.stdout.write(`${file}\n`);
}
