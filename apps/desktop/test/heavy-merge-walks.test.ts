// layer: daemon
// The rows of the table of `frame/design.md` S31 of #548's work item where the
// head holds a decision and the worktree does not show it, each walked by the
// hold's own words until the merge goes out or the words' own end is reached
// (round 2). The other rows stand in `heavy-merge-mended.test.ts`, since the two
// take longer than one file may.
import { renameSync } from "node:fs";
import { describe, it } from "vitest";
import { STATES, UNREAD_1, walked, committed, unplaced } from "./heavy-merge-cases";

describe("a delegated merge held on what the head's record holds (#548, round 2)", () => {
  walked([
  ...STATES.map(([state, change, { held }]) => ({ head: "the decision", state, change, holds: [held, () => UNREAD_1], ends: "merged" as const })),
    { head: "the decision", state: "holds it reworded, and is committed", change: STATES[4]![1], holds: [STATES[4]![2].held], ends: "lapsed", commits: true },
    { head: "the decision", state: "stands in a folder of another name", change: ({ folder }) => renameSync(folder, `${folder}-again`), holds: [(w) => `${UNREAD_1} ${unplaced(w, "", true)}`], ends: "merged" },
  ]);
});
