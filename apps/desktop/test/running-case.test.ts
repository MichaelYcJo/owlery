// layer: app
// The mark of the case that runs, `running-case.ts`, which the configuration
// loads as a setup file of every project (issue #977), at a call of the built
// app: a fixture of the layer `app` that starts the built app, run under the
// configuration's own projects in a vitest of its own (`fixture-projects.ts`),
// with a case that Vitest ends at its limit with its calls of `BuiltApp` still
// to make, the case after it reading the window, and a case whose start of the
// app outlives its limit. The fixture's run builds no app and starts the one of this run's folder, so this file is
// of the layer `app`, whose run builds it before its first file
// (`app-build.ts`). `running-case-mark.test.ts` reads the mark in its own run,
// and `running-case-projects.test.ts` in a run of the projects. Each bound of
// the fixture run stands past the bounds of the steps it encloses, so the
// inner bound that runs out names its step (`docs/testing.md` *Waits*): on the
// hosted runner the wait for the late start once ran out at `STATE_MS` while
// the late stop was still within its own `STOP_MS` (issue #1026).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { APP_END_MS, STOP_MS } from "./built-app";
import { MARGIN_MS, runUnderProjects, type FixtureRun } from "./fixture-projects";
import { CASE_MS, STATE_MS } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("a call of the built app that an ended case makes (A21)", () => {
  let run: FixtureRun;
  /** The calls the ended case's body makes, each of a method of `BuiltApp` that reaches the app. */
  const CALLS = ["reload", "evaluate", "cdp", "evaluateMain", "rawInput", "click", "press", "key", "type", "until", "pages"];
  /** The limit of the case Vitest ends with its calls still to make. */
  const ENDED_MS = 1_000;
  /** The limit of the case whose body starts and stops the late app after Vitest has ended it. */
  const LATE_START_MS = 200;
  /** The limit of the fixture's start hook: past the start's two waits, each `STATE_MS`: the window's, which holds the listing of its page (`built-app.ts#listed`) and the load of the window's own page (`page-documents.ts#PageDocuments.untilOwnPage`) under one deadline, and the main process's inspector's (`built-app.ts#listed`); and past the wait of `APP_END_MS` with which the start ends its app where either wait runs out. */
  const START_HOOK_MS = 2 * STATE_MS + APP_END_MS + MARGIN_MS;
  /** The bound of the wait for the late start: past the late start's wait for its window, `STATE_MS`, and its stop's own bound, `STOP_MS`, which the wait encloses in turn. */
  const LATE_WAIT_MS = STATE_MS + STOP_MS + MARGIN_MS;
  /** The limit of the case that waits for the late start: past that wait, so a wait that runs out names the notes it read before Vitest ends the case. */
  const LATE_CASE_MS = LATE_WAIT_MS + MARGIN_MS;
  /** The fixture run's timeout: past the limits of the hooks and cases the fixture runs in turn, the start hook, the ended case, the case that reads the window under `CASE_MS`, the case that starts the late app, the case that waits for it, and the stop hook's `STOP_MS`. */
  const RUN_MS = START_HOOK_MS + ENDED_MS + CASE_MS + LATE_START_MS + LATE_CASE_MS + STOP_MS + MARGIN_MS;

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
          `}, ${START_HOOK_MS});`,
          "afterAll(() => app?.stop(), STOP_MS);",
          `it("ends at its limit with its calls still to make", { timeout: ${ENDED_MS} }, async () => {`,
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
          '    press: () => app.press("body"),',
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
          `it("starts the app past its limit", { timeout: ${LATE_START_MS} }, async () => {`,
          "  try {",
          "    const late = await BuiltApp.start({});",
          '    note("late start: started");',
          "    await late.stop();",
          '    note("late start: stopped");',
          "  } catch (error) {",
          "    note(`late start: ${(error as Error).message}`);",
          "  }",
          "});",
          "// The wait encloses the late start's wait for its window and its stop's own bound, and its case encloses the wait.",
          `it("waits for the late start", { timeout: ${LATE_CASE_MS} }, async () => {`,
          `  await until(() => (readFileSync(notes, "utf8").includes("late start: stopped\\n") ? true : undefined), "the late start's stop", { ms: ${LATE_WAIT_MS}, fails: () => readFileSync(notes, "utf8") });`,
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
      { timeout: RUN_MS },
    );
    // The hook encloses the fixture run's timeout.
  }, RUN_MS + MARGIN_MS);

  it("fails each call of `BuiltApp` a body makes once Vitest has ended its case, at once, naming the case and sending nothing, so the next case reads a window none of the calls touched, and lets a start the body began go on to its end", () => {
    let notes: string[] = [];
    try {
      notes = readFileSync(join(run.out, "notes"), "utf8").trim().split("\n");
    } catch {
      // The run wrote no note, which the assertion names with what it printed.
    }
    expect(run.printed).toContain(`Test timed out in ${ENDED_MS}ms`);
    expect(run.printed).toContain(`Test timed out in ${LATE_START_MS}ms`);
    const ended = "test/ended.test.ts > ends at its limit with its calls still to make";
    expect(
      notes.slice(0, CALLS.length).map((line) => line.split(": ")[0]),
      run.printed,
    ).toEqual(CALLS);
    for (const line of notes.slice(0, CALLS.length)) expect(line, run.printed).toMatch(new RegExp(`^\\w+: .+ was not sent: the case "${ended}" made it, and Vitest had ended that case`));
    // The held press refuses as itself, before it reads the page through a call that would refuse under another name.
    expect(notes.find((line) => line.startsWith("press: ")), run.printed).toMatch(/^press: BuiltApp#press of "body" was not sent/u);
    expect(notes.slice(CALLS.length), run.printed).toEqual(["done", 'window: [true,[]]', "main: null", "late start: started", "late start: stopped"]);
  });
});
