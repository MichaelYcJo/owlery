// The case that runs, for any call to read wherever it runs, through
// `case-mark.ts#runningCase`. The configuration loads this module as a setup
// file of every project (`vitest.config.mts`), so it runs in the process of
// each test file before the file's first case, and it marks the body of each
// case as Vitest calls it: the body runs in an async context that holds the
// case's mark, in the store of `case-mark.ts`, and so
// does each call it makes, a timer's or a promise's it started among them,
// after the case has ended too. Vitest ends a case at its limit and runs the
// next one while the ended case's body runs on: on the hosted runner in
// 2026-12 such a body went on reloading the window and setting its throttle
// under the cases after it (issues #671 and #698). A wait of `waits.ts` reads
// nothing once the case that made it has ended. A hook's call, and a call a
// module makes as it loads, reads no case, so a hook that cleans up after an
// ended case waits as before. The cases stand in
// `apps/desktop/test/running-case-mark.test.ts`, in
// `apps/desktop/test/running-case-projects.test.ts` and, for a call of the
// built app, in `apps/desktop/test/running-case.test.ts` (issue #977).
//
// Where Vitest ends a case at its limit, its failure keeps Vitest's message
// and names after it each wait of `waits.ts` the body still awaited, and the
// case's meta holds them for the run's record of times, with the time of the
// case's longest try of its body, which its limit bounds. Both times are read
// on `performance` of `node:perf_hooks`, which a case's fake timers do not
// replace (`trail/rounds/round-2.md` of issue #1141, finding 2). The module also hands
// that record, `recorded-times.ts`, to the reporter on the test file's meta,
// at the file's first hook (issue #1141).
//
// The body is wrapped through `getFn` and `setFn` of `@vitest/runner`, the
// functions `vitest/suite` gives a custom runner. Vitest 4.1 prints a warning
// for each file that imports `vitest/suite`, and the `TestRunner.setTestFn`
// it names in its place is `getFn` in 4.1.12 (`vitest/dist/runners.d.ts`),
// so this module loads `@vitest/runner` from vitest's own install, the copy
// vitest itself runs.
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import { beforeAll, beforeEach } from "vitest";
import { type AwaitedWait, marks } from "./case-mark";
import { recorded } from "./recorded-times";
import { awaitedLines } from "./waits";

const vitestRequire = createRequire(createRequire(__filename).resolve("vitest/package.json"));
const { getFn, setFn } = (await import(/* @vite-ignore */ pathToFileURL(vitestRequire.resolve("@vitest/runner")).href)) as Pick<typeof import("vitest/suite"), "getFn" | "setFn">;

/** The opening of the message of the error Vitest ends a case with at its limit. */
const CUT = "Test timed out in ";

/** A wait a cut case still awaited, as its meta holds it: its site, what it waited for or null, and how long it had waited, in milliseconds. */
export type Awaiting = { site: string; what: string | null; waitedMs: number };

/**
 * Before the file's cases and hooks, this process's record of times is
 * handed to the reporter on the file's meta. Vitest sends the meta to the
 * reporter as the file runs and once it has ended, so what the record holds
 * at the run's end is what the reporter reads, the waits of a hook Vitest
 * ended among them.
 */
beforeAll(({}, file) => {
  (file.meta as Record<string, unknown>).owleryTimes = recorded;
});

/**
 * Before each case, its function is wrapped: the call of it runs in an async
 * context that holds a new mark, which is set ended once the promise Vitest
 * awaits for the body settles. That promise settles at the body's end, at the
 * case's limit, or where Vitest cancels the run, whichever comes first, so a
 * body that runs on reads its case ended. Where it settles with Vitest's
 * error of the case's limit, the error names each wait the mark still holds
 * (`waits.ts#awaitedLines`), and the case's meta holds them as `awaiting`. The hooks
 * run outside that context. A case Vitest tries again is wrapped again, and
 * its body reads the mark of the try that runs it. The case's meta holds the
 * time of its longest try as `bodyMs`.
 */
beforeEach((context) => {
  const task = context.task;
  const body = getFn(task) as (() => unknown) | undefined;
  if (typeof body !== "function") throw new Error(`running-case.ts found no function for the case "${task.fullName}": the @vitest/runner it loaded is not the copy vitest runs`);
  const marked = async (): Promise<void> => {
    const mark = { name: task.fullName, ended: false, awaiting: new Set<AwaitedWait>() };
    const began = performance.now();
    try {
      await marks.run(mark, body);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith(CUT)) {
        const now = performance.now();
        const awaited = [...mark.awaiting];
        (task.meta as Record<string, unknown>).awaiting = awaited.map(({ site, what, since }): Awaiting => ({ site, what, waitedMs: Math.round(now - since) }));
        error.message += awaitedLines(awaited, now);
      }
      throw error;
    } finally {
      mark.ended = true;
      // The call Vitest makes under the case's limit, so its time is the time the limit bounds, the case's hooks outside it; a case tried again keeps its longest try.
      const meta = task.meta as Record<string, unknown>;
      meta.bodyMs = Math.max(typeof meta.bodyMs === "number" ? meta.bodyMs : 0, Math.round(performance.now() - began));
    }
  };
  setFn(task, marked);
});
