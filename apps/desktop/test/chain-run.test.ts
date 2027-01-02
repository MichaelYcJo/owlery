// layer: process
// The bound the wait of `chain-run.ts#standing` takes for the `ready` of the
// daemon it starts: the one its caller names (issues #970 and #977). The
// daemon never says `ready` to the client, so the wait runs to its bound, a
// short one the case waits out on the real clock. The bounds of the client's
// other waits, which start no process, are `chain-run-bounds.test.ts`'s. And
// the route a world is built with: the commit of its routing is the one a
// chain's start makes, read beside `stages-before-build.ts`'s own.
import { afterEach, describe, expect, it } from "vitest";
import { declaredDirectory } from "../src/daemon/stages-before-build";
import { REVIEW_ALONE } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, NOW, commitsAfterMain, status } from "./chain-work-item";
import { recordReading } from "./recorded-times";
import { branchOf, git } from "./repositories";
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

describe("the route a world of the chain is built with", () => {
  /** Two work items as `standing` builds them, and the same two built with the route, each built once for the group. */
  const TITLES = ["Cleared work", "Second work"];
  const plainWork = world(() => stageWorld("built", TITLES));
  const routedWork = world(() => stageWorld("built", TITLES, { route: REVIEW_ALONE }));

  it("stands in each work item's worktree in the commit a chain's start makes of it, of the same message and the same files, so a chain started there finds its directory and commits none; a case that takes a copy gives none, and a world whose work items have no branch takes none (H1 of #2073)", async () => {
    const [plain, routed] = [await plainWork.copy(cleanups), await routedWork.copy(cleanups)];
    for (const [index, item] of plain.workItems.entries()) {
      const { worktree } = routed.workItems[index]!;
      await declaredDirectory(item.worktree, branchOf(item), NOW, undefined, null, {}, REVIEW_ALONE);
      expect([commitsAfterMain(worktree), status(worktree)]).toEqual([commitsAfterMain(item.worktree), []]);
      expect(git(worktree, "rev-parse", "HEAD^{tree}")).toBe(git(item.worktree, "rev-parse", "HEAD^{tree}"));
      const at = git(worktree, "rev-parse", "HEAD");
      await declaredDirectory(worktree, branchOf(item), NOW);
      expect(git(worktree, "rev-parse", "HEAD")).toBe(at);
    }
    await expect(standing(cleanups, TITLES, { world: routedWork, route: REVIEW_ALONE })).rejects.toThrow("A case that takes a copy of a world gives none of the world's build, and this one gives route.");
    await expect(stageWorld("built", TITLES, { branchless: true, route: REVIEW_ALONE })).rejects.toThrow("A routing names its work item's branch, and a world with `branchless` has none.");
  });
});
