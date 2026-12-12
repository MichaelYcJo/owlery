// layer: logic
// The editors' measurement's own functions (`editor-measurement.ts`): the
// launches the environment names, none without the measurement's variable
// (acceptance row A2 of #1082), the files a scenario hands a component, and
// the tables it prints. `editor-measurement.test.ts` holds the measurement,
// which `pnpm run measure:editors` takes.
import { describe, expect, it } from "vitest";
import type { BundledFile } from "./editor-candidates";
import { type EditorRun, editorTables, fileOf, filesOf, launchesOf } from "./editor-measurement";
import type { Sample } from "./memory";

describe("the editors' launches", () => {
  it("are none without `OWLERY_MEASURE_EDITORS`, whatever else the environment names, so the suite's run of the measurement starts no app and fetches no package (A2)", () => {
    expect(launchesOf({})).toEqual([]);
    expect(launchesOf({ OWLERY_EDITOR_SCENARIOS: "open", OWLERY_EDITOR_RUNS: "2", OWLERY_MEASURE_EDITORS: "0" })).toEqual([]);
  });

  it("are each named scenario in turn, each run inside it, and both components inside each run of a component's scenario", () => {
    expect(launchesOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "before,open", OWLERY_EDITOR_RUNS: "2" })).toEqual([
      { scenario: "before", candidate: null, run: 1 },
      { scenario: "before", candidate: null, run: 2 },
      { scenario: "open", candidate: "codemirror", run: 1 },
      { scenario: "open", candidate: "monaco", run: 1 },
      { scenario: "open", candidate: "codemirror", run: 2 },
      { scenario: "open", candidate: "monaco", run: 2 },
    ]);
  });

  it("are every scenario three times where the environment names neither, and the run refuses a scenario or a count it does not know", () => {
    const launches = launchesOf({ OWLERY_MEASURE_EDITORS: "1" });
    expect(new Set(launches.map(({ scenario }) => scenario))).toEqual(new Set(["before", "four", "loaded", "open", "open-long", "editable", "coloured", "after"]));
    expect(launches.filter(({ scenario }) => scenario === "four").map(({ run }) => run)).toEqual([1, 2, 3]);
    expect(() => launchesOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "open,closed" })).toThrow('OWLERY_EDITOR_SCENARIOS names "closed"');
    expect(() => launchesOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_RUNS: "0" })).toThrow('OWLERY_EDITOR_RUNS is "0"');
  });
});

describe("the files a scenario hands a component", () => {
  it("hold the scenario's lines, with the line shown the one line of its text", () => {
    const file = fileOf(10_000, "second", 5_000, true, false);
    const lines = file.text.split("\n");
    expect([lines.length, file.line, file.mark, file.expected]).toEqual([10_000, 5_000, true, "line 5000 of the second file the editors' measurement draws"]);
    expect(lines.filter((line) => line === file.expected)).toHaveLength(1);
    const module = fileOf(1_000, "first", 1, false, true);
    expect(module.text.split("\n").slice(5, 10)).toEqual([
      "// Line 6: the first file's row 2 of a module the editors' measurement colours.",
      "export interface Row2 { id: number; title: string; done: boolean }",
      'export function rowOf2(id: number, title = "row 2"): Row2 {',
      "  return { id: id + 2, title: `${title} at line 9`, done: id % 2 === 0 };",
      "} // line 10",
    ]);
  });

  it("are none in `loaded`, two of 10,000 lines at the marked line 5,000 in `open-long`, and two of 1,000 lines at their first line otherwise, TypeScript in `coloured`", () => {
    expect(filesOf("loaded")).toEqual([]);
    expect(filesOf("open-long").map((file) => [file.text.split("\n").length, file.line, file.mark])).toEqual([
      [10_000, 5_000, true],
      [10_000, 5_000, true],
    ]);
    expect(filesOf("after").map((file) => [file.text.split("\n").length, file.line, file.mark, file.expected])).toEqual([
      [1_000, 1, false, "line 1 of the first file the editors' measurement draws"],
      [1_000, 1, false, "line 1 of the second file the editors' measurement draws"],
    ]);
    expect(filesOf("coloured")[0]?.expected).toBe("// Line 1: the first file's row 1 of a module the editors' measurement colours.");
  });
});

describe("the editors' tables", () => {
  const sample = (at: number, app: number, renderer: number, frames = 60): Sample => ({
    at,
    load: 2.5,
    app: app * 1_048_576,
    panes: 0,
    byKind: { main: 0, renderer: renderer * 1_048_576, gpu: 0, utility: 0, daemon: 0, other: 0 },
    visibility: "visible",
    focused: true,
    frames,
    terminals: 1,
    displayed: 0,
    canvases: 0,
  });
  const run = (over: Partial<EditorRun>): EditorRun => ({
    scenario: "open",
    candidate: "codemirror",
    run: 1,
    start: "agent",
    samples: [sample(20, 300, 100), sample(25, 301, 101), sample(30, 302, 102)],
    collected: 80 * 1_048_576,
    loaded: 12.4,
    first: 30.6,
    second: 9.2,
    ...over,
  });
  const files: BundledFile[] = [{ candidate: "monaco", bundle: "monaco", file: "monaco.js", kind: "script", bytes: 5_837_071, byPackage: [{ from: "monaco-editor", bytes: 5_800_000 }] }];

  it("print each launch, its times, the range of each reading over a scenario's launches, and each bundled file by package", () => {
    const printed = editorTables([run({}), run({ run: 2, collected: 90 * 1_048_576, first: 41, second: 8 }), run({ scenario: "before", candidate: null, loaded: null, first: null, second: null })], files).split("\n");
    expect(printed).toContain("| open | CodeMirror 6 | 1 | agent | 300.0 / 301.0 / 302.0 | 100.0 / 101.0 / 102.0 | 80.0 | 2.50 / 2.50 / 2.50 |");
    expect(printed).toContain("| open | CodeMirror 6 | 2 | 12 | 41 | 8 |");
    expect(printed).toContain("| open | CodeMirror 6 | 2 | 80.0 to 90.0 | 12 to 12 | 31 to 41 | 8 to 9 |");
    expect(printed).toContain("| before | none | 1 | 80.0 to 80.0 |  |  |  |");
    expect(printed).toContain("| Monaco | monaco | monaco.js | script | 5,837,071 | monaco-editor 5,800,000 |");
  });

  it("print a launch thrown away as one row that says why, and leave it out of the times and the ranges", () => {
    const printed = editorTables([run({}), run({ run: 2, collected: 500 * 1_048_576, samples: [sample(20, 300, 100, 0)] })], []).split("\n");
    expect(printed).toContain("| open | CodeMirror 6 | 2 | agent | thrown away: the page drew no frame at 20 s | | | |");
    expect(printed.filter((line) => line.startsWith("| open | CodeMirror 6 | 2 |"))).toHaveLength(1);
    expect(printed).toContain("| open | CodeMirror 6 | 1 | 80.0 to 80.0 | 12 to 12 | 31 to 31 | 9 to 9 |");
  });
});
