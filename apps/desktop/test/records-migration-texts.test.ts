// layer: logic
// The rewrites of the move of a repository's work records from the earlier
// form to IADD's (`src/daemon/records-migration.ts`): the inspection's record
// from the guarantee, the decisions, the refused calls and the root's
// README.md, each from its text. `records-migration.test.ts` holds the plan and
// the commit of the move, in a temporary repository.
import { describe, expect, it } from "vitest";
import { EARLIER_MARKER, decisionsMoved, inspectionFromGuarantee, readmeMoved, refusalsMoved } from "../src/daemon/records-migration";
import { MARKER } from "../src/shared/protocol-repository";

const F = "```";
const A = "a".repeat(40);

/** A guarantee as the earlier form wrote it: a run the owl chain sealed, with every line it wrote, and a run a person's hand withheld, with no `rules:` line. */
const GUARANTEE = [
  "# Guarantee: 1-x",
  "",
  "## Run 1",
  "",
  `${F}seal`,
  `target: ${A} against main`,
  "Verdict: withheld reason: the broad gate names no test",
  "```",
  "",
  "## Run 2",
  "",
  `${F}seal`,
  `target: ${A} against main`,
  "Verdict: sealed",
  "built-by: the session, s-1",
  "judged-by: s-2",
  "model: opus",
  "rules: owlery 0.1.0",
  F,
  "",
].join("\n");

/** The same guarantee in IADD's form. */
const INSPECTION = [
  "# Inspection: 1-x",
  "",
  "## Run 1",
  "",
  `${F}iadd`,
  `target: ${A} against main`,
  "Verdict: withheld reason: the broad gate names no test",
  "```",
  "",
  "## Run 2",
  "",
  `${F}iadd`,
  `target: ${A} against main`,
  "Verdict: cleared",
  "built-by: the session, s-1",
  "inspected-by: s-2",
  "model: opus",
  "rules: owlery 0.1.0",
  "workflow: owl-chain",
  "inspector: owl-chain",
  F,
  "",
].join("\n");

const DECISIONS = [
  "# Decisions and questions: 1-x",
  "",
  `${F}seal`,
  "decision: 1 route",
  "decided: No framer.",
  "grounds: The change is small.",
  "by: orchestrator",
  "state: decided",
  F,
  "",
  `${F}seal`,
  "question: 2",
  "asks: Which base?",
  "grounds: No document names it.",
  "by: sealer",
  "state: open",
  F,
  "",
].join("\n");

const REFUSALS = ["# Refused calls: 1-x", "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|", "| seal 2 | sealer | Write | writes a file | no-write |", "| round 1 | proofer | Bash | runs a command | no-write |", ""].join("\n");
const README = `${EARLIER_MARKER}\n\nThe plugin keeps its records here.\n`;

describe("the move of the records from the earlier form", () => {
  it("rewrites the inspection's record, the decisions and the refused calls, and moves an opener of the earlier form alone where it opens a fence, keeping each line's own end", () => {
    expect(inspectionFromGuarantee(GUARANTEE)).toBe(INSPECTION);
    // A file of Windows keeps its carriage returns, the two lines it gains among them.
    expect(inspectionFromGuarantee(GUARANTEE.replaceAll("\n", "\r\n"))).toBe(INSPECTION.replaceAll("\n", "\r\n"));
    expect(decisionsMoved(DECISIONS)).toBe(DECISIONS.replaceAll(`${F}seal`, `${F}iadd`).replace("by: sealer", "by: inspector"));
    expect(refusalsMoved(REFUSALS)).toBe(REFUSALS.replace("| seal 2 | sealer |", "| inspection 2 | inspector |"));
    // A cell of another width keeps its spaces, a row of other cells is not read, and a word that is not the whole cell stays.
    expect(refusalsMoved("|  seal 12  |sealer| x | y | z |\n| seal 1 | sealer |\n| sealed 1 | the sealer | x | y | z |\n")).toBe("|  inspection 12  |inspector| x | y | z |\n| seal 1 | sealer |\n| sealed 1 | the sealer | x | y | z |\n");
    expect(readmeMoved(README)).toBe(`${MARKER}\n\nThe plugin keeps its records here.\n`);
    // An opener inside another fence, and a fence with more after `seal`, are no block of the earlier form and stay.
    const nested = ["# Guarantee: 1-x", "", "````md", `${F}seal`, "Verdict: sealed", F, "````", "", `${F}seal decision`, "x", F, ""].join("\n");
    expect(inspectionFromGuarantee(nested)).toBe(nested.replace("# Guarantee: ", "# Inspection: "));
  });
});
