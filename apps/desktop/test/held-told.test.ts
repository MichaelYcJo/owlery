// layer: logic
// What the daemon's clients were last told of why a hand act is held in a work
// item, and whether it still holds (`src/daemon/held-told.ts`). That each send
// of the lists keeps it, over a real daemon, stands in
// `daemon-reads-branches.test.ts`.
import { describe, expect, it } from "vitest";
import { HeldTold } from "../src/daemon/held-told";
import type { Held } from "../src/daemon/repositories";

describe("what the clients were told of a held hand act", () => {
  it("is no change where every client was told the reason now, nor for a work item no list has carried, and a list to every client ends what one client alone was told", () => {
    const told = new HeldTold(() => "gone");
    const held = { item: { id: 1 } } as Held;
    expect(told.moved(held)).toBe(false);
    told.toEvery([{ id: 1, handHeld: "gone" }]);
    told.toOne([{ id: 1, handHeld: "gone" }]);
    expect(told.moved(held)).toBe(false);
    told.toOne([{ id: 1, handHeld: null }]);
    expect(told.moved(held)).toBe(true);
    told.toEvery([{ id: 1, handHeld: "gone" }]);
    expect(told.moved(held)).toBe(false);
  });
});
