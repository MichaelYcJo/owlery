// layer: daemon
// A work item's chain near its account's usage limit, end to end through a
// daemon on the fake adapter: the read of the values the daemon keeps before
// each stage that runs a session, and the rest it gives the chain, the gate
// that runs whatever they hold, the ruling that waits for the reset, the
// first stage of a later start, an adapter
// that hands over no values, and a stage whose session the limit ended, told
// apart from one that failed and from one a person or the time limit
// stopped. Which value holds, the sentences and the read of a limit end are
// decided in `src/daemon/usage-hold.ts`, whose cases are
// calls in `usage-hold.test.ts`; the cases here keep what only a running
// daemon shows: the values a session hands over, the stages listed, the
// sessions started and the chain's rest. Every session runs on the fake
// adapter, on a temporary repository, and no case starts an agent or a pane.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter, RoleFeature } from "../src/daemon/adapters/adapter";
import { timeWords } from "../src/shared/protocol-accounts";
import type { RoleStage } from "../src/shared/protocol-roles";
import { askBlock, clean, noted, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, NOW, status } from "./chain-work-item";
import { directoryOf } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Two hours after the daemon's clock, when the cases' 5-hour window resets. */
const RESETS = NOW + 2 * 3_600_000;
/** A value of the 5-hour window at 95%, which holds under the default threshold of 90%. */
const NEAR = { status: "ok" as const, used: 0.95, resetsAt: RESETS, window: "five_hour" };
/** A value of the 5-hour window that names the limit reached, as a turn the usage limit stopped hands it over. */
const REACHED = { status: "reached" as const, used: 1, resetsAt: RESETS, window: "five_hour" };
/** The proofer's role, the one each case's round runs as. */
const isProofer = (role?: RoleStage): boolean => role?.role === "proofer";
/** The features of the fake adapter but the hand-over of limit values. */
const NO_LIMITS: readonly RoleFeature[] = ["role-tools", "permission-requests", "accounts", "limit-refresh"];

describe("a chain near its account's usage limit", () => {
  /** The work item `Held work`, built once for the file. */
  const heldWork = world(() => stageWorld("built", ["Held work"]));

  it("rests before the inspection once round 1 handed over a value at 95%, after the gate ran, starts no session and lists no stage, and rests so again at the next start with the stages it listed (S1, S2, S3)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }, { limits: (_prompt, role) => (isProofer(role) ? [NEAR] : []) }));
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    const says = `The chain waits for the usage limit of System default: 5-hour limit at 95%. It goes on once it resets, ${timeWords(RESETS, NOW)}.`;
    expect(await c.startChain(id)).toBe("done");
    const held = await c.chain(id, "rested");
    expect({ ...held, stages: held.stages.map(({ kind, state }) => [kind, state]) }).toEqual({ state: "rested", says, since: NOW, waits: "usage", resumesAt: RESETS, stages: [["round", "finished"], ["gate", "finished"]] });
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    // A start the person makes reads the hold before its first stage, and the stages listed before it stay.
    expect(await c.startChain(id)).toBe("done");
    const again = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && c.messages.filter((m) => m.type === "inbox" && m.workItems.some((item) => item.id === id && item.chain?.state === "running")).length >= 2 ? chain : undefined;
    });
    expect({ ...again, stages: again.stages.map(({ kind, state }) => [kind, state]) }).toEqual({ state: "rested", says, since: NOW, waits: "usage", resumesAt: RESETS, stages: [["round", "finished"], ["gate", "finished"]] });
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
  });

  it("rests before the ruling on round 1's question while round 1's value at 95% holds, with the question in the round's commit, and asks for the ruling in the next run, with no second round (#1969, Q7)", async () => {
    const asks = askBlock({ asks: "Does the greeting end with a full stop?", grounds: "No document names the greeting's end." });
    const { adapter, started } = noted(roles({ proofer: (given) => `${asks}\n${clean(given)}` }, { limits: (_prompt, role) => (isProofer(role) ? [NEAR] : []) }));
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const held = await c.chain(id, "rested");
    expect([held.waits, held.resumesAt, held.stages.map(({ kind, state }) => [kind, state])]).toEqual(["usage", RESETS, [["round", "finished"]]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    expect(git(worktree, "show", `HEAD:${directoryOf(worktree)}/decisions.md`)).toContain("asks: Does the greeting end with a full stop?");
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "done", requestId: 1 });
    const ended = await chainEnds(c, id, "rested", (chain) => chain.atEnd === true);
    expect(ended.stages.slice(0, 3).map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["ruling", "finished"], ["gate", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator", "inspector"]);
  });

  it("runs to its end where the role adapter hands over no limit values, whatever a session says of its account (S5)", async () => {
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: roles({ proofer: clean }, { features: NO_LIMITS, limits: (_prompt, role) => (isProofer(role) ? [REACHED] : []) }) });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const ended = await c.chain(id, "rested");
    expect([ended.waits, ended.atEnd, ended.stages.map(({ kind, state }) => [kind, state])]).toEqual([undefined, true, [["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]]);
  });

  it("lists a round whose session the usage limit ended as failed at that limit, names the account and its reset, and rests the chain until the reset (S9)", async () => {
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: roles({}, { limitEnd: (_prompt, role) => (isProofer(role) ? REACHED : null) }) });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const held = await c.chain(id, "rested");
    const failure = `the usage limit of System default was reached, and it resets ${timeWords(RESETS, NOW)}`;
    expect({ ...held, stages: held.stages.map(({ kind, round, state, failure: why, reached }) => ({ kind, round, state, failure: why, reached })) }).toEqual({ state: "rested", says: `Review round 1 ended at the usage limit of System default. The chain goes on from its last finished stage once the limit resets, ${timeWords(RESETS, NOW)}.`, since: NOW, waits: "usage", resumesAt: RESETS, stages: [{ kind: "round", round: 1, state: "failed", failure, reached: "usage" }] });
  });

  it("stops the chain where the agent named no reset time of the limit that ended its round, and says so (S9)", async () => {
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: roles({}, { limitEnd: (_prompt, role) => (isProofer(role) ? { ...REACHED, resetsAt: null } : null) }) });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const stopped = await c.chain(id, "stopped");
    expect([stopped.says, stopped.waits, stopped.resumesAt, stopped.stages.map(({ state, failure, reached }) => [state, failure, reached])]).toEqual(["Review round 1 ended at the usage limit of System default, and the agent named no reset time, so the chain stopped.", undefined, undefined, [["failed", "the usage limit of System default was reached, and the agent named no reset time", "usage"]]]);
  });

  it("starts again over the draft of a fix pass the usage limit ended, and rests before the next fix pass while the limit holds (S9, Scope item 4)", async () => {
    const crafter = (cwd: string): void => writeFileSync(join(cwd, "draft.txt"), "half of the fix\n");
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: roles({ crafter }, { limitEnd: (_prompt, role) => (role?.role === "crafter" ? REACHED : null) }) });
    const { id, worktree } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const held = await c.chain(id, "rested");
    expect(held.stages.map(({ kind, round, state, reached }) => [kind, round, state, reached])).toEqual([["round", 1, "finished", undefined], ["fix-pass", 1, "failed", "usage"]]);
    expect(status(worktree)).toEqual(["?? draft.txt"]);
    // The draft refuses no start, and the hold the limit left holds the next fix pass.
    expect(await c.startChain(id)).toBe("done");
    const again = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && c.messages.filter((m) => m.type === "inbox" && m.workItems.some((item) => item.id === id && item.chain?.state === "running")).length >= 2 ? chain : undefined;
    });
    expect([again.says, again.resumesAt, again.stages.length]).toEqual([`The chain waits for the usage limit of System default: 5-hour limit at 100%, reached. It goes on once it resets, ${timeWords(RESETS, NOW)}.`, RESETS, 2]);
  });

  describe("a round whose session the daemon holds open until the case ends", () => {
    /** The work items `Stopped here` and `Beside it`, built once for the describe. */
    const both = world(() => stageWorld("built", ["Stopped here", "Beside it"]));
    /** The work item `Held work`, whose run folder keeps a value of System default that names the limit reached at the daemon's clock, so a stage that starts then counts it as arrived at its start. */
    const reachedWork = world(async () => {
      const built = await stageWorld("built", ["Held work"]);
      writeFileSync(join(built.runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [], adding: [], systemLimits: [{ ...REACHED, at: NOW }] }));
      return built;
    });
    /** A round's session that does not end by itself: its work waits until the case's cleanups run, so only a stop ends it. */
    const openRound = (): RoleAdapter => {
      let release!: () => void;
      const open = new Promise<void>((resolve) => {
        release = resolve;
      });
      cleanups.push(() => release());
      return roles({ proofer: clean }, { work: () => open });
    };
    /** The chain once it no longer runs. */
    const settled = (c: Awaited<ReturnType<typeof standing>>["c"], id: number) =>
      c.until(() => {
        const chain = c.workItem(id)?.chain;
        return chain && chain.state !== "running" ? chain : undefined;
      });

    it("stops the chain whose round's session a person stopped after the other work item's round handed over a value that names the limit reached, so the reset starts nothing the person stopped (S9, S10)", async () => {
      const open = openRound();
      const quick = roles({ proofer: clean }, { limits: (_prompt, role) => (isProofer(role) ? [REACHED] : []) });
      const { c, workItems } = await standing(cleanups, ["Stopped here", "Beside it"], { world: both, roleAdapter: { ...quick, start: (options, listener) => (options.cwd.endsWith("stopped-here") ? open : quick).start(options, listener) } });
      const a = workItems.find((item) => item.worktree.endsWith("stopped-here"))!;
      const b = workItems.find((item) => item.worktree.endsWith("beside-it"))!;
      expect(await c.startChain(a.id)).toBe("done");
      const { headless } = await c.message("headless", (m) => m.headless.workItemId === a.id);
      expect(await c.startChain(b.id)).toBe("done");
      // The other round handed over the reached value while this round still ran.
      expect((await c.chain(b.id, "rested")).waits).toBe("usage");
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      const ended = await settled(c, a.id);
      expect([ended.state, ended.says, ended.waits, ended.resumesAt, ended.stages.map(({ state, failure, reached }) => [state, failure, reached])]).toEqual(["stopped", "Review round 1 failed: the session was stopped at a request before it finished.", undefined, undefined, [["failed", "the session was stopped at a request before it finished", undefined]]]);
    });

    it("stops the chain whose round's session reached its time limit in a run \"Start now\" began past a value that names the limit reached, as any stop of the daemon's (S9, S10)", async () => {
      const { c, workItems } = await standing(cleanups, ["Held work"], { world: reachedWork, headlessLimitMs: 300, roleAdapter: openRound() });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      expect((await c.chain(id, "rested")).waits).toBe("usage");
      expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "done", requestId: 1 });
      await c.message("headless", (m) => m.headless.workItemId === id);
      const ended = await settled(c, id);
      expect([ended.state, ended.says, ended.waits, ended.resumesAt, ended.stages.map(({ state, failure, reached }) => [state, failure, reached])]).toEqual(["stopped", "Review round 1 failed: the session reached its time limit and was stopped.", undefined, undefined, [["failed", "the session reached its time limit and was stopped", undefined]]]);
    });
  });

  describe("a default account other than System default", () => {
    /** The work item `Held work`, whose run folder keeps the account `Work` as the default with the limit values given, and System default with none. */
    const accountWorld = (limits: object[]) =>
      world(async () => {
        const built = await stageWorld("built", ["Held work"]);
        const folder = join(built.base, "work-account");
        mkdirSync(folder);
        writeFileSync(join(built.runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 1, accounts: [{ id: 1, name: "Work", adapter: "fake", folder, made: false, limits }], adding: [], systemLimits: [] }));
        return built;
      });
    /** `Work` at 95% of its 5-hour window, and `Work` with no value. */
    const nearWork = accountWorld([{ ...NEAR, at: NOW - 60_000 }]);
    const freshWork = accountWorld([]);

    it("holds the first stage of a start by the values of the account its session would run under, and names that account (S1, S2)", async () => {
      const { adapter, started } = noted(roles({ proofer: clean }));
      const { c, workItems } = await standing(cleanups, ["Held work"], { world: nearWork, roleAdapter: adapter });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      const held = await c.chain(id, "rested");
      expect([held.says, held.resumesAt, held.stages, started]).toEqual([`The chain waits for the usage limit of Work: 5-hour limit at 95%. It goes on once it resets, ${timeWords(RESETS, NOW)}.`, RESETS, [], []]);
    });

    it("reads a round's end at the usage limit from the values of the account its session ran under, and names that account (S9)", async () => {
      const { c, workItems } = await standing(cleanups, ["Held work"], { world: freshWork, roleAdapter: roles({}, { limitEnd: (_prompt, role) => (isProofer(role) ? REACHED : null) }) });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      const held = await c.chain(id, "rested");
      expect([held.says, held.stages.map(({ failure, reached }) => [failure, reached])]).toEqual([`Review round 1 ended at the usage limit of Work. The chain goes on from its last finished stage once the limit resets, ${timeWords(RESETS, NOW)}.`, [[`the usage limit of Work was reached, and it resets ${timeWords(RESETS, NOW)}`, "usage"]]]);
    });
  });

  describe("a share of the usage limit the person set above the value's", () => {
    /** The work item `Held work`, whose run folder keeps the person's share of 96%. */
    const higherWork = world(async () => {
      const built = await stageWorld("built", ["Held work"]);
      writeFileSync(join(built.runDir, "limits.json"), JSON.stringify({ usageHold: 96 }));
      return built;
    });

    it("holds no stage at a value of 95%, and the chain runs to its end (S14, H3)", async () => {
      const { c, workItems } = await standing(cleanups, ["Held work"], { world: higherWork, roleAdapter: roles({ proofer: clean }, { limits: (_prompt, role) => (isProofer(role) ? [NEAR] : []) }) });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      const ended = await c.chain(id, "rested");
      expect([ended.waits, ended.stages.map(({ kind }) => kind)]).toEqual([undefined, ["round", "gate", "inspection", "pull-request"]]);
    });
  });

  describe("an account whose kept value names the limit reached before the stage started, and reset since", () => {
    /** The work item `Held work`, whose run folder keeps a value of System default that named the limit reached a minute before the daemon's clock and reset at it. */
    const staleWork = world(async () => {
      const built = await stageWorld("built", ["Held work"]);
      writeFileSync(join(built.runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [], adding: [], systemLimits: [{ ...REACHED, resetsAt: NOW, at: NOW - 60_000 }] }));
      return built;
    });

    it("holds no stage, and leaves a round whose session failed failed, with the chain stopped as before this work (S4, S10)", async () => {
      const { c, workItems } = await standing(cleanups, ["Held work"], { world: staleWork, roleAdapter: roles({}, { fail: "result" }) });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      const stopped = await c.chain(id, "stopped");
      expect([stopped.says, stopped.waits, stopped.stages.map(({ state, failure, reached }) => [state, failure, reached])]).toEqual(["Review round 1 failed: the fake adapter was told to fail.", undefined, [["failed", "the fake adapter was told to fail", undefined]]]);
    });
  });
});
