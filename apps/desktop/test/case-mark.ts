// The mark of the case that runs, as any call reads it wherever it runs. The
// setup file `running-case.ts` makes each case's mark and runs the case's body
// in it; this module holds the store of the marks and the read of it, and
// loads nothing of Vitest, so a module a global setup loads, as `app-build.ts`
// loads `built-app.ts` and with it `waits.ts`, can read it: Vitest refuses a
// hook that a module registers outside a test file's run (issue #977). A
// mark also holds each call of a wait of `waits.ts` the body still awaits, so
// `running-case.ts` names them where Vitest ends the case at its limit
// (issue #1141).
import { AsyncLocalStorage } from "node:async_hooks";

/** A call of a wait of `waits.ts` a case's body made and still awaits: its kind, its site, what it waits for where the call names it, when it began on `performance` of `node:perf_hooks`, and the last value it read. */
export type AwaitedWait = { readonly kind: "until" | "within"; readonly site: string; readonly what: string | null; readonly since: number; readonly last: () => unknown };

/** A case's mark: its full name, as Vitest prints it, whether Vitest has ended it, and the waits its body still awaits. */
export type RunningCase = { readonly name: string; readonly ended: boolean; readonly awaiting: Set<AwaitedWait> };

/** The key on `globalThis` of the store of the marks, so every copy of this module a process loads reads one store. */
const STORE = Symbol.for("owlery.runningCase");

/** The store of the marks, which `running-case.ts` runs each case's body in. */
export const marks = ((globalThis as Record<symbol, unknown>)[STORE] ??= new AsyncLocalStorage<{ name: string; ended: boolean; awaiting: Set<AwaitedWait> }>()) as AsyncLocalStorage<{ name: string; ended: boolean; awaiting: Set<AwaitedWait> }>;

/** The case whose body made this call, wherever the call runs, or undefined for a call no case's body made, such as a hook's or a module's as it loads. */
export function runningCase(): RunningCase | undefined {
  return marks.getStore();
}
