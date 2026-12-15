// layer: daemon
// The budgets the daemon keeps (`src/daemon/daemon-budgets.ts`): the client's
// `setBudgets` that replaces them, the `budgets` message every client is sent
// at each change, the `budgets` of `ready`, and the daemon started again on
// the run folder that keeps them. Every daemon runs on the fake adapter, and
// no case starts an agent.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { noBudgets, type Budgets } from "../src/shared/budgets";
import { cleanups, client, daemon } from "./daemon-run";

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
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe('There is no stage "gate" to hold a budget: the stages are frame, build, round, fix-pass, inspection and judgment.');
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

  it("holds the budgets after the daemon is started again on the run folder, sends them in its `ready`, and holds none where the file does not read, naming the file in its log", async () => {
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
    expect(log.mock.calls.map(([line]) => String(line)).some((line) => line.includes(join(runDir, "budgets.json")))).toBe(true);
  });
});
