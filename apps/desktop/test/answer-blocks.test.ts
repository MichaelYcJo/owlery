// layer: logic
// The blocks a stage's answer hands over (`src/daemon/chain/answer-blocks.ts`),
// by the place each stands in: read wherever Markdown shows a fenced block,
// quoted by a comment that closes or a closed fence that holds the block, and
// no block in prose, each of which leaves the person nothing to be told of
// (`unread-blocks.test.ts` holds what is told). A form, whose values are
// placeholders, hands nothing over either. The two kinds whose loss nobody hears of, a question and
// an action, stand at each place, and one kind of the orchestrator's at one.
// What a block of each kind has to hold is `chain-answers.test.ts`'s, and the
// blocks of what a stage met outside its work item are
// `met-findings.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answerBlocks, isForm } from "../src/daemon/chain/answer-blocks";
import { asksOf, blocksOf, closesOf, leftStepsOf } from "../src/daemon/chain/answers";
import { closesForm } from "../src/daemon/chain/prompts";
import { unreadSteps } from "../src/daemon/chain/unread-blocks";
import { CONVERGENCE_BLOCK } from "../src/daemon/record-blocks";
import { askBlock, closesBlock, convergenceBlock, leavesBlock } from "./chain-roles";

const ASK = askBlock({ asks: "Which store?", grounds: "The frame names none.", options: [["the first", "It is the one in use."]] });
const LEAVES = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
/** What an answer asks and leaves for the person, and what the person is told that Owlery did not read. */
const read = (answer: string) => ({ asks: asksOf(answer), leaves: leftStepsOf(answer), unread: unreadSteps(answer, "crafter") });
const NOTHING = { asks: [], leaves: { steps: [], refused: null }, unread: [] };
/** The block behind `first` on its first line and `rest` on each other line that holds something. */
const behind = (block: string, first: string, rest = first): string => `${first}${block.trimEnd().replaceAll("\n", `\n${rest}`)}\n`;
/** The block with no closer. */
const open = (block: string): string => block.replace(/```\n$/u, "");

/** Holds a question and an action to `holds` where each stands at `place`. */
const at = (place: (block: string) => string, holds: "read" | "nothing"): void => {
  expect(read(place(ASK))).toEqual(holds === "read" ? { ...read(ASK) } : NOTHING);
  expect(read(place(LEAVES))).toEqual(holds === "read" ? { ...read(LEAVES) } : NOTHING);
};

type Place = [where: string, place: (block: string) => string];

describe("a block of a stage's answer (#2059)", () => {
  it("in plain text is one question or one action", () => {
    expect([read(ASK).asks.length, read(LEAVES).leaves.steps.length, read(ASK).unread, read(LEAVES).unread]).toEqual([1, 1, [], []]);
  });

  it.each<Place>([
    ["in an item of a list", (block) => `- The store:\n\n${behind(block, "  ")}`],
    ["in an item of a numbered list", (block) => `1. The store:\n${behind(block, "   ")}`],
    ["on the line of a list's number", (block) => behind(block, "1. ", "   ")],
    ["in an item behind a tab", (block) => behind(block, "-\t", "\t")],
    ["in a list inside a quote", (block) => `> - The store:\n>\n${behind(block, ">   ")}`],
    ["in a list nested deeper than its marks are read", (block) => `${behind(block, "- ".repeat(60), "  ".repeat(60))}`],
    ["behind a quote mark", (block) => behind(block, "> ")],
    ["in `<details>`, with an empty line before it", (block) => `<details>\n\n${block}\n</details>\n`],
    ["in `<details>`, with none", (block) => `<details>\n<summary>The store</summary>\n${block}</details>\n`],
    ["in a fence that never closes, with nothing but its own lines below", (block) => open(block)],
    ["in a fence that never closes, with empty lines below", (block) => `${open(block)}\n\n`],
    ["in a fence that never closes in an item of a list, with text below the list", (block) => `- The store:\n\n${behind(open(block), "  ")}\nThat is all.\n`],
    ["behind an opener with another word after `aicd`", (block) => block.replace("aicd", "aicd question")],
    ["behind an opener that spells `aicd` in capitals, with a space before it", (block) => block.replace("aicd", " AICD")],
    ["behind `iadd`", (block) => block.replace("aicd", "iadd")],
    ["behind an opener with more backticks", (block) => block.replaceAll("```", "`````")],
    ["behind an opener of tildes", (block) => block.replaceAll("```", "~~~")],
    ["with lines that end in a carriage return and a line feed, in a list", (block) => behind(block, "- ", "  ").replaceAll("\n", "\r\n")],
  ])("is read %s as it is in plain text (S1)", (_where, place) => at((block) => `The build is done.\n\n${place(block)}`, "read"));

  it("of the orchestrator's is read in a list too (S1)", () => {
    expect(blocksOf(behind(convergenceBlock("yes"), "1. ", "   "), CONVERGENCE_BLOCK, "its judgment").map(({ line }) => line)).toEqual([1]);
  });

  it.each<Place>([
    ["a closed `<details>`", (block) => `<details>\nThe log.\n</details>\n\n${block}`],
    ["a closed `<details>` with no empty line between", (block) => `<details>\n\nThe log.\n\n</details>\n${block}`],
    ["a `<br>`", (block) => `<br>\n${block}`],
    ["a quoted fence", (block) => `> \`\`\`\n> node archive.mjs\n> \`\`\`\n\n${block}`],
    ["a comment that never closes", (block) => `<!-- the log\n${block}`],
    ["a line of HTML that leaves a comment open which never closes", (block) => `<p><!-- the log\n${block}`],
    ["a comment that never closes in its list, where one below the list ends", (block) => `- <!-- the log\n${behind(block, "  ")}\nIt runs a --> b.\n`],
    ["a longer fence that never closes", (block) => `\`\`\`\`text\nnode archive.mjs\n\n${block}`],
    ["a longer fence that never closes, in a list", (block) => `- \`\`\`\`text\n  node archive.mjs\n${behind(block, "  ")}`],
    ["two fences of the other character that never close", (block) => `~~~~text\n~~~text\n${block}`],
  ])("is read below %s (S2)", (_what, place) => at(place, "read"));

  // A reading whose time grew with the square of the text would not end within a case's bound.
  it.each<Place>([
    ["a line of list marks", (block) => `${"- ".repeat(100_000)}x\n\n${block}`],
    ["a list many levels deep and then empty lines", (block) => `${Array.from({ length: 190 }, (_, depth) => `${"\t".repeat(depth >> 1)}${depth % 2 === 1 ? "  " : ""}- a\n`).join("")}${"\n".repeat(3_000_000)}${block}`],
    ["a line of backticks", (block) => `${"`".repeat(1_000_000)}x\`\n${block}`],
    ["links that never close", (block) => `${"[a](".repeat(200_000)}\n${block}`],
    ["openings that are not read", (block) => `<pre>\n${"```aicd\nseverity: must\n".repeat(25_000)}</pre>\n${block}`],
    ["fences that never close", (block) => `${"```text\n".repeat(50_000)}${block.replaceAll("```", "~~~")}`],
    ["comments that never close", (block) => `${"<!-- a\n".repeat(50_000)}${block}`],
    ["lines of HTML that each leave a comment open", (block) => `${"<p><!-- a\n".repeat(50_000)}${block}`],
  ])("is read below a long text of %s (S2, S10)", (_what, place) => at(place, "read"));

  it.each<Place>([
    ["a comment that closes", (block) => `<!--\n${block}-->\n`],
    ["a comment that closes, in a list", (block) => `- An example:\n\n  <!--\n${behind(block, "  ")}  -->\n`],
    ["a comment that closes, below a `<details>`", (block) => `<details>\n<!--\n\n${block}\n-->\n</details>\n`],
    ["a comment that opens at the end of a line of HTML and closes", (block) => `<details>\n<summary>An example</summary> <!--\n${block}-->\n</details>\n`],
    ["a closed longer fence", (block) => `\`\`\`\`markdown\nAn example:\n\n${block}\`\`\`\`\n`],
    ["a closed longer fence, in a list", (block) => `- An example:\n\n  \`\`\`\`\n${behind(block, "  ")}  \`\`\`\`\n`],
    ["a closed longer fence that shows HTML", (block) => `<details>\n\n\`\`\`\`html\n<details>\n</details>\n\n${block}\`\`\`\`\n</details>\n`],
    ["a closed longer fence, below a `<details>`", (block) => `<details>\n\`\`\`\`markdown\nAn example:\n\n${block}\`\`\`\`\n</details>\n`],
    ["a closed longer fence of the block's own word", (block) => `\`\`\`\`aicd\n${block}\`\`\`\`\n`],
    ["a closed fence of the other character", (block) => `~~~\n${block}~~~\n`],
    ["a closed fence of the other character, in a list", (block) => `- ~~~\n${behind(block, "  ")}  ~~~\n`],
    ["a closed fence of the other character, below a `<details>`", (block) => `<details>\n~~~\n${block}~~~\n</details>\n`],
  ])("that %s quotes is no question, no action and no failure (S3)", (_what, place) => at(place, "nothing"));

  it("is none that a sentence names, or shows inside a line (S4)", () => {
    expect(read("I would ask with an `asks:` block, opened by ```aicd as the rule says.\n\nasks: Which store?\ngrounds: None.\n")).toEqual(NOTHING);
  });

  it("is none where it is a form, each value a placeholder, wherever it stands, and is one as soon as a value says something beside its placeholders", () => {
    const form = askBlock({ asks: "<the question>", grounds: "<why you cannot answer it>", options: [["<a label>", "<what it implies>"]], default: "<a label>" });
    const act = leavesBlock("<what the action is>", "<the command, as `make`, or the instructions>", "<why>.");
    for (const each of [form, act]) for (const answer of [each, behind(each, "- ", "  "), `<pre>\n${each}</pre>\n`]) expect(read(answer), answer).toEqual(NOTHING);
    // A pass that repeats the form its prompt shows beside its close closes the one finding.
    const closes = (["finding", "comment"] as const).map((item) => closesForm(item, "`fixed <commit>`, `rejected` or `deferred <home>`").join("\n"));
    const findings = [{ number: 1, close: null }];
    for (const each of closes) expect(closesOf(`${each}\n\n${closesBlock(1, "rejected")}`, findings).map(({ finding }) => finding)).toEqual([1]);

    const lines = (block: string): string[] => block.split("\n").slice(1, -2);
    expect(isForm(lines(form))).toBe(true);
    for (const said of ["asks: Which store, <a> or <b>?", "asks: <b>Which store?</b>", "asks: <Button> has no label", "asks: < 5 or > 5", "asks:", "asks: ", "", "Asks: <the question>"]) expect(isForm([said, ...lines(form).slice(1)]), said).toBe(false);
    expect(isForm([])).toBe(false);
    for (const said of ["<b>Which store?</b>", "<Button> has no label: which?"]) expect(asksOf(askBlock({ asks: said, grounds: "<the frame>" })).map(({ asks }) => asks)).toEqual([said]);
  });

  it("is given with its opener's line in the answer and its own lines, whatever its kind, below empty lines and text that is read again", () => {
    const answer = `# The build\n\n\n\n- \`\`\`\`text\n  node\n\n\n  > ~~~aicd\n  > step: 1\n  > ~~~\n\n- <!-- the log\n  \`\`\`aicd\n  step: 2\n  \`\`\`\n\nIt runs a --> b.\n\n${ASK}`;
    expect(answerBlocks(answer)).toEqual([
      { line: 9, lines: ["step: 1"] },
      { line: 14, lines: ["step: 2"] },
      { line: 20, lines: ASK.split("\n").slice(1, -2) },
    ]);
  });
});
