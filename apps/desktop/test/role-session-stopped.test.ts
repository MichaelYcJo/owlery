// layer: daemon
// What a stopped role session cost, on the person's own `claude` against a
// stand-in model, which spends no usage and needs no login
// (`model-stand-in.ts`). No script of the suite runs it:
// `pnpm run role:stopped` sets `OWLERY_ROLE_REFUSAL` to `stopped` and takes
// its cases, a stop at a request, a stop at the limit, the daemon's close, and
// the daemon's crash, where a daemon in a process of its own
// (`cut-daemon.ts`) is ended with `SIGKILL` and another starts on its run
// folder, once with the CLI left alone and once with the CLI killed too, as
// a restart of the machine ends both. One more case has the next daemon start
// while the first one closes, so both signal the CLI as it ends. Each session
// is cut in the call after the ones that ended, whose answer the stand-in
// opens and never ends. It shows what no fake shows: that the CLI writes its
// own total to its log as the daemon's stop ends it, and that the ledger's
// entry holds that total's cost. `OWLERY_ROLE_CLI` names another binary, as in
// `role-session.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { PROOFER, TOKEN, cleanups, client, daemon } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { startModelStandIn, toolResults } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { BUILT_BRANCH, buildRunRepository, chainIn, foundCli, groupOf, ledgerIn, recordBuildRun, runs } from "./role-session-cases";
import { standIn } from "./stand-ins";
import { until } from "./waits";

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

/** What a call of the stand-in model used, by how many tool results its request holds. */
const called = (results: number): Record<string, unknown> => ({ input_tokens: 10, output_tokens: 1, cache_read_input_tokens: 1000 * results, cache_creation_input_tokens: 2000, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 2000 } });

/** The login shell that finds the installed CLI pointed at the stand-in model `url`, with a home and a config folder of the case's own. */
async function shellFor(kept: string, url: string, { config, home }: { config: string; home: string }): Promise<string> {
  const found = await foundCli();
  // The CLI takes the script's place, so the daemon's signal and its wait are the CLI's own.
  const cli = standIn(join(kept, "claude"), `export ANTHROPIC_BASE_URL='${url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport HOME='${home}'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\nexec '${found.cli}' "$@"`);
  return standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${found.path}' '${config}'`);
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
    called,
    (body) => {
      if (toolResults(body).length === 0) return null;
      reached = true;
      return { held: "one two three" };
    },
  );
  cleanups.push(() => model.close());
  const shell = await shellFor(kept, model.url, { config, home });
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

/**
 * What the ledger holds of a build the end of its daemon cut: the daemon runs
 * in a process of its own, the crafter's session has made two calls that
 * ended and waits in its third, and the daemon is ended as `how` says: with
 * `SIGKILL`, the CLI left alone (`alone`) or killed too (`both`), or by its
 * close (`closing`), which the next daemon's start does not wait for. The
 * next daemon's adapter starts no session, so the chain it starts again makes
 * no call. `signals` holds, for each `SIGTERM` the next daemon sent the
 * session's group, whether the group still ran.
 */
async function crashed(how: "alone" | "both" | "closing") {
  const repository = buildRunRepository();
  cleanups.push(() => repository.remove());
  const kept = repository.base;
  const [config, home, runDir] = ["config", "home", "run"].map((name) => join(kept, name)) as [string, string, string];
  for (const folder of [config, home, runDir]) mkdirSync(folder, { mode: 0o700 });
  let reached = false;
  const model = await startModelStandIn(
    () => "echo one",
    () => [{ name: "Bash", input: { command: "echo two", description: "The stand-in model's second call" } }],
    undefined,
    called,
    (body) => {
      if (toolResults(body).length < 2) return null;
      reached = true;
      return { held: "one two three" };
    },
  );
  cleanups.push(() => model.close());
  const env = { ...process.env, SHELL: await shellFor(kept, model.url, { config, home }) };
  const script = join(kept, "cut-daemon.js");
  await build({ entryPoints: [join(__dirname, "cut-daemon.ts")], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty", "ws", "bufferutil", "utf-8-validate"] });
  // A process group of its own, as the app starts its daemon detached, so the signal below reaches the daemon's process alone.
  const first: ChildProcess = spawn(process.execPath, [script], { env: { ...env, NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_CUT_RUN: runDir, OWLERY_CUT_WORKTREES: repository.root, OWLERY_CUT_BUNDLE: bundleDir, OWLERY_CUT_TOKEN: TOKEN }, stdio: ["pipe", "pipe", "inherit"], detached: true });
  let pid = 0;
  const kill = (target: number): void => {
    try {
      process.kill(target, "SIGKILL");
    } catch {
      // It ended.
    }
  };
  // What a case that failed on its way left running: the daemon's process and the session's group.
  let entered = false;
  cleanups.push(() => {
    if (first.pid !== undefined && first.exitCode === null && first.signalCode === null) kill(first.pid);
    if (pid !== 0 && !entered) kill(-pid);
  });
  const said: Record<string, unknown>[] = [];
  createInterface({ input: first.stdout! }).on("line", (line) => said.push(JSON.parse(line) as Record<string, unknown>));
  const port = await until(() => said.find((line) => typeof line.port === "number")?.port as number | undefined, "the port of the daemon's process", { ms: REACH_MS, poll: 100 });
  const c = await client(`ws://127.0.0.1:${String(port)}`);
  c.send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "Build a farewell and a greeting of many names", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
  const { workItem } = await c.message("workItemCreated");
  recordBuildRun(workItem.worktree, "role:stopped");
  first.stdin?.write(`${String(workItem.id)}\n`);
  const stage = await until(
    (): ChainStage | undefined => {
      const refused = said.find((line) => typeof line.refused === "string");
      if (refused) throw new Error(`the daemon refused the start: ${String(refused.refused)}`);
      const last = chainIn(c.messages, workItem.id)?.stages.at(-1);
      return reached && last?.kind === "build" && last.pid !== undefined && last.session !== undefined ? last : undefined;
    },
    "the build stage in its third call, which holds its process's id and its session",
    { ms: REACH_MS, poll: 100 },
  );
  pid = stage.pid ?? 0;
  expect(runs(pid)).toBe(true);
  const over = new Promise((resolve) => first.once("exit", resolve));
  const signals: boolean[] = [];
  const signal = process.kill.bind(process);
  process.kill = (target, name) => {
    if (target === -pid && name === "SIGTERM") signals.push(runs(pid));
    return signal(target, name);
  };
  cleanups.push(() => void (process.kill = signal));
  if (how === "closing") {
    first.stdin?.write("close\n");
    await until(() => said.find((line) => line.closing === true), "the begin of the first daemon's close", { ms: REACH_MS, poll: 1 });
  } else kill(first.pid ?? 0);
  if (how === "both") kill(-pid);
  if (how !== "closing") await over;
  const real = claudeAdapter(env, { bundleDir, rulesDir: join(runDir, "roles"), version: "0.18.0" });
  const { url: next } = await daemon({ runDir, bundleDir, worktreesRoot: repository.root, now: Date.now, roleAdapter: { ...real, start: () => Promise.reject(new Error("the case starts no session after the crash")) } });
  const after = await client(next);
  const entry = await until(() => ledgerIn(runDir).find(({ startedAt }) => startedAt === stage.startedAt), "the entry of the cut stage", { ms: REACH_MS, poll: 100 });
  entered = true;
  await over;
  // The start the case refuses comes after the next daemon wrote the stage's entry or left it to the first one's, so no daemon writes another.
  await until(() => {
    const lists = after.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? [m.workItems] : [])).at(-1);
    const last = lists?.find((item) => item.id === workItem.id)?.chain?.stages.at(-1);
    return last !== undefined && last.startedAt !== stage.startedAt && last.state === "failed" ? true : undefined;
  }, "the end of the start the case refuses", { ms: REACH_MS, poll: 100 });
  expect(ledgerIn(runDir).filter(({ startedAt }) => startedAt === stage.startedAt)).toHaveLength(1);
  const total = totalIn(config, entry.session ?? "");
  console.log(JSON.stringify({ stopped: entry.stopped, state: entry.state, session: entry.session === stage.session?.id, account: entry.account, ms: entry.endedAt - entry.startedAt, usage: entry.usage, total }, null, 2));
  expect(entry).toMatchObject({ workItemId: workItem.id, state: "failed", stopped: "daemon", session: stage.session?.id, account: { id: 0, name: "System default" }, resumed: null });
  expect(groupOf(pid)).toEqual([]);
  // The two calls that ended are in it, and the one the crash cut is not.
  expect(entry.usage?.models.map(({ inputTokens, cacheReadTokens, cacheWriteTokens }) => [inputTokens, cacheReadTokens, cacheWriteTokens])).toEqual([[20, 1000, 4000]]);
  return { entry, total, signals };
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

  it("is the same where the daemon crashed, and the next daemon ended the process it left and entered the stage (S15 of #141)", async () => {
    const { entry, total } = await crashed("alone");
    expect(total?.totalCostUSD).toBeGreaterThan(0);
    expect(entry.usage?.costUsd).toBe(total?.totalCostUSD);
  }, CASE_MS);

  it("is the same, entered once, where the next daemon started while the one before it still closed, and signalled the process again while it ended (S15 of #141)", async () => {
    const { entry, total, signals } = await crashed("closing");
    // The first daemon signalled it before the next one started, and it still ran at the next one's signal.
    expect(signals).toEqual([true]);
    expect(total?.totalCostUSD).toBeGreaterThan(0);
    expect(entry.usage?.costUsd).toBe(total?.totalCostUSD);
  }, CASE_MS);

  it("is the tokens of the calls that ended, with no cost, where the crash ended the session's process with the daemon's before it wrote a total (S15 of #141)", async () => {
    const { entry, total } = await crashed("both");
    expect(total).toBeUndefined();
    expect(entry.usage?.costUsd).toBeNull();
  }, CASE_MS);
});
