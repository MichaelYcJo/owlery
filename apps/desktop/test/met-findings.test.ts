// layer: logic
// What a stage's answer hands over from outside its work item
// (`src/daemon/chain/met-findings.ts`): the step each block makes, sorted by
// the word of its cost; the step a block makes that does not read, wherever it
// stands and however its fence is written; and the answer that is left, which
// a stage's own record and its other blocks are read from. What the steps do
// in the record of decisions is `stage-outcome.test.ts`'s, and a chain whose
// stages hand findings over is `chain-met-findings.test.ts`'s.
import { describe, expect, it } from "vitest";
import { asksOf, leftStepsOf, roundRecordOf } from "../src/daemon/chain/answers";
import { FORMS } from "../src/daemon/chain/answer-forms";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { readDecisionRecord, withStep } from "../src/daemon/decision-record-text";
import { sectionOf } from "../src/daemon/inspection-records";
import { askBlock, closesBlock, leavesBlock, metBlock, roundRecord, runSection } from "./chain-roles";
import { HEADING, NAME } from "./chain-work-item";

const FILES = "File an issue for a finding outside this work: ";
const KEPT = "Kept in the list, a finding outside this work: ";
const LOSES = metBlock("The archive loses the last lines of a pane.", "loses");
const AT = "a".repeat(40);
const TARGET = `${AT} against main`;
const RECORD = roundRecord(HEADING(1), TARGET, [1]);
const SECTION = runSection({ heading: "## Run 1", target: TARGET });
/** The one step an answer's findings make. */
const only = (answer: string, role = "proofer") => {
  const { steps } = metFindingsOf(answer, role);
  if (steps.length !== 1) throw new Error(`the answer gave ${String(steps.length)} steps`);
  return steps[0]!;
};
/** The lines of `LOSES` between its fences. */
const INSIDE = LOSES.split("\n").slice(1, -2);

describe("what a stage met outside its work item", () => {
  it.each(["loses", "stops", "misstates", "unsettled"])("is a step that files an issue where the stage says it costs `%s`, which names Owlery as the sorter, the role and the word (S2)", (word) => {
    expect(only(metBlock("The archive loses a line.", word), "crafter")).toEqual({
      does: `${FILES}The archive loses a line.`,
      how: "Archive a work item while its pane still writes. Where: `src/archive.ts:12-20`. Shown: read.",
      grounds: `Owlery sorted it to an issue on the word of the crafter on what it costs a person: \`${word}\`.`,
    });
  });

  it("says first to file no issue in a public repository where the stage says it costs `exposes`, also where the block does not read (#2088)", () => {
    const warns = "Where the repository is public, file no issue for this finding while nobody has fixed what it exposes, since everyone can read an issue there: report it where only the people who fix it can read the report. ";
    expect(only(metBlock("The page shows a token.", "exposes"), "crafter")).toEqual({
      does: `${FILES}The page shows a token.`,
      how: `${warns}Archive a work item while its pane still writes. Where: \`src/archive.ts:12-20\`. Shown: read.`,
      grounds: "Owlery sorted it to an issue on the word of the crafter on what it costs a person: `exposes`.",
    });
    for (const costs of ["costs: exposes, loses", "**costs:** `Exposes`", "costs:\n  exposes"]) expect(only(`\`\`\`aicd\n${INSIDE.with(1, costs).join("\n")}\n\`\`\`\n`).how, costs).toMatch(new RegExp(`^${warns}Owlery could not read the block`, "u"));
    // The word on another line of a block that does not read says nothing of the cost.
    expect(only(`\`\`\`aicd\n${INSIDE.with(1, "costs: minor").with(2, "how: It exposes nothing.").join("\n")}\n\`\`\`\n`).how).toMatch(/^Owlery could not read the block/u);
  });

  it("is a kept step where the stage says it costs a `convenience`, with each of its places and the command that showed it (S2)", () => {
    expect(only(metBlock("The list scrolls to its top.", "convenience", { how: "Press the row twice", where: "`src/list.ts:4`, `src/row.ts`", shown: "run `node list.mjs`" }), "inspector")).toEqual({
      does: `${KEPT}The list scrolls to its top.`,
      how: "Press the row twice. Where: `src/list.ts:4`, `src/row.ts`. Shown: run `node list.mjs`.",
      grounds: "Owlery sorted it to the list on the word of the inspector on what it costs a person: `convenience`.",
    });
  });

  it.each<[string, string[], string]>([
    ["a cost outside the six words", INSIDE.with(1, "costs: minor"), "`costs: minor` does not read whole as `costs: <value>`"],
    ["no cost", INSIDE.toSpliced(1, 1), "the met block holds no `costs:` line, and it holds one"],
    ["its lines in another order", [INSIDE[1]!, INSIDE[0]!, ...INSIDE.slice(2)], "`costs: loses` opens no `aicd` block this record holds"],
    ["a place in words", INSIDE.with(3, "where: the archive"), "`where: the archive` does not read whole"],
    ["a value over two lines", INSIDE.toSpliced(3, 0, "and close it"), "`and close it` is no field of a met block"],
    ["a blank line", INSIDE.toSpliced(2, 0, ""), "a blank line inside an `aicd` block"],
    ["a line above it that the form does not know", ["title: the archive", ...INSIDE], "opens no `aicd` block this record holds"],
    ["a heading above it", ["# One finding", ...INSIDE], "opens no `aicd` block this record holds"],
    ["its keys in bold", INSIDE.map((line) => line.replace(/^(\w+:)/u, "**$1**")), "opens no `aicd` block this record holds"],
    ["its keys in bold that ends before the colon", INSIDE.map((line) => line.replace(/^(\w+):/u, "**$1**:")), "opens no `aicd` block this record holds"],
    ["a line above it and no cost", ["title: the archive", ...INSIDE.toSpliced(1, 1)], "opens no `aicd` block this record holds"],
    ["its keys as code", INSIDE.map((line) => line.replace(/^(\w+:)/u, "`$1`")), "opens no `aicd` block this record holds"],
    ["a key in another case", INSIDE.with(0, "Met: The archive loses the last lines of a pane."), "opens no `aicd` block this record holds"],
  ])("is a step that files an issue, with the block's lines and the reader's reason, where the block has %s, and fails nothing (S3)", (_what, lines, why) => {
    const step = only(`I found one thing.\n\n\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n\n${RECORD}`);
    expect(step.does).toBe(`${FILES}The archive loses the last lines of a pane.`);
    expect(step.how).toBe(`Owlery could not read the block that hands it over. Its lines: ${lines.filter((line) => line !== "").join(" / ")}`);
    expect(step.grounds).toMatch(/^Owlery sorted it to an issue, since it could not read what the proofer says it costs: /u);
    expect(step.grounds).toContain(why);
  });

  it("keeps each line of a block that holds a fence of its own, whose lines past that fence no reader would take (S3)", () => {
    expect(only(`~~~aicd\n${INSIDE.join("\n")}\n\`\`\`\nIt also loses the first.\n~~~\n`)).toEqual({
      does: `${FILES}The archive loses the last lines of a pane.`,
      how: `Owlery could not read the block that hands it over. Its lines: ${INSIDE.join(" / ")} / \`\`\` / It also loses the first.`,
      grounds: "Owlery sorted it to an issue, since it could not read what the proofer says it costs: its lines do not make one block.",
    });
  });

  it("is a step that files an issue where another key stands in place of `met:`, with every line of the block (S3)", () => {
    const other = INSIDE.with(0, "finding: The archive loses the last lines of a pane.");
    const without = (key: string): string[] => other.filter((line) => !line.startsWith(key));
    // Its place alone, what showed it alone, or a key at its first line tells it from any other block with a cost.
    for (const lines of [other, without("where:"), without("shown:"), ["costs: loses", "how: Archive a work item."]]) {
      const step = only(`\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`);
      expect([step.does, step.how]).toEqual([`${FILES}one Owlery could not read.`, `Owlery could not read the block that hands it over. Its lines: ${lines.join(" / ")}`]);
    }
  });

  it("is one where a line above it opens a block of a kind the role hands over nowhere, and stays in the answer of the role that does (S3)", () => {
    const answer = `\`\`\`aicd\nseverity: should\n${INSIDE.join("\n")}\n\`\`\`\n`;
    expect(metFindingsOf(answer, "crafter").steps.map(({ does }) => does)).toEqual([`${FILES}The archive loses the last lines of a pane.`]);
    // The reader of the round's record refuses the line and says so.
    expect(metFindingsOf(answer, "proofer")).toEqual({ steps: [], rest: answer });
  });

  it("is read whole where a value holds a line end of Unicode's, which ends no line of Markdown and which no value of the record may hold (S2, S3)", () => {
    const step = only(LOSES.replace("the last", "the\u2028last"));
    expect(step).toEqual(only(LOSES));
    expect(readDecisionRecord(withStep("", { ...step, by: "proofer" }))).toMatchObject({ refusals: [], steps: [{ does: step.does }] });
  });

  it("says so of a block whose `met:` line holds nothing, or that holds none", () => {
    for (const lines of [INSIDE.with(0, "met:"), INSIDE.slice(1)]) expect(only(`\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`).does).toBe(`${FILES}one Owlery could not read.`);
  });

  it("holds 2,000 characters of the lines of a block it could not read, with the count of them all", () => {
    expect(only(`\`\`\`aicd\nmet: ${"a".repeat(3000)}\n\`\`\`\n`).how).toBe(`Owlery could not read the block that hands it over. Its lines: met: ${"a".repeat(1995)} (cut here, of 3005 characters)`);
  });

  it.each<[string, string]>([
    ["under a line of HTML", `<details>\n\n${LOSES}`],
    ["in a list item", `- One more:\n\n  ${LOSES.trimEnd().replaceAll("\n", "\n  ")}\n`],
    ["behind a quote mark", `> ${LOSES.trimEnd().replaceAll("\n", "\n> ")}\n`],
    ["under `iadd`", LOSES.replace("aicd", "iadd")],
    ["under a word in another case, with a space after it", LOSES.replace("aicd", "AICD ")],
    ["under another word", LOSES.replace("aicd", "text")],
    ["in a fence of tildes", LOSES.replaceAll("```", "~~~")],
    ["with lines that end in a carriage return", LOSES.replaceAll("\n", "\r\n")],
    ["under a fence that never closed", `\`\`\`\nnode archive.mjs\n\n${LOSES}`],
    ["in a fence that never closes, at the answer's end", LOSES.replace(/```\n$/u, "")],
    ["in a fence that never closes, above another block", `${LOSES.replace(/```\n$/u, "")}\n${askBlock({ asks: "Which store?", grounds: "The frame names none." })}`],
  ])("reads the block %s as it reads any other, so none is dropped without a word", (_where, answer) => {
    expect(only(`The work is done.\n\n${answer}`)).toEqual(only(LOSES));
  });

  it("takes no quotation of a block, in a longer fence or in a comment, no block of another kind and no other fence for a finding, and gives such an answer back as it stands (S4)", () => {
    const quoted = `The rule shows:\n\n\`\`\`\`markdown\n${LOSES}\`\`\`\`\n\n~~~aicd\n${LOSES}~~~\n`;
    const others = [askBlock({ asks: "Which store?", grounds: "The frame names none." }), leavesBlock("Publish the page.", "`make`", "It leaves the machine."), "```yaml\nmet: yes\n```\n", "```aicd\nsettles: 1 follow-up\ngrounds: It is large.\ncosts: loses\n```\n"];
    // A block of another kind with a line of this one is its own reader's to refuse, so its question or its action is not lost to a finding.
    others.push(...[others[0]!, others[1]!, closesBlock(1, "rejected")].map((block) => block.replace(/```\n?$/u, "met: The archive loses a line.\ncosts: loses\n```\n")));
    for (const answer of ["", "The build is done.", "no end\r\nhere", quoted, `<!--\n${LOSES}-->\n`, `${others.join("\n")}\n${RECORD}`]) expect(metFindingsOf(answer, "crafter")).toEqual({ steps: [], rest: answer });
  });

  it("makes no step of a form Owlery's texts show, repeated as it stands, and takes its lines out as a finding's, so a record it stands in reads", () => {
    const lines = FORMS.find(([first]) => first?.startsWith("met: ")) ?? [];
    const form = `\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`;
    const blank = "\n".repeat(form.split("\n").length - 1);
    expect(metFindingsOf(`${form}\n${RECORD}`, "proofer")).toEqual({ steps: [], rest: `${blank}\n${RECORD}` });
    const inside = `${RECORD}\n${form}`;
    expect(roundRecordOf(metFindingsOf(inside, "proofer").rest, { round: 1, workItem: NAME, target: TARGET, earlier: [] })).toBe(`${RECORD}\n${blank}`);
    // One line an agent wrote makes it a finding, and so do marks it left around its own words.
    expect(only(form.replace("<one of the words below>", "loses")).does).toBe(`${FILES}<what happens, and to whom>`);
    expect(only(metBlock("<The archive loses a line.>", "<loses>")).does).toBe(`${FILES}<The archive loses a line.>`);
  });

  it("gives each finding of an answer in its order, and leaves the answer's other blocks to be read as they are without them", () => {
    const [ask, leaves] = [askBlock({ asks: "Which store?", grounds: "The frame names none." }), leavesBlock("Publish the page.", "`make`", "It leaves the machine.")];
    // The first never closes, and the question under it is asked all the same.
    const { steps, rest } = metFindingsOf(`Done.\n\n${LOSES.replace(/```\n$/u, "")}\n${ask}\n${metBlock("The banner stays.", "convenience")}\n${leaves}`, "crafter");
    expect(steps.map(({ does }) => does)).toEqual([`${FILES}The archive loses the last lines of a pane.`, `${KEPT}The banner stays.`]);
    // Each line of a block is an empty one, so every other line keeps its number (#2059 S8).
    const blank = (block: string): string => "\n".repeat(block.split("\n").length - 1);
    expect(rest).toBe(`Done.\n\n${blank(LOSES.replace(/```\n$/u, ""))}\n${ask}\n${blank(LOSES)}\n${leaves}`);
    expect([asksOf(rest).length, leftStepsOf(rest).steps.length]).toEqual([1, 1]);
  });

  it("ends a finding that never closes at its first blank line where a plain fence stands below it, so an action under that fence is left and a finding that does close keeps each line (S3)", () => {
    const [open, leaves] = [LOSES.replace(/```\n$/u, ""), leavesBlock("Publish the page.", "`make`", "It leaves the machine.")];
    const code = "```\nnode archive.mjs\n```\n";
    for (const below of [code, `${code}\n${code}`]) {
      const { steps, rest } = metFindingsOf(`Done.\n\n${open}\nIt runs so:\n\n${below}\n${leaves}`, "crafter");
      expect(steps).toEqual([only(LOSES)].map((step) => ({ ...step, grounds: step.grounds.replace("proofer", "crafter") })));
      expect(leftStepsOf(rest).steps.map(({ does }) => does)).toEqual(["Publish the page."]);
    }
    // The fence closes, and the plain fences below are whole.
    const { steps, rest } = metFindingsOf(`${LOSES.replace("costs:", "\ncosts:")}\n${code}\n${leaves}`, "crafter");
    expect(steps.map(({ how }) => how.includes("costs: loses"))).toEqual([true]);
    expect(leftStepsOf(rest).steps).toHaveLength(1);
    // A second finding that never closes below it is no plain fence, and a block whose first lines hand nothing over is not cut above its keys.
    expect(metFindingsOf(`${LOSES.replace("costs:", "\ncosts:")}\n${open}`, "crafter").steps[0]?.how).toContain("costs: loses");
    expect(metFindingsOf(`\`\`\`aicd\ntitle: x\n\n${INSIDE.join("\n")}\n\`\`\`\n\n\`\`\`\nnode archive.mjs\n`, "crafter").steps.map(({ does }) => does)).toEqual([`${FILES}The archive loses the last lines of a pane.`]);
  });

  it("keeps each line of a finding that closes above a plain fence that never does, and reads no action out of an example below a finding that never closes (S3)", () => {
    const leaves = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
    const blank = metFindingsOf(`${LOSES.replace("costs:", "\ncosts:")}\n\`\`\`\nnode archive.mjs\n`, "crafter");
    expect(blank.steps.map(({ how }) => how.includes("costs: loses"))).toEqual([true]);
    // One with no blank line whose last line bears no key, and one whose blank line stands last, above an action.
    expect(metFindingsOf(`${LOSES.replace(/```\n$/u, "and nothing more\n```\n")}\n\`\`\`\nnode archive.mjs\n`, "crafter").steps.map(({ how }) => how.includes("and nothing more"))).toEqual([true]);
    const last = metFindingsOf(`${LOSES.replace(/```\n$/u, "\n```\n")}\n${leaves}\n\`\`\`\nnode archive.mjs\n`, "crafter");
    expect([last.steps.length, leftStepsOf(last.rest).steps.map(({ does }) => does)]).toEqual([1, ["Publish the page."]]);
    const open = LOSES.replace(/```\n$/u, "");
    for (const between of ["", "```\nnode archive.mjs\n```\n\n"]) {
      const { steps, rest } = metFindingsOf(`${open}\n${between}\`\`\`\`\n${leavesBlock("An example.", "`x`", "It is quoted.")}\`\`\`\`\n\n${leaves}`, "crafter");
      expect(steps).toHaveLength(1);
      expect(leftStepsOf(rest).steps.map(({ does }) => does)).toEqual(["Publish the page."]);
    }
  });

  it.each<[string, string]>([
    ["above its heading", `${LOSES}\n${RECORD}`],
    ["above its heading, in a fence that never closes", `${LOSES.replace(/```\n$/u, "")}\n${RECORD}`],
    ["right above its heading, in a fence that never closes", `${LOSES.replace(/```\n$/u, "")}${RECORD}`],
    ["among its findings", RECORD.replace("## Findings\n", `## Findings\n\n${LOSES}`)],
    ["at its end, unread", `${RECORD}\n${LOSES.replace("costs: loses", "costs: minor")}`],
  ])("leaves a round's record whole, with none of the block in it, where the block stands %s (S1)", (_where, answer) => {
    const { steps, rest } = metFindingsOf(answer, "proofer");
    expect(steps.map(({ does }) => does)).toEqual([`${FILES}The archive loses the last lines of a pane.`]);
    const record = roundRecordOf(rest, { round: 1, workItem: NAME, target: TARGET, earlier: [] });
    expect(record.replace(/\n+/gu, "\n").trimEnd()).toBe(RECORD.replace(/\n+/gu, "\n").trimEnd());
  });

  it("leaves an inspection's section whole, with none of the block in it, where the block stands in the section or above it, closed or not (S1)", () => {
    for (const answer of [`${LOSES}\n${SECTION}`, `${LOSES.replace(/```\n$/u, "")}${SECTION}`, SECTION.replace("### Record notes\n", `${LOSES}\n### Record notes\n`)]) {
      const { steps, rest } = metFindingsOf(answer, "inspector");
      expect(steps).toHaveLength(1);
      expect(sectionOf(rest, { run: 1, target: TARGET }).replace(/\n+/gu, "\n")).toBe(SECTION.replace(/\n+/gu, "\n"));
    }
  });
});
