// The layers of the desktop app's suite. Each test file opens with the line
// `// layer: <name>`, and `vitest.config.mts` runs it in the project of that
// name, under that layer's guards. What a case of each layer may do, and
// each layer's guard, stand in docs/testing.md *The layers*.
//
// The reporter `test-times.mjs` reports each file's time against its layer's
// file budget, in milliseconds, after a run, and blocks nothing.
//
// How many files of each layer run at once stands here too, since two
// readers take it: `vitest.config.mts`, for its projects, and the launcher's
// slots (`suite-turn.mjs`), for the slots a run takes of the machine. A run
// that measures may name its own counts, which both readers then take
// (`countsAtOnce`).
import { readdirSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";

/** The five layers, from the one whose cases may do least. */
export const LAYERS = /** @type {const} */ (["logic", "process", "daemon", "pty", "app"]);

/** Each layer's budget for one file, in milliseconds. */
export const BUDGET_MS = { logic: 5_000, process: 60_000, daemon: 60_000, pty: 60_000, app: 100_000 };

/**
 * How many files of the layers `logic`, `process`, `daemon` and `pty` run at
 * once on a machine of `cores` cores, the machine's own where none is given:
 * two thirds of them, rounded to the nearest whole number, which is 1 on one
 * core and 8 on 12 cores. The four layers take one count, since Vitest
 * refuses projects that run together with different counts. A file of
 * `process`, `daemon` or `pty` starts git, scripts and a daemon beside its
 * own process, so one file asks for more than one core, and at Vitest's own
 * count, one fewer than the cores, the load after a whole run stood near
 * twice the cores (issue #1011). The owner set two thirds on 2026-12-07 as
 * the share until runs of those layers alone on the machine chose one. On
 * 2026-12-08, on the owner's Mac of 12 cores, runs alone of those layers
 * spanned 234.1 s at 6 files at once, 204.6 s and 206.2 s at 8, and 194.3 s
 * at 10. The run at 10 left a 1-minute load of 14.6, above the cores, its
 * files took 18.5% longer in all, and eight of them ran past their budget
 * against three at 8, so the share stays two thirds (issue #1030). On the
 * hosted runner's 3 cores it gives 2, the count the case limit of
 * `state-bound.mjs` stands on there. The count reads no load and no variable,
 * so two runs of one tree on one machine take one count.
 */
export function filesAtOnce(/** @type {number} */ cores = availableParallelism()) {
  return Math.round((cores * 2) / 3);
}

/**
 * How many built-app files run at once on a machine of `cores` cores, the
 * machine's own where none is given: half of them, rounded to the nearest
 * whole number, and never under three, which is 3 on the hosted runner's 3
 * cores and 6 on 12 cores. Vitest's own count, one worker fewer than the
 * machine's cores, started every built-app file at once on a 10-core Mac, and
 * their cases that wait on a timer in the page missed it (issue #118). On
 * 2026-11-29 three at once passed each trial in which no case rebuilt
 * `dist/`, two of them beside eight busy processes at loads up to 9.5 (issue
 * #376). On 2026-12-08, on the owner's Mac of 12 cores, the built-app files
 * spanned 190.3 s and 174.8 s at 3 at once in whole runs, and alone 133.1 s
 * at 4 and 93.9 s at 6, where the run passed, its files took 5.9% longer in
 * all and the 1-minute load after it stood at 5.6 (issue #1030). Three is
 * the count the case limit of `state-bound.mjs` stands on, on the hosted
 * runner, and no run measured another count on fewer than 12 cores.
 */
export function appFilesAtOnce(/** @type {number} */ cores = availableParallelism()) {
  return Math.max(3, Math.round(cores / 2));
}

/** The variable in which a run that measures names the counts it runs at, as `<n>,<m>`. */
const AT_ONCE_VARIABLE = "OWLERY_TEST_AT_ONCE";

/**
 * The line a run says where `env` names in `OWLERY_TEST_AT_ONCE` counts at
 * once that are not two whole numbers from 1 to `cores`, joined by a comma,
 * or null where it names two such counts or none. The launcher says it and
 * ends with 1 before it takes a slot (`test-in-electron.mjs`).
 */
export function atOnceProblem(/** @type {NodeJS.ProcessEnv} */ env, /** @type {number} */ cores = availableParallelism()) {
  const named = env[AT_ONCE_VARIABLE];
  if (named === undefined) return null;
  const counts = /^([0-9]+),([0-9]+)$/u.exec(named);
  if (counts !== null && counts.slice(1).every((count) => Number(count) >= 1 && Number(count) <= cores)) return null;
  return `${AT_ONCE_VARIABLE} holds ${JSON.stringify(named)}, and a run takes it only as <n>,<m>: two whole numbers from 1 to the machine's ${cores} cores, the files at once of the layers before the built app and the built-app files at once (scripts/layers.mjs).`;
}

/**
 * The counts of files at once a run on a machine of `cores` cores takes,
 * the machine's own where none is given: `before`, of the layers `logic`,
 * `process`, `daemon` and `pty`, and `app`, of the built-app files. A run
 * that measures names them in `OWLERY_TEST_AT_ONCE` of `env` as
 * `<before>,<app>`, so its projects and its slots take the same counts
 * (`vitest.config.mts`, `suite-turn.mjs`), and every other run takes
 * `filesAtOnce` and `appFilesAtOnce`. It throws the line of `atOnceProblem`
 * where the variable holds any other value.
 */
export function countsAtOnce(/** @type {NodeJS.ProcessEnv} */ env = process.env, /** @type {number} */ cores = availableParallelism()) {
  const problem = atOnceProblem(env, cores);
  if (problem !== null) throw new Error(problem);
  const named = env[AT_ONCE_VARIABLE];
  if (named === undefined) return { before: filesAtOnce(cores), app: appFilesAtOnce(cores) };
  const [before = 0, app = 0] = named.split(",").map(Number);
  return { before, app };
}

/** The layer a test file's first line names, or null where the line is no layer line. */
export function layerOf(/** @type {string} */ firstLine) {
  const named = /^\/\/ layer: (logic|process|daemon|pty|app)$/.exec(firstLine);
  return named === null ? null : /** @type {(typeof LAYERS)[number]} */ (named[1]);
}

/**
 * The test files under the folder `test` of `root`, by the layer each one's
 * first line names, as paths from `root`. It throws, naming each test file
 * whose first line is no layer line, and the five lines it reads.
 */
export function filesByLayer(/** @type {string} */ root) {
  /** @type {Record<(typeof LAYERS)[number], string[]>} */
  const files = { logic: [], process: [], daemon: [], pty: [], app: [] };
  const unnamed = [];
  const names = /** @type {string[]} */ (readdirSync(join(root, "test"), { recursive: true, encoding: "utf8" }));
  for (const name of names.filter((path) => path.endsWith(".test.ts")).sort()) {
    const file = `test/${name}`;
    const layer = layerOf(readFileSync(join(root, file), "utf8").split("\n", 1)[0] ?? "");
    if (layer === null) unnamed.push(file);
    else files[layer].push(file);
  }
  if (unnamed.length > 0) {
    const lines = LAYERS.map((layer) => `\`// layer: ${layer}\``);
    throw new Error(`These test files open with no layer line: ${unnamed.join(", ")}. A test file's first line names its layer, and is one of ${lines.slice(0, -1).join(", ")} and ${lines.at(-1)}. docs/testing.md *The layers* says what a case of each layer may do.`);
  }
  return files;
}
