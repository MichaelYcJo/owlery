// layer: logic
// Which findings a text that may be public gives no word of, and what it says
// in their place (`src/daemon/withheld-findings.ts`, #2088 S30 and S33): the
// mark a decision's grounds hold, what each state of that mark does, when a
// marked finding is fixed since, which findings the records join to one, and
// what such a text is given of each record: the decisions, the steps and the
// questions of `decisions.md`, a Markdown text, the lines of a block and the
// inspection sheet. That no whole text says a word of one stands in
// `public-records.test.ts`. The records the
// daemon reads for it stand in `pull-request-send-head.test.ts`,
// `pull-request.test.ts` and `settle.test.ts`, and the mark an orchestrator's answer gives in
// `put-off-costs.test.ts`. No case starts a process.
import { describe, expect, it } from "vitest";
import { convergenceDecided, foldDecided, settlementDecided, settlementHeavy, weighingDecided } from "../src/daemon/chain/own-lines";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import type { DecisionBlock, DecisionRecord, QuestionBlock, StageQuestion, StepBlock } from "../src/daemon/decision-record-text";
import { ANY_FINDING, type RoundFindings, type Withheld, backTold, findingsWithheld, linesTold, recordTold, textTold } from "../src/daemon/withheld-findings";
import { FILES_OUTSIDE_OPENS, filesIssue } from "../src/shared/finding-step";
import { composeBack } from "../src/shared/inspection-sheet";
import { returnedGrounds } from "../src/shared/returned-step";
import { FIXED, RECORDS } from "./pull-request-cases";

type Read = RoundFindings["findings"][number];
const COSTS = " What each finding put off costs a person: ";
const at = (round: number, finding: number) => ({ round, finding, line: 1 });
const closed = (verdict: "fixed" | "rejected" | "deferred", home: string | null = null): Read["close"] => ({ verdict, commit: verdict === "fixed" ? "abc1234" : null, home, answer: null, located: [], line: 1, end: 2 });
/** A finding's number, its close, and the earlier finding its `reopens:` or its `recurs:` names. */
const finding = (number: number, close: Read["close"], more: Partial<Read> = {}): Read => ({ number, close, reopens: null, recurs: null, ...more });
const deferred = closed("deferred", "decision 1");
const decision = (id: number, decided: string, grounds: string, state: DecisionBlock["state"] = { is: "decided" }) => ({ id, decided, grounds, state });
/** Findings withheld as put off. */
const off = (...withheld: string[]): Withheld => new Map(withheld.map((name) => [name, "put off"]));
/** A record of decisions that holds the blocks given, as a public text gives it. */
const toldOf = (held: Partial<DecisionRecord>, withheld: Withheld): DecisionRecord => recordTold({ decisions: [], questions: [], noBatch: null, stageQuestions: [], steps: [], refusals: [], notices: [], ...held }, withheld);
/** A decision of a role's as its block holds it, with what is given in its place. */
const block = (given: Partial<DecisionBlock>): DecisionBlock => ({ id: 4, kind: "chosen", decided: "The token stays in the address.", grounds: "The route reads it back.", heavy: null, by: "orchestrator", state: { is: "decided" }, line: 1, ...given });
/** A step a role left, with what is given in its place. */
const step = (given: Partial<StepBlock>): StepBlock => ({ id: 3, does: "Turn the route off.", how: "In the settings.", grounds: "It answers.", by: "crafter", state: "left", line: 9, ...given });
/** The lines of one decision, as a public text gives them. */
const decisionTold = (given: Partial<DecisionBlock>, withheld: Withheld): Pick<DecisionBlock, "decided" | "grounds" | "heavy"> => {
  const { decided, grounds, heavy } = toldOf({ decisions: [block(given)] }, withheld).decisions[0]!;
  return { decided, grounds, heavy };
};
/** The lines of one step, as a public text gives them. */
const stepTold = (given: Partial<StepBlock>, withheld: Withheld): Pick<StepBlock, "does" | "how" | "grounds"> => {
  const { does, how, grounds } = toldOf({ steps: [step(given)] }, withheld).steps[0]!;
  return { does, how, grounds };
};
/** The grounds of a decision with no heavy line, as a public text gives them. */
const groundsOf = (given: Pick<DecisionBlock, "decided" | "grounds">, withheld: Withheld): string => decisionTold({ heavy: null, ...given }, withheld).grounds;
/** A weighing of round 1 that puts findings 1 and 2 off, whose grounds end as given. */
const weighed = (end: string) => decision(1, "Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 follow-up.", `On round 1's record at blob 0123456789ab: round-1#1: One.; round-1#2: Two.${end}`);
const names = (decisions: Parameters<typeof findingsWithheld>[0], ...rounds: Read[][]): string[] => [...findingsWithheld(decisions, rounds.map((findings, index) => ({ round: index + 1, findings }))).keys()].sort();
const BOTH = [finding(1, deferred), finding(2, deferred)];

describe("which findings are withheld", () => {
  it("is each one a decision says `exposes` of, and no other: not one of another cost, not one no cost was said of, and none where nothing was put off (S30)", () => {
    expect(names([weighed(`${COSTS}round-1#1 \`exposes\`, round-1#2 \`loses\`.`)], BOTH)).toEqual(["round-1#1"]);
    expect(names([weighed(`${COSTS}round-1#2 \`unsettled\`.`)], BOTH)).toEqual([]);
    expect(names([weighed("")], BOTH)).toEqual([]);
    expect(names([], [finding(1, closed("fixed")), finding(2, null)])).toEqual([]);
  });

  it("stays withheld where a later decision says another cost of it, as where the mark changed between two rounds", () => {
    const again = decision(2, "Round 1's open findings are settled: round-1#1 follow-up.", `round-1#1: One.${COSTS}round-1#1 \`convenience\`.`);
    for (const decisions of [[weighed(`${COSTS}round-1#1 \`exposes\`.`), again], [again, weighed(`${COSTS}round-1#1 \`exposes\`.`)]]) expect(names(decisions, BOTH)).toEqual(["round-1#1"]);
  });

  it("is each finding its decision put off where the end that says the costs does not read, and one closed to a decision the record does not hold, since the mark may have stood there", () => {
    for (const end of [`${COSTS}round-1#1 \`expose\`, round-1#2 \`loses\`.`, `${COSTS}round-1#1 exposes.`, `${COSTS}round-1#2 \`loses\``]) expect(names([weighed(end)], BOTH), end).toEqual(["round-1#1", "round-1#2"]);
    expect(names([decision(1, "Round 1's open findings are settled: round-1#1 fix and round-1#2 defer.", `round-1#1: One.; round-1#2: Two.${COSTS}none.`)], [finding(1, null), finding(2, deferred)])).toEqual(["round-1#2"]);
    // A sentence that lists no finding, as a hand rewrote it, leaves the names of the end alone.
    expect(names([{ ...weighed(`${COSTS}round-1#2 \`expose\`.`), decided: "Both wait." }], BOTH)).toEqual(["round-1#2"]);
    expect(names([], [finding(1, deferred), finding(2, closed("deferred", "#12"))])).toEqual(["round-1#1"]);
  });

  it("stands with its words again once it is fixed, by its own close or by the close of each finding that reopens it, and not while one of those is open, put off or rejected (S33)", () => {
    const marked = [weighed(`${COSTS}round-1#1 \`exposes\`.`)];
    const reopens = (close: Read["close"]): Read => finding(1, close, { reopens: at(1, 1) });
    expect(names(marked, [finding(1, closed("fixed"))])).toEqual([]);
    expect(names(marked, [finding(1, deferred)], [reopens(closed("fixed"))])).toEqual([]);
    for (const close of [null, closed("deferred", "#12"), closed("rejected")]) expect(names(marked, [finding(1, deferred)], [reopens(close)]), JSON.stringify(close)).toEqual(["round-1#1", "round-2#1"]);
    // Two findings reopen it, and one of them still stands.
    expect(names(marked, [finding(1, deferred)], [reopens(closed("fixed")), finding(2, null, { reopens: at(1, 1) })])).toEqual(["round-1#1", "round-2#1", "round-2#2"]);
    // A fix that did not hold is no fix, and a rejected reopening undoes none.
    const again = (close: Read["close"]): Read => finding(1, close, { reopens: at(2, 1) });
    expect(names(marked, [finding(1, deferred)], [reopens(closed("fixed"))], [again(null)])).toEqual(["round-1#1", "round-2#1", "round-3#1"]);
    expect(names(marked, [finding(1, deferred)], [reopens(closed("fixed"))], [again(closed("rejected"))])).toEqual([]);
    expect(names(marked, [finding(1, deferred)], [reopens(closed("rejected"))], [again(closed("fixed"))])).toEqual([]);
    // One finding of the same place that a fix closed mends no other.
    expect(names(marked, [finding(1, deferred)], [finding(1, closed("fixed"), { recurs: at(1, 1) })])).toEqual(["round-1#1"]);
    // References that go round end.
    expect(names(marked, [finding(1, deferred, { reopens: at(2, 1) })], [reopens(closed("fixed"))])).toEqual(["round-1#1", "round-2#1"]);
  });

  it("takes with it the findings the records join to it: each that reopens it or that it reopens, whatever its close, and one of the same unit that is not fixed", () => {
    const marked = [decision(1, "Round 2's open `should` findings are weighed: round-2#1 follow-up.", `round-2#1: One.${COSTS}round-2#1 \`exposes\`.`)];
    expect(names(marked, [finding(1, closed("fixed"))], [finding(1, deferred, { reopens: at(1, 1) })])).toEqual(["round-1#1", "round-2#1"]);
    expect(names(marked, [finding(1, closed("deferred", "#12"))], [finding(1, deferred, { recurs: at(1, 1) })], [finding(4, null, { recurs: at(2, 1) })])).toEqual(["round-1#1", "round-2#1", "round-3#4"]);
    expect(names(marked, [finding(1, closed("fixed"))], [finding(1, deferred, { recurs: at(1, 1) })], [finding(4, closed("fixed"), { recurs: at(2, 1) })])).toEqual(["round-2#1"]);
    // A reference to a round alone joins nothing.
    expect(names(marked, [finding(1, null)], [finding(1, deferred, { recurs: { round: 1, finding: null, line: 1 } })])).toEqual(["round-2#1"]);
  });
});

describe("a finding whose decision the person reversed", () => {
  it("stays withheld and is `reversed` once a fix pass carried the reversal out, and is put off while the reversal waits, came back or was carried to an issue, since no record says which finding the pass fixed", () => {
    const states = (state: DecisionBlock["state"]): [string, string][] => [...findingsWithheld([{ ...weighed(`${COSTS}round-1#1 \`exposes\`.`), state }], [{ round: 1, findings: [finding(1, deferred), finding(2, deferred)] }, { round: 2, findings: [finding(1, null, { reopens: at(1, 1) })] }])];
    const message = "Fix it.";
    // The finding that reopens it was put off by no decision.
    expect(states({ is: "applied", message, commit: "abc1234" })).toEqual([["round-1#1", "reversed"], ["round-2#1", "put off"]]);
    for (const state of [{ is: "decided" }, { is: "reversed", message }, { is: "returned", message, why: "No key." }, { is: "carried", message, home: "#12" }] as DecisionBlock["state"][]) expect(states(state), state.is).toEqual([["round-1#1", "put off"], ["round-2#1", "put off"]]);
  });
});

describe("a decision and a step a public text gives", () => {
  const withheld = off("round-2#1");
  const TOLD = { decided: "Decision 4 tells of a finding that the person reads in Owlery.", grounds: "These grounds tell of a finding that the person reads in Owlery.", heavy: "This line tells of a finding that the person reads in Owlery." };
  const ruled = { id: 4, decided: "The token stays in the address.", grounds: "The route reads it back.", heavy: "Whoever has the address gets in." };

  it("give way whole where any of their lines names a withheld finding in a role's words, in any spelling of its name, and stand as they were where none does", () => {
    for (const named of ["round-2#1 is the same route.", "Round-2#1 is the same route.", "Round 2's finding 1 is the same route.", "It is finding 1 of round 2.", "`round-2#3 and #1` are one."]) {
      for (const key of ["decided", "grounds", "heavy"] as const) expect(decisionTold({ ...ruled, [key]: named }, withheld), `${key}: ${named}`).toEqual(TOLD);
      expect(decisionTold({ ...ruled, grounds: named, heavy: null }, withheld)).toEqual({ ...TOLD, heavy: null });
      for (const key of ["does", "how", "grounds"] as const) expect(stepTold({ id: 3, does: "Turn the route off.", how: "In the settings.", grounds: "It answers.", [key]: named }, withheld), `${key}: ${named}`).toEqual({ does: "Step 3 tells of a finding that the person reads in Owlery.", how: TOLD.heavy, grounds: TOLD.grounds });
    }
    const { id, ...lines } = { ...ruled, heavy: "round-2#12 is another." };
    expect(decisionTold({ id, ...lines }, withheld)).toEqual(lines);
    expect(stepTold({ id: 3, does: "Publish the page.", how: "By hand.", grounds: "round-2#2 asks it." }, withheld)).toEqual({ does: "Publish the page.", how: "By hand.", grounds: "round-2#2 asks it." });
  });

  it("keep the lines Owlery itself writes of a round's findings, which name them and say no more, and lose a `heavy:` line beside them in other words", () => {
    const settled = [{ finding: 1, settles: "defer" as const }, { finding: 2, settles: "fix" as const }, { finding: 3, settles: "defer" as const }, { finding: 4, settles: "reject" as const }];
    for (const findings of [settled.slice(0, 1), settled.slice(0, 3), settled]) {
      const lines = { decided: settlementDecided(2, findings), heavy: settlementHeavy(2, findings) };
      expect(decisionTold({ id: 4, grounds: "It is put off.", ...lines }, withheld)).toMatchObject(lines);
      expect(decisionTold({ id: 4, grounds: "It is put off.", ...lines, heavy: `${lines.heavy ?? ""} The route answers.` }, withheld)).toMatchObject({ ...lines, heavy: TOLD.heavy });
    }
    for (const decided of [weighingDecided(2, [{ finding: 1, settles: "follow-up" }, { finding: 2, settles: "fix" }]), convergenceDecided(2, true), convergenceDecided(2, false), foldDecided(2, [])]) expect(decisionTold({ id: 4, decided, grounds: "round-2#1 opens `/admin`.", heavy: null }, withheld), decided).toEqual({ decided, grounds: TOLD.grounds, heavy: null });
  });

  it("lose the grounds of a fold that takes the withheld finding by its number alone, and of no fold of another finding or another round", () => {
    const grounds = "The token reads back from the address.";
    for (const folds of [[1], [3, 1], [2, 1, 5]]) expect(decisionTold({ kind: "fold", decided: foldDecided(2, folds), grounds }, withheld), String(folds)).toEqual({ decided: foldDecided(2, folds), grounds: TOLD.grounds, heavy: null });
    for (const decided of [foldDecided(2, [2, 11]), foldDecided(1, [1]), foldDecided(12, [1]), foldDecided(2, [])]) expect(decisionTold({ kind: "fold", decided, grounds }, withheld), decided).toEqual({ decided, grounds, heavy: null });
    // A line in other words is a role's, and names no finding the record holds by that name.
    expect(decisionTold({ kind: "fold", decided: "Finding 1 of round 2 changes the design.", grounds: "round-2#1 reads it." }, withheld)).toEqual({ decided: TOLD.decided, grounds: TOLD.grounds, heavy: null });
  });

  it("lose the person's words on a decision that put a finding off, and the crafter's on why the reversal did not hold, with the words of the step beside it, whichever of them names the finding", () => {
    const LINE = TOLD.heavy;
    const returned = { is: "returned" as const, message: "Close the address.", why: "No route is left." };
    const beside = step({ grounds: returnedGrounds(4, "no route is left.") });
    const settled = { kind: "route" as const, decided: settlementDecided(2, [{ finding: 1, settles: "defer" as const }]), grounds: "round-2#1: Two." };
    const gone = toldOf({ decisions: [block({ ...settled, state: returned }), block({ id: 5, state: { is: "applied", message: "Mend round-2#1.", commit: "abc1234" } }), block({ id: 6, state: { is: "reversed", message: "Keep it." } })], steps: [beside, step({ id: 8 })] }, withheld);
    expect(gone.decisions.map(({ decided, state }) => [decided, state])).toEqual([
      [settled.decided, { is: "returned", message: LINE, why: LINE }],
      ["Decision 5 tells of a finding that the person reads in Owlery.", { is: "applied", message: LINE, commit: "abc1234" }],
      ["The token stays in the address.", { is: "reversed", message: "Keep it." }],
    ]);
    expect(gone.steps).toEqual([{ ...beside, does: "Step 3 tells of a finding that the person reads in Owlery.", how: LINE, grounds: `On the reversal of decision 4: ${TOLD.grounds}` }, step({ id: 8 })]);
    // The step alone names it, and the decision goes with it.
    expect(toldOf({ decisions: [block({ state: returned })], steps: [{ ...beside, how: "As round-2#1 says." }] }, withheld).decisions[0]).toMatchObject({ decided: TOLD.decided, state: { message: LINE, why: LINE } });
    // So do the crafter's words on why, where they alone name it.
    expect(toldOf({ decisions: [block({ state: { ...returned, why: "round-2#1 stands." } })] }, withheld).decisions[0]).toMatchObject({ decided: TOLD.decided, state: { message: LINE, why: LINE } });
    // What says the step's kind stays, so a reader of the record still knows it.
    expect(filesIssue(toldOf({ steps: [step({ does: `${FILES_OUTSIDE_OPENS}round-2#1 is open.` })] }, withheld).steps[0]!)).toBe(true);
  });
});

describe("a question a public text gives", () => {
  const withheld = off("round-2#1");
  const asked = (given: Partial<StageQuestion>): StageQuestion => ({ id: 5, asks: "Which store holds the token?", grounds: "The frame names none.", options: [{ label: "A file", implies: "It is read." }], default: "A file", by: "crafter", at: { stage: "round", number: 2 }, line: 1, ...given });
  const answered = (given: Partial<QuestionBlock>): QuestionBlock => ({ id: 6, asks: "Which store holds the token?", grounds: "None says so.", by: "orchestrator", asked: "batch", sets: null, options: [], default: null, state: { is: "answered", answer: "The address." }, line: 1, ...given });
  const GONE = { asks: "Question 5 tells of a finding that the person reads in Owlery.", grounds: "These grounds tell of a finding that the person reads in Owlery.", options: [], default: null };

  it("gives way with each ruling on it, whichever of the two names the finding, and the ruling still opens on the question, so the two are read as one", () => {
    const rulings: [string, (given: { words: string; grounds: string }) => Partial<DecisionRecord>][] = [
      ["a decision", ({ words, grounds }) => ({ decisions: [block({ decided: words, grounds })] })],
      ["a step", ({ words, grounds }) => ({ steps: [step({ does: words, grounds })] })],
      ["an answer", ({ words, grounds }) => ({ questions: [answered({ grounds, state: { is: "answered", answer: words } })] })],
    ];
    for (const [is, ruled] of rulings) {
      for (const [asks, words, why] of [["Does round-2#1 keep it?", "It keeps the token.", "No policy says so."], ["Which store holds the token?", "The address.", "round-2#1 reads it."], ["Which store holds the token?", "round-2#1's.", "None."]] as const) {
        const told = toldOf({ stageQuestions: [asked({ asks })], ...ruled({ words, grounds: stageRulingGrounds(5, why) }) }, withheld);
        const opens = `${is}: ${asks} ${words} ${why}`;
        expect(told.stageQuestions, opens).toEqual([{ ...asked({ asks }), ...GONE }]);
        expect([...told.decisions, ...told.steps, ...told.questions].map(({ grounds }) => grounds), opens).toEqual([stageRulingGrounds(5, GONE.grounds)]);
        expect(JSON.stringify(told), opens).not.toMatch(/token|address/u);
      }
      // A ruling on another question is another matter.
      expect(toldOf({ stageQuestions: [asked({})], ...ruled({ words: "round-2#1's.", grounds: stageRulingGrounds(15, "None.") }) }, withheld).stageQuestions, is).toEqual([asked({})]);
    }
  });

  it("gives way where a review or a fix pass asks of a finding it names with no round, which is one of its own round, and not where a build does or another round", () => {
    const asks = "Does finding 1 keep the token?";
    for (const stage of ["round", "fix-pass"] as const) expect(toldOf({ stageQuestions: [asked({ asks, at: { stage, number: 2 } })] }, withheld).stageQuestions, stage).toEqual([{ ...asked({ at: { stage, number: 2 } }), ...GONE }]);
    for (const at of [{ stage: "build", number: 2 }, { stage: "round", number: 1 }] as const) expect(toldOf({ stageQuestions: [asked({ asks, at })] }, withheld).stageQuestions).toEqual([asked({ asks, at })]);
  });

  it("gives way where its grounds, an option or the person's answer names the finding, and stands as it was where nothing does", () => {
    for (const given of [{ grounds: "round-2#1 asks it." }, { options: [{ label: "As round-2#1 has it", implies: "" }] }, { options: [{ label: "A file", implies: "round-2#1 reads it." }] }, { default: "round-2#1" }, { state: { is: "answered" as const, answer: "As in round-2#1." } }]) {
      expect(toldOf({ questions: [answered(given)] }, withheld).questions, JSON.stringify(given)).toEqual([{ ...answered({}), ...GONE, asks: "Question 6 tells of a finding that the person reads in Owlery.", state: { is: "answered", answer: "This answer tells of a finding that the person reads in Owlery." } }]);
    }
    const held = { questions: [answered({ grounds: "round-2#12 asks it." })], stageQuestions: [asked({})], noBatch: "None.", refusals: [{ line: 2, why: "no state" }] };
    expect(toldOf(held, withheld)).toMatchObject(held);
    expect(toldOf({ questions: [answered({ state: { is: "open" }, asks: "round-2#1?" })], noBatch: "round-2#1 asks none.", refusals: [{ line: 2, why: "`round-2#1`" }] }, withheld)).toMatchObject({ questions: [{ state: { is: "open" } }], noBatch: "This line tells of a finding that the person reads in Owlery.", refusals: [{ line: 2, why: "This line tells of a finding that the person reads in Owlery." }] });
  });
});

describe("a Markdown text and a block a public text gives", () => {
  const PART = "This part tells of a finding that the person reads in Owlery.";
  const withheld = off("round-2#1");
  const told = (...lines: string[]): string[] => textTold(`${lines.join("\n")}\n`, withheld).split("\n").slice(0, -1);

  it("lose the paragraph, the list item with what it holds, the table or the fence with the paragraph before it that names the finding, and nothing beside them", () => {
    expect(told("# The work", "One line.", "", "round-2#1 is open:", "", "```", "# curl /admin", "```", "", "- One.", "- By round-2#1.", "", "  Open it.", "- Two.", "", "| a |", "|---|", "| round-2#1 |", "", "Last.")).toEqual(["# The work", "One line.", "", PART, "", "- One.", `- ${PART}`, "- Two.", "", PART, "", "Last."]);
    expect(told("# The work", "", "By round 2's", "finding 1.", "", "Last.")).toEqual(["# The work", "", PART, "", "Last."]);
    expect(told("# The work", "By round-2#1.", "", "Last.")).toEqual(["# The work", PART, "", "Last."]);
    expect(textTold("By round-2#1.", withheld)).toBe(PART);
    expect(textTold("One.\r\nround-2#12 is another.", withheld)).toBe("One.\r\nround-2#12 is another.");
  });

  it("lose the whole section of a heading of the second level or a deeper one in which the finding is named, with the sections under it, and no section beside it", () => {
    const section = (words: string, under = "Open it."): string[] => ["# The work", "", "## The door", "", "By the address.", "", words, "", "### How", "", under, "", "## The page", "", "It greets."];
    expect(told(...section("It is round-2#1."))).toEqual(["# The work", "", PART, "", "## The page", "", "It greets."]);
    expect(told(...section("It stands.", "As round-2#1 says."))).toEqual(["# The work", "", "## The door", "", "By the address.", "", "It stands.", "", PART, "", "## The page", "", "It greets."]);
    expect(told("```", "## round-2#1", "```", "## The page", "It greets.")).toEqual([PART, "## The page", "It greets."]);
  });

  it("name every finding of a review round where no work item's records say which are withheld", () => {
    expect(textTold("round-9#9 is mended.\n", ANY_FINDING)).toBe(`${PART}\n`);
  });

  it("keep as many lines as the block held, each with its key, and whole one that holds the name alone", () => {
    const LINE = "This line tells of a finding that the person reads in Owlery.";
    expect(linesTold(["```aicd", "run: abc1234", "failed-at-base: round-2#1", "round-2#1 reads it.", "confirms: round-2#1", "Verdict: withheld reason: round-2#1 is open.", "```"], withheld)).toEqual(["```aicd", "run: abc1234", "failed-at-base: round-2#1", LINE, "confirms: round-2#1", `Verdict: ${LINE}`, "```"]);
  });
});

describe("the grounds a public text gives", () => {
  const PUT_OFF = "put off to the person, who reads it in Owlery";
  const TELL = "these grounds tell of a finding that the person reads in Owlery";
  const withheld = off("round-1#2");
  const settled = (grounds: string) => ({ decided: "Round 1's open findings are settled: round-1#1 fix, round-1#2 defer and round-1#12 reject.", grounds });

  it("give way for the withheld finding's part alone, without the end that says the costs, and stand as they were where they name none", () => {
    const grounds = settled(`On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: Open \`/admin\`; it answers.; round-1#12: Three.${COSTS}round-1#2 \`exposes\`.`);
    expect(groundsOf(grounds, withheld)).toBe(`On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: ${PUT_OFF}; round-1#12: Three.`);
    expect(groundsOf(grounds, off("round-1#3"))).toBe("On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: Open `/admin`; it answers.; round-1#12: Three.");
    expect(groundsOf({ decided: "The base is main.", grounds: "The repository names no other." }, withheld)).toBe("The repository names no other.");
  });

  it("lose the end that says the costs whether or not it reads", () => {
    expect(groundsOf(settled(`round-1#1: One.${COSTS}round-1#2 \`expose\``), off())).toBe("round-1#1: One.");
  });

  it("give way for another finding's part that names the withheld one, and for a withheld one that the decision fixes, which put nothing off there", () => {
    expect(groundsOf(settled("round-1#1: The guard of round-1#2 reads `/admin`.; round-1#2: Two.; round-1#12: Three."), withheld)).toBe(`round-1#1: ${TELL}; round-1#2: ${PUT_OFF}; round-1#12: Three.`);
    expect(groundsOf(settled("round-1#1: One.; round-1#2: Two.; round-1#12: Three."), off("round-1#1"))).toBe(`round-1#1: ${TELL}; round-1#2: Two.; round-1#12: Three.`);
  });

  it("no longer say that a finding is put off once a fix pass carried the person's reversal out", () => {
    expect(groundsOf(settled("round-1#1: One.; round-1#2: Two.; round-1#12: Three."), new Map([["round-1#2", "reversed"]]))).toBe(`round-1#1: One.; round-1#2: ${TELL}; round-1#12: Three.`);
  });

  it("give way whole where no part's end is certain: in a decision of another kind, where a part opens twice, and where one is missing or out of its order", () => {
    const WHOLE = `${TELL.replace("these", "These")}.`;
    const convergence = { decided: convergenceDecided(1, false), grounds: "round-1#2 opens `/admin` for the third time." };
    expect(groundsOf(convergence, withheld)).toBe(WHOLE);
    for (const grounds of ["round-1#1: One.; round-1#2: Two.; round-1#12: Three.; round-1#2: Open `/admin`.", "round-1#2: Two.; round-1#12: Three.", "round-1#1: One.; round-1#12: Three.; round-1#2: Two.", "First. round-1#1: One.; round-1#2: Two.; round-1#12: Three.", "First.; round-1#1: One.; round-1#2: Two.; round-1#12: Three."]) expect(groundsOf(settled(grounds), withheld), grounds).toBe(WHOLE);
  });
});

describe("the inspection sheet a public text gives", () => {
  const rounds = [
    { ...RECORDS.rounds[0]!, findings: [FIXED, { ...FIXED, number: 2, close: { verdict: "deferred" as const, commit: null, home: "decision 1", answer: "Open `/admin`." }, reopens: { round: 1, finding: 1 } }, { ...FIXED, number: 3 }] },
    { ...RECORDS.rounds[1]!, findings: [{ ...FIXED, number: 1 }] },
  ];
  const records = { ...RECORDS, rounds };

  it("names a withheld finding by its number, its severity, its close and the finding it names, without its title, its places and the commit of a fix that did not hold, and each other finding as the window's sheet does (S30, S31)", () => {
    const whole = composeBack(records, [], 0);
    const told = composeBack(backTold(records, off("round-1#1", "round-1#2")), [], 0);
    expect(told.rounds[0]?.findings).toEqual([
      { number: 1, says: "This finding tells of one that the person reads in Owlery.", severity: "must", places: [], close: "Fixed", open: false, names: null },
      { number: 2, says: "This finding is put off to the person, who reads it in Owlery.", severity: "must", places: [], close: "Deferred to `decision 1`", open: false, names: "It reopens round 1's finding 1." },
      whole.rounds[0]?.findings[2],
    ]);
    expect(told.rounds[1]).toEqual(whole.rounds[1]);
    expect(told.head).toEqual(whole.head);
    const reversed = composeBack(backTold(records, new Map([["round-1#2", "reversed"]])), [], 0).rounds[0]?.findings;
    expect(reversed).toEqual([whole.rounds[0]?.findings[0], { ...told.rounds[0]?.findings[1], says: "The person reversed the decision that put this finding off, and a fix pass carried the reversal out. The person reads the finding in Owlery." }, whole.rounds[0]?.findings[2]]);
    // Another finding whose words name the withheld one loses them too.
    const beside = { ...records, rounds: [{ ...rounds[0]!, findings: [{ ...FIXED, number: 3, says: "The guard of round-1#1 is open too" }] }] };
    expect(composeBack(backTold(beside, off("round-1#1")), [], 0).rounds[0]?.findings[0]).toMatchObject({ number: 3, says: "This finding tells of one that the person reads in Owlery.", places: [] });
    // The window's own sheet is composed from the records as they stand.
    expect(whole.rounds[0]?.findings[1]).toMatchObject({ says: FIXED.says, places: ["feature.txt:1"] });
  });

  it("gives the records as they are where nothing is withheld", () => {
    expect(backTold(records, off())).toBe(records);
  });
});
