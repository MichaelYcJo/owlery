// layer: daemon
// A verifying round of a work item's chain that goes on from the session of
// the round before it, end to end through a daemon on the fake adapter: the
// conversation and the prompt a round's session is started with, what its
// entry of the ledger names, the refusal of a conversation the agent lost, a
// folder that keeps none, and a daemon that has just started. Under which
// conditions a round goes on is decided in `src/daemon/session-resume.ts`,
// whose cases are calls in `session-resume.test.ts`. Every session runs on
// the fake adapter, on a temporary repository, and no case starts an agent.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { FAKE_RULES, type FakeAdapter, type FakeAdapterOptions } from "../src/daemon/adapters/fake";
import { resumedRoundLine } from "../src/daemon/session-resume";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { fixes, givenRound, type Roles, roles, roundRecord } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, NOW } from "./chain-work-item";
import { temporaryFolder } from "./claude-adapter-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const HOUR = 3_600_000;
/** What one turn of a proofer used, and the one model call it made. */
const USED: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 2, cacheReadTokens: 1000, cacheWriteTokens: 40, costUsd: 0.25 }] };

describe("a verifying round that goes on from the round before it", () => {
  /** The work item `Cleared work`, built once for the file. */
  const builtWork = world(() => stageWorld("built"));

  /** A default login's folder that keeps the conversations given. */
  function loginKeeping(...conversations: string[]): string {
    const folder = temporaryFolder();
    mkdirSync(join(folder, "projects", "work"), { recursive: true });
    for (const conversation of conversations) writeFileSync(join(folder, "projects", "work", `${conversation}.jsonl`), "");
    return folder;
  }

  /** The roles of a chain whose round `<n>` names its session `round-<n>` where it starts a new one, and makes one call whose context the provider keeps an hour. */
  const reviewed = (login: string, given: Roles = {}, options: FakeAdapterOptions = {}): FakeAdapter =>
    roles(given, {
      defaultLoginFolder: login,
      session: (prompt, role) => ({ id: role?.role === "proofer" ? `round-${String(givenRound(prompt).round)}` : `other-${String(role?.stage)}`, model: "fake" }),
      calls: (_prompt, role) => (role?.role === "proofer" ? [{ usage: USED, cacheMs: HOUR, costUsd: 0.25 }] : []),
      usage: (_prompt, role) => (role?.role === "proofer" ? USED : null),
      ...options,
    }) as FakeAdapter;
  /** The starts of an adapter's proofers. */
  const rounds = (adapter: FakeAdapter) => adapter.starts.filter(({ role }) => role?.role === "proofer");
  /** The entries the daemon's ledger holds of the work item's rounds. */
  async function entriesOf(c: Awaited<ReturnType<typeof client>>, workItemId: number): Promise<LedgerEntry[]> {
    const answer = await c.asked({ type: "readLedger", requestId: 900, workItemId });
    if (answer.type !== "ledger") throw new Error(`the daemon answered ${answer.type}`);
    return answer.entries.filter(({ chain }) => chain?.kind === "round");
  }

  it("starts rounds 2 and 3 on round 1's conversation, each with what the conversation's starts before it used and with the line that says so, starts round 1 and the inspection on new ones, and names in each round's entry the conversation, the usage and how the session stood (S1, S2, S3)", async () => {
    const adapter = reviewed(loginKeeping("round-1", "round-2"), { proofer: ({ round, heading, target }) => roundRecord(heading, target, round < 3 ? [1] : [], round === 1 ? [] : [`round-${String(round - 1)}#1`]) });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    const twice = { ...USED, costUsd: 0.5, models: [{ ...USED.models[0]!, inputTokens: 20, outputTokens: 4, cacheReadTokens: 2000, cacheWriteTokens: 80, costUsd: 0.5 }] };
    expect(rounds(adapter).map(({ resume }) => resume)).toEqual([undefined, { conversation: "round-1", used: USED }, { conversation: "round-1", used: twice }]);
    expect(rounds(adapter).map(({ prompt }) => [1, 2].filter((before) => prompt.split("\n")[2] === resumedRoundLine(before)))).toEqual([[], [1], [2]]);
    expect(adapter.starts.filter(({ role, resume }) => role?.role !== "proofer" && resume !== undefined)).toEqual([]);
    const kept = { context: 1050, until: NOW + HOUR, rules: FAKE_RULES };
    expect((await entriesOf(c, id)).map(({ state, session, resumed, usage, kept: stood }) => ({ state, session, resumed, usage, kept: stood }))).toEqual([null, "round-1", "round-1"].map((resumed) => ({ state: "finished", session: "round-1", resumed, usage: USED, kept })));
  });

  it("fails round 2 with the agent's own error where the agent lost the conversation, names the conversation in its entry with no session, and starts round 2 on a new one at the next start (S5)", async () => {
    const adapter = reviewed(loginKeeping("round-1"), {}, { lost: (conversation) => `No conversation found with session ID: ${conversation}` });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toBe("Review round 2 failed: No conversation found with session ID: round-1.");
    expect((await entriesOf(c, id)).map(({ state, session, resumed }) => [state, session, resumed])).toEqual([["finished", "round-1", null], ["failed", null, "round-1"]]);
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ resume }) => resume?.conversation)).toEqual([undefined, "round-1", undefined]);
    expect(rounds(adapter)[2]!.prompt).not.toContain(resumedRoundLine(1));
  });

  it("starts round 2 on a new conversation where the account's folder keeps round 1's no more, and through an adapter that names no rules before a start (S12)", async () => {
    const { rulesOf: _, ...unnamed } = reviewed(loginKeeping("round-1"));
    for (const adapter of [reviewed(loginKeeping("another")), unnamed]) {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      await c.chain(id, "rested");
      expect(rounds(adapter).map(({ resume }) => resume)).toEqual([undefined, undefined]);
    }
  });

  it("goes on with round 1's conversation in a daemon that started after round 1 ran, from the ledger and the records, and waits first for the adapter's look for its agent, which names the default login's folder (S15)", async () => {
    const login = loginKeeping("round-1");
    const cut = reviewed(login);
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: { ...cut, start: (given, listener) => (given.role?.role === "crafter" ? Promise.reject(new Error("the fix pass was cut")) : cut.start(given, listener)) } });
    const { id } = stood.workItems[0]!;
    expect(await stood.c.startChain(id)).toBe("done");
    await stood.c.chain(id, "stopped");
    await stood.d.close();

    // The adapter names no folder until a look that began after the fix pass has ended: the one the round itself waits for.
    let fixed = false;
    let looked = false;
    const inner = reviewed(login, {
      crafter: (cwd, prompt) => {
        const said = fixes(cwd, prompt);
        fixed = true;
        return said;
      },
    });
    const late: RoleAdapter = {
      ...inner,
      defaultLoginFolder: () => (looked ? login : null),
      notice: () => {
        looked ||= fixed;
        return Promise.resolve(null);
      },
    };
    const again = await stood.start({ roleAdapter: late });
    const c = await client(again, cleanups);
    await c.message("ready");
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(rounds(inner).map(({ resume }) => resume)).toEqual([{ conversation: "round-1", used: USED }]);
  });
});
