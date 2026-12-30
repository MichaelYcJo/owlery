// layer: app
// The memory measurement: the built app's memory, read with macOS's
// `footprint`, one launch for each scenario and run. `pnpm run measure:memory`
// sets `OWLERY_MEASURE_MEMORY` and takes it. Without the variable the file
// runs nothing and starts no app; the cases of the measurement's own
// functions stand in `memory-measurement.test.ts`, and the case of its
// printer in `memory-printer.test.ts`.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { versions } from "./korean-pane";
import { heading, measure, planOf, type Run, startOf, STAY, tables, thrownAway, treeNow } from "./memory";
import { measureStay, type StayRun, stayTable } from "./memory-stay";

/** The measurement, started by `pnpm run measure:memory`. Without it the file runs nothing. */
const MEASURE = process.env.OWLERY_MEASURE_MEMORY === "1";

describe.runIf(MEASURE)("the memory measurement", () => {
  // A skipped suite's body still runs when the file is collected, so the two variables are read only where the measurement runs: a stray one would otherwise fail the file where it measures nothing.
  const plan: ReturnType<typeof planOf> = MEASURE ? planOf(process.env) : { scenarios: [], runs: 0 };
  const start = startOf(process.env);
  const runs: Run[] = [];
  const stays: StayRun[] = [];

  // The tree as the build read it, so the line over the tables names what was measured though the tree changes during the run.
  let tree = { commit: "", changed: false };

  beforeAll(() => {
    tree = treeNow();
  });

  afterAll(() => {
    // Written to the run's own output: the suite's runner shows nothing a case or a hook hands to `console.log`.
    process.stdout.write(`\n${heading(versions(new Date()), tree)}\n\n${[...(runs.length > 0 ? [tables(runs)] : []), ...(stays.length > 0 ? [stayTable(stays)] : [])].join("\n\n")}\n\n`);
  });

  const launches = plan.scenarios.flatMap((scenario) => (scenario === STAY ? [] : Array.from({ length: plan.runs }, (_, index) => ({ scenario, run: index + 1 }))));
  const stayed = plan.scenarios.flatMap((scenario) => (scenario === STAY ? Array.from({ length: plan.runs }, (_, index) => ({ run: index + 1 })) : []));

  // A launch waits 30 seconds after its last step, and a scenario makes up to eight panes before that. Run once each by
  // `pnpm run measure:memory` on 2026-12-07, a scenario took 32 to 36 s, and `changes-open` and `changes-after` 72 s and 71 s;
  // the limit is about twice the longest, and stays above `memory.ts`' waits of 60 s (issue #977).
  it.each(launches)("measures $scenario, run $run", { timeout: 150_000 }, async ({ scenario, run }) => {
    const measured = await measure(scenario, run, start);
    runs.push(measured);
    if (scenario.startsWith("changes-")) expect(measured.changes, "the Changes tab's read, which `launch` hands back from `after`").toBeDefined();
    expect(measured.left, "the processes that were still there after the stop").toEqual([]);
    expect(thrownAway(measured.samples, start), "the run is thrown away").toBeNull();
  });

  // A launch reads its last sample 130 s after the app has quit, and the daemon with the window 20 s after its start before that.
  // The limit is about twice the two.
  it.each(stayed)("measures the daemon that stays while a check runs, run $run", { timeout: 300_000 }, async ({ run }) => {
    const measured = await measureStay(run, start);
    stays.push(measured);
    expect(measured.left, "the processes that were still there after the stop").toEqual([]);
  });
});
