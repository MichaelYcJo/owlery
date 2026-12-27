// layer: logic
// What each judgment of a work item's chain writes into its record of
// decisions, and the commit that carries it
// (`src/daemon/judgment-records.ts`): the orchestrator's judgment of
// convergence, Owlery's decision that the rounds are not converging, a
// round's settlement, the weighing of its open `should` findings, the
// orchestrator's fold and its ruling on a stage's questions, with the role a ruling's prompt names and the round its stage
// is listed at. Each case calls a function with the values the chain's run
// holds once the session's answer is read, and starts no process. One case
// has `src/daemon/record-judgment.ts` make a judgment's writes with
// stand-ins for the daemon's acts, where a step is not written. The
// daemon's writes and commits in their order, a hook that
// refuses a commit among them, stand in `chain-judgments.test.ts`,
// `chain-handover.test.ts` and `chain-inspection.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Ruling } from "../src/daemon/chain/judgments";
import { putOffSteps } from "../src/daemon/chain/settlement";
import type { Settled } from "../src/daemon/chain/step";
import { withStep } from "../src/daemon/decision-record-text";
import type { Cost } from "../src/daemon/record-blocks";
import { type JudgmentActs, recordJudgment } from "../src/daemon/record-judgment";
import { type JudgmentRecord, convergenceRecord, foldRecord, rulingRecord, rulingStage, settlementRecord, unconvergedRecord, weighingRecord } from "../src/daemon/judgment-records";

const DIRECTORY = "/worktrees/judged/agentory/threads/1796778497-judged";
const INSIDE = "agentory/threads/1796778497-judged";
const RECORD = join(DIRECTORY, "decisions.md");
const AFTER_ROUND_3 = "chore: record the orchestrator's judgment after round 3";

/** The short id of the text a judgment was made on. */
const BLOB = "0123456789ab";

describe("the record of the orchestrator's judgment of convergence", () => {
  it("writes the yes as a decision of the kind `route` by orchestrator with its grounds and commits the record of decisions under the judgments' subject", () => {
    expect(convergenceRecord(DIRECTORY, 3, { converging: true, grounds: "Each round left fewer findings." })).toEqual({
      writes: [{ is: "decision", decision: { kind: "route", says: "The review rounds are converging after round 3, so the fix pass on its record runs.", grounds: "Each round left fewer findings.", by: "orchestrator" }, unwritten: "its judgment was not written into the work item's record of decisions", withdraws: false }],
      files: [RECORD],
      subject: AFTER_ROUND_3,
    });
  });

  it("writes the no in the sentence that owes the settlement", () => {
    expect(convergenceRecord(DIRECTORY, 2, { converging: false, grounds: "The same finding came back." }).writes[0]).toMatchObject({ decision: { says: "The review rounds are not converging after round 2, so the orchestrator settles its open findings." } });
  });
});

describe("the record of Owlery's decision that the rounds are not converging", () => {
  it("writes the no's sentence by owlery with each chain at its third finding as its grounds, under the judgments' subject", () => {
    const chains = [{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }];
    expect(unconvergedRecord(DIRECTORY, 3, chains)).toEqual({
      writes: [
        {
          is: "decision",
          decision: { kind: "route", says: "The review rounds are not converging after round 3, so the orchestrator settles its open findings.", grounds: "Owlery counted the chains of findings joined by `reopens:` and `recurs:` lines, and an open finding of round 3 stands at a chain's third finding: round-1#1, round-2#1, round-3#1.", by: "owlery" },
          unwritten: "Owlery's decision that the review rounds are not converging was not written into the work item's record of decisions",
          withdraws: false,
        },
      ],
      files: [RECORD],
      subject: AFTER_ROUND_3,
    });
  });
});

describe("the record of a round's settlement", () => {
  const ROUND_RECORD = join(DIRECTORY, "trail", "rounds", "round-3.md");
  const findings = [
    { number: 1, heading: "### 1. The greeting misses its full stop" },
    { number: 2, heading: "### 2. The farewell misses its comma" },
  ];

  it("writes one decision by the settler with each finding's value and grounds and the heavy line of the deferred one, and commits the round's record and the record of decisions", () => {
    const settled = [
      { finding: 1, settles: "fix" as const, grounds: "A one-line fix." },
      { finding: 2, settles: "defer" as const, grounds: "Neither the code nor a policy settles it." },
    ];
    expect(settlementRecord({ directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "orchestrator", findings, branch: "judged", blob: BLOB })).toEqual({
      writes: [
        {
          is: "decision",
          decision: {
            kind: "route",
            says: "Round 3's open findings are settled: round-3#1 fix and round-3#2 defer.",
            grounds: "On round 3's record at blob 0123456789ab: round-3#1: A one-line fix.; round-3#2: Neither the code nor a policy settles it.",
            heavy: "Finding round-3#2 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.",
            by: "orchestrator",
          },
          unwritten: "its settlement was not written into the work item's record of decisions",
          withdraws: false,
        },
      ],
      files: [ROUND_RECORD, RECORD],
      subject: AFTER_ROUND_3,
    });
  });

  it("writes after the decision the step that files the follow-up issues, by owlery whoever settled the round, naming the round's record from the worktree's top on the branch, which takes the decision back where it is not written", () => {
    const settled = [
      { finding: 1, settles: "reject" as const, grounds: "The text is right." },
      { finding: 2, settles: "follow-up" as const, grounds: "A `should` past the rounds." },
    ];
    const { writes } = settlementRecord({ directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "orchestrator", findings, branch: "judged", blob: BLOB });
    expect(writes).toEqual([
      {
        is: "decision",
        decision: { kind: "route", says: "Round 3's open findings are settled: round-3#1 reject and round-3#2 follow-up.", grounds: "On round 3's record at blob 0123456789ab: round-3#1: The text is right.; round-3#2: A `should` past the rounds.", heavy: null, by: "orchestrator" },
        unwritten: "its settlement was not written into the work item's record of decisions",
        withdraws: false,
      },
      {
        is: "step",
        step: {
          does: "File one follow-up issue for each open `should` of round 3 that goes to one: round-3#2.",
          how: `For the finding, file an issue in the repository from its section of \`${INSIDE}/trail/rounds/round-3.md\` on the branch \`judged\`, which the issue names, and which stands on the base once the pull request merged, with the finding's heading as its title: round-3#2, "### 2. The farewell misses its comma". Then mark this step taken.`,
          grounds: 'An open `should` is put off where its fix is not small, or once the rounds stop fixing every finding, and goes to an issue unless the orchestrator said that it costs a `convenience`. Filing an issue leaves the machine, which is the person\'s (docs/architecture.md, "Code runs the order, the orchestrator judges"). The orchestrator on what the finding costs a person: round-3#2 with no word',
          by: "owlery",
        },
        unwritten: "the step that files the follow-up issues was not written into the work item's record of decisions",
        withdraws: true,
      },
    ]);
  });
});

describe("the steps of the findings a judgment puts off, by what each costs (#2015 S14, S15)", () => {
  const findings = [1, 2, 3].map((number) => ({ number, heading: `### ${String(number)}. Finding ${String(number)}` }));
  const putOff = (finding: number, costs?: Cost) => ({ finding, settles: "follow-up" as const, grounds: "Its fix is not small.", ...(costs === undefined ? {} : { costs }) });
  const given = (...settled: Settled[]) => ({ directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "orchestrator", findings, branch: "judged", blob: BLOB });
  const does = ({ writes }: JudgmentRecord) => writes.flatMap((write) => (write.is === "step" ? [[write.step.does, write.step.by]] : []));
  const FILES = ["File one follow-up issue for each open `should` of round 3 that goes to one: round-3#1 and round-3#3.", "owlery"];
  const KEEPS = ["Kept in the list, each open `should` of round 3 that costs a convenience: round-3#2.", "owlery"];

  it("are the one that files and then the one that keeps, by owlery, of a weighing and of a settlement alike, and one alone where the other would name no finding", () => {
    for (const record of [weighingRecord, settlementRecord]) {
      expect(does(record(given(putOff(1, "loses"), putOff(2, "convenience"), putOff(3))))).toEqual([FILES, KEEPS]);
      expect(does(record(given(putOff(1, "stops"), putOff(3, "unsettled"))))).toEqual([FILES]);
      expect(does(record(given(putOff(2, "convenience"))))).toEqual([KEEPS]);
    }
  });

  it("are each marked found where the record holds it from an earlier run, and the one that is owed and not there is written (S18)", () => {
    const settled = given(putOff(1, "loses"), putOff(2, "convenience"), putOff(3));
    const [, files, keeps] = weighingRecord(settled).writes;
    if (files?.is !== "step" || keeps?.is !== "step") throw new Error("the weighing leaves no two steps");
    const found = (text: string) => weighingRecord({ ...settled, left: { text, decision: 9 } }).writes.map((write) => write.found);
    expect([found(""), found(withStep("", files.step)), found(withStep("", keeps.step)), found(withStep(withStep("", files.step), keeps.step))]).toEqual([[9, undefined, undefined], [9, 1, undefined], [9, undefined, 1], [9, 1, 2]]);
  });

  it("take back what the judgment wrote before them where the second is not written, and commit nothing", async () => {
    const did: unknown[] = [];
    let steps = 0;
    const acts = { decided: () => ({ id: 7 }), record: { leftStep: () => ((steps += 1) === 1 ? { id: 8 } : undefined), withdrawn: (id: number, written: unknown) => void did.push([id, written]) }, chainCommit: async () => void did.push("commit") } as unknown as JudgmentActs;
    await expect(recordJudgment(acts, { id: 1 } as Parameters<typeof recordJudgment>[1], DIRECTORY, weighingRecord(given(putOff(1, "loses"), putOff(2, "convenience"))))).rejects.toThrow("the step that keeps the findings that cost a convenience was not written into the work item's record of decisions");
    expect(did).toEqual([[1, { decisions: [7], steps: [8] }]]);
  });
});

describe("a settlement whose blocks the record holds from an earlier run (#1807)", () => {
  const settled = [{ finding: 2, settles: "follow-up" as const, grounds: "A `should` past the rounds." }];
  const findings = [{ number: 2, heading: "### 2. The farewell misses its comma" }];
  const given = { directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "owlery", findings, branch: "judged", blob: BLOB };
  const step = withStep("", { ...putOffSteps(3, settled, findings, `${INSIDE}/trail/rounds/round-3.md`, "judged").files!, by: "owlery" });
  const found = (left: { text: string | null; decision: number | null }) => settlementRecord({ ...given, left }).writes.map((write) => write.found);

  it("marks the decision it is given and the step for the same findings as found, each alone and both, and neither where the record holds none, with the rest of the judgment as it is", () => {
    expect(found({ text: null, decision: null })).toEqual([undefined, undefined]);
    expect(found({ text: "", decision: 7 })).toEqual([7, undefined]);
    expect(found({ text: step, decision: null })).toEqual([undefined, 1]);
    expect(found({ text: step, decision: 7 })).toEqual([7, 1]);
    const { writes, ...rest } = settlementRecord({ ...given, left: { text: step, decision: 7 } });
    const { writes: fresh, ...as } = settlementRecord(given);
    expect(rest).toEqual(as);
    expect(writes).toEqual([{ ...fresh[0], found: 7 }, { ...fresh[1], found: 1 }]);
  });
});

describe("a settlement whose step was not written (`record-judgment.ts#recordJudgment`)", () => {
  it("takes the decision written before it out of the record again, stops with the step's sentence and commits nothing (#1942 S12)", async () => {
    const settled = [{ finding: 2, settles: "follow-up" as const, grounds: "A `should` past the rounds." }];
    const judgment = settlementRecord({ directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "owlery", findings: [{ number: 2, heading: "### 2. The farewell misses its comma" }], branch: "judged", blob: BLOB });
    const did: unknown[] = [];
    const acts = { decided: () => ({ id: 7 }), record: { leftStep: () => undefined, withdrawn: (id: number, written: unknown) => void did.push([id, written]) }, chainCommit: async () => void did.push("commit") } as unknown as JudgmentActs;
    await expect(recordJudgment(acts, { id: 1 } as Parameters<typeof recordJudgment>[1], DIRECTORY, judgment)).rejects.toThrow("the step that files the follow-up issues was not written into the work item's record of decisions");
    expect(did).toEqual([[1, { decisions: [7], steps: [] }]]);
  });
});

describe("the record of a weighing of a round's open `should` findings (#1790)", () => {
  const ROUND_RECORD = join(DIRECTORY, "trail", "rounds", "round-3.md");
  it("writes one decision with the weighing's own sentence and no heavy line, then the step of the findings sent to a follow-up issue, and commits the round's record with the record of decisions; and no step where every finding is fixed (H3, H4, S7)", () => {
    const findings = [
      { number: 1, heading: "### 1. The greeting misses its full stop" },
      { number: 2, heading: "### 2. The farewell misses its comma" },
    ];
    const settled = [
      { finding: 1, settles: "fix" as const, grounds: "A one-line fix." },
      { finding: 2, settles: "follow-up" as const, grounds: "Its fix changes a stored file." },
    ];
    const given = { directory: DIRECTORY, inside: INSIDE, round: 3, settled, by: "orchestrator", findings, branch: "judged", blob: BLOB };
    const record = weighingRecord(given);
    expect(record.writes[0]).toEqual({
      is: "decision",
      decision: { kind: "route", says: "Round 3's open `should` findings are weighed: round-3#1 fix and round-3#2 follow-up.", grounds: "On round 3's record at blob 0123456789ab: round-3#1: A one-line fix.; round-3#2: Its fix changes a stored file.", by: "orchestrator" },
      unwritten: "its weighing was not written into the work item's record of decisions",
      withdraws: false,
    });
    expect(record.writes[1]).toMatchObject({ is: "step", step: { does: "File one follow-up issue for each open `should` of round 3 that goes to one: round-3#2.", by: "owlery" }, withdraws: true });
    expect(record.writes).toHaveLength(2);
    expect(record).toMatchObject({ files: [ROUND_RECORD, RECORD], subject: AFTER_ROUND_3 });
    expect(weighingRecord({ ...given, settled: settled.slice(0, 1) }).writes).toHaveLength(1);
  });
});

describe("the record of the orchestrator's fold", () => {
  it("writes a decision of the kind `fold` by orchestrator in the sentence the gate reads back, under the judgments' subject", () => {
    expect(foldRecord(DIRECTORY, 3, { findings: [1, 2], grounds: "Both findings ask for a second store." })).toEqual({
      writes: [{ is: "decision", decision: { kind: "fold", says: "Findings 1 and 2 of round 3 change the design, so the framer reframes it.", grounds: "Both findings ask for a second store.", by: "orchestrator" }, unwritten: "its fold was not written into the work item's record of decisions", withdraws: false }],
      files: [RECORD],
      subject: AFTER_ROUND_3,
    });
    expect(foldRecord(DIRECTORY, 1, { findings: [], grounds: "No design changes." }).writes[0]).toMatchObject({ decision: { says: "Round 1's open findings change no design." } });
  });
});

describe("the stage of a ruling on a stage's questions", () => {
  it("names the asking stage's role, and lists a build's ruling at round 0 and every other at the asking stage's round", () => {
    expect(rulingStage("build", 2)).toEqual({ by: "crafter", round: 0 });
    expect(rulingStage("round", 2)).toEqual({ by: "proofer", round: 2 });
    expect(rulingStage("fix-pass", 2)).toEqual({ by: "crafter", round: 2 });
    expect(rulingStage("inspection", 2)).toEqual({ by: "inspector", round: 2 });
  });
});

describe("the record of a ruling on a stage's questions", () => {
  const UNWRITTEN = "its rulings were not written into the work item's record of decisions";
  const asks = [{ asks: "Which store holds the drafts?" }, { asks: "Is the old flag still read?" }];

  it("writes each ruling in order, by orchestrator: a step left for the person, a decision of the ruling's kind with its heavy line or none, and a carried question's decision with the carried heavy line, none taken back where a later one is not written", () => {
    const rulings: Ruling[] = [
      { question: 1, is: "step", does: "Rotate the key.", how: "In the console.", grounds: "It leaves the machine." },
      { question: 2, is: "chosen", decided: "The draft store.", grounds: "Easiest to undo.", heavy: "It changes the drafts' place." },
      { question: 3, is: "default", decided: "The old flag.", grounds: "The default.", heavy: null },
      { question: 2, is: "defer", grounds: "Neither settles it." },
      { question: 5, is: "defer", grounds: "Asked of nothing." },
    ];
    expect(rulingRecord(DIRECTORY, "inspection", 2, rulings, asks).writes).toEqual([
      { is: "step", step: { does: "Rotate the key.", how: "In the console.", grounds: "It leaves the machine.", by: "orchestrator" }, unwritten: UNWRITTEN, withdraws: false },
      { is: "decision", decision: { kind: "chosen", says: "The draft store.", grounds: "Easiest to undo.", heavy: "It changes the drafts' place.", by: "orchestrator" }, unwritten: UNWRITTEN, withdraws: false },
      { is: "decision", decision: { kind: "default", says: "The old flag.", grounds: "The default.", heavy: null, by: "orchestrator" }, unwritten: UNWRITTEN, withdraws: false },
      {
        is: "decision",
        decision: { kind: "route", says: "The inspector's question is carried to the person: Is the old flag still read?", grounds: "Neither settles it.", heavy: "The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it.", by: "orchestrator" },
        unwritten: UNWRITTEN,
        withdraws: false,
      },
      {
        is: "decision",
        decision: { kind: "route", says: "The inspector's question is carried to the person: ", grounds: "Asked of nothing.", heavy: "The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it.", by: "orchestrator" },
        unwritten: UNWRITTEN,
        withdraws: false,
      },
    ]);
  });

  it("opens the grounds of each ruling on an inspector's question with the run that asked, a step's, a decision's and a carried question's (#1807, H1)", () => {
    const rulings: Ruling[] = [
      { question: 1, is: "step", does: "Rotate the key.", how: "In the console.", grounds: "It leaves the machine." },
      { question: 1, is: "chosen", decided: "The draft store.", grounds: "Easiest to undo.", heavy: null },
      { question: 1, is: "defer", grounds: "Neither settles it." },
    ];
    const grounds = rulingRecord(DIRECTORY, "inspection", 2, rulings, asks, { run: 3, blob: BLOB }).writes.map((write) => (write.is === "step" ? write.step.grounds : write.decision.grounds));
    expect(grounds).toEqual(["On the inspector's question of run 3, inspection.md at blob 0123456789ab: It leaves the machine.", "On the inspector's question of run 3, inspection.md at blob 0123456789ab: Easiest to undo.", "On the inspector's question of run 3, inspection.md at blob 0123456789ab: Neither settles it."]);
  });

  it("opens the grounds of the ruling on a question the record holds with the question's id, a step's and a decision's, and of no other (#1969)", () => {
    const rulings: Ruling[] = [
      { question: 1, is: "step", does: "Rotate the key.", how: "In the console.", grounds: "It leaves the machine." },
      { question: 2, is: "chosen", decided: "The draft store.", grounds: "Easiest to undo.", heavy: null },
      { question: 3, is: "default", decided: "The old flag.", grounds: "The default.", heavy: null },
    ];
    const grounds = rulingRecord(DIRECTORY, "round", 2, rulings, [{ asks: "Who rotates it?", id: 7 }, { asks: "Which store?", id: 9 }, { asks: "Which flag?" }]).writes.map((write) => (write.is === "step" ? write.step.grounds : write.decision.grounds));
    expect(grounds).toEqual(["On question 7: It leaves the machine.", "On question 9: Easiest to undo.", "The default."]);
  });

  it("commits the record of decisions under the ruling's subject for an inspector's question", () => {
    const { files, subject } = rulingRecord(DIRECTORY, "inspection", 2, [], asks);
    expect({ files, subject }).toEqual({ files: [RECORD], subject: "chore: record the orchestrator's ruling on the inspector's question" });
  });

  it("commits a build's ruling under the judgment during the build of the phase, and a round's and a fix pass's under the judgment after the round", () => {
    const committed = (asked: Parameters<typeof rulingRecord>[1]): Pick<ReturnType<typeof rulingRecord>, "files" | "subject"> => {
      const { files, subject } = rulingRecord(DIRECTORY, asked, 3, [], asks);
      return { files, subject };
    };
    expect(committed("build")).toEqual({ files: [RECORD], subject: "chore: record the orchestrator's judgment during the build of phase 3" });
    expect(committed("round")).toEqual({ files: [RECORD], subject: AFTER_ROUND_3 });
    expect(committed("fix-pass")).toEqual({ files: [RECORD], subject: AFTER_ROUND_3 });
  });
});
