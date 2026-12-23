// layer: logic
// What a conversation used, read from Claude Code's own log of it
// (`src/daemon/adapters/claude-logged-usage.ts`). A case writes the log as a
// transcript of a config folder of its own, in the form Claude Code 2.1.356
// writes it, and starts no CLI.
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { loggedUsageIn } from "../src/daemon/adapters/claude-logged-usage";

const CONVERSATION = "0f0e0d0c-1111-4222-8333-444455556666";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A config folder that keeps the conversation's log with these lines in the project folder `project`, a line of text as it is given and any other as JSON. */
function folderWith(lines: readonly unknown[], project = "-w"): string {
  const folder = mkdtempSync(join(tmpdir(), "owlery-logged-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  keep(folder, lines, project);
  return folder;
}
function keep(folder: string, lines: readonly unknown[], project: string): string {
  mkdirSync(join(folder, "projects", project), { recursive: true });
  const path = join(folder, "projects", project, `${CONVERSATION}.jsonl`);
  writeFileSync(path, lines.map((line) => (typeof line === "string" ? line : `${JSON.stringify(line)}\n`)).join(""));
  return path;
}

type Counts = readonly [input: number, output: number, cacheRead: number, cacheWritten: number];
const call = (id: string, [input_tokens, output_tokens, cache_read_input_tokens, cache_creation_input_tokens]: Counts, model = "owl-1") => ({ type: "assistant", message: { id, role: "assistant", model, content: [], usage: { input_tokens, output_tokens, cache_read_input_tokens, cache_creation_input_tokens } } });
const total = (totalCostUSD: number, models: Record<string, Counts>, more: Record<string, unknown> = {}) => ({
  type: "cost-state",
  totalCostUSD,
  modelUsage: Object.fromEntries(Object.entries(models).map(([model, [inputTokens, outputTokens, cacheReadInputTokens, cacheCreationInputTokens]]) => [model, { inputTokens, outputTokens, cacheReadInputTokens, cacheCreationInputTokens, webSearchRequests: 0, costUSD: totalCostUSD }])),
  hasUnknownModelCost: false,
  ...more,
});
const used = (model: string, [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens]: Counts, costUsd: number | null) => ({ model, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd });

describe("what a conversation used, from Claude Code's log of it", () => {
  it("gives the CLI's own total with its costs, marked as it is told, where the total stands after the last model call, and as a guess where the total holds a model of no known price (S9)", async () => {
    const lines = [{ type: "user", message: { role: "user", content: 'the word "assistant"' } }, call("m1", [1, 2, 3, 4]), total(0.25, { "owl-1": [1, 2, 3, 4] }), { type: "last-prompt" }];
    expect(await claudeAdapter({}).loggedUsage?.(folderWith(lines), CONVERSATION, true)).toEqual({ of: "conversation", usage: { costUsd: 0.25, converted: true, models: [used("owl-1", [1, 2, 3, 4], 0.25)] } });
    const guessed = [call("m1", [1, 2, 3, 4]), total(0.25, { "owl-1": [1, 2, 3, 4] }, { hasUnknownModelCost: true })];
    expect(await loggedUsageIn(folderWith(guessed), CONVERSATION, false)).toEqual({ of: "conversation", usage: { costUsd: 0.25, converted: false, guessed: true, models: [used("owl-1", [1, 2, 3, 4], 0.25)] } });
  });

  it("gives the newest of two totals, and the calls alone, by model with no cost, where calls follow the newest total: each message once, and no line the CLI wrote itself (S12)", async () => {
    const earlier = [call("m1", [1, 2, 3, 4]), total(0.25, { "owl-1": [1, 2, 3, 4] })];
    const both = [...earlier, call("m2", [10, 20, 30, 40]), total(0.75, { "owl-1": [11, 22, 33, 44] })];
    expect(await loggedUsageIn(folderWith(both), CONVERSATION, true)).toMatchObject({ of: "conversation", usage: { costUsd: 0.75, models: [{ inputTokens: 11 }] } });
    const killed = [...earlier, call("m2", [10, 20, 30, 40]), call("m2", [10, 20, 30, 40]), call("m3", [1, 1, 1, 1]), call("m4", [5, 5, 5, 5], "owl-2"), { type: "assistant", message: { id: "x", model: "<synthetic>" } }];
    expect(await loggedUsageIn(folderWith(killed), CONVERSATION, true)).toEqual({ of: "calls", usage: { costUsd: null, converted: true, models: [used("owl-1", [11, 21, 31, 41], null), used("owl-2", [5, 5, 5, 5], null)] } });
    // A line of the CLI's own after the total is no model call.
    expect(await loggedUsageIn(folderWith([...earlier, { type: "assistant", message: { id: "x", model: "<synthetic>" } }]), CONVERSATION, true)).toMatchObject({ of: "conversation" });
  });

  it("gives the calls where no total stands, with a line the end of the process cut left out (S11)", async () => {
    expect(await loggedUsageIn(folderWith([call("m1", [1, 2, 3, 4]), '{"type":"cost-state","totalCostUSD":0.2']), CONVERSATION, true)).toEqual({ of: "calls", usage: { costUsd: null, converted: true, models: [used("owl-1", [1, 2, 3, 4], null)] } });
  });

  it("gives nothing, and does not reject, for a log that is not found, cannot be read, or holds no usage, and for an id that is no conversation's (S11)", async () => {
    const folder = folderWith([{ type: "user" }]);
    expect(await loggedUsageIn(folder, CONVERSATION, true)).toBeNull();
    expect(await loggedUsageIn(join(folder, "none"), CONVERSATION, true)).toBeNull();
    expect(await loggedUsageIn(folder, `../-w/${CONVERSATION}`, true)).toBeNull();
    // A folder at the log's path opens and cannot be read.
    const other = mkdtempSync(join(tmpdir(), "owlery-logged-"));
    cleanups.push(() => rmSync(other, { recursive: true, force: true }));
    mkdirSync(join(other, "projects", "-w", `${CONVERSATION}.jsonl`), { recursive: true });
    expect(await loggedUsageIn(other, CONVERSATION, true)).toBeNull();
  });

  it("gives nothing where the newest total, or a call after it, is in another form, and the total where one stands after that line (S11)", async () => {
    const good = total(0.25, { "owl-1": [1, 2, 3, 4] });
    const forms = [
      { ...good, totalCostUSD: "0.25" },
      { ...good, modelUsage: [] },
      { ...good, modelUsage: { "owl-1": { inputTokens: 1 } } },
      { type: "assistant", message: { id: "m2", model: "owl-1" } },
      { type: "assistant", message: { model: "owl-1", usage: call("m", [1, 1, 1, 1]).message.usage } },
      { type: "assistant" },
    ];
    for (const form of forms) {
      expect([form, await loggedUsageIn(folderWith([call("m1", [1, 2, 3, 4]), good, form]), CONVERSATION, true)]).toEqual([form, null]);
      expect([form, await loggedUsageIn(folderWith([form, good]), CONVERSATION, true)]).toMatchObject([form, { of: "conversation", usage: { costUsd: 0.25 } }]);
    }
  });

  it("reads the log that was written last where two project folders keep the conversation, and a total on a line longer than the part it reads at once, in letters of several bytes, that no line break ends", async () => {
    const folder = folderWith([call("m1", [1, 1, 1, 1]), total(0.1, { "owl-1": [1, 1, 1, 1] })], "-a");
    const newer = keep(folder, [call("m1", [2, 2, 2, 2], "부엉이"), JSON.stringify(total(0.2, { 부엉이: [2, 2, 2, 2] }, { more: "부엉이".repeat(300_000) }))], "-b");
    const later = new Date(Date.now() + 60_000);
    utimesSync(newer, later, later);
    expect(await loggedUsageIn(folder, CONVERSATION, true)).toEqual({ of: "conversation", usage: { costUsd: 0.2, converted: true, models: [used("부엉이", [2, 2, 2, 2], 0.2)] } });
  });
});
