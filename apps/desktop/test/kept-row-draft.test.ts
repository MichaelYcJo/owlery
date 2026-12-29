// layer: logic
// The draft of the issue that a row keeping a work item's directory is carried
// to at a settle (`src/daemon/kept-row-draft.ts`, issue #2023's
// `frame/design.md` S13, S14 and S16): the title and the body of a question, a
// stage's question, a row of the closing memo and the plan's open phases, with
// every text of the record kept inside a fence or a code span. The draft of a
// decision is `decision-carry.test.ts`'s, and the read of the checkout
// `kept-row-act.test.ts`'s.
import { describe, expect, it } from "vitest";
import { rowDraft } from "../src/daemon/kept-row-draft";
import { gfmLines, walk } from "../src/daemon/markdown-walk";
import type { CarriedRow } from "../src/shared/protocol-settle";
import { planOf } from "./part-records";

const F = "```";
const COMMIT = "c".repeat(40);
const DIRECTORY = "agentory/threads/3-y";
const block = (...lines: string[]): string => ["# A record", "", `${F}aicd`, ...lines, F, ""].join("\n");
const QUESTION = ["question: 5", "asks: May the run push?", "grounds: No document grants it.", "option: `Yes` It pushes.", "state: open"];
const ASK = ["ask: 6", "asks: Which store?", "grounds: The frame names none.", "by: crafter", "at: build 2"];
const MEMO = ["unverified: 2", "item: The export to CSV.", "answerer: a later part", "state: open"];

/** The title of a row's draft, the lines of its body that stand in no fence, and the text of each fence, as GitHub's Markdown reads them. */
function drafted(row: CarriedRow, text: string, path = `${DIRECTORY}/decisions.md`): { title: string; outside: string[]; fences: string[] } {
  const { title, body } = rowDraft({ path, commit: COMMIT, row, text });
  const lines = gfmLines(body);
  const { opens, kinds, unclosed } = walk(lines);
  expect(unclosed).toEqual([]);
  const outside: string[] = [];
  const fences: string[][] = [];
  for (const [index, line] of lines.entries()) {
    if (opens.has(index)) fences.push([]);
    else if (kinds[index] === "fence") fences.at(-1)?.push(line);
    else outside.push(line);
  }
  // The last line of a fence is its closer.
  return { title, outside, fences: fences.map((fence) => fence.slice(0, -1).join("\n")) };
}
const headings = (outside: string[]): string[] => outside.filter((line) => line.startsWith("#"));
const WHERE = `${DIRECTORY}/decisions.md\ncommit ${COMMIT}`;

describe("the draft of a row's issue", () => {
  it("holds what a question asks, its grounds, where the record stands and its block, and says of a stage's question that nothing ruled on it (S13)", () => {
    const question = drafted({ is: "question", id: 5 }, block(...QUESTION));
    expect(question.title).toBe("Answer question 5 of a work item: `May the run push?`");
    expect(headings(question.outside)).toEqual(["## What is asked", "## Its grounds", "## Where the record stands", "## The block as the record holds it"]);
    expect(question.fences).toEqual(["May the run push?", "No document grants it.", WHERE, [`${F}aicd`, ...QUESTION, F].join("\n")]);
    expect(question.outside[0]).toBe("A work item left this question open. A person carried it here at a settle of the records. This issue holds it from here on, since a later settle can remove the work item's directory. Each text below is the record's own.");
    const ask = drafted({ is: "ask", id: 6 }, block(...ASK));
    expect(ask.title).toBe("Answer question 6 of a work item: `Which store?`");
    expect(ask.outside[0]).toMatch(/^A stage of a work item asked this question, and nothing ruled on it\. /u);
    expect(ask.fences).toEqual(["Which store?", "The frame names none.", WHERE, [`${F}aicd`, ...ASK, F].join("\n")]);
  });

  it("holds what a row of the closing memo names and who can answer it (S13)", () => {
    const { title, outside, fences } = drafted({ is: "memo", id: 2 }, block(...MEMO));
    expect(title).toBe("Take up row 2 of a work item's closing memo: `The export to CSV.`");
    expect(headings(outside)).toEqual(["## What the row names", "## Who can answer it", "## Where the record stands", "## The block as the closing memo holds it"]);
    expect(fences).toEqual(["The export to CSV.", "a later part", WHERE, [`${F}aicd`, ...MEMO, F].join("\n")]);
  });

  it("names each open phase of the plan and holds its row under the table's head, and no closed one (S14)", () => {
    const plan = planOf("831c70062", "", "in progress");
    const { title, outside, fences } = drafted({ is: "plan" }, plan);
    expect(title).toBe("Build the phases a work item left open: `2, 3`");
    expect(headings(outside)).toEqual(["## Where the record stands", "## The open phases as the plan holds them"]);
    const lines = plan.split("\n");
    expect(fences[1]).toBe([lines[4], lines[5], lines[7], lines[8]].join("\n"));
    const one = drafted({ is: "plan" }, planOf("831c70062", ""));
    expect([one.title, headings(one.outside)[1]]).toEqual(["Build the phase a work item left open: `2`", "## The open phase as the plan holds it"]);
  });

  it("lets no mention, reference or markup of the record out of its fence, and cuts a long title inside its code span (S16)", () => {
    const run = "`".repeat(12);
    const hostile = `${run} @name closes #12 <!-- <b> ${"x".repeat(80)}`;
    const cases: [CarriedRow, string, string][] = [
      [{ is: "question", id: 5 }, block("question: 5", `asks: ${hostile}`, `grounds: ${F}`, "state: open"), block(...QUESTION)],
      [{ is: "ask", id: 6 }, block("ask: 6", `asks: ${hostile}`, `grounds: ${F}`, "by: crafter", "at: build 2"), block(...ASK)],
      [{ is: "memo", id: 2 }, block("unverified: 2", `item: ${hostile}`, `answerer: ${F} @name`, "state: open"), block(...MEMO)],
      [{ is: "plan" }, planOf("done", "").replace("| 2 |", `| ${hostile} |`), planOf("done", "")],
    ];
    for (const [row, text, plain] of cases) {
      const held = drafted(row, text, `${DIRECTORY}\n${F}\n@name #12/x.md`);
      expect(held.outside).toEqual(drafted(row, plain).outside);
      const named = held.title.slice(held.title.indexOf(": ") + 2);
      expect(named, row.is).toMatch(/^(`{13}) ?`{12} @name closes #12 <!-- <b> x+… ?\1$/u);
    }
  });

  it("throws where the text holds no such row that is open", () => {
    for (const [row, text] of [
      [{ is: "question", id: 6 }, block(...QUESTION)],
      [{ is: "memo", id: 1 }, block(...MEMO)],
      [{ is: "memo", id: 2 }, "no block"],
      [{ is: "plan" }, planOf("done", "done")],
    ] as [CarriedRow, string][]) {
      expect(() => rowDraft({ path: "p", commit: COMMIT, row, text }), JSON.stringify(row)).toThrow("p holds no such row.");
    }
  });
});
