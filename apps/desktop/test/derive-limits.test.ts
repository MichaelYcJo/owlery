// layer: logic
// The command `apps/desktop/scripts/derive-limits.mjs`, which derives the
// suite's figures from records of measured runs (H7 of issue #1142): the room,
// the bound for a state, each layer's case limit and hook limit, the figure of
// each case, hook and wait that names a limit of its own, and each failure of
// a run read as a hang or a slow run. Each case writes records of its own, in
// the shape `apps/desktop/scripts/case-times.mjs` writes, and test files of
// its own under a top of its own, and runs `main` over them. The run over the
// records of real runs is the command's own, from the repository's top, and
// no case here reads them.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { main } from "../scripts/derive-limits.mjs";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A case of a record: its file, its full name with no file, its body's time, its limit and how it ended. */
function kase(name: string, ms: number | null, { file = "test/a.test.ts", limitMs = 60_000, state = "passed" } = {}) {
  return { file, name, ms, limitMs, state };
}

/** A run of a hook of a record. */
function hook(ms: number | null, { file = "test/a.test.ts", at = null as string | null, kind = "beforeAll", order = 0, state = "passed" } = {}) {
  return { file, of: at, at, kind, order, ms, state };
}

/** The calls of a wait at one site of a record, the longest of which took `longestMs` for its state to come. */
function wait(site: string, longestMs: number | null, { kind = "until", boundMs = null as number | null } = {}) {
  return { site, kind, boundMs, calls: 1, longestMs, ranOut: 0, pending: 0 };
}

/** A record of a run, as `case-times.mjs` writes it. */
function record({ cases = [] as unknown[], hooks = [] as unknown[], waits = [] as unknown[] }) {
  return { ended: "passed", loadAtStart: 2.5, loadAtEnd: 3.5, cases, hooks, waits, readings: [] };
}

/** The test files of the cases, by their path from `apps/desktop`: a file of the layer `logic` whose hooks name limits of their own at the file and in a suite, one of `process`, one of `daemon`, one whose first line names no layer, and the files and modules of the cases of the hooks a module registers, each named where it stands. */
const SOURCES = {
  "test/a.test.ts": [
    "// layer: logic",
    'import { beforeAll, describe, it } from "vitest";',
    "beforeAll(() => undefined, 30_000);",
    'describe("group", () => {',
    "  beforeAll(() => undefined, 90_000);",
    "  beforeAll(() => undefined);",
    '  it("one", () => undefined);',
    "});",
    "",
  ].join("\n"),
  "test/b.test.ts": ["// layer: process", 'import { it } from "vitest";', ""].join("\n"),
  "test/d.test.ts": ["// layer: daemon", 'import { beforeAll } from "vitest";', "beforeAll(() => undefined);", ""].join("\n"),
  "test/c.test.ts": ['import { it } from "vitest";', ""].join("\n"),
  // A file of the layer `app` that loads, in this order, a module outside `test/`, two modules for their types alone, which
  // load nothing, a module that names its hook functions by names of its own, loads another module and registers a hook
  // with a limit of its own as it loads, and that other module again.
  "test/e.test.ts": ["// layer: app", 'import { beforeAll } from "vitest";', 'import "../src/outside";', 'import type { Shared } from "./typed";', 'import { type Other } from "./typed-too";', 'import { shared } from "./loaded";', 'import "./loaded-too";', "beforeAll(() => undefined);", ""].join("\n"),
  "test/loaded.ts": ['import { beforeAll as before } from "vitest";', 'import "./loaded-too";', "before(() => undefined, 120_000);", "export const shared = 1;", ""].join("\n"),
  "test/loaded-too.ts": ['import { beforeAll } from "vitest";', "beforeAll(() => undefined);", ""].join("\n"),
  "test/typed.ts": ['import { beforeAll } from "vitest";', "beforeAll(() => undefined, 90_000);", "export type Shared = number;", ""].join("\n"),
  "src/outside.ts": ['import { beforeAll } from "vitest";', "beforeAll(() => undefined, 60_000);", ""].join("\n"),
  "test/typed-too.ts": ['import { beforeAll } from "vitest";', "beforeAll(() => undefined, 90_000);", "export type Other = number;", ""].join("\n"),
  // A file of the layer `app` that calls in its suite, by a name of its own, a function of a module. The function registers
  // a hook with a limit of its own, calls a function of its module and one it declares, each of which registers another,
  // and registers one in a suite inside a suite it opens. The module declares a function it never calls, and the file
  // imports a module the tree does not hold.
  "test/f.test.ts": ["// layer: app", 'import { beforeAll, describe, it } from "vitest";', 'import "./absent";', 'import { startApp as start } from "./started";', 'describe("menus", () => {', "  start();", "  beforeAll(() => undefined);", '  it("one", () => undefined);', "});", ""].join("\n"),
  "test/started.ts": [
    'import { afterAll, afterEach, beforeAll, beforeEach, describe } from "vitest";',
    "export function startApp(): void {",
    "  beforeAll(() => undefined, 120_000);",
    "  stop();",
    "  function more(): void {",
    "    afterEach(() => undefined, 9_000);",
    "  }",
    "  more();",
    '  describe("inner", () => {',
    '    describe("deeper", () => {',
    "      beforeEach(() => undefined, 8_000);",
    "    });",
    "  });",
    "}",
    "const stop = (): void => {",
    "  afterAll(() => undefined, 30_000);",
    "};",
    "function unused(): void {",
    "  beforeAll(() => undefined, 5_000);",
    "}",
    "",
  ].join("\n"),
  // A file of the layer `app` whose suites register hooks the command cannot count where they are written: one by a
  // function a module's function hands back, some by a function the file calls in a loop, one under a condition, some by
  // two functions that call each other, each called from a suite, and some in loops of hooks of either kind of limit. It
  // calls one of those functions in a suite of `describe.each`, which the command does not read even where each of its
  // suites takes the name the source writes, and at its top a function that opens a suite.
  "test/g.test.ts": [
    "// layer: app",
    'import { beforeAll, describe, it } from "vitest";',
    'import { handed, opens, ping, pong } from "./handed";',
    "const go = handed();",
    "opens();",
    "function limited(limit: number): void {",
    "  beforeAll(() => undefined, limit);",
    "}",
    'describe("late", () => {',
    "  go();",
    '  it("one", () => undefined);',
    "});",
    'describe("twice", () => {',
    "  beforeAll(() => undefined);",
    "  for (const limit of [5_000, 6_000]) limited(limit);",
    "  beforeAll(() => undefined);",
    '  it("one", () => undefined);',
    "});",
    'describe("maybe", () => {',
    "  if (process.env.OWLERY_NEVER !== undefined) beforeAll(() => undefined, 7_000);",
    "  beforeAll(() => undefined);",
    '  it("one", () => undefined);',
    "});",
    'describe.each([5_000])("each", (limit) => {',
    "  limited(limit);",
    '  it("one", () => undefined);',
    "});",
    'describe("ping", () => {',
    "  ping(1);",
    '  it("one", () => undefined);',
    "});",
    'describe("pong", () => {',
    "  pong(1);",
    "  beforeAll(() => undefined);",
    '  it("one", () => undefined);',
    "});",
    'describe("count", () => {',
    "  for (const limit of [5_000, 6_000]) limited(limit);",
    '  for (const name of ["one"]) beforeAll(() => undefined);',
    "  beforeAll(() => undefined, 6_000);",
    '  it("one", () => undefined);',
    "});",
    "",
  ].join("\n"),
  "test/handed.ts": [
    'import { beforeAll, describe } from "vitest";',
    "export function handed(): () => void {",
    "  return () => beforeAll(() => undefined, 120_000);",
    "}",
    "export function opens(): void {",
    '  describe("opened", () => {',
    "    beforeAll(() => undefined, 7_000);",
    "  });",
    "}",
    "export function ping(depth: number): void {",
    "  if (depth > 0) pong(depth - 1);",
    "}",
    "export function pong(depth: number): void {",
    "  beforeAll(() => undefined, 5_000);",
    "  ping(depth);",
    "}",
    "",
  ].join("\n"),
};

/** A folder holding the test files of `SOURCES` under `apps/desktop`, and each record of `records` as a file by its name. */
function tree(records: Record<string, unknown>): string {
  const top = mkdtempSync(join(tmpdir(), "owlery-derive-limits-"));
  cleanups.push(() => rmSync(top, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(SOURCES)) {
    mkdirSync(dirname(join(top, "apps/desktop", path)), { recursive: true });
    writeFileSync(join(top, "apps/desktop", path), text);
  }
  for (const [name, written] of Object.entries(records)) writeFileSync(join(top, name), typeof written === "string" ? written : JSON.stringify(written));
  return top;
}

/** What `main` printed for `args` over `top`, as lines, and its exit code. */
function ran(top: string, args: string[]): { code: number; lines: string[]; err: string } {
  let out = "";
  let err = "";
  const code = main(
    args,
    top,
    (text: string) => void (out += text),
    (text: string) => void (err += text),
  );
  return { code, lines: out.split("\n").filter((line) => line !== ""), err };
}

/** The lines of `lines` that open with one of `openings`. */
const opening = (lines: string[], ...openings: string[]): string[] => lines.filter((line) => openings.some((each) => line.startsWith(`${each}\t`)));

/** Three runs on the Mac in which the case `group > one` took 1000, 1000 and 2000 ms, which give a room of 2. */
const ROOM_OF_TWO = [1000, 1000, 2000].map((ms) => kase("group > one", ms));

describe("the figures the command derives", () => {
  it("prints as `ROOM` the largest ratio of one member's longest time to its median on one machine, over the members whose median is a second or more, rounded up to hundredths, with the member and the machine that gave it, and leaves out each time of a file in a run where that file failed a case", () => {
    const top = tree({
      "m1.json": record({ cases: [kase("group > one", 1000), kase("group > two", 100)] }),
      "m2.json": record({ cases: [kase("group > one", 1000), kase("group > two", 500)] }),
      "m3.json": record({ cases: [kase("group > one", 3000), kase("group > two", 5000)] }),
      "m4.json": record({ cases: [kase("group > one", 9000), kase("group > broken", 100, { state: "failed" })] }),
      "h1.json": record({ cases: [kase("group > one", 2000), kase("group > three", 1000)] }),
      "h2.json": record({ cases: [kase("group > one", 2000), kase("group > three", 2000)] }),
      "h3.json": record({ cases: [kase("group > three", 4000)] }),
      "h4.json": record({ cases: [kase("group > three", 13_000)] }),
    });
    const machines = ["mac=m1.json", "mac=m2.json", "mac=m3.json", "mac=m4.json"];
    const { code, lines } = ran(top, machines.map((arg) => arg.replace("=", `=${top}/`)));
    expect(code).toBe(0);
    expect(opening(lines, "ROOM")).toEqual(["ROOM\t3.00\tcase test/a.test.ts > group > one\tmac\tlongest 3000 ms, median 1000 ms, 3 runs"]);
    // Over four runs the median is the mean of the middle two, 3000 ms, and 13000 / 3000 rounds up to 4.34.
    const hosted = ["hosted=h1.json", "hosted=h2.json", "hosted=h3.json", "hosted=h4.json"];
    expect(opening(ran(top, [...machines, ...hosted].map((arg) => arg.replace("=", `=${top}/`))).lines, "ROOM")).toEqual(["ROOM\t4.34\tcase test/a.test.ts > group > three\thosted\tlongest 13000 ms, median 3000 ms, 4 runs"]);
  });

  it("prints as `STATE_MS` the longest time a wait under the bound for a state took, times the room, with its site, where a wait that takes the bound or names the bound the runs took is under it; prints the figure of each wait that names a bound of its own, and none for a wait none of whose calls came; and takes no time of a wait in a run where a file failed, unless its site stands in a test file of that run that failed nothing", () => {
    const top = tree({
      "m1.json": record({ cases: [ROOM_OF_TWO[0]], waits: [wait("test/a.test.ts:10", 1200), wait("test/helper.ts:5", 1500, { kind: "within", boundMs: 30_000 }), wait("test/a.test.ts:12", 4000, { boundMs: 45_000 }), wait("test/a.test.ts:14", null, { boundMs: 50_000 })] }),
      "m2.json": record({ cases: [ROOM_OF_TWO[1]], waits: [wait("test/a.test.ts:10", 800)] }),
      "m3.json": record({ cases: [ROOM_OF_TWO[2]], waits: [wait("test/a.test.ts:10", 1000), wait("test/a.test.ts:20", null)] }),
      "m4.json": record({ cases: [kase("group > one", 1000), kase("broken", 50, { file: "test/b.test.ts", state: "failed" })], waits: [wait("test/helper.ts:5", 9000, { kind: "within", boundMs: 30_000 }), wait("test/b.test.ts:3", 7000), wait("test/a.test.ts:10", 1100)] }),
    });
    const args = ["m1.json", "m2.json", "m3.json", "m4.json"].map((name) => `mac=${join(top, name)}`);
    const { code, lines } = ran(top, args);
    expect(code).toBe(0);
    expect(opening(lines, "ROOM", "STATE_MS", "own")).toEqual([
      "ROOM\t2.00\tcase test/a.test.ts > group > one\tmac\tlongest 2000 ms, median 1000 ms, 4 runs",
      "STATE_MS\t3000\twait test/helper.ts:5 within under 30000 ms\tmac\tlongest 1500 ms",
      "own\t8000\twait test/a.test.ts:12 until under 45000 ms\tmac\tlongest 4000 ms",
    ]);
    expect(opening(ran(top, ["--state-ms=45000", ...args]).lines, "STATE_MS", "own")).toEqual([
      "STATE_MS\t8000\twait test/a.test.ts:12 until under 45000 ms\tmac\tlongest 4000 ms",
      "own\t3000\twait test/helper.ts:5 within under 30000 ms\tmac\tlongest 1500 ms",
    ]);
  });

  it("prints for each layer, read from its file's first line, its case limit and its hook limit: the longest time a case or a hook under the layer's limit took, times the room, plus the bound for a state; prints the figure of each case and each hook that names a limit of its own, a case by its record's limit against the limit most cases of its layer had, the smaller where two are as many, and a hook by its file's source, whose hooks follow the setup files'; and names each file whose first line names no layer", () => {
    const runs = [0, 1, 2].map((index) =>
      record({
        cases: [ROOM_OF_TWO[index], kase("group > two", 100), kase("group > slow", 10_000, { limitMs: 120_000 }), kase("fast", 300, { file: "test/b.test.ts" }), kase("short", 100, { file: "test/b.test.ts", limitMs: 30_000 }), kase("unlayered", 50_000, { file: "test/c.test.ts" })],
        hooks: [hook(5, { order: 1 }), hook(700, { order: 2 }), hook(5000, { at: "group", order: 0 }), hook(400, { at: "group", order: 1 })],
        waits: [wait("test/a.test.ts:10", 1000)],
      }),
    );
    const top = tree({ "m1.json": runs[0], "m2.json": runs[1], "m3.json": runs[2] });
    const { code, lines } = ran(
      top,
      ["m1.json", "m2.json", "m3.json"].map((name) => `mac=${join(top, name)}`),
    );
    expect(code).toBe(0);
    expect(opening(lines, "STATE_MS", "CASE_MS", "HOOK_MS", "own", "no layer")).toEqual([
      "STATE_MS\t2000\twait test/a.test.ts:10 until under the state bound\tmac\tlongest 1000 ms",
      "CASE_MS\tlogic\t6000\tcase test/a.test.ts > group > one\tmac\tlongest 2000 ms",
      "CASE_MS\tprocess\t2200\tcase test/b.test.ts > short\tmac\tlongest 100 ms",
      "CASE_MS\tdaemon\t2000\tnone",
      "CASE_MS\tpty\t2000\tnone",
      "CASE_MS\tapp\t2000\tnone",
      "HOOK_MS\tlogic\t2800\thook test/a.test.ts > group beforeAll 1\tmac\tlongest 400 ms",
      "HOOK_MS\tprocess\t2000\tnone",
      "HOOK_MS\tdaemon\t2000\tnone",
      "HOOK_MS\tpty\t2000\tnone",
      "HOOK_MS\tapp\t2000\tnone",
      "own\t22000\tcase test/a.test.ts > group > slow\tmac\tlongest 10000 ms, limit 120000 ms",
      "own\t2600\tcase test/b.test.ts > fast\tmac\tlongest 300 ms, limit 60000 ms",
      "own\t12000\thook test/a.test.ts > group beforeAll 0\tmac\tlongest 5000 ms",
      "own\t3400\thook test/a.test.ts > the file beforeAll 2\tmac\tlongest 700 ms",
      "no layer\ttest/c.test.ts",
    ]);
  });

  it("reads each case or hook a run failed or cut as a hang where it passed in each other run of its machine that it did not fail, one at least, within the time it ran, divided by the room, and enters it in no figure; reads it otherwise as a slow run, whose member's figure is no less than that time, times the room; and enters nothing of a case a run skipped, nor a figure of a member no run gave a time", () => {
    const at = (name: string, ms: number | null, state = "passed") => kase(name, ms, { file: "test/b.test.ts", state });
    const top = tree({
      "m1.json": record({ cases: [ROOM_OF_TWO[0], at("flaky", 300), at("slowish", 8000), at("never ran", null, "skipped")], hooks: [hook(200, { file: "test/d.test.ts" })] }),
      "m2.json": record({ cases: [ROOM_OF_TWO[1], at("flaky", 400), at("slowish", 9000)], hooks: [hook(300, { file: "test/d.test.ts" })] }),
      "m3.json": record({ cases: [ROOM_OF_TWO[2], at("flaky", 30_000, "failed"), at("slowish", 9500)], hooks: [hook(10_000, { file: "test/d.test.ts", state: "cut" }), hook(90_000, { file: "test/b.test.ts" })] }),
      "m4.json": record({ cases: [at("alone", 70_000, "cut"), at("flaky", 31_000, "failed"), at("unclocked", null, "cut")], hooks: [hook(50, { file: "test/d.test.ts", kind: "afterAll", state: "failed" })] }),
      "h1.json": record({ cases: [at("slowish", 60_000, "cut")] }),
      "h2.json": record({ cases: [at("slowish", 50_000)] }),
    });
    const path = (name: string): string => join(top, name);
    const { code, lines } = ran(top, [...["m1.json", "m2.json", "m3.json", "m4.json"].map((name) => `mac=${path(name)}`), `hosted=${path("h1.json")}`, `hosted=${path("h2.json")}`]);
    expect(code).toBe(0);
    expect(opening(lines, "hang", "slow", "CASE_MS", "HOOK_MS", "own").filter((line) => !line.endsWith("\tnone"))).toEqual([
      "CASE_MS\tlogic\t4000\tcase test/a.test.ts > group > one\tmac\tlongest 2000 ms",
      "CASE_MS\tprocess\t140000\tcase test/b.test.ts > alone\tmac\tno less than 140000 ms for its slow run in " + `mac=${path("m4.json")}`,
      "HOOK_MS\tdaemon\t600\thook test/d.test.ts > the file beforeAll 0\tmac\tlongest 300 ms",
      `hang\tcase test/b.test.ts > flaky\tmac=${path("m3.json")}\t30000 ms, and in each of 2 other runs it passed within 15000 ms: 400 ms at most`,
      `hang\thook test/d.test.ts > the file beforeAll 0\tmac=${path("m3.json")}\t10000 ms, and in each of 2 other runs it passed within 5000 ms: 300 ms at most`,
      `slow\tcase test/b.test.ts > alone\tmac=${path("m4.json")}\t70000 ms, and it passed in no other run of its machine`,
      `hang\tcase test/b.test.ts > flaky\tmac=${path("m4.json")}\t31000 ms, and in each of 2 other runs it passed within 15500 ms: 400 ms at most`,
      `slow\tcase test/b.test.ts > unclocked\tmac=${path("m4.json")}\t60000 ms, and it passed in no other run of its machine`,
      `slow\thook test/d.test.ts > the file afterAll 0\tmac=${path("m4.json")}\t50 ms, and it passed in no other run of its machine`,
      `slow\tcase test/b.test.ts > slowish\thosted=${path("h1.json")}\t60000 ms, and in 1 other run it passed in more than 30000 ms`,
    ]);
    expect(lines.join("\n")).not.toContain("never ran");
  });
});

/** What `main` printed over three runs on the Mac, each holding a case of `ROOM_OF_TWO` and `hooks`, the third `last` where given, as its lines of a hook's figure, of a hook's own and of a hook it cannot place, those of a layer no member gave left out. */
function hookLines(hooks: unknown[], last = hooks): string[] {
  const top = tree({ "m1.json": record({ cases: [ROOM_OF_TWO[0]], hooks }), "m2.json": record({ cases: [ROOM_OF_TWO[1]], hooks }), "m3.json": record({ cases: [ROOM_OF_TWO[2]], hooks: last }) });
  const { code, lines } = ran(
    top,
    ["m1.json", "m2.json", "m3.json"].map((name) => `mac=${join(top, name)}`),
  );
  expect(code).toBe(0);
  return opening(lines, "HOOK_MS", "own", "unplaced").filter((line) => !(line.startsWith("HOOK_MS\t") && line.endsWith("\tnone")));
}

describe("the hooks a module under `apps/desktop/test` registers", () => {
  it("reads a hook a module the file imports registers as it loads under the limit that hook names, after the setup files' hooks and in the order the modules load, each module once, none a file imports for its types alone, and none of a module the tree does not hold", () => {
    const at = (order: number, ms: number) => hook(ms, { file: "test/e.test.ts", order });
    expect(hookLines([at(0, 50), at(1, 400), at(2, 36_000), at(3, 100)])).toEqual([
      "HOOK_MS\tapp\t800\thook test/e.test.ts > the file beforeAll 1\tmac\tlongest 400 ms",
      "own\t72000\thook test/e.test.ts > the file beforeAll 2\tmac\tlongest 36000 ms",
    ]);
  });

  it("reads a hook a function of a module registers, where the file calls that function in a suite, in that suite in the call's place, or in the suites the function opens there, under the limit that hook names, with the hooks of the functions that function calls, and none a function registers that nothing calls", () => {
    const at = (ms: number, { at = "menus" as string | null, kind = "beforeAll", order = 0 } = {}) => hook(ms, { file: "test/f.test.ts", at, kind, order });
    expect(hookLines([at(50, { at: null }), at(40, { at: null, kind: "afterAll" }), at(36_039), at(200, { order: 1 }), at(25_000, { kind: "afterAll" }), at(700, { kind: "afterEach" }), at(600, { at: "menus > inner > deeper", kind: "beforeEach" })])).toEqual([
      "HOOK_MS\tapp\t400\thook test/f.test.ts > menus beforeAll 1\tmac\tlongest 200 ms",
      "own\t1200\thook test/f.test.ts > menus > inner > deeper beforeEach 0\tmac\tlongest 600 ms",
      "own\t50000\thook test/f.test.ts > menus afterAll 0\tmac\tlongest 25000 ms",
      "own\t1400\thook test/f.test.ts > menus afterEach 0\tmac\tlongest 700 ms",
      "own\t72078\thook test/f.test.ts > menus beforeAll 0\tmac\tlongest 36039 ms",
    ]);
  });

  it("names as unplaced, in no layer's figure, each hook it cannot place in a run: one the sources register nowhere it can count, one of a file with no source, and one where hooks of more than one limit stand in a count it cannot know, as those of a loop, a condition, functions that call each other, or a function handed back; and places from either end the hooks around such a count", () => {
    const at = (suite: string | null, order: number, ms: number) => hook(ms, { file: "test/g.test.ts", at: suite, order });
    const hooks = [at(null, 0, 50), at("late", 0, 36_000), at("twice", 0, 300), at("twice", 1, 4000), at("twice", 2, 4100), at("twice", 3, 350), at("maybe", 0, 450), at("ping", 0, 4200), at("pong", 0, 4300), at("pong", 1, 4400), at("pong", 2, 320), at("count", 0, 100), at("count", 1, 110), at("count", 2, 120), at("each", 0, 140), at("opened", 0, 3000)];
    // The third run's loop of the suite `count` registered one hook more, and a hook of a file the tree does not hold was cut in each run.
    const cut = hook(9000, { file: "test/z.test.ts", at: "gone", state: "cut" });
    expect(hookLines([...hooks, cut], [...hooks, at("count", 3, 130), cut])).toEqual([
      "HOOK_MS\tapp\t900\thook test/g.test.ts > maybe beforeAll 0\tmac\tlongest 450 ms",
      "own\t260\thook test/g.test.ts > count beforeAll 3\tmac\tlongest 130 ms",
      "own\t6000\thook test/g.test.ts > opened beforeAll 0\tmac\tlongest 3000 ms",
      "own\t8400\thook test/g.test.ts > ping beforeAll 0\tmac\tlongest 4200 ms",
      "own\t8600\thook test/g.test.ts > pong beforeAll 0\tmac\tlongest 4300 ms",
      "own\t8800\thook test/g.test.ts > pong beforeAll 1\tmac\tlongest 4400 ms",
      "own\t8000\thook test/g.test.ts > twice beforeAll 1\tmac\tlongest 4000 ms",
      "own\t8200\thook test/g.test.ts > twice beforeAll 2\tmac\tlongest 4100 ms",
      "unplaced\thook test/g.test.ts > count beforeAll 0\tmac\tlongest 100 ms",
      "unplaced\thook test/g.test.ts > count beforeAll 1\tmac\tlongest 110 ms",
      "unplaced\thook test/g.test.ts > count beforeAll 2\tmac\tlongest 120 ms",
      "unplaced\thook test/g.test.ts > each beforeAll 0\tmac\tlongest 140 ms",
      "unplaced\thook test/g.test.ts > late beforeAll 0\tmac\tlongest 36000 ms",
      "unplaced\thook test/g.test.ts > the file beforeAll 0\tmac\tlongest 50 ms",
      "unplaced\thook test/z.test.ts > gone beforeAll 0\tnone",
    ]);
  });
});

describe("the command", () => {
  it("names on its error stream each record it cannot read and each argument that names no machine, prints nothing, and exits 1", () => {
    const top = tree({ "good.json": record({ cases: ROOM_OF_TWO }), "broken.json": "{ not json", "shapeless.json": { cases: "none" } });
    const { code, lines, err } = ran(top, [`mac=${join(top, "good.json")}`, `mac=${join(top, "missing.json")}`, `hosted=${join(top, "broken.json")}`, `mac=${join(top, "shapeless.json")}`, "linux=x.json", "--state-ms=soon"]);
    expect({ code, lines }).toEqual({ code: 1, lines: [] });
    expect(err.split("\n").filter((line) => line !== "")).toEqual([
      `${join(top, "missing.json")} could not be read: ENOENT: no such file or directory, open '${join(top, "missing.json")}'`,
      `${join(top, "broken.json")} could not be read: it holds no JSON`,
      `${join(top, "shapeless.json")} could not be read: it holds no lists \`cases\`, \`hooks\` and \`waits\` of a record of times`,
      "linux=x.json names no machine: each record is given as mac=<file> or hosted=<file>",
      "--state-ms=soon names no bound: it is given as --state-ms=<milliseconds>",
    ]);
  });

  it("names on its error stream a call that gives no record, and exits 1", () => {
    const { code, lines, err } = ran(tree({}), []);
    expect({ code, lines, err }).toEqual({ code: 1, lines: [], err: "Name each record of a measured run as mac=<file> or hosted=<file>.\n" });
  });
});
