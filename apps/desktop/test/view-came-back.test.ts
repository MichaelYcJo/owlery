// layer: logic
// The words of what came back from a work item's pull request on its way
// back (`src/renderer/view/came-back.ts`, #72 H4, W6 and W7), from values:
// who or what came back, whether a lapse is the one the person's hand made,
// and whether a way back ended between two lists. The line's second row
// stands in `view-line.test.ts`, the notifications in
// `view-notifications.test.ts` and the summary in `view-summary.test.ts`.
import { describe, expect, it } from "vitest";
import { cameBackSays, clearedAgainSays, handMadeLapse, wayBackEnds, writerOf } from "../src/renderer/view/came-back";
import type { CameBackEvent } from "../src/shared/protocol-back-records";
import type { Inspection } from "../src/shared/protocol-chain";
import type { CameBack, WorkItem } from "../src/shared/protocol-work-item";

const AT = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
const OTHER = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const CHECK: CameBackEvent = { kind: "check", name: "records", batch: 1, close: "open" };
const LEE: CameBackEvent = { kind: "comment", name: "lee", batch: 1, close: "open" };
const GONE: CameBackEvent = { kind: "comment", name: null, batch: 2, close: "open" };
const back = (events: CameBackEvent[], cleared: string | null = null): CameBack => ({ events, cleared });
const lapsed: Inspection = { state: "lapsed", commit: OTHER, why: null };
const cleared: Inspection = { state: "cleared", commit: AT, why: null };

describe("the words of what came back", () => {
  it("names the first event by its check or its author, says it came back and counts how many more came, at a sentence's start and inside one", () => {
    expect(cameBackSays(back([CHECK]))).toBe("Check records came back");
    expect(cameBackSays(back([CHECK, LEE, GONE]))).toBe("Check records came back (and 2 more)");
    expect(cameBackSays(back([LEE, CHECK]))).toBe("lee's comment came back (and 1 more)");
    expect(cameBackSays(back([GONE]))).toBe("A deleted account's comment came back");
    expect(cameBackSays(back([GONE]), false)).toBe("a deleted account's comment came back");
    expect(cameBackSays(back([CHECK]), false)).toBe("check records came back");
    expect(clearedAgainSays(back([CHECK, LEE], AT))).toBe("Inspection cleared again after check records came back (and 1 more)");
    expect([writerOf("lee"), writerOf(null)]).toEqual(["lee", "A deleted account"]);
  });
});

describe("a lapse the person's hand made", () => {
  it("is a lapsed inspection with what came back standing and no cleared commit, and no other", () => {
    const rows: [Pick<WorkItem, "inspection" | "cameBack">, boolean][] = [
      [{ inspection: lapsed, cameBack: back([CHECK]) }, true],
      [{ inspection: lapsed, cameBack: null }, false],
      [{ inspection: lapsed }, false],
      [{ inspection: lapsed, cameBack: back([CHECK], AT) }, false],
      [{ inspection: cleared, cameBack: back([CHECK]) }, false],
      [{ inspection: null, cameBack: back([CHECK]) }, false],
    ];
    for (const [workItem, made] of rows) expect(handMadeLapse(workItem), JSON.stringify(workItem)).toBe(made);
  });
});

describe("a way back that ended between two lists", () => {
  it("ended where what came back names a cleared commit on a line of a cleared inspection or of a pull request whose checks passed, and did not in the earlier lists, or did at another commit", () => {
    const ends = { cameBack: back([CHECK], AT) };
    const runs = { inspection: cleared, cameBack: back([CHECK], AT) };
    expect(wayBackEnds(runs, "checks", ends, "cleared")).toBe(true);
    expect(wayBackEnds(runs, "stage", ends, "pull-request")).toBe(true);
    // A cleared line whose merge waits for a release ends it too, and the line that leaves the release's row for the inspection's own at the same commit does not end it again.
    expect(wayBackEnds(runs, "checks", ends, "release")).toBe(true);
    expect([wayBackEnds(runs, "release", ends, "cleared"), wayBackEnds(runs, "cleared", ends, "release")]).toEqual([false, false]);
    expect(wayBackEnds({ inspection: lapsed, cameBack: back([CHECK]) }, "lapsed", ends, "cleared")).toBe(true);
    expect(wayBackEnds({ inspection: cleared, cameBack: back([CHECK], OTHER) }, "cleared", ends, "cleared")).toBe(true);
    // Ended already at the same commit, not ended now, and not ended by what came back.
    expect(wayBackEnds(runs, "cleared", ends, "cleared")).toBe(false);
    expect(wayBackEnds(runs, "checks", ends, "check")).toBe(false);
    expect(wayBackEnds(runs, "checks", { cameBack: back([CHECK]) }, "cleared")).toBe(false);
    expect(wayBackEnds(runs, "checks", { cameBack: null }, "cleared")).toBe(false);
    expect(wayBackEnds(runs, "checks", ends, null)).toBe(false);
    // The earlier lists held no such work item, or held it with no reading of its branch.
    expect(wayBackEnds(undefined, null, ends, "cleared")).toBe(false);
    expect(wayBackEnds({ cameBack: undefined }, null, ends, "cleared")).toBe(false);
  });
});
