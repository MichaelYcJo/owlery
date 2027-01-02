// layer: daemon
// A headless session the role sessions begin for a repository and no work
// item (`src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository`):
// the folder it runs in and as whom, the account, the model and the stage it is
// launched on, the budget that holds it, its place in the queue under the cap
// on agents, the answers to its requests by its role's grant, and its entry
// of the ledger. The daemon's own code calls it and no client's message does,
// so each case calls it on the daemon's role sessions, in a worktree the case
// made. The worktree a judgment is made in is `judgment-worktree.test.ts`'s.
// Every daemon runs on
// the fake adapter, on a temporary repository, and no case starts an agent.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FakeCall } from "../src/daemon/adapters/fake";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ORCHESTRATOR } from "../src/daemon/chain/judgments";
import type { Daemon } from "../src/daemon/daemon";
import type { HeadlessSession, RoleSessionsSubject } from "../src/daemon/daemon-role-sessions";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { noBudgets } from "../src/shared/budgets";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { SETTLER } from "../src/shared/protocol-roles";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { removeFolder } from "./remove-folder";
import { commitFile, git } from "./repositories";
import { cleanups, PROOFER } from "./daemon-run";
import { BUNDLE, told, withWorkItem } from "./daemon-role-sessions-cases";
import { machined, noting } from "./daemon-machine-cases";

/** The daemon's role sessions, whose `beginForRepository` no client's message reaches. */
const roleSessionsOf = (d: Daemon): RoleSessionsSubject => (d as unknown as { parts: { roleSessions: RoleSessionsSubject } }).parts.roleSessions;

/** A run folder of the case's own. */
function runFolder(): string {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-repository-session-"));
  cleanups.push(() => removeFolder(runDir));
  return runDir;
}

/** A detached worktree of the repository at its main checkout's commit, as the callers of a session of no work item make one, and what the session is begun as in it: the orchestrator at its judgment. */
function judging(repo: string) {
  const folder = join(realpathSync(runFolder()), "judged");
  git(repo, "worktree", "add", "--quiet", "--detach", folder, "HEAD");
  return { role: ORCHESTRATOR, folder };
}

/** The entries of the ledger's file of the run folder, in the order they were appended. */
const ledgerLines = (runDir: string): LedgerEntry[] =>
  readFileSync(join(runDir, "ledger.jsonl"), "utf8")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as LedgerEntry);

/** The session once it is no longer working: its end, and what every client was last told of it. */
async function endOf(session: HeadlessSession) {
  await session.ended;
  return session.info;
}

describe("a headless session of a repository and no work item", () => {
  it("runs the orchestrator at its judgment in the folder it is given, listed with no work item, under the repository's account, on the person's default of the stage and from the role bundle's stage, with commands that write nowhere and are refused that folder and the repository's git folder, and refuses each write and command it asks for by its grant (H3, A6)", async () => {
    const fake = fakeAdapter({
      asks: () => [
        { tool: "Write", action: "write", path: "notes.md", text: "" },
        { tool: "Bash", action: "run", path: null, text: "git commit" },
      ],
    });
    const { daemon: d, c, workItem, repo } = await withWorkItem({ roleAdapter: fake, bundleDir: BUNDLE });
    const holder = mkdtempSync(join(tmpdir(), "owlery-account-"));
    cleanups.push(() => removeFolder(holder));
    const folder = join(holder, "Work");
    mkdirSync(folder);
    c.send({ type: "addAccount", requestId: 1, folder });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "setRepository", requestId: 2, id: workItem.repoId, accountId: 1 });
    await c.message("done", (m) => m.requestId === 2);
    c.send({ type: "setStageModel", requestId: 3, stage: "judgment", model: "sonnet" });
    await c.message("done", (m) => m.requestId === 3);

    const roleSessions = roleSessionsOf(d);
    const at = judging(repo);
    expect(() => roleSessions.beginForRepository(workItem.repoId + 1, "Propose?", at)).toThrow(`no repository ${String(workItem.repoId + 1)}`);
    expect(() => roleSessions.beginForRepository(workItem.repoId, " ", at)).toThrow("asking needs a work item and a prompt");
    const info = await endOf(roleSessions.beginForRepository(workItem.repoId, "Propose?", at));
    expect(info).toMatchObject({ workItemId: NO_WORK_ITEM, role: ORCHESTRATOR, accountId: 1, prompt: "Propose?", state: "finished" });
    expect(told(c).filter(({ id }) => id === info.id).map(({ workItemId }) => workItemId)).toContain(NO_WORK_ITEM);
    const [start] = fake.starts;
    const stage = stageFor(loadWorkflow(BUNDLE), ORCHESTRATOR);
    expect(start).toMatchObject({ cwd: at.folder, role: ORCHESTRATOR, model: "sonnet", stage, accountDir: folder });
    expect(start?.commands).toMatchObject({ write: [], refuse: [at.folder, realpathSync(join(repo, ".git"))] });
    expect(start?.scratch).toBeUndefined();
    expect(info.answer.split("\n").slice(0, 2)).toEqual(["refused: Write: Owlery gives the orchestrator no call that writes a file. Do not work around it: say in your report which step needed the write.", expect.stringMatching(/^refused: Bash: /u)]);
  });

  it("runs the settler in the folder a release's settle gives it, listed with no work item and from the role bundle's stage of the settle, with file tools that write in that folder alone and commands that write in a scratch folder alone (#1633's H1, Scope item 5)", async () => {
    const fake = fakeAdapter({
      asks: () => [
        { tool: "Write", action: "write", path: "docs/rules.md", text: "" },
        { tool: "Write", action: "write", path: "../outside.md", text: "" },
        { tool: "Bash", action: "run", path: null, text: "git log" },
      ],
    });
    const { daemon: d, workItem, repo } = await withWorkItem({ roleAdapter: fake, bundleDir: BUNDLE });
    const folder = join(runFolder(), "settle");
    git(repo, "worktree", "add", "--quiet", "--detach", folder, "HEAD");
    cleanups.push(() => void git(repo, "worktree", "remove", "--force", folder));
    const info = await endOf(roleSessionsOf(d).beginForRepository(workItem.repoId, "Settle?", { role: SETTLER, folder }));
    expect(info).toMatchObject({ workItemId: NO_WORK_ITEM, role: SETTLER, prompt: "Settle?", state: "finished" });
    const [start] = fake.starts;
    expect(start).toMatchObject({ cwd: folder, role: SETTLER, stage: stageFor(loadWorkflow(BUNDLE), SETTLER) });
    expect(start?.commands?.write).toEqual([start?.scratch]);
    expect(start?.commands?.refuse[0]).toBe(realpathSync(folder));
    expect(info.answer.split("\n").slice(0, 3)).toEqual(["allowed: Write", expect.stringMatching(/^refused: Write: Owlery lets the settler write only inside /u), "allowed: Bash"]);
  });

  it("holds the session to its stage's budget and to no work item's, which would have held it to one token (H3, A6)", async () => {
    const used: Usage = { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 2, outputTokens: 3, cacheReadTokens: 4, cacheWriteTokens: 1, costUsd: null }] };
    const call: FakeCall = { usage: used, costUsd: 0.03 };
    const fake = fakeAdapter({ calls: () => [call, call, call, call, call], pieces: () => ["A proposal."] });
    const { daemon: d, c, workItem, repo } = await withWorkItem({ roleAdapter: fake });
    const none = noBudgets();
    c.send({ type: "setBudgets", requestId: 1, budgets: { stages: { ...none.stages, judgment: { tokens: 25, usd: null } }, workItem: { tokens: 1, usd: null } } });
    await c.message("done", (m) => m.requestId === 1);
    const info = await endOf(roleSessionsOf(d).beginForRepository(workItem.repoId, "Propose?", judging(repo)));
    expect(info).toMatchObject({ state: "failed", stopped: "limit", error: "the session reached its stage's budget of 25 tokens, having spent 30 tokens" });
  });

  it("waits in the queue where the agents that run are at the cap, at the last rank, behind a session a person asked earlier and before one asked later, and enters nothing in the ledger where it is stopped there (A6, A7)", async () => {
    const { roleAdapter, starts } = noting(600_000);
    const { daemon: d, c, runDir, ready } = await machined({ roleAdapter, bundleDir: BUNDLE });
    const repoId = ready.repositories[0]?.id ?? -1;
    const at = judging(ready.repositories[0]?.folder ?? "");
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    const first = await d.startRoleSession(1, "First?", PROOFER);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const earlier = await d.startRoleSession(1, "Earlier?", PROOFER);
    const queued = roleSessionsOf(d).beginForRepository(repoId, "Propose?", at);
    const later = await d.startRoleSession(1, "Later?", PROOFER);
    expect(queued.info.state).toBe("queued");
    expect((await c.message("machine", (m) => m.machine.agents.queue.length === 3)).machine.agents.queue).toEqual([earlier.id, queued.info.id, later.id]);
    c.send({ type: "stopHeadless", requestId: 2, id: queued.info.id });
    await c.message("done", (m) => m.requestId === 2);
    expect(await endOf(queued)).toMatchObject({ state: "failed", stopped: "request" });
    c.send({ type: "stopHeadless", requestId: 3, id: first.id });
    await c.message("headless", (m) => m.headless.id === first.id && m.headless.state === "failed");
    for (const [requestId, id] of [
      [4, earlier.id],
      [5, later.id],
    ] as const) {
      c.send({ type: "stopHeadless", requestId, id });
      await c.message("headless", (m) => m.headless.id === id && m.headless.state === "failed");
    }
    expect(starts.every((prompt) => !prompt.startsWith("Propose?"))).toBe(true);
    expect(ledgerLines(runDir).map(({ workItemId }) => workItemId)).not.toContain(NO_WORK_ITEM);
  });

  it("enters one entry for a session that ended: no work item, the main checkout's folder, no branch, the orchestrator at its judgment, no chain, the head of the folder it ran in, its session's id, the default account and what the role bundle's stage gave its launch (H3, A7)", async () => {
    const runDir = runFolder();
    const { daemon: d, workItem, repo } = await withWorkItem({ roleAdapter: fakeAdapter(), runDir, bundleDir: BUNDLE, now: () => 1234 });
    const stage = stageFor(loadWorkflow(BUNDLE), ORCHESTRATOR);
    const at = judging(repo);
    // The main checkout moves on, so its head tells the two folders apart.
    const head = git(at.folder, "rev-parse", "HEAD").trim();
    commitFile(repo, "later.md");
    await endOf(roleSessionsOf(d).beginForRepository(workItem.repoId, "Propose?", at));
    const entries = ledgerLines(runDir).filter(({ workItemId }) => workItemId === NO_WORK_ITEM);
    expect(entries).toEqual([
      {
        workItemId: NO_WORK_ITEM,
        repo,
        branch: null,
        stage: ORCHESTRATOR,
        chain: null,
        startedAt: 1234,
        endedAt: 1234,
        state: "finished",
        stopped: null,
        usage: null,
        account: { id: 0, name: "System default" },
        model: "opus",
        head,
        session: "fake-1",
        given: { agent: stage.agent, documents: [...stage.documents, ...(stage.template === undefined ? [] : [stage.template])] },
        windows: null,
        kept: null,
        resumed: null,
      },
    ]);
  });
});
