// What a conversation used, read from Claude Code's own log of it: the
// transcript `<id>.jsonl` its config folder keeps. As its process ends the
// CLI writes there a line `cost-state`, its own total of the whole
// conversation by model at its own prices, and it does so at a `SIGTERM` too,
// where its stream says nothing. A process that was killed writes none, and
// leaves the `usage` of each model call that ended on the call's `assistant`
// lines. The daemon reaches it through `RoleAdapter.loggedUsage`, which names
// no vendor (docs/architecture.md, "State lives in three places"). The log's
// format is not public, so a line of the usage in no form this module knows
// gives nothing, and no error. It opens the log for reading alone and keeps
// no text of it.
import { open } from "node:fs/promises";
import type { ModelUsage, Usage } from "../../shared/protocol-ledger";
import { usageSum } from "../usage-sums";
import type { LoggedUsage } from "./adapter";
import { transcriptsOf } from "./claude-conversations";

/** How much of a log is read at once, so a long one is never held whole. */
const PART_BYTES = 1024 * 1024;

/** The model the CLI names on an `assistant` line it wrote itself, for which no model was called. */
const NO_MODEL = "<synthetic>";

const NEWLINE = 0x0a;

type Fields = Record<string, unknown>;
const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

/** The lines of the file, in its order, the text after its last line break among them. */
async function* linesOf(path: string): AsyncGenerator<string> {
  const handle = await open(path, "r");
  try {
    const part = Buffer.alloc(PART_BYTES);
    let rest = Buffer.alloc(0);
    for (;;) {
      const { bytesRead } = await handle.read(part, 0, PART_BYTES, null);
      if (bytesRead === 0) break;
      const held = Buffer.concat([rest, part.subarray(0, bytesRead)]);
      const end = held.lastIndexOf(NEWLINE);
      if (end !== -1) yield* held.subarray(0, end).toString("utf8").split("\n");
      rest = held.subarray(end + 1);
    }
    if (rest.length > 0) yield rest.toString("utf8");
  } finally {
    await handle.close();
  }
}

/** One model's counts, from the four fields `names` gives, with its cost, or nothing where one of them is no number. */
function modelOf(model: string, held: unknown, names: readonly [string, string, string, string], cost: string | null): ModelUsage | undefined {
  if (!isFields(held)) return undefined;
  const [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens] = names.map((name) => held[name]);
  const costUsd = cost === null ? null : held[cost];
  if (typeof inputTokens !== "number" || typeof outputTokens !== "number" || typeof cacheReadTokens !== "number" || typeof cacheWriteTokens !== "number") return undefined;
  if (costUsd !== null && typeof costUsd !== "number") return undefined;
  return { model, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd };
}

/** The total a `cost-state` line holds, or nothing where the line is in another form. */
function totalOf(line: Fields, converted: boolean): Usage | undefined {
  const { totalCostUSD, modelUsage, hasUnknownModelCost } = line;
  if (typeof totalCostUSD !== "number" || !isFields(modelUsage)) return undefined;
  const models = Object.entries(modelUsage).map(([model, held]) => modelOf(model, held, ["inputTokens", "outputTokens", "cacheReadInputTokens", "cacheCreationInputTokens"], "costUSD"));
  if (!models.every((model) => model !== undefined)) return undefined;
  return { costUsd: totalCostUSD, converted, ...(hasUnknownModelCost === true ? { guessed: true as const } : {}), models };
}

/** The model call an `assistant` line is of, by its message's id with what it used, null for a line the CLI wrote itself, or nothing where the line is in another form. */
function callOf(line: Fields, converted: boolean): { id: string; usage: Usage } | null | undefined {
  const { message } = line;
  if (!isFields(message)) return undefined;
  const { id, model, usage } = message;
  if (model === NO_MODEL) return null;
  if (typeof id !== "string" || typeof model !== "string") return undefined;
  const used = modelOf(model, usage, ["input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"], null);
  return used === undefined ? undefined : { id, usage: { costUsd: null, converted, models: [used] } };
}

/** A line of the log as JSON, or nothing for a line that can hold no usage and for one that is no object, as a line the end of its process cut. */
function read(line: string): Fields | undefined {
  // Most lines hold a message's text or a tool's result, and none of them is parsed.
  if (!line.includes('"cost-state"') && !line.includes('"assistant"')) return undefined;
  try {
    const parsed: unknown = JSON.parse(line);
    return isFields(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The adapter's `loggedUsage` (`adapter.ts#RoleAdapter.loggedUsage`), from
 * the conversation's transcript that was written last. A message stands on
 * several `assistant` lines with one id and the same counts, so each id
 * counts once. A line of the usage in another form makes what stands after
 * the total before it unknown, so the log gives nothing unless a later total,
 * which holds the whole conversation, stands after that line.
 */
export async function loggedUsageIn(folder: string, conversation: string, converted: boolean): Promise<LoggedUsage | null> {
  const newest = transcriptsOf(folder, conversation).sort((a, b) => b.writtenAt - a.writtenAt)[0];
  if (newest === undefined) return null;
  let total: Usage | undefined;
  let unknown = false;
  const calls = new Map<string, Usage>();
  try {
    for await (const text of linesOf(newest.path)) {
      const line = read(text);
      if (line?.type === "cost-state") {
        total = totalOf(line, converted);
        unknown = total === undefined;
        calls.clear();
      } else if (line?.type === "assistant") {
        const call = callOf(line, converted);
        if (call === undefined) unknown = true;
        else if (call !== null) calls.set(call.id, call.usage);
      }
    }
  } catch {
    return null;
  }
  if (unknown) return null;
  const used = usageSum([...calls.values()]);
  if (used !== null) return { of: "calls", usage: used };
  return total === undefined ? null : { of: "conversation", usage: total };
}
