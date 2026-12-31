// layer: logic
// The choice of every block of ports and the hold on each until its maker
// stored it or failed (`src/daemon/port-claims.ts`, #1981): the order of two
// choices asked for at once, that a choice given no probe asks the machine,
// and what a later choice is given while a block is held and once it is let
// go. One case listens on a port of this machine, in this process, and no
// case compares two readings of the machine's ports or starts a process. The
// choice over the blocks given stands in `worktree-ports.test.ts`, the hold on
// a ready worktree's block in `ready-worktree-ports.test.ts`, and each maker
// of a running daemon in the files of its subject.
import { type AddressInfo, createServer } from "node:net";
import { describe, expect, it } from "vitest";
import { PortClaims } from "../src/daemon/port-claims";
import { BLOCK_SIZE } from "../src/daemon/worktree-ports";
import type { WorkItemPorts } from "../src/shared/protocol-work-item";

const FIRST = { first: 41000, count: 10 };
const SECOND = { first: 41010, count: 10 };

/** The claims over the blocks of `stored`, which a case adds to, with a probe that refuses no port. */
function claims() {
  const stored: (WorkItemPorts | null)[] = [];
  return { stored, claims: new PortClaims({ ports: { refused: async () => false } }, { stored: () => stored }) };
}

describe("the choices of a block of ports", () => {
  it("give two makings that choose at one moment the two lowest free blocks, and ask about no port that is under a probe already, which the probe under way would have refused (P1)", async () => {
    const under = new Set<number>();
    const met: number[] = [];
    // As a listen does: a port under one probe is refused to another, and a probe takes a turn of the event loop at least.
    const refused = async (port: number): Promise<boolean> => {
      if (under.has(port)) return met.push(port) > 0;
      under.add(port);
      await new Promise((resolve) => setImmediate(resolve));
      under.delete(port);
      return false;
    };
    const both = new PortClaims({ ports: { refused } }, { stored: () => [] });
    const blocks = (await Promise.all([both.claim(), both.claim()])).map(({ ports }) => ports);
    expect([met, blocks]).toEqual([[], [FIRST, SECOND]]);
  });

  it("ask the machine where they are given no probe: the only block of a pool is not given while it holds a port this process listens on", async () => {
    const server = createServer();
    const port = await new Promise<number>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port));
    });
    try {
      // The block holds the port, and ends at the last port there is where the port stands near it.
      const first = Math.min(port, 65_535 - BLOCK_SIZE + 1);
      expect((await new PortClaims({ ports: { pool: { first, last: first } } }, { stored: () => [] }).claim()).ports).toBeNull();
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("give no block that is chosen and not stored yet, and give it again once its maker lets it go with nothing stored (P2, P3)", async () => {
    const { claims: made } = claims();
    const first = await made.claim();
    const second = await made.claim();
    expect([first.ports, second.ports]).toEqual([FIRST, SECOND]);
    first.done();
    const third = await made.claim();
    expect(third.ports).toEqual(FIRST);
    // A maker that lets its block go twice lets no later holder's go.
    first.done();
    expect((await made.claim()).ports).toEqual({ first: 41020, count: 10 });
  });

  it("give no block its maker stored and then let go, and none held for a maker that did not choose it, until that one is let go (P2)", async () => {
    const { stored, claims: made } = claims();
    const first = await made.claim();
    stored.push(first.ports);
    first.done();
    const taken = made.hold(SECOND);
    const third = await made.claim();
    expect(third.ports).toEqual({ first: 41020, count: 10 });
    taken.done();
    expect((await made.claim()).ports).toEqual(SECOND);
  });

  it("read what is stored once their turn comes, so a block stored after a choice was asked for is not given", async () => {
    const { stored, claims: made } = claims();
    const [first, second] = [made.claim(), made.claim()];
    stored.push(SECOND);
    (await first).done();
    expect((await second).ports).not.toEqual(SECOND);
  });

  it("go on after a probe that throws, which holds nothing (P3)", async () => {
    let fails = true;
    const made = new PortClaims({ ports: { refused: () => (fails ? Promise.reject(new Error("no socket is left")) : Promise.resolve(false)) } }, { stored: () => [] });
    await expect(made.claim()).rejects.toThrow("no socket is left");
    fails = false;
    expect((await made.claim()).ports).toEqual(FIRST);
  });
});
