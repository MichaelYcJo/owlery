// layer: logic
// The turns of the hold on an account's usage limit
// (`src/daemon/daemon-usage-hold.ts`, #1981): each is one repository's, so a
// start that waits in one repository holds no chain of another. The case
// builds the hold over a store of values and starts of its own, and runs no
// process. The same hold in a running daemon stands in
// `daemon-usage-hold.test.ts`, and what a read of it owes a chain in
// `usage-hold.test.ts`.
import { describe, expect, it } from "vitest";
import { UsageHoldSubject, type UsageHoldUses } from "../src/daemon/daemon-usage-hold";
import type { Held } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";

const RESTED: Chain = { state: "rested", says: "", stages: [], since: 1, waits: "usage", resumesAt: 5 };

/** The hold over two repositories, `1` with the work items 1 and 2 and `2` with 3 and 4, whose chains rest on it, with the starts it asks, each of which ends as the case says. `steps` are the steps of the queue of changes it asked for, which the case runs, and `change` tells it of a change of what it reads. */
function holding() {
  const all = [1, 2, 3, 4].map((id) => ({ item: { id, archivedAt: null, chain: RESTED, pullRequest: null }, repository: { id: id < 3 ? 1 : 2 } })) as unknown as Held[];
  const limit = { holds: true };
  const heard: (() => void)[] = [];
  const told = (listener: () => void): void => void heard.push(listener);
  const started: number[] = [];
  const steps: (() => Promise<void>)[] = [];
  const ends = new Map<number, () => void>();
  const chains = new Map<number, unknown>();
  new UsageHoldSubject(
    { now: () => 0 },
    {
      store: { workItems: () => all, workItem: (id: number) => all.find(({ item }) => item.id === id), onWrite: told } as unknown as UsageHoldUses["store"],
      accounts: { onWrite: told },
      machine: { onUsageHold: told } as UsageHoldUses["machine"],
      chains,
      isClosed: () => false,
      queueChange: (step) => {
        steps.push(step);
        return Promise.resolve();
      },
      chainSet: () => {},
      startResting: (id) => {
        started.push(id);
        chains.set(id, null);
        return new Promise((resolve) => ends.set(id, resolve));
      },
      chainStage: { usageHoldOf: () => (limit.holds ? { values: [], resumesAt: 5, says: "" } : null), pastHold: new Map() } as unknown as UsageHoldUses["chainStage"],
      send: () => {},
    },
  );
  return { limit, steps, started, ends, change: () => heard.forEach((listener) => listener()) };
}

/** Lets every promise that waits on nothing outside the case settle. */
const settled = () => new Promise<void>((resolve) => setImmediate(resolve));

describe("the turns of the hold on the usage limit", () => {
  it("are asked for once for each repository a chain of which the limit let go, and start that repository's chains one after another, whatever a start in the other waits for (C1, H2)", async () => {
    const { limit, steps, started, ends, change } = holding();
    // The daemon's start asks for a turn of each repository, which the limit still holds.
    expect(steps).toHaveLength(2);
    for (const step of steps.splice(0)) await step();
    expect(started).toEqual([]);
    limit.holds = false;
    change();
    change();
    expect(steps).toHaveLength(2);
    // The steps of two repositories, each in an order of its own.
    const turns = steps.map((step) => step());
    await settled();
    expect(started).toEqual([1, 3]);
    ends.get(3)!();
    await settled();
    expect(started).toEqual([1, 3, 4]);
    ends.get(4)!();
    await turns[1];
    expect(started).toEqual([1, 3, 4]);
    ends.get(1)!();
    await settled();
    expect(started).toEqual([1, 3, 4, 2]);
  });
});
