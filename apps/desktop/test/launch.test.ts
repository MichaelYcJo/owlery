// layer: app
// The launch measurement: what a launch of the built app costs, against a
// reset of one app left open, as many times each as the run names.
// `pnpm run measure:launch` sets `OWLERY_MEASURE_LAUNCH` and takes it. Without
// the variable the file runs nothing and starts no app; the cases of the
// measurement's own functions stand in `launch-measurement.test.ts`.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "./built-app";
import { versions } from "./korean-pane";
import { type Launch, launchOnce, type Memory, type Reset, resets, runsOf, tables } from "./launch";
import { heading, treeNow } from "./memory";
import { CASE_MS } from "./waits";

/** The measurement, started by `pnpm run measure:launch`. Without it the file runs nothing. */
const MEASURE = process.env.OWLERY_MEASURE_LAUNCH === "1";

describe.runIf(MEASURE)("the launch measurement", () => {
  // A skipped suite's body still runs when the file is collected, so the variable is read only where the measurement runs: a stray one would otherwise fail the file where it measures nothing.
  const runs = MEASURE ? runsOf(process.env) : 0;
  // Each case's limit: ten launches took 14 s and ten resets 13 s on 2026-12-07, about 1.4 s a run, and the limit is about
  // twice that for each run the environment names, and no less than the project's (issue #977).
  const limit = Math.max(CASE_MS, runs * 3_000);
  const launched: Launch[] = [];
  const reset: Reset[] = [];
  const memory: Partial<Memory> = {};
  let tree = { commit: "", changed: false };
  let worktrees = "";
  // The cases that passed whole. A run in which one failed prints no table: its numbers would be of a launch or a reset that did not do what it says.
  let passed = 0;
  // No shell of the person's and no `claude` starts, and no pane is opened, so the measurement takes no pseudo-terminal.
  const env = (): Record<string, string> => ({ SHELL: "/usr/bin/true", OWLERY_WORKTREES: worktrees });

  beforeAll(() => {
    // This build, which is not timed, has the system cache the files a build reads, so the first timed build finds them cached as each later one does.
    buildApp();
    tree = treeNow();
    worktrees = mkdtempSync(join(tmpdir(), "owlery-launch-"));
  }, 120_000);

  afterAll(() => {
    rmSync(worktrees, { recursive: true, force: true });
    if (passed !== 2) return;
    // Written to the run's own output: the suite's runner shows nothing a case or a hook hands to `console.log`.
    process.stdout.write(`\n${heading(versions(new Date()), tree)}\n\n${tables(launched, reset, memory as Memory)}\n\n`);
  });

  it("launches the app, builds it before each launch and stops it after", { timeout: limit }, async () => {
    for (let run = 1; run <= runs; run += 1) {
      const one = await launchOnce(env(), run === 1);
      expect(one.left, "the processes that were still there after the stop").toEqual([]);
      launched.push(one.parts);
      if (one.footprint !== undefined) memory.launched = one.footprint;
    }
    passed += 1;
  });

  it("resets one open app, and reads after each reset that it reset", { timeout: limit }, async () => {
    const open = await resets(env(), runs);
    expect(open.left, "the processes that were still there after the stop").toEqual([]);
    reset.push(...open.parts);
    memory.open = open.before;
    memory.reset = open.after;
    passed += 1;
  });
});
