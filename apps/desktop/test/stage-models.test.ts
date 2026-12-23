// layer: logic
// The model each stage runs on: the person's default of each stage, which the
// daemon keeps in `stage-models.json` of its run folder, the order of
// precedence one function gives both launches, bounded by the person's
// range of each stage, the Settings dialog's rows of the stages with the
// sentence under them, and the record of the models the stages ran on, from
// the ledger's entries. Each case that writes a file
// writes it under a temporary folder of its own.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAGE_MODELS_FILE, StageModelsStore, modelFor, modelRecord, recordSays, stageModelsOf, stagesInForce } from "../src/daemon/stage-models";
import { loadWorkflow } from "../src/daemon/workflow";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { AFTER_BATCH, MODEL_CHOICES, type StageModels, chosenOf, settingsRows } from "../src/shared/stage-models";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-stage-models-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

/** What the store reads of each stage, in the order of `ROLE_STAGES`. */
const read = (store: StageModelsStore) => ROLE_STAGES.map(({ stage }) => [stage, store.get(stage)]);

describe("the person's default model of each stage", () => {
  it("is the four aliases, in the order a menu offers them", () => {
    expect(MODEL_CHOICES).toEqual(["fable", "opus", "sonnet", "haiku"]);
  });

  it("reads a key for each stage that holds a choice, and reads a key that names no stage, and a value that is no choice, as no default for that stage (scenario 2)", () => {
    const runDir = runFolder();
    writeFileSync(join(runDir, STAGE_MODELS_FILE), JSON.stringify({ round: "sonnet", review: "opus", inspection: "gpt", judgment: 4, settle: "haiku" }));
    expect(read(new StageModelsStore(runDir))).toEqual([
      ["frame", null],
      ["build", null],
      ["round", "sonnet"],
      ["fix-pass", null],
      ["inspection", null],
      ["judgment", null],
      // A release's settle is a stage a person sets a model for, as each stage (#1633, A17).
      ["settle", "haiku"],
    ]);
  });

  it("reads a file that holds no object, or no JSON, and no file at all, as no default for any stage", () => {
    const none = ROLE_STAGES.map(({ stage }) => [stage, null]);
    expect(read(new StageModelsStore(runFolder()))).toEqual(none);
    expect(read(new StageModelsStore(undefined))).toEqual(none);
    for (const text of ["null", "[]", '["round"]', '"sonnet"', "7", "{", ""]) {
      const runDir = runFolder();
      writeFileSync(join(runDir, STAGE_MODELS_FILE), text);
      expect(read(new StageModelsStore(runDir)), text).toEqual(none);
    }
  });

  it("writes the whole file at each change, readable by the user alone, in the order of the stages, takes the key out at null, and the next store reads what was written", () => {
    const runDir = runFolder();
    const store = new StageModelsStore(runDir);
    store.set("inspection", "fable");
    store.set("round", "sonnet");
    const file = join(runDir, STAGE_MODELS_FILE);
    expect(readFileSync(file, "utf8")).toBe('{"round":"sonnet","inspection":"fable"}');
    expect(statSync(file).mode & 0o777).toBe(0o600);
    store.set("round", null);
    expect(readFileSync(file, "utf8")).toBe('{"inspection":"fable"}');
    expect(read(new StageModelsStore(runDir))).toEqual([
      ["frame", null],
      ["build", null],
      ["round", null],
      ["fix-pass", null],
      ["inspection", "fable"],
      ["judgment", null],
      ["settle", null],
    ]);
  });

  it("holds a value before it writes it, so a write that throws leaves the store with it, and keeps it in memory alone given no run folder", () => {
    const runDir = runFolder();
    // A folder where the file would stand: the store reads it as no default, and its write cannot rename the file onto it.
    mkdirSync(join(runDir, STAGE_MODELS_FILE, "inside"), { recursive: true });
    const store = new StageModelsStore(runDir);
    expect(() => store.set("round", "haiku")).toThrow();
    expect(store.get("round")).toBe("haiku");
    const memory = new StageModelsStore(undefined);
    memory.set("judgment", "sonnet");
    expect(memory.get("judgment")).toBe("sonnet");
  });

  it("gives the stages as a client reads them: each pair in the order of ROLE_STAGES, the person's default, the workflow's model, or null where no workflow was read, and each end of the person's range, null where that side is open", () => {
    const store = new StageModelsStore(undefined);
    store.set("round", "sonnet");
    const ranges = (stage: string) => (stage === "round" ? { lowest: "sonnet", highest: "opus" } as const : stage === "build" ? { lowest: "sonnet", highest: null } as const : null);
    expect(stageModelsOf(store, loadWorkflow(BUNDLE), ranges)).toEqual({
      stages: [
        { pair: { role: "framer", stage: "frame" }, personal: null, workflow: "opus", lowest: null, highest: null },
        { pair: { role: "crafter", stage: "build" }, personal: null, workflow: "opus", lowest: "sonnet", highest: null },
        { pair: { role: "proofer", stage: "round" }, personal: "sonnet", workflow: "opus", lowest: "sonnet", highest: "opus" },
        { pair: { role: "crafter", stage: "fix-pass" }, personal: null, workflow: "opus", lowest: null, highest: null },
        { pair: { role: "inspector", stage: "inspection" }, personal: null, workflow: "opus", lowest: null, highest: null },
        { pair: { role: "orchestrator", stage: "judgment" }, personal: null, workflow: "opus", lowest: null, highest: null },
        // The settle's model is the bundle's settle stage's, which no skeleton holds (#1633, A17).
        { pair: { role: "settler", stage: "settle" }, personal: null, workflow: "opus", lowest: null, highest: null },
      ],
    });
    expect(stageModelsOf(store, null, () => null).stages.map(({ workflow }) => workflow)).toEqual([null, null, null, null, null, null, null]);
  });

  it("lists every stage given a workflow of a skeleton that holds fewer, with no model for a stage that skeleton does not run, and throws for none (acceptance row 7)", () => {
    const owlChain = loadWorkflow(BUNDLE);
    const alone = { ...owlChain, skeleton: "inspection-alone" as const, stages: Object.fromEntries(Object.entries(owlChain.stages).filter(([key]) => key !== "proofer at round" && key !== "crafter at fix-pass")) };
    const listed = stageModelsOf(new StageModelsStore(undefined), alone, () => null).stages;
    expect(listed.map(({ pair }) => pair.stage)).toEqual(ROLE_STAGES.map(({ stage }) => stage));
    expect(listed.map(({ pair, workflow }) => [pair.stage, workflow])).toEqual([["frame", "opus"], ["build", "opus"], ["round", null], ["fix-pass", null], ["inspection", "opus"], ["judgment", "opus"], ["settle", "opus"]]);
    // A repository's own workflow holds no settle's stage, and lists the settle with no model.
    const { settle: _settle, ...own } = owlChain;
    expect(stageModelsOf(new StageModelsStore(undefined), own, () => null).stages.at(-1)).toEqual({ pair: { role: "settler", stage: "settle" }, personal: null, workflow: null, lowest: null, highest: null });
  });
});

describe("the model a stage runs on", () => {
  it("is the first of the work item's choice, the person's default and the stage's model that names one, and the CLI's own default after them, each with the rung it came from (scenario 3)", () => {
    const opus = { model: "opus" };
    const none = { model: null };
    expect(modelFor(opus, "sonnet", "haiku", null)).toEqual({ model: "sonnet", from: "routing" });
    expect(modelFor(none, "sonnet", null, null)).toEqual({ model: "sonnet", from: "routing" });
    expect(modelFor(opus, null, "haiku", null)).toEqual({ model: "haiku", from: "person" });
    expect(modelFor(none, null, "haiku", null)).toEqual({ model: "haiku", from: "person" });
    expect(modelFor(opus, null, null, null)).toEqual({ model: "opus", from: "workflow" });
    expect(modelFor({ model: "claude-opus-5-5" }, null, null, null)).toEqual({ model: "claude-opus-5-5", from: "workflow" });
    expect(modelFor(none, null, null, null)).toEqual({ model: null, from: "cli" });
  });

  it("brings the person's default, the workflow's model and the CLI's own default to the nearest end of the stage's range where they stand outside it, with the rung `range`, and never moves the work item's choice (scenario 2 of #699)", () => {
    const range = { lowest: "sonnet", highest: "opus" } as const;
    expect(modelFor({ model: "opus" }, null, "haiku", range)).toEqual({ model: "sonnet", from: "range" });
    expect(modelFor({ model: "fable" }, null, null, range)).toEqual({ model: "opus", from: "range" });
    expect(modelFor({ model: "claude-opus-5-5" }, null, null, range)).toEqual({ model: "opus", from: "range" });
    expect(modelFor({ model: null }, null, null, range)).toEqual({ model: "opus", from: "range" });
    expect(modelFor({ model: "opus" }, "haiku", null, range)).toEqual({ model: "haiku", from: "routing" });
    // A model inside the range keeps its own rung.
    expect(modelFor({ model: "fable" }, null, "sonnet", range)).toEqual({ model: "sonnet", from: "person" });
    expect(modelFor({ model: "opus" }, null, null, range)).toEqual({ model: "opus", from: "workflow" });
  });

  it("runs a stage whose range holds one model on that model, whatever its workflow names (scenario 3 of #699)", () => {
    expect(modelFor({ model: "opus" }, null, null, { lowest: "sonnet", highest: "sonnet" })).toEqual({ model: "sonnet", from: "range" });
    expect(modelFor({ model: "haiku" }, null, null, { lowest: "sonnet", highest: "sonnet" })).toEqual({ model: "sonnet", from: "range" });
  });
});

describe("the stages in force", () => {
  it("are the stages of the work item's skeleton, each with its model and rung, and an entry of the `Models` row for a stage the skeleton does not hold changes none of them (acceptance row 7)", () => {
    const owlChain = loadWorkflow(BUNDLE);
    const alone = { ...owlChain, skeleton: "inspection-alone" as const, stages: Object.fromEntries(Object.entries(owlChain.stages).filter(([key]) => key !== "proofer at round" && key !== "crafter at fix-pass")) };
    const routed = new Map([["round", "sonnet"], ["fix-pass", "haiku"], ["build", "opus"]] as const);
    const stages = stagesInForce(alone, routed, () => null, () => null);
    expect(stages.map(({ stage }) => stage)).toEqual(["frame", "build", "inspection", "judgment"]);
    expect(stages.find(({ stage }) => stage === "build")).toMatchObject({ model: "opus", from: "routing" });
    expect(stages.filter(({ stage }) => stage !== "build")).toEqual(stagesInForce(alone, new Map(), () => null, () => null).filter(({ stage }) => stage !== "build"));
    // The Owl Chain's skeleton, and no workflow read, list every stage of a work item's chain as before, and no release's settle, which runs in no work item (#1633).
    const chain = ["frame", "build", "round", "fix-pass", "inspection", "judgment"];
    expect(stagesInForce(owlChain, routed, () => null, () => null).map(({ stage }) => stage)).toEqual(chain);
    expect(stagesInForce(null, new Map(), () => null, () => null).map(({ stage }) => stage)).toEqual(chain);
    expect(AFTER_BATCH.map(({ stage }) => stage)).toEqual(chain.slice(1));
  });

  it("are each stage's model in the workflow the work item runs, with the workflow's rung, the inspection's among them, as the judgment of a route left to the orchestrator is given them (acceptance row 12 of #347, row 11 of #348)", () => {
    const owlChain = loadWorkflow(BUNDLE);
    // The workflow `mine` as `workflow-choice.ts#workItemWorkflow` reads it: its round on sonnet, and the inspection of its module `m`, whose stage names sonnet.
    const mine = { ...owlChain, workflow: "mine", inspector: "m", stages: { ...owlChain.stages, "proofer at round": { ...owlChain.stages["proofer at round"]!, model: "sonnet" }, "inspector at inspection": { ...owlChain.stages["inspector at inspection"]!, model: "sonnet" } } };
    const stages = stagesInForce(mine, new Map(), () => null, () => null);
    expect(stages.filter(({ stage }) => ["build", "round", "inspection"].includes(stage))).toEqual([
      { role: "crafter", stage: "build", model: "opus", from: "workflow" },
      { role: "proofer", stage: "round", model: "sonnet", from: "workflow" },
      { role: "inspector", stage: "inspection", model: "sonnet", from: "workflow" },
    ]);
  });
});

describe("the record of the models the stages ran on", () => {
  const PROOFER = { role: "proofer", stage: "round" } as const;
  const CRAFTER = { role: "crafter", stage: "fix-pass" } as const;
  /** An entry of a work item's stage, launched on `model`, that finished at the cost given, or with no usage where the cost is undefined. */
  const ran = (workItemId: number, pair: RoleStage, round: number, model: string | null, costUsd?: number | null, more: Partial<LedgerEntry> = {}): LedgerEntry => ({
    workItemId,
    repo: "/repos/project",
    branch: "owlery/work",
    stage: pair,
    chain: { kind: pair.stage === "round" ? "round" : "fix-pass", round },
    startedAt: 1000,
    endedAt: 2000,
    state: "finished",
    stopped: null,
    usage: costUsd === undefined ? null : { costUsd, converted: true, models: [] },
    account: null,
    model,
    ...more,
  });

  it("holds a line for each stage and model, in the order of ROLE_STAGES, with its runs, the runs that failed or were stopped, the mean cost of the runs that carried one and whether it is converted, and for the round the work items whose every round ran on that model with the mean of their highest round; and counts the entries of a stage that named no model (scenario 9)", () => {
    const entries: LedgerEntry[] = [
      ran(1, PROOFER, 1, "opus", 1.0),
      ran(1, CRAFTER, 1, "opus", 0.5),
      ran(1, PROOFER, 2, "opus", 0.6),
      ran(2, PROOFER, 1, "opus", 0.8),
      ran(2, CRAFTER, 1, "opus", 0.1, { state: "failed" }),
      ran(3, PROOFER, 1, "sonnet", 0.2),
      ran(3, CRAFTER, 1, "sonnet", undefined, { state: "failed", stopped: "limit" }),
      ran(3, PROOFER, 2, "sonnet", 0.3),
      ran(3, PROOFER, 3, "sonnet", null),
      // A work item one of whose rounds named no model counts for no model's work items.
      ran(4, PROOFER, 1, "opus", 0.4),
      ran(4, PROOFER, 2, null, 0.4),
      // The broad gate runs no model, and an entry with no stage is no stage's.
      { ...ran(4, PROOFER, 2, null), stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 2 } },
      { ...ran(5, PROOFER, 1, null), stage: null, chain: null },
    ];
    expect(modelRecord(entries)).toEqual({
      record: [
        { stage: "round", model: "opus", runs: 4, stopped: 0, meanCostUsd: 0.7, converted: true, guessed: false, workItems: 2, meanRounds: 1.5 },
        { stage: "round", model: "sonnet", runs: 3, stopped: 0, meanCostUsd: 0.25, converted: true, guessed: false, workItems: 1, meanRounds: 3 },
        { stage: "fix-pass", model: "opus", runs: 2, stopped: 1, meanCostUsd: 0.3, converted: true, guessed: false },
        { stage: "fix-pass", model: "sonnet", runs: 1, stopped: 1, meanCostUsd: null, converted: false, guessed: false },
      ],
      unnamed: 1,
    });
  });

  it("gives a round line the `cleared` part of the work items that cleared with every round on its model, beside the counts of the ledger, and gives a model no cleared work item names none, and a line of another stage none (The record of the models after a clear)", () => {
    const entries: LedgerEntry[] = [ran(1, PROOFER, 1, "sonnet", 0.2), ran(2, PROOFER, 1, "sonnet", 0.2), ran(2, PROOFER, 2, "sonnet", 0.2), ran(3, PROOFER, 1, "opus", 0.4), ran(1, CRAFTER, 1, "sonnet", 0.1)];
    const cleared = (workItemId: number, rounds: number, model: string | null, commit = "c1") => ({ workItemId, repo: "/repos/project", branch: "owlery/work", commit, at: 1, rounds, model });
    const { record } = modelRecord(entries, [cleared(1, 1, "sonnet"), cleared(2, 2, "sonnet"), cleared(7, 4, "sonnet")]);
    expect(record.map(({ stage, model, cleared: part }) => [stage, model, part])).toEqual([
      ["round", "sonnet", { workItems: 3, meanRounds: 2.33, above: 1 }],
      ["round", "opus", undefined],
      ["fix-pass", "sonnet", undefined],
    ]);
    expect(modelRecord(entries).record.some((line) => "cleared" in line)).toBe(false);
  });

  it("says on a line whose mean counts a cost that is a guess that it does, and on no other line (S7 of #141)", () => {
    const guess: Partial<LedgerEntry> = { usage: { costUsd: 0.6, converted: true, guessed: true, models: [] } };
    const { record } = modelRecord([ran(1, PROOFER, 1, "opus", 0.2), ran(1, PROOFER, 2, "opus", 0.6, guess), ran(1, CRAFTER, 1, "opus", 0.1), ran(2, CRAFTER, 1, "sonnet", 0.6, { usage: { costUsd: 0.6, converted: false, guessed: true, models: [] } })]);
    expect(record.map((line) => [line.guessed, recordSays(line)])).toEqual([
      [true, "`round` on `opus`: 2 runs, 0 failed or stopped, a mean cost of $0.40, converted at API prices (a guess counted in it); 1 work item ran every round on it, 2 rounds on average"],
      [false, "`fix-pass` on `opus`: 1 run, 0 failed or stopped, a mean cost of $0.10, converted at API prices"],
      [true, "`fix-pass` on `sonnet`: 1 run, 0 failed or stopped, a mean cost of $0.60 (a guess counted in it)"],
    ]);
  });

  it("is empty for a ledger with no entry, and gives a round line no mean of rounds where no work item ran every round on its model", () => {
    expect(modelRecord([])).toEqual({ record: [], unnamed: 0 });
    expect(modelRecord([ran(1, PROOFER, 1, "opus", 0.5), ran(1, PROOFER, 2, "sonnet", 0.5)]).record).toEqual([
      { stage: "round", model: "opus", runs: 1, stopped: 0, meanCostUsd: 0.5, converted: true, guessed: false, workItems: 0, meanRounds: null },
      { stage: "round", model: "sonnet", runs: 1, stopped: 0, meanCostUsd: 0.5, converted: true, guessed: false, workItems: 0, meanRounds: null },
    ]);
  });
});

describe("the Settings dialog's rows of the stages", () => {
  const models = (personal: (string | null)[], workflow: (string | null)[]): StageModels => ({
    stages: ROLE_STAGES.map((pair, index) => ({ pair, personal: (personal[index] ?? null) as never, workflow: workflow[index] ?? null })),
  });
  /** The same stages as a daemon that keeps ranges sends them: the round's from Sonnet to Opus, the build's from Sonnet up, and no other. */
  const ranged = (stages: StageModels): StageModels => ({
    stages: stages.stages.map((each) => ({ ...each, lowest: each.pair.stage === "round" || each.pair.stage === "build" ? "sonnet" : null, highest: each.pair.stage === "round" ? "opus" : null })),
  });

  it("names each stage, offers the four choices, stands on the person's default or the workflow's model, and has `Use the default` move it to the workflow's (the words of scenario 10)", () => {
    const { rows, says } = settingsRows(models([null, null, "sonnet", null, null, null, null], ["opus", "opus", "opus", "opus", "opus", "opus", "opus"]));
    expect(rows.map(({ label, value, defaultValue, followsDefault }) => [label, value, defaultValue, followsDefault])).toEqual([
      ["Frames", "opus", "opus", true],
      ["Builds", "opus", "opus", true],
      ["Review rounds", "sonnet", "opus", false],
      ["Fix passes", "opus", "opus", true],
      ["Inspection", "opus", "opus", true],
      ["Judgments between rounds", "opus", "opus", true],
      ["Release settles", "opus", "opus", true],
    ]);
    for (const row of rows) expect(row.options.map(({ label }) => label), row.label).toEqual(["Fable", "Opus", "Sonnet", "Haiku"]);
    expect(rows[0]?.options.map(({ value }) => value)).toEqual(["fable", "opus", "sonnet", "haiku"]);
    // Every stage's workflow model is one choice, so the sentence names it.
    expect(says).toBe("Each stage runs on the model set here, and on the Owl Chain's own, Opus, where none is set. A work item's routing can choose another model for any of its stages.");
  });

  it("offers first, where the workflow's model is none of the choices, the model's name as the file states it, or Claude Code's default where the file names none, and then names no model in the sentence", () => {
    const { rows, says } = settingsRows(models([null, null, null, "haiku", null, null, null], ["opus", "opus", "claude-opus-5-5", null, "opus", "opus", "opus"]));
    expect(rows.map(({ options }) => options[0]?.label)).toEqual(["Fable", "Fable", "claude-opus-5-5", "Claude Code's default", "Fable", "Fable", "Fable"]);
    expect(rows.map(({ value, defaultValue }) => [value, defaultValue])).toEqual([
      ["opus", "opus"],
      ["opus", "opus"],
      ["", ""],
      ["haiku", ""],
      ["opus", "opus"],
      ["opus", "opus"],
      ["opus", "opus"],
    ]);
    expect(says).toBe("Each stage runs on the model set here, and on the Owl Chain's own where none is set. A work item's routing can choose another model for any of its stages.");
    // Two stages whose workflows name two choices name none either.
    expect(settingsRows(models([], ["opus", "opus", "opus", "sonnet", "opus", "opus", "opus"])).says).toBe(says);
  });

  it("holds each row's range and the workflow's model where the daemon sends ranges, and says in the sentence what a range does; holds no range where the daemon sends none, as one of an earlier build does (scenario 6 of #699)", () => {
    const shipped = models([null, null, "sonnet", null, null, null, null], ["opus", "opus", "opus", "opus", "opus", "claude-opus-5-5", "opus"]);
    const { rows, says } = settingsRows(ranged(shipped));
    expect(rows.map(({ stage, range, workflow }) => [stage, range, workflow])).toEqual([
      ["frame", { lowest: null, highest: null }, "opus"],
      ["build", { lowest: "sonnet", highest: null }, "opus"],
      ["round", { lowest: "sonnet", highest: "opus" }, "opus"],
      ["fix-pass", { lowest: null, highest: null }, "opus"],
      ["inspection", { lowest: null, highest: null }, "opus"],
      ["judgment", { lowest: null, highest: null }, "claude-opus-5-5"],
      ["settle", { lowest: null, highest: null }, "opus"],
    ]);
    expect(says).toBe("Each stage runs on the model set here, and on the Owl Chain's own where none is set. A lowest and a highest keep a stage between them, and the orchestrator chooses inside them with no question. A work item's routing can still choose any model for any of its stages.");
    // A stage sent with one end alone holds a range open on the other side.
    expect(settingsRows({ stages: [{ ...shipped.stages[0]!, highest: "opus" }] }).rows[0]?.range).toEqual({ lowest: null, highest: "opus" });
    const earlier = settingsRows(shipped);
    expect(earlier.rows.map(({ range }) => range)).toEqual([undefined, undefined, undefined, undefined, undefined, undefined, undefined]);
    expect(earlier.says).toBe("Each stage runs on the model set here, and on the Owl Chain's own where none is set. A work item's routing can choose another model for any of its stages.");
  });

  it("reads a menu's value as the choice it names, the option that follows the workflow as null, and any other value as it stands, for the daemon to refuse", () => {
    expect(MODEL_CHOICES.map((choice) => chosenOf(choice))).toEqual(MODEL_CHOICES);
    expect(chosenOf("")).toBeNull();
    expect(chosenOf("gpt")).toBe("gpt");
  });
});
