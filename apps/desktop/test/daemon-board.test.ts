// layer: process
// The turn of the paths a board draws (`src/daemon/daemon-board.ts`, #724's
// `frame/design.md` S34): how many work items are read at once over the gits
// each read takes, in which order, and which reads are never begun. That a
// daemon answers the board through it is `daemon-work-path.test.ts`'s.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { WebSocket } from "ws";
import { BOARD_READS_AT_ONCE, BoardSubject } from "../src/daemon/daemon-board";
import { readWorkPath } from "../src/daemon/work-path-reads";
import { type Cleanups, DIRECTORY, commitAll, head, write } from "./chain-work-item";
import { planOf } from "./part-records";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A window's socket, as much of it as the turn reads. */
const windowOf = (): { readyState: number; OPEN: number } => ({ readyState: 1, OPEN: 1 });
const asSocket = (socket: ReturnType<typeof windowOf>): WebSocket => socket as unknown as WebSocket;

/** The board's turn over reads that end when the case says so, each noted by its work item as it begins. */
function held() {
  const begun: number[] = [];
  const ends: (() => void)[] = [];
  let closed = false;
  const board = new BoardSubject({
    readPath: (_socket, { workItemId }) => {
      begun.push(workItemId);
      return new Promise((resolve) => ends.push(resolve));
    },
    isClosed: () => closed,
  });
  return {
    begun,
    close: () => (closed = true),
    /** Ends the read begun first and lets the turn pass on. */
    end: async () => {
      ends.shift()?.();
      await Promise.resolve();
      await new Promise((resolve) => setImmediate(resolve));
    },
    ask: (socket: ReturnType<typeof windowOf>, workItemId: number) => board.readBoardPath(asSocket(socket), { type: "readBoardPath", requestId: workItemId, workItemId }),
  };
}

describe("the turn of the paths a board draws", () => {
  it("reads 30 lanes from git two at a time, in the order they were asked for, and answers each (S34)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { repo } = made;
    const from = head(repo);
    git(repo, "checkout", "--quiet", "-b", "feat/x");
    write(repo, `${DIRECTORY}/frame/plan.md`, planOf("", ""));
    commitAll(repo, "docs: frame the work");
    let [now, most] = [0, 0];
    const answered: [number, number | undefined][] = [];
    const board = new BoardSubject({
      readPath: async (_socket, { workItemId }) => {
        most = Math.max(most, (now += 1));
        const path = await readWorkPath({ branch: "feat/x", baseBranch: "main", baseCommit: from }, { folder: repo, directory: join(repo, DIRECTORY) });
        now -= 1;
        answered.push([workItemId, path?.steps.length]);
      },
      isClosed: () => false,
    });
    const socket = asSocket(windowOf());
    const lanes = Array.from({ length: 30 }, (_, at) => at + 1);
    for (const workItemId of lanes) board.readBoardPath(socket, { type: "readBoardPath", requestId: workItemId, workItemId });
    await until(() => answered.length === lanes.length || undefined, "every lane answered", { read: () => answered.length });
    expect(most).toBe(BOARD_READS_AT_ONCE);
    expect(BOARD_READS_AT_ONCE).toBe(2);
    expect(answered.toSorted(([a], [b]) => a - b)).toEqual(lanes.map((id) => [id, 1]));
  });

  it("begins each read in the order they came over two windows, and none for a window that has gone", async () => {
    const turn = held();
    const [one, other] = [windowOf(), windowOf()];
    for (const id of [1, 2, 3]) turn.ask(one, id);
    for (const id of [4, 5]) turn.ask(other, id);
    expect(turn.begun).toEqual([1, 2]);
    await turn.end();
    expect(turn.begun).toEqual([1, 2, 3]);
    one.readyState = 3;
    turn.ask(one, 6);
    turn.ask(other, 7);
    await turn.end();
    await turn.end();
    expect(turn.begun).toEqual([1, 2, 3, 4, 5]);
    await turn.end();
    expect(turn.begun).toEqual([1, 2, 3, 4, 5, 7]);
  });

  it("begins no read after the daemon's close", async () => {
    const turn = held();
    const socket = windowOf();
    for (const id of [1, 2, 3]) turn.ask(socket, id);
    turn.close();
    await turn.end();
    expect(turn.begun).toEqual([1, 2]);
  });
});
