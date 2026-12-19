// layer: logic
// Which cases fail on this machine across branches (`src/daemon/failing-cases.ts`,
// H2 of #1587), from the values of the suite's kept records: the runs that
// count, a case by its file and its name or by its file alone outside every
// case, the two branches it takes to stand, each branch's newest run, the
// message with the home folder written `~`, and the order whatever the
// folder's order. Each case hands the module the values `kept-runs.ts` would
// give, and reads no file; the reader of the records stands in
// `kept-runs.test.ts`, and the daemon that sends the cases in
// `daemon-failing-cases.test.ts`.
import { describe, expect, it } from "vitest";
import { failingCasesOf } from "../src/daemon/failing-cases";
import type { KeptRun } from "../src/daemon/kept-runs";

const HOME = "/Users/someone";
const MINUTE = 60_000;
const T = Date.UTC(2026, 11, 19, 10, 0, 0);

/** A failed run of the broad gate on `branch` at `head`, started `at`, whose one test file `file` failed the case `name` with `errors`. */
function gateRun(branch: string | null, head: string, at: number, file = "apps/desktop/test/a.test.ts", name = "a group > fails", errors = ["expected 1 to be 2"]): KeptRun {
  return { started: at, head, branch, gate: true, reason: "failed", files: [{ file, errors: [], cases: [{ name, errors }] }] };
}

describe("the cases that fail on this machine", () => {
  it("names a case that gate runs failed on two branches, each branch once with its newest run's commit and start, the newest first, and the first line of the newest run's first message with the home folder written ~ (S2)", () => {
    const runs = [
      gateRun("feat/one", "a1", T, undefined, undefined, [`ENOENT: ${HOME}/project/x.json\n    at read (${HOME}/project/y.ts:1:1)`, "a second error"]),
      gateRun("feat/two", "b1", T + MINUTE, undefined, undefined, [`Timed out after 5000 ms in ${HOME}/a and ${HOME}/b\nthe rest`]),
      gateRun("feat/one", "a2", T + 2 * MINUTE, undefined, undefined, [`expected ${HOME} to be empty`]),
    ];
    expect(failingCasesOf(runs, HOME)).toEqual([
      {
        file: "apps/desktop/test/a.test.ts",
        name: "a group > fails",
        branches: [
          { branch: "feat/one", head: "a2", startedAt: T + 2 * MINUTE },
          { branch: "feat/two", head: "b1", startedAt: T + MINUTE },
        ],
        message: "expected ~ to be empty",
      },
    ]);
    expect(failingCasesOf(runs.slice(0, 2), HOME)[0]?.message).toBe("Timed out after 5000 ms in ~/a and ~/b");
    expect(failingCasesOf([runs[0]!, gateRun("feat/two", "b0", T - MINUTE)], HOME)[0]?.message).toBe("ENOENT: ~/project/x.json");
  });

  it("names no case that the runs of one branch failed, however many commits they stood at (S3)", () => {
    expect(failingCasesOf([gateRun("feat/one", "a1", T), gateRun("feat/one", "a2", T + MINUTE), gateRun("feat/one", "a3", T + 2 * MINUTE)], HOME)).toEqual([]);
  });

  it("names a test file whose errors stood outside every case on two branches with no name, and its message from the file's errors (S4)", () => {
    const outside = (branch: string, head: string, at: number): KeptRun => ({ started: at, head, branch, gate: true, reason: "failed", files: [{ file: "apps/desktop/test/b.test.ts", errors: ["beforeAll failed\nstack"], cases: [] }] });
    expect(failingCasesOf([outside("feat/one", "a1", T), outside("feat/two", "b1", T + MINUTE)], HOME)).toEqual([
      {
        file: "apps/desktop/test/b.test.ts",
        name: null,
        branches: [
          { branch: "feat/two", head: "b1", startedAt: T + MINUTE },
          { branch: "feat/one", head: "a1", startedAt: T },
        ],
        message: "beforeAll failed",
      },
    ]);
  });

  it("counts no run the gate did not run, no run that did not fail, and no run on no branch, so a record of an earlier build counts for no case (S5)", () => {
    const counted = gateRun("feat/one", "a1", T);
    const notGate = { ...gateRun("feat/two", "b1", T), gate: false };
    const interrupted = { ...gateRun("feat/two", "b1", T), reason: "interrupted" };
    const detached = gateRun(null, "b1", T);
    for (const other of [notGate, interrupted, detached]) expect(failingCasesOf([counted, other], HOME), JSON.stringify(other)).toEqual([]);
    expect(failingCasesOf([counted, gateRun("feat/two", "b1", T)], HOME)).toHaveLength(1);
  });

  it("gives a null message where the newest run's failure of the case holds none", () => {
    expect(failingCasesOf([gateRun("feat/one", "a1", T), gateRun("feat/two", "b1", T + MINUTE, undefined, undefined, [])], HOME)[0]?.message).toBeNull();
  });

  it("orders the cases the newest failure first, then by file, then by name with the failure outside every case first, and each case's branches the newest first, whatever the order of the runs (S13)", () => {
    // The commits run against the branches' order, so the order of two runs that started at once is the branches'.
    const heads: Record<string, string> = { one: "c2", two: "c1", three: "c4", four: "c5" };
    const run = (branch: string, at: number, files: KeptRun["files"]): KeptRun => ({ started: at, head: heads[branch] ?? null, branch, gate: true, reason: "failed", files });
    const failed = (file: string, names: string[], outside = false): KeptRun["files"][number] => ({ file, errors: outside ? ["outside"] : [], cases: names.map((name) => ({ name, errors: ["why"] })) });
    const runs = [
      run("one", T, [failed("b.test.ts", ["z", "a"], true), failed("a.test.ts", ["m"])]),
      run("two", T, [failed("b.test.ts", ["z", "a"], true), failed("a.test.ts", ["m"])]),
      run("three", T + MINUTE, [failed("c.test.ts", ["late"])]),
      run("four", T + MINUTE, [failed("c.test.ts", ["late"])]),
    ];
    const expected = [
      ["c.test.ts", "late", ["four", "three"]],
      ["a.test.ts", "m", ["one", "two"]],
      ["b.test.ts", null, ["one", "two"]],
      ["b.test.ts", "a", ["one", "two"]],
      ["b.test.ts", "z", ["one", "two"]],
    ];
    const shape = (given: KeptRun[]) => failingCasesOf(given, HOME).map(({ file, name, branches }) => [file, name, branches.map(({ branch }) => branch)]);
    expect(shape(runs)).toEqual(expected);
    expect(shape([...runs].reverse())).toEqual(expected);
    expect(shape([runs[2]!, runs[0]!, runs[3]!, runs[1]!])).toEqual(expected);
    // Two runs of one branch that started at once give the branch, and the message, the run of the lower commit, in either order.
    const at = (branch: string, head: string): KeptRun => ({ started: T, head, branch, gate: true, reason: "failed", files: [{ file: "d.test.ts", errors: [], cases: [{ name: "x", errors: [`from ${head}`] }] }] });
    const twins = [at("one", "c9"), at("one", "c8"), at("two", "c7")];
    for (const given of [twins, [...twins].reverse()]) expect(failingCasesOf(given, HOME).map(({ branches, message }) => [branches.map(({ head }) => head), message])).toEqual([[["c8", "c7"], "from c8"]]);
  });
});
