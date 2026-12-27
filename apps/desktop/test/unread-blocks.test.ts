// layer: logic
// What a stage's answer holds where a block would stand and that no reader
// takes, as a step for the person each
// (`src/daemon/chain/unread-blocks.ts`): a line that opens a block where
// Markdown shows none, and a block no reader of the role's answers takes. What
// is read and what a quotation leaves, neither of which is told, are
// `answer-blocks.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answerStepsOf } from "../src/daemon/chain/answer-steps";
import { asksOf, leftStepsOf } from "../src/daemon/chain/answers";
import { answerKinds, unreadSteps } from "../src/daemon/chain/unread-blocks";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { KINDS } from "../src/daemon/record-blocks";
import { stageChange } from "../src/daemon/stage-outcome";
import { isFindingStep } from "../src/shared/finding-step";
import { askBlock, closesBlock, leavesBlock, metBlock } from "./chain-roles";

const F = "```";
const ASK = askBlock({ asks: "Which store?", grounds: "The frame names none." });
const ASK_LINES = "Its lines: asks: Which store? / grounds: The frame names none.";
const LEAVES = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
const LEAVES_LINES = "Its lines: leaves: Publish the page. / how: `make` / grounds: It leaves the machine.";
const block = (...lines: string[]): string => `${[`${F}aicd`, ...lines, F].join("\n")}\n`;
const indented = (text: string): string => text.replaceAll(/^(?=.)/gmu, "    ");
/** The block with no closer. */
const open = (text: string): string => text.replace(/```\n$/u, "");

const CODE = "the line is indented, so Markdown shows it as code";
const HTML = "it stands in HTML that shows its text as written";
const FENCE = "it stands inside another fenced block";
const PARAGRAPH = "Markdown reads the line as part of a paragraph";

/** The step that tells of the opener at `line`. */
const told = (line: number, how: string, why: string, role = "crafter") => ({
  does: `Read the block that line ${String(line)} of the ${role}'s answer opens, which Owlery did not read, and answer or take what it hands you.`,
  how,
  grounds: `Owlery took no question and no act from it: ${why}.`,
});

describe("a line of an answer that opens a block and was not read (#2059 S5)", () => {
  it.each<[where: string, place: (block: string) => string, line: number, why: string]>([
    ["indented as code", (each) => `The build is done.\n\n${indented(each)}\nThat is all.\n`, 3, CODE],
    ["indented as code in a list", (each) => `- The store:\n\n${indented(indented(each))}\nThat is all.\n`, 3, CODE],
    ["inside `<pre>`", (each) => `<pre>\n${each}</pre>\n`, 2, HTML],
    ["inside `<pre>` in a quote", (each) => `> <pre>\n${each.replaceAll(/^(?=.)/gmu, "> ")}> </pre>\n`, 2, HTML],
    ["inside a closed fence as long as its own", (each) => `${F}text\n${each}`, 2, FENCE],
    ["inside a closed fence as long as its own, which another fence then opens under", (each) => `${F}markdown\n${each}${F}\n`, 2, FENCE],
    ["inside a fence left open in HTML, which its own closer closes", (each) => `<details>\n${F}text\nnode archive.mjs\n</details>\n\n${each}`, 6, FENCE],
    ["inside a longer fence left open in HTML, which one below closes", (each) => `<details>\n${F}${F}text\nnode archive.mjs\n</details>\n\n${each}\n${F}${F}text\nnode list.mjs\n${F}${F}\n`, 6, FENCE],
    ["indented below a line of a paragraph", (each) => `The store:\n${indented(each)}`, 2, PARAGRAPH],
    ["behind a list's number that opens no list below a line of a paragraph", (each) => `The store:\n2. ${each}`, 2, PARAGRAPH],
  ])("%s is told with its line and what stands under it, and fails nothing", (_where, place, line, why) => {
    for (const [each, lines] of [[ASK, ASK_LINES], [LEAVES, LEAVES_LINES]] as const) {
      const answer = place(each);
      expect([asksOf(answer), leftStepsOf(answer)]).toEqual([[], { steps: [], refused: null }]);
      expect(answerStepsOf(answer, "crafter")).toEqual({ rest: answer, steps: [told(line, lines, why)], refused: null });
    }
  });

  it("is told with the lines up to the first empty one, or up to the next such line, where no fence closes it", () => {
    expect(unreadSteps(`<pre>\n${open(ASK)}\nThe build is done.\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML)]);
    expect(unreadSteps(`<pre>\n${open(ASK)}${open(LEAVES)}\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML), told(5, LEAVES_LINES, HTML)]);
    // An empty line above the closer ends nothing.
    expect(unreadSteps(`<pre>\n${ASK.replace("\ngrounds", "\n\ngrounds")}</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML)]);
  });

  it("is told for each kind the role hands over, a close among them, below a finding whose block is taken out of the answer", () => {
    const answer = `${metBlock("The archive loses a line.", "loses")}<pre>\n${closesBlock(1, "rejected")}</pre>\n`;
    expect(answerStepsOf(answer, "crafter").steps.slice(1)).toEqual([told(9, "Its lines: closes: 1 / verdict: rejected / answer: The greeting ends with a full stop.", HTML)]);
    expect(unreadSteps(`<pre>\n${block("converging: yes", "grounds: One is left.")}</pre>\n`, "orchestrator")).toEqual([told(2, "Its lines: converging: yes / grounds: One is left.", HTML, "orchestrator")]);
  });
});

describe("a block of an answer that no reader takes (#2059 S6)", () => {
  const NO_KIND = "its first line opens no kind of block Owlery reads";
  const RECORD = "its first line opens a question or a step as a record holds it, and an answer asks with `asks:` and leaves an act with `leaves:`";
  it.each<[what: string, lines: string[], how: string, why: string]>([
    ["is empty", [], "No line stands under it.", "the block holds no line"],
    ["spells its key with a capital", ["Asks: Which store?", "grounds: None."], "Its lines: Asks: Which store? / grounds: None.", NO_KIND],
    ["writes no space after its key", ["asks:Which store?", "grounds: None."], "Its lines: asks:Which store? / grounds: None.", NO_KIND],
    ["opens with an empty line", ["", "leaves: Publish the page."], "Its lines: leaves: Publish the page.", NO_KIND],
    ["is a question as a record holds it", ["question: 1", "asks: Which store?", "grounds: None.", "state: open"], "Its lines: question: 1 / asks: Which store? / grounds: None. / state: open", RECORD],
    ["is a stage's question as a record holds it", ["ask: 1", "asks: Which store?"], "Its lines: ask: 1 / asks: Which store?", RECORD],
    ["is a step as a record holds it", ["step: 1", "does: Publish the page.", "state: left"], "Its lines: step: 1 / does: Publish the page. / state: left", RECORD],
    ["holds a Unicode line end, which the record takes in no value", ["Asks: Which store?"], "Its lines: Asks: Which store?", NO_KIND],
  ])("is told where it %s", (_what, lines, how, why) => {
    const answer = `The build is done.\n\n${block(...lines)}`;
    const steps = [told(3, how, why)];
    expect(answerStepsOf(answer, "crafter")).toEqual({ rest: answer, steps, refused: null });
    expect(readDecisionRecord(stageChange(steps, [], { role: "crafter", stage: "The build" }, [], () => undefined)?.("", false) ?? "").steps.map((step) => step.how)).toEqual([how]);
  });

  it.each(["framer", "orchestrator", "inspector"])("is told where it asks in the answer of the %s, whose questions Owlery does not take", (role) => {
    expect(answerStepsOf(ASK, role).steps).toEqual([told(1, ASK_LINES, `Owlery takes no question from an answer of the ${role}`, role)]);
  });

  it("is told once beside a finding: as a question where its first line asks, whatever lines of a finding stand under it, and not at all where it is the finding, however its key is spelt", () => {
    const asks = block("asks: Which store?", "costs: stops", "where: `src/archive.ts:12`");
    expect(answerStepsOf(asks, "framer").steps).toEqual([told(1, "Its lines: asks: Which store? / costs: stops / where: `src/archive.ts:12`", "Owlery takes no question from an answer of the framer", "framer")]);
    const { steps } = answerStepsOf(metBlock("The archive loses a line.", "loses").replace("met:", "Met:"), "framer");
    expect(steps.map(({ does }) => does)).toEqual(["File an issue for a finding outside this work: The archive loses a line."]);
  });

  it("is not told where a reader takes it, or refuses it, whichever role hands it over", () => {
    for (const role of ["crafter", "proofer"]) expect(unreadSteps(`${ASK}\n${block("asks: Which store?")}`, role), role).toEqual([]);
    for (const role of ["framer", "crafter", "proofer", "orchestrator", "inspector"]) expect(unreadSteps(`${LEAVES}\n${block("leaves: Publish the page.")}`, role), role).toEqual([]);
  });

  it("is not told where nothing it holds waits for a person: any other kind of a record or of another role, a question answered or a step taken, and a form whose every value is a placeholder, read or not", () => {
    const quiet = [
      ...KINDS.map(({ opener }) => opener).filter((opener) => !["asks:", "ask:", "question:", "step:", "leaves:"].includes(opener) && !answerKinds("proofer").takes.some((kind) => kind.opener === opener)).map((opener) => block(`${opener} 1`)),
      block("question: 1", "asks: Which store?", "state: answered", "answer: The first."),
      block("step: 1", "does: Publish the page.", "state: taken"),
      block("asks: <the question>", "option: `<a label>`: <what it implies>", "grounds: <why you cannot answer it>"),
      // The form of a close as the crafter's fix pass is given it.
      block("closes: <the finding's number>", "verdict: <`fixed <commit>`, `rejected` or `deferred <home>`>", "answer: <what the pass did, or why it made no change, on one line>"),
    ];
    for (const each of quiet) expect([unreadSteps(each, "proofer"), unreadSteps(`<pre>\n${each}</pre>\n`, "proofer")], each).toEqual([[], []]);
    expect(unreadSteps(`<pre>\n${quiet.at(-1) ?? ""}</pre>\n`, "crafter")).toEqual([]);
    // One value that is none is enough for the lines to hand something over.
    expect(unreadSteps(`<pre>\n${block("asks: May the page hold a <b>?", "grounds: <the frame>")}</pre>\n`, "proofer")).toHaveLength(1);
  });
});

describe("the steps that tell of an answer's unread blocks", () => {
  const ANSWER = `<pre>\n${ASK}</pre>\n\n${LEAVES}\n${ASK.replace("asks:", "Asks:")}\n<pre>\n${ASK}</pre>\n`;
  it("stand after its actions, one for each line in the answer's order, and hold a merge as an action does (H2)", () => {
    const { steps } = answerStepsOf(ANSWER, "crafter");
    expect(steps.map(({ does }) => /line \d+/u.exec(does)?.[0] ?? does)).toEqual(["Publish the page.", "line 2", "line 14", "line 20"]);
    expect(steps.filter((step) => isFindingStep({ ...step, by: "crafter" }))).toEqual([]);
  });

  it("are written once where the stage runs again and hands back the same answer (S7)", () => {
    const { steps } = answerStepsOf(ANSWER, "crafter");
    const change = stageChange(steps, [], { role: "crafter", stage: "The build of phase 1" }, [], () => undefined);
    const once = change?.("", true) ?? "";
    expect(readDecisionRecord(once).steps.map(({ does, by, state }) => [does, by, state])).toEqual(steps.map(({ does }) => [does, "crafter", "left"]));
    expect(change?.(once, false)).toBe(once);
  });
});
