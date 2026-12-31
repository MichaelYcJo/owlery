// layer: logic
// The ports of a work item (`src/daemon/worktree-ports.ts`): the choice of a
// block of ten from the pool, the probe that skips a block another program
// listens in, and the variables a pane of the work item receives the block
// as, which both editions of the README name. The probe's cases listen on the
// loopback and wildcard addresses of this machine, in this process, and start
// no process.
import { readFileSync } from "node:fs";
import { createServer, type AddressInfo, type Server } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { BLOCK_SIZE, PORT_POOL, PORT_VARIABLES, PROBED_ADDRESSES, chooseBlock, isPorts, listenRefused, noBlockSaid, portRefused, portsEnv, withoutPorts } from "../src/daemon/worktree-ports";
import { ownFile } from "./own-repository";

const held: Server[] = [];
afterEach(async () => {
  for (const server of held.splice(0)) await new Promise<void>((resolve) => server.close(() => resolve()));
});

/** A server of this process listening on `port` at `host`, closed after the case. */
function listening(port: number, host: string): Promise<Server> {
  const server = createServer();
  held.push(server);
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve(server));
  });
}

/** A probe that refuses no port, so a case reads the choice alone. */
const free = async (): Promise<boolean> => false;

describe("chooseBlock", () => {
  it("gives a work item of a daemon that holds no block the pool's first block of ten, whose first port is a multiple of ten from 41000 (S1)", async () => {
    expect(PORT_POOL).toEqual({ first: 41000, last: 47990 });
    expect(BLOCK_SIZE).toBe(10);
    expect(await chooseBlock([], { refused: free })).toEqual({ first: 41000, count: 10 });
  });

  it("gives no block another work item holds, takes the lowest block none holds, and reads a work item that holds none as holding nothing (S2, S6)", async () => {
    expect(await chooseBlock([{ first: 41000, count: 10 }], { refused: free })).toEqual({ first: 41010, count: 10 });
    expect(await chooseBlock([{ first: 41000, count: 10 }, null, { first: 41020, count: 10 }], { refused: free })).toEqual({ first: 41010, count: 10 });
    // A held block whose ports reach into the next block keeps the next block from being given too.
    expect(await chooseBlock([{ first: 41005, count: 10 }], { refused: free })).toEqual({ first: 41020, count: 10 });
  });

  it("asks the probe of each port of a block it would give, and of no block another work item holds", async () => {
    const asked: number[] = [];
    const refused = async (port: number): Promise<boolean> => {
      asked.push(port);
      return port === 41013;
    };
    expect(await chooseBlock([{ first: 41000, count: 10 }], { refused })).toEqual({ first: 41020, count: 10 });
    expect(asked.sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, n) => 41010 + n));
  });

  it("gives no block where every block of the pool is held or refused by the probe (S9)", async () => {
    const pool = { first: 41000, last: 41010 };
    expect(await chooseBlock([{ first: 41000, count: 10 }, { first: 41010, count: 10 }], { pool, refused: free })).toBeNull();
    expect(await chooseBlock([{ first: 41000, count: 10 }], { pool, refused: async (port) => port === 41015 })).toBeNull();
    expect(await chooseBlock([], { pool, refused: async (port) => port === 41015 })).toEqual({ first: 41000, count: 10 });
    // The pool's last block is given where it alone is free.
    expect(await chooseBlock([{ first: 41000, count: 10 }], { pool, refused: free })).toEqual({ first: 41010, count: 10 });
  });

  it("says in the daemon's log which work item holds no ports, and the pool's ports from its first to the last port of its last block (S9)", () => {
    expect(noBlockSaid(7)).toBe("work item 7 holds no ports: every block of 10 from 41000 to 47999 is held by another work item or has a port in use, so its setup and its panes receive none. The daemon gives it a block at its next start where one is free.");
    expect(noBlockSaid(2, { first: 41000, last: 41010 })).toContain("from 41000 to 41019 ");
  });

  for (const host of ["127.0.0.1", "::1", "0.0.0.0", "::"]) {
    it(`skips the block of a port another program listens on at ${host}, and takes the next (S3)`, async () => {
      // A port the system gives this listen, so no server of this machine, a work item's under Owlery among them, and no other run of this file holds it.
      const port = ((await listening(0, host)).address() as AddressInfo).port;
      // The block that ends at the last port there is holds the ports from 65530 up, whose own would run past it.
      const first = Math.min(port - (port % BLOCK_SIZE), 65_535 - BLOCK_SIZE + 1);
      expect(await portRefused(port)).toBe(true);
      // The real probe reads the block that holds the port; the next block's ports are the machine's, and no fact of this case.
      const refused = (probed: number): Promise<boolean> => (probed < first + BLOCK_SIZE ? portRefused(probed) : Promise.resolve(false));
      expect(await chooseBlock([], { pool: { first, last: first + BLOCK_SIZE }, refused })).toEqual({ first: first + BLOCK_SIZE, count: BLOCK_SIZE });
    });
  }
});

describe("listenRefused", () => {
  it("probes the loopback and wildcard addresses of both families, one after another", () => {
    expect(PROBED_ADDRESSES).toEqual(["127.0.0.1", "::1", "0.0.0.0", "::"]);
  });

  it("reads a listen refused for an address no interface of the machine holds as no program listening there", async () => {
    // 192.0.2.1 is TEST-NET-1, which no interface holds.
    expect(await listenRefused(41000, "192.0.2.1")).toBe(false);
  });
});

describe("portsEnv", () => {
  it("names the block's first port in OWLERY_PORT and PORT and its count in OWLERY_PORT_COUNT, and nothing for a work item that holds none (H1)", () => {
    expect(PORT_VARIABLES).toEqual({ first: "OWLERY_PORT", count: "OWLERY_PORT_COUNT", port: "PORT" });
    expect(portsEnv({ first: 41010, count: 10 })).toEqual({ OWLERY_PORT: "41010", OWLERY_PORT_COUNT: "10", PORT: "41010" });
    expect(portsEnv(null)).toEqual({});
  });

  it("is named in both editions of the README, beside the two files where a repository names its setup (S14)", () => {
    for (const readme of ["README.md", "README.ko.md"]) {
      const text = readFileSync(ownFile(readme, __filename), "utf8");
      for (const name of [".worktreeinclude", ".worktreesetup", ...Object.values(PORT_VARIABLES)]) expect(text, `${readme} names ${name}`).toContain(`\`${name}\``);
    }
  });
});

describe("withoutPorts", () => {
  it("drops OWLERY_PORT, OWLERY_PORT_COUNT and a PORT equal to OWLERY_PORT, and keeps a PORT of the person's own and every other variable (S11)", () => {
    expect(withoutPorts({ OWLERY_PORT: "41000", OWLERY_PORT_COUNT: "10", PORT: "41000", PATH: "/usr/bin" })).toEqual({ PATH: "/usr/bin" });
    expect(withoutPorts({ OWLERY_PORT: "41000", OWLERY_PORT_COUNT: "10", PORT: "3000", PATH: "/usr/bin" })).toEqual({ PORT: "3000", PATH: "/usr/bin" });
    expect(withoutPorts({ PORT: "3000" })).toEqual({ PORT: "3000" });
  });
});

describe("isPorts", () => {
  it("takes a block of whole ports from 1 to 65535, and nothing else", () => {
    expect(isPorts({ first: 41000, count: 10 })).toBe(true);
    for (const value of [null, {}, { first: 41000 }, { first: "41000", count: 10 }, { first: 0, count: 10 }, { first: 41000, count: 0 }, { first: 65530, count: 10 }, { first: 41000.5, count: 10 }]) expect(isPorts(value), JSON.stringify(value)).toBe(false);
  });
});
