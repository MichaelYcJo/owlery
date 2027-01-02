// layer: logic
// The slots a run that holds the machine's turn does not need, and the runs
// that wait behind it and start on those (`scripts/suite-spare.mjs`), called
// in the case's own process, most of them through `takeSlots` of
// `scripts/suite-turn.mjs`, on ports of the loopback address of the case's
// own, some of which the case listens on itself. The cases that start
// launchers stand in `apps/desktop/test/suite-turn.test.ts`.
import type { Server, Socket } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { mayAskAll, spareOf, spareSlots } from "../scripts/suite-spare.mjs";
import { takeSlots } from "../scripts/suite-turn.mjs";
import { APP_DIR, cleanups, connecting, free, freePorts, lineOn, occupy, starts, takesSpare, until, waits, waitsForSlots } from "./suite-ports";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The slots of the machine of the cases, as many as the Mac they were written for has cores. */
const SLOTS = 10;

/** A time between two questions longer than a case may take, so a run acts only on what it reads as it comes or hears at once. */
const NOT_AGAIN = { readAgainMs: 3_600_000 };

type Options = Partial<Omit<Parameters<typeof takeSlots>[0], "port" | "holder" | "say">>;

/** The runs of a case on the turn's port `port`: `take` starts one, named `name`, that asks `asked` slots and keeps them until `end`, with what it says in `said[name]`, and `order` holds the names in the order the runs held their slots. */
function world(port: number): { take: (name: string, asked: number, options?: Options) => ReturnType<typeof takeSlots>; end: (name: string) => void; said: Record<string, string[]>; order: string[] } {
  const said: Record<string, string[]> = {};
  const order: string[] = [];
  const release: Record<string, () => void> = {};
  let pid = 100;
  return {
    said,
    order,
    end: (name) => release[name]?.(),
    take: async (name, asked, options = {}) => {
      const lines: string[] = [];
      said[name] = lines;
      const taken = await takeSlots({ port, slots: SLOTS, asked, holder: { pid: ++pid, folder: APP_DIR, words: [name] }, say: (line) => lines.push(line), ...options });
      order.push(name);
      release[name] = taken.release;
      cleanups.push(taken.release);
      return taken;
    },
  };
}

/** Resolves once the run `name` said `count` sentences. */
const saysNow = (said: Record<string, string[]>, name: string, count = 1): Promise<true> => until(() => ((said[name]?.length ?? 0) >= count ? true : undefined));

/** The process ids of the runs that hold each slot after the turn's port `port`, with null for a free one. */
const holdersOf = (port: number): Promise<(number | null)[]> => Promise.all(Array.from({ length: SLOTS }, (_, at) => lineOn(port + 1 + at).then((line) => (line as { pid: number }).pid, () => null)));

/** The line of a holder named `name`, with the fields of `more`. */
const lineOf = (name: string, more: object = {}): string => `${JSON.stringify({ is: "suite-turn", pid: 4242, folder: APP_DIR, words: [name], since: 1, ...more })}\n`;

/** A world in which the run `wide`, which asks `asked` slots, holds the turn and waits for the run `first`, which holds the first 7 of 10. */
async function behindSeven(asked = 7, options: Options = {}): Promise<ReturnType<typeof world> & { port: number; wide: ReturnType<typeof takeSlots> }> {
  const port = await freePorts(SLOTS);
  const runs = world(port);
  await runs.take("first", 7);
  const wide = runs.take("wide", asked, options);
  await saysNow(runs.said, "wide");
  return { ...runs, port, wide };
}

describe("the slots a run with the turn does not need", () => {
  /** What a run that asks `asked` names on a machine whose slots 1 to 10 the letters of `held` give: a run each, with the one that began first being `a`, `.` a free one, `?` one whose holder is not known and `!` one whose holder gave no line. */
  const named = (asked: number, held: string): number[] => {
    const at = [...held].map((letter, index) => ({ letter, slot: index + 1 }));
    const of = (letter: string): number[] => at.filter((slot) => slot.letter === letter).map(({ slot }) => slot);
    const holders = new Map(at.filter(({ letter }) => /[a-z]/u.test(letter)).map(({ letter, slot }) => [slot, { is: "suite-turn" as const, folder: "/", words: [], pid: 200 - letter.charCodeAt(0), since: letter.charCodeAt(0) }]));
    return spareSlots({ ports: at.map(({ slot }) => slot), asked, mine: new Set(of(".")), holders, silent: new Set(of("!")) });
  };

  it("are all but as many as it asks: it keeps those of the runs it cannot start without, then those of the runs that hold the fewest, the one that began first before the others, then free ones, and one whose holder gives no line last (H1 of #2223)", () => {
    const rows: [string, number, string, number[]][] = [
      ["a wide run holds what it needs", 7, "aaaaaaa...", [8, 9, 10]],
      ["small runs hold the rest", 7, "bcdaaaaaaa", [1, 2, 3]],
      ["the wide run holds more than it asks", 6, "aaaaaaa...", [8, 9, 10, 7]],
      ["the wide run holds fewer than it asks", 7, "aaaa......", [8, 9, 10]],
      ["two runs it cannot start without", 8, "aaabbbbb..", [9, 10]],
      ["it can start without the widest", 3, "aaaaaaabcd", [1, 2, 3, 4, 5, 6, 7]],
      ["small runs alone, some slots free", 7, "abcd......", [8, 9, 10]],
      ["small runs alone, the first keep theirs", 7, "jihgfedcba", [1, 2, 3]],
      ["a holder gives no line", 7, "!aaaaaaa..", [9, 10, 1]],
      ["a holder gives no line, and free slots make up what it asks", 7, "!aaaa.....", [9, 10, 1]],
      ["the holder without which it could start, were it not for the one that gives no line", 7, "!aaabcdefg", [9, 10, 1]],
      ["the others are too few without the one that gives no line", 7, "!!!!aaaaaa", [2, 3, 4]],
      ["no holder is known", 7, "???????...", [8, 9, 10]],
    ];
    expect(rows.map(([what, asked, held]) => [what, asked, held, named(asked, held)])).toEqual(rows);
  });

  it("are none for a run of one slot, which takes the first that frees, and none for a run that asks every slot (S10 of #2223)", () => {
    expect([named(1, "aaaaaaabcd"), named(10, "aaaaaaa..."), named(10, "..........")]).toEqual([[], [], []]);
  });

  it("are read from a line only where it names slots of the machine, each once (H1 of #2223)", () => {
    const read = (spare: unknown): number[] => spareOf({ is: "suite-turn", pid: 1, folder: "/", words: [], since: 1, spare: spare as number[] }, 100, 10);
    expect([read([110, 101]), read([])]).toEqual([[110, 101], []]);
    for (const spare of [undefined, null, "101", { 0: 101 }, [100], [111], [101, 111], [101.5], ["101"], [101, 101]]) expect(read(spare), JSON.stringify(spare)).toEqual([]);
  });

  it("are no run's behind one that asks every slot, or does not say how many it asks, as a launcher of an earlier build (S10, S14 of #2223)", () => {
    const line = (asked?: number): Parameters<typeof mayAskAll>[0] => ({ is: "suite-turn", pid: 1, folder: "/", words: [], since: 1, ...(asked === undefined ? {} : { asked }) });
    expect([mayAskAll(line(9), 10), mayAskAll(line(10), 10), mayAskAll(line(), 10)]).toEqual([false, true, true]);
  });
});

describe("a run that waits behind one that does not need every slot", () => {
  it("starts at once on a slot the run with the turn names, says so, and leaves that run its own, which starts as the run it waited for ends (S8 of #2223)", async () => {
    const { port, take, end, said, order, wide } = await behindSeven(7, NOT_AGAIN);
    expect(await lineOn(port)).toMatchObject({ words: ["wide"], spare: [port + 8, port + 9, port + 10] });
    // The wide run holds no slot it does not need, so any of the three is free.
    await free(port + 8, port + 9, port + 10);
    const from = Date.now();
    expect((await take("small", 1, NOT_AGAIN)).held).toBe(1);
    expect([said.small, order]).toEqual([[takesSpare("small", 1, "wide", SLOTS)], ["first", "small"]]);
    const line = (await lineOn(port + 8)) as { since: number };
    expect([line, line.since >= from]).toEqual([{ is: "suite-turn", pid: 103, folder: APP_DIR, words: ["small"], since: expect.any(Number) }, true]);
    // It holds no place of the line, and the turn is still the wide run's.
    await free(port + SLOTS + 1);
    end("first");
    expect([(await wide).held, order]).toEqual([7, ["first", "small", "wide"]]);
    const holders = await holdersOf(port);
    expect([102, 103, null].map((pid) => holders.filter((holder) => holder === pid).length)).toEqual([7, 1, 2]);
    expect(said.wide).toEqual([expect.stringMatching(waitsForSlots("wide", 7, "first", 7, SLOTS)), expect.stringMatching(starts("wide"))]);
  });

  it("goes past the runs that wait before it, and says how long it waited, where the turn comes to a run that names spare slots only later (H2 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, end, said, order } = world(port);
    const again = { readAgainMs: 20 };
    // The holder of the turn names no spare slot, as one that asks one slot or a launcher of an earlier build.
    const holder = await occupy(port, (socket) => socket.write(lineOf("holder")));
    await take("first", 7, { listen: (server, at) => void server.listen({ port: at === port ? 0 : at, host: "127.0.0.1", exclusive: true }) });
    const wide = take("wide", 7, again);
    await saysNow(said, "wide");
    const next = take("next", 8, again);
    await saysNow(said, "next");
    const small = take("small", 2, again);
    await saysNow(said, "small");
    const asked = holder.connections();
    await until(() => (holder.connections() > asked + 6 ? true : undefined));
    expect(order).toEqual(["first"]);
    await holder.close();
    expect((await small).held).toBe(2);
    expect([order, said.small]).toEqual([["first", "small"], [expect.stringMatching(waits("small", "holder", 3)), takesSpare("small", 2, "wide", SLOTS), expect.stringMatching(starts("small"))]]);
    end("first");
    await wide;
    end("wide");
    end("small");
    expect((await next).held).toBe(8);
  });

  it("keeps none of the slots it got where they are fewer than it asks, and starts at the next reading once enough are free (S11 of #2223)", async () => {
    const { port, take, end, order } = await behindSeven();
    await take("one", 1);
    const last = await occupy(port + 10, (socket) => socket.write(lineOf("last")));
    let tries = 0;
    const listen = (server: Server, at: number): void => {
      if (at === port + 10) tries++;
      server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    // The first and the last of the three are held, so it gets the second alone each time.
    const pair = take("pair", 2, { readAgainMs: 20, listen });
    await until(() => (tries > 2 ? true : undefined));
    const between = await until(() => occupy(port + 9, (socket) => socket.write(lineOf("between"))).catch(() => undefined));
    expect(order).toEqual(["first", "one"]);
    await between.close();
    await last.close();
    expect([(await pair).held, order]).toEqual([2, ["first", "one", "pair"]]);
    expect(await holdersOf(port)).toEqual([101, 101, 101, 101, 101, 101, 101, 103, 104, 104]);
    end("one");
  });

  it("tries none where the run with the turn names fewer than it asks (H2 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, order } = world(port);
    const holder = await occupy(port, (socket) => socket.write(lineOf("holder", { spare: [port + 9, port + 10] })));
    const tried: number[] = [];
    const listen = (server: Server, at: number): void => {
      if (at > port && at <= port + SLOTS) tried.push(at);
      server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const run = take("run", 3, { readAgainMs: 20, listen });
    await until(() => (holder.connections() > 3 ? true : undefined));
    expect([order, tried]).toEqual([[], []]);
    await holder.close();
    expect((await run).held).toBe(3);
  });

  it("waits on, and says no more, where the system is too short to bind the slots, and takes one at a later reading (H2 of #2223)", async () => {
    const { port, take, said, order } = await behindSeven();
    let isShort = true;
    let tried = 0;
    const listen = (server: Server, at: number): void => {
      if (isShort && at > port && at <= port + SLOTS) {
        tried++;
        server.emit("error", Object.assign(new Error("the system is short"), { code: "ENOBUFS" }));
      } else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const small = take("small", 1, { readAgainMs: 20, unaskedMs: 40, listen });
    // Each reading tries the three, for longer than the run would wait for such a port it cannot do without.
    await until(() => (tried > 5 * 3 ? true : undefined));
    expect([order, said.small]).toEqual([["first"], [expect.stringMatching(waits("small", "wide"))]]);
    isShort = false;
    expect([(await small).held, said.small?.[1]]).toEqual([1, takesSpare("small", 1, "wide", SLOTS)]);
  });

  it("holds no slot another of several holds that try at once, and each holds what it asked or nothing (S11 of #2223)", async () => {
    const { port, take, end, order, wide } = await behindSeven();
    const pairs = ["a", "b", "c"].map((name) => take(name, 2, { readAgainMs: 40 }));
    await until(() => (order.length > 1 ? true : undefined));
    const [, started = ""] = order;
    // Three slots are spare, so one of the runs fits, and its two are held by it alone.
    const holders = await holdersOf(port);
    expect([order.length, holders.filter((pid) => pid === 103 + ["a", "b", "c"].indexOf(started)).length]).toEqual([2, 2]);
    end("first");
    await wide;
    for (const count of [3, 4]) {
      end(order.at(-1) ?? "");
      if (order.at(-1) === "wide") end(started);
      await until(() => (order.length > count ? true : undefined));
    }
    expect((await Promise.all(pairs)).map(({ held }) => held)).toEqual([2, 2, 2]);
  });

  it("lets go what it took where the run with the turn names it no more once it is asked again (H2 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, order } = world(port);
    // The list the run reads first is old by the time it holds the slot. Each later answer names none, until the case has it name another.
    let spare: number[] = [port + 3];
    const lines: number[][] = [];
    await occupy(port, (socket) => {
      lines.push(spare);
      socket.write(lineOf("wide", { spare }));
      if (lines.length === 1) spare = [];
    });
    const small = take("small", 1, { readAgainMs: 20 });
    await until(() => (lines.length > 3 ? true : undefined));
    expect(order).toEqual([]);
    await free(port + 3);
    spare = [port + 4];
    expect((await small).held).toBe(1);
    expect((await holdersOf(port))[3]).toBe(101);
  });

  it("waits where the run with the turn names no spare slot, as a launcher of an earlier build, and starts at the next reading once it names one (S14 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, said, order } = world(port);
    let more = {};
    const holder = await occupy(port, (socket) => socket.write(lineOf("holder", more)));
    const small = take("small", 1, { readAgainMs: 20 });
    await until(() => (holder.connections() > 3 ? true : undefined));
    expect([said.small, order]).toEqual([[expect.stringMatching(waits("small", "holder"))], []]);
    more = { spare: [port + 6] };
    expect((await small).held).toBe(1);
    expect(said.small?.slice(1)).toEqual([takesSpare("small", 1, "holder", SLOTS), expect.stringMatching(starts("small"))]);
  });

  it("waits where a run before it in the line asks every slot, or does not say how many it asks, and starts once that run is gone (S10, S14 of #2223)", async () => {
    for (const asked of [{ asked: SLOTS }, {}]) {
      const { port, take, said, order } = await behindSeven();
      const ahead = await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("measures", { turn: port, ...asked })));
      const small = take("small", 1, { readAgainMs: 20 });
      await until(() => (ahead.connections() > 3 ? true : undefined));
      expect([asked, said.small, order]).toEqual([asked, [expect.stringMatching(waits("small", "wide", 2))], ["first"]]);
      await ahead.close();
      expect((await small).held).toBe(1);
    }
  });

  it("goes past a run before it in the line that asks fewer than every slot (H2 of #2223)", async () => {
    const { port, take, said } = await behindSeven();
    const ahead = await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("ahead", { turn: port, asked: SLOTS - 1 })));
    expect([(await take("small", 1, NOT_AGAIN)).held, said.small, ahead.connections()]).toEqual([1, [takesSpare("small", 1, "wide", SLOTS)], 1]);
  });

  it("waits while a place of the line is held by a run it cannot ask, which may ask every slot (S10 of #2223)", async () => {
    const { port, take, order } = await behindSeven();
    const ahead = await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("measures", { turn: port, asked: SLOTS })));
    // Another run stands before it that can be asked.
    const nearest = await occupy(port + SLOTS + 2, (socket) => socket.write(lineOf("nearest", { turn: port, asked: 1 })));
    let used = true;
    const { connect, tries } = connecting((at) => (used && at === port + SLOTS + 1 ? "EADDRNOTAVAIL" : undefined));
    const small = take("small", 1, { readAgainMs: 20, connect });
    await until(() => (tries(port) > 3 ? true : undefined));
    expect(order).toEqual(["first"]);
    used = false;
    await ahead.close();
    await nearest.close();
    expect((await small).held).toBe(1);
  });

  it("waits behind a run that asks every slot and holds the turn, until that run has started and ended (S10 of #2223)", async () => {
    const { port, take, end, said, order, wide } = await behindSeven(SLOTS);
    expect(await lineOn(port)).toMatchObject({ words: ["wide"], spare: [] });
    const small = take("small", 1, { readAgainMs: 20 });
    await saysNow(said, "small");
    end("first");
    await wide;
    await saysNow(said, "small", 2);
    expect([order, said.small?.[1]]).toEqual([["first", "wide"], expect.stringMatching(waitsForSlots("small", 1, "wide", SLOTS, SLOTS))]);
    expect(new Set(await holdersOf(port)).size).toBe(1);
    end("wide");
    expect((await small).held).toBe(1);
  });

  it("starts from outside the line too, where every place is held (H2 of #2223)", async () => {
    const { port, take, said } = await behindSeven();
    const places = [await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("one", { turn: port, asked: 1 }))), await occupy(port + SLOTS + 2, (socket) => socket.write(lineOf("two", { turn: port, asked: 1 })))];
    expect((await take("small", 1, { places: 2, ...NOT_AGAIN })).held).toBe(1);
    expect([said.small, places.map((place) => place.connections())]).toEqual([[takesSpare("small", 1, "wide", SLOTS)], [1, 1]]);
  });

  it("asks each run that comes to the turn while it stands in the line, and starts on the spare slots of the first answer that names enough, while a run that asks every slot asks none of them (H2 of #2223)", async () => {
    // It stands in the line, or finds every place of it held.
    for (const places of [undefined, 1]) {
      const port = await freePorts(SLOTS);
      const { take, said, order } = world(port);
      const first = await occupy(port, (socket) => socket.write(lineOf("first")));
      const ahead = await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("ahead", { turn: port, asked: 1 })));
      const { connect, tries } = connecting(() => undefined);
      const ofSmall = connecting(() => undefined);
      let questions = 0;
      /** How many questions the next holder had when the run tried the slot that one names. */
      const heard: number[] = [];
      const binds = (server: Server, at: number): void => {
        if (at === port + 4) heard.push(questions);
        server.listen({ port: at, host: "127.0.0.1", exclusive: true });
      };
      const [small, all] = [take("small", 1, { readAgainMs: 20, places, connect: ofSmall.connect, listen: binds }), places === undefined ? take("all", SLOTS, { readAgainMs: 20, connect, listen: (server, at) => void server.listen({ port: at === port + SLOTS + 2 ? at + 5 : at, host: "127.0.0.1", exclusive: true }) }) : undefined];
      await saysNow(said, "small");
      if (all !== undefined) await saysNow(said, "all");
      await first.close();
      // A question to the first holder that is still under way would reach the next one. The run asks one after the other, so none is once three more came.
      const before = ofSmall.tries(port);
      await until(() => (ofSmall.tries(port) > before + 2 ? true : undefined));
      /** Resolves once `all` asked the run ahead twice more, with how often it asked who holds the turn. */
      const asksOn = async (): Promise<number> => {
        const before = tries(port + SLOTS + 1);
        if (all !== undefined) await until(() => (tries(port + SLOTS + 1) > before + 1 ? true : undefined));
        return tries(port);
      };
      const asked = await asksOn();
      const next = await occupy(port, (socket) => {
        questions++;
        socket.write(lineOf("next", { spare: [port + 4] }));
      });
      expect([places, (await small).held, said.small?.[1], heard[0]]).toEqual([places, 1, takesSpare("small", 1, "next", SLOTS), 1]);
      // The run that asks every slot can take no spare one, so it goes on asking the run ahead alone.
      expect([places, await asksOn(), order]).toEqual([places, asked, ["small"]]);
      await next.close();
      await ahead.close();
      if (all === undefined) continue;
      order.length = 0;
      (await small).release();
      await all;
    }
  });

  it("leaves no connection open and asks nobody again once it started so (H2 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take } = world(port);
    const sockets: Socket[] = [];
    const answers = (line: string) => (socket: Socket): void => {
      sockets.push(socket);
      socket.write(line);
    };
    const holder = await occupy(port, answers(lineOf("wide", { spare: [port + 1] })));
    const ahead = await occupy(port + SLOTS + 1, answers(lineOf("ahead", { turn: port, asked: 1 })));
    await take("small", 1, NOT_AGAIN);
    await until(() => (sockets.every((socket) => socket.destroyed) ? true : undefined));
    // Each connection of the case comes after any the run opened as it left the line: two questions to the holder of the turn, and one to the run ahead.
    await lineOn(port);
    await lineOn(port + SLOTS + 1);
    expect([holder.connections(), ahead.connections()]).toEqual([3, 2]);
  });

  it("closes the connection to a silent place that a reading of the line asked while it started so (H2 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take } = world(port);
    // The first answer names no spare slot, and the second one. The later ones, of which the run waits for one before it starts, come as the case has it.
    const names = lineOf("wide", { spare: [port + 4] });
    let answers = false;
    const waiting: Socket[] = [];
    const holder = await occupy(port, (socket) => {
      if (holder.connections() < 3) socket.write(holder.connections() === 1 ? lineOf("wide") : names);
      else if (answers) socket.write(names);
      else waiting.push(socket);
    });
    const ahead = await occupy(port + SLOTS + 1, (socket) => socket.write(lineOf("ahead", { turn: port, asked: 1 })));
    const small = take("small", 1, { readAgainMs: 40, lineWaitMs: 400 });
    await until(() => (holder.connections() > 2 ? true : undefined));
    // A run that is suspended took a place since the run read the line, and the run ahead leaves, so the line is read again.
    const silent: Socket[] = [];
    await occupy(port + SLOTS + 3, (socket) => void silent.push(socket));
    await ahead.close();
    await until(() => (silent.length > 0 ? true : undefined));
    answers = true;
    for (const socket of waiting) socket.write(names);
    expect((await small).held).toBe(1);
    await until(() => (silent.every((socket) => socket.destroyed) ? true : undefined));
  });
});

describe("a run with the turn that others go past", () => {
  it("starts as soon as the runs that held slots as it got the turn have ended, while later runs keep coming and those that took a spare slot live on (S9 of #2223)", async () => {
    const { port, take, end, said, order, wide } = await behindSeven(7, { readAgainMs: 20 });
    // One takes a spare slot and lives on. The others come one after another, each as the one before it ends.
    await take("lives", 1);
    let stopped = false;
    let count = 0;
    const stream = async (of: string): Promise<void> => {
      for (let at = 0; !stopped; at++) {
        const name = `${of}${at}`;
        await take(name, 1, { readAgainMs: 20 });
        if (!stopped) count++;
        await new Promise((resolve) => setTimeout(resolve, 5));
        end(name);
      }
    };
    const streams = [stream("a"), stream("b"), stream("c")];
    // Far more than spare slots came and went.
    await until(() => (count > 12 ? true : undefined));
    expect([order.includes("wide"), said.wide?.length]).toEqual([false, 1]);
    end("first");
    expect((await wide).held).toBe(7);
    stopped = true;
    // The one that lives on holds its slot, so the wide run did not wait for it.
    expect((await holdersOf(port)).filter((pid) => pid === 103)).toHaveLength(1);
    end("wide");
    await Promise.all(streams);
  });

  it("binds none of the slots it named while they are fewer than it lacks, so a run that comes finds each free (H1 of #2223)", async () => {
    const bound: number[] = [];
    const listen = (server: Server, at: number): void => {
      server.once("listening", () => bound.push(at));
      server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const { connect, tries } = connecting(() => undefined);
    const { port, end, wide } = await behindSeven(7, { readAgainMs: 40, listen, connect });
    // It asks the run it waits for again and again, and tries its slots as often.
    await until(() => (tries(port + 1) > 5 ? true : undefined));
    // It had the three free slots as it came, before it chose.
    expect(bound.filter((at) => at > port && at <= port + SLOTS)).toEqual([port + 8, port + 9, port + 10]);
    end("first");
    expect((await wide).held).toBe(7);
  });

  it("starts on spare slots nobody took where they make up what it lacks, and holds none of them until then (H1 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, end, said } = world(port);
    for (const name of ["one", "two", "three", "four", "five"]) await take(name, 1);
    const wide = take("wide", 7, { readAgainMs: 20 });
    await saysNow(said, "wide", 5);
    expect(await lineOn(port)).toMatchObject({ spare: [port + 8, port + 9, port + 10] });
    await free(port + 8, port + 9, port + 10);
    // It keeps two free slots and lacks five. With one spare slot taken, two that end leave it one short.
    const other = await occupy(port + 10, (socket) => socket.write(lineOf("other")));
    end("one");
    end("two");
    await until(async () => ((await holdersOf(port)).filter((pid) => pid === 106).length === 4 ? true : undefined));
    await free(port + 8, port + 9);
    // No slot it kept frees after that, so it finds the spare one by trying again.
    await other.close();
    expect((await wide).held).toBe(7);
    expect(await holdersOf(port)).toEqual([106, 106, 103, 104, 105, 106, 106, 106, 106, 106]);
  });

  it("names one spare slot less where the holder of one it kept is suspended, waits for either, and names the kept one never (S12 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, said } = world(port);
    let suspended = false;
    const kept = await occupy(port + 1, (socket) => (suspended ? undefined : socket.write(lineOf("suspended", { pid: 1 }))));
    const wideHolder = await Promise.all([2, 3, 4, 5, 6, 7].map((at) => occupy(port + at, (socket) => socket.write(lineOf("first", { pid: 2 })))));
    const later = await Promise.all([8, 9, 10].map((at) => occupy(port + at, (socket) => socket.write(lineOf("later", { pid: at, since: 5 })))));
    const wide = take("wide", 7, { readAgainMs: 20, lineAgainMs: 600, lineWaitMs: 600 });
    await saysNow(said, "wide", 2);
    expect(await lineOn(port)).toMatchObject({ spare: [port + 8, port + 9, port + 10] });
    // It names the runs it waits for, and not the three that hold the spare slots.
    expect(said.wide).toEqual([expect.stringMatching(waitsForSlots("wide", 7, "suspended", 1, SLOTS)), expect.stringMatching(waitsForSlots("wide", 7, "first", 6, SLOTS))]);
    suspended = true;
    await until(async () => (((await lineOn(port)) as { spare: number[] }).spare.length === 2 ? true : undefined));
    expect(await lineOn(port)).toMatchObject({ spare: [port + 9, port + 10] });
    // It asked the holders of the spare slots once, before it named them.
    await until(() => ((later[0]?.connections() ?? 0) > 3 ? true : undefined));
    expect(later.slice(1).map((holder) => holder.connections())).toEqual([1, 1]);
    for (const holder of wideHolder) await holder.close();
    // It holds those six. The slot of the suspended run answers no question of the case.
    await until(async () => (await Promise.all([2, 3, 4, 5, 6, 7].map((at) => lineOn(port + at).then((line) => (line as { pid: number }).pid === 101, () => false)))).every(Boolean) ? true : undefined);
    // The holder that was suspended ends, and the run that came later still holds the slot that was named.
    await kept.close();
    expect((await wide).held).toBe(7);
    expect((await holdersOf(port)).slice(7)).toEqual([8, 9, 10]);
    for (const holder of later) await holder.close();
  });

  it("waits for a slot it named where it names none any more, and takes it as it frees (S12 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, said } = world(port);
    let suspended = false;
    await occupy(port + 1, (socket) => (suspended ? undefined : socket.write(lineOf("suspended", { pid: 1 }))));
    const kept = await occupy(port + 2, (socket) => socket.write(lineOf("kept", { pid: 2 })));
    const wide = take("wide", 9, { readAgainMs: 20, lineAgainMs: 600 });
    await saysNow(said, "wide", 2);
    expect(await lineOn(port)).toMatchObject({ spare: [port + 10] });
    const later = await occupy(port + 10, (socket) => socket.write(lineOf("later", { pid: 3 })));
    suspended = true;
    await until(async () => (((await lineOn(port)) as { spare: number[] }).spare.length === 0 ? true : undefined));
    await saysNow(said, "wide", 3);
    await kept.close();
    await later.close();
    expect((await wide).held).toBe(9);
  });

  it("is held up by no suspended run whose slot it does not wait for (S12 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, end, said } = world(port);
    await take("first", 7);
    const suspended = await occupy(port + 8);
    const wide = take("wide", 7, { lineWaitMs: 500, ...NOT_AGAIN });
    await saysNow(said, "wide");
    // The suspended run's slot is the last one a later run tries.
    expect(await lineOn(port)).toMatchObject({ spare: [port + 9, port + 10, port + 8] });
    expect((await take("small", 2, NOT_AGAIN)).held).toBe(2);
    end("first");
    expect([(await wide).held, suspended.connections()]).toEqual([7, 1]);
  });

  it("lets a run past it take a slot that frees, and takes the first itself where it asks one (H1 of #2223)", async () => {
    const port = await freePorts(SLOTS);
    const { take, end, said, order } = world(port);
    await take("first", 7);
    for (const name of ["one", "two", "three"]) await take(name, 1);
    const single = take("single", 1, NOT_AGAIN);
    await saysNow(said, "single", 4);
    const behind = take("behind", 1, NOT_AGAIN);
    await saysNow(said, "behind");
    end("two");
    await single;
    end("three");
    await behind;
    expect([order.slice(4), said.behind?.[0]]).toEqual([["single", "behind"], expect.stringMatching(waits("behind", "single"))]);
  });
});
