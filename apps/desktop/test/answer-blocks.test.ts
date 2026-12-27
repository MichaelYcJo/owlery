// layer: logic
// The blocks a stage's answer hands over (`src/daemon/chain/answer-blocks.ts`),
// by the place each stands in: read wherever Markdown shows a fenced block,
// quoted by a comment that closes or a closed fence that holds the block, and
// no block in prose, each of which leaves the person nothing to be told of
// (`unread-blocks.test.ts` holds what is told). A form that Owlery's texts show
// (`src/daemon/chain/answer-forms.ts`), repeated as it stands, hands nothing
// over either. The two kinds whose loss nobody hears of, a question and an
// action, stand at each place, and one kind of the orchestrator's at one.
// What a block of each kind has to hold is `chain-answers.test.ts`'s, and the
// blocks of what a stage met outside its work item are
// `met-findings.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answerBlocks } from "../src/daemon/chain/answer-blocks";
import { FORMS, isForm } from "../src/daemon/chain/answer-forms";
import { asksOf, blocksOf, closesOf, leftStepsOf } from "../src/daemon/chain/answers";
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

/** Blocks that never close, each opened by a run one shorter than the last or of the other character. */
const NESTED = Array.from({ length: 97 }, (_, at) => ["`", "~"].map((mark) => `${mark.repeat(100 - at)}aicd\nseverity: must\n`).join("")).join("");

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
    ["blocks that never close, each in a longer one, and then text", (block) => `${NESTED}${"a\n".repeat(50_000)}\n${block}`],
    ["the same in a list", (block) => `- The blocks:\n${behind(`${NESTED}${"a\n".repeat(50_000)}\n${block}`, "  ")}`],
    ["comments that never close", (block) => `${"<!-- a\n".repeat(50_000)}${block}`],
    ["lines of HTML that each leave a comment open", (block) => `${"<p><!-- a\n".repeat(50_000)}${block}`],
  ])("is read below a long text of %s (S2, S10)", (_what, place) => expect(read(place(ASK))).toEqual(read(ASK)));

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

  it.each<Place>([
    ["behind three backticks", (block) => `\`\`\`aicd\ndecision: 3 chosen\ngrounds: None.\n\n${block}`],
    ["behind a longer run", (block) => `\`\`\`\`\`\`aicd\ndecision: 3 chosen\n${block}`],
    ["behind tildes", (block) => `~~~aicd\ndecision: 3 chosen\n\n${block}`],
    ["behind three backticks, itself below another", (block) => `\`\`\`aicd\ndecision: 3 chosen\n\`\`\`aicd\nseverity: must\n${block}`],
    ["behind a shorter run than the block's own", (block) => `\`\`\`aicd\ndecision: 3 chosen\n${block.replaceAll("```", "`````")}`],
    ["in a list", (block) => `- \`\`\`aicd\n  decision: 3 chosen\n${behind(block, "  ")}`],
    ["behind a longer run in a list", (block) => `- An example:\n\n  \`\`\`\`aicd\n  decision: 3 chosen\n\n${behind(block, "  ")}\nThat is all.\n`],
    ["behind tildes in a quote", (block) => `> ~~~aicd\n> decision: 3 chosen\n${behind(block, "> ")}`],
  ])("is read below a block of another kind that never closes, %s, which ends above it (S2)", (_where, place) => at(place, "read"));

  it("that never closes hands over the lines above the next block's opener, and each of the two is read", () => {
    for (const between of ["", "\n", "\n\n"]) {
      const { asks, leaves, unread } = read(`${open(ASK)}${between}${LEAVES}`);
      expect([asks, leaves, unread], JSON.stringify(between)).toEqual([read(ASK).asks, read(LEAVES).leaves, []]);
      expect(answerBlocks(`- ${behind(open(ASK), "", "  ")}${between}${behind(LEAVES, "  ")}`).map(({ lines }) => lines)).toEqual([ASK, LEAVES].map((block) => block.split("\n").slice(1, -2)));
    }
    // The opener of another alone, right above a block, holds nothing of its own.
    for (const mark of ["", "- "]) at((block) => `${mark}\`\`\`aicd\n${block}`, "read");
  });

  it("is none where it is a form Owlery's texts show, repeated as it stands or cut short, wherever it stands", () => {
    for (const form of FORMS) {
      for (const lines of [form, form.slice(0, 1), form.slice(0, 2), form.toSpliced(1, 0, " ")]) {
        const block = `\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`;
        for (const answer of [block, behind(block, "- ", "  "), `<pre>\n${block}</pre>\n`, open(block)]) {
          expect(read(answer), answer).toEqual(NOTHING);
          // A pass that repeats the form its prompt shows beside its close closes the one finding.
          expect(closesOf(`${answer}\n${closesBlock(1, "rejected")}`, [{ number: 1, close: null }]).map(({ finding }) => finding), answer).toEqual([1]);
        }
      }
    }
    expect([isForm([]), isForm([""]), isForm(["asks: <the question>"])]).toEqual([false, false, false]);
  });

  it("is read with its marks where an agent filled a form in between them, or filled in one line of it", () => {
    const [act] = FORMS;
    expect(leftStepsOf(leavesBlock("<Deploy the site to production.>", "<Run `make deploy` after the merge.>", "<A deployment leaves the machine.>")).steps).toEqual([{ does: "<Deploy the site to production.>", how: "<Run `make deploy` after the merge.>", grounds: "<A deployment leaves the machine.>" }]);
    expect(leftStepsOf(`\`\`\`aicd\n${act?.with(1, "how: <Run `make deploy` after the merge.>").join("\n")}\n\`\`\`\n`).steps.map(({ how }) => how)).toEqual(["<Run `make deploy` after the merge.>"]);
    for (const asks of ["<보관함을 어느 저장소에 둘까요?>", "<details>, <dialog>", "<b>Which store?</b>", "<the question>"]) expect(asksOf(askBlock({ asks, grounds: "<summary>" })), asks).toMatchObject([{ asks, grounds: "<summary>" }]);
    // One whose filled-in value its reader takes in no such marks is refused with its line.
    expect(() => closesOf(closesBlock(1, "rejected").replace("closes: 1", "closes: <1>"), [{ number: 1, close: null }])).toThrow(/line 2/u);
  });

  it("is refused with its line where a value or a label holds control characters alone, as where it holds nothing, so no write of the record of decisions meets it", () => {
    const refusal = (block: string): string => {
      const { refused } = leftStepsOf(block);
      if (refused !== null) return refused.message;
      try {
        asksOf(block);
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
      return "read";
    };
    const blocks: [ofValue: (value: string) => string, line: number][] = [
      [(value) => leavesBlock(value, "`make`", "It leaves the machine."), 2],
      [(value) => leavesBlock("Publish the page.", value, "It leaves the machine."), 3],
      [(value) => leavesBlock("Publish the page.", "`make`", value), 4],
      [(value) => askBlock({ asks: value, grounds: "None." }), 2],
      [(value) => askBlock({ asks: "Which store?", grounds: value }), 3],
      [(value) => askBlock({ asks: "Which store?", grounds: "None.", options: [[value, "It is in use."]] }), 4],
    ];
    for (const [of, line] of blocks) {
      const empty = refusal(of(""));
      expect(empty).toContain(`line ${String(line)} of `);
      for (const value of ["\0", "\u001b[31m\u001b[0m", "\u0007 \u009b", "\ufeff"]) expect(refusal(of(value)), JSON.stringify(value)).toBe(empty);
      // One that says something beside them is read.
      expect(refusal(of("\0Which?"))).toBe("read");
    }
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
