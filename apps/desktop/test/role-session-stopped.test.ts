// layer: daemon
// What a stopped role session cost, on the person's own `claude` against a
// stand-in model, which spends no usage and needs no login
// (`model-stand-in.ts`). No script of the suite runs it:
// `pnpm run role:stopped` sets `OWLERY_ROLE_REFUSAL` to `stopped` and takes
// its cases, a stop at a request, a stop at the limit and the daemon's close.
// Each session makes one call that ends and is cut in its second, whose
// answer the stand-in opens and never ends. It shows what no fake shows: that
// the CLI writes its own total to its log as the daemon's stop ends it, and
// that the ledger's entry holds that total's cost. `OWLERY_ROLE_CLI` names
// another binary, as in `role-session.test.ts`.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { PROOFER, cleanups } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { startModelStandIn, toolResults } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { foundCli } from "./role-session-cases";
import { standIn } from "./stand-ins";

/** The role bundle as the tree holds it, which the sessions are launched with. */
const bundleDir = ownPath("apps/desktop/role-bundle", __filename);

const STOPPED = process.env.OWLERY_ROLE_REFUSAL === "stopped";

/** The longest a case waits for its session to reach the call it is cut in, and for its entry. */
const REACH_MS = 60_000;
/** The time limit of the session its limit stops, long enough for its first call to end: the CLI reached its second within 3 s here (2026-12-23). */
const LIMIT_MS = 15_000;

/** A case's own limit, over the waits above, the start of the daemon and the read of the shell. */
const CASE_MS = 180_000;

/** What the CLI's log of a conversation holds as its newest total: the cost, and the counts by model. */
function totalIn(config: string, conversation: string): { totalCostUSD: number; modelUsage: Record<string, { inputTokens: number; outputTokens: number }> } | undefined {
  const projects = join(config, "projects");
  const lines = readdirSync(projects).flatMap((name) => readdirSync(join(projects, name)).filter((file) => file === `${conversation}.jsonl`).flatMap((file) => readFileSync(join(projects, name, file), "utf8").split("\n")));
  const totals = lines.filter((line) => line.includes('"cost-state"')).map((line) => JSON.parse(line) as { type: string; totalCostUSD: number; modelUsage: Record<string, { inputTokens: number; outputTokens: number }> });
  return totals.findLast(({ type }) => type === "cost-state");
}

/** A daemon whose one work item's proofer has made one call and waits in its second, on the installed CLI pointed at a stand-in model. `entry` waits for the one entry of the run folder's ledger and holds its cost against the log's. */
async function cutInItsSecondCall(options: Partial<DaemonOptions> = {}) {
  const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-stopped-")));
  cleanups.push(() => removeFolder(kept));
  const [config, home, runDir] = ["config", "home", "run"].map((name) => join(kept, name)) as [string, string, string];
  for (const folder of [config, home, runDir]) mkdirSync(folder);
  let reached = false;
  const model = await startModelStandIn(
    () => "echo one",
    undefined,
    undefined,
    (results) => ({ input_tokens: 10, output_tokens: 1, cache_read_input_tokens: 1000 * results, cache_creation_input_tokens: 2000, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 2000 } }),
    (body) => {
      if (toolResults(body).length === 0) return null;
      reached = true;
      return { held: "one two three" };
    },
  );
  cleanups.push(() => model.close());
  const found = await foundCli();
  // The CLI takes the script's place, so the daemon's signal and its wait are the CLI's own.
  const cli = standIn(join(kept, "claude"), `export ANTHROPIC_BASE_URL='${model.url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport HOME='${home}'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\nexec '${found.cli}' "$@"`);
  const shell = standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${found.path}' '${config}'`);
  const { daemon: d, c, workItem } = await withWorkItem({ now: Date.now, runDir, bundleDir, roleAdapter: claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(kept, "roles"), version: "0.18.0" }), ...options });
  const { id } = await d.startRoleSession(workItem.id, "Answer.", PROOFER);
  await c.until(() => (reached ? true : undefined), REACH_MS);
  const read = (): LedgerEntry[] => readFileSync(join(runDir, "ledger.jsonl"), "utf8").trimEnd().split("\n").map((line) => JSON.parse(line) as LedgerEntry);
  const holds = (entries: LedgerEntry[], stopped: LedgerEntry["stopped"]): void => {
    expect(entries).toHaveLength(1);
    const [entry] = entries as [LedgerEntry];
    const total = totalIn(config, entry.session ?? "");
    console.log(JSON.stringify({ stopped: entry.stopped, state: entry.state, ms: entry.endedAt - entry.startedAt, usage: entry.usage, total }, null, 2));
    expect(entry).toMatchObject({ state: "failed", stopped });
    expect(total?.totalCostUSD).toBeGreaterThan(0);
    expect(entry.usage?.costUsd).toBe(total?.totalCostUSD);
    // The call that ended is in it, and the one the stop cut is not.
    expect(entry.usage?.models.map(({ inputTokens, cacheReadTokens, cacheWriteTokens }) => [inputTokens, cacheReadTokens, cacheWriteTokens])).toEqual([[10, 0, 2000]]);
  };
  const entriesOf = async (): Promise<LedgerEntry[]> => {
    c.send({ type: "readLedger", requestId: 900, workItemId: workItem.id });
    const answer = await c.message("ledger", (m) => m.requestId === 900);
    return answer.entries;
  };
  return { d, c, id, read, holds, entriesOf };
}

describe.skipIf(!STOPPED)("what a stopped session cost, on the person's own claude, against a stand-in model that costs nothing", () => {
  it("is the total the CLI's own log holds, where a request stopped the session (S9 of #141)", async () => {
    const { c, id, holds, entriesOf } = await cutInItsSecondCall();
    c.send({ type: "stopHeadless", requestId: 2, id });
    await c.message("headless", (m) => m.headless.id === id && m.headless.state === "failed");
    holds(await entriesOf(), "request");
  }, CASE_MS);

  it("is the same where the session reached its time limit (S9 of #141)", async () => {
    const { c, id, holds, entriesOf } = await cutInItsSecondCall({ headlessLimitMs: LIMIT_MS });
    await c.until(() => c.messages.find((m) => m.type === "headless" && m.headless.id === id && m.headless.state === "failed"), 2 * LIMIT_MS);
    holds(await entriesOf(), "limit");
  }, CASE_MS);

  it("is the same where the daemon closed, whose close waited for it (S10 of #141)", async () => {
    const { d, read, holds } = await cutInItsSecondCall();
    await d.close();
    holds(read(), "daemon");
  }, CASE_MS);
});
