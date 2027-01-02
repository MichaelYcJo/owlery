// layer: logic
// How long a stop of the daemon may take (`src/daemon/stop-limit.ts`) and what
// it ends (`src/daemon/under-way.ts`), with steps, ends and a limit each case
// gives in place of the process's own: when the process ends and by which
// end, what is killed first, what a git that deletes puts off, and the line of
// the log; and when the stop's second thread ends a process whose thread a
// call holds (`src/daemon/held-stop.ts`), with the readings each case gives. What a git, a snapshot and a copy do with the end is
// `stop-reads.test.ts`'s, and a real process's end `daemon-stop-hangs.test.ts`'s and `held-stop.test.ts`'s.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETED_WAIT_MS, READS_WAIT_MS, STOP_LIMIT_MS, stopWithin, type StopUses } from "../src/daemon/stop-limit";
import { COMMIT_CLOSE_WAIT_MS } from "../src/daemon/daemon-word";
import { COMMIT_END_GRACE_MS, GIT_LIMIT_MS } from "../src/daemon/bounded-git";
import { SNAPSHOT_END_GRACE_MS } from "../src/daemon/worktree-snapshot";
import { heldStopLine, stopLimitLine } from "../src/daemon/stop-record";
import { CHILDREN_GRACE_MS, type DaemonChild, LIST_LIMIT_MS } from "../src/daemon/daemon-children";
import { PS_LIMIT_MS } from "../src/daemon/process-list";
import { BEAT_MS, HELD_TIMES, type HeldUses, endHeld } from "../src/daemon/held-stop";
import { STOP_WAIT_MS } from "../src/main/daemon-client";
import type * as underWay from "../src/daemon/under-way";
import { pause } from "./waits";

// What a stop ended and when a deletion ended stand for the process, so each case has the two modules anew.
let own: { stopWithin: typeof stopWithin; under: typeof underWay };
beforeEach(async () => {
  vi.resetModules();
  own = { under: await import("../src/daemon/under-way"), stopWithin: (await import("../src/daemon/stop-limit")).stopWithin };
});

/** What a case gives a stop in place of the process's ends: each end is noted in `ends`, and a line of the log in `lines`. */
function noted(more: Partial<StopUses> = {}) {
  const [ends, lines]: [string[], string[]] = [[], []];
  let ended = (): void => {};
  const over = new Promise<void>((resolve) => (ended = resolve));
  const notes = (name: string): void => {
    ends.push(name);
    ended();
  };
  const uses: StopUses = { log: (line) => lines.push(line.replace(/ at \S+Z$/u, "")), exit: (code) => notes(`exit ${String(code)}`), kill: () => notes("kill"), filesAtWork: () => false, ...more };
  return { ends, lines, uses, over };
}

/** One thing under way that notes its end and its kill in `ends`. */
const one = (name: string, ends: string[], deletes = (): boolean => false) => ({ name, deletes, end: () => void ends.push(`end ${name}`), kill: () => void ends.push(`kill ${name}`) });

/** Steps that never end. */
const hangs = (): Promise<void> => new Promise(() => {});

describe("the limit of a stop", () => {
  it("is longer than the time of the acts that write, that of the reads after it and the grace of a git or a snapshot ended then, and the app waits for longer still", () => {
    expect(STOP_LIMIT_MS).toBeGreaterThan(COMMIT_CLOSE_WAIT_MS + READS_WAIT_MS + Math.max(COMMIT_END_GRACE_MS, SNAPSHOT_END_GRACE_MS));
    expect(STOP_WAIT_MS).toBeGreaterThan(STOP_LIMIT_MS);
  });

  it("leaves the second thread's end past each end of its own, and the app waits for longer than that thread takes, with the reading of what the process had started (S21)", () => {
    expect(HELD_TIMES.endMs).toBeGreaterThan(STOP_LIMIT_MS);
    // A first thread that runs has noted it several times within the time that says a call holds it.
    expect(HELD_TIMES.stillMs).toBeGreaterThan(3 * BEAT_MS);
    // The git was seen up to a look and a reading before its end.
    expect(HELD_TIMES.deletedWaitMs - HELD_TIMES.lookMs).toBeGreaterThan(DELETED_WAIT_MS);
    expect(HELD_TIMES.latestMs).toBeGreaterThan(GIT_LIMIT_MS + STOP_LIMIT_MS + COMMIT_END_GRACE_MS + DELETED_WAIT_MS);
    expect(STOP_WAIT_MS).toBeGreaterThan(HELD_TIMES.endMs + LIST_LIMIT_MS + CHILDREN_GRACE_MS);
  });

  it("starts the second thread before its first step, and once, and asks it right before the process ends (S24)", async () => {
    const { ends, uses } = noted({ held: () => (ends.push("second thread"), () => ends.push("unless taken")) });
    await own.stopWithin(async () => void ends.push("step"), 0, uses);
    expect(ends).toEqual(["second thread", "step", "unless taken", "exit 0"]);
  });

  it("ends the process with the stop's code once its steps have ended, and writes no line where nothing was ended", async () => {
    const { ends, lines, uses } = noted();
    await own.stopWithin(async () => {}, 7, uses);
    expect([ends, lines]).toEqual([["exit 7"], []]);
  });

  it("names in one line what it ended where the steps then end by themselves (S15)", async () => {
    const { ends, lines, uses } = noted();
    const readOver = own.under.begins(one("git check-ignore", ends));
    await own.stopWithin(async () => (own.under.endReads(), readOver()), 0, uses);
    expect([ends, lines]).toEqual([["end git check-ignore", "exit 0"], [`the stop of owlery daemon ${String(process.pid)} ended git check-ignore,`]]);
  });

  it("kills what is still under way once its steps have ended by themselves, but for a git that deletes, and names it in the line before it ends by the code", async () => {
    const { ends, lines, uses } = noted();
    for (const name of ["git rev-parse", "gh"]) own.under.begins(one(name, ends));
    own.under.begins(one("git worktree remove", ends, () => true));
    await own.stopWithin(async () => {}, 7, { ...uses, log: (line) => (ends.push("line"), uses.log(line)) });
    expect([ends, lines]).toEqual([["kill git rev-parse", "kill gh", "line", "exit 7"], [`the stop of owlery daemon ${String(process.pid)} ended git rev-parse, gh,`]]);
  });

  it.each([["ends", false, "exit 0"], ["does not end", true, "kill"]])("kills what starts while it waits for a file request, whether the request %s", async (_request, stays, end) => {
    let looks = 0;
    const { ends, lines, uses } = noted({
      limitMs: 200,
      filesAtWork: () => {
        if (++looks === 2) own.under.begins(one("git rev-parse", ends));
        return stays || looks < 3;
      },
    });
    await own.stopWithin(async () => {}, 0, uses);
    expect([ends, lines]).toEqual([["kill git rev-parse", end], [`the stop of owlery daemon ${String(process.pid)} ended git rev-parse,`]]);
  });

  it("ends the process with 1 where a step throws, with the error in the log", async () => {
    const { ends, lines, uses } = noted();
    await own.stopWithin(() => Promise.reject(new Error("the hooks did not close")), 0, uses);
    expect(ends).toEqual(["exit 1"]);
    expect(lines[0]).toContain("the hooks did not close");
  });

  it("kills the process at the limit where a step does not end, after it asked the second thread and after what still runs, and names in one line what it ended before and what still ran, each once", async () => {
    const { ends, lines, uses, over } = noted({ limitMs: 200, held: () => () => ends.push("unless taken") });
    own.under.begins(one("git check-ignore", ends))();
    const readsOver = [own.under.begins(one("git log", ends)), own.under.begins(one("git log", ends))];
    own.under.endReads();
    for (const end of readsOver) end();
    own.under.begins(one("gh", ends));
    void own.stopWithin(hangs, 0, uses);
    await over;
    expect(ends).toEqual(["end git log", "end git log", "unless taken", "kill gh", "kill"]);
    expect(lines).toEqual([expect.stringMatching(new RegExp(`^the stop of owlery daemon ${String(process.pid)} ended git log and was cut \\d+\\.\\d s after it began, with gh still under way,$`, "u"))]);
  });

  it("waits past the limit for a git that deletes a worktree's files, which neither end reaches, and then for its act to store what became of it", async () => {
    const { ends, lines, uses, over } = noted({ limitMs: 50, deletedWaitMs: 300 });
    const removed = own.under.begins(one("git worktree remove", ends, () => true));
    own.under.endReads();
    void own.stopWithin(hangs, 0, uses);
    // A wait that measures time on purpose: the limit of 50 ms passes within it, and the process stands while git deletes.
    await pause(200, "the limit passed by a deletion");
    expect(ends).toEqual([]);
    const deleted = performance.now();
    removed();
    await over;
    expect(ends).toEqual(["kill"]);
    expect(performance.now() - deleted).toBeGreaterThanOrEqual(299);
    expect(lines[0]).toMatch(/^the stop of owlery daemon \d+ was cut \d+\.\d s after it began, with work it cannot name still under way,$/u);
  });

  it("ends at once with its steps where a git that deletes ended before them", async () => {
    const { ends, uses } = noted({ limitMs: 50 });
    const removed = own.under.begins(one("git worktree remove", ends, () => true));
    await own.stopWithin(
      async () => {
        await pause(100, "a deletion that outlasts the limit");
        removed();
      },
      0,
      uses,
    );
    expect(ends).toEqual(["exit 0"]);
  });

  it("kills the process where a thread of it still holds a file request once the steps have ended, and ends by its code where the request ends meanwhile", async () => {
    const held = noted({ filesAtWork: () => true, limitMs: 100 });
    await own.stopWithin(async () => {}, 0, held.uses);
    expect(held.ends).toEqual(["kill"]);
    let looks = 0;
    const passing = noted({ filesAtWork: () => ++looks < 3 });
    await own.stopWithin(async () => {}, 0, passing.uses);
    expect(passing.ends).toEqual(["exit 0"]);
  });
});

describe("the second thread of a stop", () => {
  const REMOVES: DaemonChild = { pid: 2, parent: 1, leads: true, name: "git", deletes: true };
  const READS: DaemonChild = { pid: 3, parent: 1, leads: true, name: "git", deletes: false };

  /** Runs the thread's end over the readings, whose last one stands for each after it, and gives what it did, in order. The first thread last noted that it runs `runsMs` after the stop began, and notes it once more as reading number `runsAt` is made. */
  async function endOver(readings: (DaemonChild[] | null)[], more: { endMs?: number; latestMs?: number; runsMs?: number; runsAt?: number; uses?: Partial<HeldUses> } = {}): Promise<string[]> {
    const did: string[] = [];
    const shared = new Int32Array([0, more.runsMs ?? 0]) as unknown as Int32Array<SharedArrayBuffer>;
    const began = performance.now();
    let at = 0;
    const uses: HeldUses = {
      children: async () => {
        did.push(shared[0] === 1 ? "reads, taken" : "reads");
        at += 1;
        if (at === more.runsAt) shared[1] = performance.now() - began;
        return readings[Math.min(at, readings.length) - 1] ?? null;
      },
      end: async (children, again) => (did.push(`ends ${children.map(({ pid }) => String(pid)).join(" ")}`), await again(), ["git", "gh"]),
      log: (line) => did.push(line.replace(/^.*(?=since)| at \S+Z$/gu, "")),
      kill: () => did.push("kill"),
      ...more.uses,
    };
    // The clock every thread of the process shares.
    await endHeld({ beganMs: Number(process.hrtime.bigint()) / 1e6, times: { endMs: more.endMs ?? 20, stillMs: 20, deletedWaitMs: 60, latestMs: more.latestMs ?? 60_000, lookMs: 20 }, shared }, uses);
    return did;
  }

  it("reads what the process had started once more after it ended that, writes the line and kills the process", async () => {
    expect(await endOver([[READS]])).toEqual(["reads", "ends 3", "reads, taken", "since a call held the daemon's thread, and ended git, gh,", "kill"]);
  });

  it("reads again where a reading gives nothing, until one gives a list, and ends what that one names with the process (S9)", async () => {
    expect(await endOver([null, null, null, [READS]])).toEqual(["reads", "reads", "reads", "reads", "ends 3", "reads, taken", "since a call held the daemon's thread, and ended git, gh,", "kill"]);
  });

  it("gives each reading after one that gave nothing as long as the press of an end by force has, and the one after the end what is left of it", async () => {
    const limits: number[] = [];
    await endOver([], { uses: { children: async (limitMs) => (limits.push(limitMs), limits.length < 3 ? null : [READS]) } });
    expect(limits.slice(0, 3)).toEqual([LIST_LIMIT_MS, PS_LIMIT_MS, PS_LIMIT_MS]);
    expect(limits).toHaveLength(4);
    expect([limits[3]! <= PS_LIMIT_MS, limits[3]! > LIST_LIMIT_MS]).toEqual([true, true]);
  });

  it("kills the process alone at its latest time where no reading gave anything, and says so", async () => {
    const began = performance.now();
    const did = await endOver([null], { latestMs: 200 });
    expect(performance.now() - began).toBeGreaterThanOrEqual(199);
    expect([new Set(did.slice(0, -2)), did.slice(-2)]).toEqual([new Set(["reads"]), ["since a call held the daemon's thread, with what it had started not read,", "kill"]]);
  });

  it("waits while a reading holds a git that deletes, takes one that gives nothing for no end of it, and ends the rest its time after the last that held it (S23)", async () => {
    // The readings that give nothing last longer than the wait for a git that deletes no more.
    const nothing = Array.from({ length: 5 }, () => null);
    const did = await endOver([[REMOVES], ...nothing, [REMOVES, READS], [READS]]);
    const reads = did.indexOf("ends 3");
    expect(did.slice(0, reads).every((one) => one === "reads")).toBe(true);
    // The ones that held it or gave nothing, and at least one after them.
    expect(reads).toBeGreaterThanOrEqual(nothing.length + 3);
    expect(did.at(-1)).toBe("kill");
  });

  it("ends the process at its latest time whatever git deletes then (S23)", async () => {
    const did = await endOver([[REMOVES, READS]], { latestMs: 100 });
    expect([did.includes("ends 2 3"), did.at(-1)]).toEqual([true, "kill"]);
  });

  it("reads and ends nothing before its own time, though a call holds the first thread from the start", async () => {
    const began = performance.now();
    let readMs = 0;
    await endOver([], { endMs: 200, uses: { children: async () => ((readMs ||= performance.now() - began), [READS]) } });
    // A timer can come a millisecond early, and without the wait the reading comes at about 20 ms.
    expect(readMs).toBeGreaterThan(150);
  });

  it.each([["a git deletes", REMOVES], ["none does", READS]])("ends the process at the latest time also where its first thread still runs, and says that a removal was not over: %s (S23)", async (_what, child) => {
    const began = performance.now();
    const did = await endOver([[child]], { runsMs: 60_000, latestMs: 200 });
    const tookMs = performance.now() - began;
    expect([tookMs >= 200, tookMs < 30_000]).toEqual([true, true]);
    expect(did).toEqual(["reads", `ends ${String(child.pid)}`, "reads, taken", "since the removal or the making of a worktree was not over, and ended git, gh,", "kill"]);
  });

  it.each([["none deletes", READS], ["a git deletes", REMOVES]])("leaves the process to its first thread for as long as that one runs, and where it runs again after a reading: %s (S10)", async (_what, first) => {
    const began = performance.now();
    const did = await endOver([[first], [READS]], { runsMs: 300, runsAt: 1 });
    expect(performance.now() - began).toBeGreaterThan(320);
    expect(did).toEqual(["reads", "reads", "ends 3", "reads, taken", "since a call held the daemon's thread, and ended git, gh,", "kill"]);
  });

  it.each<[string, Partial<HeldUses>]>([
    ["the reading throws", { children: () => Promise.reject(new Error("no")) }],
    ["the log cannot be written", { log: () => { throw new Error("no"); } }],
  ])("kills the process where %s", async (_what, uses) => {
    let killed = 0;
    await endOver([[]], { uses: { ...uses, kill: () => void (killed += 1) } }).catch(() => undefined);
    expect(killed).toBe(1);
  });
});

describe("the line of a stop that ended reads or came to its limit", () => {
  const AT = new Date(Date.UTC(2026, 11, 30, 9, 30));

  it("names what the stop ended, and at the limit what still ran, or that it cannot name it (S15)", () => {
    expect(stopLimitLine(4242, AT, { stopped: ["git check-ignore", "git log"], cut: null })).toBe("the stop of owlery daemon 4242 ended git check-ignore, git log, at 2026-12-30T09:30:00.000Z");
    expect(stopLimitLine(4242, AT, { stopped: ["git status"], cut: { afterMs: 10_004, still: ["gh", "git worktree list"] } })).toBe("the stop of owlery daemon 4242 ended git status and was cut 10.0 s after it began, with gh, git worktree list still under way, at 2026-12-30T09:30:00.000Z");
    expect(stopLimitLine(4242, AT, { stopped: [], cut: { afterMs: 10_004, still: [] } })).toBe("the stop of owlery daemon 4242 was cut 10.0 s after it began, with work it cannot name still under way, at 2026-12-30T09:30:00.000Z");
  });

  it("says that a call held the daemon's thread, or that a removal was not over, after how long the stop was cut, and which programs were ended (S25)", () => {
    const said = (ended: string[] | null, held = true): string => heldStopLine(4242, AT, { afterMs: 12_100, held, ended });
    expect(said([], false)).toBe("the stop of owlery daemon 4242 was cut 12.1 s after it began, since the removal or the making of a worktree was not over, at 2026-12-30T09:30:00.000Z");
    const cut = "the stop of owlery daemon 4242 was cut 12.1 s after it began, since a call held the daemon's thread,";
    expect([said(["git", "gh"]), said([]), said(null)]).toEqual([`${cut} and ended git, gh, at 2026-12-30T09:30:00.000Z`, `${cut} at 2026-12-30T09:30:00.000Z`, `${cut} with what it had started not read, at 2026-12-30T09:30:00.000Z`]);
  });
});
