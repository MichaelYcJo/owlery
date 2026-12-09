// layer: process
// A run of fixture files under the configuration's own projects
// (`fixture-projects.ts`) that its own timeout ends. The run starts
// synchronously, so no limit of Vitest ends it, and what it gives back names
// the timeout that did, so a caller's assertion, which shows what the run
// printed, says why the run printed no more (issue #1026).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARGIN_MS, runUnderProjects, type FixtureRun } from "./fixture-projects";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("a fixture run its timeout ended (A14)", () => {
  /** The run's timeout, which the fixture outlasts: its one case awaits a promise that never settles, under a limit far past this timeout. */
  const TIMEOUT_MS = 3_000;
  let run: FixtureRun;

  beforeAll(() => {
    run = runUnderProjects(
      {
        "outlasts.test.ts": ["// layer: logic", 'import { it } from "vitest";', 'it("outlasts the run\'s timeout", { timeout: 600_000 }, () => new Promise(() => undefined));', ""].join("\n"),
      },
      cleanups,
      { timeout: TIMEOUT_MS },
    );
    // The hook encloses the run's timeout, and `MARGIN_MS` for the folders the run makes before it starts.
  }, TIMEOUT_MS + MARGIN_MS);

  it("names the timeout that ended it, after its exit code and before what it printed", () => {
    expect(run.printed).toMatch(new RegExp(`^exit \\S+\\nthe fixture run's timeout of ${TIMEOUT_MS} ms ended it\\n`));
  });
});
