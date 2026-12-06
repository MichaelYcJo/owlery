// The case that runs, for any call to read wherever it runs. The
// configuration loads this module as a setup file of every project
// (`vitest.config.mts`), so it runs in the process of each test file before
// the file's first case, and it marks the body of each case as Vitest calls
// it: the body runs in an async context that holds the case's mark, and so
// does each call it makes, a timer's or a promise's it started among them,
// after the case has ended too. Vitest ends a case at its limit and runs the
// next one while the ended case's body runs on: on the hosted runner in
// 2026-12 such a body went on reloading the window and setting its throttle
// under the cases after it (issues #671 and #698). A wait of `waits.ts` reads
// nothing once the case that made it has ended. A hook's call, and a call a
// module makes as it loads, reads no case, so a hook that cleans up after an
// ended case waits as before. The cases stand in
// `apps/desktop/test/running-case.test.ts` (issue #977).
//
// The body is wrapped through `getFn` and `setFn` of `@vitest/runner`, the
// functions `vitest/suite` gives a custom runner. Vitest 4.1 prints a warning
// for each file that imports `vitest/suite`, and the `TestRunner.setTestFn`
// it names in its place is `getFn` in 4.1.12 (`vitest/dist/runners.d.ts`),
// so this module loads `@vitest/runner` from vitest's own install, the copy
// vitest itself runs.
import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { beforeEach } from "vitest";

/** A case's mark: its full name, as Vitest prints it, and whether Vitest has ended it. */
export type RunningCase = { readonly name: string; readonly ended: boolean };

/** The key on `globalThis` of the store of the marks, so every copy of this module a process loads reads one store. */
const STORE = Symbol.for("owlery.runningCase");

/** The key on a case's function that says this module has wrapped it. */
const WRAPPED = Symbol.for("owlery.runningCase.wrapped");

const marks = ((globalThis as Record<symbol, unknown>)[STORE] ??= new AsyncLocalStorage<{ name: string; ended: boolean }>()) as AsyncLocalStorage<{ name: string; ended: boolean }>;

/** The case whose body made this call, wherever the call runs, or undefined for a call no case's body made, such as a hook's or a module's as it loads. */
export function runningCase(): RunningCase | undefined {
  return marks.getStore();
}

const vitestRequire = createRequire(createRequire(__filename).resolve("vitest/package.json"));
const { getFn, setFn } = (await import(pathToFileURL(vitestRequire.resolve("@vitest/runner")).href)) as Pick<typeof import("vitest/suite"), "getFn" | "setFn">;

/**
 * Before each case, its function is wrapped once: each call of it, one for
 * each try, runs in an async context that holds a new mark, which is set
 * ended once the promise Vitest awaits for the body settles. That promise
 * settles at the body's end, at the case's limit, or where Vitest cancels the
 * run, whichever comes first, so a body that runs on reads its case ended.
 * The hooks run outside that context.
 */
beforeEach((context) => {
  const task = context.task;
  const body = getFn(task) as ((() => unknown) & { [WRAPPED]?: true }) | undefined;
  if (typeof body !== "function") throw new Error(`running-case.ts found no function for the case "${task.fullName}": the @vitest/runner it loaded is not the copy vitest runs`);
  if (body[WRAPPED] === true) return;
  const marked = (): unknown => {
    const mark = { name: task.fullName, ended: false };
    const end = (): void => {
      mark.ended = true;
    };
    const result = marks.run(mark, body);
    if (typeof result !== "object" || result === null || typeof (result as PromiseLike<unknown>).then !== "function") {
      end();
      return result;
    }
    return (result as PromiseLike<unknown>).then(
      (value) => {
        end();
        return value;
      },
      (error: unknown) => {
        end();
        throw error;
      },
    );
  };
  setFn(task, Object.assign(marked, { [WRAPPED]: true as const }) as Parameters<typeof setFn>[1]);
});
