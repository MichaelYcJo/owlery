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
import { FORMS } from "../src/daemon/chain/answer-forms";
import { answerKinds, unreadSteps } from "../src/daemon/chain/unread-blocks";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { KINDS } from "../src/daemon/record-blocks";
import { stageChange } from "../src/daemon/stage-outcome";
import { isFindingStep } from "../src/shared/finding-step";
import { askBlock, closesBlock, leavesBlock, metBlock, reversalBlock } from "./chain-roles";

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
const APART = "its lines do not stand in the list or the quote its first line stands in";

/** The step that tells of the opener at `line`. */
const told = (line: number, how: string, why: string, role = "crafter") => ({
  does: `Read the block that line ${String(line)} of the ${role}'s answer opens, which Owlery did not read, and answer or take what it hands you.`,
  how,
  grounds: `Owlery took no question and no act from it: ${why}.`,
});

describe("a line of an answer that opens a block and was not read (#2059 S5)", () => {
  it("is told where a crafter's answer on a reversal stands as code, and not where Markdown shows the block, which its own reader takes (#2048 S4)", () => {
    const said = reversalBlock(4, "returned", "No key.");
    expect([unreadSteps(`The pass is done.\n\n${indented(said)}`, "crafter"), unreadSteps(said, "crafter")]).toEqual([[told(3, "Its lines: reversal: 4 / verdict: returned / answer: No key.", CODE)], []]);
  });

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
    ["behind a list's mark, its lines at the left edge", (each) => `The store:\n\n- ${each}`, 3, APART],
    ["behind a list's number, its lines at the left edge below an empty line", (each) => `1. ${each.replace("\n", "\n\n")}`, 1, APART],
    ["behind a quote mark, its lines at the left edge", (each) => `> ${each}\nThat is all.\n`, 1, APART],
    ["behind a list's number that opens no list below a line of a paragraph", (each) => `The store:\n2. ${each}`, 2, PARAGRAPH],
  ])("%s is told with its line and what stands under it, and fails nothing", (_where, place, line, why) => {
    for (const [each, lines] of [[ASK, ASK_LINES], [LEAVES, LEAVES_LINES]] as const) {
      const answer = place(each);
      expect([asksOf(answer), leftStepsOf(answer)]).toEqual([[], { steps: [], refused: null }]);
      expect(answerStepsOf(answer, "crafter")).toEqual({ rest: answer, steps: [told(line, lines, why)], refused: null });
    }
  });

  it.each<[where: string, first: string, asks: number]>([
    ["a block in a list, at the left edge", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n`, 1],
    ["a block in a quote, at the left edge", `> ${open(ASK).trimEnd().replaceAll("\n", "\n> ")}\n${F}\n`, 1],
    ["a block in a list, at the left edge above a fence of the text's own", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n${F}\n<!-- the list\n${F}\n`, 1],
    ["a block indented as code, at the left edge", `The store:\n\n${indented(open(ASK))}${F}\n`, 0],
    ["a fence that shows a block and is no longer than it", `${F}markdown\n${ASK}${F}\n`, 0],
  ])("hides no block below the line that closes %s", (_where, first, asks) => {
    const tildes = LEAVES.replaceAll(F, "~~~");
    for (const below of [`${LEAVES}\nIt runs a --> b.\n`, `${LEAVES}${F}\n`, `${tildes}\n${F}text\nnode list.mjs\n${F}\n`]) {
      const answer = `${first}\n${below}`;
      expect([asksOf(answer).length, leftStepsOf(answer).steps.length, unreadSteps(answer, "crafter").length], answer).toEqual([asks, 1, 1 - asks]);
    }
  });

  it.each<[where: string, first: string, steps: number]>([
    ["another example", "", 0],
    ["one of a block with no closing fence", `${F}\`\n${open(ASK)}${F}\`\n`, 0],
    ["a block told apart from its lines", `1. ${ASK}`, 1],
    ["a block whose closing fence stands at the left edge", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n`, 0],
    ["a block indented as code", `The store:\n\n${indented(ASK)}`, 1],
    ["a block indented as code and a line of text", `The store:\n\n${indented(ASK)}\nThat is all.\n`, 1],
  ])("is none in an example shown below %s", (_where, first, steps) => {
    for (const outer of ["~~~", `${F}\``]) {
      const shown = `${outer}\n${LEAVES}${outer}\n`;
      const answer = `${first === "" ? shown : first}\n${shown}`;
      expect([leftStepsOf(answer).steps, unreadSteps(answer, "crafter").length], answer).toEqual([[], steps]);
    }
  });

  it.each<[where: string, shown: string]>([
    ["behind a quote mark", ASK.replaceAll(/^(?=.)/gmu, "> ")],
    ["indented as code", indented(ASK)],
  ])("hides no block below a fence that shows one %s, whose closing fence ends nothing there", (_where, shown) => {
    const pair = `${F}\nnode list.mjs\n${F}\n`;
    const quoted = `${F}\`\n${LEAVES}${F}\`\n`;
    for (const [below, steps] of [[`${pair}\n${LEAVES}`, 1], [`${pair}\n${LEAVES.replaceAll(F, "~~~")}\n${pair.replace(F, `${F}text`)}`, 1], [quoted, 0]] as const) {
      const answer = `${F}\n${shown}${F}\n\n${below}`;
      expect([leftStepsOf(answer).steps.length, unreadSteps(answer, "crafter").map(({ how }) => how)], answer).toEqual([steps, [ASK_LINES]]);
    }
  });

  it("is read below a fence that the closing fence of the last block it shows closed, and is none in the next one where the fence closed by its own", () => {
    // The line closes the second block, so the fence's own closing line is left over and opens none.
    expect(leftStepsOf(`${F}\n${ASK.replaceAll(/^(?=.)/gmu, "> ")}${ASK}${F}\n\n${LEAVES}`).steps.length).toBe(1);
    // A line shorter than the block's own fence cannot close it, so it is the fence's own, and the next fence quotes its block.
    const shown = `${F}\n${open(ASK).replace(F, `${F}\``)}${F}\n\n${F}\`\n${LEAVES}${F}\`\n`;
    expect([leftStepsOf(shown).steps, unreadSteps(shown, "crafter").length]).toEqual([[], 1]);
  });

  it("is read below a block that nothing closes, where another in a comment and a fence of the text's own stand between them", () => {
    const answer = `1. ${open(ASK)}\n<!--\n${ASK.replaceAll(F, "~~~")}-->\n\n${F}\nnode list.mjs\n${F}\n\n${LEAVES}`;
    expect([leftStepsOf(answer).steps.length, unreadSteps(answer, "crafter").length]).toEqual([1, 1]);
  });

  it("is none inside a comment that a block's closing fence stands in", () => {
    const answer = `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n<!-- the list\n${F}\n${LEAVES}-->\n`;
    expect([asksOf(answer).length, leftStepsOf(answer).steps, unreadSteps(answer, "crafter")]).toEqual([1, [], []]);
  });

  it("is told with the lines up to the first empty one, or up to the next such line, where no fence closes it", () => {
    expect(unreadSteps(`<pre>\n${open(ASK)}\nThe build is done.\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML)]);
    expect(unreadSteps(`<pre>\n${open(ASK)}${open(LEAVES)}\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML), told(5, LEAVES_LINES, HTML)]);
    // The fence that closes the first opens none of its own, so the second is no text of it, and one that Markdown shows as a block is read.
    expect(unreadSteps(`1. ${ASK}\n2. ${LEAVES}`, "crafter")).toEqual([told(1, ASK_LINES, APART), told(6, LEAVES_LINES, APART)]);
    for (const [first, why] of [[`> ${ASK}`, APART], [`Two:\n2. ${ASK}`, PARAGRAPH]] as const) {
      const tildes = first.replaceAll(F, "~~~");
      for (const answer of [`${first}\n${LEAVES}`, `${tildes}\n${LEAVES}\n~~~text\nnode list.mjs\n~~~\n`]) expect([leftStepsOf(answer).steps.length, unreadSteps(answer, "crafter")], answer).toEqual([1, [told(first.split("\n").findIndex((line) => line.includes(F)) + 1, ASK_LINES, why)]]);
    }
    expect(unreadSteps(`1. ${open(ASK).replace("\n", "\n\n")}\nThe build is done.\n`, "crafter")).toEqual([told(1, ASK_LINES, APART)]);
    // One that nothing closes hides no block below it either.
    for (const first of [`1. ${open(ASK)}`, `> ${open(ASK)}\n`, `Two:\n2. ${open(ASK)}`]) expect([leftStepsOf(`${first}${LEAVES}`).steps.length, unreadSteps(`${first}${LEAVES}`, "crafter").map(({ how }) => how)], first).toEqual([1, [ASK_LINES]]);
    // Below a block of a list that never closes, each of the two that follow has its own line.
    expect(unreadSteps(`- \`\`\`\`aicd\n  decision: 3 chosen\n\n  1. ${ASK.trimEnd().replaceAll("\n", "\n  ")}\n\n  <pre>\n  ${LEAVES.trimEnd().replaceAll("\n", "\n  ")}\n  </pre>\n`, "crafter")).toEqual([told(4, ASK_LINES, APART), told(10, LEAVES_LINES, HTML)]);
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

  it("is told as one with no line where the answer ends at its opener, in a list or not", () => {
    for (const answer of [`${F}aicd`, `- ${F}aicd\n`, `> ${F}aicd\n\n`]) expect(unreadSteps(answer, "crafter"), answer).toEqual([told(1, "No line stands under it.", "the block holds no line")]);
  });

  it("is told with its lines cut at 2,000 characters and the count of them all, no half of a character at the cut", () => {
    const long = `Asks: ${"a".repeat(1993)}${"\u{1f989}".repeat(2000)}`;
    expect(unreadSteps(block(long, "grounds: None."), "crafter").map(({ how }) => how)).toEqual([`Its lines: Asks: ${"a".repeat(1993)} (cut here, of ${String(long.length + 17)} characters)`]);
  });

  it("is not told where it is the copy of a stage's question the orchestrator rules on beside it, and is where the answer rules on another or a role that rules on none shows it", () => {
    const ruling = block("rules: 1 chosen", "decided: The first store.", "grounds: It is the one in use.");
    const copy = (id: number): string => block(`ask: ${String(id)}`, "asks: Which store?", "grounds: None.", "state: open");
    const lines = (answer: string, role: string): (string | undefined)[] => unreadSteps(answer, role).map(({ does }) => /line \d+/u.exec(does)?.[0]);
    expect(lines(`${copy(1)}\n${ruling}\n<pre>\n${copy(1)}</pre>\n`, "orchestrator")).toEqual([]);
    expect([lines(`${copy(11)}\n${ruling}`, "orchestrator"), lines(`${copy(1)}\n${ruling}`, "crafter")]).toEqual([["line 1"], ["line 1"]]);
  });

  it("is not told where a reader takes it, or refuses it, whichever role hands it over", () => {
    for (const role of ["crafter", "proofer"]) expect(unreadSteps(`${ASK}\n${block("asks: Which store?")}`, role), role).toEqual([]);
    for (const role of ["framer", "crafter", "proofer", "orchestrator", "inspector"]) expect(unreadSteps(`${LEAVES}\n${block("leaves: Publish the page.")}`, role), role).toEqual([]);
  });

  it("is not told where nothing it holds waits for a person: any other kind of a record or of another role, a question answered or a step taken, and a form Owlery's texts show, read or not", () => {
    const quiet = [
      ...KINDS.map(({ opener }) => opener).filter((opener) => !["asks:", "ask:", "question:", "step:", "leaves:"].includes(opener) && !answerKinds("proofer").takes.some((kind) => kind.opener === opener)).map((opener) => block(`${opener} 1`)),
      block("question: 1", "asks: Which store?", "state: answered", "answer: The first."),
      block("step: 1", "does: Publish the page.", "state: taken"),
      // The forms Owlery's texts show, the last of which closes a comment.
      ...FORMS.map((form) => block(...form)),
    ];
    for (const each of quiet) expect([unreadSteps(each, "proofer"), unreadSteps(`<pre>\n${each}</pre>\n`, "proofer")], each).toEqual([[], []]);
    expect(unreadSteps(`<pre>\n${quiet.at(-1) ?? ""}</pre>\n`, "crafter")).toEqual([]);
    // Marks an agent left around its own words make no form of them.
    for (const asks of ["<Which store?>", "<the question>"]) expect(unreadSteps(`<pre>\n${block(`asks: ${asks}`, "grounds: <the frame>")}</pre>\n`, "proofer"), asks).toHaveLength(1);
  });
});

describe("the steps that tell of an answer's unread blocks", () => {
  const ANSWER = `<pre>\n${ASK}</pre>\n\n${LEAVES}\n${ASK.replace("asks:", "Asks:")}\n<pre>\n${LEAVES}</pre>\n`;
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
    // Its blocks stand at other lines, and what they hold is the same.
    const lower = `The build is done anew.\n\n${ANSWER}`;
    expect(stageChange(answerStepsOf(lower, "crafter").steps, [], { role: "crafter", stage: "The build of phase 1" }, [], () => undefined)?.(once, false)).toBe(once);
    expect(readDecisionRecord(stageChange(answerStepsOf(lower.replaceAll("Which store?", "Which file?"), "crafter").steps, [], { role: "crafter", stage: "The build of phase 1" }, [], () => undefined)?.(once, false) ?? "").steps).toHaveLength(steps.length + 2);
  });
});
