// layer: logic
// Whether the chain's next start still has the records of a work item to look
// at (`src/daemon/session-left.ts#recordsLeft`, #2037), as the newest stage of
// its chain left them. The words and the changes of the route that wait for it
// are `chain-session-away.test.ts`'s, over a daemon, and a merge's wait
// `cut-stage-files.test.ts`'s. The case gives the function a work item's
// fields and starts no command.
import { describe, expect, it } from "vitest";
import { recordsLeft } from "../src/daemon/session-left";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";

describe("whether the chain's next start still has the records to look at (#2037)", () => {
  const chain = (...stages: Partial<ChainStage>[]): Chain => ({ stages }) as Chain;

  it("is so where the newest stage says it, and not for an older stage, with no chain, nor once the pull request merged, after which no chain starts", () => {
    const left = chain({}, { recordsLeft: true });
    expect([recordsLeft({ chain: left }), recordsLeft({ chain: left, pullRequest: { state: "open" } }), recordsLeft({ chain: left, pullRequest: { state: "closed" } })]).toEqual([true, true, true]);
    expect([recordsLeft({ chain: chain({ recordsLeft: true }, {}) }), recordsLeft({ chain: chain() }), recordsLeft({}), recordsLeft({ chain: left, pullRequest: { state: "merged" } })]).toEqual([false, false, false, false]);
  });
});
