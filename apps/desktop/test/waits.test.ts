// layer: process
// The waits of the suite, `waits.ts` (issue #977), in a run of fixture files
// under the configuration's own projects in a vitest of their own
// (`fixture-projects.ts`): a case of each layer reads its own limit, and a
// case that Vitest ends at its limit while a wait
// of the module still polls is followed by a case that counts the polls, and
// the failure of each case Vitest ends names the waits it still awaited. The
// wait for a state, the wait that measures time on purpose and the waits of
// the daemon's client, read in the case's own process, stand in
// `apps/desktop/test/waits-calls.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { recordReading } from "./recorded-times";
import { MARGIN_MS, runUnderProjects, VITEST_HOOK_MS, type FixtureRun } from "./fixture-projects";
import { CASE_LIMIT_RATIO, CASE_MS, POLL_MS, STATE_MS } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the waits in a run of the configuration's projects (A5, A6)", () => {
  let run: FixtureRun;
  /** The limit of the case Vitest ends while its wait polls. */
  const ENDED_MS = 300;
  /** How far the fixture's wait moves the faked clock at each read, in milliseconds. */
  const MOVED_MS = 60_000;
  /** The cases of the fixture file whose cases Vitest ends, each followed by that file's one hook. */
  const ENDED_FILE_CASES = 6;
  /** The fixture run's timeout: past the limits of the cases the fixture runs in turn, the case of each of the four layers that reads its limit, the case that counts the polls and the case that fails of its own, each under `CASE_MS`, the three cases Vitest ends, and the hook after each case of their file, under `VITEST_HOOK_MS` (`docs/testing.md` *Waits*). */
  const RUN_MS = 4 * CASE_MS + 2 * CASE_MS + 3 * ENDED_MS + ENDED_FILE_CASES * VITEST_HOOK_MS + MARGIN_MS;
  /** The lines of the fixture file whose cases Vitest ends. */
  let endedLines: string[] = [];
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
    endedLines = [
          "// layer: process",
          'import { appendFileSync, readFileSync, writeFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { afterEach, it, vi } from "vitest";',
          limit("process").split("\n").slice(4).join("\n"),
          "// The meta of each case Vitest ends, which the run's record of times reads, and the message of each case's failure, whichever reporters the run prints with.",
          'afterEach(({ task }) => { vi.useRealTimers(); appendFileSync(join(process.env.FIXTURE_OUT ?? "", "awaiting"), `${JSON.stringify({ name: task.name, awaiting: (task.meta as Record<string, unknown>).awaiting, messages: (task.result?.errors ?? []).map((error) => error.message) })}\\n`); });',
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
          `it("is ended at its limit awaiting no wait", { timeout: ${ENDED_MS} }, async () => {`,
          "  await new Promise((resolve) => setTimeout(resolve, 2_000));",
          "});",
          'it("fails of its own", () => {',
          '  throw new Error("a failure of its own");',
          "});",
          "// The case's wait moves fake timers of `Date` and `performance` a minute at each read, as a case that holds a wait at its bound moves `Date`.",
          `it("is ended at its limit while its wait polls and moves the clock", { timeout: ${ENDED_MS} }, async () => {`,
          `  const { until } = await import(${waits});`,
          '  vi.useFakeTimers({ toFake: ["Date", "performance"] });',
          `  await until(() => { vi.advanceTimersByTime(${MOVED_MS}); return undefined; }, "a state while the clock moves", { ms: 10 ** 12 });`,
          "});",
          "",
    ];
    run = runUnderProjects(
      {
        "limit.test.ts": limit("pty"),
        "app-limit.test.ts": limit("app"),
        "logic-limit.test.ts": limit("logic"),
        "ended.test.ts": endedLines.join("\n"),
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

  it("names in the failure of a case Vitest ended at its limit, after Vitest's line, each wait the case still awaited, with its site, what it waited for, how long and the last value it read, says that none was pending where none was, and adds nothing to a failure of a case's own", () => {
    const site = `test/ended.test.ts:${String(endedLines.join("\n").split("\n").findIndex((line) => line.includes("await until(")) + 1)}`;
    expect(run.printed).toMatch(new RegExp(`Test timed out in ${ENDED_MS}ms\\.\\n[^\\n]*\\nThe case still awaited these waits of waits\\.ts when Vitest ended it:\\nuntil at ${site.replaceAll(".", "\\.")}, waiting for a state that never comes, for \\d+ ms; the last value read was undefined`, "u"));
    expect(run.printed).toMatch(new RegExp(`Test timed out in ${ENDED_MS}ms\\.\\n[^\\n]*\\nThe case awaited no wait of waits\\.ts when Vitest ended it\\.`, "u"));
    const failures = wrote("awaiting").trim().split("\n").map((line) => JSON.parse(line) as { name: string; awaiting?: { site: string; what: string | null; waitedMs: number }[]; messages: string[] });
    // Each failure's own message, as the case's process holds it: a run on GitHub adds a reporter that prints each failure once more (#1147's `unit (2)`, run 48227939437).
    const messageOf = (name: string): string[] => failures.find((failure) => failure.name === name)?.messages ?? [];
    expect(messageOf("fails of its own"), run.printed).toEqual(["a failure of its own"]);
    expect(messageOf("is ended at its limit while its wait polls").map((message) => message.match(/when Vitest ended it/gu)?.length), run.printed).toEqual([1]);
    expect(messageOf("is ended at its limit awaiting no wait").map((message) => message.match(/when Vitest ended it/gu)?.length), run.printed).toEqual([1]);
    const metas = failures.filter((failure) => failure.name.startsWith("is ended")).map(({ name, awaiting = [] }) => ({ name, awaiting }));
    const movedSite = `test/ended.test.ts:${String(endedLines.join("\n").split("\n").findIndex((line) => line.includes("a state while the clock moves")) + 1)}`;
    expect(metas.map(({ name, awaiting }) => ({ name, awaiting: awaiting.map(({ site: at, what }) => ({ site: at, what })) })), run.printed).toEqual([
      { name: "is ended at its limit while its wait polls", awaiting: [{ site, what: "a state that never comes" }] },
      { name: "is ended at its limit awaiting no wait", awaiting: [] },
      { name: "is ended at its limit while its wait polls and moves the clock", awaiting: [{ site: movedSite, what: "a state while the clock moves" }] },
    ]);
    // How long each wait waited, on the process's own clock, which the case's moves of `Date` do not reach.
    for (const ended of [metas[0], metas[2]]) {
      const waitedMs = ended?.awaiting[0]?.waitedMs;
      expect(waitedMs, ended?.name).toBeGreaterThanOrEqual(ENDED_MS - POLL_MS);
      recordReading(`the milliseconds the wait of ${ended?.name ?? ""} waited when Vitest ended it, on the process's own clock`, waitedMs as number);
      // A wait timed on the faked clock would read the whole move of a minute at each read, so the bound is the move itself.
      expect(waitedMs, ended?.name).toBeLessThan(MOVED_MS);
      expect(Number.isInteger(waitedMs), ended?.name).toBe(true);
    }
    expect(run.printed).toMatch(/waiting for a state while the clock moves, for \d{3,4} ms; /u);
  });
});
