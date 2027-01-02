// layer: logic
// The orchestrator's judgments in a work item's chain: the reading of its
// answers, and the prompts of convergence, fold, ruling and route. Each case
// calls the reader or the prompt with the text or the facts it is given.
import { describe, expect, it } from "vitest";
import { ChainStop, stageName, stoppedSays } from "../src/daemon/chain/says";
import { PROMPT_DIFF_CHARS } from "../src/daemon/chain/prompts";
import { convergenceDecided, foldDecided } from "../src/daemon/chain/own-lines";
import { convergedOf, convergenceOf, convergencePrompt, foldOf, foldPrompt, foldsOf, rulingPrompt, rulingsOf, routeJudgmentOf, routePrompt, ROUTE_HISTORY_ITEMS, costsOf, routeHistory, routeJudgedSays } from "../src/daemon/chain/judgments";
import type { DecisionBlock } from "../src/daemon/decision-record-text";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { OWL_CHAIN_SKELETON } from "../src/shared/protocol-skeletons";
import { asksFold, deferBlock, foldBlock, convergenceBlock, givenQuestions, rulingBlock } from "./chain-roles";
import { DIRECTORY, NAME } from "./chain-work-item";

/** The top of the work item's worktree, which a stage's prompt names by its absolute path. */
const WORKTREE = "/repos/owlery-wt-2";

describe("the orchestrator's answer", () => {
  const refused = (read: () => unknown): string => {
    try {
      read();
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("is its judgment of convergence where it holds one block that reads yes or no, with its grounds, whatever stands around the block", () => {
    expect(convergenceOf(`I read both records.\n\n${convergenceBlock("yes", "Each round found less.")}\nThat is all.\n`)).toEqual({ converging: true, grounds: "Each round found less." });
    expect(convergenceOf(convergenceBlock("no", "Round 3 reopened round 1's finding."))).toEqual({ converging: false, grounds: "Round 3 reopened round 1's finding." });
  });

  it("is no judgment where it holds no such block or more than one, and where the reader refuses the block", () => {
    expect(refused(() => convergenceOf("The rounds are converging: yes."))).toBe("its answer holds no judgment: no `aicd` block of it opens with `converging:`");
    expect(refused(() => convergenceOf(`${convergenceBlock("yes")}\n${convergenceBlock("no")}`))).toBe("its answer holds 2 blocks that open with `converging:`, and a judgment is one");
    expect(refused(() => convergenceOf("```aicd\nconverging: maybe\ngrounds: Unsure.\n```\n"))).toBe("the reader refuses line 2 of its judgment: `converging: maybe` does not read whole as `converging: <value>`: it is `yes` or `no`");
    expect(refused(() => convergenceOf("```aicd\nconverging: yes\n```\n"))).toBe("the reader refuses line 1 of its judgment: the judgment block holds no `grounds:` line, and it holds one");
  });

  it("is its fold where it holds one block that reads yes with findings the round leaves open, or no with none, with its grounds, whatever stands around the block (#55, scenario 6)", () => {
    expect(foldOf(`I read round 1 and the frame.\n\n${foldBlock("yes", [3, 1], "Finding 1 needs a record the frame does not hold.")}\nThat is all.\n`, [1, 2, 3])).toEqual({ fold: true, findings: [1, 3], grounds: "Finding 1 needs a record the frame does not hold." });
    expect(foldOf(foldBlock("no", [], "Each finding is a fix in the code."), [1])).toEqual({ fold: false, findings: [], grounds: "Each finding is a fix in the code." });
  });

  it("is no fold where it holds no such block or more than one, where the reader refuses the block, and where it names a finding twice or one the round does not leave open (#55, scenario 6)", () => {
    expect(refused(() => foldOf("No finding changes the design.", [1]))).toBe("its answer holds no fold: no `aicd` block of it opens with `fold:`");
    expect(refused(() => foldOf(`${foldBlock("no")}\n${foldBlock("yes", [1])}`, [1]))).toBe("its answer holds 2 blocks that open with `fold:`, and a fold is one");
    expect(refused(() => foldOf("```aicd\nfold: maybe\ngrounds: Unsure.\n```\n", [1]))).toBe("the reader refuses line 2 of its fold: `fold: maybe` does not read whole as `fold: <value>`: it is `yes` or `no`");
    expect(refused(() => foldOf("```aicd\nfold: no\nfindings: 1\ngrounds: None.\n```\n", [1]))).toBe("the reader refuses line 1 of its fold: the fold block answers `no` and names findings: a fold of no finding names none");
    expect(refused(() => foldOf(foldBlock("yes", [1, 1]), [1]))).toBe("its answer folds finding 1 twice");
    expect(refused(() => foldOf(foldBlock("yes", [1, 4]), [1, 2]))).toBe("its answer folds finding 4, and the round leaves open findings 1 and 2 alone");
  });

  it("records a fold as a decision whose sentence names the round and the findings it folds, and reads back from a record each fold of that sentence, and no decision of another kind or of another sentence (#55, Scope item 7)", () => {
    expect([foldDecided(1, []), foldDecided(1, [2]), foldDecided(3, [2, 3]), foldDecided(2, [1, 4, 5])]).toEqual([
      "Round 1's open findings change no design.",
      "Finding 2 of round 1 changes the design, so the framer reframes it.",
      "Findings 2 and 3 of round 3 change the design, so the framer reframes it.",
      "Findings 1, 4 and 5 of round 2 change the design, so the framer reframes it.",
    ]);
    const decision = (kind: DecisionBlock["kind"], decided: string): Pick<DecisionBlock, "kind" | "decided" | "grounds"> => ({ kind, decided, grounds: `Grounds of ${decided}` });
    expect(
      foldsOf([
        decision("fold", foldDecided(1, [])),
        decision("route", foldDecided(2, [1])),
        decision("fold", foldDecided(3, [2, 3])),
        decision("fold", "The orchestrator folds round 4."),
        // A sentence the daemon's own form does not spell so, though its words are near, is none.
        decision("fold", "Finding 2 and 3 of round 5 change the design, so the framer reframes it."),
        decision("fold", foldDecided(2, [1, 4, 5])),
      ]),
    ).toEqual([
      { round: 1, findings: [], grounds: `Grounds of ${foldDecided(1, [])}` },
      { round: 3, findings: [2, 3], grounds: `Grounds of ${foldDecided(3, [2, 3])}` },
      { round: 2, findings: [1, 4, 5], grounds: `Grounds of ${foldDecided(2, [1, 4, 5])}` },
    ]);
  });

  it("is read back from the record of decisions as the rounds after which it answered yes, and apart from them those after which it answered no, where the `no` an earlier build recorded, that the chain stops for the person, is none (#538, Alternatives row 10a)", () => {
    const decisions = [
      { kind: "route" as const, decided: convergenceDecided(2, true) },
      { kind: "route" as const, decided: convergenceDecided(3, false) },
      { kind: "route" as const, decided: "The review rounds are not converging after round 4, so the chain stops for the person." },
      { kind: "fold" as const, decided: convergenceDecided(5, false) },
      { kind: "route" as const, decided: convergenceDecided(6, true) },
    ];
    expect(convergenceDecided(3, false)).toBe("The review rounds are not converging after round 3, so the orchestrator settles its open findings.");
    expect(convergedOf(decisions, true)).toEqual([2, 6]);
    expect(convergedOf(decisions, false)).toEqual([3]);
  });

  it("is its rulings where it holds one for each question it was given: a decision of its kind with what was decided and its weight, or a step with what it does and how, each with its grounds, in the questions' order (#55, scenario 8)", () => {
    const step = rulingBlock(2, "step", null, "A push to a branch the person merges leaves the machine.", { does: "Push the branch to `origin`.", how: "`git push origin HEAD`" });
    const chosen = rulingBlock(3, "chosen", "The ledger keeps the new field as an optional key.", "No document names the format, and an optional key is the choice easiest to undo.", { heavy: "A record format that a later build reads." });
    const answer = `${step}\nAnd the first:\n\n${rulingBlock(1, "default", "The fix starts from main.", "The question's default, and `docs/roadmap.md` names no other base.")}\n${chosen}`;
    expect(rulingsOf(answer, 3)).toEqual([
      { question: 1, is: "default", decided: "The fix starts from main.", grounds: "The question's default, and `docs/roadmap.md` names no other base.", heavy: null },
      { question: 2, is: "step", does: "Push the branch to `origin`.", how: "`git push origin HEAD`", grounds: "A push to a branch the person merges leaves the machine." },
      { question: 3, is: "chosen", decided: "The ledger keeps the new field as an optional key.", grounds: "No document names the format, and an optional key is the choice easiest to undo.", heavy: "A record format that a later build reads." },
    ]);
    expect(rulingsOf(rulingBlock(1, "scope", "The protocol stays as it is.", "The frame's scope names no such change."), 1).map((ruling) => ruling.is)).toEqual(["scope"]);
    expect(rulingsOf(rulingBlock(1, "answered", "It may.", "Read in the frame."), 1).map((ruling) => ruling.is)).toEqual(["answered"]);
  });

  it("reads a `defer` ruling as the question's grounds alone where the ruling on an inspector's question past the ceiling may carry it, and refuses it in any other ruling (#538 H3)", () => {
    const grounds = "Neither the frame nor a policy says whether the build may read the frame so.";
    expect(rulingsOf(deferBlock(1, grounds), 1, true)).toEqual([{ question: 1, is: "defer", grounds }]);
    expect(rulingsOf(`${rulingBlock(1, "answered", "It may.", "Read in the frame.")}\n${deferBlock(2, grounds)}`, 2, true).map((ruling) => ruling.is)).toEqual(["answered", "defer"]);
    for (const defers of [undefined, false]) expect(refused(() => rulingsOf(deferBlock(1, grounds), 1, defers))).toBe("its answer rules on question 1 as `defer`, which only the ruling on an inspector's question past the ceiling of rulings may give");
  });

  it("is no ruling where a question has none, where two rule on one, where one rules on a number that is no question's, and where the reader refuses a block", () => {
    const one = rulingBlock(1, "answered", "It may.", "Read in the frame.");
    expect(refused(() => rulingsOf(one, 2))).toBe("its answer holds no ruling on question 2: no `aicd` block of it opens with `rules: 2 `");
    expect(refused(() => rulingsOf("I would park both.", 2))).toBe("its answer holds no ruling on questions 1 and 2: no `aicd` block of it opens with `rules: 1 `");
    expect(refused(() => rulingsOf(`${one}\n${one}`, 1))).toBe("its answer rules on question 1 twice");
    expect(refused(() => rulingsOf(`${one}\n${rulingBlock(2, "chosen", "Wait.", "A credential.")}`, 1))).toBe("its answer rules on question 2, and it was given one question");
    expect(refused(() => rulingsOf(`${one}\n${rulingBlock(3, "chosen", "Wait.", "A credential.")}`, 2))).toBe("its answer rules on question 3, and it was given 2 questions");
    expect(refused(() => rulingsOf("```aicd\nrules: 1 scope\ngrounds: The frame.\n```\n", 1))).toBe("the reader refuses line 1 of its ruling: the ruling block holds no `decided:` line, and every ruling but `step` says what was decided");
    // A park, which an orchestrator of an earlier bundle answers, is no ruling: no question waits for the person past the batch.
    expect(refused(() => rulingsOf("```aicd\nrules: 1 park\ngrounds: Only the person approves a push.\n```\n", 1))).toBe(
      "the reader refuses line 2 of its ruling: `rules: 1 park` does not read whole as `rules: <value>`: it is `<question> <ruling>`: the question's number, a whole number from 1 with no leading zero and at most 15 digits, and one of `default`, `scope`, `answered`, `chosen`, `step` and `defer`",
    );
    expect(refused(() => rulingsOf("```aicd\nrules: 1 route\ndecided: Go on.\ngrounds: The frame.\n```\n", 1))).toContain("the reader refuses line 2 of its ruling: `rules: 1 route` does not read whole");
  });

  /** An answer's block of the judgment of a route, with a `look:` line where one is given. */
  const routeBlock = (route: string, grounds = "One heading's words change.", look: string | null = null): string => `\`\`\`aicd\nroute: ${route}\ngrounds: ${grounds}\n${look === null ? "" : `look: ${look}\n`}\`\`\`\n`;
  const LOOK = "Open `site/index.html` in a browser and read the hero.";

  it("is its judgment of the route where it holds one block that names one of the four routes with its grounds, and a look under direct alone, whatever stands around the block", () => {
    expect(routeJudgmentOf(`I read the issue and the diff.\n\n${routeBlock("inspection")}\nThat is all.\n`)).toEqual({ route: "inspection", grounds: "One heading's words change.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("whole", "It changes the protocol."))).toEqual({ route: "whole", grounds: "It changes the protocol.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("review", "A reviewer's reading decides it, and the run stops at the branch."))).toEqual({ route: "review", grounds: "A reviewer's reading decides it, and the run stops at the branch.", look: null, models: [] });
    expect(routeJudgmentOf(routeBlock("direct", "The person's eye decides the hero's tone.", LOOK))).toEqual({ route: "direct", grounds: "The person's eye decides the hero's tone.", look: LOOK, models: [] });
  });

  it("is, under the skeleton inspection-alone, its judgment of the route only where the block names the inspection alone or direct, and refuses the whole Owl Chain and the review alone with a sentence that names the routes it holds and the skeleton (acceptance row 5)", () => {
    expect(routeJudgmentOf(routeBlock("inspection"), "inspection-alone")).toMatchObject({ route: "inspection" });
    expect(routeJudgmentOf(routeBlock("direct", "The person's eye decides.", LOOK), "inspection-alone")).toMatchObject({ route: "direct", look: LOOK });
    for (const named of ["whole", "review", "left", "none"]) expect(refused(() => routeJudgmentOf(routeBlock(named), "inspection-alone")), named).toBe(`the orchestrator chooses the inspection alone or direct under the skeleton inspection-alone, and the answer named \`${named}\``);
    // Named or not, the Owl Chain's skeleton judges among the four.
    expect(routeJudgmentOf(routeBlock("whole"), "rounds-then-inspection")).toMatchObject({ route: "whole" });
  });

  it("is refused where its block names a route outside the four, where a judgment of direct names no look and another route names one, where it holds no such block or more than one, and where the reader refuses the block", () => {
    for (const named of ["none", "Whole", "Direct", "left to the orchestrator", "inspection alone"]) expect(refused(() => routeJudgmentOf(routeBlock(named))), named).toBe(`the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named \`${named}\``);
    expect(refused(() => routeJudgmentOf(routeBlock("direct")))).toBe("a judgment of direct names what the person looks at on a `look:` line, and the answer holds none");
    for (const named of ["whole", "inspection", "review"]) expect(refused(() => routeJudgmentOf(routeBlock(named, "Small.", LOOK))), named).toBe(`a \`look:\` line stands under a judgment of direct alone, and the answer named \`${named}\``);
    expect(refused(() => routeJudgmentOf("The inspection alone will do."))).toBe("its answer names no route: no `aicd` block of it opens with `route:`");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}\n${routeBlock("inspection")}`))).toBe("its answer holds 2 blocks that open with `route:`, and a judgment is one");
    expect(refused(() => routeJudgmentOf("```aicd\nroute: inspection\n```\n"))).toBe("the reader refuses line 1 of its judgment of the route: the route block holds no `grounds:` line, and it holds one");
    expect(refused(() => routeJudgmentOf("```aicd\nroute: inspection\ngrounds: Small.\nread: nothing built\n```\n"))).toBe("the reader refuses line 4 of its judgment of the route: `read: nothing built` is no field of a route block, which takes `route:`, `grounds:` and `look:`, each written `<key>: <value>`");
    expect(refused(() => routeJudgmentOf(`\`\`\`aicd\nroute: direct\ngrounds: Small.\nlook: ${LOOK}\nlook: And the footer.\n\`\`\`\n`))).toBe("the reader refuses line 5 of its judgment of the route: a second `look:` line: a route block holds one");
  });

  /** An answer's block of a recommendation of a model. */
  const recommendBlock = (stage: string, model: string, grounds = "The change is one heading's words."): string => `\`\`\`aicd\nrecommend: ${stage}\nmodel: ${model}\ngrounds: ${grounds}\n\`\`\`\n`;

  it("holds the orchestrator's recommendations of a model for the stages after the batch, in the answer's order, beside its judgment of the route, with no range where its prompt listed no stage (scenario 15)", () => {
    const answer = `${routeBlock("inspection")}\n${recommendBlock("round", "sonnet")}\nAnd the inspection:\n\n${recommendBlock("inspection", "fable", "It reads the protocol.")}`;
    expect(routeJudgmentOf(answer).models).toEqual([
      { stage: "round", model: "sonnet", grounds: "The change is one heading's words.", range: null },
      { stage: "inspection", model: "fable", grounds: "It reads the protocol.", range: null },
    ]);
  });

  it("holds each choice with the person's range of its stage as its prompt listed the stage, the frame's among them, and none for a stage listed with no range (#699, scenarios 7, 9 and 14)", () => {
    const open = [{ stage: "frame", range: { lowest: "sonnet", highest: "fable" } }, { stage: "round", range: { lowest: "sonnet", highest: "opus" } }, { stage: "inspection", range: null }] as const;
    const answer = `${routeBlock("whole")}${recommendBlock("inspection", "fable")}${recommendBlock("frame", "fable")}${recommendBlock("round", "haiku")}`;
    expect(routeJudgmentOf(answer, OWL_CHAIN_SKELETON, open).models).toEqual([
      { stage: "inspection", model: "fable", grounds: "The change is one heading's words.", range: null },
      { stage: "frame", model: "fable", grounds: "The change is one heading's words.", range: { lowest: "sonnet", highest: "fable" } },
      { stage: "round", model: "haiku", grounds: "The change is one heading's words.", range: { lowest: "sonnet", highest: "opus" } },
    ]);
  });

  it("is refused where a recommendation names the frame or a stage that is none, a model that is none of the choices, a stage twice, or a block the reader refuses (scenario 15)", () => {
    for (const stage of ["frame", "gate"]) expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock(stage, "sonnet")}`)), stage).toBe(`a \`recommend:\` block names \`${stage}\`, and the orchestrator recommends a model for a stage of build, round, fix-pass, inspection or judgment`);
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock("round", "gpt")}`))).toBe("a `recommend:` block names the model `gpt`, and a model is one of fable, opus, sonnet or haiku");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock("round", "sonnet")}${recommendBlock("round", "haiku")}`))).toBe("the answer recommends a model for `round` twice");
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}\`\`\`aicd\nrecommend: round\ngrounds: Small.\n\`\`\`\n`))).toBe("the reader refuses line 5 of its recommendation of a model: the recommend block holds no `model:` line, and it holds one");
  });

  it("is refused, under a skeleton that runs no review round, where a recommendation names a round or a fix pass, as a stage the batch does not ask about is (acceptance row 7)", () => {
    for (const stage of ["round", "fix-pass"]) expect(refused(() => routeJudgmentOf(`${routeBlock("inspection")}${recommendBlock(stage, "sonnet")}`, "inspection-alone")), stage).toBe(`a \`recommend:\` block names \`${stage}\`, and the orchestrator recommends a model for a stage of build, inspection or judgment`);
    expect(routeJudgmentOf(`${routeBlock("inspection")}${recommendBlock("build", "haiku")}`, "inspection-alone").models).toEqual([{ stage: "build", model: "haiku", grounds: "The change is one heading's words.", range: null }]);
    expect(routeJudgmentOf(`${routeBlock("inspection")}${recommendBlock("round", "sonnet")}`, "rounds-then-inspection").models).toEqual([{ stage: "round", model: "sonnet", grounds: "The change is one heading's words.", range: null }]);
  });

  it("is refused where a choice names a stage its prompt did not list, one whose range holds one model or the frame with no range among them, and names the stages it listed, or that it listed none (#699, scenario 11)", () => {
    const open = [{ stage: "build", range: null }, { stage: "fix-pass", range: { lowest: "sonnet", highest: null } }] as const;
    for (const stage of ["round", "frame"]) expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock(stage, "sonnet")}`, OWL_CHAIN_SKELETON, open)), stage).toBe(`a \`recommend:\` block names \`${stage}\`, and its prompt lists the stages whose model the orchestrator chooses: build and fix-pass`);
    expect(refused(() => routeJudgmentOf(`${routeBlock("whole")}${recommendBlock("build", "sonnet")}`, OWL_CHAIN_SKELETON, []))).toBe("a `recommend:` block names `build`, and its prompt lists no stage whose model the orchestrator chooses");
  });
});

describe("a judgment's prompt", () => {
  it("gives the judgment of convergence its round, the directory, every round record, the record of decisions where one stands, that Owlery counted the chains and none reaches its third finding, and the block its answer holds (#801 H5)", () => {
    const prompt = convergencePrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2], decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment after review round 2 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The round records, the oldest first: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "Round 2 left a finding open, and a fix pass on its record is owed. Owlery counted the chains of findings the records' `reopens:` and `recurs:` lines make, and no open finding of round 2 stands at a chain's third finding. Judge from the records whether the review rounds are converging. Your answer holds one `aicd` block, written so:",
      "",
      "```aicd",
      "converging: <yes or no>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records the answer as a decision made without asking. `yes` starts the fix pass, and `no` is followed by the settlement of the round's open findings, where Owlery puts each open `should` off to the person and you fix, reject or carry each other to the person, and the chain does not stop. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    expect(convergencePrompt({ round: 3, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2, 3], decisions: false }).shown).not.toContain("decisions.md");
    expect(givenQuestions(prompt.shown)).toBe(0);
  });

  it("gives the fold before a fix pass its round, the directory, the frame, the round's record with its open findings, each with the kind its `kind:` line gives or that its block gives none, the record of decisions where one stands, which kinds ground on the frame, and the block its answer holds (#55, Scope item 7; S2, S3 and H4 of #700's first work item)", () => {
    // Finding 4 is closed, so its kind is named nowhere.
    const findings = [
      { number: 1, kind: "frame gap" as const },
      { number: 2, kind: "unforeseen defect" as const },
      { number: 3, kind: null },
      { number: 4, kind: "decision changed" as const },
    ];
    const prompt = foldPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, open: [1, 2, 3], findings, decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The fold after review round 1 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The frame: \`${DIRECTORY}/frame/design.md\`, \`${DIRECTORY}/frame/plan.md\` and \`${DIRECTORY}/frame/questions.md\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-1.md\`, whose open findings are 1, 2 and 3, each with the kind its \`kind:\` line gives:`,
      "  - finding 1: `frame gap`",
      "  - finding 2: `unforeseen defect`",
      "  - finding 3: its block gives no kind",
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "Round 1 left findings open, and a fix pass on its record is owed. Judge from the records whether an open finding changes the design: whether the frame's scope, its scenarios, its data and interfaces or its plan must change for the fix to hold. A finding of the kind `handover mismatch`, `decision changed` or `frame gap` grounds on the frame. The kind is the proofer's reading and decides nothing: judge each open finding from its block and the frame. Your answer holds one `aicd` block, written so:",
      "",
      "```aicd",
      "fold: <yes or no>",
      "findings: <under yes alone: the open findings that change the design, by number, joined by `, `>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records the answer as a decision made without asking. `yes` starts the framer, which rewrites the frame for those findings before the fix pass, and `no` starts the fix pass on the frame as it stands. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    const alone = foldPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, open: [3], findings: [], decisions: false }).shown;
    expect(alone).not.toContain("decisions.md");
    // A finding the reader gave no kind, or that the findings given do not hold, is named as giving none.
    expect(alone).toContain("whose open finding is 3, with the kind its `kind:` line gives:\n  - finding 3: its block gives no kind\n\n");
    expect(givenQuestions(prompt.shown)).toBe(0);
    expect(asksFold(prompt.shown)).toBe(true);
  });

  it("gives the judgment on a stage's questions who asks and in which stage, each question under its number with its grounds, its options and its default, and the block its answer holds for each", () => {
    const asks = [
      { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release", implies: "" }], default: "main" },
      { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", options: [], default: null },
    ];
    const prompt = rulingPrompt({ round: 1, worktree: WORKTREE, directory: DIRECTORY, by: "crafter", asked: "fix-pass", asks, decisions: true });
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment after review round 1 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "- Who asks: the crafter, in the fix pass of round 1",
      "",
      "Its questions:",
      "",
      "1. Which base does the fix start from?",
      "   - Why the crafter cannot answer it: No document names the base of a hotfix.",
      "   - Option `main`: The release's fixes are not in it.",
      "   - Option `release`",
      "   - Its default: `main`",
      "2. May the pass change the protocol?",
      "   - Why the crafter cannot answer it: The frame names no such change.",
      "",
      "Decide each question from the code and the policy: no question waits for the person. Where no document and no default answers one, take the choice easiest to undo, as `chosen`. Where its answer is an action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push, leave the action to the person as a `step`. Your answer holds one `aicd` block for each question, written so:",
      "",
      "```aicd",
      "rules: <the question's number> <default, scope, answered, chosen or step>",
      "decided: <what was decided, on one line; a step holds no such line>",
      "does: <under step alone: what the action does, on one line>",
      "how: <under step alone: the command or the instructions that take it, on one line>",
      "heavy: <at most one, and none under step: why the decision is costly to undo, where it is, as a data format, an outside API's design or a migration is>",
      "grounds: <why, on one line>",
      "```",
      "",
      "Owlery records each decision as one made without asking, shows a heavy one to the person first and at the top of the pull request, and leaves each step for the person while the work goes on. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(prompt.diff).toBe("");
    const one = rulingPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, by: "proofer", asked: "round", asks: asks.slice(1), decisions: false }).shown;
    expect(one).toContain("- Who asks: the proofer, in review round 2\n\nIts question:\n\n1. May the pass");
    expect(one).not.toContain("decisions.md");
    expect([givenQuestions(prompt.shown), givenQuestions(one)]).toEqual([2, 1]);
    // A build's questions are asked during the build of its phase, which the round holds (Scope item 10 of #54).
    const built = rulingPrompt({ round: 2, worktree: WORKTREE, directory: DIRECTORY, by: "crafter", asked: "build", asks: asks.slice(1), decisions: false }).shown;
    expect(built.split("\n")[0]).toBe(`The judgment during the build of phase 2 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`);
    expect(built).toContain("- Who asks: the crafter, in the build of phase 2\n");
  });

  const threads = DIRECTORY.slice(0, DIRECTORY.lastIndexOf("/"));
  const built = { worktree: WORKTREE, directory: DIRECTORY, issue: true, base: "main", built: true, paths: [{ path: "src/daemon/view.ts", added: 3, removed: 1 }, { path: "docs/design.md", added: 2, removed: 0 }], diff: "diff --git a/src/daemon/view.ts b/src/daemon/view.ts\n", history: ["owlery/greet: 2 review rounds; rounds, fix passes and judgments $1.20; broad gate and inspection $0.40", "owlery/sort: no review round; rounds, fix passes and judgments $0.00; broad gate and inspection $0.35"], musts: [{ directory: `${threads}/1700000100-check`, paths: ["pr-check/chain_check.py", "test/a.test.ts"] }, { directory: `${threads}/1700000200-view`, paths: ["src/daemon/view.ts"] }], destination: "open the pull request" as const, merge: "Owlery" as const, models: null, count: { paths: ["src/daemon/view.ts", "docs/design.md"], lines: 6, small: false, notices: [], why: null, bound: 50 } };
  /** How the judgment of the route opens its sentence on the count of `Small change`, against `main`. */
  const COUNTED = "By the count of `Small change`, as the pull request check makes it, the commits from `main` to the head are";

  it("gives the judgment of the route the directory, the routing, the issue's record, the folder of earlier work items' records, the four routes with what each runs, the person's destination and delegated merge with where a route with no inspection ends, the block its answer holds with its look under direct, the earlier work items' costs, and each path the branch changed with its lines and the diff", () => {
    const prompt = routePrompt(built);
    expect(prompt.shown.split("\n")).toEqual([
      `The judgment of the route of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The routing: \`${DIRECTORY}/routing.md\``,
      `- The issue: \`${DIRECTORY}/issue.md\``,
      `- The records of the repository's earlier work items: \`${threads}/\``,
      "",
      "The person left the route to you. Choose one, by the rule of your definition: `whole`, review rounds with their fix passes, the broad gate and the inspection; `inspection`, the broad gate and the inspection, with no review round; `review`, review rounds with their fix passes, with no broad gate and no inspection; `direct`, no review round, broad gate or inspection, with the person's look left as their step.",
      "",
      `The person chose "Open the pull request", and delegated the merge to Owlery. A route with no inspection ends at the branch whatever the destination: the Owl Chain opens no pull request without a cleared inspection, and merges only an inspected one, and a pull request a person opens from the branch fails the inspection's check unless the branch is a hotfix branch.`,
      "",
      "Your answer holds one `aicd` block, written so:",
      "",
      "```aicd",
      "route: <whole, inspection, review or direct>",
      "grounds: <what decided it, on one line>",
      "look: <under direct alone: what the person looks at and how, on one line>",
      "```",
      "",
      "Owlery writes the route you chose into the routing's rows and your grounds into its `route` block, and commits it. Write no file and run no command: read the files of that worktree.",
      "",
      "What the repository's earlier work items cost, the most recent first:",
      "- owlery/greet: 2 review rounds; rounds, fix passes and judgments $1.20; broad gate and inspection $0.40",
      "- owlery/sort: no review round; rounds, fix passes and judgments $0.00; broad gate and inspection $0.35",
      "",
      "The earlier work items whose round records hold a `must` finding, each with the files that its `must` findings and their close blocks name:",
      `- \`${threads}/1700000100-check\`: \`pr-check/chain_check.py\`, \`test/a.test.ts\``,
      `- \`${threads}/1700000200-view\`: \`src/daemon/view.ts\``,
      "",
      "The branch changed these paths outside the work item's directory against `main`, with the lines each added and removed:",
      "- `src/daemon/view.ts`: 3 added, 1 removed",
      "- `docs/design.md`: 2 added, 0 removed",
      "",
      `${COUNTED} not small: outside the tests and the work item's directory they change \`src/daemon/view.ts\` and \`docs/design.md\`, 6 lines in all, where a small change holds one such path or none and fewer lines than the key's bound of 50.`,
      "",
    ]);
    expect(prompt.diff).toBe("Their diff:\n\ndiff --git a/src/daemon/view.ts b/src/daemon/view.ts\n");
    expect(givenQuestions(prompt.shown)).toBe(0);
  });

  it("gives the judgment of the route, where it is given the models, each stage open to its choice with its model in force, where it came from and whether its choice is applied inside the person's range or asked, the frame among them where its range lists it, the lines of the record and how many entries named no model, and the block of a choice, after the block of the route (scenario 15, #699 scenarios 3 and 10)", () => {
    const stages = [
      { role: "framer", stage: "frame", model: "opus", from: "workflow" },
      { role: "proofer", stage: "round", model: "sonnet", from: "person" },
      { role: "crafter", stage: "fix-pass", model: null, from: "cli" },
      { role: "inspector", stage: "inspection", model: "sonnet", from: "range" },
    ] as const;
    // The inspection's range of one model lists no inspection.
    const open = [{ stage: "frame", range: { lowest: "sonnet", highest: null } }, { stage: "round", range: { lowest: "sonnet", highest: "opus" } }, { stage: "fix-pass", range: null }] as const;
    const record = [
      { stage: "round", model: "opus", runs: 7, stopped: 1, meanCostUsd: 0.84, converted: true, guessed: false, workItems: 3, meanRounds: 2.33, cleared: { workItems: 1, meanRounds: 5, above: 0 } },
      { stage: "round", model: "sonnet", runs: 4, stopped: 0, meanCostUsd: null, converted: false, guessed: false, workItems: 0, meanRounds: null, cleared: { workItems: 3, meanRounds: 2.33, above: 1 } },
      { stage: "round", model: "haiku", runs: 1, stopped: 0, meanCostUsd: null, converted: false, guessed: false, workItems: 1, meanRounds: 2 },
    ] as const;
    const shown = routePrompt({ ...built, models: { stages, open, record, unnamed: 4 } }).shown;
    const from = shown.indexOf("Owlery applies with no question");
    expect(from).toBeGreaterThan(shown.indexOf("Owlery writes the route you chose"));
    expect(shown.slice(from, shown.indexOf("What the repository's earlier work items cost")).split("\n")).toEqual([
      "Owlery applies with no question the model you choose for a stage the person gave a range, inside that range, and brings a model outside it to the range's nearest end. The work item's batch asks the person the model you recommend for a stage with no range. The stages whose model is yours to choose, each with the model it runs on now, where that model comes from, and the person's range for it:",
      "- `frame`, the framer's: `opus`, the workflow's; its range is Sonnet and above, so your choice is applied",
      "- `round`, the proofer's: `sonnet`, the person's default; its range is Sonnet to Opus, so your choice is applied",
      "- `fix-pass`, the crafter's: Claude Code's own default; it has no range, so the batch asks your choice",
      "",
      "The models this repository's stages ran on, from Owlery's ledger:",
      "- `round` on `opus`: 7 runs, 1 failed or stopped, a mean cost of $0.84, converted at API prices; 3 work items ran every round on it, 2.33 rounds on average; 1 work item cleared with every round on it, 5 rounds on average, 0 of them above that mean",
      "- `round` on `sonnet`: 4 runs, 0 failed or stopped, no cost reported; no work item ran every round on it; 3 work items cleared with every round on it, 2.33 rounds on average, 1 of them above that mean",
      "- `round` on `haiku`: 1 run, 0 failed or stopped, no cost reported; 1 work item ran every round on it, 2 rounds on average",
      "4 entries of the ledger named no model, and no line above counts them.",
      "",
      "Where a stage of this list is worth another model, a more capable one for work at the core of a design or a less costly one for a small change, choose it by the rule of your definition, in one more `aicd` block for each such stage, written so:",
      "",
      "```aicd",
      "recommend: <the stage>",
      "model: <fable, opus, sonnet or haiku>",
      "grounds: <why, and what the record above says the model costs, on one line>",
      "```",
      "",
      "Write no such block where every stage's model fits the work, and none for a stage this list does not name.",
      "",
      "",
    ]);
    expect(routePrompt({ ...built, models: { stages, open, record: [], unnamed: 0 } }).shown).toContain("\nOwlery's ledger names the model of no stage this repository ran.\n\nWhere a stage");
    // A range of one model for every stage leaves none to choose, and the prompt asks for no block.
    const none = routePrompt({ ...built, models: { stages, open: [], record, unnamed: 0 } }).shown;
    expect(none).toContain("\nThe person's ranges leave no stage's model to your choice, so write no `recommend:` block.\n\nWhat the repository's");
    expect(none).not.toContain("recommend: <the stage>");
    expect(routePrompt(built).shown).not.toContain("recommend:");
  });

  it("says in the judgment of the route that nothing is built and gives no diff where no path changed, that the work item names no issue where no record of one stands, that Owlery holds no cost where no earlier work item has one, and that it read none in a pane, and cuts a diff longer than the bound", () => {
    const nothing = routePrompt({ ...built, issue: false, built: false, paths: [], diff: "", history: [], musts: [] });
    expect(nothing.shown).toContain("\n- The issue: the work item names none, so no issue's text is among what you read\n");
    expect(nothing.shown).not.toContain("issue.md");
    expect(nothing.shown).toContain("\nOwlery holds no cost of this repository's earlier work items.\n\nNo earlier work item holds a `must` finding.\n\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n");
    expect(nothing.diff).toBe("");
    // A build whose paths Owlery read none of, against a base the order reads otherwise, is still a build, so the prompt never says that nothing is built where the judgment would record the head (round 1, finding 3).
    expect(routePrompt({ ...built, paths: [], diff: "" }).shown).toContain("\nThe branch holds a build, and Owlery read no path it changed outside the work item's directory against `main`: read its commits.\n");
    expect(routePrompt({ ...built, history: null }).shown).toContain("\nOwlery read no cost of this repository's earlier work items: the chain runs in a pane.\n\nThe earlier work items whose round records hold a `must` finding");
    // Where Owlery read none of the records the prompt says so, and the definition's rule for what it cannot tell stands; where none holds a `must` finding it says that.
    expect(routePrompt({ ...built, musts: null }).shown).toContain("\nOwlery read none of the earlier work items' round records, so no list of their `must` findings stands: where you cannot tell, the rule of your definition stands.\n\nThe branch changed these paths");
    expect(routePrompt({ ...built, musts: [] }).shown).not.toContain("The earlier work items whose round records");
    expect(routePrompt({ ...built, diff: "x".repeat(PROMPT_DIFF_CHARS + 5) }).diff).toBe(`Their diff, its first ${String(PROMPT_DIFF_CHARS)} characters of ${String(PROMPT_DIFF_CHARS + 5)}. Read the files for the rest.\n\n${"x".repeat(PROMPT_DIFF_CHARS)}`);
  });

  it("says in the judgment of the route whether the built commits are small by the count of `Small change`, with the key's bound, each path it counted and their lines, or why no count stands, and names no count where nothing is built (S8, S9, H5)", () => {
    const small = { paths: ["src/daemon/view.ts"], lines: 4, small: true, notices: [], why: null, bound: 50 };
    expect(routePrompt({ ...built, count: small }).shown).toContain(`\n${COUNTED} small: outside the tests and the work item's directory they change \`src/daemon/view.ts\`, 4 lines in all, fewer than the key's bound of 50.\n`);
    expect(routePrompt({ ...built, count: { ...small, lines: 1, bound: 2 } }).shown).toContain(`\n${COUNTED} small: outside the tests and the work item's directory they change \`src/daemon/view.ts\`, 1 line in all, fewer than the key's bound of 2.\n`);
    // A build that changed only tests and records counts no path, and is small.
    expect(routePrompt({ ...built, count: { ...small, paths: [], lines: 0 } }).shown).toContain(`\n${COUNTED} small: outside the tests and the work item's directory they change no path.\n`);
    // One path at the bound or past it is not small, as two paths are.
    expect(routePrompt({ ...built, count: { ...small, lines: 50, small: false } }).shown).toContain(`\n${COUNTED} not small: outside the tests and the work item's directory they change \`src/daemon/view.ts\`, 50 lines in all, where a small change holds one such path or none and fewer lines than the key's bound of 50.\n`);
    // A key that will not read, or a change whose lines git does not count, gives the reading's reason, and no count is guessed.
    const unread = "`Small change` will not read, so no line is counted: `lines` is not a whole number of 1 or more";
    expect(routePrompt({ ...built, count: { paths: [], lines: 0, small: false, notices: [], why: unread, bound: null } }).shown).toContain(`\n${COUNTED} not small: ${unread}.\n`);
    // Nothing built: no count, whatever the caller gives.
    const nothing = routePrompt({ ...built, built: false, paths: [], diff: "", count: small }).shown;
    expect(nothing).not.toContain("By the count");
    expect(nothing.endsWith("\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n")).toBe(true);
    expect(routePrompt({ ...built, count: null }).shown).not.toContain("By the count");
  });

  it("names in the judgment of the route the destination the person chose, and a delegated merge only where the person delegated it", () => {
    const ends = " A route with no inspection ends at the branch whatever the destination: the Owl Chain opens no pull request without a cleared inspection, and merges only an inspected one, and a pull request a person opens from the branch fails the inspection's check unless the branch is a hotfix branch.\n";
    expect(routePrompt({ ...built, merge: "the person" }).shown).toContain(`\nThe person chose "Open the pull request".${ends}`);
    // A routing that stops before the pull request reads `Merge` as the person's (`routeRows`), and the prompt names no merge whatever is given.
    expect(routePrompt({ ...built, destination: "stop before the pull request", merge: "the person" }).shown).toContain(`\nThe person chose "Stop at the branch".${ends}`);
    expect(routePrompt({ ...built, destination: "stop before the pull request", merge: "Owlery" }).shown).toContain(`\nThe person chose "Stop at the branch".${ends}`);
  });

  it("gives the judgment of the route, under the skeleton inspection-alone, the routes it holds alone with what each runs, says that an answer naming another stops the chain, and writes the block with those routes", () => {
    const prompt = routePrompt({ ...built, skeleton: "inspection-alone" }).shown;
    expect(prompt).toContain("Choose one, by the rule of your definition: `inspection`, the broad gate and the inspection, with no review round; `direct`, no review round, broad gate or inspection, with the person's look left as their step. The work item's workflow runs the skeleton inspection-alone, which holds these routes alone: an answer that names another route stops the chain.\n");
    expect(prompt).toContain("\nroute: <inspection or direct>\n");
    for (const gone of ["`whole`, review rounds", "`review`, review rounds", "route: <whole"]) expect(prompt, gone).not.toContain(gone);
    // The Owl Chain's skeleton, named or not, offers the four and adds no sentence.
    expect(routePrompt({ ...built, skeleton: "rounds-then-inspection" })).toEqual(routePrompt(built));
    expect(routePrompt(built).shown).not.toContain("which holds these routes alone");
  });

  /** A ledger entry of a chain's stage of a work item of `/repos/owlery`, which ended at `endedAt`, costing `costUsd`. */
  const entry = (workItemId: number, kind: ChainStage["kind"], round: number, endedAt: number, costUsd: number | null, more: Partial<LedgerEntry> = {}): LedgerEntry => ({ workItemId, repo: "/repos/owlery", branch: `owlery/item-${String(workItemId)}`, stage: null, chain: { kind, round }, startedAt: endedAt - 1, endedAt, state: "finished", stopped: null, usage: { costUsd, converted: false, models: [] }, account: null, ...more });

  it("gives the judgment of the route one line for each earlier work item of the repository, the most recent first, with its rounds, the cost of its review and of its gate and inspection apart, and none of the work item judged, of another repository, or of no chain's stage", () => {
    const entries = [
      entry(1, "round", 1, 10, 0.5),
      entry(1, "fix-pass", 1, 11, 0.25),
      entry(1, "round", 2, 12, 0.25, { usage: { costUsd: 0.25, converted: true, models: [] } }),
      entry(1, "gate", 2, 13, null, { usage: null }),
      entry(1, "inspection", 2, 14, 0.4),
      entry(2, "route", 0, 30, 0.05),
      entry(2, "inspection", 0, 31, 0.3),
      entry(3, "round", 1, 40, 9),
      entry(4, "round", 1, 50, 9, { repo: "/repos/other" }),
      entry(5, "round", 1, 60, 9, { chain: null }),
    ];
    expect(routeHistory(entries, "/repos/owlery", 3)).toEqual([
      "owlery/item-2: no review round; rounds, fix passes and judgments $0.05; broad gate and inspection $0.30",
      "owlery/item-1: 2 review rounds; rounds, fix passes and judgments $1.00, converted at API prices; broad gate and inspection $0.40",
    ]);
    expect(routeHistory([], "/repos/owlery", 3)).toEqual([]);
    const many = Array.from({ length: ROUTE_HISTORY_ITEMS + 2 }, (_, index) => entry(index + 10, "round", 1, index, 0.1));
    expect(routeHistory(many, "/repos/owlery", 0)).toHaveLength(ROUTE_HISTORY_ITEMS);
    expect(routeHistory(many, "/repos/owlery", 0)[0]).toBe(`owlery/item-${String(ROUTE_HISTORY_ITEMS + 11)}: 1 review round; rounds, fix passes and judgments $0.10; broad gate and inspection $0.00`);
  });

  it("says how much of each cost is a guess after its billing, and nothing of a guess where a set holds none (S7 of #141)", () => {
    const guess = (converted: boolean, costUsd: number): Partial<LedgerEntry> => ({ usage: { costUsd, converted, guessed: true, models: [] } });
    const entries = [entry(1, "round", 1, 10, 3.8, { usage: { costUsd: 3.8, converted: true, models: [] } }), entry(1, "fix-pass", 1, 11, 0.3, guess(true, 0.3)), entry(1, "inspection", 1, 12, 0.4, guess(false, 0.4)), entry(2, "round", 1, 5, 0.5)];
    expect(routeHistory(entries, "/repos/owlery", 3)).toEqual([
      "owlery/item-1: 1 review round; rounds, fix passes and judgments $4.10, converted at API prices ($0.30 of it a guess); broad gate and inspection $0.40 (a guess)",
      "owlery/item-2: 1 review round; rounds, fix passes and judgments $0.50; broad gate and inspection $0.00",
    ]);
  });

  it("says that no cost was reported for a set of an agent's stages none of which reported one, as a pane's stages are, where it said $0.00, and gives the sum where one reported, and $0.00 for a set with no agent's stage, a broad gate's alone among them (issue #418)", () => {
    const pane = (kind: ChainStage["kind"], round: number): LedgerEntry => entry(1, kind, round, round, null, { usage: null, stage: kind === "round" ? { role: "proofer", stage: "round" } : { role: "inspector", stage: "inspection" } });
    // A pane's rounds and inspection enter with no usage.
    expect(costsOf([pane("round", 1), pane("round", 2), pane("inspection", 2)])).toBe("2 review rounds; rounds, fix passes and judgments no cost reported; broad gate and inspection no cost reported");
    // One entry that reported a cost makes the set a sum, and the other set keeps its words.
    expect(costsOf([pane("round", 1), entry(1, "round", 2, 3, 0.5), pane("inspection", 2)])).toBe("2 review rounds; rounds, fix passes and judgments $0.50; broad gate and inspection no cost reported");
    // A broad gate runs no agent, so its entry alone, and a work item with no entry of a set, are no stage that failed to report.
    expect(costsOf([entry(1, "gate", 1, 1, null, { usage: null, stage: { role: null, stage: "gate" } })])).toBe("no review round; rounds, fix passes and judgments $0.00; broad gate and inspection $0.00");
  });

  it("names the judgment of the route in the chain's sentences, and says what it judged, that the route is asked in the batch where its commit wrote the route question, built or not, and otherwise, where nothing is built, to start the chain again once the work is, or in a pane to run `owed` again", () => {
    expect(stageName("route", 0)).toBe("The orchestrator's judgment of the route");
    expect(stoppedSays("route", 0, "its answer names no route")).toBe("The orchestrator's judgment of the route failed: its answer names no route.");
    expect(routeJudgedSays("inspection", false, false)).toBe("The orchestrator judged the route: the inspection alone. Once the work is built, start the chain again.");
    expect(routeJudgedSays("inspection", false, false, true)).toBe("The orchestrator judged the route: the inspection alone. Once the work is built and committed, run `owed` again.");
    expect(routeJudgedSays("whole", true, false, true)).toBe(routeJudgedSays("whole", true, false));
    expect(routeJudgedSays("whole", true, false)).toBe("The orchestrator judged the route: the whole Owl Chain.");
    expect(routeJudgedSays("inspection", false, true)).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(routeJudgedSays("whole", true, true)).toBe("The orchestrator judged the route: the whole Owl Chain. The route is asked in the work item's batch, on the question screen.");
    expect(routeJudgedSays("review", true, false)).toBe("The orchestrator judged the route: the review alone, which ends at the branch.");
    expect(routeJudgedSays("direct", true, false)).toBe("The orchestrator judged the route: direct, and your look decides that the work is done.");
    expect(routeJudgedSays("direct", false, false)).toBe("The orchestrator judged the route: direct, and your look decides that the work is done. Once the work is built, start the chain again.");
  });
});
