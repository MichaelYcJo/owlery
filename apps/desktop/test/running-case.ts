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
// The body is wrapped through `getFn` and `setFn` of `@vitest/runner`, the
// functions `vitest/suite` gives a custom runner. Vitest 4.1 prints a warning
// for each file that imports `vitest/suite`, and the `TestRunner.setTestFn`
// it names in its place is `getFn` in 4.1.12 (`vitest/dist/runners.d.ts`),
// so this module loads `@vitest/runner` from vitest's own install, the copy
// vitest itself runs.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { beforeEach } from "vitest";
import { marks } from "./case-mark";

const vitestRequire = createRequire(createRequire(__filename).resolve("vitest/package.json"));
const { getFn, setFn } = (await import(pathToFileURL(vitestRequire.resolve("@vitest/runner")).href)) as Pick<typeof import("vitest/suite"), "getFn" | "setFn">;

/**
 * Before each case, its function is wrapped: the call of it runs in an async
 * context that holds a new mark, which is set ended once the promise Vitest
 * awaits for the body settles. That promise settles at the body's end, at the
 * case's limit, or where Vitest cancels the run, whichever comes first, so a
 * body that runs on reads its case ended. The hooks run outside that context.
 * A case Vitest tries again is wrapped again, and its body reads the mark of
 * the try that runs it.
 */
beforeEach((context) => {
  const task = context.task;
  const body = getFn(task) as (() => unknown) | undefined;
  if (typeof body !== "function") throw new Error(`running-case.ts found no function for the case "${task.fullName}": the @vitest/runner it loaded is not the copy vitest runs`);
  const marked = async (): Promise<void> => {
    const mark = { name: task.fullName, ended: false };
    try {
      await marks.run(mark, body);
    } finally {
      mark.ended = true;
    }
  };
  setFn(task, marked);
});
