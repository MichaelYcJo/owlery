// layer: logic
// What a carry of a reversed decision to an issue decides from what it read
// (`src/daemon/decision-carry.ts`, issue #139), or of one whose reversal the
// fix pass did not carry out (#2048): the draft of the issue, with
// every text of the record kept inside a fence or a code span, and what blocks
// a carry. The reads and the commit in a checkout, with its subject, stand in `decision-carry-checkout.test.ts`.
import { describe, expect, it } from "vitest";
import { CARRY_MOVED_SAYS, carryDraft, whyNotHere, whyNotThis } from "../src/daemon/decision-carry";
import { type DecisionBlock, decisionLines, readDecisionRecord } from "../src/daemon/decision-record-text";
import { gfmLines, walk } from "../src/daemon/markdown-walk";
import { NO_BRANCH_SAYS } from "../src/daemon/settle-removal";
import { asCode } from "../src/shared/code-span";
import { returnedGrounds } from "../src/shared/returned-step";

const F = "```";
const PATH = "agentory/threads/3-y/decisions.md";
const COMMIT = "c".repeat(40);
const REVERSED = ["decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "by: orchestrator", "state: reversed", "reversal: Frame it first."];

/** The draft of decision 1 of a record that holds a block of those lines. */
function drafted(lines: string[], path = PATH): { title: string; body: string } {
  const text = ["# Decisions", "", `${F}aicd`, ...lines, F, ""].join("\n");
  const [decision] = readDecisionRecord(text).decisions;
  if (decision === undefined) throw new Error("the record holds no decision the reader reads");
  return carryDraft({ path, commit: COMMIT, decision, lines: decisionLines(text, 1) });
}

/** A body's lines that stand in no fence, and the text of each fence, as GitHub's Markdown reads them. */
function read(body: string): { outside: string[]; fences: string[] } {
  const lines = gfmLines(body);
  const walked = walk(lines);
  expect(walked.unclosed).toEqual([]);
  const outside: string[] = [];
  const fences: string[][] = [];
  for (const [index, line] of lines.entries()) {
    if (walked.opens.has(index)) fences.push([]);
    else if (walked.kinds[index] === "fence") fences.at(-1)?.push(line);
    else outside.push(line);
  }
  // The last line of a fence is its closer.
  return { outside, fences: fences.map((fence) => fence.slice(0, -1).join("\n")) };
}

describe("the draft of a carry's issue", () => {
  it("holds what was decided, its grounds, who decided, the reversal, the record's path with the commit, and the block's lines as the record holds them (A2)", () => {
    const { title, body } = drafted(REVERSED);
    expect(title).toBe("Take in the reversal of decision 1: `Frame it first.`");
    const { outside, fences } = read(body);
    expect(outside.filter((line) => line.startsWith("#"))).toEqual(["## What was decided", "## Its grounds", "## Who decided", "## The person's reversal", "## Where the record stands", "## The block as the record holds it"]);
    expect(fences).toEqual(["No framer.", "The change reaches no protocol.", "orchestrator", "Frame it first.", `${PATH}\ncommit ${COMMIT}`, [`${F}aicd`, ...REVERSED, F].join("\n")]);
  });

  it("names nobody who decided where the record names none (A2)", () => {
    const { outside, fences } = read(drafted(REVERSED.filter((line) => !line.startsWith("by:"))).body);
    expect([outside.includes("## Who decided"), fences.length]).toEqual([false, 5]);
  });

  it("lets no mention, reference or markup of the record out of its fence, for texts that hold long runs of backticks and a path that holds a line break (A2)", () => {
    const run = "`".repeat(12);
    const hostile = [`decision: 1 route`, `decided: ${run} @name #12 <!-- <b>`, `grounds: ${run}`, `by: \`@name\` ~~~~`, "state: reversed", `reversal: ${F} @name closes #12 [x](https://example.com)`];
    const path = `agentory/threads/3-y\n\n${F}\n@name #12/decisions.md`;
    const plain = read(drafted(REVERSED).body);
    const { title, body } = drafted(hostile, path);
    const { outside, fences } = read(body);
    // What stands outside every fence is Owlery's own text, the same for every record.
    expect(outside).toEqual(plain.outside);
    expect(outside.join("\n")).not.toMatch(/@|#\d|`|</u);
    expect(fences).toEqual([`${run} @name #12 <!-- <b>`, run, "`@name` ~~~~", `${F} @name closes #12 [x](https://example.com)`, `${path}\ncommit ${COMMIT}`, [`${F}aicd`, ...hostile, F].join("\n")]);
    expect(title).toBe("Take in the reversal of decision 1: ```` ``` @name closes #12 [x](https://example.com) ````");
  });

  it("cuts a long reversal in the title before its code span closes, inside the 256 characters GitHub takes, and keeps it whole in the body", () => {
    const long = `${"글😀".repeat(40)}end`;
    const { title, body } = drafted([...REVERSED.slice(0, -1), `reversal: ${long}`]);
    expect(title).toBe(`Take in the reversal of decision 1: ${asCode(`${"글😀".repeat(29)}글…`)}`);
    expect(read(body).fences[3]).toBe(long);
    expect(drafted([...REVERSED.slice(0, -1), `reversal: ${"`".repeat(300)}`]).title.length).toBeLessThan(256);
  });

  it("holds why the fix pass did not carry a reversal out, where it said so, and says that no fix pass answered one that still waits (#2048 S9)", () => {
    const returned = [...REVERSED.slice(0, 4), "state: returned", "reversal: Frame it first.", "answer: The framer is not installed."];
    const [first, again] = [read(drafted(REVERSED).body), read(drafted(returned).body)];
    expect(first.outside[0]).toContain("without asking them, and no fix pass of the work item answered the reversal. ");
    expect(again.outside[0]).toBe(first.outside[0]?.replace("no fix pass of the work item answered the reversal", "the fix pass that got the reversal did not carry it out"));
    expect(again.outside.filter((line) => line.startsWith("#"))).toEqual(["## What was decided", "## Its grounds", "## Who decided", "## The person's reversal", "## Why it was not carried out", "## Where the record stands", "## The block as the record holds it"]);
    expect(again.fences.slice(3, 5)).toEqual(["Frame it first.", "The framer is not installed."]);
    expect(drafted(returned).title).toBe(drafted(REVERSED).title);
  });

  it("drafts nothing from a decision that is not reversed", () => {
    expect(drafted([...REVERSED.slice(0, 4), "state: decided"])).toEqual({ title: "", body: "" });
  });
});

describe("what blocks a carry", () => {
  const stands = { commit: COMMIT, branch: "main", under: null };
  const decision = (state: DecisionBlock["state"]): Pick<DecisionBlock, "id" | "state"> => ({ id: 1, state });

  it("is another commit than the draft's, what is under way and a checkout on no branch, in that order, and nothing where none holds (A5)", () => {
    expect([whyNotHere(stands, null), whyNotHere(stands, COMMIT)]).toEqual([null, null]);
    expect(whyNotHere({ commit: "d".repeat(40), branch: null, under: "a rebase" }, COMMIT)).toBe(CARRY_MOVED_SAYS);
    expect(whyNotHere({ commit: COMMIT, branch: null, under: "a rebase" }, COMMIT)).toBe("A rebase is under way in this checkout, so nothing can be committed on its branch. Finish it or abort it, and open this again.");
    expect(whyNotHere({ ...stands, branch: null }, null)).toBe(NO_BRANCH_SAYS);
  });

  it("is a work item's worktree on another branch than the one the commit lands on, after what is under way, and nothing where it stands on that one (S5 of #1842)", () => {
    expect(whyNotHere(stands, COMMIT, "main")).toBeNull();
    expect(whyNotHere(stands, null, "owlery/work")).toBe("The worktree stands on the branch main, and the commit of this carry lands on the work item's branch, owlery/work. Check that branch out there and open this again.");
    expect(whyNotHere({ ...stands, under: "a rebase" }, null, "owlery/work")).toMatch(/^A rebase is under way/u);
  });

  it("is a record that differs from the commit and each state but reversed, and returned once its step is taken, each named (A5, #2048 S10)", () => {
    const reversed = decision({ is: "reversed", message: "Frame it." });
    expect(whyNotThis(PATH, false, reversed, [])).toBeNull();
    const returned = decision({ is: "returned", message: "Frame it.", why: "No framer stands here." });
    const step = (state: "left" | "taken") => [{ id: 2, grounds: returnedGrounds(1, "No framer stands here."), state }];
    expect(whyNotThis(PATH, false, returned, step("left"))).toBeNull();
    expect(whyNotThis(PATH, false, returned, step("taken"))).toBe(`Decision 1 of ${PATH} was reversed, and its step is marked taken, so nothing is left to carry to an issue.`);
    expect(whyNotThis(PATH, true, reversed, [])).toBe(`Git lists ${PATH} as staged, changed or not tracked, and Owlery carries the decision as the commit holds it. Commit the file or put it back as the commit has it, and open this again.`);
    const states: [DecisionBlock["state"], string][] = [
      [{ is: "decided" }, "not reversed"],
      [{ is: "applied", message: "Frame it.", commit: "0123abc" }, "applied in 0123abc already"],
      [{ is: "carried", message: "Frame it.", home: "#5" }, "carried to #5 already"],
    ];
    for (const [state, says] of states) expect(whyNotThis(PATH, false, decision(state), [])).toBe(`Decision 1 of ${PATH} is ${says}, and only a reversed decision is carried to an issue.`);
  });
});
