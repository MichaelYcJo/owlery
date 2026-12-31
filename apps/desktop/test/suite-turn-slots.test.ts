// layer: logic
// The machine's slots a run of the launcher takes (`scripts/suite-turn.mjs`),
// called in the case's own process: the count a run asks, by the tree's counts
// and by the counts a run that measures names, the port of the turn, and the
// slots' own arms on ports of the loopback address that the
// case listens on itself. The cases that start the launcher stand in
// `apps/desktop/test/suite-turn.test.ts`.
import type { Server, Socket } from "node:net";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { readWords } from "../scripts/launcher-words.mjs";
import { PLACES } from "../scripts/suite-line.mjs";
import { UNASKED_MS } from "../scripts/suite-port.mjs";
import { TURN_PORT, slotsAsked, takeSlots, turnPort } from "../scripts/suite-turn.mjs";
import { APP_DIR, cannotAsk, cleanups, connecting, free, freePorts, lineOn, occupy, starts, takesSpare, until, waits, waitsForSlots } from "./suite-ports";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the slots a run asks", () => {
  it("asks one slot for each file of `process`, `daemon`, `pty` and `app` its words select, at most the configuration's count for those layers and the machine's cores, and none for files of `logic` alone, whatever option stands beside a file (R9, R12, R14, #581)", async () => {
    const files = filesByLayer(APP_DIR);
    const ask = async (words: string[], cores = 12): Promise<number> => slotsAsked(await readWords(words), files, APP_DIR, APP_DIR, cores);
    const [logic = "", second = ""] = files.logic;
    const [processFile = ""] = files.process;
    // A `pty` file, and a `daemon` file, whose name no other path of a file that takes a slot holds.
    const slotted = [...files.process, ...files.daemon, ...files.pty, ...files.app];
    const alone = (of: string[]): string => of.find((file) => slotted.filter((other) => other.includes(file.slice("test/".length))).length === 1) ?? "";
    const pty = alone(files.pty);
    const daemonFile = alone(files.daemon);
    const name = pty.slice("test/".length);
    const [app = ""] = files.app;
    expect([logic, second, processFile, daemonFile, pty, app].every((file) => file !== ""), "the tree holds files of each layer").toBe(true);
    // Each option with its value, as one word and as two, before the file and after it, changes no slot (S1 of #581).
    const valued = [["-t", "a case"], ["--testNamePattern", "a case"], ["--bail", "1"], ["--reporter", "default"], ["--shard", "1/3"], ["--retry", "2"]].flatMap(([option = "", value = ""]) => [[option, value], [`${option}=${value}`]]);
    const beside = valued.flatMap((option): [string, string[], number][] => [
      ["S1 of #581", [...option, logic], 0],
      ["S1 of #581", [logic, ...option], 0],
      ["S1 of #581", [...option, pty], 1],
      ["S1 of #581", [pty, ...option], 1],
    ]);
    // Words that name another root, configuration or folder of tests may run files the tree's layers do not hold (S3 of #581).
    const elsewhere = ["--root", "-r", "--config", "-c", "--dir"].flatMap((option): [string, string[], number][] => [
      ["S3 of #581", [option, "test", logic], 8],
      ["S3 of #581", [`${option}=test`, logic], 8],
    ]);
    const rows: [string, string[], number][] = [
      ...beside,
      ...elsewhere,
      ["S1", [], 8],
      ["S2", [pty], 1],
      ["S2", [processFile], 1],
      ["S2", [logic, pty], 1],
      ["S2", [pty, processFile], 2],
      ["S2", [daemonFile], 1],
      ["S2", [daemonFile, pty, processFile], 3],
      ["S3", [app], 1],
      ["S3", [pty, app], 2],
      ["S4", [logic], 0],
      ["S4", [logic, second], 0],
      ["S5", [name], 1],
      ["S5", [pty.toUpperCase()], 1],
      ["S5", [`./${pty}`], 1],
      ["S5", [`${pty}:12`], 1],
      ["S5", [join(APP_DIR, pty)], 1],
      ["S5", [join(APP_DIR, "test")], 8],
      ["S5", [APP_DIR.slice(0, -2)], 8],
      ["S5", [`./${logic}`, `${processFile}:3`], 1],
      ["S6", ["no-test-file-holds-this-word"], 0],
      ["S7", ["--project", "logic", "--project", "process"], 8],
      ["S7", ["--project=logic"], 0],
      ["S7", ["--project", "pty"], 8],
      ["S7", ["--project", "daemon"], Math.min(files.daemon.length, 8)],
      ["S7", [daemonFile, "--project", "pty"], 0],
      ["S7", ["--project=app"], 6],
      ["S7", ["--project", "logic", "--project", "pty"], 8],
      ["S7", ["--project", "unit"], 8],
      ["S7", ["--project"], 8],
      ["S7", [pty, "--project", "logic"], 0],
      ["S7", [app, "--project=app"], 1],
      ["S8", ["--reporter=default", logic], 0],
      ["S8", ["--shard=1/3", logic], 0],
      ["S8", ["--shard=1/3", pty], 1],
      ["S8", ["--reporter=default"], 8],
      ["S9", ["--", logic], 8],
      // An option that takes no value leaves the word after it a file (S2 of #581).
      ["S2 of #581", ["--watch", logic], 0],
      ["S2 of #581", ["--no-watch", pty], 1],
      ["S2 of #581", ["--coverage", logic], 0],
      // Words vitest's reader refuses, and a file it takes as an option's value (S3 of #581).
      ["S3 of #581", ["--silent", logic], 8],
      ["S3 of #581", ["-u", logic], 8],
      ["S3 of #581", ["--bail", logic], 8],
      ["S3 of #581", ["--dir=test", "--project=app", app], 6],
    ];
    const asked: [string, string[], number][] = [];
    for (const [row, words] of rows) asked.push([row, words, await ask(words)]);
    expect(asked).toEqual(rows);
    // The count of a run of every file follows the cores as the configuration's does, the built-app files' count where it is larger, and never more than the cores.
    const cores: [number, number, number][] = [
      [1, 1, 1],
      [2, 1, 2],
      [3, 2, 3],
      [4, 3, 3],
      [8, 5, 5],
      [10, 7, 7],
      [12, 8, 8],
      [16, 11, 11],
    ];
    expect(await Promise.all(cores.map(async ([count]) => [count, await ask(["--project", "pty"], count), await ask([], count)]))).toEqual(cores);
    expect([await ask(["--project=app"], 2), await ask([pty], 1), await ask([pty, processFile], 1)]).toEqual([2, 1, 1]);
    // No path of the tree holds a capital, so a tree of the case's own reads that the path is lowercased too.
    const capital = { logic: ["test/Logic.test.ts"], process: [], daemon: [], pty: ["test/Terminal.test.ts"], app: [] };
    expect([slotsAsked(await readWords(["terminal"]), capital, APP_DIR, APP_DIR, 12), slotsAsked(await readWords(["logic"]), capital, APP_DIR, APP_DIR, 12)]).toEqual([1, 0]);
  });

  it("asks by the counts a run that measures names, the larger where its files are of both groups (A5)", async () => {
    const files = filesByLayer(APP_DIR);
    const [pty = "", other = ""] = files.pty;
    const [app = ""] = files.app;
    const ask = async (words: string[], before: number, appAtOnce: number): Promise<number> => slotsAsked(await readWords(words), files, APP_DIR, APP_DIR, 12, { before, app: appAtOnce });
    expect(await Promise.all([ask([], 5, 2), ask([], 2, 6), ask(["--project", "pty"], 5, 2), ask(["--project=app"], 5, 2), ask([pty, other, app], 1, 1), ask([pty, other, app], 1, 2), ask([], 12, 12)])).toEqual([5, 6, 5, 2, 1, 2, 12]);
  });
});

describe("the port of the turn", () => {
  it("is the constant where no variable names one, the variable's where it holds a port number, and none where it holds anything else", () => {
    expect(TURN_PORT).toBe(27474);
    expect(turnPort({})).toBe(TURN_PORT);
    expect([turnPort({ OWLERY_TEST_TURN_PORT: "31234" }), turnPort({ OWLERY_TEST_TURN_PORT: "1" }), turnPort({ OWLERY_TEST_TURN_PORT: "65535" })]).toEqual([31234, 1, 65535]);
    for (const value of ["", "0", "65536", "not-a-port", "12.5", " 31234", "31234 ", "-1", "0x10", "123456"]) expect(turnPort({ OWLERY_TEST_TURN_PORT: value }), value).toBeNull();
  });
});

/** The line of the run named `name`, which holds a slot. */
const holdsSlot = (name: string): string => `${JSON.stringify({ is: "suite-turn", pid: 1, folder: APP_DIR, words: [name], since: Date.now() })}\n`;

describe("a run that waits", () => {
  it("names the holder of the turn its line names, with the time it took the turn, and says how long it waited once it holds its slots, which answer with its line, and the turn's port is free (R9)", async () => {
    const port = await freePorts(2);
    const since = new Date(2026, 10, 30, 9, 5, 7).getTime();
    // The holder closes the first two connections after its line, so the run that waits asks the same holder again, and names it once.
    let answered = 0;
    const holder = await occupy(port, (socket) => {
      socket.write(`${JSON.stringify({ is: "suite-turn", pid: 4242, folder: "/a/worktree/apps/desktop", words: [], since })}\n`);
      if (answered++ < 2) socket.end();
    });
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"] }, say: (line) => said.push(line) });
    // A third connection comes once the second's line has been read.
    await until(() => (holder.connections() > 2 ? true : undefined));
    expect(said).toEqual(["test/a.test.ts --shard=1/2 waits for the machine behind 1 run: the whole suite in /a/worktree/apps/desktop holds the turn since 09:05:07."]);
    await holder.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect([taken.held, said.length, said[1]]).toEqual([1, 2, expect.stringMatching(starts("test/a.test.ts --shard=1/2"))]);
    expect(await lineOn(port + 1)).toEqual({ is: "suite-turn", pid: process.pid, folder: APP_DIR, words: ["test/a.test.ts", "--shard=1/2"], since: expect.any(Number) });
    // It lets the turn's port go once it holds its slots, and holds no slot it did not ask for.
    await free(port, port + 2);
  });

  it("waits for the slots a run of its own process holds, says which run holds how many, and takes them when that run lets them go (R10)", async () => {
    const port = await freePorts(2);
    const first = await takeSlots({ port, slots: 2, asked: 2, holder: { pid: 1, folder: APP_DIR, words: [] }, say: () => {} });
    const said: string[] = [];
    const second = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["--shard=2/2"] }, say: (line) => said.push(line) });
    await until(() => (said.length > 0 ? true : undefined));
    first.release();
    const taken = await second;
    cleanups.push(taken.release);
    expect([first.held, taken.held, said]).toEqual([2, 1, [expect.stringMatching(waitsForSlots("--shard=2/2", 1, "the whole suite", 2, 2)), expect.stringMatching(starts("--shard=2/2"))]]);
  });

  it("starts at once beside runs that leave it room, and names each run that holds what it waits for, once (R10)", async () => {
    const port = await freePorts(3);
    const said: Record<string, string[]> = { one: [], two: [], three: [] };
    const take = (name: string, pid: number, asked: number, words: string[]): ReturnType<typeof takeSlots> => takeSlots({ port, slots: 3, asked, holder: { pid, folder: APP_DIR, words }, say: (line) => said[name]?.push(line) });
    const one = await take("one", 1, 1, ["test/one.test.ts"]);
    const two = await take("two", 2, 1, ["test/two.test.ts"]);
    cleanups.push(two.release);
    const three = take("three", 3, 2, []);
    await until(() => (said.three?.length === 2 ? true : undefined));
    expect([one.held, two.held, said.one, said.two, said.three]).toEqual([1, 1, [], [], [expect.stringMatching(waitsForSlots("the whole suite", 2, "test/one.test.ts", 1, 3)), expect.stringMatching(waitsForSlots("the whole suite", 2, "test/two.test.ts", 1, 3))]]);
    one.release();
    const taken = await three;
    cleanups.push(taken.release);
    expect([taken.held, said.three?.length, said.three?.[2]]).toEqual([2, 3, expect.stringMatching(starts("the whole suite"))]);
  });

  it("holds the turn while it waits for many slots, so a later run starts beside it on the slot it does not need, and the next one, which finds none, waits until it has taken its own (R11, S8 of #2223)", async () => {
    const port = await freePorts(3);
    const first = await takeSlots({ port, slots: 3, asked: 2, holder: { pid: 1, folder: APP_DIR, words: ["test/first.test.ts"] }, say: () => {} });
    const order: string[] = [];
    const said: Record<string, string[]> = { second: [], third: [], fourth: [] };
    const take = (name: string, pid: number, asked: number): ReturnType<typeof takeSlots> =>
      takeSlots({ port, slots: 3, asked, holder: { pid, folder: APP_DIR, words: [`test/${name}.test.ts`] }, say: (line) => said[name]?.push(line) }).then((taken) => {
        order.push(name);
        cleanups.push(taken.release);
        return taken;
      });
    const waitsForFirst = expect.stringMatching(waitsForSlots("test/second.test.ts", 2, "test/first.test.ts", 2, 3));
    const waitsBehind = expect.stringMatching(waits("test/fourth.test.ts", "test/second.test.ts"));
    const second = take("second", 2, 2);
    await until(() => (said.second?.length === 1 ? true : undefined));
    const third = await take("third", 3, 1);
    expect([third.held, said.third]).toEqual([1, [takesSpare("test/third.test.ts", 1, "test/second.test.ts", 3)]]);
    const fourth = take("fourth", 4, 1);
    await until(() => (said.fourth?.length === 1 ? true : undefined));
    expect([order, said.second, said.fourth]).toEqual([["third"], [waitsForFirst], [waitsBehind]]);
    first.release();
    expect([(await second).held, order]).toEqual([2, ["third", "second"]]);
    third.release();
    expect([(await fourth).held, order]).toEqual([1, ["third", "second", "fourth"]]);
    expect([said.fourth?.[0], said.fourth?.at(-1)]).toEqual([waitsBehind, expect.stringMatching(starts("test/fourth.test.ts"))]);
  });

  it("asks a run that holds its slots again, says once that it waits for it, and starts without its slots once that run is suspended, letting go the turn and what it took (H1 of #2105)", async () => {
    const port = await freePorts(3);
    let suspended = false;
    const sockets: Socket[] = [];
    const answer = (socket: Socket): void => {
      sockets.push(socket);
      if (!suspended) socket.write(holdsSlot("first"));
    };
    const holders = [await occupy(port + 1, answer), await occupy(port + 2, answer)];
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 3, asked: 3, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineAgainMs: 500, readAgainMs: 50 });
    // It asks for each slot again and again, and leaves no connection of an earlier question open.
    await until(() => (holders.every((holder) => holder.connections() > 6) && sockets.filter((socket) => !socket.destroyed).length < 5 ? true : undefined));
    const waiting = expect.stringMatching(waitsForSlots("next", 3, "first", 2, 3));
    expect(said).toEqual([waiting]);
    suspended = true;
    expect((await taking).held).toBe(0);
    expect(said).toEqual([waiting, expect.stringMatching(/^next starts without the machine's slots: port \d+ is held by a program that is no run of this suite, or by a run of it that is suspended\.$/u)]);
    await free(port, port + 3);
  });

  /** What a run named `next` that asks `asked` of `slots` slots says as it waits for the ones of `first`, `count` of them. */
  const waitsFirst = (asked: number, count: number, slots: number): unknown => expect.stringMatching(waitsForSlots("next", asked, "first", count, slots));

  it("takes free slots at once beside a suspended run that holds the lowest one, asks it nothing and says nothing (S30 of #2170)", async () => {
    const port = await freePorts(3);
    const suspended = await occupy(port + 1);
    const said: string[] = [];
    const taken = await takeSlots({ port, slots: 3, asked: 2, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineWaitMs: 3_600_000 });
    cleanups.push(taken.release);
    expect([taken.held, suspended.connections(), said]).toEqual([2, 0, []]);
    await free(port, port + 4);
  });

  it("asks every holder of the slots it lacks at once, so many slots of one suspended run cost the wait for one line (S29 of #2170)", async () => {
    const port = await freePorts(4);
    const suspended = [await occupy(port + 1), await occupy(port + 2), await occupy(port + 3)];
    const taking = takeSlots({ port, slots: 4, asked: 2, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: () => {}, lineWaitMs: 3_600_000 });
    // No question ends within the case, so the later ones began beside the first.
    await until(() => (suspended.every((holder) => holder.connections() === 1) ? true : undefined));
    for (const holder of suspended) await holder.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(2);
  });

  it("goes on waiting beside a suspended run while the slots of a run that answers are enough for it, and takes them once they are let go (S28 of #2170)", async () => {
    const beside = async (answersFirst: boolean, port: number): Promise<void> => {
      const sockets: Socket[] = [];
      const suspended = await occupy(port + 1, (socket) => {
        sockets.push(socket);
        if (answersFirst && sockets.length === 1) socket.write(holdsSlot("suspended"));
      });
      const working = [await occupy(port + 2, (socket) => socket.write(holdsSlot("first"))), await occupy(port + 3, (socket) => socket.write(holdsSlot("first")))];
      const said: string[] = [];
      const taking = takeSlots({ port, slots: 3, asked: 2, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineWaitMs: 1_000, lineAgainMs: 1_000, readAgainMs: 50 });
      await until(() => (said.length > 0 ? true : undefined));
      // The run closes the connection on which the suspended one gave its line once a later question ran out.
      if (answersFirst) await until(() => (sockets[0]?.destroyed ? true : undefined));
      // It asks the working run again and again, and the suspended one no more.
      const [asked, last] = [working[0]?.connections() ?? 0, suspended.connections()];
      await until(() => ((working[0]?.connections() ?? 0) > asked + 3 ? true : undefined));
      expect([answersFirst, said.length, suspended.connections()]).toEqual([answersFirst, 1, last]);
      for (const holder of working) await holder.close();
      const taken = await taking;
      cleanups.push(taken.release);
      expect([answersFirst, taken.held, said.at(-1)]).toEqual([answersFirst, 2, expect.stringMatching(starts("next"))]);
      // It leaves no connection to the suspended run open.
      await until(() => (sockets.every((socket) => socket.destroyed) ? true : undefined));
    };
    // The suspended run gave its line once, or never: two machines of three slots beside each other, each with its turn and its line.
    const one = 1 + 3 + PLACES;
    const port = await freePorts(3 + one);
    await Promise.all([beside(true, port), beside(false, port + one)]);
  });

  it("counts a slot again once its holder gives its line, and once it lets the slot go (S32, S33 of #2170)", async () => {
    // The holder gave no line until then, or another line.
    const beside = async (before: string, port: number): Promise<void> => {
      const sockets: Socket[] = [];
      let answers = false;
      const one = await occupy(port + 1, (socket) => {
        sockets.push(socket);
        if (answers) socket.write(holdsSlot("one"));
        else if (before !== "") socket.write(before);
      });
      const others: Socket[] = [];
      let stopped = false;
      const other = await occupy(port + 2, (socket) => {
        others.push(socket);
        if (!stopped) socket.write(holdsSlot("first"));
      });
      const said: string[] = [];
      const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineWaitMs: 1_000, lineAgainMs: 1_000, readAgainMs: 50 });
      await until(() => (said.length > 0 ? true : undefined));
      answers = true;
      if (before === "") sockets[0]?.write(holdsSlot("one"));
      // It asks that holder as it asks any other, so the slot counts, and waits on once the other is suspended.
      const answered = one.connections();
      await until(() => (one.connections() > answered + 2 ? true : undefined));
      stopped = true;
      await until(() => (others[0]?.destroyed ? true : undefined));
      const asked = one.connections();
      await until(() => (one.connections() > asked + 3 ? true : undefined));
      expect([before, said]).toEqual([before, [waitsFirst(1, 1, 2)]]);
      // The slot of the one that gives no line is let go, and the run hears it at once.
      await other.close();
      const taken = await taking;
      cleanups.push(taken.release);
      expect([before, taken.held, said]).toEqual([before, 1, [waitsFirst(1, 1, 2), expect.stringMatching(starts("next"))]]);
      expect(await lineOn(port + 2)).toMatchObject({ words: ["next"] });
    };
    const one = 1 + 2 + PLACES;
    const port = await freePorts(2 + one);
    await Promise.all([beside("", port), beside("hello\n", port + one)]);
  });

  it("takes a slot that a program which is no run of this suite lets go, while it waits for another (S33 of #2170)", async () => {
    // A program that gives another line, which the run has read once it asks again, and one that closes each connection with none, which it has read once a question follows one asked after the time for a line had passed.
    const programs: [(socket: Socket) => unknown, (asked: number[]) => boolean][] = [
      [(socket) => socket.write("hello\n"), (asked) => asked.length > 2],
      [(socket) => socket.destroy(), (asked) => (asked.at(-2) ?? 0) - (asked[0] ?? 0) > 1_000],
    ];
    for (const [answer, isRead] of programs) {
      const port = await freePorts(2);
      const asked: number[] = [];
      const program = await occupy(port + 1, (socket) => {
        asked.push(Date.now());
        answer(socket);
      });
      await occupy(port + 2, (socket) => socket.write(holdsSlot("first")));
      const said: string[] = [];
      const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineWaitMs: 1_000, readAgainMs: 50 });
      await until(() => (isRead(asked) && said.length > 0 ? true : undefined));
      expect(said).toEqual([waitsFirst(1, 1, 2)]);
      await program.close();
      const taken = await taking;
      cleanups.push(taken.release);
      expect([taken.held, await lineOn(port + 1)]).toEqual([1, expect.objectContaining({ words: ["next"] })]);
    }
  });

  it("does not pass a run that holds a slot and answers later than the first question's limit (H1 of #2105)", async () => {
    const port = await freePorts(1);
    // Each question after the first is answered after 1.2 s, where the first has 1 s.
    let answered = 0;
    const holder = await occupy(port + 1, (socket) => {
      const answer = (): void => {
        socket.write(holdsSlot("first"));
        answered++;
      };
      if (answered === 0) answer();
      else setTimeout(answer, 1_200);
    });
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineWaitMs: 1_000, readAgainMs: 50 });
    // A question that follows a late answer.
    await until(() => (answered > 1 && holder.connections() > 2 ? true : undefined));
    expect(said).toHaveLength(1);
    await holder.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect([taken.held, said]).toEqual([1, [expect.stringMatching(waitsForSlots("next", 1, "first", 1, 1)), expect.stringMatching(starts("next"))]]);
  });

  it("takes a slot at once that is let go between two questions, and tries one again whose holder is ending (H1 of #2105)", async () => {
    const port = await freePorts(2);
    const one = await occupy(port + 1, (socket) => socket.write(holdsSlot("first")));
    const two = await occupy(port + 2, (socket) => socket.write(holdsSlot("first")));
    const said: string[] = [];
    // No second question comes within the case.
    const options = { slots: 2, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line: string) => said.push(line), readAgainMs: 3_600_000 };
    const taking = takeSlots({ port, asked: 2, ...options });
    await until(() => (said.length > 0 ? true : undefined));
    await one.close();
    await until(async () => ((await lineOn(port + 1).catch(() => null)) === null ? undefined : true));
    expect([one.connections(), two.connections(), said.length]).toEqual([1, 1, 1]);
    await two.close();
    const taken = await taking;
    expect([taken.held, said]).toEqual([2, [expect.stringMatching(waitsForSlots("next", 2, "first", 2, 2)), expect.stringMatching(starts("next"))]]);
    taken.release();
    // A holder that is ending closes each connection with no line, until its port is free.
    const ending = await occupy(port + 1, (socket) => socket.destroy());
    const again = takeSlots({ port, asked: 2, ...options });
    await until(() => (ending.connections() > 1 ? true : undefined));
    await ending.close();
    const last = await again;
    cleanups.push(last.release);
    expect([last.held, said.length]).toEqual([2, 2]);
  });

  it("starts without its slots where a slot's port is held by a program that is no run of this suite or that never gave its line, or cannot be bound, and lets go what it took (R13)", async () => {
    const port = await freePorts(2);
    const other = await occupy(port + 2, (socket) => socket.write("hello\n"));
    const said: string[] = [];
    const taken = await takeSlots({ port, slots: 2, asked: 2, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => said.push(line), lineWaitMs: 300 });
    expect([taken.held, said]).toEqual([0, [`the whole suite starts without the machine's slots: port ${port + 2} is held by a program that is no run of this suite, or by a run of it that is suspended.`]]);
    await free(port, port + 1);
    await other.close();
    // A program that never gives a line, as a run that was suspended before the first question.
    const silent = await occupy(port + 2);
    const silentSaid: string[] = [];
    const beside = await takeSlots({ port, slots: 2, asked: 2, holder: { pid: process.pid, folder: APP_DIR, words: [] }, say: (line) => silentSaid.push(line), lineWaitMs: 100 });
    expect([beside.held, silentSaid, silent.connections()]).toEqual([0, said, 1]);
    await silent.close();
    // A slot's bind the system refuses with a code of its own, made by the listen the case gives.
    const refusedSaid: string[] = [];
    const listen = (server: Server, at: number): void => {
      if (at === port + 1) server.emit("error", Object.assign(new Error("permission denied"), { code: "EACCES" }));
      else server.listen({ port: at, host: "127.0.0.1", exclusive: true });
    };
    const refused = await takeSlots({ port, slots: 2, asked: 1, holder: { pid: process.pid, folder: APP_DIR, words: ["test/pty.test.ts"] }, say: (line) => refusedSaid.push(line), listen });
    expect([refused.held, refusedSaid]).toEqual([0, [`test/pty.test.ts starts without the machine's slots: port ${port + 1} could not be bound (EACCES).`]]);
    await free(port);
  });

  /** A `listen` that fails with `code` at each port `fails` names, as the system's would, and `tries`, how often a port was tried. */
  const short = (code: string, fails: (port: number) => boolean): { listen: (server: Server, port: number) => void; tries: (port: number) => number } => {
    const tried: number[] = [];
    return {
      tries: (port) => tried.filter((other) => other === port).length,
      listen: (server, port) => {
        tried.push(port);
        if (fails(port)) server.emit("error", Object.assign(new Error("the system is short"), { code }));
        else server.listen({ port, host: "127.0.0.1", exclusive: true });
      },
    };
  };
  const cannotBind = (port: number, code: string, unaskedMs: number, againMs = 40): string => `run cannot bind port ${port}, one of the machine's turn, slots and line (${code}): the machine is short of memory or open files. It tries again every ${againMs / 1000} s, for ${unaskedMs / 1000} s in all.`;

  it("waits where the system is too short to bind its place, the turn or a slot, says so once, and starts beside no run that measures (#2223)", async () => {
    for (const [of, code] of [["place", "ENOBUFS"], ["turn", "ENOMEM"], ["slot", "ENFILE"]] as const) {
      const port = await freePorts(1);
      const said: string[] = [];
      const measures = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["measures"] }, say: () => {} });
      const at = { place: port + 2, turn: port, slot: port + 1 }[of];
      let isShort = true;
      const { listen, tries } = short(code, (to) => isShort && (of === "place" ? to >= at : to === at));
      let held = -1;
      const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, readAgainMs: 40 }).then((taken) => {
        held = taken.held;
        cleanups.push(taken.release);
      });
      await until(() => (tries(at) > 3 ? true : undefined));
      expect([of, held, said]).toEqual([of, -1, [cannotBind(at, code, UNASKED_MS)]]);
      isShort = false;
      await until(() => (said.length > 1 ? true : undefined));
      expect([of, held, said[1]]).toEqual([of, -1, expect.stringMatching(waitsForSlots("run", 1, "measures", 1, 1))]);
      measures.release();
      await taking;
      expect([of, held, said.slice(2)]).toEqual([of, 1, [expect.stringMatching(starts("run"))]]);
    }
  });

  it("waits for a system that stays short once for all its ports, and then goes on as where the port cannot be bound (#2223)", async () => {
    // The last waits no longer than that in all, however long it would rest between two tries.
    for (const [of, readAgainMs, tried] of [["every port", 40, 4], ["slot", 40, 4], ["slot", 3_600_000, 2]] as const) {
      const port = await freePorts(1);
      const said: string[] = [];
      const { listen, tries } = short("ENOBUFS", (to) => of === "every port" || to === port + 1);
      const from = Date.now();
      const taken = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, readAgainMs, unaskedMs: 200 });
      const at = of === "slot" ? port + 1 : port + 2;
      const placeless = `run has no place in the line of the runs that wait for the machine: port ${at} could not be bound (ENOBUFS).`;
      const without = `run starts without the machine's slots: port ${of === "slot" ? at : port} could not be bound (ENOBUFS).`;
      // The wait for a place leaves none for the turn, which it tries once.
      expect([of, taken.held, said, tries(at) >= tried, tries(port)]).toEqual([of, 0, [cannotBind(at, "ENOBUFS", 200, readAgainMs), ...(of === "slot" ? [without] : [placeless, without])], true, 1]);
      expect(Date.now() - from).toBeGreaterThanOrEqual(190);
      await free(port);
    }
  });

  it("holds no slot while it waits for the system where it went past a suspended holder of the turn (#2223)", async () => {
    const port = await freePorts(2);
    await occupy(port);
    const said: string[] = [];
    let isShort = true;
    const { listen, tries } = short("ENOBUFS", (to) => isShort && to === port + 2);
    const taking = takeSlots({ port, slots: 2, asked: 2, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, lineWaitMs: 100, readAgainMs: 40 });
    await until(() => (tries(port + 2) > 1 ? true : undefined));
    // It binds the first slot anew at each try, and lets it go at once.
    await free(port + 1);
    isShort = false;
    const taken = await taking;
    cleanups.push(taken.release);
    expect([taken.held, said]).toEqual([2, [cannotBind(port + 2, "ENOBUFS", UNASKED_MS), expect.stringMatching(starts("run"))]]);
  });

  it("counts no time in which it was suspended itself as waited for the system (#2223)", async () => {
    const port = await freePorts(1);
    const said: string[] = [];
    let isShort = true;
    const { listen, tries } = short("ENOBUFS", (to) => isShort && to === port + 1);
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, readAgainMs: 40 });
    await until(() => (tries(port + 1) > 1 ? true : undefined));
    const now = performance.now.bind(performance);
    vi.spyOn(performance, "now").mockImplementation(() => now() + UNASKED_MS);
    try {
      const before = tries(port + 1);
      await until(() => (tries(port + 1) > before + 2 || said.length > 1 ? true : undefined));
      expect(said).toEqual([cannotBind(port + 1, "ENOBUFS", UNASKED_MS)]);
    } finally {
      vi.restoreAllMocks();
    }
    isShort = false;
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(1);
  });

  it("tries again at once where a run lets a slot go while it waits for the system (#2223)", async () => {
    const port = await freePorts(2);
    const [one, other] = [await occupy(port + 1, (socket) => socket.write(holdsSlot("one"))), await occupy(port + 2, (socket) => socket.write(holdsSlot("other")))];
    const said: string[] = [];
    let isShort = false;
    const { listen } = short("ENOBUFS", (to) => isShort && to === port + 2);
    const taking = takeSlots({ port, slots: 2, asked: 2, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, readAgainMs: 3_600_000 });
    await until(() => (said.length > 0 ? true : undefined));
    isShort = true;
    const waited = said.length;
    await other.close();
    await until(() => (said.length > waited ? true : undefined));
    expect(said[waited]).toMatch(/^run cannot bind port \d+, .* \(ENOBUFS\)/u);
    isShort = false;
    await one.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(2);
  });

  it("starts at once on the slots the system has room for, beside one it is too short to bind (#2223)", async () => {
    const port = await freePorts(2);
    const said: string[] = [];
    const { listen } = short("ENOBUFS", (to) => to === port + 1);
    const taken = await takeSlots({ port, slots: 2, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen });
    cleanups.push(taken.release);
    expect([taken.held, said]).toEqual([1, []]);
  });

  it("waits for the turn and for its slots while it can ask no holder, says so once, and names each holder once it can ask (#2223)", async () => {
    const port = await freePorts(2);
    const said: string[] = [];
    let used = true;
    const { connect, tries } = connecting(() => (used ? "EADDRNOTAVAIL" : undefined));
    const turn = await occupy(port, (socket) => socket.write(holdsSlot("holder")));
    // One run holds every slot, as one that measures does.
    const slots = [await occupy(port + 1, (socket) => socket.write(holdsSlot("measures"))), await occupy(port + 2, (socket) => socket.write(holdsSlot("measures")))];
    const run = { held: -1 };
    const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 50, lineWaitMs: 100 }).then((taken) => {
      run.held = taken.held;
      cleanups.push(taken.release);
    });
    const cannot = cannotAsk("run", port, "EADDRNOTAVAIL", 50, UNASKED_MS);
    // Longer than the time a holder has to give its line.
    await until(() => (tries(port) > 4 ? true : undefined));
    expect([run.held, said, tries(port + 1)]).toEqual([-1, [cannot], 0]);
    used = false;
    await until(() => (said.length > 1 ? true : undefined));
    expect(said).toEqual([cannot, expect.stringMatching(waits("run", "holder"))]);
    used = true;
    await turn.close();
    await until(() => (tries(port + 1) > 4 && tries(port + 2) > 4 ? true : undefined));
    expect([run.held, said.length]).toEqual([-1, 2]);
    used = false;
    await until(() => (said.length > 2 ? true : undefined));
    expect(said[2]).toMatch(waitsForSlots("run", 1, "measures", 2, 2));
    await slots[0]?.close();
    await taking;
    expect([run.held, said.slice(3)]).toEqual([1, [expect.stringMatching(starts("run"))]]);
  });

  it("takes a slot that frees while it can ask no holder (#2223)", async () => {
    const port = await freePorts(1);
    const { connect, tries } = connecting(() => "EADDRNOTAVAIL");
    const slot = await occupy(port + 1, (socket) => socket.write(holdsSlot("working")));
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: () => {}, connect, readAgainMs: 50 });
    await until(() => (tries(port + 1) > 2 ? true : undefined));
    await slot.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(1);
  });

  it("takes the holder of the turn and of a slot for a suspended run once no question reached it for as long as it waits for one, so an error that stays ends in its slots, or in a start without them that says why (#2223)", async () => {
    for (const asked of [1, 2]) {
      const port = await freePorts(2);
      const said: string[] = [];
      const { connect } = connecting(() => "EPERM");
      await occupy(port, (socket) => socket.write(holdsSlot("holder")));
      await occupy(port + 1, (socket) => socket.write(holdsSlot("working")));
      const taken = await takeSlots({ port, slots: 2, asked, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 50, unaskedMs: 300 });
      cleanups.push(taken.release);
      const cannot = cannotAsk("run", port, "EPERM", 50, 300);
      expect([taken.held, said]).toEqual(asked === 1 ? [1, [cannot, expect.stringMatching(starts("run"))]] : [0, [cannot, `run starts without the machine's slots: port ${port + 1} is held, and who holds it could not be asked (EPERM).`]]);
    }
  });

  it("counts the time it cannot ask a holder anew where that holder answered in between (#2223)", async () => {
    const port = await freePorts(1);
    const said: string[] = [];
    const sockets: Socket[] = [];
    let used = true;
    const { connect, tries } = connecting(() => (used ? "EADDRNOTAVAIL" : undefined));
    const slot = await occupy(port + 1, (socket) => {
      sockets.push(socket);
      socket.write(holdsSlot("working"));
    });
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 50, lineWaitMs: 7_200_000 });
    await until(() => (said.length > 0 ? true : undefined));
    used = false;
    await until(() => (said.length > 1 ? true : undefined));
    // An hour is no break in its questions here, so the answer alone begins the time anew. The run's connections to the holder end an hour later, while the holder keeps the slot and can be asked no more.
    used = true;
    const now = Date.now;
    vi.spyOn(Date, "now").mockImplementation(() => now() + 3_600_000);
    cleanups.push(() => void vi.restoreAllMocks());
    for (const socket of sockets) socket.destroy();
    const asked = tries(port + 1);
    await until(() => (tries(port + 1) > asked + 3 ? true : undefined));
    expect(said).toEqual([cannotAsk("run", port + 1, "EADDRNOTAVAIL", 50, UNASKED_MS), expect.stringMatching(waitsForSlots("run", 1, "working", 1, 1))]);
    await slot.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(1);
  });

  it("counts the time it cannot ask a port anew after a refused connection, since whoever holds the port next came later (#2223)", async () => {
    const port = await freePorts(1);
    const said: string[] = [];
    const slot = await occupy(port + 1);
    let code = "EADDRNOTAVAIL";
    const { connect, tries } = connecting(() => code);
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 50, lineWaitMs: 7_200_000 });
    await until(() => (said.length > 0 ? true : undefined));
    code = "ECONNREFUSED";
    const before = tries(port + 1);
    await until(() => (tries(port + 1) > before + 1 ? true : undefined));
    // An hour passes, which is no break in the questions here.
    code = "EADDRNOTAVAIL";
    const now = Date.now;
    vi.spyOn(Date, "now").mockImplementation(() => now() + 3_600_000);
    cleanups.push(() => void vi.restoreAllMocks());
    const asked = tries(port + 1);
    await until(() => (tries(port + 1) > asked + 3 || said.length > 1 ? true : undefined));
    expect(said).toEqual([cannotAsk("run", port + 1, "EADDRNOTAVAIL", 50, UNASKED_MS)]);
    await slot.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect(taken.held).toBe(1);
  });

  it("ends its wait for a holder it cannot ask also where that holder resets a connection between two such errors (#2223)", async () => {
    for (const of of ["turn", "slot"]) {
      const port = await freePorts(1);
      const said: string[] = [];
      const at = of === "turn" ? port : port + 1;
      await occupy(at);
      const { connect, tries } = connecting((asked) => (asked === at && tries(at) % 2 === 0 ? "ECONNRESET" : "EADDRNOTAVAIL"));
      const taken = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 50, unaskedMs: 300 });
      cleanups.push(taken.release);
      const cannot = cannotAsk("run", at, "EADDRNOTAVAIL", 50, 300);
      expect([taken.held, said]).toEqual(of === "turn" ? [1, [cannot, expect.stringMatching(starts("run"))]] : [0, [cannot, `run starts without the machine's slots: port ${at} is held, and who holds it could not be asked (EADDRNOTAVAIL).`]]);
    }
  });

  it("goes past a program that takes each connection to the turn or a slot and closes it late with no line, after the time a holder has for its line (#2223)", async () => {
    const start = async (of: "turn" | "slot"): Promise<number> => {
      const port = await freePorts(1);
      await occupy(of === "turn" ? port : port + 1, (socket) => setTimeout(() => socket.destroy(), 1_200));
      const taken = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: () => {}, readAgainMs: 3_600_000 });
      cleanups.push(taken.release);
      return taken.held;
    };
    expect(await Promise.all([start("turn"), start("slot")])).toEqual([1, 0]);
  });

  it("starts without its slots where one program resets each connection to a slot at once and another closes each to a slot late, however long the one waits for the other (#2223)", async () => {
    const port = await freePorts(2);
    await occupy(port + 1, (socket) => socket.destroy());
    await occupy(port + 2, (socket) => setTimeout(() => socket.destroy(), 1_200));
    const taken = await takeSlots({ port, slots: 2, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: () => {}, readAgainMs: 3_600_000 });
    cleanups.push(taken.release);
    expect(taken.held).toBe(0);
  });

  it("tries at once again where the connection to the holder of the turn or of a slot is reset, as one that is ending gives (#2223)", async () => {
    const port = await freePorts(1);
    const said: string[] = [];
    const ending = new Map([[port, await occupy(port)], [port + 1, await occupy(port + 1)]]);
    const { connect, tries } = connecting((at) => {
      const holder = ending.get(at);
      if (holder === undefined) return undefined;
      // The holder is gone once the second question to it was reset.
      if (tries(at) > 1) void holder.close();
      return "ECONNRESET";
    });
    const taken = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), connect, readAgainMs: 3_600_000 });
    cleanups.push(taken.release);
    expect([taken.held, said, tries(port) > 1, tries(port + 1) > 1]).toEqual([1, [], true, true]);
  });
});

describe("the ports a case's own turn stands on", () => {
  it("are no other case's before the case ends, also where both draw the same number", async () => {
    const drawn = vi.spyOn(Math, "random").mockReturnValue(0.5);
    cleanups.push(() => drawn.mockRestore());
    const one = await freePorts(3);
    const other = await freePorts(3);
    expect(Math.abs(other - one)).toBeGreaterThanOrEqual(1 + 3 + PLACES);
  });
});
