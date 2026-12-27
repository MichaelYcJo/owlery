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

  it("says that the folder is gone where every client was told the reason that holds then, by what the lists carried and not by the folder as it stands, and for a work item no list has carried (#1225)", () => {
    // A folder that is back: the reason now is none, and the one of a folder that is gone is told or not all the same.
    const told = new HeldTold((_held, folderStands = () => true) => (folderStands("") ? null : "gone"));
    const held = { item: { id: 1 } } as Held;
    expect(told.saysGone(held)).toBe(true);
    told.toEvery([{ id: 1, handHeld: null }]);
    expect(told.saysGone(held)).toBe(false);
    told.toOne([{ id: 1, handHeld: "gone" }]);
    expect(told.saysGone(held)).toBe(false);
    told.toEvery([{ id: 1, handHeld: "gone" }]);
    expect(told.saysGone(held)).toBe(true);
  });
});
