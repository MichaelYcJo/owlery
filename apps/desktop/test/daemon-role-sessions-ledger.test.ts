// layer: daemon
// The ledger's entry of each role session that ends
// (`src/daemon/daemon-role-sessions.ts`), and the answer to a `readLedger`.
// Each work item is created with no kind of pane, so no case starts one.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { appendFileSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { FAKE_RULES, fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import type { RoleStage } from "../src/shared/protocol-roles";
import type { Usage } from "../src/shared/protocol-ledger";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { cleanups, daemon, client, NONE_RUNNING, PROOFER, startedWith } from "./daemon-run";
import { BUNDLE, withWorkItem } from "./daemon-role-sessions-cases";

describe("headless sessions", () => {
  describe("the ledger", () => {
    type Client = Awaited<ReturnType<typeof client>>;
    const USAGE: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 40, costUsd: 0.25 }] };
    const ENTRY_FIELDS = ["account", "branch", "chain", "endedAt", "given", "head", "kept", "model", "repo", "resumed", "session", "stage", "startedAt", "state", "stopped", "usage", "windows", "workItemId"];
    const INSPECTOR = { role: "inspector", stage: "inspection" } as const;
    /** The reset time of the seven-day window the cases' sessions hand over values of, on the daemon's clock in milliseconds. */
    const WEEK_RESET = 1_797_775_200_000;

    /** A run folder the case's daemons share, removed after the case. */
    function runFolder(): string {
      const runDir = mkdtempSync(join(tmpdir(), "owlery-ledger-"));
      cleanups.push(() => removeFolder(runDir));
      return runDir;
    }

    let nextRequest = 1000;
    /** The answer a client is given to a `readLedger` of the work item. */
    async function ledgerOf(c: Client, workItemId: unknown) {
      const requestId = nextRequest++;
      c.send({ type: "readLedger", requestId, workItemId });
      type Answer = Extract<ServerMessage, { type: "ledger" | "error" }>;
      return c.until(() => c.messages.find((m): m is Answer => (m.type === "ledger" || m.type === "error") && m.requestId === requestId));
    }

    /** Starts a session of `role` and waits until it has ended. */
    async function ended(d: Daemon, c: Client, workItemId: number, prompt: string, role: RoleStage = PROOFER): Promise<HeadlessInfo> {
      const headless = await d.startRoleSession(workItemId, prompt, role);
      return (await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working")).headless;
    }

    it("keeps one entry for each session that ends: its work item, its repository and branch, its stage, no chain's stage, since no chain started it, its two times, how it ended, the usage its result reported, the head its worktree named as its run started and its session's own id, nothing given where the daemon loaded no workflow, no windows where its session handed over no limit value, and nothing of how its session stood where no model call was reported", async () => {
      let clock = 1000;
      // The clock moves on while each turn runs, so a session's end is read after its start.
      // A proofer's and an inspector's prompt reach the adapter with the paragraph that names the scratch folder after them.
      const usage = (prompt: string): Usage => {
        clock += 500;
        return prompt.startsWith("Which owl?\n") ? USAGE : { ...USAGE, costUsd: 0.5 };
      };
      // The work item checks out a branch, so its entries name it.
      const { daemon: d, c, workItem } = await withWorkItem({ now: () => clock, roleAdapter: fakeAdapter({ usage }) }, 1, "owl");
      expect(workItem.branch).toBe("owl");
      clock = 1500;
      await ended(d, c, workItem.id, "Which owl?");
      clock = 3000;
      await ended(d, c, workItem.id, "And you?", INSPECTOR);
      const answer = await ledgerOf(c, workItem.id);
      const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
      const kept = { workItemId: workItem.id, repo: workItem.repo, branch: workItem.branch, state: "finished", stopped: null, account: { id: 0, name: "System default" }, model: null, head, given: null, windows: null, kept: null, resumed: null };
      expect(answer).toEqual({
        type: "ledger",
        requestId: answer.requestId,
        workItemId: workItem.id,
        entries: [
          { ...kept, stage: PROOFER, chain: null, startedAt: 1500, endedAt: 2000, usage: USAGE, session: "fake-1" },
          { ...kept, stage: INSPECTOR, chain: null, startedAt: 3000, endedAt: 3500, usage: { ...USAGE, costUsd: 0.5 }, session: "fake-2" },
        ],
        unread: 0,
      });
      for (const entry of (answer as Extract<ServerMessage, { type: "ledger" }>).entries) expect(Object.keys(entry).sort()).toEqual(ENTRY_FIELDS);
    });

    it("names in each entry the agent's definition and the documents its stage of the work item's workflow, the Owl Chain the bundle holds, gave the launch, the session's own id as its agent named it, and the head of a worktree that moved on between two sessions (scenario 1)", async () => {
      const { daemon: d, c, workItem } = await withWorkItem({ bundleDir: BUNDLE, roleAdapter: fakeAdapter({ session: (prompt) => ({ id: prompt.startsWith("Which owl?\n") ? "s-owl-1" : "s-owl-2", model: "owl-9" }) }) });
      const workflow = loadWorkflow(BUNDLE);
      const first = git(workItem.worktree, "rev-parse", "HEAD").trim();
      await ended(d, c, workItem.id, "Which owl?");
      writeFileSync(join(workItem.worktree, "moved.txt"), "Moved on\n");
      git(workItem.worktree, "add", "moved.txt");
      git(workItem.worktree, "commit", "--quiet", "-m", "chore: move on");
      const second = git(workItem.worktree, "rev-parse", "HEAD").trim();
      await ended(d, c, workItem.id, "And you?", INSPECTOR);
      const givenOf = (pair: RoleStage) => ({ agent: stageFor(workflow, pair).agent, documents: [...stageFor(workflow, pair).documents] });
      // The workflow names the proofer's stage a document and the inspector's none, so a launch that gave nothing would not pass for the proofer's.
      expect([givenOf(PROOFER).documents.length > 0, givenOf(INSPECTOR).agent]).toEqual([true, "agents/inspector.md"]);
      const answer = await ledgerOf(c, workItem.id);
      expect(answer.type === "ledger" ? answer.entries.map(({ stage, head, session, given }) => ({ stage, head, session, given })) : answer).toEqual([
        { stage: PROOFER, head: first, session: "s-owl-1", given: givenOf(PROOFER) },
        { stage: INSPECTOR, head: second, session: "s-owl-2", given: givenOf(INSPECTOR) },
      ]);
      expect(first).not.toBe(second);
    });

    it("names no session in the entry of a session whose agent named none before it ended", async () => {
      // The adapter gives the result with no line that names the session.
      const roleAdapter: RoleAdapter = {
        name: "unnamed",
        features: ["role-tools", "permission-requests"],
        notice: () => Promise.resolve(null),
        start: (_options, listener) => {
          setTimeout(() => {
            listener({ type: "result", text: "An owl.", isError: false, usage: USAGE });
            listener({ type: "exit", exitCode: 0, errorOutput: "" });
          }, 0);
          return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
        },
      };
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
      await ended(d, c, workItem.id, "Which owl?");
      const answer = await ledgerOf(c, workItem.id);
      expect(answer.type === "ledger" ? answer.entries.map(({ session, head }) => [session, head]) : answer).toEqual([[null, git(workItem.worktree, "rev-parse", "HEAD").trim()]]);
    });

    it("outlives the daemon in a file of its run folder the user alone can read, commits nothing in the work item's worktree or the main checkout, and gives a work item no entry of an earlier one under its id", async () => {
      const runDir = runFolder();
      const { daemon: first, c, workItem } = await withWorkItem({ runDir, roleAdapter: fakeAdapter({ usage: () => USAGE }) });
      expect(workItem.id).toBe(1);
      const status = () => [git(workItem.worktree, "status", "--porcelain", "--ignored"), git(workItem.repo, "status", "--porcelain", "--ignored")];
      const before = status();
      await ended(first, c, workItem.id, "Which owl?");
      const kept = { workItemId: 1, repo: workItem.repo, branch: workItem.branch, stage: PROOFER, chain: null, startedAt: 1234, endedAt: 1234, state: "finished", stopped: null, usage: USAGE, account: { id: 0, name: "System default" }, model: null, head: git(workItem.worktree, "rev-parse", "HEAD").trim(), session: "fake-1", given: null, windows: null, kept: null, resumed: null };
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [kept], unread: 0 });
      expect(status()).toEqual(before);
      await first.close();
      expect(statSync(join(runDir, "ledger.jsonl")).mode & 0o777).toBe(0o600);
      // A line of an earlier work item 1, whose stage started before this one was created: the id was given again after `repositories.json` was lost.
      const earlier = { workItemId: 1, repo: "/earlier", branch: "owlery/earlier", stage: null, startedAt: 5, endedAt: 6, state: "finished", stopped: null, usage: null };
      appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(earlier)}\n{not json\n`);
      const { url } = await daemon({ runDir });
      const later = await client(url);
      await later.message("ready");
      expect(await ledgerOf(later, workItem.id)).toMatchObject({ workItemId: 1, entries: [kept], unread: 1 });
      expect(readFileSync(join(runDir, "ledger.jsonl"), "utf8")).toBe(`${JSON.stringify(kept)}\n${JSON.stringify(earlier)}\n{not json\n`);
    });

    it("enters in a session's entry how far each window of its account rose, from the limit values the session handed over, for a session a person started outside the chain (S1, S9)", async () => {
      const limits = () => [
        { status: "ok" as const, used: 0.5, resetsAt: WEEK_RESET, window: "seven_day" },
        // A value with no share is not used, so its window has no item.
        { status: "ok" as const, used: null, resetsAt: WEEK_RESET, window: "five_hour" },
        { status: "ok" as const, used: 0.52, resetsAt: WEEK_RESET, window: "seven_day" },
      ];
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ usage: () => USAGE, limits }) });
      expect((await ended(d, c, workItem.id, "Which owl?")).state).toBe("finished");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, chain: null, state: "finished", windows: [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: WEEK_RESET }] }], unread: 0 });
    });

    it("enters the windows of the values a session handed over before it ended, where a request stopped it or its turn failed at the usage limit (S8)", async () => {
      // The adapter hands over two values, then works on with no result until it is stopped.
      let reported = 0;
      const roleAdapter: RoleAdapter = {
        name: "limited",
        features: ["role-tools", "permission-requests", "limits"],
        notice: () => Promise.resolve(null),
        start: (_options, listener) => {
          setTimeout(() => {
            for (const used of [0.5, 0.6]) {
              listener({ type: "limit", status: "ok", used, resetsAt: WEEK_RESET, window: "seven_day" });
              reported += 1;
            }
          }, 0);
          return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
        },
      };
      const stopping = await withWorkItem({ roleAdapter });
      const headless = await stopping.daemon.startRoleSession(stopping.workItem.id, "Q", PROOFER);
      // The daemon has taken each value before the request stops the session.
      await stopping.c.until(() => (reported === 2 ? true : undefined));
      stopping.c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      await stopping.c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed");
      expect(await ledgerOf(stopping.c, stopping.workItem.id)).toMatchObject({ entries: [{ state: "failed", stopped: "request", windows: [{ window: "seven_day", from: 0.5, to: 0.6, resetsAt: WEEK_RESET }] }], unread: 0 });
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ limitEnd: () => ({ status: "reached", used: 1, resetsAt: WEEK_RESET, window: "seven_day" }) }) });
      expect((await ended(d, c, workItem.id, "Q")).state).toBe("failed");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ state: "failed", stopped: null, windows: [{ window: "seven_day", from: 1, to: 1, resetsAt: WEEK_RESET }] }], unread: 0 });
    });

    it("enters how a session stood as it ended, by itself or stopped: the largest context of its model calls, when the last of them ended plus the lifetime its cache writes named, and the rules its run was launched under (S1)", async () => {
      let clock = 1000;
      const HOUR = 60 * 60_000;
      const used = (cacheReadTokens: number, cacheWriteTokens: number): Usage => ({ costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 2, outputTokens: 700, cacheReadTokens, cacheWriteTokens, costUsd: null }] });
      const calls = [
        { usage: used(0, 30_000), costUsd: 0.1, cacheMs: HOUR },
        { usage: used(30_000, 500), costUsd: 0.1, cacheMs: HOUR },
        { usage: used(100, 0), costUsd: 0.1 },
      ];
      // The clock moves on after the last call, so the time the entry names is the call's and not the session's end.
      const usage = (): Usage => {
        clock += 500;
        return USAGE;
      };
      const finishing = await withWorkItem({ now: () => clock, roleAdapter: fakeAdapter({ calls: () => calls, usage }) });
      expect((await ended(finishing.daemon, finishing.c, finishing.workItem.id, "Q")).state).toBe("finished");
      expect(await ledgerOf(finishing.c, finishing.workItem.id)).toMatchObject({ entries: [{ state: "finished", endedAt: 1500, usage: USAGE, kept: { context: 30_502, until: 1000 + HOUR, rules: FAKE_RULES } }], unread: 0 });
      // The session works on with no result after its calls, until a request stops it.
      let asked = 0;
      const working = fakeAdapter({ calls: () => calls });
      const roleAdapter: RoleAdapter = {
        ...working,
        start: (given, listener) =>
          working.start(given, (event) => {
            if (event.type === "used") asked += 1;
            if (event.type !== "result" && event.type !== "exit") listener(event);
          }),
      };
      const stopping = await withWorkItem({ now: () => 5000, roleAdapter });
      const headless = await stopping.daemon.startRoleSession(stopping.workItem.id, "Q", PROOFER);
      // The daemon has taken each call before the request stops the session.
      await stopping.c.until(() => (asked === calls.length ? true : undefined));
      stopping.c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      await stopping.c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed");
      expect(await ledgerOf(stopping.c, stopping.workItem.id)).toMatchObject({ entries: [{ state: "failed", stopped: "request", kept: { context: 30_502, until: 5000 + HOUR, rules: FAKE_RULES } }], unread: 0 });
    });

    it("enters a session its limit stopped before any model call ended with no usage", async () => {
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ delayMs: 60_000, usage: () => USAGE }), headlessLimitMs: 150 });
      expect((await ended(d, c, workItem.id, "Q")).stopped).toBe("limit");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, state: "failed", stopped: "limit", usage: null }], unread: 0 });
    });

    it("enters a session a request stopped before any model call ended with no usage", async () => {
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ delayMs: 60_000, usage: () => USAGE }) });
      const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      await c.message("headless", (m) => m.headless.state === "failed");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, state: "failed", stopped: "request", usage: null }], unread: 0 });
    });

    it("enters each session still working when the daemon closes, once, as stopped by the daemon with no usage where no model call ended, though its run's exit follows the stop", async () => {
      const runDir = runFolder();
      const inner = fakeAdapter({ delayMs: 60_000, usage: () => USAGE });
      // The run reports its process's exit as soon as it is stopped, as a process that ends at the signal does.
      const roleAdapter: RoleAdapter = {
        name: inner.name,
        features: inner.features,
        notice: inner.notice,
        start: async (options, listener) => {
          const run = await inner.start(options, listener);
          return {
            ...run,
            stop: () => {
              listener({ type: "exit", exitCode: 143, errorOutput: "" });
              return run.stop();
            },
          };
        },
      };
      let clock = 1000;
      const { daemon: first, c, workItem } = await withWorkItem({ runDir, roleAdapter, now: () => clock });
      await first.startRoleSession(workItem.id, "Q", PROOFER);
      // The run starts once git has named the repository's folder the proofer's commands are refused, and the close stops only a run that has started.
      await c.until(() => (inner.starts.length === 1 ? true : undefined));
      clock = 4000;
      await first.close();
      const later = await client((await daemon({ runDir })).url);
      await later.message("ready");
      expect(await ledgerOf(later, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, startedAt: 1000, endedAt: 4000, state: "failed", stopped: "daemon", usage: null }], unread: 0 });
    });

    it("keeps what a failed session reported: the usage of an error result, no usage for an exit with no result, and no entry for a start the adapter rejected", async () => {
      const roleAdapter: RoleAdapter = {
        name: "scripted",
        features: ["role-tools", "permission-requests"],
        notice: () => Promise.resolve(null),
        start: (options, listener) => {
          if (startedWith(options) === "Rejected?") return Promise.reject(new Error("the login shell found no CLI"));
          setTimeout(() => {
            if (startedWith(options) === "Error?") listener({ type: "result", text: "the turn failed", isError: true, usage: USAGE });
            listener({ type: "exit", exitCode: 1, errorOutput: "" });
          }, 0);
          return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
        },
      };
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
      for (const prompt of ["Error?", "Exited?", "Rejected?"]) expect((await ended(d, c, workItem.id, prompt)).state).toBe("failed");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({
        entries: [
          { state: "failed", stopped: null, usage: USAGE },
          { state: "failed", stopped: null, usage: null },
        ],
        unread: 0,
      });
    });

    it("takes no state from the `used` event of a model call: the session goes on working until its result, which gives the entry its usage and its answer (H3)", async () => {
      const call = { usage: { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: null }] }, costUsd: 0.01 };
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ calls: () => [call, call], usage: () => USAGE, pieces: () => ["An owl."] }) });
      const info = await ended(d, c, workItem.id, "Which owl?");
      expect(info).toMatchObject({ state: "finished", answer: "An owl.", usage: USAGE });
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ state: "finished", stopped: null, usage: USAGE }], unread: 0 });
    });

    it("enters a session its limit or a request stopped after its model calls, through an adapter that reads no log, with what the calls used, added up by model with no cost (S15, H7)", async () => {
      const first = { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: null }] };
      const second = { ...first, models: [{ ...first.models[0]!, model: "owl-2" }] };
      // The adapter reports two calls of one model and one of another, then works on with no result until it is stopped.
      let reported = 0;
      const roleAdapter: RoleAdapter = {
        name: "calling",
        features: ["role-tools", "permission-requests"],
        notice: () => Promise.resolve(null),
        start: (_options, listener) => {
          setTimeout(() => {
            for (const usage of [first, second, first]) {
              listener({ type: "used", usage });
              reported += 1;
            }
          }, 0);
          return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
        },
      };
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter, headlessLimitMs: 500 });
      expect((await ended(d, c, workItem.id, "Q")).stopped).toBe("limit");
      // The session a request stops works on a daemon with no limit of the case's, which could end it before the request comes.
      const asked = await withWorkItem({ roleAdapter });
      const headless = await asked.daemon.startRoleSession(asked.workItem.id, "Q", PROOFER);
      // The daemon has taken each call of the second session before the request stops it.
      await asked.c.until(() => (reported === 6 ? true : undefined));
      asked.c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      await asked.c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed");
      const summed = { costUsd: null, converted: true, models: [{ ...first.models[0]!, inputTokens: 2, outputTokens: 4, cacheReadTokens: 6, cacheWriteTokens: 8 }, second.models[0]] };
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stopped: "limit", usage: summed }], unread: 0 });
      expect(await ledgerOf(asked.c, asked.workItem.id)).toMatchObject({ entries: [{ stopped: "request", usage: summed }], unread: 0 });
    });

    it("keeps a deleted work item's entries in its file, and answers a read of the deleted work item with an error", async () => {
      const runDir = runFolder();
      const { daemon: d, c, workItem } = await withWorkItem({ runDir });
      await ended(d, c, workItem.id, "Q");
      const written = readFileSync(join(runDir, "ledger.jsonl"), "utf8");
      expect(written.split("\n").map((line) => (line === "" ? line : (JSON.parse(line) as { workItemId: number }).workItemId))).toEqual([workItem.id, ""]);
      c.send({ type: "readLoss", requestId: 2, id: workItem.id });
      const { loss } = await c.message("workItemLoss", (m) => m.requestId === 2);
      c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
      await c.message("done", (m) => m.requestId === 3);
      expect(readFileSync(join(runDir, "ledger.jsonl"), "utf8")).toBe(written);
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ type: "error", message: `no work item ${workItem.id}` });
    });

    it("answers a read of an archived work item as of any other, and a read of an id it lists no work item under with an error", async () => {
      const { daemon: d, c, workItem } = await withWorkItem();
      await ended(d, c, workItem.id, "Q");
      const { entries } = (await ledgerOf(c, workItem.id)) as Extract<ServerMessage, { type: "ledger" }>;
      expect(entries).toHaveLength(1);
      c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: NONE_RUNNING });
      await c.message("done", (m) => m.requestId === 2);
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ type: "ledger", workItemId: workItem.id, entries, unread: 0 });
      expect(await ledgerOf(c, 42)).toMatchObject({ type: "error", message: "no work item 42" });
      expect(await ledgerOf(c, String(workItem.id))).toMatchObject({ type: "error", message: `no work item ${workItem.id}` });
    });
  });
});
