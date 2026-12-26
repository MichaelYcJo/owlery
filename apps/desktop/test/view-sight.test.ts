// layer: logic
// What of a text a person was shown (`src/renderer/view/sight.ts`, #548):
// which looks at a window make a text read, which reads the daemon has still
// to be told, and when the window keeps the person's look from a daemon of an
// earlier build. What stands in sight in the built app is held by
// `heavy-decision-view.test.ts`.
import { describe, expect, it } from "vitest";
import { LOOK_MS, readsOwed, SHOWN_MS, Shown, type ShownRead, type Span, unreadHeavy, withholdsLook } from "../src/renderer/view/sight";
import type { Look } from "../src/shared/protocol";
import type { Decision } from "../src/shared/protocol-decisions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN, SEARCH } from "./view-fixtures";

const span = (top: number, bottom: number): Span[] => [{ top, bottom }];
const LOOKS = SHOWN_MS / LOOK_MS;

/** Takes one look each `LOOK_MS` from `from` on at a text of the height given, at the parts `at` gives for each, and gives the number of the first look that finds it read, or null. */
function looks(shown: Shown, height: number, count: number, at: (look: number) => Span[], from = 0, name = "text"): number | null {
  for (let look = 0; look < count; look += 1) if (shown.look(from + look * LOOK_MS, name, height, at(look))) return look;
  return null;
}

describe("a text shown to the person", () => {
  it("is read once it stood whole in sight for SHOWN_MS, and not by a view the person only passes through", () => {
    expect(looks(new Shown(), 40, 10, () => span(0, 40))).toBe(LOOKS);
    expect(looks(new Shown(), 40, LOOKS, () => span(0, 40))).toBeNull();
  });

  it("is not read while an edge of it is cut off, or a part in its middle is covered, and is once the whole was shown", () => {
    expect(looks(new Shown(), 40, 20, () => span(0, 34))).toBeNull();
    expect(looks(new Shown(), 40, 20, () => span(6, 40))).toBeNull();
    expect(looks(new Shown(), 40, 20, () => [...span(0, 12), ...span(18, 40)])).toBeNull();
    expect(looks(new Shown(), 40, 20, (look) => (look < 5 ? [...span(0, 12), ...span(18, 40)] : span(0, 40)))).toBe(5 + LOOKS);
  });

  it("is read where it is taller than the view as each part of it stood in sight, and not where the person jumped over its middle", () => {
    const shown = new Shown();
    // A view of 100 pixels over a text of 300, at the top for SHOWN_MS and then scrolled 20 at each look, so each line stands for the time but never the whole at once: read SHOWN_MS after the foot came.
    const top = (look: number): number => Math.min(Math.max(look - LOOKS, 0) * 20, 200);
    expect(looks(shown, 300, 40, (look) => span(top(look), top(look) + 100))).toBe(LOOKS + 10 + LOOKS);
    const over = new Shown();
    expect(looks(over, 300, 20, (look) => (look < 8 ? span(0, 100) : span(200, 300)))).toBeNull();
    expect(looks(over, 300, 10, () => span(100, 200), 20 * LOOK_MS)).toBe(LOOKS);
  });

  it("begins its stay anew after the person looked away, after a gap between two looks, at another height and under another name", () => {
    const [away, gap, height, name] = [new Shown(), new Shown(), new Shown(), new Shown()];
    for (const shown of [away, gap, height, name]) expect(looks(shown, 40, LOOKS, () => span(0, 40))).toBeNull();
    const next = LOOKS * LOOK_MS;
    away.away();
    expect(away.look(next, "text", 40, span(0, 40))).toBe(false);
    expect(gap.look(next + SHOWN_MS, "text", 40, span(0, 40))).toBe(false);
    expect(height.look(next, "text", 30, span(0, 30))).toBe(false);
    expect(name.look(next, "another text", 40, span(0, 40))).toBe(false);
    // What was shown of a tall text before the person looked away stays shown.
    const tall = new Shown();
    looks(tall, 200, 6, () => span(0, 100));
    tall.away();
    expect(looks(tall, 200, 10, () => span(100, 200), 60_000)).toBe(LOOKS);
    tall.clear();
    expect(looks(tall, 200, 10, () => span(100, 200), 120_000)).toBeNull();
  });
});

const decision = (id: number, more: Partial<Decision> = {}): Decision => ({ id, kind: "chosen", says: `Decision ${String(id)}.`, grounds: "None names it.", by: "crafter", state: "decided", reversal: null, landed: null, since: null, heavy: "It moves every draft.", read: false, ...more });
const on = (...decisions: Decision[]): WorkItem => ({ ...LOGIN, decisions });
const readOf = ({ id, says, heavy }: Decision, workItemId = LOGIN.id): ShownRead => ({ workItemId, id, says, heavy: heavy ?? "" });

describe("what the window has still to tell the daemon of the reads", () => {
  it("sends a read again at each list that marks the decision unread, and lets it go once a list says it is read, no longer stands, holds other words, or the work item is gone", () => {
    const [read] = [readOf(decision(1))];
    expect(readsOwed([read], [SEARCH, on(decision(1), decision(2))])).toEqual({ kept: [read], sent: [read] });
    for (const lists of [[on(decision(1, { read: true }))], [on(decision(1, { state: "reversed" }))], [on(decision(1, { says: "Another." }))], [on(decision(1, { heavy: "Another." }))], [SEARCH]]) expect(readsOwed([read], lists)).toEqual({ kept: [], sent: [] });
  });

  it("holds a read and sends none while the lists hold no such decision yet, as right after the daemon started, or carry no mark, as an earlier build's", () => {
    const read = readOf(decision(1));
    const { read: _, ...unmarked } = decision(1);
    for (const lists of [[on()], [on(unmarked)]]) expect(readsOwed([read], lists)).toEqual({ kept: [read], sent: [] });
  });

  it("lists the unread heavy decisions of a work item as the view draws them, the last of the record first", () => {
    expect(unreadHeavy(on(decision(1), decision(2, { read: true }), decision(3, { heavy: null }), decision(4), decision(5, { state: "applied" }))).map(({ id }) => id)).toEqual([4, 1]);
  });
});

describe("the look kept from a daemon of an earlier build", () => {
  const { read: _, ...unmarked } = decision(1);
  const look = (...workItems: WorkItem[]): Look => ({ at: 1, sessions: [], workItems });

  it("is kept back while an unmerged work item holds a heavy decision with no mark that neither the last look nor this window's view showed", () => {
    expect(withholdsLook([SEARCH, on(unmarked)], null, [])).toBe(true);
    expect(withholdsLook([on(unmarked)], look(on(decision(2))), [readOf(decision(2))])).toBe(true);
    expect(withholdsLook([on(unmarked)], look(on(unmarked)), [])).toBe(false);
    expect(withholdsLook([on(unmarked)], null, [readOf(unmarked)])).toBe(false);
  });

  it("is told to a daemon that sends the mark, and where no heavy decision stands or its work item merged", () => {
    const merged: WorkItem = { ...on(unmarked), pullRequest: { number: 1, url: "https://github.com/o/r/pull/1", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null } };
    for (const workItems of [[on(decision(1))], [on({ ...unmarked, heavy: null })], [merged], [LOGIN]]) expect(withholdsLook(workItems, null, [])).toBe(false);
  });
});
