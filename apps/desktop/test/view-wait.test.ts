// layer: logic
// The wait of a work item's chain at its view's foot, apart from the page
// that draws it (`src/renderer/view/wait.ts`, #1248, scenarios S1, S10 and
// S12): when the place stands and what it shows, what a refused "Stop" leaves
// in it, and what the dialog of "Start without…" lists, says and sends as the
// daemon's lists change under it.
import { describe, expect, it } from "vitest";
import { chainSays } from "../src/renderer/view/facts";
import { newInspectionShown } from "../src/renderer/view/new-inspection";
import { type StopPress, WAIT_OVER_SAYS, type WithoutState, waitPlace, waitShown, withoutIssues, withoutReady, withoutSays, withoutState } from "../src/renderer/view/wait";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN, NOW } from "./view-fixtures";

const issue = (number: number) => ({ issue: number, says: `Owlery holds no work item for #${String(number)} on \`main\`` });
const SAYS = "The build waits for the work it is built after.";
const item = (chain: Partial<Chain>): WorkItem => ({ ...LOGIN, chain: { state: "rested", says: SAYS, stages: [], since: NOW, ...chain } });
/** A work item whose build waits for the issues given. */
const waits = (...issues: number[]): WorkItem => item({ waits: "prerequisites", waitsFor: issues.map(issue) });
const REQUEST = item({ waits: "request" });
const RUNNING = item({ state: "running" });

describe("the place of a chain's wait", () => {
  it("shows the chain's sentence and each issue the build waits for, in their order, and for its request the sentence alone; the sentence then stands in the place and not under the inspection's words, and no control that starts the chain stands beside it (S1)", () => {
    expect(waitPlace(waits(9, 7))).toEqual({ says: SAYS, issues: [issue(9), issue(7)] });
    expect(waitPlace(REQUEST)).toEqual({ says: SAYS, issues: [] });
    for (const workItem of [waits(7), REQUEST]) expect([chainSays(workItem), newInspectionShown(workItem, null)]).toEqual(["", null]);
  });

  it("leaves what the sentence says of each issue to the list under it, and keeps a ring of plans and the whole sentence wherever no list stands", () => {
    const list = [7, 9].map((each) => issue(each).says).join("; ");
    const ring = "This work item is built after #5, which is built after this work item's #917, so none of #917 and #5 can start.";
    const says = `The build waits for the work it is built after: ${list}.`;
    const over = (sentence: string) => waitPlace({ ...item({ waits: "prerequisites", waitsFor: [issue(7), issue(9)], says: sentence }) })?.says;
    expect([says, `${ring} ${says}`, ring].map(over)).toEqual([SAYS, `${ring} ${SAYS}`, ring]);
    expect(chainSays(item({ waits: "prerequisites", says }))).toBe(says);
  });

  it("is not drawn for a chain on another rest or in another state, nor for a wait with no list, whose sentence stands at the foot as before (S12)", () => {
    for (const chain of [{ waits: "prerequisites" as const }, { waits: "usage" as const }, {}, { state: "stopped" as const }, { state: "running" as const, waits: "request" as const }]) {
      expect(waitPlace(item(chain)), JSON.stringify(chain)).toBeNull();
      expect(waitShown(item(chain), null), JSON.stringify(chain)).toBeNull();
    }
    expect(chainSays(item({ waits: "prerequisites" }))).toBe(SAYS);
    expect(waitPlace({ ...LOGIN, chain: null })).toBeNull();
  });

  it("has Stop off while a press waits for the daemon, and says a refusal also once the chain has left the wait, with nothing else in the place, but not over a later wait", () => {
    const pressed: StopPress = { requestId: 4, refusal: "", since: NOW };
    const refused: StopPress = { requestId: null, refusal: "Nothing was stopped.", since: NOW };
    const place = waitPlace(REQUEST);
    expect(waitShown(REQUEST, pressed)).toEqual({ place, stopping: true, refusal: "" });
    expect(waitShown(REQUEST, refused)).toEqual({ place, stopping: false, refusal: "Nothing was stopped." });
    expect(waitShown(RUNNING, pressed)).toBeNull();
    expect(waitShown(RUNNING, refused)).toEqual({ place: null, stopping: false, refusal: "Nothing was stopped." });
    expect(waitShown(item({ waits: "request", since: NOW + 1 }), refused)).toEqual({ place, stopping: false, refusal: "" });
  });
});

describe("the place of a chain's wait once the work item's pull request merged (#2074, S6, S8)", () => {
  const at = (workItem: WorkItem, state: PullRequest["state"]): WorkItem => ({ ...workItem, pullRequest: { number: 12, url: "https://github.com/o/r/pull/12", state, head: "3f2a9c1", pushed: "3f2a9c1", checks: "passed", list: [], listCount: 0, readAt: 10, failure: null }, state: { is: "waiting", why: "prerequisites", since: NOW } });

  it("is not drawn, whatever state an earlier daemon sent for the line, the foot says nothing of the wait, with a list or with none, and no control starts the chain; an open and a closed pull request leave it", () => {
    for (const workItem of [waits(7), REQUEST, item({ waits: "prerequisites" })]) {
      const merged = at(workItem, "merged");
      expect([waitPlace(merged), waitShown(merged, null), withoutState(merged, null), chainSays(merged), newInspectionShown({ ...merged, inspection: null, built: true }, null)]).toEqual([null, null, null, "", null]);
      for (const state of ["open", "closed"] as const) expect(waitPlace(at(workItem, state)), state).toEqual(waitPlace(workItem));
    }
  });

  it("leaves the foot its sentence where the chain stopped or came to the end of its route, and offers no start of it (S6)", () => {
    for (const chain of [item({ state: "stopped", says: "The build failed." }), item({ says: "The review found nothing." })]) {
      const merged = { ...at(chain, "merged"), inspection: null, built: true };
      expect([chainSays(merged), newInspectionShown(merged, null)]).toEqual([chain.chain?.says, null]);
    }
  });

  it("holds the refusal of a Stop pressed as the merge was read, with no button, and an open dialog says that the wait is over with Start off", () => {
    const merged = at(waits(7), "merged");
    const says = "Nothing was stopped: the work item's pull request #12 merged, so no chain of it waits to start.";
    expect(waitShown(merged, { requestId: null, refusal: says, since: NOW })).toEqual({ place: null, stopping: false, refusal: says });
    const over = withoutState(merged, withoutState(waits(7), null))!;
    expect([withoutSays(over), withoutReady(over, "why")]).toEqual([WAIT_OVER_SAYS, false]);
  });
});

describe("the dialog of Start without…", () => {
  /** The dialog opened on the issues given, with the issues of `off` unchecked. */
  const opened = (issues: number[], off: number[] = []): WithoutState => {
    const state = withoutState(waits(...issues), null)!;
    for (const row of state.rows) if (off.includes(row.issue)) row.checked = false;
    return state;
  };

  it("opens with each listed issue checked and sends the checked ones in their order, and does not open where the build waits for no other work", () => {
    expect(opened([9, 7, 8]).rows).toEqual([9, 7, 8].map((each) => ({ ...issue(each), checked: true })));
    expect(withoutIssues(opened([9, 7, 8], [7]))).toEqual([9, 8]);
    for (const workItem of [REQUEST, RUNNING, item({ waits: "prerequisites" }), undefined]) expect(withoutState(workItem, null)).toBeNull();
  });

  it("follows the list while it stands open: a row keeps its check, an issue that left goes and is said, one that joined stands unchecked, and each is what a press sends", () => {
    const next = withoutState(waits(7, 9, 11), opened([7, 8, 9], [9]))!;
    expect(next.rows.map(({ issue: number, checked }) => [number, checked])).toEqual([[7, true], [9, false], [11, false]]);
    expect([withoutSays(next), withoutIssues(next)]).toEqual(["The build no longer waits for #8.", [7]]);
    const later = withoutState(waits(11), next)!;
    expect(withoutSays(later)).toBe("The build no longer waits for #8, #7 and #9.");
    // An issue that came back is waited for again.
    expect(withoutSays(withoutState(waits(7, 9, 11), later)!)).toBe("The build no longer waits for #8.");
    expect(withoutSays(opened([7]))).toBe("");
  });

  it("says that the wait is over where the chain left it, with its rows as they stood and Start off, and goes on where the chain waits again", () => {
    const over = withoutState(RUNNING, opened([7, 8], [8]))!;
    expect([withoutSays(over), over.rows.map(({ issue: number }) => number), withoutReady(over, "why")]).toEqual([WAIT_OVER_SAYS, [7, 8], false]);
    const again = withoutState(waits(7, 8), over)!;
    expect([withoutSays(again), withoutIssues(again), withoutReady(again, "why")]).toEqual(["", [7], true]);
    expect(withoutState(undefined, over)?.over).toBe(true);
  });

  it("has Start on where a row is checked and the grounds hold more than spaces", () => {
    expect([withoutReady(opened([7]), "why"), withoutReady(opened([7]), " \t"), withoutReady(opened([7], [7]), "why")]).toEqual([true, false, false]);
  });
});
