// layer: daemon
// A verifying round that goes on from the session of the round before it, and
// an inspection that goes on from the newest one, on the person's own `claude` against a stand-in model, which spends no usage
// and needs no login (`model-stand-in.ts`). No script of the suite runs it:
// `pnpm run role:refusal:resume` sets `OWLERY_ROLE_REFUSAL` to `resume` and
// takes the one case. The daemon's chain takes a work item through round 1,
// a fix pass and round 2 to an inspection that withholds, and after a commit
// of the case's through the next inspection, the stand-in answers each
// session as the fake roles of the chain's cases do, and the case reads the
// entries of the ledger. It shows what no fake shows: that the CLI goes on
// under the conversation's own id, and that what it reports of the whole
// conversation becomes the second stage's part alone. `OWLERY_ROLE_CLI`
// names another binary, as in `role-session.test.ts`.
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { LAST_WRITE_MS, RESUMED_INSPECTION_LINE, resumedRoundLine } from "../src/daemon/session-resume";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { closesBlock, givenFix, givenInspection, givenRound, judges, proofs, runSection } from "./chain-roles";
import { standing } from "./chain-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { SHELL_SIGNATURE } from "./claude-look-cases";
import { type StandInCall, startModelStandIn } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { copyingShell, foundCli } from "./role-session-cases";

/** The role bundle as the tree holds it, which the sessions are launched with. */
const bundleDir = ownPath("apps/desktop/role-bundle", __filename);

const RESUME = process.env.OWLERY_ROLE_REFUSAL === "resume";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

type Sent = { role?: string; content?: string | { type?: string; text?: string }[] };
const messagesOf = (body: Record<string, unknown> | null): Sent[] => (Array.isArray(body?.messages) ? (body.messages as Sent[]) : []);
const textOf = ({ content }: Sent): string => (typeof content === "string" ? content : (content ?? []).map(({ text }) => text ?? "").join("\n"));
const isResult = ({ content }: Sent): boolean => Array.isArray(content) && content.some(({ type }) => type === "tool_result");
/** The prompt a request's turn answers, the newest one the conversation holds, and whether a call of that turn was answered since. */
function turnOf(body: Record<string, unknown> | null): { prompt: string; called: boolean } {
  const users = messagesOf(body).filter(({ role }) => role === "user");
  return { prompt: textOf(users.findLast((message) => !isResult(message)) ?? {}), called: users.at(-1) !== undefined && isResult(users.at(-1)!) };
}

describe.skipIf(!RESUME)("a verifying round and a later inspection on the person's own claude, against a stand-in model that costs nothing", () => {
  it("goes on under round 1's session, whose conversation its requests hold, and names in its entry that conversation and what round 2 used alone, and after a withheld verdict and a commit goes on under the first inspection's in the same way (S1, S2, S3, S7 of #1794)", async () => {
    const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-resume-")));
    cleanups.push(() => removeFolder(kept));
    const config = join(kept, "config");
    for (const folder of [config, join(kept, "home")]) mkdirSync(folder);
    let worktree = "";
    /** Each session's answer, as the fake role of its kind gives it: the crafter commits its fix by one command first. */
    const answers = (body: Record<string, unknown>): string | StandInCall | null => {
      if (!Array.isArray(body.tools) || body.tools.length === 0) return null;
      const { prompt, called } = turnOf(body);
      if (givenRound(prompt).round > 0) return proofs(givenRound(prompt));
      if (givenInspection(prompt).run > 0) return runSection(givenInspection(prompt), givenInspection(prompt).run === 1 ? "withheld reason: the changelog is missing" : "cleared", givenInspection(prompt).owed);
      const { open } = givenFix(prompt);
      if (open.length === 0) return judges(prompt);
      if (!called) return { name: "Bash", input: { command: `cd '${worktree}' && printf 'A greeting.\\n' > feature.txt && git commit --quiet -am 'fix: end the greeting'`, description: "Commit the fix" } };
      return open.map((finding) => closesBlock(finding, `fixed ${git(worktree, "rev-parse", "HEAD").trim()}`)).join("\n");
    };
    /** What a call used: a stage's first session writes its context to the cache for an hour, and a request that holds an earlier answer reads that and writes a little more. */
    const usage = (_results: number, body: Record<string, unknown>): Record<string, unknown> => {
      const [read, write] = messagesOf(body).some(({ role }) => role === "assistant") ? [30_000, 500] : [0, 30_000];
      return { input_tokens: 2, output_tokens: 1, cache_read_input_tokens: read, cache_creation_input_tokens: write, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: write } };
    };
    const model = await startModelStandIn(() => "exit 1", undefined, undefined, usage, answers);
    cleanups.push(() => model.close());
    const pointed = `export ANTHROPIC_BASE_URL='${model.url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport HOME='${join(kept, "home")}'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\n`;
    const { shell } = copyingShell(kept, await foundCli(), pointed, config);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { now: Date.now, bundleDir, roleAdapter: claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(kept, "roles"), version: "0.17.0", signature: SHELL_SIGNATURE }) });
    const { id } = workItems[0]!;
    worktree = workItems[0]!.worktree;
    expect(await c.startChain(id)).toBe("done");
    // Longer than `STATE_MS`: six sessions of the CLI run to their ends, each against the stand-in model.
    const withheld = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" || chain?.state === "stopped" ? chain : undefined;
    }, 200_000);
    expect([withheld.state, withheld.stages.at(-1)?.kind, withheld.stages.at(-1)?.state]).toEqual(["stopped", "inspection", "finished"]);
    // A commit of the changelog alone answers the verdict, and owes no round and no gate. The work item's directory is named for the machine's clock here, so git lists it.
    const inspection = git(worktree, "ls-files", "--", "agentory/threads/*/inspection.md").trim();
    write(worktree, inspection.replace(/inspection\.md$/u, "changelog.md"), "# Changelog\n");
    commitAll(worktree, "docs: write the changelog");
    expect(await c.startChain(id)).toBe("done");
    const ended = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.stages.filter(({ kind }) => kind === "inspection").length === 2 && (chain.state === "rested" || chain.state === "stopped") ? chain : undefined;
    }, 80_000);
    const answer = await c.asked({ type: "readLedger", requestId: 900, workItemId: id });
    const entries: LedgerEntry[] = answer.type === "ledger" ? answer.entries : [];
    const rounds = entries.filter(({ chain }) => chain?.kind === "round");
    console.log(JSON.stringify({ says: ended.says, stages: ended.stages.map(({ kind, round, state, failure }) => [kind, round, state, failure]), rounds, inspections: entries.filter(({ chain }) => chain?.kind === "inspection") }, null, 2));

    const [first, second] = rounds;
    expect(rounds.map(({ state, resumed }) => [state, resumed])).toEqual([["finished", null], ["finished", first?.session]]);
    expect(second?.session).toBe(first?.session);
    // The entry's part: round 2 read round 1's context from the cache and wrote 500 tokens, which costs less than round 1's write of 30,000.
    expect(first?.usage?.models.map(({ cacheReadTokens, cacheWriteTokens }) => [cacheReadTokens, cacheWriteTokens])).toEqual([[0, 30_000]]);
    expect(second?.usage?.models.map(({ cacheReadTokens, cacheWriteTokens }) => [cacheReadTokens, cacheWriteTokens])).toEqual([[30_000, 500]]);
    expect(second?.usage?.costUsd).toBeGreaterThan(0);
    expect(second?.usage?.costUsd).toBeLessThan(first?.usage?.costUsd ?? 0);
    expect(second?.kept?.rules).toBe(first?.kept?.rules);
    // The CLI's own last write to the conversation stands within the time the daemon allows it, so what comes later is somebody else's (H4 f).
    const projects = join(config, "projects");
    const transcript = readdirSync(projects).flatMap((name) => readdirSync(join(projects, name)).filter((file) => file === `${first?.session ?? ""}.jsonl`).map((file) => join(projects, name, file)));
    const wrote = transcript.map((file) => statSync(file).mtimeMs - (second?.endedAt ?? 0));
    console.log("the CLI's last write after the entry of round 2 ended, in ms:", wrote);
    expect(wrote).toHaveLength(1);
    expect(wrote[0]).toBeLessThanOrEqual(LAST_WRITE_MS);
    // Round 2's request held round 1's prompt and answer, and its own prompt with the line that says so.
    const asked = model.received.find(({ body }) => givenRound(turnOf(body).prompt).round === 2);
    expect(messagesOf(asked?.body ?? null).some((message) => givenRound(textOf(message)).round === 1)).toBe(true);
    expect(turnOf(asked?.body ?? null).prompt).toContain(resumedRoundLine(1));
    // The second inspection goes on from the first in the same way: one session, its own part alone, and a prompt that hands what changed since the commit run 1 read.
    const [audited, again] = entries.filter(({ chain }) => chain?.kind === "inspection");
    expect([audited?.resumed, again?.resumed, again?.session, again?.state]).toEqual([null, audited?.session, audited?.session, "finished"]);
    expect([audited, again].map((entry) => entry?.usage?.models.map(({ cacheReadTokens, cacheWriteTokens }) => [cacheReadTokens, cacheWriteTokens]))).toEqual([[[0, 30_000]], [[30_000, 500]]]);
    const inspected = model.received.find(({ body }) => givenInspection(turnOf(body).prompt).run === 2);
    expect(messagesOf(inspected?.body ?? null).some((message) => givenInspection(textOf(message)).run === 1)).toBe(true);
    expect(turnOf(inspected?.body ?? null).prompt).toContain(RESUMED_INSPECTION_LINE);
    expect(turnOf(inspected?.body ?? null).prompt).not.toContain("diff --git a/feature.txt");
    // No other session goes on with a conversation.
    expect(entries.filter(({ chain, resumed }) => chain?.kind !== "round" && chain?.kind !== "inspection" && resumed)).toEqual([]);
    // The person's own CLI against a stand-in model, which `role:refusal:resume` starts; no agent's run times it.
  }, 300_000);
});
