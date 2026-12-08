// A reporter of the suite, named in `vitest.config.mts` beside vitest's own:
// after a run it prints each layer's file count, the sum of its files' times
// and its longest file, one line for each file past its layer's file budget
// (layers.mjs), and then the account of what set the run's wall time
// (wall-time.mjs). It writes the same as JSON to the file `OWLERY_TEST_TIMES`
// names, with each file's start and end in the run, and on GitHub the table
// and the account to the step summary and one warning annotation for each
// file past its budget. It reports and blocks nothing: whatever fails in it
// is one printed line, and the run's exit stays the run's own.
//
// A file's start is when vitest queued it, which its worker reports once it
// has prepared and before it loads the file, and its end is when vitest
// ended it. So a file's span in the run leaves out its worker's preparation,
// which its time holds. A file no queue was reported for, as one that failed
// before, starts its time before its end.
import { appendFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { relative } from "node:path";
import { BUDGET_MS, countsAtOnce, LAYERS } from "./layers.mjs";
import { measuresAlone, SLOT_WAIT } from "./suite-turn.mjs";
import { accountLines, accountTable, groupsOf, seconds } from "./wall-time.mjs";

/** @typedef {{ moduleId: string, project: { name: string, config?: { maxWorkers?: unknown, sequence?: { groupOrder?: unknown } } }, diagnostic: () => { environmentSetupDuration: number, prepareDuration: number, collectDuration: number, setupDuration: number, duration: number } }} Module */

/** The slot wait the launcher gave vitest in `env`, in milliseconds, or null where it gave none. */
function slotWaitOf(/** @type {Record<string, string | undefined>} */ env) {
  const named = env[SLOT_WAIT];
  return named !== undefined && /^[0-9]+$/u.test(named) ? Number(named) : null;
}

export default class TestTimes {
  /** @param {{ env?: Record<string, string | undefined>, write?: (text: string) => void, now?: () => number, cores?: number }} options */
  constructor({ env = process.env, write = (text) => void process.stdout.write(text), now = Date.now, cores = availableParallelism() } = {}) {
    this.env = env;
    this.write = write;
    this.now = now;
    this.cores = cores;
    this.root = process.cwd();
    this.start = now();
    /** When vitest queued each file and when it ended it, by its module's id, by this reporter's clock. */
    this.queued = /** @type {Map<string, number>} */ (new Map());
    this.ended = /** @type {Map<string, number>} */ (new Map());
  }

  /** @param {{ config: { root: string } }} vitest */
  onInit(vitest) {
    this.root = vitest.config.root;
  }

  onTestRunStart() {
    this.start = this.now();
  }

  /** @param {{ moduleId: string }} testModule */
  onTestModuleQueued(testModule) {
    if (!this.queued.has(testModule.moduleId)) this.queued.set(testModule.moduleId, this.now());
  }

  /** @param {{ moduleId: string }} testModule */
  onTestModuleEnd(testModule) {
    this.ended.set(testModule.moduleId, this.now());
  }

  /** @param {readonly Module[]} testModules */
  onTestRunEnd(testModules) {
    try {
      this.report(testModules);
    } catch (error) {
      this.write(`The test times could not be reported: ${error instanceof Error ? error.message : String(error)}\n`);
    }
  }

  /** @param {Parameters<TestTimes["onTestRunEnd"]>[0]} testModules */
  report(testModules) {
    const endOfRun = this.now();
    const wallMs = endOfRun - this.start;
    const atOnce = countsAtOnce(this.env, this.cores);
    const files = testModules
      .map((testModule) => {
        const { environmentSetupDuration, prepareDuration, collectDuration, setupDuration, duration } = testModule.diagnostic();
        const layer = testModule.project.name;
        const ms = Math.round(environmentSetupDuration + prepareDuration + collectDuration + setupDuration + duration);
        const budgetMs = /** @type {Record<string, number | undefined>} */ (BUDGET_MS)[layer] ?? null;
        const endAt = this.ended.get(testModule.moduleId) ?? endOfRun;
        const startAt = this.queued.get(testModule.moduleId) ?? endAt - ms;
        // The project's group and count at once, as vitest resolved them, and the counts this run's configuration took where it gives none.
        const { maxWorkers, sequence } = testModule.project.config ?? {};
        const groupOrder = typeof sequence?.groupOrder === "number" ? sequence.groupOrder : 0;
        const projectAtOnce = typeof maxWorkers === "number" ? maxWorkers : groupOrder === 0 ? atOnce.before : atOnce.app;
        return { file: relative(this.root, testModule.moduleId), moduleId: testModule.moduleId, layer, ms, budgetMs, over: budgetMs !== null && ms > budgetMs, startMs: Math.round(startAt - this.start), endMs: Math.round(endAt - this.start), groupOrder, atOnce: projectAtOnce };
      })
      .sort((a, b) => b.ms - a.ms);
    const account = { wallMs, slotWaitMs: slotWaitOf(this.env), groups: groupsOf(files) };
    /** @type {Record<string, { files: number, sumMs: number, longestMs: number, longest: string }>} */
    const layers = {};
    const named = [...LAYERS, ...files.map(({ layer }) => layer).filter((layer) => !(/** @type {readonly string[]} */ (LAYERS).includes(layer)))];
    for (const layer of new Set(named)) {
      const own = files.filter((file) => file.layer === layer);
      if (own.length === 0) continue;
      const longest = own[0];
      layers[layer] = { files: own.length, sumMs: own.reduce((sum, { ms }) => sum + ms, 0), longestMs: longest.ms, longest: longest.file };
    }
    const over = files.filter((file) => file.over);
    const budgetOf = (/** @type {string} */ layer) => {
      const budget = /** @type {Record<string, number | undefined>} */ (BUDGET_MS)[layer];
      return budget === undefined ? "none" : seconds(budget);
    };
    const lines = [`Test times against each layer's file budget, in a run of ${seconds(wallMs)} (scripts/layers.mjs):`];
    for (const [layer, { files: count, sumMs, longestMs, longest }] of Object.entries(layers)) {
      lines.push(`  ${layer.padEnd(8)} ${count} ${count === 1 ? "file" : "files"}, ${seconds(sumMs)} in all, the longest ${seconds(longestMs)}, ${longest}; budget ${budgetOf(layer)} a file`);
    }
    for (const file of over) lines.push(`  past its budget: ${file.file}, ${seconds(file.ms)} of the ${file.layer} layer's ${seconds(file.budgetMs ?? 0)}`);
    lines.push(...accountLines(account));
    this.write(`${lines.join("\n")}\n`);

    const target = this.env.OWLERY_TEST_TIMES;
    if (target) {
      const json = { wallMs, cores: this.cores, atOnce, alone: measuresAlone(this.env), slotWaitMs: account.slotWaitMs, layers, groups: account.groups, files: files.map(({ file, layer, ms, budgetMs, over: past, startMs, endMs }) => ({ file, layer, ms, budgetMs, over: past, startMs, endMs })) };
      try {
        writeFileSync(target, `${JSON.stringify(json, null, 2)}\n`);
      } catch (error) {
        this.write(`The test times could not be written to ${target}: ${error instanceof Error ? error.message : String(error)}\n`);
      }
    }

    if (this.env.GITHUB_ACTIONS !== "true") return;
    for (const file of over) {
      const named = relative(this.env.GITHUB_WORKSPACE ?? this.root, file.moduleId);
      this.write(`::warning file=${named},title=Past its layer's budget::${file.file} took ${seconds(file.ms)}, past the ${file.layer} layer's file budget of ${seconds(file.budgetMs ?? 0)}\n`);
    }
    const summary = this.env.GITHUB_STEP_SUMMARY;
    if (!summary) return;
    const table = [`### Test times, in a run of ${seconds(wallMs)}`, "", "| Layer | Files | In all | Longest | Budget a file |", "|---|---|---|---|---|"];
    for (const [layer, { files: count, sumMs, longestMs, longest }] of Object.entries(layers)) table.push(`| ${layer} | ${count} | ${seconds(sumMs)} | ${seconds(longestMs)}, \`${longest}\` | ${budgetOf(layer)} |`);
    if (over.length > 0) table.push("", `Past its budget: ${over.map((file) => `\`${file.file}\` ${seconds(file.ms)} of ${seconds(file.budgetMs ?? 0)}`).join(", ")}.`);
    table.push("", ...accountTable(account));
    try {
      appendFileSync(summary, `${table.join("\n")}\n`);
    } catch (error) {
      this.write(`The test times could not be written to the step summary ${summary}: ${error instanceof Error ? error.message : String(error)}\n`);
    }
  }
}
