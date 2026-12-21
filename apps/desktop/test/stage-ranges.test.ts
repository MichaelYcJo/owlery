// layer: logic
// The person's range of a stage: the rules the Settings dialog and the daemon
// both read (`src/shared/stage-ranges.ts`), the store the daemon keeps in
// `stage-ranges.json` of its run folder, and what a client's change of a
// stage's default and range comes to (`src/daemon/stage-ranges.ts`). Each
// case that writes a file writes it under a temporary folder of its own.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAGE_RANGES_FILE, StageRangesStore, stageChangeOf } from "../src/daemon/stage-ranges";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { MODEL_ORDER, RANGE_OPTIONS, endOf, nearestEnd, rangeOf, rangeRefusal, rangeWords } from "../src/shared/stage-ranges";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-stage-ranges-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

/** What the store reads of each stage, in the order of `ROLE_STAGES`. */
const read = (store: StageRangesStore) => ROLE_STAGES.map(({ stage }) => [stage, store.get(stage)]);

describe("the rules of a range", () => {
  it("orders the four choices from the least capable up", () => {
    expect(MODEL_ORDER).toEqual(["haiku", "sonnet", "opus", "fable"]);
  });

  it("reads a range from an object of a lowest, a highest or both, and reads no object, an end that is no choice, neither end and a lowest above its highest as no range", () => {
    expect(rangeOf({ lowest: "sonnet", highest: "opus" })).toEqual({ lowest: "sonnet", highest: "opus" });
    expect(rangeOf({ lowest: "sonnet" })).toEqual({ lowest: "sonnet", highest: null });
    expect(rangeOf({ highest: "opus" })).toEqual({ lowest: null, highest: "opus" });
    expect(rangeOf({ lowest: "opus", highest: "opus" })).toEqual({ lowest: "opus", highest: "opus" });
    for (const value of [null, undefined, "sonnet", ["sonnet"], {}, { lowest: "gpt" }, { lowest: "sonnet", highest: "gpt" }, { lowest: "opus", highest: "sonnet" }, { lowest: null, highest: null }]) expect(rangeOf(value), JSON.stringify(value)).toBeNull();
  });

  it("brings a model below the lowest to the lowest and one above the highest to the highest, a model with no place in the order and the CLI's own default to the highest, or to the lowest where the highest is open, and leaves a model inside the range or with no range where it stands (scenarios 2 and 3)", () => {
    const range = { lowest: "sonnet", highest: "opus" } as const;
    expect([nearestEnd("haiku", range), nearestEnd("sonnet", range), nearestEnd("opus", range), nearestEnd("fable", range)]).toEqual(["sonnet", null, null, "opus"]);
    expect([nearestEnd("claude-opus-5-5", range), nearestEnd(null, range)]).toEqual(["opus", "opus"]);
    expect([nearestEnd("haiku", { lowest: "sonnet", highest: null }), nearestEnd("fable", { lowest: "sonnet", highest: null }), nearestEnd(null, { lowest: "sonnet", highest: null }), nearestEnd("claude-opus-5-5", { lowest: "sonnet", highest: null })]).toEqual(["sonnet", null, "sonnet", "sonnet"]);
    expect([nearestEnd("fable", { lowest: null, highest: "sonnet" }), nearestEnd("haiku", { lowest: null, highest: "sonnet" })]).toEqual(["sonnet", null]);
    expect([nearestEnd("opus", { lowest: "sonnet", highest: "sonnet" }), nearestEnd("haiku", { lowest: "sonnet", highest: "sonnet" })]).toEqual(["sonnet", "sonnet"]);
    expect([nearestEnd("haiku", null), nearestEnd(null, null), nearestEnd("haiku", { lowest: null, highest: null }), nearestEnd(null, { lowest: null, highest: null }), nearestEnd("claude-opus-5-5", { lowest: null, highest: null })]).toEqual([null, null, null, null, null]);
  });

  it("names a range in words: both ends, a range of one model, one end open, and neither end", () => {
    expect(rangeWords({ lowest: "sonnet", highest: "opus" })).toBe("Sonnet to Opus");
    expect(rangeWords({ lowest: "sonnet", highest: "sonnet" })).toBe("Sonnet alone");
    expect(rangeWords({ lowest: "sonnet", highest: null })).toBe("Sonnet and above");
    expect(rangeWords({ lowest: null, highest: "opus" })).toBe("Opus and below");
    expect(rangeWords({ lowest: null, highest: null })).toBe("any model");
  });

  it("refuses a lowest above the highest and a range that leaves the stage's model outside it, one with no place in the order among them, in the words the dialog and the daemon both say, and holds a range with neither end whatever the model (scenarios 4 and 5)", () => {
    expect(rangeRefusal("round", "opus", { lowest: "opus", highest: "sonnet" })).toBe('The lowest model of "Review rounds", Opus, stands above its highest, Sonnet.');
    expect(rangeRefusal("round", "haiku", { lowest: "sonnet", highest: "opus" })).toBe('"Review rounds" runs on Haiku, outside its range, Sonnet to Opus: choose its model inside the range, or widen the range.');
    expect(rangeRefusal("fix-pass", "claude-opus-5-5", { lowest: "sonnet", highest: null })).toBe('"Fix passes" runs on claude-opus-5-5, outside its range, Sonnet and above: choose its model inside the range, or widen the range.');
    expect(rangeRefusal("judgment", null, { lowest: null, highest: "opus" })).toBe('"Judgments between rounds" runs on Claude Code\'s default, outside its range, Opus and below: choose its model inside the range, or widen the range.');
    expect(rangeRefusal("round", "sonnet", { lowest: "sonnet", highest: "opus" })).toBeNull();
    expect(rangeRefusal("round", "claude-opus-5-5", { lowest: null, highest: null })).toBeNull();
  });

  it("offers in a range menu \"No limit\" first and then the four choices, and reads \"No limit\" as an open side and any other value as it stands, for the daemon to refuse", () => {
    expect(RANGE_OPTIONS.map(({ value, label }) => [value, label])).toEqual([["", "No limit"], ["fable", "Fable"], ["opus", "Opus"], ["sonnet", "Sonnet"], ["haiku", "Haiku"]]);
    expect([endOf(""), endOf("opus"), endOf("gpt")]).toEqual([null, "opus", "gpt"]);
  });
});

describe("the person's range of each stage", () => {
  it("reads a key for each stage that holds a range, and reads a key that names no stage, an end that is no choice and a lowest above its highest as no range for that stage (scenario 1)", () => {
    const runDir = runFolder();
    writeFileSync(join(runDir, STAGE_RANGES_FILE), JSON.stringify({ round: { lowest: "sonnet", highest: "opus" }, build: { lowest: "sonnet" }, review: { lowest: "haiku" }, inspection: { lowest: "fable", highest: "opus" }, "fix-pass": { highest: "gpt" } }));
    expect(read(new StageRangesStore(runDir))).toEqual([
      ["frame", null],
      ["build", { lowest: "sonnet", highest: null }],
      ["round", { lowest: "sonnet", highest: "opus" }],
      ["fix-pass", null],
      ["inspection", null],
      ["judgment", null],
      ["settle", null],
    ]);
  });

  it("reads a file that holds no object, or no JSON, and no file at all, as no range for any stage (scenario 1)", () => {
    const none = ROLE_STAGES.map(({ stage }) => [stage, null]);
    expect(read(new StageRangesStore(runFolder()))).toEqual(none);
    expect(read(new StageRangesStore(undefined))).toEqual(none);
    for (const text of ["null", "[]", '"round"', "7", "{", ""]) {
      const runDir = runFolder();
      writeFileSync(join(runDir, STAGE_RANGES_FILE), text);
      expect(read(new StageRangesStore(runDir)), text).toEqual(none);
    }
  });

  it("writes the whole file at each change, readable by the user alone, in the order of the stages and with an open side left out, takes the key out at a range with neither end, and the next store reads what was written", () => {
    const runDir = runFolder();
    const store = new StageRangesStore(runDir);
    store.set("inspection", { lowest: null, highest: "opus" });
    store.set("round", { lowest: "sonnet", highest: "opus" });
    store.set("build", { lowest: "sonnet", highest: null });
    const file = join(runDir, STAGE_RANGES_FILE);
    expect(readFileSync(file, "utf8")).toBe('{"build":{"lowest":"sonnet"},"round":{"lowest":"sonnet","highest":"opus"},"inspection":{"highest":"opus"}}');
    expect(statSync(file).mode & 0o777).toBe(0o600);
    store.set("round", { lowest: null, highest: null });
    expect(readFileSync(file, "utf8")).toBe('{"build":{"lowest":"sonnet"},"inspection":{"highest":"opus"}}');
    expect(read(new StageRangesStore(runDir))).toEqual([
      ["frame", null],
      ["build", { lowest: "sonnet", highest: null }],
      ["round", null],
      ["fix-pass", null],
      ["inspection", { lowest: null, highest: "opus" }],
      ["judgment", null],
      ["settle", null],
    ]);
  });

  it("holds a range before it writes it, so a write that throws leaves the store with it, and keeps it in memory alone given no run folder", () => {
    const runDir = runFolder();
    // A folder where the file would stand: the store reads it as no range, and its write cannot rename the file onto it.
    mkdirSync(join(runDir, STAGE_RANGES_FILE, "inside"), { recursive: true });
    const store = new StageRangesStore(runDir);
    expect(() => store.set("round", { lowest: "haiku", highest: null })).toThrow();
    expect(store.get("round")).toEqual({ lowest: "haiku", highest: null });
    const memory = new StageRangesStore(undefined);
    memory.set("judgment", { lowest: "sonnet", highest: "sonnet" });
    expect(memory.get("judgment")).toEqual({ lowest: "sonnet", highest: "sonnet" });
  });
});

describe("a client's change of a stage's default and range", () => {
  const stored = { round: { lowest: "sonnet", highest: "opus" } } as const;
  const storedOf = (stage: string) => (stage in stored ? stored[stage as keyof typeof stored] : null);
  const opus = () => "opus";

  it("takes a default and the ends a change names, and keeps a stored end the change leaves out, as a client of an earlier build sends neither (scenario 5)", () => {
    expect(stageChangeOf({ stage: "round", model: "sonnet", lowest: "haiku", highest: null }, storedOf, opus)).toEqual({ stage: "round", model: "sonnet", range: { lowest: "haiku", highest: null } });
    expect(stageChangeOf({ stage: "round", model: "sonnet" }, storedOf, opus)).toEqual({ stage: "round", model: "sonnet", range: { lowest: "sonnet", highest: "opus" } });
    expect(stageChangeOf({ stage: "build", model: null, highest: "opus" }, storedOf, opus)).toEqual({ stage: "build", model: null, range: { lowest: null, highest: "opus" } });
  });

  it("refuses a stage that is none, a default or an end that is no choice, a lowest above its highest, and a range that leaves the stage's model after the change outside it: its new default, or the workflow's where it is cleared (scenario 5)", () => {
    expect(stageChangeOf({ stage: "gate", model: null }, storedOf, opus)).toEqual({ refused: 'There is no stage "gate": the stages are frame, build, round, fix-pass, inspection, judgment and settle.' });
    expect(stageChangeOf({ stage: "round", model: "gpt" }, storedOf, opus)).toEqual({ refused: 'A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.' });
    expect(stageChangeOf({ stage: "round", model: undefined }, storedOf, opus)).toEqual({ refused: "A stage runs on fable, opus, sonnet or haiku, and undefined is none of them." });
    expect(stageChangeOf({ stage: "round", model: null, lowest: "gpt" }, storedOf, opus)).toEqual({ refused: 'A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.' });
    expect(stageChangeOf({ stage: "round", model: null, highest: 4 }, storedOf, opus)).toEqual({ refused: "A stage runs on fable, opus, sonnet or haiku, and 4 is none of them." });
    expect(stageChangeOf({ stage: "round", model: "opus", lowest: "fable" }, storedOf, opus)).toEqual({ refused: 'The lowest model of "Review rounds", Fable, stands above its highest, Opus.' });
    // A client of an earlier build sends a default alone, and the stored range is checked against it.
    expect(stageChangeOf({ stage: "round", model: "haiku" }, storedOf, opus)).toEqual({ refused: '"Review rounds" runs on Haiku, outside its range, Sonnet to Opus: choose its model inside the range, or widen the range.' });
    expect(stageChangeOf({ stage: "build", model: null, lowest: "fable" }, storedOf, opus)).toEqual({ refused: '"Builds" runs on Opus, outside its range, Fable and above: choose its model inside the range, or widen the range.' });
    expect(stageChangeOf({ stage: "build", model: null, lowest: "sonnet" }, storedOf, () => null)).toEqual({ refused: '"Builds" runs on Claude Code\'s default, outside its range, Sonnet and above: choose its model inside the range, or widen the range.' });
  });
});
