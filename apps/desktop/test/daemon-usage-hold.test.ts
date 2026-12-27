// layer: daemon
// The turn that starts a work item's chain again once its account's usage
// limit no longer holds it, end to end through a daemon on the fake adapter
// (`src/daemon/daemon-usage-hold.ts`): the start at a change of the share a
// person set, of the values a refresh reads and of the account the work item
// takes, the write of a later reset where another window holds, a start
// refused, a chain whose pull request merged while it rested, which neither
// start starts, a person's "Start now" and the run it starts, and a chain stored
// resting at the next daemon's start, which starts it where nothing holds and
// otherwise waits for the reset, and the turn two such chains' pushes take to
// write one repository's config (`src/daemon/config-turns.ts`). What holds a chain and what a read owes it
// are decided in `src/daemon/usage-hold.ts`, whose cases are calls in
// `usage-hold.test.ts`, and the read before each stage stands in
// `chain-usage-hold.test.ts`. Every session runs on the fake adapter, on a
// temporary repository, and no case starts an agent or a pane.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NOT_HELD_SAYS } from "../src/daemon/daemon-usage-hold";
import type { MachineReader } from "../src/daemon/machine";
import { timeWords } from "../src/shared/protocol-accounts";
import type { Chain } from "../src/shared/protocol-chain";
import { clean, noted, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, NOW } from "./chain-work-item";
import { TURN_READ, heldConfigLock, oneAtATime } from "./held-config-lock";
import { pause } from "./waits";
import { upstreamOf } from "./worktrees-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Two hours after the daemon's clock, when the cases' 5-hour window resets, and a day after that, when their weekly window does. */
const RESETS = NOW + 2 * 3_600_000;
const LATER = RESETS + 24 * 3_600_000;
/** A value of System default's 5-hour window at 95%, which holds under the default threshold of 90%, as a session hands it over. */
const NEAR = { status: "ok" as const, used: 0.95, resetsAt: RESETS, window: "five_hour" };
/** The sentence of a chain that value holds. */
const HELD_SAYS = `The chain waits for the usage limit of System default: 5-hour limit at 95%. It goes on once it resets, ${timeWords(RESETS, NOW)}.`;
/** Why a start is refused while the worktree holds the file `loose.txt` that no commit holds. */
const LOOSE_REFUSED = "The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.";
/** Why a start is refused where the work item's pull request #7 merged, in the words a change of the route is refused with (`route-change.ts#changeTaken`). */
const MERGED_SAYS = "The work item's pull request #7 merged, so no step of its route is left to run.";
/** A reader of a machine of twelve cores, so the daemon keeps the caps a person sets. */
const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };

/** The work items given, whose run folder keeps System default, the default account, at `NEAR`, and the account `Work` with no value. */
const nearAccounts = (titles: string[]) =>
  world(async () => {
    const built = await stageWorld("built", titles);
    const folder = join(built.base, "work-account");
    mkdirSync(folder);
    writeFileSync(join(built.runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Work", adapter: "fake", folder, made: false, limits: [] }], adding: [], systemLimits: [{ ...NEAR, at: NOW - 60_000 }] }));
    return built;
  });
const heldWork = nearAccounts(["Held work"]);
const heldPair = nearAccounts(["First", "Second"]);

/** The kinds of a chain's stages, in order. */
const kinds = (chain: Chain): string[] => chain.stages.map(({ kind }) => kind);

/** A daemon on a copy of `from`, at the cases' clock, whose every work item's chain was started and rests on the hold before its first stage, with no session started. */
async function held(from: typeof heldWork, titles: string[], options: Parameters<typeof standing>[2] = {}) {
  const { adapter, started } = noted(options.roleAdapter ?? roles({ proofer: clean }));
  const stood = await standing(cleanups, titles, { world: from, ...options, roleAdapter: adapter });
  for (const { id } of stood.workItems) {
    expect(await stood.c.startChain(id)).toBe("done");
    const rested = await stood.c.chain(id, "rested");
    expect([rested.waits, rested.resumesAt, rested.says, rested.stages]).toEqual(["usage", RESETS, HELD_SAYS, []]);
  }
  expect(started).toEqual([]);
  return { ...stood, started };
}

/** The work item's chain once it rests at the end of its route, as the newest lists of the client carry it. */
const atEnd = (c: Awaited<ReturnType<typeof standing>>["c"], id: number): Promise<Chain> =>
  c.until(() => {
    const chain = c.workItem(id)?.chain;
    return chain?.state === "rested" && chain.atEnd === true ? chain : undefined;
  });

/** A client of a daemon started again on `stood`'s run folder, whose store holds the work item's pull request #7 merged, as the watch stores one a person merged while the chain rested; a daemon reads a merged pull request no more. */
async function mergedMeanwhile(stood: Awaited<ReturnType<typeof held>>, id: number) {
  await stood.d.close();
  const file = join(stood.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number }[] }[] };
  Object.assign(stored.repositories[0]?.workItems.find((item) => item.id === id) ?? {}, { pullRequest: { number: 7, url: "https://github.com/owner/project/pull/7", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } });
  writeFileSync(file, JSON.stringify(stored));
  const c = await client(await stood.start(), cleanups);
  await c.message("ready");
  return c;
}

describe("the turn of a chain that rests on its account's usage limit", () => {
  it("starts it once the person sets a share above its value, and it runs to its end (S7, H3)", async () => {
    const { c, workItems } = await held(heldWork, ["Held work"], { machine });
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "setCaps", requestId: 1, usageHold: 96 })).toMatchObject({ type: "done" });
    expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("holds it still on System default's limit after a start whose work item is set to an account the daemon does not keep (A16 of #281)", async () => {
    const stood = await held(heldWork, ["Held work"]);
    const { id } = stood.workItems[0]!;
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { accountId: number | null }[] }[] };
    stored.repositories[0]!.workItems[0]!.accountId = 7;
    writeFileSync(file, JSON.stringify(stored));
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(await c.startChain(id)).toBe("done");
    const rested = await c.chain(id, "rested");
    expect([rested.waits, rested.says, stood.started]).toEqual(["usage", HELD_SAYS, []]);
  });

  it("starts it once a refresh of its account reads a share under the threshold (S7)", async () => {
    const { c, workItems } = await held(heldWork, ["Held work"], { roleAdapter: roles({ proofer: clean }, { limits: (_prompt, _role, refresh) => (refresh ? [{ ...NEAR, used: 0.5 }] : []) }) });
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "refreshUsage", requestId: 1, id: 0 })).toMatchObject({ type: "done" });
    expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("starts it once its work item takes an account no value holds (S7)", async () => {
    const { c, workItems, started } = await held(heldWork, ["Held work"]);
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "setWorkItem", requestId: 1, id, accountId: 1 })).toMatchObject({ type: "done" });
    expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
  });

  it("rests it again with the later reset and both windows where a refresh reads another window that holds past the first (S6, S7)", async () => {
    const weekly = { ...NEAR, window: "seven_day", resetsAt: LATER };
    const { c, workItems } = await held(heldWork, ["Held work"], { roleAdapter: roles({ proofer: clean }, { limits: (_prompt, _role, refresh) => (refresh ? [NEAR, weekly] : []) }) });
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "refreshUsage", requestId: 1, id: 0 })).toMatchObject({ type: "done" });
    const again = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.resumesAt === LATER ? chain : undefined;
    });
    expect([again.state, again.waits, again.says, again.stages]).toEqual(["rested", "usage", `The chain waits for the usage limit of System default: 5-hour limit at 95% and Weekly limit at 95%. It goes on once each has reset, ${timeWords(LATER, NOW)}.`, []]);
  });

  it("stops it with why once nothing holds it and its start is refused (Scope item 5)", async () => {
    const { c, workItems } = await held(heldWork, ["Held work"], { machine });
    const { id, worktree } = workItems[0]!;
    writeFileSync(join(worktree, "loose.txt"), "a change no commit holds\n");
    expect(await c.asked({ type: "setCaps", requestId: 1, usageHold: 96 })).toMatchObject({ type: "done" });
    const stopped = await c.chain(id, "stopped");
    expect([stopped.says, stopped.stages]).toEqual([`The chain did not start again once the usage limit no longer held it. ${LOOSE_REFUSED}`, []]);
  });

  it("refuses \"Start now\" and stops the chain once nothing holds it, with no session started, where its pull request merged while it rested (S6)", async () => {
    const stood = await held(heldWork, ["Held work"], { machine });
    const { id } = stood.workItems[0]!;
    const c = await mergedMeanwhile(stood, id);
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "error", requestId: 1, message: MERGED_SAYS });
    expect(c.workItem(id)?.chain).toMatchObject({ state: "rested", waits: "usage", says: HELD_SAYS });
    expect(await c.asked({ type: "setCaps", requestId: 2, usageHold: 96 })).toMatchObject({ type: "done" });
    const stopped = await c.chain(id, "stopped");
    expect([stopped.says, stopped.stages, stood.started]).toEqual([`The chain did not start again once the usage limit no longer held it. ${MERGED_SAYS}`, [], []]);
    // The chain no longer rests on the hold, and the press is still refused with the merge (#2074, S7).
    expect(await c.asked({ type: "startPastHold", requestId: 3, workItemId: id })).toEqual({ type: "error", requestId: 3, message: MERGED_SAYS });
    expect(c.workItem(id)?.chain).toEqual(stopped);
  });

  it("stops the chain where its pull request merged while it rested, though a read finds another window that holds it past the first (S6)", async () => {
    const weekly = { ...NEAR, window: "seven_day", resetsAt: LATER };
    const stood = await held(heldWork, ["Held work"], { roleAdapter: roles({ proofer: clean }, { limits: (_prompt, _role, refresh) => (refresh ? [NEAR, weekly] : []) }) });
    const { id } = stood.workItems[0]!;
    const c = await mergedMeanwhile(stood, id);
    expect(await c.asked({ type: "refreshUsage", requestId: 1, id: 0 })).toMatchObject({ type: "done" });
    const stopped = await c.chain(id, "stopped");
    // The refresh runs a session of its own, and no role's session starts. The limit still holds the chain, so its sentence is the refusal alone, and says nothing of the limit letting it go.
    expect([stopped.says, stopped.resumesAt, stopped.stages, stood.started.flatMap(({ role }) => (role ? [role.role] : []))]).toEqual([MERGED_SAYS, RESETS, [], []]);
  });
});

describe("a person's \"Start now\"", () => {
  it("starts the held chain at once, and no stage of the run it starts is held while the value still holds; a press on a chain that rests on nothing is refused (S8, H4)", async () => {
    const { c, workItems } = await held(heldWork, ["Held work"]);
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "done", requestId: 1 });
    expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
    expect(await c.asked({ type: "startPastHold", requestId: 2, workItemId: id })).toEqual({ type: "error", requestId: 2, message: NOT_HELD_SAYS });
  });

  it("is refused with the start's own sentence where the start is refused, leaves the chain resting, and the next start is held (S8, H4)", async () => {
    const { c, workItems, started } = await held(heldWork, ["Held work"]);
    const { id, worktree } = workItems[0]!;
    writeFileSync(join(worktree, "loose.txt"), "a change no commit holds\n");
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "error", requestId: 1, message: LOOSE_REFUSED });
    expect(c.workItem(id)?.chain).toMatchObject({ state: "rested", waits: "usage", says: HELD_SAYS });
    rmSync(join(worktree, "loose.txt"));
    expect(await c.startChain(id)).toBe("done");
    const again = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && c.messages.filter((m) => m.type === "inbox" && m.workItems.some((item) => item.id === id && item.chain?.state === "running")).length >= 2 ? chain : undefined;
    });
    expect([again.waits, again.says, again.stages, started]).toEqual(["usage", HELD_SAYS, [], []]);
  });

  it("lasts the run it starts: a stage that reaches the limit in that run ends there and rests the chain, and the next start is held (S8, S9)", async () => {
    const reached = { status: "reached" as const, used: 1, resetsAt: RESETS, window: "five_hour" };
    const { c, workItems } = await held(heldWork, ["Held work"], { roleAdapter: roles({ proofer: clean }, { limitEnd: (_prompt, role) => (role?.role === "proofer" ? reached : null) }) });
    const { id } = workItems[0]!;
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toMatchObject({ type: "done" });
    const ended = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && chain.stages.length === 1 ? chain : undefined;
    });
    expect([ended.waits, ended.stages.map(({ kind, reached: at }) => [kind, at])]).toEqual(["usage", [["round", "usage"]]]);
    expect(await c.startChain(id)).toBe("done");
    const again = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && chain.says.startsWith("The chain waits") ? chain : undefined;
    });
    expect([again.says, again.stages.length]).toEqual([`The chain waits for the usage limit of System default: 5-hour limit at 100%, reached. It goes on once it resets, ${timeWords(RESETS, NOW)}.`, 1]);
  });
});

describe("a chain stored resting on the hold at the next daemon's start", () => {
  it("starts each such chain where nothing holds it any more, and each runs to its end (S11, S12)", async () => {
    const stood = await held(heldPair, ["First", "Second"]);
    await stood.d.close();
    const c = await client(await stood.start({ now: () => RESETS + 1 }), cleanups);
    await c.message("ready");
    for (const { id } of stood.workItems) expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("opens both pull requests where two such chains of one repository push while the first write of an upstream holds the config's lock (T1 of #1569)", async () => {
    const stood = await held(heldPair, ["First", "Second"]);
    await stood.d.close();
    const { base, repo } = stood.made;
    const lock = heldConfigLock(cleanups, base, repo);
    const c = await client(await stood.start({ now: () => RESETS + 1 }), cleanups);
    await c.message("ready");
    // The second chain's write follows its push: it asks for the repository's turn, or, with no turn to take, fails on the lock.
    await c.until(() => {
      const ended = lock.ended();
      const pushes = ended.flatMap((line, at) => (line.startsWith("0 push ") ? [at] : []));
      const after = ended.slice((pushes[1] ?? ended.length) + 1);
      return lock.holding() && after.some((line) => line === TURN_READ || /^[^0]\d* config branch\./u.test(line)) ? true : undefined;
    });
    await pause(300, "the second chain's write does not begin while the first holds the lock");
    const meanwhile = lock.writes();
    // The lock goes before the read is judged, so the close of the daemon waits for no held write where the case fails.
    lock.release();
    expect(meanwhile).toHaveLength(1);
    for (const { id } of stood.workItems) expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
    expect(oneAtATime(lock.writes()), JSON.stringify(lock.writes())).toBe(true);
    const branches = stood.workItems.map(({ branch }) => branch ?? "");
    expect(branches.map((branch) => upstreamOf(repo, branch))).toEqual(branches.map((branch) => `refs/remotes/origin/${branch}`));
  });

  it("waits while the hold still holds, keeps that daemon from its idle exit, and starts the chain at the reset (S6, S12)", async () => {
    const stood = await held(heldWork, ["Held work"]);
    const { id } = stood.workItems[0]!;
    await stood.d.close();
    // The next daemon's clock stands a second and a half before the reset, and moves as the machine's does.
    const from = Date.now();
    let idle = 0;
    const c = await client(await stood.start({ now: () => RESETS - 1_500 + (Date.now() - from), idleExitMs: 1, onIdle: () => (idle += 1) }), cleanups);
    const ready = await c.message("ready");
    expect(ready.workItems.find((item) => item.id === id)?.chain).toMatchObject({ state: "rested", waits: "usage", resumesAt: RESETS });
    // The daemon asks to exit, where nothing keeps it, 1 ms after it listens, and its ready came after git's reads.
    expect(idle).toBe(0);
    expect(kinds(await atEnd(c, id))).toEqual(["round", "gate", "inspection", "pull-request"]);
  });
});
