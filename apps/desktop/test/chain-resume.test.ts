// layer: daemon
// A verifying round of a work item's chain that goes on from the session of
// the round before it, and an inspection that goes on from the newest one, end to end through a daemon on the fake adapter: the
// conversation and the prompt a round's session is started with, what its
// entry of the ledger names, the refusal of a conversation the agent lost, a
// folder that keeps none, a conversation somebody else took up, the clock,
// the model and the account the daemon hands the decision, a definition of
// the repository's own, and a daemon that has just started. What the ledger
// decides is decided in `src/daemon/session-resume.ts`, whose cases are calls
// in `session-resume.test.ts`. Every session runs on
// the fake adapter, on a temporary repository, and no case starts an agent.
import { mkdirSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { FAKE_RULES, type FakeAdapter, type FakeAdapterOptions } from "../src/daemon/adapters/fake";
import type { Daemon } from "../src/daemon/daemon";
import type { RoleSessionsSubject } from "../src/daemon/daemon-role-sessions";
import type { MachineReader } from "../src/daemon/machine";
import { LAST_WRITE_MS, RESUMED_INSPECTION_LINE, resumedRoundLine } from "../src/daemon/session-resume";
import { noBudgets } from "../src/shared/budgets";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { REVIEW_ALONE, WHOLE_TO_BRANCH, clean, fixes, givenInspection, givenRound, type Roles, roles, roundRecord, runSection } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, commitAll, DIRECTORY, NOW, write } from "./chain-work-item";
import { temporaryFolder } from "./claude-adapter-cases";
import { BUNDLE } from "./daemon-role-sessions-cases";
import { until } from "./waits";
import { world } from "./worlds";

/** The daemon's role sessions, for an agent that holds a place on the machine and belongs to no work item. */
const roleSessionsOf = (d: Daemon): RoleSessionsSubject => (d as unknown as { parts: { roleSessions: RoleSessionsSubject } }).parts.roleSessions;

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const HOUR = 3_600_000;
/** What one turn of a proofer used, and the one model call it made. */
const USED: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 2, cacheReadTokens: 1000, cacheWriteTokens: 40, costUsd: 0.25 }] };

describe("a verifying round and an inspection that go on from the stage before them", () => {
  /** The work item `Cleared work` under the review alone, built once for the file: whose session a round goes on from ends with the rounds. */
  const reviewWork = world(() => stageWorld("built", undefined, { route: REVIEW_ALONE }));
  /** That work item under the whole chain up to the branch, whose inspection starts after the rounds. */
  const wholeWork = world(() => stageWorld("built", undefined, { route: WHOLE_TO_BRANCH }));
  /** That work item under that route with round 1 and the broad gate passed, so its chain owes the inspection. */
  const gatedWork = world(() => stageWorld("gated", undefined, { route: WHOLE_TO_BRANCH }));

  /** Writes the conversation's transcript in a login's folder, last written at the time given. */
  function written(login: string, conversation: string, at: number): void {
    const file = join(login, "projects", "work", `${conversation}.jsonl`);
    writeFileSync(file, "");
    utimesSync(file, at / 1000, at / 1000);
  }

  /** A login's folder that keeps the conversations given, each last written as late as its own session may have. */
  function loginKeeping(...conversations: string[]): string {
    const folder = temporaryFolder();
    mkdirSync(join(folder, "projects", "work"), { recursive: true });
    for (const conversation of conversations) written(folder, conversation, NOW + LAST_WRITE_MS);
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
  /** Waits for the start of the round `last`, by the steps of the chain at the client. */
  const started = (c: Awaited<ReturnType<typeof client>>, adapter: FakeAdapter, last: number): Promise<true> => c.until(() => (rounds(adapter).length >= last ? true : undefined));
  /** The entries the daemon's ledger holds of the work item's rounds. */
  async function entriesOf(c: Awaited<ReturnType<typeof client>>, workItemId: number): Promise<LedgerEntry[]> {
    const answer = await c.asked({ type: "readLedger", requestId: 900, workItemId });
    if (answer.type !== "ledger") throw new Error(`the daemon answered ${answer.type}`);
    return answer.entries.filter(({ chain }) => chain?.kind === "round");
  }

  it("starts rounds 2 and 3 on round 1's conversation, each with what the conversation's starts before it used and with the line that says so, starts round 1 and the inspection on new ones, and names in each round's entry the conversation, the usage and how the session stood (S1, S2, S3)", async () => {
    const adapter = reviewed(loginKeeping("round-1", "round-2"), { proofer: ({ round, heading, target }) => roundRecord(heading, target, round < 3 ? [1] : [], round === 1 ? [] : [`round-${String(round - 1)}#1`]) });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: wholeWork, roleAdapter: adapter });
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
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toBe("Review round 2 failed: No conversation found with session ID: round-1.");
    expect((await entriesOf(c, id)).map(({ state, session, resumed }) => [state, session, resumed])).toEqual([["finished", "round-1", null], ["failed", null, "round-1"]]);
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ resume }) => resume?.conversation)).toEqual([undefined, "round-1", undefined]);
    expect(rounds(adapter)[2]!.prompt).not.toContain(resumedRoundLine(1));
  });

  it("enters round 2, gone on with round 1's conversation and stopped at its budget in tokens, with its own part of what the conversation's log says, and stops the chain once that entry stands (S9, S12 of #141)", async () => {
    const login = loginKeeping("round-1");
    // The log holds the whole conversation: round 1's turn, and three calls of round 2's.
    const whole: Usage = { ...USED, costUsd: 0.65, models: [{ ...USED.models[0]!, inputTokens: 40, outputTokens: 8, cacheReadTokens: 4000, cacheWriteTokens: 160, costUsd: 0.65 }] };
    const asked: unknown[] = [];
    const call = { usage: USED, cacheMs: HOUR, costUsd: 0.25 };
    const adapter = reviewed(login, {}, {
      calls: (prompt, role) => (role?.role !== "proofer" ? [] : givenRound(prompt).round === 1 ? [call] : [call, call, call]),
      logged: (...given) => {
        asked.push(given);
        return { of: "conversation", usage: whole };
      },
    });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    const none = noBudgets();
    expect(await c.asked({ type: "setBudgets", requestId: 1, budgets: { ...none, stages: { ...none.stages, round: { tokens: 3000, usd: null } } } })).toMatchObject({ type: "done" });
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    expect((await entriesOf(c, id)).map(({ state, stopped, session, resumed, usage }) => ({ state, stopped, session, resumed, usage }))).toEqual([
      { state: "finished", stopped: null, session: "round-1", resumed: null, usage: USED },
      { state: "failed", stopped: "limit", session: "round-1", resumed: "round-1", usage: { ...whole, costUsd: 0.4, models: [{ ...whole.models[0]!, inputTokens: 30, outputTokens: 6, cacheReadTokens: 3000, cacheWriteTokens: 120, costUsd: 0.4 }] } },
    ]);
    // The log is read once, for the stage that ended with no result, under the login's folder.
    expect(asked).toEqual([[login, "round-1", true]]);
  });

  it("starts round 2 on a new conversation where the account's folder keeps round 1's no more, and through an adapter that names no rules before a start (S12)", async () => {
    const { rulesOf: _, ...unnamed } = reviewed(loginKeeping("round-1"));
    for (const adapter of [reviewed(loginKeeping("another")), unnamed]) {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter });
      const { id } = workItems[0]!;
      expect(await c.startChain(id)).toBe("done");
      await c.chain(id, "rested");
      expect(rounds(adapter).map(({ resume }) => resume)).toEqual([undefined, undefined]);
      expect(rounds(adapter)[1]!.prompt).not.toContain(resumedRoundLine(1));
    }
  });

  /** A proofer with one finding in each round before `last`, each fixed after it, so the chain runs rounds 1 to `last`. */
  const upTo = (last: number): Roles["proofer"] => ({ round, heading, target }) => roundRecord(heading, target, round < last ? [round] : [], round === 1 ? [] : [`round-${String(round - 1)}#${String(round - 1)}`]);

  it("starts each round on a new conversation, with a prompt that names no earlier session, where a process runs the round before's now, the live listing cannot be read, somebody wrote to it after its entry ended, and a process wrote to it and ended while the listing ran, and goes on with one nobody took up (S16)", async () => {
    const login = loginKeeping("round-1", "round-2", "round-3", "round-4", "round-5");
    let round = 1;
    const adapter: FakeAdapter = reviewed(
      login,
      {
        proofer: upTo(6),
        crafter: (cwd, prompt) => {
          round += 1;
          if (round === 4) written(login, "round-3", NOW + LAST_WRITE_MS + 1);
          return fixes(cwd, prompt);
        },
      },
      {
        running: () => {
          if (round === 2) return [{ conversation: "round-1", pid: 4242 }];
          if (round === 3) throw new Error("the listing did not finish");
          if (round === 5) written(login, "round-4", NOW + LAST_WRITE_MS + 1);
          return [{ conversation: "another", pid: 4243 }];
        },
      },
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    await started(c, adapter, 6);
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ resume }) => resume?.conversation)).toEqual([undefined, undefined, undefined, undefined, undefined, "round-5"]);
    expect(rounds(adapter).map(({ prompt }) => prompt.includes("- This session ran round"))).toEqual([false, false, false, false, false, true]);
    expect((await entriesOf(c, id)).map(({ session, resumed }) => [session, resumed])).toEqual([["round-1", null], ["round-2", null], ["round-3", null], ["round-4", null], ["round-5", null], ["round-5", "round-5"]]);
    // The list of sessions shows each round the prompt it was given.
    const listed = new Map(c.messages.flatMap((message) => (message.type === "headless" && message.headless.role?.role === "proofer" ? [[message.headless.id, message.headless.prompt] as const] : [])));
    expect([...listed.values()].map((prompt) => prompt.includes("- This session ran round"))).toEqual([false, false, false, false, false, true]);
  });

  it("starts a round that waited for the machine on a new conversation where somebody took the round before's up during the wait (S16)", async () => {
    const login = loginKeeping("round-1");
    let release = (): void => {};
    const holding = new Promise<void>((resolve) => (release = resolve));
    let take: () => Promise<void> = () => Promise.resolve();
    const adapter = reviewed(login, {
      crafter: async (cwd, prompt) => {
        if (prompt.startsWith("Hold")) return void (await holding);
        await take();
        return fixes(cwd, prompt);
      },
    });
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter, machine });
    const { id, worktree } = workItems[0]!;
    // An agent of no work item holds the one place from the fix pass on, so round 2 waits for the machine.
    take = async () => {
      roleSessionsOf(d).beginForRepository(c.workItem(id)!.repoId, "Hold the place", { role: { role: "crafter", stage: "build" }, folder: worktree });
      await until(() => adapter.starts.find(({ prompt }) => prompt.startsWith("Hold")), "the start of the agent that holds the place");
      expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    };
    expect(await c.startChain(id)).toBe("done");
    await c.message("headless", ({ headless }) => headless.state === "queued" && headless.prompt.includes(resumedRoundLine(1)));
    written(login, "round-1", NOW + LAST_WRITE_MS + 1);
    release();
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ resume }) => resume)).toEqual([undefined, undefined]);
  });

  it("hands the decision the model and the account the round is launched under and the daemon's clock: a round under a chosen model and an account of the person's goes on, and one after the model, the account or the cache's time changed starts a new conversation (S11, S12)", async () => {
    const [work, home] = [1, 2].map(() => loginKeeping("round-1", "round-2", "round-3", "round-4")) as [string, string];
    const listed: string[] = [];
    let now = NOW;
    let change: ((round: number) => Promise<void>) | undefined;
    let round = 1;
    const adapter = reviewed(
      loginKeeping(),
      {
        proofer: upTo(5),
        crafter: async (cwd, prompt) => {
          round += 1;
          await change?.(round);
          return fixes(cwd, prompt);
        },
      },
      {
        running: (folder) => {
          listed.push(folder);
          return [];
        },
      },
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter, now: () => now });
    const { id } = workItems[0]!;
    let requestId = 1;
    const set = async (message: object): Promise<void> => expect(await c.asked({ ...message, requestId: requestId++ } as Parameters<typeof c.asked>[0])).toMatchObject({ type: "done" });
    await set({ type: "addAccount", folder: work });
    await set({ type: "addAccount", folder: home });
    await set({ type: "setWorkItem", id, accountId: 1 });
    await set({ type: "setStageModel", stage: "round", model: "sonnet" });
    change = async (next) => {
      if (next === 3) await set({ type: "setStageModel", stage: "round", model: "opus" });
      if (next === 4) await set({ type: "setWorkItem", id, accountId: 2 });
      if (next === 5) now += HOUR;
    };
    expect(await c.startChain(id)).toBe("done");
    await started(c, adapter, 5);
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ model, accountDir, resume }) => [model, accountDir, resume?.conversation])).toEqual([
      ["sonnet", work, undefined],
      ["sonnet", work, "round-1"],
      ["opus", work, undefined],
      ["opus", home, undefined],
      ["opus", home, undefined],
    ]);
    // The one round that may go on asks for the running conversations of its own account's folder.
    expect(listed).toEqual([work]);
  });

  it("starts a round whose stage runs a definition of the repository's own on a new conversation, since the rule the line cites stands in the bundle's (S17)", async () => {
    const adapter = reviewed(loginKeeping("round-1"));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const { id, worktree } = workItems[0]!;
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
    write(worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, agent: "./agents/reviewer.md" } } }));
    write(worktree, "agentory/workflows/mine/agents/reviewer.md", "---\nname: proofer\ndescription: The reviewer of mine\n---\nThe reviewer.\n");
    write(worktree, "agentory/config.json", JSON.stringify({ ...(JSON.parse(readFileSync(join(worktree, "agentory/config.json"), "utf8")) as object), Workflow: "mine" }));
    commitAll(worktree, "chore: run the work item under the workflow mine, whose round runs a definition of its own");
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(rounds(adapter).map(({ stage, resume, prompt }) => [stage?.definition, resume, prompt.includes(resumedRoundLine(1))])).toEqual([["The reviewer.\n", undefined, false], ["The reviewer.\n", undefined, false]]);
  });

  it("starts the inspection after a withheld verdict on the first inspection's conversation, with what changed since the commit that one read and the line that says so, names one session in both verdicts and the conversation in its entry, and starts the next on a new one, with the prompt that names no earlier session, where somebody wrote to it since (S7, S9, S16)", async () => {
    const login = loginKeeping("inspection-1");
    const adapter = reviewed(
      login,
      { proofer: clean, inspector: (given) => runSection(given, given.run === 1 ? "withheld reason: the changelog is missing" : "cleared") },
      {
        session: (prompt, role) => ({ id: role?.role === "inspector" ? `inspection-${String(givenInspection(prompt).run)}` : `other-${String(role?.stage)}`, model: "fake" }),
        calls: (_prompt, role) => (role?.role === "inspector" ? [{ usage: USED, cacheMs: HOUR, costUsd: 0.25 }] : []),
        usage: (_prompt, role) => (role?.role === "inspector" ? USED : null),
      },
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    const inspections = () => adapter.starts.filter(({ role }) => role?.role === "inspector");
    /** Commits a changelog, which lapses an inspection and owes no round and no gate, and starts the chain again. */
    const repair = async (says: string): Promise<void> => {
      write(worktree, `${DIRECTORY}/changelog.md`, `${says}\n`);
      commitAll(worktree, "docs: write the changelog");
      expect(await c.startChain(id)).toBe("done");
    };
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    await repair("# Changelog");
    await c.chain(id, "rested");
    expect(inspections().map(({ resume }) => resume)).toEqual([undefined, { conversation: "inspection-1", used: USED }]);
    const [first, second] = inspections().map(({ prompt }) => prompt) as [string, string];
    expect([first, second].map((prompt) => prompt.split("\n")[2] === RESUMED_INSPECTION_LINE)).toEqual([false, true]);
    expect([first, second].map((prompt) => prompt.includes("diff --git a/feature.txt"))).toEqual([true, false]);
    expect(second).toContain("diff --git a/agentory/threads/");

    written(login, "inspection-1", NOW + LAST_WRITE_MS + 1);
    await repair("# Changelog, again");
    await chainEnds(c, id, "rested", () => inspections().length === 3);
    expect(inspections()[2]!.resume).toBeUndefined();
    expect(inspections()[2]!.prompt).not.toContain(RESUMED_INSPECTION_LINE);
    const answer = await c.asked({ type: "readLedger", requestId: 900, workItemId: id });
    const entries = answer.type === "ledger" ? answer.entries.filter(({ chain }) => chain?.kind === "inspection") : [];
    expect(entries.map(({ session, resumed, usage }) => [session, resumed, usage])).toEqual([["inspection-1", null, USED], ["inspection-1", "inspection-1", USED], ["inspection-3", null, USED]]);
    expect(readFileSync(join(worktree, DIRECTORY, "inspection.md"), "utf8").match(/^inspected-by: .*$/gmu)).toEqual(["inspected-by: inspection-1", "inspected-by: inspection-1", "inspected-by: inspection-3"]);
  });

  it("goes on with round 1's conversation in a daemon that started after round 1 ran, from the ledger and the records, and waits first for the adapter's look for its agent, which names the default login's folder (S15)", async () => {
    const login = loginKeeping("round-1");
    const cut = reviewed(login);
    const stood = await standing(cleanups, ["Cleared work"], { world: reviewWork, roleAdapter: { ...cut, start: (given, listener) => (given.role?.role === "crafter" ? Promise.reject(new Error("the fix pass was cut")) : cut.start(given, listener)) } });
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
