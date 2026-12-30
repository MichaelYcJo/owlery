// The test files of the desktop app's suite that read given paths, the
// command `Tests reading paths` of this repository's `agentory/config.json`
// names. A crafter's session runs it, once the last commit of its build or
// fix pass stands, over the paths changed since the newest building stage
// before it ended, by the line its prompt gives
// (`apps/desktop/src/daemon/chain/prompts.ts#listingLine`). The daemon does
// not run it.
//
//   node apps/desktop/scripts/tests-reading.mjs <path>...
//
// Each path is from the repository's top, and so is each line it prints: once
// each and sorted, every test file whose imports reach a given path at any
// depth, as `import-closure.mjs` reads them, each test file among the given
// paths, and each test file whose imports reach a reader the maps name
// for a place a given path reaches, the reader itself where it is a test
// file. The maps are `SUITE_READERS` of `scripts/suite-reads.mjs`, for the
// documents a case opens, and `PATH_READERS` of the same file, for every
// other place a case reaches by its path, which no import names. A path
// reaches a place of those maps where it is the place or stands under it as a
// folder, and where the place is a JavaScript or TypeScript module whose
// imports reach the path at any depth, as `import-closure.mjs` reads them.
// The listing also names the case `WALK_READERS` of the same file gives for
// a place a given path is or stands under: the case of the bound on a file's
// size, which counts every file under the folders of `FOLDERS` of
// `scripts/file-sizes.mjs`, the case of the citations, which judges the
// citations of the files at the places of `CASE_READS` of
// `apps/desktop/scripts/citing.mjs`, and the case of the maps' own rows, which
// reads every module of the suite; those cases read text and run none of
// it, so no import of those places is followed.
//
// A given path may name a file the change removed. The listing names the test
// files whose imports still name it, and where a row of a map still names it, as a
// place or as a reader, the files it names for a change of the maps, among
// them the case that refuses such a row.
//
// Vitest's Node API gives the projects of the configuration, with the files
// and the setup files of each, and the listing reads the imports of each
// module itself, once, however many projects hold a file that reaches it:
// vitest reads a run's modules by transforming each one again for each
// project, which took most of a start's time (issue #1009). No test module is
// loaded, so no case runs. With vitest's results cache off and the
// configuration read in place, the listing writes no file. A module that an
// alias or a plugin of the configuration alone names is not followed.
//
// A built-app file reads the built app, which no import names: the case
// starts the whole bundle, the main process and the daemon with the window.
// So for a given path that the import graph of an entry `build.mjs` bundles
// reaches, the listing names every file of the layer `app`
// (`layers.mjs#filesByLayer`, issue #854). A phase and a fix pass run of them
// those docs/testing.md *The runs of a work item* gives them, and never all:
// the run of all in one batch is the heavy command `test:app`, which no phase
// owes (issue #2025).
// The entries are the strings of each `entryPoints` of `build.mjs`, read with
// TypeScript's parser, and the graph is `import-closure.mjs`'s.
//
// A project's setup files and global setup files are loaded for each file of
// the project, and no import of the file reaches them. So for a given path
// that is such a file, that such a file's imports reach at any depth, or a folder that holds one, the listing names every file of
// that project, read from the projects vitest resolves for the
// configuration: a change of `apps/desktop/test/slowed-process.ts` names
// every file of the layers `process`, `daemon` and `pty`, and a change of a
// setup file of every project names the whole suite (issue #977).
//
// A given `package.json` names the files that read it, as any other path
// does. The listing is handed no base to compare the file with, so it cannot
// name the files a changed dependency reaches: the broad gate runs every file for
// that change (`scripts/gate-course.mjs`, issue #561).
//
// For a given path that names no file or folder of the repository, the
// command says so in one line on its error stream and goes on with the
// others; what it prints on its standard output and its exit code are as
// before. A change's paths hold a removed file, which is no error, and a
// path given from another folder than the top names nothing (issue #932).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stop } from "esbuild";
import ts from "typescript";
import { createVitest } from "vitest/node";
import { PATH_READERS, SUITE_READERS, WALK_READERS } from "../../../scripts/suite-reads.mjs";
import { importClosure } from "./import-closure.mjs";
import { filesByLayer } from "./layers.mjs";

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOP = join(DESKTOP, "..", "..");

/** The maps' own file, from the repository's top. */
const MAPS = "scripts/suite-reads.mjs";

/** Whether `path` is `place` or stands under it as a folder, each from the same top. */
const isUnder = (/** @type {string} */ path, /** @type {string} */ place) => path === place || path.startsWith(`${place}/`);

/**
 * The readers the maps name for the places `paths` reach, each from `top`,
 * once each: for each place of each map of `readers` that a path is or stands
 * under, or that is a module of `top` whose imports reach a path at any
 * depth, and for each place of `within` that a path is or stands under. Where
 * a path is or stands under a place or a reader that a row names and `top` no
 * longer holds, the row is owed a change, so the maps' own file is read as one
 * of the paths and stands among the readers given. Each path, place and reader
 * is from `top`. Where `readers` or `within` is not
 * given, it is the command's own, as `testsReading` takes it. It reads the
 * modules it follows and nothing else. `cache` holds each module's direct
 * imports across calls.
 *
 * @param {readonly string[]} given
 * @param {{ top: string, readers?: readonly Readonly<Record<string, readonly string[]>>[], within?: Readonly<Record<string, readonly string[]>>, cache?: Map<string, string[]> }} where
 * @returns {Promise<string[]>}
 */
export async function readersReached(given, { top, readers = [SUITE_READERS, PATH_READERS], within = WALK_READERS, cache = new Map() }) {
  const fromTop = (/** @type {string} */ file) => relative(top, file).split(sep).join("/");
  const rows = readers.flatMap((map) => Object.entries(map));
  const gone = new Set([...rows, ...Object.entries(within)].flatMap(([place, files]) => [place, ...files]).filter((named) => !existsSync(resolve(top, named))));
  const owed = given.some((path) => [...gone].some((named) => isUnder(path, named))) ? [MAPS] : [];
  const paths = [...given, ...owed];
  /** Whether a path reaches `place`, a place of `readers`. */
  const reaches = async (/** @type {string} */ place) => {
    if (paths.some((path) => isUnder(path, place))) return true;
    // The closure of a folder, a file that is no module, or a path that names no file is the place alone.
    const reached = new Set((await importClosure(resolve(top, place), cache)).map(fromTop));
    return paths.some((path) => reached.has(path));
  };
  /** @type {string[]} */
  const named = [];
  for (const [place, files] of rows) if (await reaches(place)) named.push(...files);
  const under = Object.entries(within).flatMap(([place, files]) => (paths.some((path) => isUnder(path, place)) ? files : []));
  return [...new Set([...named, ...under, ...owed])];
}

/**
 * The entries `build.mjs` of `desktop` bundles, each from `desktop`: the
 * strings of each array a property `entryPoints` holds in its text, read with
 * TypeScript's parser. None where `desktop` holds no `build.mjs`.
 *
 * @param {string} desktop
 * @returns {string[]}
 */
export function bundleEntries(desktop) {
  const file = join(desktop, "build.mjs");
  if (!existsSync(file)) return [];
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  /** @type {string[]} */
  const entries = [];
  const visit = (/** @type {import("typescript").Node} */ node) => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && node.name.text === "entryPoints" && ts.isArrayLiteralExpression(node.initializer)) {
      for (const element of node.initializer.elements) if (ts.isStringLiteralLike(element)) entries.push(element.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return entries;
}

/**
 * The test files of the layer `app` under `desktop`, each from `top` and
 * sorted, where a path of `paths` is a file the import graph of an entry
 * `bundleEntries` gives reaches at any depth, or a folder such a file stands
 * under; none otherwise. Each path is from `top`. A built-app case starts the
 * whole bundle, so no finer edge from a case to a file can be read. `cache`
 * holds each module's direct imports across calls.
 *
 * @param {readonly string[]} paths
 * @param {{ desktop: string, top: string, cache?: Map<string, string[]> }} where
 * @returns {Promise<string[]>}
 */
export async function builtAppReading(paths, { desktop, top, cache = new Map() }) {
  const given = paths.map((path) => path.replace(/\/+$/u, ""));
  const fromTop = (/** @type {string} */ file) => relative(top, file).split(sep).join("/");
  /** @type {string[]} */
  const bundled = [];
  for (const entry of bundleEntries(desktop)) bundled.push(...(await importClosure(join(desktop, entry), cache)).map(fromTop));
  if (!given.some((path) => bundled.some((file) => isUnder(file, path)))) return [];
  return filesByLayer(desktop).app.map((file) => fromTop(join(desktop, file)));
}

/**
 * The test files of each project of `projects` whose setup files or global
 * setup files a path of `paths` reaches, each from `top`: where the path is
 * such a file, a file such a file's imports reach at any depth, or a folder
 * such a file stands under. Each path is from `top`, and each project is one
 * vitest resolved, whose configuration holds its setup files by their
 * absolute paths. `cache` holds each module's direct imports across calls.
 *
 * @param {readonly string[]} paths
 * @param {readonly import("vitest/node").TestProject[]} projects
 * @param {{ top: string, cache?: Map<string, string[]> }} where
 * @returns {Promise<string[]>}
 */
export async function setupReading(paths, projects, { top, cache = new Map() }) {
  const given = paths.map((path) => path.replace(/\/+$/u, ""));
  const fromTop = (/** @type {string} */ file) => relative(top, file).split(sep).join("/");
  /** @type {string[]} */
  const named = [];
  for (const project of projects) {
    const { root, setupFiles, globalSetup } = project.config;
    const setups = [...setupFiles, ...(typeof globalSetup === "string" ? [globalSetup] : globalSetup)].map((file) => resolve(root, file));
    /** @type {string[]} */
    const reached = [];
    for (const file of setups) reached.push(...(await importClosure(file, cache)).map(fromTop));
    if (!given.some((path) => reached.some((file) => isUnder(file, path)))) continue;
    named.push(...(await project.globTestFiles()).testFiles.map(fromTop));
  }
  return named;
}

/**
 * The test files under `desktop` that read `paths`, each from `top`, once each
 * and sorted: those of the files vitest gives for its projects that are among
 * the paths and the readers `readersReached` gives for them, or whose imports
 * reach one of those paths and readers at any depth, the built-app files `builtAppReading` gives for the paths, and the files of each
 * project `setupReading` gives for them. Each path,
 * place and reader is from `top`. Where `readers` or `within` is not given,
 * it is the command's own: `SUITE_READERS` and `PATH_READERS` of
 * `scripts/suite-reads.mjs`, and `WALK_READERS` of the same file.
 *
 * @param {readonly string[]} paths
 * @param {{ desktop: string, top: string, readers?: readonly Readonly<Record<string, readonly string[]>>[], within?: Readonly<Record<string, readonly string[]>> }} where
 * @returns {Promise<string[]>}
 */
export async function testsReading(paths, { desktop, top, readers = [SUITE_READERS, PATH_READERS], within = WALK_READERS }) {
  /** @type {Map<string, string[]>} */
  const cache = new Map();
  // The loader `runner` reads the configuration in place, where the default one writes a bundle of it under `node_modules`.
  const vitest = await createVitest("test", { root: desktop, watch: false, run: true, cache: false, configLoader: "runner" });
  try {
    const related = new Set([...paths, ...(await readersReached(paths, { top, readers, within, cache }))].map((path) => resolve(top, path)));
    /** @type {string[]} */
    const listed = [];
    for (const { moduleId } of await vitest.globTestSpecifications()) if ((await importClosure(moduleId, cache)).some((file) => related.has(file))) listed.push(relative(top, moduleId).split(sep).join("/"));
    return [...new Set([...listed, ...(await builtAppReading(paths, { desktop, top, cache })), ...(await setupReading(paths, vitest.projects, { top, cache }))])].sort();
  } finally {
    await vitest.close();
    // The process esbuild drops the types in, which would otherwise stand until the caller ends, and the broad gate calls this at its start.
    await stop();
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths = process.argv.slice(2);
  // A crafter whose run of the listing failed quotes the line that says why (`apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once*), so the error stands on one line, before any other.
  const files = await testsReading(paths, { desktop: DESKTOP, top: TOP }).catch((/** @type {unknown} */ error) => {
    process.stderr.write(`${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}\n`);
    process.exit(1);
  });
  for (const path of paths) if (!existsSync(resolve(TOP, path))) process.stderr.write(`${path} names no file or folder of the repository: each given path is read from its top, ${TOP}.\n`);
  for (const file of files) process.stdout.write(`${file}\n`);
}
