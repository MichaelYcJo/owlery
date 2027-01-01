// layer: daemon
// Which repository each step of the daemon's changes names (#1981): a step
// that names another, or nothing the store holds, runs beside its own
// repository's changes, and nothing at its turn tells it from a step a client
// asked with an id that never stood, which its own reads refuse. So the cases
// ask for each step in a daemon that keeps two repositories, and read the
// order it is placed in, where no step runs. That steps of one order wait for
// one another is `change-queue.test.ts`'s. The steps a case of their own
// subject shows to wait stand there: the turns of the hold on earlier work in
// `prerequisites-turn.test.ts`, the keeper's in `ready-worktree*.test.ts`, the
// chain a change of the route starts in `chain-route-change.test.ts`, the one
// an answer starts in `chain-no-request.test.ts`, and the one a step taken
// starts in `chain-pull-request-merge.test.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { WebSocket } from "ws";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { archiveRemoving } from "./daemon-archive-cases";
import { NONE_RUNNING, NO_GH, PORTS_FREE, TOKEN, cleanups, client, daemon } from "./daemon-run";
import { silent } from "./daemon-work-items-cases";
import { temporaryRepository } from "./repositories";
import { until } from "./waits";

/** Two repositories, `one` and `two`, each with one work item, 1 and 2, in a daemon, and its client, with a third work item, of `two`, whose archive removed its folder. */
async function twoWorkItems() {
  const [one, two] = (["one", "two"] as const).map((name) => {
    const made = temporaryRepository(name);
    cleanups.push(made.remove);
    return made;
  }) as [ReturnType<typeof temporaryRepository>, ReturnType<typeof temporaryRepository>];
  const runDir = join(one.base, "run");
  mkdirSync(runDir);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: one.root });
  const c = await client(url);
  await c.message("ready");
  for (const [requestId, { repo }] of [[1, one], [2, two], [3, two]] as const) {
    c.send({ type: "createWorkItem", requestId, repo, title: `Work ${String(requestId)}`, cols: 80, rows: 24 });
    await c.message("workItemCreated", (m) => m.requestId === requestId);
  }
  expect(await archiveRemoving(c, 3)).toMatchObject({ type: "done" });
  return { d, c, runDir, two: two.repo };
}

/** The order of each step the daemon places from now on, null for one placed in none. The steps do not run. */
function placedIn(d: Daemon): (string | null)[] {
  const orders: (string | null)[] = [];
  vi.spyOn(d["changes"] as unknown as { inOrder: (order: string | null) => Promise<void> }, "inOrder").mockImplementation((order) => {
    orders.push(order);
    return Promise.resolve();
  });
  return orders;
}

describe("the repository each step of the daemon's changes names", () => {
  it("is the one a client's message, a release's hand-over, a carry, a hold's turn or a chain's start is of", async () => {
    const { d, c, two } = await twoWorkItems();
    const parts = d["parts"];
    parts.store.setWorkItem(2, { request: 7 });
    const orders = placedIn(d);
    const sent = (message: object) => () => c.send({ requestId: 100, ...message });
    const steps: Record<string, () => unknown> = {
      "a creation": sent({ type: "createWorkItem", repo: two, title: "Another", cols: 80, rows: 24 }),
      "a release's hand-over": () => void parts.creation.handOverFrom({} as WebSocket, { repo: two, base: undefined, numbers: [7], route: null, setupCommand: null, approves: null, cols: 80, rows: 24, release: null, starts: () => undefined }).catch(() => undefined),
      "a rename with the branch": sent({ type: "renameWorkItem", id: 2, title: "Renamed", branch: true }),
      "a delete": sent({ type: "deleteWorkItem", id: 2, stamp: "read", force: false, running: NONE_RUNNING }),
      "an archive that removes the folder": sent({ type: "archiveWorkItem", id: 2, running: NONE_RUNNING, removeFolder: { stamp: "read", keep: [] } }),
      "a restore that puts a folder back": sent({ type: "restoreWorkItem", id: 3, stamp: "read", setupCommand: null }),
      "a setup run again": sent({ type: "runSetup", workItemId: 2, setupCommand: null, cols: 80, rows: 24 }),
      "the start of a chain": () => void parts.chainStart.startChain(2, true),
      "the start after a hand-over": () => parts.chainStart.startHandedOver(2),
      "the way back to an inspection": sent({ type: "startInspection", workItemId: 2 }),
      "a pull request stage run again": sent({ type: "startPullRequestStage", workItemId: 2 }),
      "a start past the hold on the usage limit": sent({ type: "startPastHold", workItemId: 2 }),
      "a request's turn": () => parts.chainStart.startRequest(7),
      "the turn of the hold on the usage limit": () => parts.usageHold["turnSoon"](2),
      "the turn of the hold on earlier work": () => parts.prerequisites["turnSoon"](2),
      "a setup of the records place": sent({ type: "setUpRecords", id: 2, broadGate: "", stamp: "read" }),
      "a settle": sent({ type: "settleRecords", id: 2, stamp: "read" }),
      "a press on a kept directory's row": sent({ type: "endSettleRow", id: 2, directory: "agentory/threads/1-x", branch: "main", commit: "read", row: { is: "step", id: 1 } }),
      "an adoption": sent({ type: "adopt", id: 2, stamp: "read" }),
      "a carry in the main checkout": () => void parts.carry["uses"].places.turn({ id: 2 } as Parameters<(typeof parts.carry)["uses"]["places"]["turn"]>[0], () => Promise.resolve()),
      "the removal of a repository": sent({ type: "removeRepository", id: 2, workItems: [2, 3], running: NONE_RUNNING }),
    };
    const named: Record<string, string | null | undefined> = {};
    for (const [step, asks] of Object.entries(steps)) {
      const before = orders.length;
      asks();
      await until(() => (orders.length > before ? true : undefined), `the place of ${step}`);
      named[step] = orders.at(-1);
    }
    expect(named).toEqual(Object.fromEntries(Object.keys(steps).map((step) => [step, "TWO"])));
    expect(orders).toHaveLength(Object.keys(steps).length);
  });

  it("is the work item's own at a daemon's start, for a chain the daemon before left cut and for the removal of a store it left with no manifest", async () => {
    const { d, runDir } = await twoWorkItems();
    await d.close();
    const file = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: unknown }[] }[] };
    store.repositories[1]!.workItems[0]!.chain = { state: "running", says: "", stages: [], since: 1 };
    writeFileSync(file, JSON.stringify(store));
    mkdirSync(join(runDir, "archives", "2"), { recursive: true });
    // No step takes its place before the read of the stores, which ends after this turn.
    const next = new Daemon({ runDir, token: TOKEN, paneKinds: PANE_KINDS, commandFor: silent, roleAdapter: fakeAdapter(), gh: NO_GH, ports: PORTS_FREE });
    cleanups.push(() => next.close());
    const orders = placedIn(next);
    await next["parts"].archive.recovered;
    await until(() => (orders.length === 2 ? true : undefined), "the place of the chain's start and of the removal", { read: () => orders });
    expect(orders).toEqual(["TWO", "TWO"]);
  });
});
