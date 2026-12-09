// layer: logic
// The account of what set a run's wall time (`scripts/wall-time.mjs`), which
// the reporter `scripts/test-times.mjs` prints after its table. Each case
// hands it the files of a run as the reporter gives them, each with its
// start and end in the run, its project's group and its count at once, and
// reads the groups, the lines and the table it gives.
import { describe, expect, it } from "vitest";
import { accountLines, accountTable, groupsOf } from "../scripts/wall-time.mjs";

/** A file of a run: its layer, its time, its start in the run, and the group and count at once of its project. */
function file(name: string, layer: string, ms: number, startMs: number, groupOrder: number, atOnce: number) {
  return { file: `test/${name}.test.ts`, layer, ms, startMs, endMs: startMs + ms, groupOrder, atOnce };
}

/** A run of two groups: four files of the layers before the built app, two at once, then two built-app files, three at once. */
const FILES = [
  file("e", "app", 9_000, 8_000, 1, 3),
  file("b", "process", 6_000, 600, 0, 2),
  file("a", "logic", 4_000, 500, 0, 2),
  file("c", "pty", 3_000, 4_600, 0, 2),
  file("f", "app", 2_000, 8_100, 1, 3),
  file("d", "daemon", 1_000, 6_700, 0, 2),
];

describe("the groups of a run", () => {
  it("gives each group of files that ran together, in the order they ran, its span, its sum, its count, the bound that sum over that count gives, the time its span stood above it, the file that started last and its longest file in the run (A2)", () => {
    expect(groupsOf(FILES)).toEqual([
      { layers: ["logic", "process", "daemon", "pty"], atOnce: 2, startMs: 500, endMs: 7_700, files: 4, sumMs: 14_000, boundMs: 7_000, gapMs: 200, lastStart: { file: "test/d.test.ts", startMs: 6_700 }, longest: { file: "test/b.test.ts", startMs: 600, endMs: 6_600 } },
      { layers: ["app"], atOnce: 3, startMs: 8_000, endMs: 17_000, files: 2, sumMs: 11_000, boundMs: 3_667, gapMs: 5_333, lastStart: { file: "test/f.test.ts", startMs: 8_100 }, longest: { file: "test/e.test.ts", startMs: 8_000, endMs: 17_000 } },
    ]);
  });

  it("gives a run of one group that group alone, a run of built-app files alone among them, and a run of no file none", () => {
    expect(groupsOf(FILES.filter(({ layer }) => layer === "app")).map(({ layers, files }) => [layers, files])).toEqual([[["app"], 2]]);
    expect(groupsOf(FILES.filter(({ layer }) => layer === "logic")).map(({ layers, files }) => [layers, files])).toEqual([[["logic"], 1]]);
    expect(groupsOf([])).toEqual([]);
  });
});

describe("the account's lines", () => {
  it("names the run's wall time, its wait for the machine's slots and the time before its first file, then one line for each group (A2)", () => {
    expect(accountLines({ wallMs: 17_500, slotWaitMs: 1_200, groups: groupsOf(FILES) })).toEqual([
      "What set the run's 17.5 s (scripts/wall-time.mjs), after 1.2 s of waiting for the machine's slots: 0.5 s before its first file, then each group of files that ran together, one after another:",
      "  logic, process, daemon, pty: 7.2 s across, 14.0 s of files 2 at once, a bound of 7.0 s and 0.2 s above it; the last to start test/d.test.ts at 6.7 s, the longest test/b.test.ts, 6.0 s",
      "  app: 9.0 s across, 11.0 s of files 3 at once, a bound of 3.7 s and 5.3 s above it; the last to start test/f.test.ts at 8.1 s, the longest test/e.test.ts, 9.0 s",
    ]);
  });

  it("says where no slot wait was read, as in a run vitest started without the launcher, names a span under its bound, and says where no file ran", () => {
    const three = [file("a", "logic", 1_000, 100, 0, 3), file("b", "logic", 1_000, 100, 0, 3), file("c", "logic", 1_300, 100, 0, 3)];
    expect(accountLines({ wallMs: 1_500, slotWaitMs: null, groups: groupsOf(three) })).toEqual([
      "What set the run's 1.5 s (scripts/wall-time.mjs), with no wait for the machine's slots read, since vitest started without the launcher: 0.1 s before its first file, then each group of files that ran together, one after another:",
      "  logic: 1.3 s across, 3.3 s of files 3 at once, a bound of 1.1 s and 0.2 s above it; the last to start test/a.test.ts at 0.1 s, the longest test/c.test.ts, 1.3 s",
    ]);
    // A span under its bound, as where the starts leave out each file's preparation, which its time holds.
    const short = [file("a", "logic", 1_000, 0, 0, 2), file("b", "logic", 1_000, 0, 0, 2), file("c", "logic", 800, 0, 0, 2)];
    expect(accountLines({ wallMs: 1_000, slotWaitMs: 0, groups: groupsOf(short) })[1]).toBe("  logic: 1.0 s across, 2.8 s of files 2 at once, a bound of 1.4 s and 0.4 s under it; the last to start test/a.test.ts at 0.0 s, the longest test/a.test.ts, 1.0 s");
    expect(accountLines({ wallMs: 400, slotWaitMs: 0, groups: [] })).toEqual(["What set the run's 0.4 s (scripts/wall-time.mjs), after 0.0 s of waiting for the machine's slots: no file ran."]);
  });
});

describe("the account's table", () => {
  it("gives the step summary the same account as a table, one row for each group (A2)", () => {
    expect(accountTable({ wallMs: 17_500, slotWaitMs: 1_200, groups: groupsOf(FILES) })).toEqual([
      "### What set the run's 17.5 s",
      "",
      "After 1.2 s of waiting for the machine's slots, 0.5 s before its first file, then each group of files that ran together, one after another.",
      "",
      "| Group | Span | Files' sum | At once | Bound | Above the bound | Last to start | Longest |",
      "|---|---|---|---|---|---|---|---|",
      "| logic, process, daemon, pty | 7.2 s | 14.0 s | 2 | 7.0 s | 0.2 s | `test/d.test.ts` at 6.7 s | `test/b.test.ts`, 6.0 s |",
      "| app | 9.0 s | 11.0 s | 3 | 3.7 s | 5.3 s | `test/f.test.ts` at 8.1 s | `test/e.test.ts`, 9.0 s |",
    ]);
    expect(accountTable({ wallMs: 400, slotWaitMs: null, groups: [] })).toEqual(["### What set the run's 0.4 s", "", "With no wait for the machine's slots read, since vitest started without the launcher: no file ran."]);
  });
});
