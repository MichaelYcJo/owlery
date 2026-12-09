// layer: daemon
// The record of the work items that cleared (`src/daemon/model-outcomes.ts`),
// as the daemon writes it where it reads a work item's inspection as cleared
// (`src/daemon/daemon-reads.ts`) and as the chain command's `models` reads it
// from the run folder (issue #420). Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { appendFileSync, existsSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { chainCommand } from "../src/daemon/chain-command";
import { branchOf, git } from "./repositories";
import { client, stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { NOW, VERSION } from "./chain-work-item";
import { BUNDLE } from "./chain-command-run";
import { commitInspection } from "./chain-roles";
import { cleanups } from "./daemon-run";

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The work items `Cleared work` and `Lapsed work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Lapsed work"]));

describe("the record of the work items that cleared", () => {
  const NAME = "1795396351-cleared-work";
  /** The entries a work item's rounds left in the ledger, each of the round the list gives with the model it names. */
  const rounds = (made: { repo: string }, workItemId: number, branch: string, models: (string | null)[]): LedgerEntry[] =>
    models.map((model, index) => ({ workItemId, repo: realpathSync(made.repo), branch, stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: index + 1 }, startedAt: NOW, endedAt: NOW + 1, state: "finished", stopped: null, usage: null, account: null, model, head: null, session: null, given: null }));
  const lines = (runDir: string): unknown[] => (existsSync(join(runDir, "model-outcomes.jsonl")) ? readFileSync(join(runDir, "model-outcomes.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as unknown) : []);
  /** Runs the chain command's `models` in a worktree against the run folder, and gives what it printed. */
  const models = async (runDir: string, base: string, worktree: string): Promise<{ record: { stage: string; model: string; cleared?: unknown }[] }> => {
    const env = { PATH: process.env.PATH, HOME: base, OWLERY_RUN_DIR: runDir, OWLERY_BASE: "main" };
    const end = await chainCommand(["models"], { cwd: worktree, env, bundleDir: BUNDLE, version: VERSION, now: () => NOW, input: () => Promise.resolve(""), say: () => {} });
    if (end.code !== 0) throw new Error(`models was refused: ${end.err}`);
    return JSON.parse(end.out.split("\n")[0] ?? "") as { record: { stage: string; model: string; cleared?: unknown }[] };
  };

  it("appends one line, mode 0600, when the daemon reads a work item's inspection as cleared, from its rounds in the ledger, appends none for a second daemon that reads the same commit, and the chain command's `models` then reads the record beside the ledger (issue #420)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    const branch = branchOf(item);
    writeFileSync(join(stood.runDir, "ledger.jsonl"), rounds(stood.made, item.id, branch, ["sonnet", "sonnet", "sonnet"]).map((entry) => `${JSON.stringify(entry)}\n`).join(""));
    expect(lines(stood.runDir)).toEqual([]);
    const commit = commitInspection(item.worktree, { workItem: NAME, branch, base: item.baseCommit });
    await stood.c.until(() => (stood.c.workItem(item.id)?.inspection?.state === "cleared" ? true : undefined));
    await stood.c.until(() => (lines(stood.runDir).length === 1 ? true : undefined));
    expect(lines(stood.runDir)).toEqual([{ workItemId: item.id, repo: realpathSync(stood.made.repo), branch, commit, at: NOW, rounds: 3, model: "sonnet" }]);
    expect(statSync(join(stood.runDir, "model-outcomes.jsonl")).mode & 0o777).toBe(0o600);

    // The same commit read again, by a daemon that starts on the run folder, adds no line.
    await stood.d.close();
    const second = await stood.start();
    const again = await client(second, cleanups);
    await again.message("ready");
    await again.until(() => (again.workItem(item.id)?.inspection?.state === "cleared" ? true : undefined));
    expect(lines(stood.runDir)).toHaveLength(1);

    // The chain command reads both files of the run folder: the work item's rounds, and the work items that cleared.
    const printed = await models(stood.runDir, stood.made.base, item.worktree);
    expect(printed.record.find(({ stage, model }) => stage === "round" && model === "sonnet")).toMatchObject({ workItems: 1, meanRounds: 3, cleared: { workItems: 1, meanRounds: 3, above: 0 } });

    // A commit after the clear lapses the inspection, and a work item whose inspection lapsed is none that cleared.
    writeFileSync(join(item.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(item.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    await again.until(() => (again.workItem(item.id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(lines(stood.runDir)).toHaveLength(1);
  });

  it("writes no line for a work item whose ledger holds no round entry, none for one whose inspection is lapsed where the daemon first reads it, and none for a line of the file that is no whole record, which the reader skips (issue #420)", async () => {
    const stood = await standing(cleanups, ["Cleared work", "Lapsed work"], { world: pairWork, commitPollMs: 50 });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    writeFileSync(join(stood.runDir, "ledger.jsonl"), rounds(stood.made, b.id, branchOf(b), ["sonnet"]).map((entry) => `${JSON.stringify(entry)}\n`).join(""));
    // The commits are made while no daemon reads, so the first read of each branch holds the inspection as the case left it.
    await stood.d.close();
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    commitInspection(b.worktree, { workItem: "1795396352-lapsed-work", branch: branchOf(b), base: b.baseCommit });
    writeFileSync(join(b.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(b.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const second = await client(await stood.start(), cleanups);
    await second.message("ready");
    await second.until(() => (second.workItem(a.id)?.inspection?.state === "cleared" && second.workItem(b.id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(lines(stood.runDir)).toEqual([]);
    appendFileSync(join(stood.runDir, "model-outcomes.jsonl"), "{\"workItemId\": 1,\n");
    const printed = await models(stood.runDir, stood.made.base, a.worktree);
    expect(printed.record.map(({ model }) => model)).toEqual(["sonnet"]);
    expect(printed.record[0]).not.toHaveProperty("cleared");
  });
});
