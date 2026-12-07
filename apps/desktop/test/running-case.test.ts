// layer: app
// The case that runs, `running-case.ts`, which the configuration loads as a
// setup file of every project (issue #977). The first group reads the mark in
// this file's own run. The second runs a fixture file under the
// configuration's own projects in a vitest of its own (`fixture-projects.ts`):
// a case that Vitest ends at its limit, whose body and timer read on after
// the end, a case that passes and leaves a timer, and the hooks between them.
// The fixture loads the mark's reader, `case-mark.ts`, only within a case's
// body, so what it reads is the mark the setup file made. The third runs a
// fixture of the layer `app` that starts the built app: a case that Vitest
// ends at its limit with its calls of `BuiltApp` still to make, the case
// after it reading the window, and a case whose start of the app outlives
// its limit. The fixture's run builds no `dist/`, so this
// file is of the layer `app`, whose run builds it before its first file
// (`app-build.ts`).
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
    // A case of the layer `logic` is marked too; the layer `app` loads the same setup file, which the group below reads.
    expect(readFileSync(join(run.out, "logic"), "utf8"), run.printed).toBe(JSON.stringify({ name: "test/logic.test.ts > logic", ended: false }));
  });
});

describe("a call of the built app that an ended case makes (A21)", () => {
  let run: FixtureRun;
  /** The calls the ended case's body makes, each of a method of `BuiltApp` that reaches the app. */
  const CALLS = ["reload", "evaluate", "cdp", "evaluateMain", "rawInput", "click", "key", "type", "until", "pages"];

  beforeAll(() => {
    const at = (file: string): string => JSON.stringify(join(__dirname, file));
    run = runUnderProjects(
      {
        "ended.test.ts": [
          "// layer: app",
          'import { appendFileSync, existsSync, readFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { afterAll, beforeAll, it } from "vitest";',
          `import { BuiltApp, STOP_MS } from ${at("built-app.ts")};`,
          `import { KEYS } from ${at("built-app-presses.ts")};`,
          `import { until } from ${at("waits.ts")};`,
          'const notes = join(process.env.FIXTURE_OUT ?? "", "notes");',
          "const note = (line: string): void => appendFileSync(notes, `${line}\\n`);",
          "let app: BuiltApp;",
          "beforeAll(async () => {",
          "  app = await BuiltApp.start({}, { inspectMain: true });",
          "}, 60_000);",
          "afterAll(() => app?.stop(), STOP_MS);",
          'it("ends at its limit with its calls still to make", { timeout: 1_000 }, async () => {',
          '  await app.evaluate(`void (window.__untouched = true, window.__acts = [], ["pointerdown", "keydown", "beforeinput"].forEach((type) => addEventListener(type, () => window.__acts.push(type), true)))`);',
          "  // A wait that measures time on purpose: the body runs on past the case's limit of 1 s.",
          "  await new Promise((resolve) => setTimeout(resolve, 2_000));",
          "  const calls: Record<string, () => Promise<unknown>> = {",
          '    reload: () => app.reload("true", "the page loaded again"),',
          '    evaluate: () => app.evaluate("void (window.__untouched = false)"),',
          '    cdp: () => app.cdp("Runtime.evaluate", { expression: "void (window.__untouched = false)" }),',
          '    evaluateMain: () => app.evaluateMain("void (globalThis.__touched = true)"),',
          '    rawInput: () => app.rawInput("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 }),',
          '    click: () => app.click("body"),',
          '    key: () => app.key("body", KEYS.Escape),',
          '    type: () => app.type("body", "x"),',
          '    until: () => app.until("true", "anything"),',
          "    pages: () => app.pages(),",
          "  };",
          "  for (const [name, call] of Object.entries(calls)) {",
          "    // A wait that measures time on purpose: a call that fails at once has failed well within 2 s.",
          '    const answered = await Promise.race([call().then(() => "sent", (error: Error) => error.message), new Promise((resolve) => setTimeout(() => resolve("no answer within 2 s"), 2_000))]);',
          "    note(`${name}: ${String(answered)}`);",
          "  }",
          '  note("done");',
          "});",
          'it("reads the window after it", async () => {',
          '  await until(() => (existsSync(notes) && readFileSync(notes, "utf8").includes("done\\n") ? true : undefined), "the ended case\'s calls");',
          '  note(`window: ${JSON.stringify(await app.evaluate("[window.__untouched, window.__acts]"))}`);',
          '  note(`main: ${JSON.stringify(await app.evaluateMain("globalThis.__touched ?? null"))}`);',
          "});",
          "// A start goes on to its end after Vitest has ended the case whose body began it, and the body stops the app it gave.",
          'it("starts the app past its limit", { timeout: 200 }, async () => {',
          "  try {",
          "    const late = await BuiltApp.start({});",
          '    note("late start: started");',
          "    await late.stop();",
          '    note("late start: stopped");',
          "  } catch (error) {",
          "    note(`late start: ${(error as Error).message}`);",
          "  }",
          "});",
          'it("waits for the late start", async () => {',
          '  await until(() => (readFileSync(notes, "utf8").includes("late start: stopped\\n") ? true : undefined), "the late start\'s stop", { fails: () => readFileSync(notes, "utf8") });',
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
    );
  }, 120_000);

  it("fails each call of `BuiltApp` a body makes once Vitest has ended its case, at once, naming the case and sending nothing, so the next case reads a window none of the calls touched, and lets a start the body began go on to its end", () => {
    let notes: string[] = [];
    try {
      notes = readFileSync(join(run.out, "notes"), "utf8").trim().split("\n");
    } catch {
      // The run wrote no note, which the assertion names with what it printed.
    }
    expect(run.printed).toContain("Test timed out in 1000ms");
    expect(run.printed).toContain("Test timed out in 200ms");
    const ended = "test/ended.test.ts > ends at its limit with its calls still to make";
    expect(
      notes.slice(0, CALLS.length).map((line) => line.split(": ")[0]),
      run.printed,
    ).toEqual(CALLS);
    for (const line of notes.slice(0, CALLS.length)) expect(line, run.printed).toMatch(new RegExp(`^\\w+: .+ was not sent: the case "${ended}" made it, and Vitest had ended that case`));
    expect(notes.slice(CALLS.length), run.printed).toEqual(["done", 'window: [true,[]]', "main: null", "late start: started", "late start: stopped"]);
  });
});
