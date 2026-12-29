// layer: daemon
// What the daemon's chain does with a fix pass's word on a decision the
// person reversed (#2048): a reversal the first pass on a round's record asks
// a question over waits for the pass after the ruling, whose prompt names it
// again, and one that pass says nothing of goes back to the person, in the
// record and in the window. What an answer's blocks say stands in
// `reversal-answers.test.ts`, their commit in `build-stages.test.ts`, and a
// reversal a pass carried out in `chain-judgments.test.ts`. Every session runs
// on the fake adapter, and no case starts an agent.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { UNSAID } from "../src/daemon/chain/reversal-answers";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { askBlock, clean, givenReversals, noted, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, commitsAfterMain, status } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const settledWork = world(() => stageWorld("settled"));
const DECISIONS = `${DIRECTORY}/decisions.md`;

describe("a reversal a fix pass of the daemon's chain does not answer (#2048 S4)", () => {
  it("stays reversed where the first pass asks a question, stands in the prompt of the pass after the ruling, and is returned with a step for the person where that pass says nothing of it", async () => {
    let passes = 0;
    const crafterSays = (): string => ((passes += 1) === 1 ? askBlock({ asks: "Which key signs?", grounds: "The message names none." }) : "The pass is done.");
    const { adapter, started } = noted(roles({ proofer: clean, crafter: () => undefined, crafterSays }));
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(d.decided(a.id, { kind: "default", says: "Leave the commits unsigned.", grounds: "None asks.", by: "orchestrator" })).toMatchObject({ id: 1 });
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Sign them with my key." });
    await c.message("done", (m) => m.requestId === 2);

    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(started.filter(({ role }) => role?.role === "crafter").map(({ prompt }) => givenReversals(prompt))).toEqual([[1], [1]]);

    const passed = git(a.worktree, "log", "--reverse", "--format=%H", "--grep=^chore: record the fix pass of round 1$").trim().split("\n");
    const states = passed.map((commit) => readDecisionRecord(git(a.worktree, "show", `${commit}:${DECISIONS}`)).decisions[0]?.state);
    expect(states).toEqual([{ is: "reversed", message: "Sign them with my key." }, { is: "returned", message: "Sign them with my key.", why: UNSAID }]);
    expect(commitsAfterMain(a.worktree).filter(({ subject }) => subject === "chore: record the fix pass of round 1").at(-1)?.paths).toEqual([DECISIONS]);
    const { steps } = readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"));
    expect(steps).toMatchObject([{ grounds: `On the reversal of decision 1: ${UNSAID}`, by: "owlery", state: "left" }]);
    expect(c.workItem(a.id)).toMatchObject({ decisions: [{ id: 1, state: "returned", reversal: "Sign them with my key.", why: UNSAID }, {}], steps: [{ does: steps[0]?.does, state: "left" }] });
    expect(status(a.worktree)).toEqual([]);
  });
});
