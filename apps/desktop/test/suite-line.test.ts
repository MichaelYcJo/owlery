// layer: logic
// The line of the runs that wait for the machine's turn
// (`scripts/suite-line.mjs`), called in the case's own process through
// `takeSlots` of `scripts/suite-turn.mjs`, which stands in it, on ports of the
// loopback address of the case's own, some of which the case listens on
// itself. The cases of runs in processes of their own, one of them killed
// while it waits, stand in `apps/desktop/test/suite-turn.test.ts`.
import { createServer, type Server, type Socket } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { PLACES, READ_AGAIN_MS } from "../scripts/suite-line.mjs";
import { LINE_WAIT_MS } from "../scripts/suite-port.mjs";
import { takeSlots, TURN_PORT } from "../scripts/suite-turn.mjs";
import { APP_DIR, cleanups, free, freePorts, lineOn, occupy, starts, until, waits, waitsForNext } from "./suite-ports";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A time between two readings of the line longer than a case may take, so a run goes on only where it hears that another left. */
const NOT_AGAIN = { readAgainMs: 3_600_000 };

type Options = Partial<Omit<Parameters<typeof takeSlots>[0], "port" | "holder" | "say">>;

/** The runs of a case on the turn's port `port` of a machine of `slots` slots: `take` starts one, named `name`, with what it says in `said[name]`, and `order` holds the names in the order the runs held their slots. Each lets its slots go as it starts, unless the case keeps it. */
function world(port: number, slots: number): { take: (name: string, options?: Options & { keep?: boolean; pid?: number }) => ReturnType<typeof takeSlots>; said: Record<string, string[]>; order: string[] } {
  const said: Record<string, string[]> = {};
  const order: string[] = [];
  let pid = 100;
  return {
    said,
    order,
    take: async (name, { keep = false, pid: own = ++pid, ...options } = {}) => {
      const lines: string[] = [];
      said[name] = lines;
      const taken = await takeSlots({ port, slots, asked: 1, holder: { pid: own, folder: APP_DIR, words: [name] }, say: (line) => lines.push(line), ...options });
      order.push(name);
      if (keep) cleanups.push(taken.release);
      else taken.release();
      return taken;
    },
  };
}

/** The line of JSON a run named `name` that waits for the turn on `turn` writes, having taken its place at `since`; or, with no `turn`, a holder of the turn. */
function lineOf(name: string, since: number, turn?: number, pid = 4242): string {
  return `${JSON.stringify({ is: "suite-turn", pid, folder: APP_DIR, words: [name], since, ...(turn === undefined ? {} : { turn }) })}\n`;
}

/** Listens on `port` as a holder of the turn named `name`, whose `close` frees the port and then closes its connections one after another, the newest first, so the run that came last hears first that the turn is free. */
async function holdTurn(port: number, name: string): Promise<{ close: () => Promise<void> }> {
  const sockets: Socket[] = [];
  const server = createServer((socket) => {
    sockets.push(socket);
    socket.on("error", () => {});
    socket.write(lineOf(name, Date.now()));
  });
  await new Promise<void>((resolve) => server.listen({ port, host: "127.0.0.1" }, resolve));
  const close = async (): Promise<void> => {
    const closed = new Promise<void>((resolve) => server.close(() => resolve()));
    for (const socket of sockets.splice(0).reverse()) {
      socket.destroy();
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    await closed;
  };
  cleanups.push(close);
  return { close };
}

/** Resolves once the run `name` said that it waits. */
const waitsNow = (said: Record<string, string[]>, name: string): Promise<true> => until(() => ((said[name]?.length ?? 0) > 0 ? true : undefined));

describe("the line of the runs that wait", () => {
  it("starts them in the order they began to wait, whichever connection the holder closes first and whatever each asks (S1 of #2105)", async () => {
    const port = await freePorts(2);
    const { take, said, order } = world(port, 2);
    const holder = await holdTurn(port, "holder");
    const taken = [];
    for (const [name, asked] of [["first", 2], ["second", 1], ["third", 2], ["fourth", 1]] as const) {
      taken.push(take(name, { asked, ...NOT_AGAIN }));
      await waitsNow(said, name);
    }
    await holder.close();
    await Promise.all(taken);
    expect(order).toEqual(["first", "second", "third", "fourth"]);
    // Each said once how many stood before it, and how long it waited.
    expect(Object.entries(said)).toEqual(order.map((name, at) => [name, [expect.stringMatching(waits(name, "holder", at + 1)), expect.stringMatching(starts(name))]]));
  });

  it("starts a run that comes as the turn frees behind those that wait (S2 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const holder = await holdTurn(port, "holder");
    const first = take("first");
    await waitsNow(said, "first");
    // The new run binds before the one that waits has heard that the turn is free.
    await Promise.all([holder.close(), first, take("new")]);
    expect(order).toEqual(["first", "new"]);
  });

  it("gives each connection the run's line with its turn and the time it took its place, which stays, and holds no place once the run holds its slots (S6 and H1 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    const holder = await holdTurn(port, "holder");
    const from = Date.now();
    const taking = take("run", { keep: true, pid: 7, readAgainMs: 20 });
    await waitsNow(said, "run");
    const line = await lineOn(port + 2);
    expect(line).toEqual({ is: "suite-turn", pid: 7, folder: APP_DIR, words: ["run"], since: expect.any(Number), turn: port });
    const { since } = line as { since: number };
    expect([since >= from, since <= Date.now(), await lineOn(port + 2)]).toEqual([true, true, line]);
    await holder.close();
    expect((await taking).held).toBe(1);
    await free(port, port + 2);
  });

  it("has its places after the machine's last slot, under the ports the cases take, and lets a suspended run be passed within 15 s (S4 of #2105)", () => {
    expect([PLACES, TURN_PORT + 128 + PLACES < 28_000, READ_AGAIN_MS + LINE_WAIT_MS <= 15_000]).toEqual([64, true, true]);
  });

  it("goes past a run that gave its line and answers no more, and past one that never answered, and stands behind it again once it answers (S4 of #2105)", async () => {
    for (const answersFirst of [true, false]) {
      const port = await freePorts(1);
      const { take, said, order } = world(port, 1);
      const sockets: Socket[] = [];
      let resumed = false;
      // The run that is suspended, on the first place: it answers its first connection alone, or none, until it goes on.
      const suspended = await occupy(port + 2, (socket) => {
        sockets.push(socket);
        if (resumed || (answersFirst && sockets.length === 1)) socket.write(lineOf("suspended", 1, port));
      });
      const options = { lineWaitMs: 100, readAgainMs: 50 };
      await take("passes", options);
      expect([order, said.passes?.slice(0, 1)]).toEqual([["passes"], answersFirst ? [expect.stringMatching(waitsForNext("passes", "suspended"))] : []]);
      // The next run waits for the turn with the suspended one passed, which then goes on and answers.
      const holder = await holdTurn(port, "holder");
      const behind = take("behind", options);
      await waitsNow(said, "behind");
      resumed = true;
      for (const socket of sockets) if (!socket.destroyed) socket.write(lineOf("suspended", 1, port));
      const asked = suspended.connections();
      await holder.close();
      // It asks the resumed run again and again, so it stands behind it.
      await until(() => (suspended.connections() > asked + 2 ? true : undefined));
      expect(order).toEqual(["passes"]);
      await suspended.close();
      await behind;
      expect([order, said.behind?.[0]]).toEqual([["passes", "behind"], expect.stringMatching(waits("behind", "holder"))]);
    }
  });

  it("names the run that is next where the turn has no holder, counts it once, and reads the lower process id first of two that came at one time (S5 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const later = await occupy(port + 2, (socket) => socket.write(lineOf("later", 2, port, 12)));
    const earlier = await occupy(port + 3, (socket) => socket.write(lineOf("earlier", 2, port, 11)));
    const taking = take("run");
    await waitsNow(said, "run");
    expect([said.run, order]).toEqual([[expect.stringMatching(waitsForNext("run", "earlier", 2))], []]);
    await earlier.close();
    await later.close();
    await taking;
    expect(said.run).toEqual([expect.stringMatching(waitsForNext("run", "earlier", 2)), expect.stringMatching(starts("run"))]);
  });

  it("waits for no program on a place that is no run of the line, for a line of another turn, or for a run that came later, and waits once for one that gives no line (S8 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    await occupy(port + 2, (socket) => socket.write("hello\n"));
    await occupy(port + 3, (socket) => socket.write(lineOf("elsewhere", 1, port + 1)));
    await occupy(port + 4, (socket) => socket.write(lineOf("a holder's line", 1)));
    await occupy(port + 5, (socket) => socket.write(lineOf("later", Date.now() + 3_600_000, port)));
    const silent = await occupy(port + 6);
    expect((await take("run", { lineWaitMs: 100 })).held).toBe(1);
    expect(said.run).toEqual([]);
    // Two runs before it leave one after the other, each of which has it read the line again, and the silent place is asked once.
    const before = silent.connections();
    const first = await occupy(port + 7, (socket) => socket.write(lineOf("first", 1, port, 1)));
    const second = await occupy(port + 8, (socket) => socket.write(lineOf("second", 2, port, 2)));
    const taking = take("behind", { lineWaitMs: 100 });
    await waitsNow(said, "behind");
    const asked = second.connections();
    await first.close();
    await until(() => (second.connections() > asked ? true : undefined));
    await second.close();
    await taking;
    expect([silent.connections() - before, said.behind?.[0]]).toEqual([1, expect.stringMatching(waitsForNext("behind", "first", 2))]);
  });

  it("waits where every place is held until one frees, and says how many runs hold them (S9 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const one = await occupy(port + 2, (socket) => socket.write(lineOf("one", 1, port, 1)));
    const two = await occupy(port + 3, (socket) => socket.write(lineOf("two", Date.now() + 3_600_000, port, 2)));
    const taking = take("run", { places: 2, keep: true, ...NOT_AGAIN });
    await waitsNow(said, "run");
    expect([said.run, order]).toEqual([[expect.stringMatching(waitsForNext("run", "one", 2))], []]);
    // It takes the place that frees, before the other run, which came later.
    await one.close();
    expect((await taking).held).toBe(1);
    await two.close();
    // A place that frees between the run's try to take it and its question who holds it: the run tries again at once.
    const own = await freePorts(1);
    let tries = 0;
    const listen = (server: Server, at: number): void => {
      if (at === own + 2 && tries++ === 0) server.emit("error", Object.assign(new Error("address in use"), { code: "EADDRINUSE" }));
      else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const again = world(own, 1);
    expect([(await again.take("run", { places: 1, listen, ...NOT_AGAIN })).held, tries, again.said.run]).toEqual([1, 2, []]);
  });

  it("goes on with no place where the system refuses one, says so once, and holds its slots (S9 of #2105)", async () => {
    // Every place is refused, or the first is held by a program and the others are refused.
    for (const heldFirst of [false, true]) {
      const port = await freePorts(1);
      const { take, said } = world(port, 1);
      if (heldFirst) await occupy(port + 2, (socket) => socket.write("hello\n"));
      const listen = (server: Server, at: number): void => {
        if (at > port + (heldFirst ? 2 : 1)) server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" }));
        else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
      };
      expect((await take("run", { listen, keep: true })).held).toBe(1);
      expect(said.run).toEqual([`run has no place in the line of the runs that wait for the machine: port ${port + (heldFirst ? 3 : 2)} could not be bound (EACCES).`]);
      expect(await lineOn(port + 1)).toMatchObject({ is: "suite-turn", words: ["run"] });
    }
  });
});
