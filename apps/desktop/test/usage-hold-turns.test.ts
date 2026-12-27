// layer: logic
// The turns of the hold on an account's usage limit
// (`src/daemon/daemon-usage-hold.ts`, #1981): each is one repository's, so a
// start that waits in one repository holds no chain of another. The case
// builds the hold over a store of values and starts of its own, and runs no
// process. The same hold in a running daemon stands in
// `daemon-usage-hold.test.ts`, and what a read of it owes a chain in
// `usage-hold.test.ts`.
import { describe, expect, it } from "vitest";
import { ChangeQueue, type ChangeQueueUses, type QueueChange } from "../src/daemon/change-queue";
import { UsageHoldSubject, type UsageHoldUses } from "../src/daemon/daemon-usage-hold";
import { refusalStored } from "../src/daemon/chain-restart";
import { StartWaits } from "../src/daemon/chain-start-refusal";
import type { Held } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";

const REPOSITORIES = [{ id: 1, folder: "/work/one" }, { id: 2, folder: "/work/two" }];

const RESTED: Chain = { state: "rested", says: "", stages: [], since: 1, waits: "usage", resumesAt: 5 };

/** The hold over two repositories, `1` with the work items 1 and 2 and `2` with 3 and 4, whose chains rest on it, with the starts it asks, each of which ends as the case says, and the chains it stores. `steps` are the steps of the queue of changes it asked for, which the case runs, and `change` tells it of a change of what it reads. With `queue`, the steps run in the daemon's order of the changes in place of the case's hands. */
function holding(queue?: QueueChange) {
  const stored: [number, Chain][] = [];
  const all = [1, 2, 3, 4].map((id) => ({ item: { id, archivedAt: null, chain: RESTED, pullRequest: null }, repository: REPOSITORIES[id < 3 ? 0 : 1] })) as unknown as Held[];
  const limit = { holds: true };
  const heard: (() => void)[] = [];
  const told = (listener: () => void): void => void heard.push(listener);
  const started: number[] = [];
  const steps: (() => Promise<void>)[] = [];
  const ends = new Map<number, (refused?: Error) => void>();
  const chains = new Map<number, unknown>();
  new UsageHoldSubject(
    { now: () => 0 },
    {
      store: { workItems: () => all, workItem: (id: number) => all.find(({ item }) => item.id === id), onWrite: told } as unknown as UsageHoldUses["store"],
      accounts: { onWrite: told },
      machine: { onUsageHold: told } as UsageHoldUses["machine"],
      chains,
      isClosed: () => false,
      queueChange: queue ?? ((_changed, step) => {
        steps.push(() => step(null));
        return Promise.resolve();
      }),
      chainSet: (id, chain) => void stored.push([id, chain]),
      startResting: (id) => {
        started.push(id);
        chains.set(id, null);
        return new Promise((resolve, reject) => ends.set(id, (refused) => (refused === undefined ? resolve() : reject(refused))));
      },
      storeRefusal: (id, start, refused) => {
        const refusal = refusalStored(all.find(({ item }) => item.id === id)?.item.chain, start, refused, { runs: false, closed: false }, () => 0);
        if (refusal !== null) stored.push([id, refusal]);
      },
      chainStage: { usageHoldOf: () => (limit.holds ? { values: [], resumesAt: 5, says: "" } : null), pastHold: new Map() } as unknown as UsageHoldUses["chainStage"],
      send: () => {},
    },
  );
  return { limit, steps, started, stored, ends, change: () => heard.forEach((listener) => listener()) };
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

  it("start a repository's chain while a change of another does not end, whose own chains start once that change ended (C1)", async () => {
    const changes = new ChangeQueue({ store: () => ({ repositories: () => REPOSITORIES, repository: (id: number) => REPOSITORIES.find((repository) => repository.id === id) }) as unknown as ReturnType<ChangeQueueUses["store"]>, repositoryOf: () => Promise.reject(new Error("the hold names no folder")), isClosed: () => false });
    const { limit, started, ends, change } = holding(changes.queue);
    await settled();
    let end = (): void => {};
    void changes.queue({ repository: 1 }, () => new Promise<void>((resolve) => (end = resolve)));
    limit.holds = false;
    change();
    await settled();
    expect(started).toEqual([3]);
    end();
    await settled();
    expect(started).toEqual([3, 1]);
    for (const [id, next] of [[1, 2], [3, 4]] as const) {
      ends.get(id)!();
      await settled();
      expect(started.at(-1)).toBe(next);
    }
  });

  it("rests a chain on its request where that is what refuses its start, and stops one refused by anything else (#1987, S3)", async () => {
    const { limit, stored, ends, change } = holding(new ChangeQueue({ store: () => ({ repositories: () => REPOSITORIES, repository: (id: number) => REPOSITORIES.find((repository) => repository.id === id) }) as unknown as ReturnType<ChangeQueueUses["store"]>, repositoryOf: () => Promise.reject(new Error("the hold names no folder")), isClosed: () => false }).queue);
    limit.holds = false;
    change();
    await settled();
    const says = "The work item waits for its request's answers: Second.";
    ends.get(1)!(new StartWaits({ waits: "request", says }));
    ends.get(3)!(new Error("the folder is gone"));
    await settled();
    expect(stored).toEqual([
      [1, { state: "rested", says, stages: [], since: 0, waits: "request" }],
      [3, { ...RESTED, state: "stopped", says: "The chain did not start again once the usage limit no longer held it. The folder is gone.", since: 0 }],
    ]);
  });
});
