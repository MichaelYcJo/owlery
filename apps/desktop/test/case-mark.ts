// The mark of the case that runs, as any call reads it wherever it runs. The
// setup file `running-case.ts` makes each case's mark and runs the case's body
// in it; this module holds the store of the marks and the read of it, and
// loads nothing of Vitest, so a module a global setup loads, as `app-build.ts`
// loads `built-app.ts` and with it `waits.ts`, can read it: Vitest refuses a
// hook that a module registers outside a test file's run (issue #977).
import { AsyncLocalStorage } from "node:async_hooks";

/** A case's mark: its full name, as Vitest prints it, and whether Vitest has ended it. */
export type RunningCase = { readonly name: string; readonly ended: boolean };

/** The key on `globalThis` of the store of the marks, so every copy of this module a process loads reads one store. */
const STORE = Symbol.for("owlery.runningCase");

/** The store of the marks, which `running-case.ts` runs each case's body in. */
export const marks = ((globalThis as Record<symbol, unknown>)[STORE] ??= new AsyncLocalStorage<{ name: string; ended: boolean }>()) as AsyncLocalStorage<{ name: string; ended: boolean }>;

/** The case whose body made this call, wherever the call runs, or undefined for a call no case's body made, such as a hook's or a module's as it loads. */
export function runningCase(): RunningCase | undefined {
  return marks.getStore();
}
