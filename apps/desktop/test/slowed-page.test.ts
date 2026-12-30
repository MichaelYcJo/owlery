// layer: app
// The built app's page slowed for a run, as `OWLERY_TEST_SLOW=1` asks
// (`apps/desktop/test/slowed-page.ts`, issue #970). The first group starts
// the app with the variable set to `1` in the suite's environment and reads
// that the page's main thread runs under the throttle `SLOWED.rate` and that
// each animation frame's callbacks run `SLOWED.lateFramesMs` late, on the
// document the start found and on the one a reload loads. The second starts
// it with the variable absent and reads that the page's `requestAnimationFrame`
// is the browser's own, which the start leaves only where it did not slow the
// page, since the slowing sets the throttle and replaces it in one call. Each
// case that sets the page's throttle puts back the run's rate, `runRate`, at
// its end. The cases of the slowing the environment asks for, which start no
// app, stand in `slowed-page-setting.test.ts`. Each slowed case records the
// time of each run of the loop it compares, and how far it stood from its
// order, in the run's record of times (`recorded-times.ts`, issue #1141).
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, BuiltApp, START_STOP_MS, STOP_MS } from "./built-app";
import { recordReading } from "./recorded-times";
import { runRate, SLOW_VARIABLE, SLOWED } from "./slowed-page";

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

/** How many runs of the fixed loop make each reading. Load on the machine only lengthens a run, so the shortest of them reads the throttle with the least of the load, and leaves out the run in which the engine compiled the loop. */
const RUNS = 3;

/** Runs the fixed loop once on the page and records its time under the words `what`. */
async function loopOnce(app: BuiltApp, what: string): Promise<number> {
  const ms = await app.evaluate<number>(LOOP);
  recordReading(what, ms);
  return ms;
}

/**
 * Reads the throttle of the page's document against the throttles 1 and
 * `runRate()`, which the case sets in turn and then leaves at `runRate()`,
 * whether the reading ends or throws. Each of the three loops is the shortest
 * of `RUNS` runs: the page's own runs come first, before the case sets any
 * throttle, and the runs at the throttle 1 and at `runRate()` alternate, so
 * each pair stands close in time.
 */
async function loops(app: BuiltApp): Promise<{ own: number; atOne: number; atRate: number }> {
  const rate = runRate();
  const own: number[] = [];
  for (let run = 0; run < RUNS; run += 1) own.push(await loopOnce(app, "the fixed loop's milliseconds at the page's own rate"));
  const atOne: number[] = [];
  const atRate: number[] = [];
  try {
    for (let run = 0; run < RUNS; run += 1) {
      await app.cdp("Emulation.setCPUThrottlingRate", { rate: 1 });
      atOne.push(await loopOnce(app, "the fixed loop's milliseconds at the throttle 1"));
      await app.cdp("Emulation.setCPUThrottlingRate", { rate });
      atRate.push(await loopOnce(app, `the fixed loop's milliseconds at the throttle ${String(rate)}`));
    }
  } finally {
    await app.cdp("Emulation.setCPUThrottlingRate", { rate });
  }
  return { own: Math.min(...own), atOne: Math.min(...atOne), atRate: Math.min(...atRate) };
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

describe("the built app started with OWLERY_TEST_SLOW=1", () => {
  variableForGroup("1");
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  /** Reads the slowing in the page's document as it stands. */
  async function slowed(started: BuiltApp, document: string): Promise<void> {
    for (let frame = 0; frame < 3; frame += 1) expect(await started.evaluate<number>(FRAME_AFTER), `${document}, frame ${frame + 1}`).toBeGreaterThanOrEqual(SLOWED.lateFramesMs);
    expect(await started.evaluate<{ atOnce: boolean; inFrame: boolean }>(CANCELLED_RAN), document).toEqual({ atOnce: false, inFrame: false });
    // The page's own loop is nearer, by ratio, to the loop at the run's throttle than to the loop at 1: its square exceeds their product.
    // It and the loop at the run's throttle run under the same throttle, so a share of the throttle the machine fails to keep slows both alike.
    // Load lengthens all three loops in proportion to their length, since the throttle's wait is a multiple of the run before it, timed on the clock.
    // So the order turns only where the load while the case sets the throttles stretches the loops, on their geometric mean, more than √6 times,
    // about 2.45, as much as it stretched the page's own runs, which come first because only they read the throttle the start set.
    const { own, atOne, atRate } = await loops(started);
    recordReading("the square of the page's own loop over the product of the loops at the throttles 1 and the run's", (own * own) / (atOne * atRate));
    expect(own * own, `${document}: the page's own loop ${String(own)} ms, at the throttle 1 ${String(atOne)} ms, at the run's throttle ${String(atRate)} ms`).toBeGreaterThan(atOne * atRate);
  }

  it("runs each animation frame's callbacks 150 ms late, cancels a cancelled one, and runs the page's main thread under the run's throttle, on the document the start found", async () => {
    await slowed(app as BuiltApp, "the document the start found");
  });

  it("slows the document a reload loads as it slowed the first", async () => {
    const started = app as BuiltApp;
    await started.reload("document.body !== null", "the page loaded again");
    await slowed(started, "the document the reload loaded");
  });
});

describe("the built app started with OWLERY_TEST_SLOW absent", () => {
  variableForGroup(undefined);
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("leaves the page's own requestAnimationFrame, which the start replaces only where it slows the page", async () => {
    expect(await (app as BuiltApp).evaluate<string>("String(requestAnimationFrame)")).toContain("[native code]");
  });
});
