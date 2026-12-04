// layer: logic
// The record of the work items that cleared (`src/daemon/model-outcomes.ts`):
// the line a work item that cleared gets, what each model's cleared work items
// took, and the file in the run folder. Each case that writes a file writes it
// under a temporary folder of its own.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type ModelOutcome, ModelOutcomes, OUTCOMES_FILE, clearedOf, outcomeOf } from "../src/daemon/model-outcomes";
import type { LedgerEntry } from "../src/shared/protocol-ledger";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  vi.restoreAllMocks();
});

function runFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-outcomes-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

const PROOFER = { role: "proofer", stage: "round" } as const;
const place = { workItemId: 3, repo: "/repos/owlery", branch: "feat/x" };
/** An entry of a work item's stage on `model`. */
const ran = (workItemId: number, pair: LedgerEntry["stage"], round: number, model: string | null): LedgerEntry => ({
  workItemId,
  repo: "/repos/owlery",
  branch: "feat/x",
  stage: pair,
  chain: { kind: "round", round },
  startedAt: 1,
  endedAt: 2,
  state: "finished",
  stopped: null,
  usage: null,
  account: null,
  model,
  head: null,
  session: null,
  given: null,
});
const line = (workItemId: number, rounds: number, model: string | null, commit = "c1"): ModelOutcome => ({ workItemId, repo: "/repos/owlery", branch: "feat/x", commit, at: 5, rounds, model });

describe("the line a work item that cleared gets", () => {
  it("names the work item, its repository and branch, the commit, the clock, the highest round of its round entries and the model every one of them names (scenario: A work item clears)", () => {
    const entries = [1, 2, 3].map((round) => ran(3, PROOFER, round, "sonnet"));
    expect(outcomeOf(place, "abc", entries, 99)).toEqual({ ...place, commit: "abc", at: 99, rounds: 3, model: "sonnet" });
  });

  it("holds a null model where the rounds name two models, or one of them names none (A work item that ran its rounds on two models)", () => {
    expect(outcomeOf(place, "abc", [ran(3, PROOFER, 1, "opus"), ran(3, PROOFER, 2, "sonnet")], 1)?.model).toBeNull();
    expect(outcomeOf(place, "abc", [ran(3, PROOFER, 1, "opus"), ran(3, PROOFER, 2, null)], 1)?.model).toBeNull();
  });

  it("holds none where the work item has no round entry: another work item's, another stage's, the gate's and one that names no stage are no round of it (A work item with no round)", () => {
    const fix = { role: "crafter", stage: "fix-pass" } as const;
    expect(outcomeOf(place, "abc", [ran(4, PROOFER, 1, "opus"), ran(3, fix, 1, "opus"), ran(3, { role: null, stage: "gate" }, 1, null), ran(3, null, 1, "opus")], 1)).toBeNull();
    expect(outcomeOf(place, "abc", [], 1)).toBeNull();
  });

  it("holds none for a line the file's reader would refuse, and a round entry no chain started names no round (A work item whose round entries name no round)", () => {
    const outside = (round: number, model: string | null): LedgerEntry => ({ ...ran(3, PROOFER, round, model), chain: null });
    expect(outcomeOf(place, "abc", [outside(1, "opus")], 1)).toBeNull();
    expect(outcomeOf(place, "abc", [outside(1, "opus"), ran(3, PROOFER, 2, "opus")], 1)?.rounds).toBe(2);
    expect(outcomeOf(place, "", [ran(3, PROOFER, 1, "opus")], 1)).toBeNull();
    expect(outcomeOf(place, "abc", [ran(3, PROOFER, 1, "opus")], Number.NaN)).toBeNull();
    expect(outcomeOf(place, "abc", [ran(3, PROOFER, 1.5, "opus")], 1)).toBeNull();
    expect(outcomeOf(place, "abc", [ran(3, PROOFER, 1, "")], 1)?.model).toBeNull();
  });

  it("writes no line its reader refuses, so a work item whose round entries name no round is not appended at each read (A work item whose round entries name no round)", () => {
    const folder = runFolder();
    const entries = [{ ...ran(3, PROOFER, 1, "opus"), chain: null }];
    for (const store of [new ModelOutcomes(folder), new ModelOutcomes(folder), new ModelOutcomes(folder)]) expect(store.noteCleared(place, "abc", entries, 1)).toBeNull();
    expect(new ModelOutcomes(folder).read()).toEqual({ lines: [], unread: 0 });
    expect(new ModelOutcomes(folder).noteCleared(place, "abc", [ran(3, PROOFER, 1, "opus")], 1)).not.toBeNull();
    expect(new ModelOutcomes(folder).read().unread).toBe(0);
  });
});

describe("what each model's cleared work items took", () => {
  it("counts the work items whose newest line names the model, their mean rounds to two places, and how many took more rounds than the mean before it is rounded (The record of the models after a clear)", () => {
    const cleared = clearedOf([line(1, 1, "sonnet"), line(2, 2, "sonnet"), line(3, 4, "sonnet"), line(4, 5, "opus")]);
    expect(cleared.get("sonnet")).toEqual({ workItems: 3, meanRounds: 2.33, above: 1 });
    expect(cleared.get("opus")).toEqual({ workItems: 1, meanRounds: 5, above: 0 });
    expect(cleared.has("haiku")).toBe(false);
  });

  it("counts a work item by its newest line alone, which is its last: a work item that cleared again counts once, and for the model of that line (A work item clears again)", () => {
    const cleared = clearedOf([line(1, 2, "sonnet", "c1"), line(2, 3, "sonnet"), line(1, 4, "opus", "c2")]);
    expect(cleared.get("sonnet")).toEqual({ workItems: 1, meanRounds: 3, above: 0 });
    expect(cleared.get("opus")).toEqual({ workItems: 1, meanRounds: 4, above: 0 });
    // A newest line that names no model counts for none, and takes the work item from the model of its earlier line.
    expect(clearedOf([line(1, 2, "sonnet", "c1"), line(1, 2, null, "c2")]).size).toBe(0);
  });
});

describe("the file of the run folder", () => {
  it("appends one line for a work item and commit, mode 0600, and none where the file holds a line for that work item and commit, also from a store that starts on the file (A work item clears again)", () => {
    const dir = runFolder();
    const entries = [ran(3, PROOFER, 1, "sonnet"), ran(3, PROOFER, 2, "sonnet")];
    expect(new ModelOutcomes(dir).noteCleared(place, "c1", entries, 10)).toEqual({ ...place, commit: "c1", at: 10, rounds: 2, model: "sonnet" });
    expect(statSync(join(dir, OUTCOMES_FILE)).mode & 0o777).toBe(0o600);
    expect(new ModelOutcomes(dir).noteCleared(place, "c1", entries, 20)).toBeNull();
    // The inspection lapsed and cleared at another commit: a second line, and the work item's newest is the last.
    expect(new ModelOutcomes(dir).noteCleared(place, "c2", [...entries, ran(3, PROOFER, 3, "sonnet")], 30)).toMatchObject({ commit: "c2", rounds: 3 });
    expect(readFileSync(join(dir, OUTCOMES_FILE), "utf8").trim().split("\n").map((each) => (JSON.parse(each) as ModelOutcome).commit)).toEqual(["c1", "c2"]);
  });

  it("appends nothing for a work item with no round entry, and reads the lines of one repository alone", () => {
    const dir = runFolder();
    const outcomes = new ModelOutcomes(dir);
    expect(outcomes.noteCleared(place, "c1", [], 10)).toBeNull();
    outcomes.noteCleared(place, "c1", [ran(3, PROOFER, 1, "opus")], 10);
    outcomes.noteCleared({ ...place, repo: "/repos/other", workItemId: 9 }, "c1", [{ ...ran(9, PROOFER, 1, "opus"), repo: "/repos/other" }], 11);
    expect(outcomes.ofRepository("/repos/owlery").map(({ workItemId }) => workItemId)).toEqual([3]);
    expect(outcomes.read().lines).toHaveLength(2);
  });

  it("skips a line that is no whole record and counts it, and a line a crash cut stays with the next line on a line of its own (A file that cannot be read)", () => {
    const dir = runFolder();
    const file = join(dir, OUTCOMES_FILE);
    writeFileSync(file, `${JSON.stringify(line(1, 2, "sonnet"))}\n{"workItemId": 2,\n[1]\n${JSON.stringify({ ...line(5, 1, "opus"), rounds: 0 })}\n{"workItemId":6,"repo":"/rep`);
    const outcomes = new ModelOutcomes(dir);
    expect(outcomes.read()).toEqual({ lines: [line(1, 2, "sonnet")], unread: 4 });
    outcomes.noteCleared(place, "c9", [ran(3, PROOFER, 1, "opus")], 10);
    expect(outcomes.read().lines.map(({ workItemId }) => workItemId)).toEqual([1, 3]);
    expect(readFileSync(file, "utf8").split("\n").filter((each) => each.includes("\"commit\":\"c9\""))).toHaveLength(1);
  });

  it("holds the lines in memory alone where there is no run folder, and holds a line whose append fails, logs it, and writes it before the next", () => {
    const memory = new ModelOutcomes(undefined);
    memory.noteCleared(place, "c1", [ran(3, PROOFER, 1, "opus")], 10);
    expect(memory.noteCleared(place, "c1", [ran(3, PROOFER, 1, "opus")], 11)).toBeNull();
    expect(memory.ofRepository("/repos/owlery")).toHaveLength(1);

    const dir = runFolder();
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const outcomes = new ModelOutcomes(dir);
    // The folder is gone, so the append fails.
    rmSync(dir, { recursive: true });
    outcomes.noteCleared(place, "c1", [ran(3, PROOFER, 1, "opus")], 10);
    expect(said).toHaveBeenCalledTimes(1);
    expect(outcomes.read().lines.map(({ commit }) => commit)).toEqual(["c1"]);
    mkdirSync(dir);
    outcomes.noteCleared(place, "c2", [ran(3, PROOFER, 1, "opus")], 11);
    expect(readFileSync(join(dir, OUTCOMES_FILE), "utf8").trim().split("\n").map((each) => (JSON.parse(each) as ModelOutcome).commit)).toEqual(["c1", "c2"]);
  });
});
