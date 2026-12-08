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
// slots (`suite-turn.mjs`), for the slots a run takes of the machine.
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
 * the share until runs of those layers alone on the machine choose one; no
 * measured run chose it. The count reads no load and no variable, so two runs
 * of one tree on one machine take one count.
 */
export function filesAtOnce(/** @type {number} */ cores = availableParallelism()) {
  return Math.round((cores * 2) / 3);
}

/**
 * How many built-app files run at once. Vitest's own count, one worker fewer
 * than the machine's cores, started every built-app file at once on a 10-core
 * Mac, and their cases that wait on a timer in the page missed it (issue
 * #118). On 2026-11-29 three at once passed each trial in which no case
 * rebuilt `dist/`, two of them beside eight busy processes at loads up to 9.5
 * (issue #376).
 */
export const APP_AT_ONCE = 3;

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
