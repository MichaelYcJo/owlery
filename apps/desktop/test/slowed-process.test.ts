// layer: process
// The case's own process slowed for a run of the layers `process`, `daemon`
// and `pty` (`slowed-process.ts`; issue #977). The cases run the
// configuration's own projects, through `vitest.config.mts#projectsOf`, over
// a folder holding a fixture file of each of the five layers, in a vitest of
// their own: once with `OWLERY_TEST_SLOW=1`, once without it and once with
// another value. The `app` project runs with no global setup, since its setup
// builds the app and no fixture case starts it. Each fixture file's first
// case reads its own process for 600 ms at least, and in a slowed process
// until its blocks have come: the mark the slowing leaves, each gap between
// timers of 1 ms it awaits, and the CPU its process used. Its second case
// reads the same process under Vitest's fake timers: the blocks that came in
// a span of real time that lasts until they have come, the fake timers that
// stand, and the real time an advance of the fake clock took. Each writes
// what it read to a file of the run.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LAYERS } from "../scripts/layers.mjs";
import { ownPath } from "./own-repository";
import { recordReading } from "./recorded-times";
import { SLOWED_MARK, SLOWED_PROCESS, slowedProcessOf, type SlowedMark } from "./slowed-process";

const APP_DIR = join(__dirname, "..");
const VITEST = join(APP_DIR, "node_modules", "vitest", "vitest.mjs");

/** How long each fixture case reads its own process, in milliseconds. */
const WINDOW_MS = 600;

/** A gap between two timers of 1 ms at least this long holds a block; a process that runs as it should gives none near it. */
const BLOCK_GAP_MS = 15;

/** How long a fixture case reads a slowed process at least, in milliseconds, and the most it reads it for while it waits for the blocks below. */
const READ_CAP_MS = 2_500;

/** How many blocks a slowed fixture case waits for, in each of its two cases, before it stops reading. A slowing on real time gives them within a second on any machine; a slowing scheduled on the fake clock gives about one and never gives more while the clock stands. */
const BLOCKS_WANTED = { real: 5, faked: 3 } as const;

/** How long the fixture's case under fake timers waits for real timers at least, in milliseconds. */
const FAKED = { windowMs: 400 } as const;

/** What a fixture case of a layer read of its own process. */
type Seen = { layer: string; markedAtStart: boolean; again: boolean | null; mark: SlowedMark | null; wall: number; cpuMs: number; gaps: number[] };

/** What the fixture's case under fake timers read: the blocks in its span of real time, and the fake timers that stood after it. */
type Faked = { blocks: number; timers: number };

/** Each run's name, and the value of `OWLERY_TEST_SLOW` it is given, or undefined for none. */
const RUNS = { slowed: "1", absent: undefined, other: "true" } as const;
type Run = keyof typeof RUNS;

const folders: string[] = [];
afterAll(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** The fixture file of `layer`: its first case writes what it read of its own process to `<SLOWED_OUT>/<layer>.json`, and its second what it read under fake timers to `<SLOWED_OUT>/<layer>-faked.json`. */
function fixture(layer: string): string {
  return [
    `// layer: ${layer}`,
    'import { writeFileSync } from "node:fs";',
    'import { join } from "node:path";',
    'import { it, vi } from "vitest";',
    `const MARK = Symbol.for(${JSON.stringify(SLOWED_MARK.description)});`,
    "const markOf = () => (globalThis as Record<symbol, unknown>)[MARK] ?? null;",
    "// The real timer and clock, taken before any case fakes them.",
    "const realTimeout = setTimeout;",
    "const realNow = performance.now.bind(performance);",
    'it("reads its own process", async () => {',
    "  const held = markOf();",
    "  const markedAtStart = held !== null;",
    "  // A process already slowed gives the mark it holds again and starts no second slowing. The module slows the process it loads in, so only a slowed process loads it here.",
    `  const again = markedAtStart ? (await import(${JSON.stringify(join(__dirname, "slowed-process.ts"))})).slowProcess({ blockMs: 30, runMs: 10 }) === held && markOf() === held : null;`,
    "  const cpu = process.cpuUsage();",
    "  const start = performance.now();",
    "  const gaps: number[] = [];",
    "  let last = start;",
    "  // A slowed process is read until its blocks have come, so a machine that starts the next run late is waited for, and not counted short.",
    `  const wanted = markOf() === null ? 0 : ${BLOCKS_WANTED.real};`,
    `  while (last - start < ${WINDOW_MS} || (gaps.filter((gap) => gap >= ${BLOCK_GAP_MS}).length < wanted && last - start < ${READ_CAP_MS})) {`,
    "    await new Promise((resolve) => setTimeout(resolve, 1));",
    "    const now = performance.now();",
    "    gaps.push(now - last);",
    "    last = now;",
    "  }",
    "  const used = process.cpuUsage(cpu);",
    "  const seen = { layer: process.env.OWLERY_TEST_LAYER, markedAtStart, again, mark: markOf(), wall: last - start, cpuMs: (used.user + used.system) / 1000, gaps };",
    `  writeFileSync(join(process.env.SLOWED_OUT ?? "", ${JSON.stringify(`${layer}.json`)}), JSON.stringify(seen));`,
    "});",
    'it("reads its own process under fake timers", async () => {',
    "  vi.useFakeTimers();",
    "  try {",
    "    const blocksOf = () => (markOf() as { blocks: number } | null)?.blocks ?? 0;",
    "    const before = blocksOf();",
    "    const wanted = markOf() === null ? 0 : " + BLOCKS_WANTED.faked + ";",
    `    const began = realNow();`,
    `    await new Promise((resolve) => realTimeout(resolve, ${FAKED.windowMs}));`,
    `    while (blocksOf() - before < wanted && realNow() - began < ${READ_CAP_MS}) await new Promise((resolve) => realTimeout(resolve, 10));`,
    "    const blocks = blocksOf() - before;",
    "    const timers = vi.getTimerCount();",
    "    const faked = { blocks, timers };",
    `    writeFileSync(join(process.env.SLOWED_OUT ?? "", ${JSON.stringify(`${layer}-faked.json`)}), JSON.stringify(faked));`,
    "  } finally {",
    "    vi.useRealTimers();",
    "  }",
    "});",
    "",
  ].join("\n");
}

/** Runs the fixture files once with `slow` as `OWLERY_TEST_SLOW`, or with none, and gives what each layer's two cases read, with what the run printed. */
function runOnce(root: string, slow: string | undefined): { seen: Partial<Record<string, Seen>>; faked: Partial<Record<string, Faked>>; printed: string } {
  const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-slowed-out-")));
  folders.push(out);
  // The fixture run is a vitest of its own, so it is given none of the variables this run's vitest set for its worker, and no slowing but its own.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_TEST_SLOW"].includes(name)));
  const run = spawnSync(process.execPath, [VITEST, "run"], {
    cwd: root,
    env: { ...env, ELECTRON_RUN_AS_NODE: "1", SLOWED_OUT: out, ...(slow === undefined ? {} : { OWLERY_TEST_SLOW: slow }) },
    encoding: "utf8",
    timeout: 60_000,
  });
  const seen: Partial<Record<string, Seen>> = {};
  const faked: Partial<Record<string, Faked>> = {};
  for (const layer of LAYERS) {
    try {
      seen[layer] = JSON.parse(readFileSync(join(out, `${layer}.json`), "utf8")) as Seen;
    } catch {
      // The layer's case wrote nothing, which its assertion names with what the run printed.
    }
    try {
      faked[layer] = JSON.parse(readFileSync(join(out, `${layer}-faked.json`), "utf8")) as Faked;
    } catch {
      // As above, for the case under fake timers.
    }
  }
  return { seen, faked, printed: `exit ${String(run.status)}\n${run.stdout}\n${run.stderr}` };
}

/** The gaps that hold a block, and the time the process ran between two of them, each the sum of the gaps between. */
function blocksOf(gaps: number[]): { blocks: number[]; runs: number[] } {
  const blocks: number[] = [];
  const runs: number[] = [];
  let between: number | null = null;
  for (const gap of gaps) {
    if (gap >= BLOCK_GAP_MS) {
      if (between !== null) runs.push(between);
      blocks.push(gap);
      between = 0;
    } else if (between !== null) between += gap;
  }
  return { blocks, runs };
}

/** The middle value of `values`, sorted. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN;
}

describe("a run of each layer's file (A1)", () => {
  const ran = {} as Record<Run, ReturnType<typeof runOnce>>;

  beforeAll(() => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-slowed-process-")));
    folders.push(root);
    mkdirSync(join(root, "test"));
    mkdirSync(join(root, "node_modules"));
    for (const layer of LAYERS) writeFileSync(join(root, "test", `${layer}.test.ts`), fixture(layer));
    // The configuration names the folder it reads, whose name is known once it stands. The app project's global setup builds the app, which no fixture case starts.
    writeFileSync(
      join(root, "vitest.config.mts"),
      [
        'import { defineConfig } from "vitest/config";',
        `import { projectsOf } from ${JSON.stringify(ownPath("apps/desktop/vitest.config.mts", __filename))};`,
        `const projects = projectsOf(${JSON.stringify(root)}).map((project) => (project.test?.name === "app" ? { ...project, test: { ...project.test, globalSetup: [] } } : project));`,
        "export default defineConfig({ test: { projects } });",
        "",
      ].join("\n"),
    );
    symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(root, "node_modules", "vitest"));
    for (const run of Object.keys(RUNS) as Run[]) ran[run] = runOnce(root, RUNS[run]);
    // Each run took about 3 s on the owner's Mac on 2026-12-06; the bound leaves the rest to a busy machine and to a run of this file slowed.
  }, 120_000);

  it("blocks the process of a process, a daemon or a pty file for 30 ms after each 10 ms it runs, from before its first case, with a wait that uses no CPU, where OWLERY_TEST_SLOW holds 1", () => {
    expect(SLOWED_PROCESS).toEqual({ blockMs: 30, runMs: 10 });
    for (const layer of ["process", "daemon", "pty"]) {
      const seen = ran.slowed.seen[layer];
      expect(seen, `the slowed run printed:\n${ran.slowed.printed}`).toBeDefined();
      if (seen === undefined) continue;
      expect([seen.layer, seen.markedAtStart, seen.again, seen.mark?.blockMs, seen.mark?.runMs], layer).toEqual([layer, true, true, SLOWED_PROCESS.blockMs, SLOWED_PROCESS.runMs]);
      expect(seen.mark?.blocks, layer).toBeGreaterThan(0);
      const { blocks, runs } = blocksOf(seen.gaps);
      // The fixture reads until the blocks have come, up to `READ_CAP_MS`, so the count is no read of how fast the machine is: a slowing that blocks on real time gives them all within the cap.
      expect(blocks.length, `${layer}: ${JSON.stringify(seen.gaps)}`).toBeGreaterThanOrEqual(BLOCKS_WANTED.real);
      expect(median(blocks), `${layer}: ${JSON.stringify(blocks)}`).toBeGreaterThanOrEqual(SLOWED_PROCESS.blockMs - 1);
      // The slowing's timer of `runMs` ends each run. A timer that ran late, its length twice, would still pass a bound within a few milliseconds of its length, so the bound is twice the length.
      recordReading(`the milliseconds the slowed process ran between two blocks, at the median, in a file of the layer ${layer}`, median(runs));
      expect(median(runs), `${layer}: ${JSON.stringify(runs)}`).toBeLessThan(2 * SLOWED_PROCESS.runMs);
      // A wait that spun would use the CPU for each block whole, on top of the CPU of the time between the blocks. A wait that blocks uses none for them, and a process runs no longer than the window less its blocks, so the CPU stays under the window less the total of the blocks the case read from it.
      const blocked = blocks.reduce((total, gap) => total + gap, 0);
      recordReading(`the milliseconds of CPU the slowed process used in its window, in a file of the layer ${layer}`, seen.cpuMs);
      expect(seen.cpuMs, `${layer}: ${seen.cpuMs} ms of CPU in ${seen.wall} ms, ${blocked} ms of them blocked`).toBeLessThan(seen.wall - blocked);
    }
  });

  it("blocks a process, a daemon or a pty file by real time alone under Vitest's fake timers: the blocks go on while real time passes, and no fake timer stands for them", () => {
    for (const layer of ["process", "daemon", "pty"]) {
      const faked = ran.slowed.faked[layer];
      expect(faked, `the slowed run printed:\n${ran.slowed.printed}`).toBeDefined();
      if (faked === undefined) continue;
      // The fixture waits in real time until `BLOCKS_WANTED.faked` blocks have come, or `READ_CAP_MS` has passed. A slowing on real time reaches them on any machine; one scheduled on the fake clock gives about one while the clock stands, and stands as a fake timer, which the count of fake timers reads.
      expect([faked.blocks >= BLOCKS_WANTED.faked, faked.timers], `${layer}: ${JSON.stringify(faked)}`).toEqual([true, 0]);
    }
  });

  it("blocks nothing in a file of the layer logic or app, nor in any layer where OWLERY_TEST_SLOW is absent or holds another value", () => {
    for (const run of Object.keys(RUNS) as Run[]) {
      for (const layer of LAYERS) {
        if (run === "slowed" && (layer === "process" || layer === "daemon" || layer === "pty")) continue;
        const seen = ran[run].seen[layer];
        expect(seen, `the ${run} run printed:\n${ran[run].printed}`).toBeDefined();
        expect([seen?.layer, seen?.markedAtStart, seen?.again, seen?.mark], `${run} ${layer}`).toEqual([layer, false, null, null]);
        expect(ran[run].faked[layer]?.blocks, `${run} ${layer} under fake timers`).toBe(0);
      }
    }
  });

  it("reads the slowing from the variable: SLOWED_PROCESS where it holds 1, and none where it is absent or holds another value", () => {
    expect(slowedProcessOf({ OWLERY_TEST_SLOW: "1" })).toBe(SLOWED_PROCESS);
    for (const env of [{}, { OWLERY_TEST_SLOW: "true" }, { OWLERY_TEST_SLOW: "" }, { OWLERY_TEST_SLOW: "0" }]) expect(slowedProcessOf(env)).toBeNull();
  });
});
