// layer: logic
// The turn keeper: how many heavy commands hold a turn on the machine at
// once, and the order those that wait are given theirs, and the giver's second
// run, which starts on its turn alone, and when the daemon's timer that reads
// the load starts and stops. Each case gives the keeper its limit, its clock
// and its reading of the load, and starts no process.
import { describe, expect, it } from "vitest";
import { type Asked, MachineTurns, type TurnPlace, loadTimerMove, overLoad } from "../src/daemon/machine-turns";
import { type HeavyRunTaken, turnGiver } from "../src/daemon/turn-socket";
import { within } from "./waits";

const AT = 1_795_388_700_000;

/** The cores of the machine the cases read. */
const CORES = 4;

/** A keeper of the limit given, on a clock the case moves and with a load the case sets, which keeps what the queue was at each change it told of. A load of null is no reading. */
function keeper(limit: number) {
  let at = AT;
  let load: number | null = 2.5;
  const told: string[][] = [];
  const turns = new MachineTurns({ limit, now: () => at, load: () => load });
  turns.watch(() => told.push(shown(turns)));
  return {
    turns,
    told,
    tick: (ms: number): void => {
      at += ms;
    },
    setLoad: (value: number | null): void => {
      load = value;
    },
  };
}

/** The queue as one line for each ask: its state and its name. */
const shown = (turns: MachineTurns): string[] => turns.queue().map(({ state, name }) => `${state} ${name}`);

/** Asks in a folder of the name's own for a command of that name and place. */
function ask(turns: MachineTurns, name: string, place: TurnPlace, gone?: AbortSignal, alone = false): Asked {
  return turns.ask({ folder: `/work/${name}`, name, place, gone, alone });
}

/** A read of whether the promise has settled: true once it has, and undefined until then, for the waits of `waits.ts`. */
function settledOf(settles: Promise<unknown>): () => true | undefined {
  let settled = false;
  void settles.then(() => (settled = true));
  return () => (settled ? true : undefined);
}

describe("the turns on the machine", () => {
  it("gives the turn that frees to what waits by its place, a broad gate, then a command under review, then one still being built, then one in a folder no work item names, and inside a place to the one that asked first", async () => {
    const { turns, tick } = keeper(1);
    const first = ask(turns, "first", "build");
    expect(first.waits).toBe(false);
    tick(1_000);
    const built = ask(turns, "built", "build");
    tick(1_000);
    const outside = ask(turns, "outside", "outside");
    tick(1_000);
    const reviewed = ask(turns, "reviewed", "review");
    tick(1_000);
    const builtLater = ask(turns, "built later", "build");
    tick(1_000);
    const gate = ask(turns, "gate", "gate");
    expect([built, outside, reviewed, builtLater, gate].map(({ waits }) => waits)).toEqual([true, true, true, true, true]);
    expect(shown(turns)).toEqual(["running first", "waiting gate", "waiting reviewed", "waiting built", "waiting built later", "waiting outside"]);
    expect(turns.queue()[1]).toEqual({ folder: "/work/gate", name: "gate", place: "gate", since: AT + 5_000, state: "waiting" });
    expect(turns.waitOf("/work/built")).toEqual({ name: "built", since: AT + 1_000, ahead: 2 });
    expect(turns.waitOf("/work/gate")).toEqual({ name: "gate", since: AT + 5_000, ahead: 0 });
    expect(turns.waitOf("/work/first")).toBeNull();
    // Each ask says how many go before it while it waits, and nothing once it holds its turn.
    expect([first, gate, reviewed, built, builtLater, outside].map((asked) => asked.ahead())).toEqual([null, 0, 1, 2, 3, 4]);

    const order: string[] = [];
    for (const asked of [first, gate, reviewed, built, builtLater, outside]) {
      const turn = await asked.turn;
      order.push(shown(turns)[0] ?? "");
      turn?.end();
    }
    expect(order).toEqual(["running first", "running gate", "running reviewed", "running built", "running built later", "running outside"]);
    expect(turns.queue()).toEqual([]);
  });

  it("lets as many commands run at once as the limit says, and the next waits with none ahead", async () => {
    const { turns } = keeper(2);
    const asked = ["one", "two", "three"].map((name) => ask(turns, name, "build"));
    expect(asked.map(({ waits }) => waits)).toEqual([false, false, true]);
    expect(shown(turns)).toEqual(["running one", "running two", "waiting three"]);
    expect(turns.waitOf("/work/three")).toEqual({ name: "three", since: AT, ahead: 0 });
    (await asked[1]?.turn)?.end();
    expect(shown(turns)).toEqual(["running one", "running three"]);
    expect(turns.waitOf("/work/three")).toBeNull();
  });

  it("ends a turn whose asker is gone and gives it to the next, drops an ask whose asker went before its turn came, takes no ask whose asker is gone already, and frees nothing more at a second end of one turn", async () => {
    const { turns } = keeper(1);
    const first = new AbortController();
    const second = new AbortController();
    const running = ask(turns, "running", "build", first.signal);
    const leaving = ask(turns, "leaving", "gate", second.signal);
    const next = ask(turns, "next", "build");
    const last = ask(turns, "last", "build");
    expect(turns.waitOf("/work/next")).toEqual({ name: "next", since: AT, ahead: 1 });

    second.abort();
    expect(await leaving.turn).toBeNull();
    expect(shown(turns)).toEqual(["running running", "waiting next", "waiting last"]);
    expect(turns.waitOf("/work/next")).toEqual({ name: "next", since: AT, ahead: 0 });
    expect([leaving.ahead(), next.ahead(), last.ahead()]).toEqual([null, 0, 1]);

    const turn = await running.turn;
    first.abort();
    expect(shown(turns)).toEqual(["running next", "waiting last"]);
    turn?.end();
    expect(shown(turns)).toEqual(["running next", "waiting last"]);
    expect(await next.turn).not.toBeNull();

    const gone = new AbortController();
    gone.abort();
    const late = ask(turns, "late", "gate", gone.signal);
    expect(await late.turn).toBeNull();
    expect(shown(turns)).toEqual(["running next", "waiting last"]);
    void last;
  });

  it("stops no command when the limit is lowered while two run, and gives the next turn once fewer run than the new limit", async () => {
    const { turns } = keeper(2);
    const [one, two, three] = ["one", "two", "three"].map((name) => ask(turns, name, "build"));
    turns.setLimit(1);
    expect(shown(turns)).toEqual(["running one", "running two", "waiting three"]);
    (await one?.turn)?.end();
    expect(shown(turns)).toEqual(["running two", "waiting three"]);
    (await two?.turn)?.end();
    expect(shown(turns)).toEqual(["running three"]);
    expect(await three?.turn).not.toBeNull();
  });

  it("gives the next turn at once where the limit is raised, to the first in the order", async () => {
    const { turns } = keeper(1);
    ask(turns, "one", "build");
    ask(turns, "two", "build");
    const gate = ask(turns, "gate", "gate");
    turns.setLimit(2);
    expect(shown(turns)).toEqual(["running one", "running gate", "waiting two"]);
    expect(await gate.turn).not.toBeNull();
  });

  it("starts an ask that must run alone only once no other command runs, and starts no other while it waits or runs, though the limit has room", async () => {
    const { turns } = keeper(2);
    const running = ask(turns, "running", "build");
    const alone = ask(turns, "alone", "gate", undefined, true);
    const reviewed = ask(turns, "reviewed", "review");
    expect(shown(turns)).toEqual(["running running", "waiting alone", "waiting reviewed"]);
    (await running.turn)?.end();
    const turn = await alone.turn;
    expect(shown(turns)).toEqual(["running alone", "waiting reviewed"]);
    const late = ask(turns, "late", "gate");
    expect(late.waits).toBe(true);
    turn?.end();
    expect(shown(turns)).toEqual(["running late", "running reviewed"]);
  });

  it("reads the load for a sample only while a command holds a turn", async () => {
    let reads = 0;
    const turns = new MachineTurns({ limit: 1, load: () => (reads++, 3) });
    turns.sample();
    expect(reads).toBe(0);
    const turn = await ask(turns, "held", "build").turn;
    expect(reads).toBe(1);
    turns.sample();
    expect([reads, turn?.highest()]).toEqual([2, 3]);
    turn?.end();
    turns.sample();
    expect(reads).toBe(2);
  });

  it("counts each command that held a turn during any part of a turn, keeps the highest load read while it was held, and reads a turn as over the machine's load where one did or where the load as it was given was above the cores", async () => {
    const { turns, setLoad } = keeper(2);
    const first = await ask(turns, "first", "build").turn;
    const second = await ask(turns, "second", "build").turn;
    setLoad(7);
    turns.sample();
    setLoad(5);
    turns.sample();
    first?.end();
    // A reading after a turn ended is not that turn's.
    setLoad(8);
    turns.sample();
    expect([first?.beside(), second?.beside(), first?.highest(), second?.highest()]).toEqual([1, 1, 7, 8]);
    expect([overLoad(first!, CORES), overLoad(second!, CORES)]).toEqual([true, true]);
    second?.end();
    setLoad(2.5);
    const calm = await ask(turns, "calm", "build").turn;
    expect([calm?.load, calm?.highest(), calm?.beside(), overLoad(calm!, CORES)]).toEqual([2.5, 2.5, 0, false]);
    calm?.end();
    setLoad(CORES + 0.5);
    const loaded = await ask(turns, "loaded", "build").turn;
    expect([loaded?.beside(), overLoad(loaded!, CORES), overLoad(loaded!, null)]).toEqual([0, true, false]);
    loaded?.end();
    setLoad(null);
    const unread = await ask(turns, "unread", "build").turn;
    turns.sample();
    expect([unread?.load, unread?.highest(), overLoad(unread!, CORES)]).toEqual([null, null, false]);
  });

  it("starts a second run on its turn alone at once, whatever the load, with the load read as the turn was given, the highest load counted from it, and the wait of no other command", async () => {
    let load: number | null = CORES * 2 + 1;
    const turns = new MachineTurns({ limit: 2, load: () => load });
    const kept: HeavyRunTaken[] = [];
    const giver = turnGiver(turns, { cores: CORES, now: () => AT, kept: (run) => kept.push(run) });
    const asked = giver.ask({ folder: "/work/gate", name: "gate", place: "gate", alone: true });
    // The load stays over the cores, and the run holds its turn alone and starts on it, with no wait that a later fall of the load would end.
    expect(asked.waits).toBe(false);
    expect(await within(settledOf(asked.turn), { ms: 100 })).toBe(true);
    const turn = (await asked.turn)!;
    expect([turn.load, turn.startedAt]).toEqual([CORES * 2 + 1, AT]);
    load = CORES * 3;
    turns.sample();
    expect(giver.ran(asked, turn, { exitCode: 0, peakFootprint: null })).toEqual({ over: true, highest: CORES * 3, beside: 0, cores: CORES });
    expect(kept).toMatchObject([{ name: "gate", load: CORES * 2 + 1, highestLoad: CORES * 3, alone: true }]);
  });

  it("holds a second run for the turn of a command that holds one, and not for the load", async () => {
    const load = CORES * 2;
    const turns = new MachineTurns({ limit: 2, load: () => load });
    const giver = turnGiver(turns, { cores: CORES, now: () => AT });
    const first = giver.ask({ folder: "/work/build", name: "build", place: "build", alone: false });
    const held = (await first.turn)!;
    const second = giver.ask({ folder: "/work/gate", name: "gate", place: "gate", alone: true });
    expect(second.waits).toBe(true);
    const given = settledOf(second.turn);
    expect(await within(given, { ms: 50 })).toBeUndefined();
    held.end();
    expect(await within(given, { ms: 100 })).toBe(true);
    expect((await second.turn)?.load).toBe(load);
  });

  it("gives each turn the load read when it was given, and tells each watcher of every change once the queue shows it, until the watcher stops watching", async () => {
    const { turns, told, setLoad } = keeper(1);
    const second: string[][] = [];
    const unwatch = turns.watch(() => second.push(shown(turns)));
    const first = ask(turns, "first", "build");
    expect(told).toEqual([["running first"]]);
    const gate = ask(turns, "second", "gate");
    expect(told.at(-1)).toEqual(["running first", "waiting second"]);
    setLoad(7.25);
    const turn = await first.turn;
    expect(turn?.load).toBe(2.5);
    turn?.end();
    expect(told.at(-1)).toEqual(["running second"]);
    expect((await gate.turn)?.load).toBe(7.25);
    expect(second).toEqual(told);
    unwatch();
    turns.setLimit(2);
    expect(told).toHaveLength(4);
    expect(second).toHaveLength(3);
    setLoad(null);
    expect((await ask(turns, "third", "build").turn)?.load).toBeNull();
  });

  it("gives a ready worktree's setup its turn after every other place, only where no other ask waits or holds a turn at another place, and to the one that asked first at `ready`", async () => {
    const { turns, tick } = keeper(1);
    const first = ask(turns, "first", "outside");
    const ready = ask(turns, "ready", "ready");
    tick(1_000);
    const outside = ask(turns, "outside", "outside");
    const readyLater = ask(turns, "ready later", "ready");
    expect(shown(turns)).toEqual(["running first", "waiting outside", "waiting ready", "waiting ready later"]);
    expect([ready.ahead(), readyLater.ahead()]).toEqual([1, 2]);
    (await first.turn)?.end();
    expect(shown(turns)).toEqual(["running outside", "waiting ready", "waiting ready later"]);
    (await outside.turn)?.end();
    expect(shown(turns)).toEqual(["running ready", "waiting ready later"]);
  });

  it("tells a turn held at `ready` that another ask came, whether the ask waits or is given a turn beside it, and takes the turn back itself from no one; it tells no turn at another place, and an ask at `ready` tells no turn at `ready`", async () => {
    const one = keeper(1).turns;
    const held = (await ask(one, "ready", "ready").turn)!;
    expect(ask(one, "queued", "ready").waits).toBe(true);
    expect(held.wanted.aborted).toBe(false);
    const gate = ask(one, "gate", "gate");
    expect([gate.waits, held.wanted.aborted]).toEqual([true, true]);
    expect(shown(one)).toEqual(["running ready", "waiting gate", "waiting queued"]);
    held.end();
    const gateTurn = (await gate.turn)!;
    expect(shown(one)).toEqual(["running gate", "waiting queued"]);
    ask(one, "build", "build");
    expect(gateTurn.wanted.aborted).toBe(false);

    const two = keeper(2).turns;
    const ready = (await ask(two, "ready", "ready").turn)!;
    const otherReady = (await ask(two, "other ready", "ready").turn)!;
    expect([ready.wanted.aborted, otherReady.wanted.aborted]).toEqual([false, false]);
    const build = ask(two, "build", "build");
    expect([build.waits, ready.wanted.aborted, otherReady.wanted.aborted]).toEqual([true, true, true]);
    ready.end();
    const beside = keeper(2).turns;
    const readyBeside = (await ask(beside, "ready", "ready").turn)!;
    const given = ask(beside, "build", "build");
    expect([given.waits, readyBeside.wanted.aborted]).toEqual([false, true]);
    expect(shown(beside)).toEqual(["running ready", "running build"]);
  });

  it("counts a turn held at `ready` in no other turn's count of the commands held beside it, so no check reads the machine as over its load for it", async () => {
    const { turns } = keeper(3);
    const ready = (await ask(turns, "ready", "ready").turn)!;
    const build = (await ask(turns, "build", "build").turn)!;
    const laterAsk = ask(turns, "later ready", "ready");
    expect([build.beside(), overLoad(build, CORES)]).toEqual([0, false]);
    build.end();
    const later = (await laterAsk.turn)!;
    expect([ready.beside(), later.beside()]).toEqual([1, 0]);
  });

  it("gives an ask at `ready` no turn while a turn at another place is held, though the limit has room, so a setup that gave its turn up does not start again beside the command it gave it up to, and gives it once that turn ends", async () => {
    const { turns } = keeper(2);
    const ready = (await ask(turns, "ready", "ready").turn)!;
    const gate = ask(turns, "gate", "gate");
    expect([gate.waits, ready.wanted.aborted]).toEqual([false, true]);
    ready.end();
    const again = ask(turns, "ready again", "ready");
    expect(again.waits).toBe(true);
    expect(shown(turns)).toEqual(["running gate", "waiting ready again"]);
    const gateTurn = (await gate.turn)!;
    expect(gateTurn.beside()).toBe(0);
    gateTurn.end();
    expect(shown(turns)).toEqual(["running ready again"]);
    expect(await within(settledOf(again.turn), { ms: 100 })).toBe(true);
  });
});

describe("the timer that reads the load", () => {
  it("starts where a command holds or waits for a turn, none runs and the daemon is given a reading of the load, stops where none holds or waits and one runs, and stays otherwise", () => {
    expect(loadTimerMove(true, false, true)).toBe("start");
    expect(loadTimerMove(false, true, true)).toBe("stop");
    expect(loadTimerMove(false, true, false)).toBe("stop");
    expect([loadTimerMove(true, true, true), loadTimerMove(true, false, false), loadTimerMove(false, false, true), loadTimerMove(false, false, false), loadTimerMove(true, true, false)]).toEqual(["stay", "stay", "stay", "stay", "stay"]);
  });
});
