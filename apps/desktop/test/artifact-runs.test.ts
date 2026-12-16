// layer: logic
// The runs of `check` that kept records, found through the repository's list
// of artifacts (`scripts/artifact-runs.mjs`): each case hands it a stand-in
// for `gh` that answers each page of the list from a table of the case's own.
import { describe, expect, it } from "vitest";
import { artifactRuns, PAGES, PER_PAGE } from "../scripts/artifact-runs.mjs";

type Listed = { name: string; expired?: boolean; workflow_run: { id: number } | null };

/** An artifact of `run` as the list gives it. */
const kept = (run: number, name: string, expired = false): Listed => ({ name, expired, workflow_run: { id: run } });

/** The call of `gh` for page `page` of the list of `o/r`. */
const pageCall = (page: number): string => `api repos/o/r/actions/artifacts?per_page=${PER_PAGE}&page=${page}`;

/** A stand-in for `gh` that answers each page of `pages`, and an empty page past them, with `total` as the list's count, and records the calls. */
function listing(pages: Listed[][], total = pages.flat().length): { call: (args: string[]) => string; calls: string[] } {
  const calls: string[] = [];
  const call = (args: string[]): string => {
    calls.push(args.join(" "));
    const page = pages[Number(/page=([0-9]+)$/u.exec(args[1] ?? "")?.[1]) - 1];
    return JSON.stringify({ total_count: total, artifacts: page ?? [] });
  };
  return { call, calls };
}

/** `count` artifacts of runs no finder reads, to fill a page. */
const filler = (count: number): Listed[] => Array.from({ length: count }, (_, at) => kept(1 + at, "case-times-app-1", true));

describe("the runs the list names", () => {
  it("gives each run by its id, highest first, with the names of its artifacts, wherever they stood: on two pages, with another run's artifact between them, in no order (A10)", () => {
    const first = [kept(500, "test-times-unit-2-1"), kept(900, "test-times-app-1"), kept(700, "test-times-unit-1-2"), kept(500, "test-times-unit-1-1")];
    const second = [kept(900, "case-times-app-1"), kept(700, "test-times-unit-1-1"), kept(500, "test-times-unit-1-1")];
    // Pages of fewer than a page's artifacts end the list, so the stand-in's pages are full ones.
    const { call, calls } = listing([[...first, ...filler(PER_PAGE - first.length)], [...second, ...filler(PER_PAGE - second.length)], []], 2 * PER_PAGE);
    expect(artifactRuns({ call, repo: "o/r", runId: 1 })).toEqual({
      runs: [
        { run: 900, names: ["case-times-app-1", "test-times-app-1"] },
        { run: 700, names: ["test-times-unit-1-1", "test-times-unit-1-2"] },
        { run: 500, names: ["test-times-unit-1-1", "test-times-unit-2-1"] },
      ],
      pages: 2,
      cut: false,
    });
    expect(calls).toEqual([pageCall(1), pageCall(2)]);
  });

  it("passes over an expired artifact, the current run's, one of a name outside the four kinds, and one that names no run, and lists no run by them (A11)", () => {
    const { call } = listing([
      [
        kept(800, "test-times-unit-1-1", true),
        kept(600, "test-times-unit-1-1"),
        kept(600, "case-times-app-1", true),
        kept(500, "coverage-report"),
        kept(500, "test-times-unit-x-1"),
        kept(400, "test-times-unit-1-1"),
        { name: "test-times-unit-1-1", workflow_run: null },
      ],
    ]);
    expect(artifactRuns({ call, repo: "o/r", runId: 400 })).toEqual({ runs: [{ run: 600, names: ["test-times-unit-1-1"] }], pages: 1, cut: false });
  });

  it("reads the first pages and says it stopped where the list holds more, and does not say so where the list ends on the last page it reads (A10)", () => {
    const full = Array.from({ length: PAGES + 1 }, (_, at) => [kept(10_000 + at, "test-times-app-1"), ...filler(PER_PAGE - 1)]);
    const longer = listing(full, (PAGES + 1) * PER_PAGE);
    const cutRead = artifactRuns({ call: longer.call, repo: "o/r", runId: 1 });
    expect([cutRead.pages, cutRead.cut, cutRead.runs.map(({ run }) => run)]).toEqual([PAGES, true, Array.from({ length: PAGES }, (_, at) => 10_000 + PAGES - 1 - at)]);
    expect(longer.calls).toEqual(Array.from({ length: PAGES }, (_, at) => pageCall(at + 1)));
    const exact = listing(full.slice(0, PAGES), PAGES * PER_PAGE);
    const whole = artifactRuns({ call: exact.call, repo: "o/r", runId: 1 });
    expect([whole.pages, whole.cut, exact.calls.length]).toEqual([PAGES, false, PAGES]);
  });

  it("gives no run where the list names no artifact of the four kinds, and ends with the error of a call that fails (A9)", () => {
    expect(artifactRuns({ call: listing([]).call, repo: "o/r", runId: 1 })).toEqual({ runs: [], pages: 1, cut: false });
    const failing = (): string => {
      throw new Error("HTTP 403: Resource not accessible by integration");
    };
    expect(() => artifactRuns({ call: failing, repo: "o/r", runId: 1 })).toThrow("HTTP 403");
  });
});
