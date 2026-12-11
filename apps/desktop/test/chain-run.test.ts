// layer: process
// The bound the wait of `chain-run.ts#standing` takes for the `ready` of the
// daemon it starts: the one its caller names (issues #970 and #977). The
// daemon never says `ready` to the client, so the wait runs to its bound, a
// short one the case waits out on the real clock. The bounds of the client's
// other waits, which start no process, are `chain-run-bounds.test.ts`'s.
import { afterEach, describe, expect, it } from "vitest";
import { stageWorld, standing } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { recordReading } from "./recorded-times";
import { STATE_MS } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The bound where a case names none. */
const DEFAULT_MS = STATE_MS;

/** A bound short enough to wait out on the real clock, for `standing`'s wait for `ready`. */
const SHORT_MS = 500;

/** The work item `Waiting work` as `standing` builds it, built once for the file, so the wait the case measures holds no build. */
const waitingWork = world(() => stageWorld("built", ["Waiting work"]));

describe("the bound of each wait of the chain client", () => {
  // The case's limit, `state-bound.mjs#CASE_MS`, stands past `STATE_MS`, so a `standing` that drops the bound it is given fails at the measure and not at the limit.
  it("waits the bound the case names for the `ready` of the daemon `standing` starts", async () => {
    // The daemon takes another token than the client gives, so it never says `ready` to it, and the wait ends at the bound the case names. A wait that dropped that bound would end at the bound where it names none, which the reading stays under.
    const from = performance.now();
    await expect(standing(cleanups, ["Waiting work"], { world: waitingWork, token: "o".repeat(64), readyMs: SHORT_MS })).rejects.toThrow("timed out");
    const took = performance.now() - from;
    recordReading("the milliseconds standing waited for a ready that never came, under the bound the case names", took);
    expect(took).toBeGreaterThanOrEqual(SHORT_MS);
    expect(took).toBeLessThan(DEFAULT_MS);
  });
});
