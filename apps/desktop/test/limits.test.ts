// layer: logic
// The lister `apps/desktop/scripts/limits.mjs`, which prints each place of
// the suite that sets a limit, a bound, a timeout or a timer, reads a clock
// (issue #1141), or hands the app's code an option whose name ends in `Ms`
// (issue #1142). The cases hand `places` sources of their own under a
// top that stands nowhere, with no library of the language, so each call a
// case resolves is a call of a function its sources declare, and the last
// cases run `main` over a folder of their own. The run over this
// repository's tree is the command's own, from the repository's top, and no
// case here reads the tree.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lineOf, main, places } from "../scripts/limits.mjs";

/** The top the sources stand under, which no file of the machine holds. */
const TOP = "/owlery-limits-top";

/** The waits of the suite as `apps/desktop/test/waits.ts` declares them, each taking its bound as the `ms` of its options, and a wait that takes no bound of a state. */
const WAITS = [
  "export const STATE_MS = 30_000;",
  "export function until(find: () => unknown, what: string, { ms = STATE_MS, poll = 20 }: { ms?: number; poll?: number } = {}) { return [find, what, ms, poll]; }",
  "export function within(find: () => unknown, { ms = STATE_MS }: { ms?: number } = {}) { return [find, ms]; }",
  "export function pause(span: number) { return span; }",
  "",
].join("\n");

/** The declarations of the timers a run's process holds, which the cases' sources call. */
const TIMERS = [
  "declare function setTimeout(callback: () => void, ms?: number): number;",
  "declare function setInterval(callback: () => void, ms?: number): number;",
  "declare var AbortSignal: { timeout(ms: number): unknown; abort(): unknown };",
  "declare function timeout(ms: number): unknown;",
  "",
].join("\n");

/** The declarations of `node:child_process` the cases' sources call. */
const CHILD_PROCESS = [
  'declare module "node:child_process" {',
  "  export function spawnSync(command: string, args: string[], options?: { timeout?: number }): unknown;",
  "  export function execFile(command: string, options?: { timeout?: number }): unknown;",
  "  export function execSync(command: string): unknown;",
  "}",
  "",
].join("\n");

/** The lines the lister prints for `texts`, read under `TOP` with no library, of the kind `kind` alone where one is given. */
function listed(texts: Record<string, string>, kind?: string): string[] {
  const { places: found, unparsed } = places(texts, TOP, { noLib: true, types: [] });
  expect(unparsed).toEqual([]);
  return found.filter((place) => kind === undefined || place.kind === kind).map(lineOf);
}

describe("the places the lister lists", () => {
  it("lists as `limit` each timeout argument of a call of vitest's case and hook functions, through a chain and a name it is imported as, and each `testTimeout` and `hookTimeout`, and no call of a function vitest does not give", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": [
        'import { beforeAll, describe, it as check } from "vitest";',
        'import { describe as group } from "./groups";',
        "beforeAll(() => undefined, 90_000);",
        'describe("a group", { timeout: 120_000 }, () => {',
        '  check("first", () => undefined, 500);',
        '  check.each([1, 2])("second %i", { timeout: 300 }, () => undefined);',
        '  check.skipIf(false)("third", () => undefined);',
        "});",
        "const it = (name: string, run: () => void, ms: number) => [name, run, ms];",
        'it("not vitest\'s", () => undefined, 700);',
        'group("not vitest\'s either", () => undefined, 800);',
        'import * as everything from "vitest";',
        'everything.it("through the namespace", () => undefined, 900);',
        "",
      ].join("\n"),
      "apps/desktop/vitest.config.mts": "export default { test: { testTimeout: 60_000, hookTimeout: 20_000 } };\n",
    };
    expect(listed(texts, "limit")).toEqual([
      "limit\tapps/desktop/test/a.test.ts:3\t90_000",
      "limit\tapps/desktop/test/a.test.ts:4\ttimeout: 120_000",
      "limit\tapps/desktop/test/a.test.ts:5\t500",
      "limit\tapps/desktop/test/a.test.ts:6\ttimeout: 300",
      "limit\tapps/desktop/vitest.config.mts:1\ttestTimeout: 60_000",
      "limit\tapps/desktop/vitest.config.mts:1\thookTimeout: 20_000",
    ]);
  });

  it("lists as `wait` each bound handed to `until` or `within` of `waits.ts`, directly or through a function that hands its own parameter on as that bound or as a bound computed from it, with each default of such a parameter, and no forward, no call that names no bound and no call of another function of the same name; a bound a function takes from anything but its own parameter or a property of it is a place of its own; and a bound handed to a function that waits on a deadline it computes by adding its own parameter, alone or in an expression, to a clock, with that parameter's default, and none handed to a function that takes its parameter from a clock", () => {
    const texts = {
      "apps/desktop/test/waits.ts": WAITS,
      "apps/desktop/test/helpers.ts": [
        'import { STATE_MS, until, within } from "./waits";',
        'export const waited = (find: () => unknown, ms = STATE_MS) => until(find, "a state", { ms });',
        "export function polled(find: () => unknown, options: { ms?: number }) { return within(find, options); }",
        "export class App {",
        "  until(what: string, bound = STATE_MS) { return waited(() => what, bound); }",
        "}",
        "export const client = { until: (find: () => unknown, ms?: number) => waited(find, ms) };",
        'export function late(ms = STATE_MS) { const deadline = ms * 2; return until(() => 1, "late", { ms: deadline - Date.now() }); }',
        "export function standing(find: () => unknown, options: { readyMs?: number; other?: number } = {}) {",
        "  const { readyMs = 1_000, other } = options;",
        "  return waited(find, readyMs) ?? other;",
        "}",
        "export function boxed(find: () => unknown, { ms = 2_500 }: { ms?: number } = {}) { return within(find, { ms }); }",
        "export function viaProperty(find: () => unknown, opts: { ms: number }) { return within(find, { ms: opts.ms }); }",
        "export function nested(find: () => unknown, opts: { inner: { ms?: number } }) { return within(find, opts.inner); }",
        "export function boxedRead(find: () => unknown, options: { box: { ms: number } }) { const { box } = options; return within(find, { ms: box.ms }); }",
        "export function first(find: () => unknown, bounds: number[]) { const [ms] = bounds; return within(find, { ms }); }",
        "const SETTINGS = { ms: 3_500 };",
        "export function fromSettings(find: () => unknown) { const { ms } = SETTINGS; return within(find, { ms }); }",
        "export function endNow(pids: number[], ms = 3_000) { const deadline = Date.now() + ms; while (Date.now() < deadline) break; return pids; }",
        "export function stamped(pids: number[]) { return Date.now() + 5 + pids.length; }",
        "export function endLater(pids: number[], ms = 4_000) { const deadline = ms * 2 + performance.now(); return deadline > 0 ? pids : []; }",
        "export function elapsed(since: number) { return Date.now() - since; }",
        "",
      ].join("\n"),
      "apps/desktop/test/b.test.ts": [
        'import { pause, until, within } from "./waits";',
        'import { App, boxed, client, elapsed, endLater, endNow, late, nested, polled, stamped, standing, viaProperty, waited } from "./helpers";',
        'until(() => 1, "one", { ms: 45_000 });',
        'until(() => 1, "two", { poll: 5 });',
        "within(() => 1, { ms: 100 });",
        "waited(() => 1, 2_000);",
        "polled(() => 1, { ms: 50 });",
        'new App().until("three", 9_000);',
        "client.until(() => 1, 4_000);",
        "late(3_000);",
        "standing(() => 1, { readyMs: 7_000, other: 8_000 });",
        "boxed(() => 1, { ms: 6_000 });",
        "viaProperty(() => 1, { ms: 1_200 });",
        "nested(() => 1, { inner: { ms: 1_300 } });",
        "pause(1_000);",
        "within(() => 1);",
        "endNow([], 2_000);",
        "stamped([1]);",
        "endLater([], 1_000);",
        "elapsed(5_000);",
        "",
      ].join("\n"),
      "apps/desktop/test/c.test.ts": ['const until = (find: () => unknown, what: string, options: { ms: number }) => [find, what, options];', 'until(() => 1, "no wait", { ms: 5_000 });', ""].join("\n"),
    };
    expect(listed(texts, "wait")).toEqual([
      "wait\tapps/desktop/test/b.test.ts:3\tms: 45_000",
      "wait\tapps/desktop/test/b.test.ts:5\tms: 100",
      "wait\tapps/desktop/test/b.test.ts:6\t2_000",
      "wait\tapps/desktop/test/b.test.ts:7\tms: 50",
      "wait\tapps/desktop/test/b.test.ts:8\t9_000",
      "wait\tapps/desktop/test/b.test.ts:9\t4_000",
      "wait\tapps/desktop/test/b.test.ts:10\t3_000",
      "wait\tapps/desktop/test/b.test.ts:11\treadyMs: 7_000",
      "wait\tapps/desktop/test/b.test.ts:12\tms: 6_000",
      "wait\tapps/desktop/test/b.test.ts:13\tms: 1_200",
      "wait\tapps/desktop/test/b.test.ts:17\t2_000",
      "wait\tapps/desktop/test/b.test.ts:19\t1_000",
      "wait\tapps/desktop/test/helpers.ts:2\tms = STATE_MS",
      "wait\tapps/desktop/test/helpers.ts:5\tbound = STATE_MS",
      "wait\tapps/desktop/test/helpers.ts:8\tms = STATE_MS",
      "wait\tapps/desktop/test/helpers.ts:8\tms: deadline - Date.now()",
      "wait\tapps/desktop/test/helpers.ts:10\treadyMs = 1_000",
      "wait\tapps/desktop/test/helpers.ts:13\tms = 2_500",
      "wait\tapps/desktop/test/helpers.ts:15\topts.inner",
      "wait\tapps/desktop/test/helpers.ts:16\tms: box.ms",
      "wait\tapps/desktop/test/helpers.ts:17\tms",
      "wait\tapps/desktop/test/helpers.ts:19\tms",
      "wait\tapps/desktop/test/helpers.ts:20\tms = 3_000",
      "wait\tapps/desktop/test/helpers.ts:22\tms = 4_000",
      "wait\tapps/desktop/test/waits.ts:2\tms = STATE_MS",
      "wait\tapps/desktop/test/waits.ts:3\tms = STATE_MS",
    ]);
  });

  it("lists as `process` each `timeout` option of a call of `node:child_process`, written with a value or as a shorthand, directly or through a function that hands its own parameter on as that option, with each default of such a parameter, and no `timeout` of another call", () => {
    const texts = {
      "node_modules/@types/node/child_process.d.ts": CHILD_PROCESS,
      "apps/desktop/test/p.test.ts": [
        'import { execFile, execSync, spawnSync } from "node:child_process";',
        'spawnSync("git", ["status"], { timeout: 60_000 });',
        "const timeout = 2_000;",
        'execFile("git", { timeout });',
        "const other = (options: { timeout: number }) => options;",
        "other({ timeout: 5 });",
        'export function gate(args: string[], timeout = 60_000) { return spawnSync("git", args, { timeout }); }',
        "gate([], 5_000);",
        "gate([]);",
        'export function run(options: { timeout?: number }) { return execFile("git", options); }',
        "run({ timeout: 7_000 });",
        'execSync("git status");',
        "",
      ].join("\n"),
    };
    expect(listed(texts, "process")).toEqual([
      "process\tapps/desktop/test/p.test.ts:2\ttimeout: 60_000",
      "process\tapps/desktop/test/p.test.ts:4\ttimeout",
      "process\tapps/desktop/test/p.test.ts:7\ttimeout = 60_000",
      "process\tapps/desktop/test/p.test.ts:8\t5_000",
      "process\tapps/desktop/test/p.test.ts:11\ttimeout: 7_000",
    ]);
  });

  it("lists as `timer` each call of `setTimeout`, `setInterval` and `AbortSignal.timeout` in code, under any name it is called by, and each line of a string that calls `setTimeout` or `setInterval`, and no other call of `AbortSignal`, no call of a function of the same name a source declares and no comment", () => {
    const texts = {
      "node_modules/@types/node/globals.d.ts": TIMERS,
      "apps/desktop/test/t.test.ts": ["setTimeout(() => undefined, 500);", "const later = setInterval;", "later(() => undefined, 50);", "AbortSignal.timeout(1_000);", "AbortSignal.abort();", "timeout(5);", 'const page = "setTimeout(() => done(true), 600)";', "const script = `", "  const id = setInterval(tick, 50);", "  clearTimeout(id);", "`;", "// setTimeout(later, 10) in a comment sets no timer.", 'const words = "the page\'s own setTimeout, which the case leaves";', 'const other = "window.resetTimeout(5)";', ""].join("\n"),
      "apps/desktop/test/u.test.ts": ["export {};", "function setTimeout(ms: number) { return ms; }", "setTimeout(5);", ""].join("\n"),
    };
    expect(listed(texts, "timer")).toEqual([
      "timer\tapps/desktop/test/t.test.ts:1\tsetTimeout(() => undefined, 500)",
      "timer\tapps/desktop/test/t.test.ts:3\tlater(() => undefined, 50)",
      "timer\tapps/desktop/test/t.test.ts:4\tAbortSignal.timeout(1_000)",
      'timer\tapps/desktop/test/t.test.ts:7\tconst page = "setTimeout(() => done(true), 600)";',
      "timer\tapps/desktop/test/t.test.ts:9\tconst id = setInterval(tick, 50);",
    ]);
  });

  it("lists as `figure` each constant and each parameter's default whose name ends in `MS` or `Ms` and whose value is written at the place, and no value a call gives, no value of names alone in small letters, no other name and no variable that is no constant", () => {
    const texts = {
      "apps/desktop/scripts/f.mjs": [
        "export const SEEN_MS = 300;",
        "const WAIT_MS = SEEN_MS * 2;",
        "const startMs = 5_000 + Date.now();",
        "const pollms = 5;",
        "let LATER_MS = 5;",
        "const restMs = pollms;",
        "const LIMITS = { gapMs: 5 };",
        "const SPAN_MS = -(SEEN_MS + LIMITS.gapMs);",
        "export function cli(limitMs = 20_000) { return [limitMs, WAIT_MS, startMs, LATER_MS, restMs, SPAN_MS]; }",
        "export function read({ readMs = 100 } = {}) { return readMs; }",
        "export function given(waitMs) { return waitMs; }",
        "",
      ].join("\n"),
    };
    expect(listed(texts, "figure")).toEqual([
      "figure\tapps/desktop/scripts/f.mjs:1\tSEEN_MS = 300",
      "figure\tapps/desktop/scripts/f.mjs:2\tWAIT_MS = SEEN_MS * 2",
      "figure\tapps/desktop/scripts/f.mjs:8\tSPAN_MS = -(SEEN_MS + LIMITS.gapMs)",
      "figure\tapps/desktop/scripts/f.mjs:9\tlimitMs = 20_000",
      "figure\tapps/desktop/scripts/f.mjs:10\treadMs = 100",
    ]);
  });

  it("lists as `clock` each line that reads `performance.now`, `Date.now` or `process.hrtime`, in code or in a string, once for a line, and no comment", () => {
    const texts = {
      "apps/desktop/test/k.test.ts": [
        "const a = performance.now(); const b = Date.now();",
        "// Date.now() in a comment reads no clock.",
        'const page = "const t = Date.now(); const u = Date.now();";',
        "const hr = process.hrtime.bigint();",
        "const text = `",
        "  start = performance.now()",
        "`;",
        "",
      ].join("\n"),
    };
    expect(listed(texts, "clock")).toEqual([
      "clock\tapps/desktop/test/k.test.ts:1\tconst a = performance.now(); const b = Date.now();",
      'clock\tapps/desktop/test/k.test.ts:3\tconst page = "const t = Date.now(); const u = Date.now();";',
      "clock\tapps/desktop/test/k.test.ts:4\tconst hr = process.hrtime.bigint();",
      "clock\tapps/desktop/test/k.test.ts:6\tstart = performance.now()",
    ]);
  });

  it("lists as `text` each line of a literal that gives a case, a hook or a wait of a test file's text a limit or a bound, once for a line, in a file whose literals hold a line that opens `// layer: `, and none in a file whose literals hold no such line", () => {
    const fixture = (layer: boolean): string =>
      [
        "const fixture = [",
        ...(layer ? ['  "// layer: process",'] : []),
        `  'import { it } from "vitest";',`,
        `  'it("hangs", { timeout: 300 }, async () => {',`,
        `  '  await until(() => undefined, "never", { ms: 10_000 });',`,
        '  "});",',
        `  'it("ends", async () => {',`,
        '  "  await new Promise((resolve) => setTimeout(resolve, 900));",',
        '  "}, 2_000);",',
        `  'it("both", { timeout: 400 }, async () => { await within(() => undefined, { ms: 20 }); });',`,
        '].join("\\n");',
        "const late = `it(\"late\", () => undefined, ${String(5)});`;",
        'const config = "export default { test: { hookTimeout: 20_000 } };";',
        "const second = `import { it } from \"vitest\";",
        'it("slow", () => undefined, 4_000);',
        "`;",
        "",
      ].join("\n");
    expect(listed({ "apps/desktop/test/x.test.ts": fixture(true), "apps/desktop/test/y.test.ts": fixture(false) }, "text")).toEqual([
      `text\tapps/desktop/test/x.test.ts:4\t'it("hangs", { timeout: 300 }, async () => {',`,
      `text\tapps/desktop/test/x.test.ts:5\t' await until(() => undefined, "never", { ms: 10_000 });',`,
      'text\tapps/desktop/test/x.test.ts:9\t"}, 2_000);",',
      `text\tapps/desktop/test/x.test.ts:10\t'it("both", { timeout: 400 }, async () => { await within(() => undefined, { ms: 20 }); });',`,
      'text\tapps/desktop/test/x.test.ts:12\tconst late = `it("late", () => undefined, ${String(5)});`;',
      'text\tapps/desktop/test/x.test.ts:13\tconst config = "export default { test: { hookTimeout: 20_000 } };";',
      'text\tapps/desktop/test/x.test.ts:15\tit("slow", () => undefined, 4_000);',
    ]);
  });

  it("lists as `option` each property whose name ends in `Ms` of an object literal a call or a `new` hands, where the checker resolves it to a declaration under `apps/desktop/src`, through a type that maps, joins or is one of a union of the declaring one, a variable, one another module exports among them, a spread, an `as` and a literal inside the literal, under a name written as a string too, and no property declared under `apps/desktop/test`, no name that holds `Ms` short of its end, no literal handed to nothing; and through a function that hands its own parameter on as the option, or a value computed from it, each value its callers hand and each default of that parameter, as `wait` follows a bound", () => {
    const texts = {
      "apps/desktop/src/daemon/daemon.ts": [
        "export interface DaemonOptions { commitPollMs?: number; readyWaitMs?: number; worktreesRoot?: string; pollms?: number; pollMsCap?: number; adapter?: { delayMs?: number } }",
        "export class Daemon { constructor(readonly options: DaemonOptions) {} }",
        "export function startDaemon(options: DaemonOptions) { return new Daemon(options); }",
        "",
      ].join("\n"),
      "apps/desktop/test/daemon-run.ts": [
        'import { type DaemonOptions, startDaemon } from "../src/daemon/daemon";',
        "type Partial<T> = { [K in keyof T]?: T[K] };",
        'export function daemon(options: Partial<DaemonOptions> = {}) { return startDaemon({ worktreesRoot: "/", ...options }); }',
        "export function standing(options: Partial<DaemonOptions> & { readyMs?: number; world?: string } = {}) { return daemon(options); }",
        "export type Times = { budgetMs: number; longestMs: number };",
        "export function timesOf(times: Times) { return times; }",
        "export function polled(options: { pollMs?: number } = {}, readyMs = 500) { return daemon({ commitPollMs: options.pollMs ?? 20, readyWaitMs: readyMs }); }",
        "export function either(options: Partial<DaemonOptions> | { world: string }) { return options; }",
        "export const QUICK = { readyWaitMs: 10 };",
        "",
      ].join("\n"),
      "apps/desktop/test/o.test.ts": [
        'import { Daemon, type DaemonOptions } from "../src/daemon/daemon";',
        'import { QUICK, daemon, either, polled, standing, timesOf } from "./daemon-run";',
        "daemon({ commitPollMs: 60_000, readyWaitMs: 5000 });",
        "new Daemon({ commitPollMs: 20 });",
        'standing({ commitPollMs: 600_000, readyMs: 2_000, world: "built" });',
        "const SLOW = { commitPollMs: 3_000 };",
        "daemon(SLOW);",
        "const BASE = { readyWaitMs: 50 };",
        'daemon({ ...BASE, worktreesRoot: "/w" });',
        "const readyWaitMs = 70;",
        "daemon({ readyWaitMs });",
        "timesOf({ budgetMs: 5_000, longestMs: 4_000 });",
        "const loose = { commitPollMs: 9 };",
        "daemon({ pollms: 5, adapter: { delayMs: 40 } });",
        "export { loose };",
        "polled({ pollMs: 60_000 });",
        "polled({}, 900);",
        'daemon({ "readyWaitMs": 30, pollMsCap: 3 });',
        "daemon({ commitPollMs: 1 } as DaemonOptions);",
        "either({ commitPollMs: 8 });",
        "daemon(QUICK);",
        "",
      ].join("\n"),
    };
    expect(listed(texts, "option")).toEqual([
      "option\tapps/desktop/test/daemon-run.ts:7\treadyMs = 500",
      "option\tapps/desktop/test/daemon-run.ts:7\tcommitPollMs: options.pollMs ?? 20",
      "option\tapps/desktop/test/daemon-run.ts:9\treadyWaitMs: 10",
      "option\tapps/desktop/test/o.test.ts:3\tcommitPollMs: 60_000",
      "option\tapps/desktop/test/o.test.ts:3\treadyWaitMs: 5000",
      "option\tapps/desktop/test/o.test.ts:4\tcommitPollMs: 20",
      "option\tapps/desktop/test/o.test.ts:5\tcommitPollMs: 600_000",
      "option\tapps/desktop/test/o.test.ts:6\tcommitPollMs: 3_000",
      "option\tapps/desktop/test/o.test.ts:8\treadyWaitMs: 50",
      "option\tapps/desktop/test/o.test.ts:11\treadyWaitMs",
      "option\tapps/desktop/test/o.test.ts:14\tdelayMs: 40",
      "option\tapps/desktop/test/o.test.ts:16\tpollMs: 60_000",
      "option\tapps/desktop/test/o.test.ts:17\t900",
      'option\tapps/desktop/test/o.test.ts:18\t"readyWaitMs": 30',
      "option\tapps/desktop/test/o.test.ts:19\tcommitPollMs: 1",
      "option\tapps/desktop/test/o.test.ts:20\tcommitPollMs: 8",
    ]);
  });

  it("lists as `job` each `timeout-minutes` of the workflow, and no such line of a file of code", () => {
    const workflow = ["jobs:", "  unit:", "    timeout-minutes: 30", "    steps:", "      - name: install", "        timeout-minutes: 10", ""].join("\n");
    const code = ["const workflow = `", "timeout-minutes: 5", "`;", ""].join("\n");
    expect(listed({ ".github/workflows/check.yml": workflow, "apps/desktop/test/j.test.ts": code })).toEqual(["job\t.github/workflows/check.yml:3\ttimeout-minutes: 30", "job\t.github/workflows/check.yml:6\ttimeout-minutes: 10"]);
  });

  it("prints each place once for each kind it is, sorted by path, then by line, then by column, then by the order of the kinds", () => {
    const texts = {
      "apps/desktop/test/waits.ts": WAITS,
      "apps/desktop/test/z.test.ts": [
        'import { it } from "vitest";',
        'import { within } from "./waits";',
        "export const wait = (find: () => unknown, timeoutMs = 5_000) => within(find, { ms: timeoutMs });",
        'it("a", () => undefined, 600); it("b", () => undefined, 500);',
        'const t = Date.now(); it("c", () => undefined, 700);',
        "",
      ].join("\n"),
    };
    expect(listed(texts)).toEqual([
      "figure\tapps/desktop/test/waits.ts:1\tSTATE_MS = 30_000",
      "wait\tapps/desktop/test/waits.ts:2\tms = STATE_MS",
      "wait\tapps/desktop/test/waits.ts:3\tms = STATE_MS",
      "wait\tapps/desktop/test/z.test.ts:3\ttimeoutMs = 5_000",
      "figure\tapps/desktop/test/z.test.ts:3\ttimeoutMs = 5_000",
      "limit\tapps/desktop/test/z.test.ts:4\t600",
      "limit\tapps/desktop/test/z.test.ts:4\t500",
      'clock\tapps/desktop/test/z.test.ts:5\tconst t = Date.now(); it("c", () => undefined, 700);',
      "limit\tapps/desktop/test/z.test.ts:5\t700",
    ]);
  });
});

describe("the command", () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  /** A folder holding `files`, each by its path from the folder, with a configuration of the language that reads no library. */
  function tree(files: Record<string, string>): string {
    const top = mkdtempSync(join(tmpdir(), "owlery-limits-"));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    for (const [path, text] of Object.entries({ "apps/desktop/tsconfig.json": '{ "compilerOptions": { "allowJs": true, "noLib": true, "types": [] } }\n', ...files })) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), text);
    }
    return top;
  }

  /** What `main` printed over `top`, and its exit code. */
  function ran(top: string): { code: number; out: string; err: string } {
    let out = "";
    let err = "";
    const code = main(
      top,
      (text: string) => void (out += text),
      (text: string) => void (err += text),
    );
    return { code, out, err };
  }

  const FILES = {
    "apps/desktop/test/a.test.ts": 'import { it } from "vitest";\nit("a", () => undefined, 500);\n',
    "apps/desktop/test/fixtures/stand-in.mjs": "export const STAND_IN_MS = 400;\n",
    "apps/desktop/scripts/s.mjs": "export const RETRY_MS = 20;\n",
    "apps/desktop/src/main.ts": "export const MAIN_MS = 10;\n",
    "apps/desktop/vitest.config.mts": "export default { test: { testTimeout: 60_000 } };\n",
    ".github/workflows/check.yml": "jobs:\n  app:\n    timeout-minutes: 30\n",
  };

  it("reads the suite's folders outside `fixtures/`, its configuration and the workflow, prints a line for each place, and exits 0", () => {
    expect(ran(tree(FILES))).toEqual({
      code: 0,
      out: [
        "job\t.github/workflows/check.yml:3\ttimeout-minutes: 30\n",
        "figure\tapps/desktop/scripts/s.mjs:1\tRETRY_MS = 20\n",
        "limit\tapps/desktop/test/a.test.ts:2\t500\n",
        "limit\tapps/desktop/vitest.config.mts:1\ttestTimeout: 60_000\n",
      ].join(""),
      err: "",
    });
  });

  it("lists no option whose place stands under `apps/desktop/src`, which the command does not read, where a case hands a variable of that folder", () => {
    const top = tree({
      ...FILES,
      "apps/desktop/src/daemon.ts": "export interface Options { commitPollMs?: number }\nexport const DEFAULTS = { commitPollMs: 5 };\nexport function start(options: Options) { return options; }\n",
      "apps/desktop/test/o.test.ts": 'import { DEFAULTS, start } from "../src/daemon";\nstart(DEFAULTS);\nstart({ commitPollMs: 7 });\n',
    });
    const { code, out } = ran(top);
    expect({ code, options: out.split("\n").filter((line) => line.startsWith("option\t")) }).toEqual({ code: 0, options: ["option\tapps/desktop/test/o.test.ts:3\tcommitPollMs: 7"] });
  });

  it("names on its error stream each file whose parse gives a syntax error, still prints the places of the others, and exits 1", () => {
    const { code, out, err } = ran(tree({ ...FILES, "apps/desktop/test/broken.ts": "const = ;\n" }));
    expect({ code, err }).toEqual({ code: 1, err: "apps/desktop/test/broken.ts does not parse, so its places are not listed.\n" });
    expect(out).toContain("limit\tapps/desktop/test/a.test.ts:2\t500\n");
  });

  it("names a file it cannot read, or a configuration of the language it cannot read, on its error stream, prints nothing, and exits 2", () => {
    const { ".github/workflows/check.yml": _workflow, ...rest } = FILES;
    const top = tree(rest);
    expect(ran(top)).toEqual({ code: 2, out: "", err: `The files of the limits could not be read: ENOENT: no such file or directory, stat '${join(top, ".github/workflows/check.yml")}'\n` });
    const unconfigured = tree(FILES);
    rmSync(join(unconfigured, "apps/desktop/tsconfig.json"));
    expect(ran(unconfigured)).toEqual({ code: 2, out: "", err: `The files of the limits could not be read: Cannot read file '${join(unconfigured, "apps/desktop/tsconfig.json")}'.\n` });
  });
});
