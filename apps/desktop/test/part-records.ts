// The records of a work item that merges in parts, as the cases on what a
// settle keeps and judges write them (issue #2010, `plan-parts.test.ts`,
// `settle.test.ts`, `settle-removal.test.ts`,
// `release-settle-judgment-git.test.ts` and the two files of the daemon's
// settle): a plan whose phases stand open or closed, a closing memo whose row
// names a later part, and the row each keeps its directory by. It imports
// nothing.

const F = "```";

/** A plan whose phases hold those Status cells, phase 1 first. */
export const planOf = (...statuses: string[]): string =>
  ["# Implementation Plan: x", "", "## Phases", "", "| Phase | Stands on | Delivers | Verified by | Status |", "|---|---|---|---|---|", ...statuses.map((status, at) => `| ${String(at + 1)} | nothing | *Scope* item ${String(at + 1)} | \`node --test\` | ${status} |`), "", "## Operational impact", "", "None.", ""].join("\n");

/** The row that keeps a directory whose plan leaves phase 2 open beside a closed one. */
export const PHASE_2_ROW = { line: null, why: "a part of the work item is still to merge: phase 2 of frame/plan.md is open; the directory goes once that phase's Status cell names its commit or `deferred #<issue>`", ends: { row: { is: "plan" }, does: ["carry"] } };

/** A closing memo whose one row names a later part of the work item, open or closed. */
export const partMemo = (state: "open" | "closed"): string =>
  ["# Closing memo: x", "", `${F}aicd`, "unverified: 1", "item: The window shows what the first part keeps.", "answerer: a later part: once the first one merged", `state: ${state}`, ...(state === "closed" ? ["closure: ran `node --test` at `0123abc`: the window shows it"] : []), F, ""].join("\n");

/** The row that open row keeps its directory by. */
export const PART_ROW = { line: null, why: "row 1 of gaps.md is open at line 3; item: The window shows what the first part keeps.; answerer: a later part: once the first one merged", ends: { row: { is: "memo", id: 1 }, does: ["answer", "carry"], asks: "The window shows what the first part keeps." } };
