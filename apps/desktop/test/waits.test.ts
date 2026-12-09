// layer: process
// The waits of the suite, `waits.ts` (issue #977), in a run of fixture files
// under the configuration's own projects in a vitest of their own
// (`fixture-projects.ts`): a case of each layer reads its own limit, and a
// case that Vitest ends at its limit while a wait
// of the module still polls is followed by a case that counts the polls. The
// wait for a state, the wait that measures time on purpose and the waits of
// the daemon's client, read in the case's own process, stand in
// `apps/desktop/test/waits-calls.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARGIN_MS, runUnderProjects, type FixtureRun } from "./fixture-projects";
import { CASE_LIMIT_RATIO, CASE_MS, POLL_MS, STATE_MS } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the waits in a run of the configuration's projects (A5, A6)", () => {
  let run: FixtureRun;
  /** The limit of the case Vitest ends while its wait polls. */
  const ENDED_MS = 300;
  /** The fixture run's timeout: past the limits of the cases the fixture runs in turn, the case of each of the four layers that reads its limit and the case that counts the polls, each under `CASE_MS`, and the case Vitest ends; the fixture holds no hook (`docs/testing.md` *Waits*). */
  const RUN_MS = 4 * CASE_MS + CASE_MS + ENDED_MS + MARGIN_MS;
  /** What the fixture's cases wrote, by name. */
  const wrote = (name: string): string => {
    try {
      return readFileSync(join(run.out, name), "utf8");
    } catch {
      return `nothing; the run printed:\n${run.printed}`;
    }
  };

  beforeAll(() => {
    const waits = JSON.stringify(join(__dirname, "waits.ts"));
    const limit = (layer: string): string => [`// layer: ${layer}`, 'import { writeFileSync } from "node:fs";', 'import { join } from "node:path";', 'import { it } from "vitest";', `it("reads its limit", (context) => writeFileSync(join(process.env.FIXTURE_OUT ?? "", "${layer}-limit"), String(context.task.timeout)));`, ""].join("\n");
    run = runUnderProjects(
      {
        "limit.test.ts": limit("pty"),
        "app-limit.test.ts": limit("app"),
        "logic-limit.test.ts": limit("logic"),
        "ended.test.ts": [
          "// layer: process",
          'import { appendFileSync, readFileSync, writeFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { it } from "vitest";',
          limit("process").split("\n").slice(4).join("\n"),
          'const reads = join(process.env.FIXTURE_OUT ?? "", "reads");',
          'const count = (): number => readFileSync(reads, "utf8").split("\\n").length - 1;',
          "// Each case loads the module of waits within its body, so the mark its wait reads is the setup file's.",
          `it("is ended at its limit while its wait polls", { timeout: ${ENDED_MS} }, async () => {`,
          `  const { until } = await import(${waits});`,
          '  await until(() => { appendFileSync(reads, "read\\n"); return undefined; }, "a state that never comes", { ms: 10_000 });',
          "});",
          'it("counts the ended case\'s polls", async () => {',
          `  const { pause } = await import(${waits});`,
          "  const before = count();",
          '  await pause(1_000, "the span in which the ended case\'s wait would poll fifty times");',
          '  writeFileSync(join(process.env.FIXTURE_OUT ?? "", "counted"), `${before} ${count()}`);',
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
      { timeout: RUN_MS },
    );
    // The hook encloses the fixture run's timeout.
  }, RUN_MS + MARGIN_MS);

  it("gives a case of every layer twice the bound as its limit", () => {
    expect(CASE_MS).toBe(STATE_MS * CASE_LIMIT_RATIO);
    expect(CASE_LIMIT_RATIO).toBe(2);
    expect([wrote("logic-limit"), wrote("process-limit"), wrote("pty-limit"), wrote("app-limit")]).toEqual([String(CASE_MS), String(CASE_MS), String(CASE_MS), String(CASE_MS)]);
  });

  it("reads nothing more once Vitest has ended the case that made the wait, under the cases after it", () => {
    expect(run.printed).toContain(`Test timed out in ${ENDED_MS}ms`);
    const [before, after] = wrote("counted").split(" ").map(Number);
    // The wait polled while its case ran, every `POLL_MS` at most, and not once after Vitest ended it.
    expect(before, run.printed).toBeGreaterThan(0);
    expect(before, run.printed).toBeLessThanOrEqual(ENDED_MS / POLL_MS + 1);
    expect(after, run.printed).toBe(before);
  });
});
