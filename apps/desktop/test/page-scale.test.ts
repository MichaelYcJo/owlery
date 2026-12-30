// layer: app
// The scale the built app's page draws at, as `OWLERY_TEST_SCALE` asks
// (`apps/desktop/test/page-scale.ts`, issue #1445). The first group starts
// the app with the variable absent from the suite's environment and reads
// that the page draws at one pixel to the point, whatever display the machine
// has. The second starts it with the variable set to `2` and reads that the
// page draws at two pixels to the point at the window's size in points. The
// third reads that a value naming no scale ends the start with the variable
// and the value named. The cases of the scale the environment asks for, which
// start no app, stand in `page-scale-setting.test.ts`.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { WINDOW_SIZE } from "../src/main/window-size";
import { BuiltApp, START_STOP_MS, STOP_MS } from "./built-app";
import { SCALE_VARIABLE } from "./page-scale";
import { CASE_MS } from "./waits";

/** Sets the variable to `value`, or removes it where `value` is undefined, for one group, and puts back what the run had after it. */
function variableForGroup(value: string | undefined): void {
  const had = process.env[SCALE_VARIABLE];
  beforeAll(() => {
    if (value === undefined) delete process.env[SCALE_VARIABLE];
    else process.env[SCALE_VARIABLE] = value;
  });
  afterAll(() => {
    if (had === undefined) delete process.env[SCALE_VARIABLE];
    else process.env[SCALE_VARIABLE] = had;
  });
}

/** What the started app's page reads of its scale and of its size in points. */
function pageOf(app: BuiltApp): Promise<{ ratio: number; size: [number, number] }> {
  return app.evaluate<{ ratio: number; size: [number, number] }>("({ ratio: window.devicePixelRatio, size: [window.innerWidth, window.innerHeight] })");
}

describe("the built app started with OWLERY_TEST_SCALE absent", () => {
  variableForGroup(undefined);
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("draws its page at one pixel to the point, at the window's size", async () => {
    expect(await pageOf(app as BuiltApp)).toEqual({ ratio: 1, size: [WINDOW_SIZE.width, WINDOW_SIZE.height] });
  });
});

describe("the built app started with OWLERY_TEST_SCALE=2", () => {
  variableForGroup("2");
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("draws its page at two pixels to the point, at the window's size", async () => {
    expect(await pageOf(app as BuiltApp)).toEqual({ ratio: 2, size: [WINDOW_SIZE.width, WINDOW_SIZE.height] });
  });
});

// A start that should have refused goes on to its own bounds inside the case.
describe("the built app started with OWLERY_TEST_SCALE naming no scale", { timeout: CASE_MS + START_STOP_MS }, () => {
  variableForGroup("2x");
  // An app a start that should have refused gave all the same, which the group stops so a failing run leaves none running.
  let app: BuiltApp | undefined;
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("is not started, and the start's error names the variable and the value", async () => {
    const start = BuiltApp.start({});
    start.then(
      (started) => {
        app = started;
      },
      () => undefined,
    );
    await expect(start).rejects.toThrow(`${SCALE_VARIABLE} holds "2x"`);
  });
});
