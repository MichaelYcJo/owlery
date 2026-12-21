// layer: logic
// What the judgment of a route chooses inside the person's ranges: the
// models a range holds (`src/shared/stage-ranges.ts#modelsIn`), the stages
// the judgment's prompt lists as open to a choice, and what its choices come
// to at the judgment's commit (`src/daemon/judged-models.ts`). Each case
// calls the function with the values it is given.
import { describe, expect, it } from "vitest";
import { judgedModelsOf, openStagesOf, stagesOpen } from "../src/daemon/judged-models";
import { pairKey } from "../src/shared/protocol-roles";
import { INSPECTION_PAIR, OWL_CHAIN_SKELETON, SKELETONS, type SkeletonName } from "../src/shared/protocol-skeletons";
import type { StageName } from "../src/shared/stage-models";
import { type StageRange, modelsIn } from "../src/shared/stage-ranges";

/** The ranges a case gives, by stage, and none for a stage it leaves out. */
const rangesOf = (given: Partial<Record<StageName, StageRange>>) => (stage: StageName): StageRange | null => given[stage] ?? null;

describe("the models a range holds", () => {
  it("holds each model from the lowest up to the highest in the order, from Haiku where the lowest is open and up to Fable where the highest is", () => {
    expect(modelsIn({ lowest: "sonnet", highest: "opus" })).toEqual(["sonnet", "opus"]);
    expect(modelsIn({ lowest: "sonnet", highest: "sonnet" })).toEqual(["sonnet"]);
    expect(modelsIn({ lowest: "opus", highest: null })).toEqual(["opus", "fable"]);
    expect(modelsIn({ lowest: "fable", highest: null })).toEqual(["fable"]);
    expect(modelsIn({ lowest: null, highest: "haiku" })).toEqual(["haiku"]);
    expect(modelsIn({ lowest: null, highest: null })).toEqual(["haiku", "sonnet", "opus", "fable"]);
  });
});

describe("the stages open to the judgment's choice", () => {
  it("lists each stage after the batch with no range or a range of more than one model, and the frame where its range holds more than one model, in the order of the stages, each with its range (scenarios 3 and 10)", () => {
    expect(stagesOpen(rangesOf({}), null)).toEqual(["build", "round", "fix-pass", "inspection", "judgment"].map((stage) => ({ stage, range: null })));
    expect(stagesOpen(rangesOf({ frame: { lowest: "sonnet", highest: "fable" }, round: { lowest: "sonnet", highest: "sonnet" }, inspection: { lowest: "fable", highest: null }, judgment: { lowest: null, highest: "opus" } }), null)).toEqual([
      { stage: "frame", range: { lowest: "sonnet", highest: "fable" } },
      { stage: "build", range: null },
      { stage: "fix-pass", range: null },
      { stage: "judgment", range: { lowest: null, highest: "opus" } },
    ]);
    // A release's settle runs in no work item, so no range of it opens a choice (#1633).
    expect(stagesOpen(rangesOf({ settle: { lowest: "sonnet", highest: "opus" } }), null).map(({ stage }) => stage)).not.toContain("settle");
    // A frame's range of one model leaves the frame out, as no range does.
    expect(stagesOpen(rangesOf({ frame: { lowest: null, highest: "haiku" } }), null).map(({ stage }) => stage)).not.toContain("frame");
  });

  it("lists only the stages the skeleton of the work item's workflow runs, every stage where no workflow was read (acceptance row 7, after #699)", () => {
    // A workflow's stages as a skeleton holds them, each with no model, which is all `stagesOpen` reads of a workflow.
    const stagesOf = (skeleton: SkeletonName) => ({ stages: Object.fromEntries([...SKELETONS[skeleton].stages, INSPECTION_PAIR].map((pair) => [pairKey(pair), { pair, agent: "", agentName: "", documents: [], provider: "claude" as const, model: null }])) });
    const ranges = rangesOf({ round: { lowest: "sonnet", highest: "opus" } });
    expect(stagesOpen(ranges, stagesOf("inspection-alone")).map(({ stage }) => stage)).toEqual(["build", "inspection", "judgment"]);
    expect(stagesOpen(ranges, stagesOf(OWL_CHAIN_SKELETON))).toEqual(stagesOpen(ranges, null));
  });

  it("reads the stages a prompt listed back from what was written of them, and reads anything else as no listing", () => {
    const open = [{ stage: "frame", range: { lowest: "sonnet", highest: null } }, { stage: "round", range: null }];
    expect(openStagesOf(JSON.parse(JSON.stringify(open)))).toEqual(open);
    expect(openStagesOf([])).toEqual([]);
    for (const value of [null, {}, "round", [{ stage: "gate", range: null }], [{ stage: "settle", range: null }], [{ stage: "round" }], [{ stage: "round", range: { lowest: "gpt" } }], [{ stage: "round", range: { lowest: "opus", highest: "sonnet" } }]]) expect(openStagesOf(value), JSON.stringify(value)).toBeNull();
  });
});

describe("what the judgment's choices come to", () => {
  const GROUNDS = "One heading's words change.";

  it("applies a choice inside the stage's range as it stands, brings one outside it to the range's nearest end with the model it was brought from, and asks a choice for a stage the prompt listed with no range, each in the answer's order (scenarios 7, 8 and 9)", () => {
    const range = { lowest: "sonnet", highest: "opus" } as const;
    const judged = [
      { stage: "round", model: "sonnet", grounds: GROUNDS, range },
      { stage: "inspection", model: "fable", grounds: "It reads the protocol.", range: null },
      { stage: "judgment", model: "fable", grounds: "The rounds weigh a contract.", range },
      { stage: "frame", model: "haiku", grounds: "A small frame.", range: { lowest: "sonnet", highest: null } },
    ] as const;
    expect(judgedModelsOf(judged, new Map())).toEqual({
      applies: [
        { stage: "round", model: "sonnet", from: null, grounds: GROUNDS },
        { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract." },
        { stage: "frame", model: "sonnet", from: "haiku", grounds: "A small frame." },
      ],
      asks: [{ stage: "inspection", model: "fable", grounds: "It reads the protocol." }],
    });
  });

  it("drops the choice for a stage the work item's `Models` row names, applied or asked, so the row's model stands (scenario 12)", () => {
    const judged = [
      { stage: "round", model: "sonnet", grounds: GROUNDS, range: { lowest: "sonnet", highest: "opus" } },
      { stage: "inspection", model: "fable", grounds: GROUNDS, range: null },
      { stage: "build", model: "opus", grounds: GROUNDS, range: null },
    ] as const;
    expect(judgedModelsOf(judged, new Map([["round", "haiku"], ["inspection", "opus"]] as const))).toEqual({ applies: [], asks: [{ stage: "build", model: "opus", grounds: GROUNDS }] });
  });
});
