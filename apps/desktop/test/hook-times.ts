// Each hook of a test file timed in the file's own process, from its call to
// its settle or its cut, for the run's record of times (issue #1141). The
// reporter's clock read a hook that blocks its process as 0 ms, since the
// process sends its reports through a timer that hook gives no turn, and it
// kept a case's `beforeEach` held by several suites as its last suite's alone
// (`trail/rounds/round-1.md` of the work item, findings 1 and 2). The
// configuration names this module first among the setup files of every
// project, so its `beforeAll` is the file's first hook, and as it runs it
// walks the file's suites and puts in place of each hook of `getHooks` a
// function that calls the hook and records the run in `recorded-times.ts`;
// its own runs once, before that, and so is not timed. A run stands in the
// record from its call, as `failed` with no time until it settles. A run is
// timed on `performance` of `node:perf_hooks`, which a case's fake timers do
// not replace, since they put a fake of their own in place of the global
// `performance` and of `Date` (`trail/rounds/round-2.md` of the work item,
// finding 1). Vitest reads a kind's hooks from that array at their
// turn, so a hook put in place before its turn runs as put. A cleanup a hook
// gives back is no hook of `getHooks`, and is not timed. The cases stand in
// `apps/desktop/test/hook-times.test.ts`.
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import { beforeAll } from "vitest";
import { type HookRecord, recorded } from "./recorded-times";

const vitestRequire = createRequire(createRequire(__filename).resolve("vitest/package.json"));
const { getHooks } = (await import(/* @vite-ignore */ pathToFileURL(vitestRequire.resolve("@vitest/runner")).href)) as Pick<typeof import("vitest/suite"), "getHooks">;

/** The kinds of hook a suite holds that run for it or for its cases. */
const KINDS = ["beforeAll", "afterAll", "beforeEach", "afterEach"] as const;

/** The opening of the message of the error Vitest ends a hook with at its limit. */
const CUT = "Hook timed out in ";

/** A suite or a file of the run, as the runner holds it. */
type Suite = Parameters<typeof getHooks>[0];

/** `hook`, the `order`th hook of `kind` that the suite named `at` holds, as a function that calls it and records each run of it, with the properties Vitest set on it, the limit of a cleanup the hook gives back among them. */
function timed(hook: (...args: unknown[]) => unknown, at: string | null, kind: HookRecord["kind"], order: number): (...args: unknown[]) => unknown {
  return Object.assign(function (this: unknown, ...args: unknown[]) {
    // A case's hook is given the case's context first; a suite's hook runs for the suite that holds it.
    const of = kind === "beforeEach" || kind === "afterEach" ? ((args[0] as { task?: { fullName?: string } } | undefined)?.task?.fullName ?? null) : at;
    const run: HookRecord = { of, at, kind, order, ms: null, state: "failed" };
    recorded.hooks.push(run);
    const began = performance.now();
    const ended = (error: unknown): never => {
      run.ms = Math.round(performance.now() - began);
      run.state = error instanceof Error && error.message.startsWith(CUT) ? "cut" : "failed";
      throw error;
    };
    // Vitest builds each hook it holds to give back a promise, which carries a throw of the hook's own.
    return Promise.resolve(hook.apply(this, args)).then((value) => {
      run.ms = Math.round(performance.now() - began);
      run.state = "passed";
      return value;
    }, ended);
  }, hook);
}

/**
 * Puts a timed hook in place of each hook of `suite` and of each suite under
 * it. The module's own `beforeAll` is among them, and its timed hook records
 * nothing, since Vitest calls a file's `beforeAll` once and the call of this
 * one has begun.
 */
function timeEach(suite: Suite): void {
  const at = "filepath" in suite ? null : suite.fullName;
  const hooks = getHooks(suite) as unknown as Record<HookRecord["kind"], ((...args: unknown[]) => unknown)[]>;
  for (const kind of KINDS) hooks[kind].forEach((hook, order) => {
    hooks[kind][order] = timed(hook, at, kind, order);
  });
  for (const task of suite.tasks) if (task.type === "suite") timeEach(task);
}

/** The file's first hook, since the configuration names this module first: it times every other hook of the file. */
beforeAll(({}, file) => {
  timeEach(file);
});
