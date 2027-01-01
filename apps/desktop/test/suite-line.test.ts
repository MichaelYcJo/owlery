// layer: logic
// The line of the runs that wait for the machine's turn
// (`scripts/suite-line.mjs`), called in the case's own process through
// `takeSlots` of `scripts/suite-turn.mjs`, which stands in it, on ports of the
// loopback address of the case's own, some of which the case listens on
// itself. The cases of runs in processes of their own, one of them killed
// while it waits, stand in `apps/desktop/test/suite-turn.test.ts`.
import { createServer, type Server, type Socket } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PLACES, READ_AGAIN_MS } from "../scripts/suite-line.mjs";
import { ask, LINE_AGAIN_MS, LINE_WAIT_MS, UNASKED_MS } from "../scripts/suite-port.mjs";
import { takeSlots, TURN_PORT } from "../scripts/suite-turn.mjs";
import { APP_DIR, cannotAsk, cleanups, connecting, free, freePorts, lineOn, occupy, starts, until, waits, waitsForNext, waitsForSlots } from "./suite-ports";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A time between two questions to one run longer than a case may take, so a run goes on only where it hears that another left. */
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

  it("takes the turn once it hears that it is free, asking no place again, so a run of an older launcher that hears of it later does not pass it (S1 of #2105)", async () => {
    // Which of the two hears first is the system's to decide, so the case tells the run that came first. An older launcher takes no place and binds the turn's port as its connection to the holder closes.
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const sockets: Socket[] = [];
    const turn = createServer((socket) => {
      sockets.push(socket);
      socket.on("error", () => {});
      socket.write(lineOf("holder", Date.now()));
    });
    await new Promise<void>((resolve) => turn.listen({ port, host: "127.0.0.1" }, resolve));
    cleanups.push(() => {
      for (const socket of sockets) socket.destroy();
      turn.close();
    });
    // A run that came later answers the first reading, and no other until the case ends.
    const later = await occupy(port + 3, (socket) => {
      if (later.connections() === 1) socket.write(lineOf("later", Date.now() + 3_600_000, port));
    });
    const waiting = take("new", NOT_AGAIN);
    await waitsNow(said, "new");
    const heard = await ask(port, Date.now() + LINE_WAIT_MS);
    if (heard.kind !== "holder") throw new Error(`The older launcher read ${heard.kind}.`);
    const older = heard.closed.then(async () => {
      const held = await occupy(port);
      order.push("older");
      await held.close();
    });
    turn.close();
    sockets[0]?.destroy();
    // The older launcher hears it once the first run holds its slots, or once it asks the line again.
    await until(() => (order.length > 0 || later.connections() > 1 ? true : undefined));
    sockets[1]?.destroy();
    await Promise.all([waiting, older]);
    expect([order, later.connections(), sockets.length]).toEqual([["new", "older"], 1, 2]);
  });

  it("reads the line again where a suspended run goes on while the line is read, and stands behind it (S4 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const holder = await holdTurn(port, "holder");
    const sockets: Socket[] = [];
    let resumed = false;
    const suspended = await occupy(port + 2, (socket) => {
      sockets.push(socket);
      if (resumed) socket.write(lineOf("suspended", 1, port));
    });
    // A run that came later. It is silent until the case has it speak, which has the line read again, and that reading ends only once the run has heard the suspended one.
    const others: Socket[] = [];
    const other = await occupy(port + 3, (socket) => {
      others.push(socket);
      const speak = (): unknown => socket.write(lineOf("later", Date.now() + 3_600_000, port));
      if (others.length === 2) {
        resumed = true;
        sockets[0]?.once("close", speak);
        sockets[0]?.write(lineOf("suspended", 1, port));
      } else if (others.length > 2) speak();
    });
    const taking = take("run", { lineWaitMs: 500, readAgainMs: 50 });
    await waitsNow(said, "run");
    others[0]?.write(lineOf("later", Date.now() + 3_600_000, port));
    // The run closes that connection once it has read the line, and reads the places again when the turn is free.
    await until(() => (others[0]?.destroyed ? true : undefined));
    await holder.close();
    await until(() => (suspended.connections() > 1 ? true : undefined));
    const asked = suspended.connections();
    await until(() => (suspended.connections() > asked + 2 ? true : undefined));
    expect([order, other.connections() > 1]).toEqual([[], true]);
    await suspended.close();
    expect((await taking).held).toBe(1);
  });

  it("asks a run that holds the turn again, waits while it answers, and goes past it once it is suspended to take free slots, as does each run behind it (S31 of #2170)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    let suspended = false;
    const sockets: Socket[] = [];
    const holder = await occupy(port, (socket) => {
      sockets.push(socket);
      if (!suspended) socket.write(lineOf("holder", Date.now()));
    });
    const options = { lineAgainMs: 500, readAgainMs: 50 };
    // The first goes past once the holder does not answer again, with no further question, whose limit no case waits out.
    const taking = [take("first", { lineWaitMs: 3_600_000, ...options })];
    await waitsNow(said, "first");
    taking.push(take("second", { lineWaitMs: 500, ...options }));
    await waitsNow(said, "second");
    // Each asks again and again, and leaves no connection of an earlier question open: the one it watches and the newest question are two.
    const asked = holder.connections();
    await until(() => (holder.connections() > asked + 6 && sockets.filter((socket) => !socket.destroyed).length < 5 ? true : undefined));
    expect([order, said.first?.length, said.second?.length]).toEqual([[], 1, 1]);
    suspended = true;
    expect((await Promise.all(taking)).map(({ held }) => held)).toEqual([1, 1]);
    expect(order).toEqual(["first", "second"]);
    expect(said).toEqual({ first: [expect.stringMatching(waits("first", "holder")), expect.stringMatching(starts("first"))], second: [expect.stringMatching(waits("second", "holder", 2)), expect.stringMatching(starts("second"))] });
    await until(() => (sockets.every((socket) => socket.destroyed) ? true : undefined));
  });

  it("waits past a holder of the turn that gives no line for the slots of a run that answers, with its place in the line and no slot, and starts before the runs behind it (S31, S32 of #2170)", async () => {
    const port = await freePorts(3);
    const { take, said, order } = world(port, 3);
    // A program that gives another line holds the turn, which the run goes past as it does a suspended one, with no wait. A suspended run holds the first slot, one that answers the second, and the third is free.
    const turn = await occupy(port, (socket) => socket.write("hello\n"));
    const slot = await occupy(port + 1);
    await occupy(port + 2, (socket) => socket.write(lineOf("working", 1)));
    const options = { lineWaitMs: 1_000, ...NOT_AGAIN };
    const first = take("first", { asked: 2, ...options });
    await waitsNow(said, "first");
    const second = take("second", options);
    await waitsNow(said, "second");
    expect([said, order]).toEqual([{ first: [expect.stringMatching(waitsForSlots("first", 2, "working", 1, 3))], second: [expect.stringMatching(waitsForNext("second", "first"))] }, []]);
    // The first run has tried by now, and holds the free slot no more, so a run that the turn let on takes it.
    const taken = await until(() => occupy(port + 3, (socket) => socket.write(lineOf("other", 1))).catch(() => undefined));
    expect(await lineOn(port + 4)).toMatchObject({ words: ["first"], turn: port });
    // The turn and the first slot free, which is one slot for a run that asks two, and the run behind takes none before it. Then a second one frees.
    await turn.close();
    await slot.close();
    expect(order).toEqual([]);
    await taken.close();
    expect([(await first).held, (await second).held, order]).toEqual([2, 1, ["first", "second"]]);
    expect([said.first?.at(-1), said.second?.at(-1)]).toEqual([expect.stringMatching(starts("first")), expect.stringMatching(starts("second"))]);
  });

  it("stands behind an earlier run of the line that was suspended and goes on, also once it went past the holder of the turn (S31 of #2170)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    // A program that gives another line, which the run goes past as it does a suspended one, with no wait.
    await occupy(port, (socket) => socket.write("hello\n"));
    const working = await occupy(port + 1, (socket) => socket.write(lineOf("working", 1)));
    const sockets: Socket[] = [];
    let resumed = false;
    const earlier = await occupy(port + 2, (socket) => {
      sockets.push(socket);
      if (resumed) socket.write(lineOf("earlier", 1, port));
    });
    const taking = take("run", { lineWaitMs: 1_000, readAgainMs: 50 });
    // It waits for the slot, so it went past both.
    await until(() => (said.run?.some((line) => waitsForSlots("run", 1, "working", 1, 1).test(line)) ? true : undefined));
    resumed = true;
    sockets[0]?.write(lineOf("earlier", 1, port));
    // The run closes that connection once it has read the line.
    await until(() => (sockets[0]?.destroyed ? true : undefined));
    await working.close();
    // It asks the earlier run again and again, so it stands behind it.
    const asked = earlier.connections();
    await until(() => (earlier.connections() > asked + 2 ? true : undefined));
    expect(order).toEqual([]);
    await earlier.close();
    expect((await taking).held).toBe(1);
  });

  it("does not pass a run that holds the turn and answers later than the first question's limit, also where it gave its line while the run waited in the line (H1 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    // Once the run waits, each question is answered after 1.2 s, where the first had 1 s.
    let slow = false;
    let asked = 0;
    const holder = await occupy(port, (socket) => {
      const answer = (): unknown => socket.write(lineOf("holder", Date.now()));
      if (slow) asked++;
      if (slow) setTimeout(answer, 1_200);
      else answer();
    });
    const ahead = await occupy(port + 2, (socket) => socket.write(lineOf("ahead", 1, port, 1)));
    const taking = take("run", { lineWaitMs: 1_000, readAgainMs: 50 });
    await waitsNow(said, "run");
    // The run stands first from here on, and asks again once a late answer has come.
    slow = true;
    await ahead.close();
    await until(() => (asked > 1 ? true : undefined));
    expect([order, said.run]).toEqual([[], [expect.stringMatching(waits("run", "holder", 2))]]);
    await holder.close();
    expect((await taking).held).toBe(1);
  });

  it("asks the holder of the turn no more once it starts without its slots for another reason (S8 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    const sockets: Socket[] = [];
    await occupy(port, (socket) => {
      sockets.push(socket);
      socket.write(lineOf("holder", Date.now()));
    });
    const ahead = await occupy(port + 2, (socket) => socket.write(lineOf("ahead", 1, port, 1)));
    const listen = (server: Server, at: number): void => {
      if (at === port) server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" }));
      else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const taking = take("run", { listen, ...NOT_AGAIN });
    await waitsNow(said, "run");
    await ahead.close();
    expect((await taking).held).toBe(0);
    await until(() => (sockets.every((socket) => socket.destroyed) ? true : undefined));
  });

  it("holds its slots on a turn's port whose line runs past the last port there is (S9 of #2105)", async () => {
    // As many slots as leave the line four ports before the end of the range.
    const port = await freePorts(1);
    const { take, said } = world(port, 65_535 - port - 4);
    expect((await take("run")).held).toBe(1);
    expect(said.run).toEqual([]);
  });

  it("gives each connection the run's line with its turn, how many slots it asks and the time it took its place, which stays, and holds no place once the run holds its slots (S6 and H1 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    const holder = await holdTurn(port, "holder");
    const from = Date.now();
    const taking = take("run", { keep: true, pid: 7, readAgainMs: 20 });
    await waitsNow(said, "run");
    const line = await lineOn(port + 2);
    expect(line).toEqual({ is: "suite-turn", pid: 7, folder: APP_DIR, words: ["run"], since: expect.any(Number), turn: port, asked: 1 });
    const { since } = line as { since: number };
    expect([since >= from, since <= Date.now(), await lineOn(port + 2)]).toEqual([true, true, line]);
    await holder.close();
    expect((await taking).held).toBe(1);
    await free(port, port + 2);
  });

  it("has its places after the machine's last slot, under the ports the cases take, and lets a suspended run be passed within 15 s, and a suspended holder within 20 s (S4 and H1 of #2105)", () => {
    expect([PLACES, TURN_PORT + 128 + PLACES < 28_000, READ_AGAIN_MS + LINE_WAIT_MS <= 15_000, READ_AGAIN_MS + LINE_AGAIN_MS]).toEqual([64, true, true, 20_000]);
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
    // Two runs before it leave one after the other, so it reads the line again, and the silent place is asked once.
    const before = silent.connections();
    const first = await occupy(port + 7, (socket) => socket.write(lineOf("first", 1, port, 1)));
    const second = await occupy(port + 8, (socket) => socket.write(lineOf("second", 2, port, 2)));
    const taking = take("behind", { lineWaitMs: 100 });
    await waitsNow(said, "behind");
    await first.close();
    await second.close();
    await taking;
    expect([silent.connections() - before, said.behind?.[0]]).toEqual([1, expect.stringMatching(waitsForNext("behind", "first", 2))]);
  });

  /** Three runs of the case's own that wait before the case's run, `one` the first of them and `three` the nearest, each on its place after the slot of the turn's port `port`. Each answers a connection while `answers` gives true for its name and how many it had. */
  const threeBefore = async (port: number, answers: (name: string, connections: number) => boolean = () => true): Promise<{ held: Awaited<ReturnType<typeof occupy>>[]; asked: () => number[] }> => {
    const held: Awaited<ReturnType<typeof occupy>>[] = [];
    for (const [at, name] of ["one", "two", "three"].entries()) {
      let connections = 0;
      held.push(await occupy(port + 2 + at, (socket) => (answers(name, ++connections) ? socket.write(lineOf(name, at + 1, port, at + 1)) : undefined)));
    }
    return { held, asked: () => held.map((run) => run.connections()) };
  };

  it("opens no connection as a run before it leaves that is not the nearest, one to the next nearest as the nearest leaves, and reads the line again once none is left (S15 of #2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const { held, asked } = await threeBefore(port);
    const [one, two, three] = held;
    // A run that came later, which only a reading of the whole line asks.
    const later = await occupy(port + 10, (socket) => socket.write(lineOf("later", Date.now() + 3_600_000, port)));
    const taking = take("run", NOT_AGAIN);
    await waitsNow(said, "run");
    expect([asked(), later.connections()]).toEqual([[1, 1, 1], 1]);
    // The case hears of the second run's end on a connection of its own, and then asks each of the others itself, so a question the run had put to one of them would be counted by then.
    const heard = await ask(port + 3, Date.now() + LINE_WAIT_MS);
    if (heard.kind !== "holder") throw new Error(`The case read ${heard.kind}.`);
    await two?.close();
    await heard.closed;
    await lineOn(port + 2);
    await lineOn(port + 4);
    await lineOn(port + 10);
    expect([asked(), later.connections()]).toEqual([[2, 2, 2], 2]);
    // The nearest leaves, so the first is the nearest and is asked, with no wait for the next question's time.
    await three?.close();
    await until(() => ((one?.connections() ?? 0) > 2 ? true : undefined));
    expect([asked(), later.connections(), order]).toEqual([[3, 2, 2], 2, []]);
    await one?.close();
    expect((await taking).held).toBe(1);
    expect(later.connections()).toBe(3);
  });

  it("asks the nearest run before it again and again, and no other (S15 of #2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const { held, asked } = await threeBefore(port);
    const taking = take("run", { readAgainMs: 50 });
    await waitsNow(said, "run");
    await until(() => ((held[2]?.connections() ?? 0) > 4 ? true : undefined));
    expect([asked().slice(0, 2), order]).toEqual([[1, 1], []]);
    for (const run of held.reverse()) await run.close();
    expect((await taking).held).toBe(1);
  });

  it("passes suspended runs one after the other, each as it is the nearest, and stands behind them again once they go on (S16 of #2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    let resumed = false;
    // The first two answer their first connection alone until they go on. The third answers until it leaves.
    const { held, asked } = await threeBefore(port, (name, connections) => name === "three" || resumed || connections === 1);
    const passing = take("passes", { lineWaitMs: 500, ...NOT_AGAIN });
    await waitsNow(said, "passes");
    expect(asked()).toEqual([1, 1, 1]);
    await held[2]?.close();
    expect((await passing).held).toBe(1);
    // The second was asked as it became the nearest, and the first as the second was passed.
    expect([asked().slice(0, 2), order]).toEqual([[2, 2], ["passes"]]);
    resumed = true;
    const behind = take("behind", { readAgainMs: 50 });
    await until(() => ((asked()[1] ?? 0) > 5 ? true : undefined));
    expect([asked()[0], order]).toEqual([3, ["passes"]]);
    await held[1]?.close();
    await until(() => ((asked()[0] ?? 0) > 5 ? true : undefined));
    expect(order).toEqual(["passes"]);
    await held[0]?.close();
    expect((await behind).held).toBe(1);
  });

  it("stands behind a run that gave no line and goes on while it waits behind another (S16 of #2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const sockets: Socket[] = [];
    let resumed = false;
    const suspended = await occupy(port + 2, (socket) => {
      sockets.push(socket);
      if (resumed) socket.write(lineOf("suspended", 1, port));
    });
    const nearest = await occupy(port + 3, (socket) => socket.write(lineOf("nearest", 2, port)));
    const taking = take("run", { lineWaitMs: 500, ...NOT_AGAIN });
    await waitsNow(said, "run");
    resumed = true;
    sockets[0]?.write(lineOf("suspended", 1, port));
    // The run closes that connection once it has read the line.
    await until(() => (sockets[0]?.destroyed ? true : undefined));
    await nearest.close();
    await until(() => (suspended.connections() > 1 ? true : undefined));
    // The reading of the line has asked it, so the run puts no question to it beside that one, and the case's three are the others.
    for (let times = 0; times < 3; times++) await lineOn(port + 2);
    expect([suspended.connections(), order]).toEqual([5, []]);
    await suspended.close();
    expect((await taking).held).toBe(1);
  });

  it("goes on where every run before it leaves between the reading of the line and the watch of the nearest, and where all leave at once (S15 of #2223)", async () => {
    for (const between of [true, false]) {
      const port = await freePorts(1);
      const { take, said, order } = world(port, 1);
      const { held } = await threeBefore(port);
      const closeAll = (): Promise<unknown> => Promise.all(held.map((run) => run.close()));
      // The run asks who holds the turn once it has read the line, and watches the nearest after the answer.
      const turn = await occupy(port, (socket) => {
        const answer = (): unknown => socket.write(lineOf("holder", Date.now()));
        if (between) void closeAll().then(answer);
        else answer();
      });
      const taking = take("run", NOT_AGAIN);
      await waitsNow(said, "run");
      await closeAll();
      await turn.close();
      expect([(await taking).held, order]).toEqual([1, ["run"]]);
    }
  });

  it("asks the runs that hold every place once while it has none (S15 of #2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const { held, asked } = await threeBefore(port);
    // The run tries the first place again at each reading.
    let tries = 0;
    const listen = (server: Server, at: number): void => {
      if (at === port + 2) tries++;
      server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const taking = take("run", { places: 3, readAgainMs: 50, listen });
    await waitsNow(said, "run");
    await until(() => (tries > 4 ? true : undefined));
    expect([asked(), order]).toEqual([[1, 1, 1], []]);
    for (const run of held) await run.close();
    expect((await taking).held).toBe(1);
  });

  it("waits for a held place it cannot ask while the machine has no port left, says so once, and stands behind the run there once it can ask (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const ahead = await occupy(port + 2, (socket) => socket.write(lineOf("ahead", 1, port)));
    let used = true;
    const { connect, tries } = connecting(() => (used ? "EADDRNOTAVAIL" : undefined));
    const taking = take("run", { connect, readAgainMs: 50 });
    await until(() => (tries(port + 2) > 4 ? true : undefined));
    const cannot = cannotAsk("run", port + 2, "EADDRNOTAVAIL", 50, UNASKED_MS);
    // The places nobody holds are not asked again.
    expect([said.run, order, tries(port + 9)]).toEqual([[cannot], [], 1]);
    used = false;
    await until(() => (ahead.connections() > 2 ? true : undefined));
    expect([said.run, order]).toEqual([[cannot, expect.stringMatching(waitsForNext("run", "ahead"))], []]);
    await ahead.close();
    expect((await taking).held).toBe(1);
    expect(said.run?.slice(2)).toEqual([expect.stringMatching(starts("run"))]);
  });

  /** Has the clock of the case's process stand an hour later from now on. */
  const hourLater = (): void => {
    const now = Date.now;
    vi.spyOn(Date, "now").mockImplementation(() => now() + 3_600_000);
    cleanups.push(() => void vi.restoreAllMocks());
  };

  it("counts the time it cannot ask a place anew once the runs that stood before it have left (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const unaskable = await occupy(port + 2, (socket) => socket.write(lineOf("unaskable", 1, port, 1)));
    const nearest = await occupy(port + 3, (socket) => socket.write(lineOf("nearest", 2, port, 2)));
    const { connect, tries } = connecting((at) => (at === port + 2 ? "EADDRNOTAVAIL" : undefined));
    const taking = take("run", { connect, readAgainMs: 50 });
    // It said that it cannot ask the one, and then that it waits behind the other.
    await until(() => ((said.run?.length ?? 0) > 1 ? true : undefined));
    // The nearest run leaves an hour after the one question to the other place.
    hourLater();
    const asked = tries(port + 2);
    await nearest.close();
    await until(() => (tries(port + 2) > asked + 3 || order.length > 0 ? true : undefined));
    expect([asked, order]).toEqual([1, []]);
    await unaskable.close();
    expect((await taking).held).toBe(1);
  });

  it("gives the holder of the turn, and of a slot, its whole time to answer after the run waited in the line again, where a question before that had no answer (#2223)", async () => {
    for (const of of ["turn", "slot"]) {
      const port = await freePorts(1);
      const { take, said, order } = world(port, 1);
      const at = of === "turn" ? port : port + 1;
      let left = false;
      let answered = 0;
      const holder = await occupy(at, (socket) => {
        setTimeout(() => {
          answered++;
          socket.write(lineOf("holder", 1));
        }, 100);
      });
      // Where the slot is asked, a program that gives another line holds the turn, which the run goes past.
      if (of === "slot") await occupy(port, (socket) => socket.write("hello\n"));
      // A run that is suspended until the run was reset at the port once.
      const sockets: Socket[] = [];
      const earlier = await occupy(port + 2, (socket) => {
        sockets.push(socket);
        if (sockets.length > 1) socket.write(lineOf("earlier", 1, port));
      });
      const { connect } = connecting((asked) => {
        if (asked !== at || left) return undefined;
        if (sockets.length === 1) sockets[0]?.write(lineOf("earlier", 1, port));
        return "ECONNRESET";
      });
      const taking = take("run", { connect, lineWaitMs: 1_500, ...NOT_AGAIN });
      // It stands behind the earlier run, which leaves an hour later.
      await waitsNow(said, "run");
      hourLater();
      left = true;
      await earlier.close();
      await until(() => (answered > 0 || order.length > 0 ? true : undefined));
      // The case's own question comes after the run read that answer.
      await lineOn(at);
      expect([of, order]).toEqual([of, []]);
      await holder.close();
      expect([of, (await taking).held]).toEqual([of, 1]);
      vi.restoreAllMocks();
    }
  });

  it("waits for no place that nobody holds where it can ask none, nor for its own (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    const { connect } = connecting(() => "EADDRNOTAVAIL");
    expect((await take("run", { connect, keep: true, ...NOT_AGAIN })).held).toBe(1);
    expect(said.run).toEqual([]);
    // Each place it tried is free again.
    await free(...Array.from({ length: PLACES }, (_, at) => port + 2 + at));
  });

  it("goes past a held place that no question reaches for as long as it has for one, so an error that stays holds it up no longer (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    await occupy(port + 2, (socket) => socket.write(lineOf("ahead", 1, port)));
    const { connect, tries } = connecting(() => "EPERM");
    const from = Date.now();
    // It asks for longer than the break after which its time would begin anew, which is half a second here.
    expect((await take("run", { connect, readAgainMs: 50, lineWaitMs: 400, unaskedMs: 1_000 })).held).toBe(1);
    expect([Date.now() - from >= 1_000, tries(port + 2) > 1, said.run]).toEqual([true, true, [cannotAsk("run", port + 2, "EPERM", 50, 1_000), expect.stringMatching(starts("run"))]]);
  });

  it("goes past a place whose connection is reset, as a run that is ending gives, with no wait (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    await occupy(port + 2, (socket) => socket.write(lineOf("ending", 1, port)));
    const { connect } = connecting((at) => (at === port + 2 ? "ECONNRESET" : undefined));
    expect((await take("run", { connect, ...NOT_AGAIN })).held).toBe(1);
    expect(said.run).toEqual([]);
  });

  it("goes on waiting for the nearest run it can ask no more, whose connection stands, until that run leaves (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const ahead = await occupy(port + 2, (socket) => socket.write(lineOf("ahead", 1, port)));
    let used = false;
    const { connect, tries } = connecting(() => (used ? "EADDRNOTAVAIL" : undefined));
    // The time a run waits for a port it cannot ask is out at the first such answer.
    const taking = take("run", { connect, readAgainMs: 50, unaskedMs: 0 });
    await waitsNow(said, "run");
    used = true;
    const asked = tries(port + 2);
    await until(() => (tries(port + 2) > asked + 4 ? true : undefined));
    expect(order).toEqual([]);
    await ahead.close();
    expect((await taking).held).toBe(1);
    expect(said.run).toEqual([expect.stringMatching(waitsForNext("run", "ahead")), expect.stringMatching(starts("run"))]);
  });

  it("takes a place that frees while it can ask none of those that are held (#2223)", async () => {
    const port = await freePorts(1);
    const { take, said, order } = world(port, 1);
    const one = await occupy(port + 2, (socket) => socket.write(lineOf("one", 1, port)));
    const { connect, tries } = connecting(() => "EADDRNOTAVAIL");
    const taking = take("run", { connect, places: 1, readAgainMs: 50 });
    await until(() => (tries(port + 2) > 2 ? true : undefined));
    expect([said.run, order]).toEqual([[cannotAsk("run", port + 2, "EADDRNOTAVAIL", 50, UNASKED_MS)], []]);
    await one.close();
    expect((await taking).held).toBe(1);
  });

  it("holds no place once it starts without its slots, so the runs behind it go on (S8 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    await occupy(port, (socket) => socket.write("hello\n"));
    await occupy(port + 1, (socket) => socket.write("hello\n"));
    expect((await take("run", { keep: true })).held).toBe(0);
    expect(said.run).toEqual([`run starts without the machine's slots: port ${port + 1} is held by a program that is no run of this suite, or by a run of it that is suspended.`]);
    await free(port + 2);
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
