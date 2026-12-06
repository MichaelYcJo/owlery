// layer: process
// The case that runs, `running-case.ts`, which the configuration loads as a
// setup file of every project (issue #977). The first group reads the mark in
// this file's own run. The second runs a fixture file under the
// configuration's own projects in a vitest of its own (`fixture-projects.ts`):
// a case that Vitest ends at its limit, whose body and timer read on after
// the end, a case that passes and leaves a timer, and the hooks between them.
// The fixture loads the mark's reader, `case-mark.ts`, only within a case's
// body, so what it reads is the mark the setup file made.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { runUnderProjects, type FixtureRun } from "./fixture-projects";
import { runningCase, type RunningCase } from "./case-mark";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the mark of the case that runs (H4)", () => {
  /** What each hook of this group read, in the order the hooks ran. */
  const hooks: (RunningCase | undefined)[] = [];
  beforeEach(() => {
    hooks.push(runningCase());
  });
  afterEach(() => {
    hooks.push(runningCase());
  });

  it("marks the body with the case's full name, not ended, for each call it makes, a timer's among them", async (context) => {
    const mark = runningCase();
    expect(mark).toEqual({ name: context.task.fullName, ended: false });
    expect(await new Promise((resolve) => setTimeout(() => resolve(runningCase()), 10))).toBe(mark);
  });

  it("gives the next case a mark of its own, and the hooks none", (context) => {
    expect(runningCase()?.name).toBe(context.task.fullName);
    expect(hooks).toEqual([undefined, undefined, undefined]);
  });
});

describe("the mark in a run of the configuration's projects (H4)", () => {
  let run: FixtureRun;

  beforeAll(() => {
    const running = JSON.stringify(join(__dirname, "case-mark.ts"));
    run = runUnderProjects(
      {
        "marks.test.ts": [
          "// layer: pty",
          'import { appendFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { afterEach, it } from "vitest";',
          "// The file loads the mark's reader only in its first case's body, so each mark it reads is the setup file's.",
          "let runningCase: () => unknown = () => undefined;",
          'const note = (where: string): void => appendFileSync(join(process.env.FIXTURE_OUT ?? "", "notes"), `${where} ${JSON.stringify(runningCase() ?? null)}\\n`);',
          'afterEach(() => note("afterEach"));',
          'it("first", { timeout: 300 }, async () => {',
          `  ({ runningCase } = await import(${running}));`,
          '  setTimeout(() => note("first-timer"), 600);',
          "  await new Promise((resolve) => setTimeout(resolve, 900));",
          '  note("first-body");',
          "});",
          'it("second", () => {',
          '  note("second-body");',
          '  setTimeout(() => note("second-timer"), 100);',
          "});",
          'it("third", async () => {',
          "  await new Promise((resolve) => setTimeout(resolve, 1_200));",
          '  note("third-body");',
          "});",
          "",
        ].join("\n"),
        "logic.test.ts": [
          "// layer: logic",
          'import { writeFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { it } from "vitest";',
          'it("logic", async () => {',
          `  const { runningCase } = await import(${running});`,
          '  writeFileSync(join(process.env.FIXTURE_OUT ?? "", "logic"), JSON.stringify(runningCase() ?? null));',
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
    );
  }, 90_000);

  it("reads a case ended once Vitest ended it at its limit or its body settled, from its body and its timers after the end, a case that runs not ended, and no case from a hook", () => {
    let notes: string[] = [];
    try {
      notes = readFileSync(join(run.out, "notes"), "utf8").trim().split("\n");
    } catch {
      // The run wrote no note, which the assertion names with what it printed.
    }
    const mark = (name: string, ended: boolean): string => JSON.stringify({ name: `test/marks.test.ts > ${name}`, ended });
    expect(run.printed).toContain("Test timed out in 300ms");
    expect(notes, run.printed).toEqual([
      "afterEach null",
      "second-body " + mark("second", false),
      "afterEach null",
      "second-timer " + mark("second", true),
      "first-timer " + mark("first", true),
      "first-body " + mark("first", true),
      "third-body " + mark("third", false),
      "afterEach null",
    ]);
    // A case of the layer `logic` is marked too; the layer `app` loads the same setup file, and its fixture would build the app.
    expect(readFileSync(join(run.out, "logic"), "utf8"), run.printed).toBe(JSON.stringify({ name: "test/logic.test.ts > logic", ended: false }));
  });
});
