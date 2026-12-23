// layer: daemon
// The budgets the daemon keeps (`src/daemon/daemon-budgets.ts`): the client's
// `setBudgets` that replaces them, the `budgets` message every client is sent
// at each change, the `budgets` of `ready`, and the daemon started again on
// the run folder that keeps them; and what they hold a work item's role
// sessions and its chain's stages to (`src/daemon/budget-hold.ts`,
// `src/daemon/daemon-role-sessions.ts`, `src/daemon/daemon-chain-stage.ts`).
// Every daemon runs on the fake adapter, whose model calls a case gives, and
// no case starts an agent.
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { Daemon } from "../src/daemon/daemon";
import { type FakeCall, fakeAdapter } from "../src/daemon/adapters/fake";
import { routingText } from "../src/daemon/chain/routing";
import { stoppedSays } from "../src/daemon/chain/says";
import { noBudgets, type Budget, type Budgets } from "../src/shared/budgets";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import type { StageName } from "../src/shared/stage-models";
import { noted } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { DIRECTORY, NAME, NOW, TODAY, commitAll, write } from "./chain-work-item";
import { cleanups, client, daemon, PROOFER } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

/** A run folder of the case's own. */
function runFolder(): string {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-budgets-run-"));
  cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
  return runDir;
}

/** The budgets of no stage but the review rounds' tokens and each work item's dollars. */
function budgets(): Budgets {
  const none = noBudgets();
  return { stages: { ...none.stages, round: { tokens: 400000, usd: null } }, workItem: { tokens: null, usd: 20 } };
}

describe("the budgets of the daemon", () => {
  it("sends `ready` with no budget on a run folder that holds none, keeps every budget at a `setBudgets` in `budgets.json`, answers it with `done` before the `budgets` every client is sent, and sends a client that comes later the budgets in `ready`", async () => {
    const runDir = runFolder();
    const { url } = await daemon({ runDir });
    const a = await client(url);
    const b = await client(url);
    expect((await a.message("ready")).budgets).toEqual(noBudgets());
    await b.message("ready");

    a.send({ type: "setBudgets", requestId: 1, budgets: budgets() });
    await a.message("done", (m) => m.requestId === 1);
    for (const each of [a, b]) expect((await each.message("budgets")).budgets).toEqual(budgets());
    // The answer comes before the message that carries the change.
    expect(a.messages.findIndex((m) => m.type === "done" && m.requestId === 1)).toBeLessThan(a.messages.findIndex((m) => m.type === "budgets"));
    expect(JSON.parse(readFileSync(join(runDir, "budgets.json"), "utf8"))).toEqual({ stages: { round: { tokens: 400000, usd: null } }, workItem: { tokens: null, usd: 20 } });
    expect((await (await client(url)).message("ready")).budgets).toEqual(budgets());
  });

  it("refuses a value that does not read and a stage that is none with a sentence, keeps nothing of the request and sends no `budgets` for it, and takes a field emptied as its budget taken away", async () => {
    const runDir = runFolder();
    const { url } = await daemon({ runDir });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "setBudgets", requestId: 1, budgets: budgets() });
    await c.message("done", (m) => m.requestId === 1);
    await c.message("budgets");

    const bad = (changes: object) => ({ ...budgets(), ...changes });
    c.send({ type: "setBudgets", requestId: 2, budgets: bad({ workItem: { tokens: 1.5, usd: 20 } }) });
    c.send({ type: "setBudgets", requestId: 3, budgets: bad({ stages: { gate: { tokens: 5, usd: null } } }) });
    c.send({ type: "setBudgets", requestId: 4, budgets: { stages: { build: { tokens: null, usd: 0 } }, workItem: { tokens: null, usd: null } } });
    c.send({ type: "setBudgets", requestId: 5, budgets: "x" });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe('The "Tokens" budget of "Each work item" takes a whole number of tokens from 1, and 1.5 is not one.');
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe('There is no stage "gate" to hold a budget: the stages are frame, build, round, fix-pass, inspection, judgment and settle.');
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe('The "Dollars" budget of "Builds" takes an amount of dollars above 0 with at most two decimals, and 0 is not one.');
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("The budgets are an object of stages and workItem.");
    expect(JSON.parse(readFileSync(join(runDir, "budgets.json"), "utf8"))).toEqual({ stages: { round: { tokens: 400000, usd: null } }, workItem: { tokens: null, usd: 20 } });

    // A request with every field empty takes every budget away, and the one `budgets` message of each change is all the client was sent.
    c.send({ type: "setBudgets", requestId: 6, budgets: noBudgets() });
    await c.message("done", (m) => m.requestId === 6);
    await c.until(() => (c.messages.filter((m) => m.type === "budgets").length === 2 ? true : undefined));
    expect(c.messages.filter((m) => m.type === "budgets").map((m) => (m.type === "budgets" ? m.budgets : null))).toEqual([budgets(), noBudgets()]);
    expect((await (await client(url)).message("ready")).budgets).toEqual(noBudgets());
  });

  it("holds the budgets after the daemon is started again on the run folder, sends them in its `ready`, and holds none where the file does not read, naming in its log where it kept the file", async () => {
    const runDir = runFolder();
    const first = await daemon({ runDir });
    const c = await client(first.url);
    await c.message("ready");
    c.send({ type: "setBudgets", requestId: 1, budgets: budgets() });
    await c.message("done", (m) => m.requestId === 1);
    await first.daemon.close();

    const second = await daemon({ runDir });
    expect((await (await client(second.url)).message("ready")).budgets).toEqual(budgets());
    await second.daemon.close();

    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => log.mockRestore());
    writeFileSync(join(runDir, "budgets.json"), "{not json");
    const third = await daemon({ runDir });
    expect((await (await client(third.url)).message("ready")).budgets).toEqual(noBudgets());
    expect(log.mock.calls.map(([line]) => String(line)).some((line) => line.includes(join(runDir, "budgets-unread-")))).toBe(true);
  });
});

/** A usage of one model, `owl-1`, with its four counts and its cost, as the fake adapter reports a call's or a turn's. */
function used(converted: boolean, counts: [number, number, number, number], costUsd: number | null): Usage {
  const [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens] = counts;
  return { costUsd, converted, models: [{ model: "owl-1", inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd }] };
}

/** A model call of ten tokens, billed as `converted` says, costing `costUsd`. */
const call = (converted: boolean, costUsd = 0.03): FakeCall => ({ usage: used(converted, [2, 3, 4, 1], null), costUsd });

/** The budgets of no stage but the one given, and of each work item. */
function only(stage: StageName, budget: Partial<Budget>, workItem: Partial<Budget> = {}): Budgets {
  const none = noBudgets();
  return { stages: { ...none.stages, [stage]: { ...none.stages[stage], ...budget } }, workItem: { ...none.workItem, ...workItem } };
}

type Client = Awaited<ReturnType<typeof client>>;
/** A client of the daemon's cases or of a chain's, which asks the daemon and waits for its answer. */
type Asker = Pick<Client, "send" | "messages" | "until">;
let nextRequest = 500;

/** Sets the budgets at the daemon, as the Settings dialog does, and waits for its `done`. */
async function setBudgets(c: Asker, budgets: Budgets): Promise<void> {
  const requestId = nextRequest++;
  c.send({ type: "setBudgets", requestId, budgets });
  await c.until(() => c.messages.find((m) => m.type === "done" && m.requestId === requestId));
}

/** The entries of the ledger the daemon answers a `readLedger` of the work item with. */
async function entriesOf(c: Asker, workItemId: number): Promise<LedgerEntry[]> {
  const requestId = nextRequest++;
  c.send({ type: "readLedger", requestId, workItemId });
  const answer = await c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "ledger" }> => m.type === "ledger" && m.requestId === requestId));
  return answer.entries;
}

/** Starts a proofer's session and waits until it has ended. */
async function ended(d: Daemon, c: Client, workItemId: number, prompt: string): Promise<HeadlessInfo> {
  const headless = await d.startRoleSession(workItemId, prompt, PROOFER);
  return (await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working")).headless;
}

describe("what the budgets hold a role session to", () => {
  it("launches a session with no cap and stops none where no budget is set, and holds a session under a login billed as no charge to no dollar budget (S3, S9)", async () => {
    const fake = fakeAdapter({ calls: () => [call(true), call(true), call(true)], usage: () => used(true, [6, 9, 12, 3], 0.09), pieces: () => ["An owl."] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fake });
    expect(await ended(d, c, workItem.id, "Which owl?")).toMatchObject({ state: "finished", stopped: null, answer: "An owl." });
    await setBudgets(c, only("round", { usd: 0.01 }, { usd: 0.01 }));
    expect(await ended(d, c, workItem.id, "And you?")).toMatchObject({ state: "finished", stopped: null, answer: "An owl." });
    expect(fake.starts.map((start) => start.budgetUsd)).toEqual([undefined, undefined]);
    expect((await entriesOf(c, workItem.id)).map(({ state, stopped }) => [state, stopped])).toEqual([["finished", null], ["finished", null]]);
  });

  it("stops a session under a login billed as no charge once the tokens of its model calls reach its stage's budget: it fails stopped at its limit, says the budget and what it spent, and its entry holds the calls added up with no cost, since the adapter reads no log (S5, S10, H7)", async () => {
    const fake = fakeAdapter({ calls: () => [call(true), call(true), call(true), call(true), call(true)], usage: () => used(true, [1, 1, 1, 1], 1), pieces: () => ["An owl."] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fake });
    // A dollar budget beside it holds nothing under this login, and the cap reaches the agent as no option.
    await setBudgets(c, only("round", { tokens: 25, usd: 0.01 }));
    const info = await ended(d, c, workItem.id, "Which owl?");
    expect(info).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its stage's budget of 25 tokens, having spent 30 tokens", answer: "" });
    expect(fake.starts[0]?.budgetUsd).toBeUndefined();
    // The third call reached the cap, so the session made no fourth.
    expect(await entriesOf(c, workItem.id)).toMatchObject([{ state: "failed", stopped: "limit", usage: { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 6, outputTokens: 9, cacheReadTokens: 12, cacheWriteTokens: 3, costUsd: null }] } }]);
  });

  it("gives a session under a login billed for each token its stage's dollar budget as the agent's cap, and where the agent ends the turn at it, fails the session stopped at its limit, says the budget and what the turn cost, and enters the turn's usage (S4, S9)", async () => {
    // The first turn reports a cost billed for each token, so the default login is known as keyed from then on.
    const fake = fakeAdapter({ calls: (prompt) => (prompt.startsWith("Keyed?") ? [] : [call(false), call(false), call(false)]), usage: () => used(false, [1, 1, 1, 1], 0.02), pieces: () => ["An owl."] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fake });
    expect(await ended(d, c, workItem.id, "Keyed?")).toMatchObject({ state: "finished" });
    // A token budget beside it holds nothing under this login: the first call alone would reach it.
    await setBudgets(c, only("round", { tokens: 1, usd: 0.05 }));
    const info = await ended(d, c, workItem.id, "Which owl?");
    expect(fake.starts.map((start) => start.budgetUsd)).toEqual([undefined, 0.05]);
    expect(info).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its stage's budget of $0.05, having spent $0.06" });
    const entries = await entriesOf(c, workItem.id);
    expect(entries[1]).toMatchObject({ state: "failed", stopped: "limit", usage: { costUsd: 0.06, converted: false, models: [{ model: "owl-1", inputTokens: 4, outputTokens: 6, cacheReadTokens: 8, cacheWriteTokens: 2, costUsd: 0.06 }] } });
  });

  it("caps a session at what the work item has left of its budget where that is the smaller, names the work item's budget and its spend at the stop, then refuses the next session with the clause and enters nothing, and starts one again once the budget is taken away (S6, S7, S8)", async () => {
    const fake = fakeAdapter({ calls: (prompt) => (prompt.startsWith("First") ? [] : [call(true), call(true), call(true), call(true), call(true)]), usage: () => used(true, [10, 10, 5, 5], 0.3), pieces: () => ["An owl."] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fake });
    await setBudgets(c, only("round", { tokens: 40 }, { tokens: 50 }));
    expect(await ended(d, c, workItem.id, "First?")).toMatchObject({ state: "finished" });
    // The work item spent 30 tokens of its 50, so the session's cap is the 20 left, below the stage's 40.
    expect(await ended(d, c, workItem.id, "Second?")).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its work item's budget of 50 tokens, the work item having spent 50 tokens" });

    const sessions = c.messages.filter((m) => m.type === "headless").length;
    await expect(d.startRoleSession(workItem.id, "Third?", PROOFER)).rejects.toThrow(/^the work item reached its budget of 50 tokens, having spent 50 tokens, so no session began$/u);
    expect([fake.starts.length, c.messages.filter((m) => m.type === "headless").length]).toEqual([2, sessions]);
    expect((await entriesOf(c, workItem.id)).map(({ state, stopped }) => [state, stopped])).toEqual([["finished", null], ["failed", "limit"]]);

    await setBudgets(c, only("round", { tokens: 40 }));
    expect(await ended(d, c, workItem.id, "Fourth?")).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its stage's budget of 40 tokens, having spent 40 tokens" });
    expect(fake.starts).toHaveLength(3);
  });
});

describe("what the budgets hold a chain's stage to", () => {
  /** The work item `Cleared work` as `standing` builds it, and the same work item once its rounds settled, so a chain started on it runs the broad gate first. */
  const builtWork = world(() => stageWorld("built"));
  const settledWork = world(() => stageWorld("settled"));

  /** The work item at its base again, with its routing naming a framer, so its chain's next stage is the frame. */
  function unframed(a: { worktree: string; baseCommit?: string | null; branch?: string | null }): void {
    git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a as { branch: string | null }), TODAY).replace("| Planning | the session |", "| Planning | framer |"));
    commitAll(a.worktree, "chore: declare the routing of the work item");
  }

  /** The newest lists' work item, as the inbox draws its line. */
  const line = (c: { messages: ServerMessage[] }, id: number) => c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox")?.workItems.find((item) => item.id === id);

  it("stops the chain where its frame stage reaches the stage's budget, with a sentence the work item's line shows that names the stage and the budget, stops it before any session where the work item has spent its budget, and goes on once the budget is taken away (S5, S7, S8)", async () => {
    const files = { "design.md": "# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\nFramed 2026-11-29 by framer, before the build.\n", "plan.md": "# Implementation Plan: cleared work\n", "questions.md": "# Questions for the planner: cleared work\n" };
    const { adapter, started } = noted(fakeAdapter({ calls: () => [call(true), call(true), call(true)], pieces: () => ["The frame is written."], work: (cwd) => Object.entries(files).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    unframed(a);
    await setBudgets(c, only("frame", { tokens: 25 }));

    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped).toMatchObject({ says: stoppedSays("frame", 0, "the session reached its stage's budget of 25 tokens, having spent 30 tokens"), stages: [{ kind: "frame", round: 0, state: "failed" }] });
    expect(line(c, a.id)?.chain?.says).toBe(stopped.says);
    expect((await entriesOf(c, a.id)).map(({ chain, stopped: why, usage }) => [chain, why, usage?.models[0]?.inputTokens])).toEqual([[{ kind: "frame", round: 0 }, "limit", 6]]);

    // The work item has spent its 30 tokens, so the next start begins no session and lists no stage.
    await setBudgets(c, only("frame", { tokens: 25 }, { tokens: 30 }));
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "stopped")).toMatchObject({ says: stoppedSays("frame", 0, "the work item reached its budget of 30 tokens, having spent 30 tokens, so no session began"), stages: [{ kind: "frame", round: 0, state: "failed" }] });
    expect(started).toHaveLength(1);

    await setBudgets(c, noBudgets());
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "rested")).toMatchObject({ stages: [{ kind: "frame", state: "failed" }, { kind: "frame", state: "finished" }] });
    expect(started).toHaveLength(2);
  });

  it("runs the broad gate of a work item that has spent its budget, which runs no agent, and stops the chain at the inspector's session, which the budget holds (S7, S12)", async () => {
    const { adapter, started } = noted(fakeAdapter());
    const { c, made, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const earlier: LedgerEntry = { workItemId: a.id, repo: made.repo, branch: a.branch, stage: { role: "crafter", stage: "build" }, chain: { kind: "build", round: 1 }, startedAt: NOW, endedAt: NOW, state: "finished", stopped: null, usage: used(true, [20, 5, 3, 2], 0.4) };
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(earlier)}\n`);
    await setBudgets(c, only("inspection", {}, { tokens: 30 }));

    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain).toMatchObject({ says: stoppedSays("inspection", 1, "the work item reached its budget of 30 tokens, having spent 30 tokens, so no session began"), stages: [{ kind: "gate", state: "finished" }] });
    expect(started).toHaveLength(0);
  });

  it("says in the chain's own sentence how much of the dollars a work item spent is a guess, where its budget refuses the inspector's session, and so does the session its cap ended (S8 of #141)", async () => {
    // The first session's cost is no guess and makes the login known as billed for each token; the second's only call costs a guess that reaches the cap.
    const guess: FakeCall = { ...call(false, 0.3), guessed: true };
    const { adapter, started } = noted(fakeAdapter({ calls: (prompt) => (prompt === "First?" ? [] : [guess, call(false)]), usage: () => used(false, [1, 1, 1, 1], 0.2) }));
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const session = async (prompt: string): Promise<HeadlessInfo> => {
      const { id } = await d.startRoleSession(a.id, prompt, PROOFER);
      return c.until(() => c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === id && m.headless.state !== "working" ? [m.headless] : [])).at(0));
    };
    expect(await session("First?")).toMatchObject({ state: "finished" });
    await setBudgets(c, only("inspection", {}, { usd: 0.5 }));
    expect(await session("Second?")).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its work item's budget of $0.50, the work item having spent $0.50 ($0.30 of it a guess)" });

    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "stopped")).toMatchObject({ says: stoppedSays("inspection", 1, "the work item reached its budget of $0.50, having spent $0.50 ($0.30 of it a guess), so no session began"), stages: [{ kind: "gate", state: "finished" }] });
    expect(started).toHaveLength(2);
  });
});
