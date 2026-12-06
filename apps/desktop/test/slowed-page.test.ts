// layer: app
// The built app's page slowed for a run, as `OWLERY_TEST_SLOW=1` asks
// (`apps/desktop/test/slowed-page.ts`, issue #970). The first group starts
// the app with the variable set to `1` in the suite's environment and reads
// that the page's main thread runs `SLOWED.rate` times slower and that each
// animation frame's callbacks run `SLOWED.lateFramesMs` late, on the document
// the start found and on the one a reload loads. The second starts it with
// the variable absent and reads that the page runs as it did before the
// variable came. Each case that sets the page's throttle puts back the run's
// rate, `runRate`, at its end.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BuiltApp, STOP_MS } from "./built-app";
import { runRate, SLOW_VARIABLE, SLOWED, slowingOf } from "./slowed-page";

/** The page's expression that settles with the time, in milliseconds, from a request of an animation frame to its callback. */
const FRAME_AFTER = `new Promise((done) => { const asked = performance.now(); requestAnimationFrame(() => done(performance.now() - asked)); })`;

/**
 * The page's expression that settles with whether each of two cancelled
 * callbacks ran: `atOnce`, cancelled as soon as it was requested, and
 * `inFrame`, cancelled by the callback of a frame requested just before it,
 * which runs once the late frames have asked the page for both frames where
 * the page drew no frame in between, and before either of them otherwise. A
 * wait that measures time on purpose: its fact is that neither callback runs
 * within three times the lateness, by which a callback that was not
 * cancelled has run.
 */
const CANCELLED_RAN = `new Promise((done) => {
  const ran = { atOnce: false, inFrame: false };
  cancelAnimationFrame(requestAnimationFrame(() => { ran.atOnce = true; }));
  let later;
  requestAnimationFrame(() => cancelAnimationFrame(later));
  later = requestAnimationFrame(() => { ran.inFrame = true; });
  setTimeout(() => done(ran), ${SLOWED.lateFramesMs * 3});
})`;

/** The page's expression that settles with the time, in milliseconds, a fixed loop takes on the page's main thread. Its result reads the loop's value, so the engine cannot leave the loop out. */
const LOOP = `(() => { const start = performance.now(); let value = 0; for (let step = 0; step < 20_000_000; step += 1) value = (value * 31 + step) % 1_000_003; return performance.now() - start + (value < 0 ? 1 : 0); })()`;

/**
 * How many times longer the fixed loop takes at the page's own rate than at
 * the throttle `other`, which the case sets for one loop and then puts back
 * at the run's rate. The loop runs once first, so the engine has compiled it
 * before either loop is timed.
 */
async function timesLonger(app: BuiltApp, other: number): Promise<number> {
  await app.evaluate<number>(LOOP);
  const own = await app.evaluate<number>(LOOP);
  await app.cdp("Emulation.setCPUThrottlingRate", { rate: other });
  try {
    return own / (await app.evaluate<number>(LOOP));
  } finally {
    await app.cdp("Emulation.setCPUThrottlingRate", { rate: runRate() });
  }
}

/** Sets the variable to `value`, or removes it where `value` is undefined, for one group, and puts back what the run had after it. */
function variableForGroup(value: string | undefined): void {
  const had = process.env[SLOW_VARIABLE];
  beforeAll(() => {
    if (value === undefined) delete process.env[SLOW_VARIABLE];
    else process.env[SLOW_VARIABLE] = value;
  });
  afterAll(() => {
    if (had === undefined) delete process.env[SLOW_VARIABLE];
    else process.env[SLOW_VARIABLE] = had;
  });
}

describe("the slowing a run's environment asks for", () => {
  it("is the slowed setting where the variable holds 1, and none where it is absent or holds anything else", () => {
    expect(slowingOf({ [SLOW_VARIABLE]: "1" })).toEqual({ rate: 6, lateFramesMs: 150 });
    expect(runRate({ [SLOW_VARIABLE]: "1" })).toBe(6);
    for (const value of [undefined, "", "0", "true", "yes", " 1", "1 ", "2"]) {
      const env = value === undefined ? {} : { [SLOW_VARIABLE]: value };
      expect(slowingOf(env), JSON.stringify(value)).toBeNull();
      expect(runRate(env), JSON.stringify(value)).toBe(1);
    }
  });
});

describe("the built app started with OWLERY_TEST_SLOW=1", { timeout: 120_000 }, () => {
  variableForGroup("1");
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, 60_000);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  /** Reads the slowing in the page's document as it stands. */
  async function slowed(started: BuiltApp, document: string): Promise<void> {
    for (let frame = 0; frame < 3; frame += 1) expect(await started.evaluate<number>(FRAME_AFTER), `${document}, frame ${frame + 1}`).toBeGreaterThanOrEqual(SLOWED.lateFramesMs);
    expect(await started.evaluate<{ atOnce: boolean; inFrame: boolean }>(CANCELLED_RAN), document).toEqual({ atOnce: false, inFrame: false });
    // The rate is six, and a throttle the system adds under load slows both loops alike, so half of it is the bound.
    expect(await timesLonger(started, 1), document).toBeGreaterThan(SLOWED.rate / 2);
  }

  it("runs each animation frame's callbacks 150 ms late, cancels a cancelled one, and runs the page's main thread six times slower, on the document the start found", async () => {
    await slowed(app as BuiltApp, "the document the start found");
  });

  it("slows the document a reload loads as it slowed the first", async () => {
    const started = app as BuiltApp;
    await started.reload("document.body !== null", "the page loaded again");
    await slowed(started, "the document the reload loaded");
  });
});

describe("the built app started with OWLERY_TEST_SLOW absent", { timeout: 120_000 }, () => {
  variableForGroup(undefined);
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, 60_000);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("runs the page at its own speed: the page's own requestAnimationFrame, a frame within the lateness, and no throttle", async () => {
    const started = app as BuiltApp;
    expect(await started.evaluate<string>("String(requestAnimationFrame)")).toContain("[native code]");
    const frames = [];
    for (let frame = 0; frame < 3; frame += 1) frames.push(await started.evaluate<number>(FRAME_AFTER));
    expect(Math.min(...frames)).toBeLessThan(SLOWED.lateFramesMs);
    // At the page's own rate the loop takes a sixth of its time at six.
    expect(await timesLonger(started, SLOWED.rate)).toBeLessThan(2 / SLOWED.rate);
  });
});
