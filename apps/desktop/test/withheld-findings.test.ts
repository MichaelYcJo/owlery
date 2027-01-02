// layer: logic
// Which findings a text that may be public gives no word of, and what it says
// in their place (`src/daemon/withheld-findings.ts`, #2088 S30 and S33): the
// mark a decision's grounds hold, what each state of that mark does, when a
// marked finding is fixed since, which findings the records join to one, and
// the grounds and the inspection sheet such a text is given. The records the
// daemon reads for it stand in `pull-request-send-head.test.ts` and
// `settle.test.ts`, and the mark an orchestrator's answer gives in
// `put-off-costs.test.ts`. No case starts a process.
import { describe, expect, it } from "vitest";
import { type RoundFindings, backTold, findingsWithheld, groundsTold } from "../src/daemon/withheld-findings";
import { composeBack } from "../src/shared/inspection-sheet";
import { FIXED, RECORDS } from "./pull-request-cases";

type Read = RoundFindings["findings"][number];
const COSTS = " What each finding put off costs a person: ";
const at = (round: number, finding: number) => ({ round, finding, line: 1 });
const closed = (verdict: "fixed" | "rejected" | "deferred", home: string | null = null): Read["close"] => ({ verdict, commit: verdict === "fixed" ? "abc1234" : null, home, answer: null, located: [], line: 1, end: 2 });
/** A finding's number, its close, and the earlier finding its `reopens:` or its `recurs:` names. */
const finding = (number: number, close: Read["close"], more: Partial<Read> = {}): Read => ({ number, close, reopens: null, recurs: null, ...more });
const deferred = closed("deferred", "decision 1");
const decision = (id: number, decided: string, grounds: string) => ({ id, decided, grounds });
/** A weighing of round 1 that puts findings 1 and 2 off, whose grounds end as given. */
const weighed = (end: string) => decision(1, "Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 follow-up.", `On round 1's record at blob 0123456789ab: round-1#1: One.; round-1#2: Two.${end}`);
const names = (decisions: Parameters<typeof findingsWithheld>[0], ...rounds: Read[][]): string[] => [...findingsWithheld(decisions, rounds.map((findings, index) => ({ round: index + 1, findings })))].sort();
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

describe("the grounds a public text gives", () => {
  const PUT_OFF = "put off to the person, who reads it in Owlery";
  const TELL = "these grounds tell of a finding that is put off to the person, who reads it in Owlery";
  const withheld = new Set(["round-1#2"]);
  const settled = (grounds: string) => ({ decided: "Round 1's open findings are settled: round-1#1 fix, round-1#2 defer and round-1#12 reject.", grounds });

  it("give way for the withheld finding's part alone, without the end that says the costs, and stand as they were where they name none", () => {
    const grounds = settled(`On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: Open \`/admin\`; it answers.; round-1#12: Three.${COSTS}round-1#2 \`exposes\`.`);
    expect(groundsTold(grounds, withheld)).toBe(`On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: ${PUT_OFF}; round-1#12: Three.`);
    expect(groundsTold(grounds, new Set(["round-1#3"]))).toBe("On round 1's record at blob 0123456789ab: round-1#1: One; and more.; round-1#2: Open `/admin`; it answers.; round-1#12: Three.");
    expect(groundsTold({ decided: "The base is main.", grounds: "The repository names no other." }, withheld)).toBe("The repository names no other.");
  });

  it("lose the end that says the costs whether or not it reads", () => {
    expect(groundsTold(settled(`round-1#1: One.${COSTS}round-1#2 \`expose\``), new Set())).toBe("round-1#1: One.");
  });

  it("give way for another finding's part that names the withheld one, and for a withheld one that the decision fixes, which put nothing off there", () => {
    expect(groundsTold(settled("round-1#1: The guard of round-1#2 reads `/admin`.; round-1#2: Two.; round-1#12: Three."), withheld)).toBe(`round-1#1: ${TELL}; round-1#2: ${PUT_OFF}; round-1#12: Three.`);
    expect(groundsTold(settled("round-1#1: One.; round-1#2: Two.; round-1#12: Three."), new Set(["round-1#1"]))).toBe(`round-1#1: ${TELL}; round-1#2: Two.; round-1#12: Three.`);
  });

  it("give way whole where no part's end is certain: in a decision of another kind, where a part opens twice, and where one is missing or out of its order", () => {
    const WHOLE = `${TELL.replace("these", "These")}.`;
    const convergence = { decided: "The review rounds are not converging after round 1.", grounds: "round-1#2 opens `/admin` for the third time." };
    expect(groundsTold(convergence, withheld)).toBe(WHOLE);
    for (const grounds of ["round-1#1: One.; round-1#2: Two.; round-1#12: Three.; round-1#2: Open `/admin`.", "round-1#2: Two.; round-1#12: Three.", "round-1#1: One.; round-1#12: Three.; round-1#2: Two.", "First. round-1#1: One.; round-1#2: Two.; round-1#12: Three.", "First.; round-1#1: One.; round-1#2: Two.; round-1#12: Three."]) expect(groundsTold(settled(grounds), withheld), grounds).toBe(WHOLE);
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
    const told = composeBack(backTold(records, new Set(["round-1#1", "round-1#2"])), [], 0);
    expect(told.rounds[0]?.findings).toEqual([
      { number: 1, says: "This finding tells of one that is put off to the person, who reads it in Owlery.", severity: "must", places: [], close: "Fixed", open: false, names: null },
      { number: 2, says: "This finding is put off to the person, who reads it in Owlery.", severity: "must", places: [], close: "Deferred to `decision 1`", open: false, names: "It reopens round 1's finding 1." },
      whole.rounds[0]?.findings[2],
    ]);
    expect(told.rounds[1]).toEqual(whole.rounds[1]);
    expect(told.head).toEqual(whole.head);
    // The window's own sheet is composed from the records as they stand.
    expect(whole.rounds[0]?.findings[1]).toMatchObject({ says: FIXED.says, places: ["feature.txt:1"] });
  });

  it("gives the records as they are where nothing is withheld", () => {
    expect(backTold(records, new Set())).toBe(records);
  });
});
