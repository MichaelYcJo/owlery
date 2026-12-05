// layer: pty
// The list of a repository's conversations and the bring-in
// (`src/daemon/daemon-conversations.ts`): the conversations the config
// folders of the kept accounts keep, placed in the repository's folders, with
// a role session's and one outside the repository left out and a gone folder,
// a gone branch and a pane that runs one marked; and a conversation brought
// into a work item in a new pane on its id, under the account whose folder
// keeps it, after the checks a resume takes (#61, `frame/design.md` S11, S12
// and S7, H4, H5 and H7). The adapter is the fake, whose conversations are
// stand-in transcripts, and every pane starts through a stand-in for the
// person's shell, so no case starts an agent.
import { mkdirSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RunningConversation } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { ServerMessage } from "../src/shared/protocol";
import { logged } from "./daemon-run";
import { answer, claudePane, type Client, place, recordsIn, resuming, stayingShell, until } from "./daemon-resume-cases";
import { git } from "./repositories";

/** Conversations' ids, as Claude Code names them. */
const MAIN = "11111111-1111-4111-8111-111111111111";
const WORK = "22222222-2222-4222-8222-222222222222";
const SUB = "33333333-3333-4333-8333-333333333333";
const INTO = "44444444-4444-4444-8444-444444444444";
const OUTSIDE = "55555555-5555-4555-8555-555555555555";
const ROLE = "66666666-6666-4666-8666-666666666666";
const ARCHIVED = "77777777-7777-4777-8777-777777777777";
const UNREAD = "88888888-8888-4888-8888-888888888888";

/** When the cases' transcripts were last written: each a minute before the one after it. */
const NOW = Date.UTC(2026, 11, 5, 10, 0);
const minutesAgo = (n: number): number => NOW - n * 60_000;

/** Writes a stand-in transcript of the conversation into a project folder of the config folder's `projects`, each line an object, last written at `at`. */
function kept(config: string, conversation: string, lines: readonly Record<string, unknown>[], at: number, project = "-a-project"): void {
  mkdirSync(join(config, "projects", project), { recursive: true });
  const path = join(config, "projects", project, `${conversation}.jsonl`);
  writeFileSync(path, lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
  utimesSync(path, at / 1000, at / 1000);
}

/** Adds a config folder of its own as a second account, and gives the account's id. */
async function secondAccount(c: Client, folder: string, requestId: number): Promise<number> {
  mkdirSync(join(folder, "projects"), { recursive: true });
  c.send({ type: "addAccount", requestId, folder });
  const { accounts } = await c.message("accounts", (m) => m.accounts.length === 2);
  return accounts.find((account) => account.folder === folder)?.id ?? -1;
}

/** The answer of a `conversations`. */
function listing(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "conversations" }> | Extract<ServerMessage, { type: "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "conversations" | "error" }> => (m.type === "conversations" || m.type === "error") && m.requestId === requestId));
}

/** The answer of a `bringIn`. */
function brought(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "started" }> | Extract<ServerMessage, { type: "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "started" | "error" }> => (m.type === "started" || m.type === "error") && m.requestId === requestId));
}

describe("the conversations of a repository", () => {
  it("lists each conversation a kept account's folder keeps whose newest folder is the repository's main checkout, a folder under it or a work item's worktree, archived ones among them, newest first, with its folder, branch, title and accounts, marks a gone folder, a gone branch and the pane that runs one, leaves out a role session's and one outside the repository, and counts the transcripts it could not read (S11; Scope item 4; H4)", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    // The ledger names a role session's conversation, whose stage ran in the repository.
    writeFileSync(join(at.runDir, "ledger.jsonl"), `${JSON.stringify({ workItemId: 1, repo: at.made.repo, branch: null, stage: { role: "proofer", stage: "round" }, chain: null, startedAt: 1000, endedAt: 2000, state: "finished", stopped: null, usage: null, account: null, session: ROLE })}\n`);
    const staying = stayingShell();
    // The worktrees stand under a link to their folder, so the daemon names each by the link and an agent in one names its real path.
    mkdirSync(at.made.root, { recursive: true });
    const aliased = join(at.made.base, "linked-worktrees");
    symlinkSync(at.made.root, aliased);
    const { d, c } = await resuming(at, staying.shell, { worktreesRoot: aliased });
    const other = await secondAccount(c, handed, 1);
    const { worktree, pane } = await claudePane(c, at.made, 2);
    const real = realpathSync(worktree);
    const archived = await claudePane(c, at.made, 4);
    c.send({ type: "archiveWorkItem", requestId: 6, id: archived.workItemId, running: { panes: [archived.pane.id, archived.shell], headless: [] } });
    expect(await answer(c, 6)).toEqual({ type: "done", requestId: 6 });
    mkdirSync(join(at.made.repo, "sub"));
    kept(at.config, MAIN, [{ cwd: at.made.repo, gitBranch: "main", title: "In the main checkout" }], minutesAgo(4));
    kept(at.config, WORK, [{ cwd: real, gitBranch: "deleted-by-hand", title: "In the work item" }], minutesAgo(1));
    kept(at.config, SUB, [{ cwd: join(at.made.repo, "sub"), gitBranch: "main", title: "In a subfolder" }], minutesAgo(2));
    // Resumed into the work item's worktree from a folder outside the repository: its newest line names the worktree.
    kept(handed, INTO, [{ cwd: "/elsewhere", gitBranch: "main" }, { cwd: join(real, "src") }], minutesAgo(3), "-elsewhere");
    // The second account's folder holds a copy of a conversation the first's holds, written later: the later copy gives its place and title, and both accounts stand with it.
    kept(handed, MAIN, [{ cwd: at.made.repo, gitBranch: "main", title: "In the main checkout, later" }], minutesAgo(0.5), "-a-project");
    kept(at.config, OUTSIDE, [{ cwd: "/elsewhere", title: "Outside" }], minutesAgo(1), "-elsewhere");
    kept(at.config, ROLE, [{ cwd: worktree, title: "A proofer's round" }], minutesAgo(1));
    kept(at.config, ARCHIVED, [{ cwd: archived.worktree, title: "In the archived work item" }], minutesAgo(5));
    kept(at.config, UNREAD, [], minutesAgo(1));
    // A subagent's transcript stands in a folder named for its parent.
    mkdirSync(join(at.config, "projects", "-a-project", WORK, "subagents"), { recursive: true });
    writeFileSync(join(at.config, "projects", "-a-project", WORK, "subagents", "agent-a1.jsonl"), `${JSON.stringify({ cwd: worktree, title: "A subagent" })}\n`);
    // A file named for no conversation is none.
    writeFileSync(join(at.config, "projects", "-a-project", "notes.jsonl"), `${JSON.stringify({ cwd: worktree, title: "Notes" })}\n`);
    rmSync(join(at.made.repo, "sub"), { recursive: true });
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: WORK });
    c.send({ type: "conversations", requestId: 7, repoId: 1 });
    expect(await listing(c, 7)).toEqual({
      type: "conversations",
      requestId: 7,
      conversations: [
        { conversation: MAIN, title: "In the main checkout, later", folder: at.made.repo, branch: "main", folderGone: false, branchGone: false, lastAt: minutesAgo(0.5), accountIds: [0, other], paneId: null },
        { conversation: WORK, title: "In the work item", folder: real, branch: "deleted-by-hand", folderGone: false, branchGone: true, lastAt: minutesAgo(1), accountIds: [0], paneId: pane.id },
        { conversation: SUB, title: "In a subfolder", folder: join(at.made.repo, "sub"), branch: "main", folderGone: true, branchGone: false, lastAt: minutesAgo(2), accountIds: [0], paneId: null },
        { conversation: INTO, title: null, folder: join(real, "src"), branch: null, folderGone: true, branchGone: false, lastAt: minutesAgo(3), accountIds: [other], paneId: null },
        { conversation: ARCHIVED, title: "In the archived work item", folder: archived.worktree, branch: null, folderGone: false, branchGone: false, lastAt: minutesAgo(5), accountIds: [0], paneId: null },
      ],
      unread: 1,
    });
    // Two accounts whose folders keep the same conversations are read once, so each conversation is listed once with both accounts, and the transcript not read is counted once.
    rmSync(join(handed, "projects"), { recursive: true });
    symlinkSync(join(at.config, "projects"), join(handed, "projects"));
    c.send({ type: "conversations", requestId: 8, repoId: 1 });
    const again = await listing(c, 8);
    expect(again.type === "conversations" ? [again.conversations.map(({ conversation, accountIds }) => [conversation, accountIds]), again.unread] : again).toEqual([
      [
        [WORK, [0, other]],
        [SUB, [0, other]],
        [MAIN, [0, other]],
        [ARCHIVED, [0, other]],
      ],
      1,
    ]);
    c.send({ type: "conversations", requestId: 9, repoId: 99 });
    expect(await listing(c, 9)).toEqual({ type: "error", requestId: 9, message: "No repository 99 is kept." });
  });

  it("answers no conversation where the adapter lists none", async () => {
    const at = place([]);
    kept(at.config, MAIN, [{ cwd: at.made.repo, title: "In the main checkout" }], minutesAgo(1));
    const { c } = await resuming(at, stayingShell().shell, { roleAdapter: { ...fakeAdapter({ defaultLoginFolder: at.config }), listConversations: undefined } });
    await claudePane(c, at.made, 1);
    c.send({ type: "conversations", requestId: 3, repoId: 1 });
    expect(await listing(c, 3)).toEqual({ type: "conversations", requestId: 3, conversations: [], unread: 0 });
  });
});

describe("bringing a conversation into a work item", () => {
  it("starts a new Claude Code pane of the work item in its worktree on the conversation's id, under the work item's account where its folder keeps the conversation and else under the first account whose folder does, whatever its own folder and branch, gives the pane its record at its first event, and logs that event (S12; Scope item 5; H5, H7)", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const other = await secondAccount(c, handed, 1);
    const { workItemId } = await claudePane(c, at.made, 2);
    kept(at.config, MAIN, [{ cwd: join(at.made.repo, "gone"), gitBranch: "gone-too" }], minutesAgo(1));
    kept(handed, INTO, [{ cwd: at.made.repo }], minutesAgo(1));
    const said = logged();
    c.send({ type: "bringIn", requestId: 4, workItemId, conversation: MAIN, cols: 100, rows: 30 });
    const from = c.messages.length;
    const first = await brought(c, 4);
    expect(first).toEqual({ type: "started", requestId: 4, session: expect.objectContaining({ kind: "claude", alive: true, workItemId, accountId: 0 }) });
    const id = first.type === "started" ? first.session.id : -1;
    // Every client is sent the lists with the new pane.
    await c.until(() => (c.messages.slice(from).some((m) => m.type === "inbox" && m.sessions.some((session) => session.id === id && session.alive)) ? true : undefined));
    expect((await staying.launches(id, 1))[0]).toContain(`--resume '${MAIN}'`);
    expect(recordsIn(at.runDir)).toEqual([]);
    d.agentEvent(id, "UserPromptSubmit", { session_id: MAIN });
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ workItemId, kind: "claude", conversation: MAIN, accountId: 0 })]);
    expect(said.filter((line) => line.startsWith(`pane ${String(id)},`))).toEqual([expect.stringMatching(new RegExp(`^pane ${String(id)}, brought in from the list, sent its first hook event \\d+ ms after its start$`, "u"))]);
    c.send({ type: "bringIn", requestId: 5, workItemId, conversation: INTO, cols: 100, rows: 30 });
    const second = await brought(c, 5);
    expect(second).toEqual({ type: "started", requestId: 5, session: expect.objectContaining({ kind: "claude", alive: true, workItemId, accountId: other }) });
    const secondId = second.type === "started" ? second.session.id : -1;
    expect((await staying.launches(secondId, 1))[0]).toContain(`--resume '${INTO}'`);
    // Where both accounts' folders keep the conversation, the work item's own account takes it.
    c.send({ type: "setWorkItem", requestId: 6, id: workItemId, accountId: other });
    expect(await answer(c, 6)).toEqual({ type: "done", requestId: 6 });
    kept(at.config, WORK, [{ cwd: at.made.repo }], minutesAgo(1));
    kept(handed, WORK, [{ cwd: at.made.repo }], minutesAgo(1));
    c.send({ type: "bringIn", requestId: 7, workItemId, conversation: WORK, cols: 100, rows: 30 });
    expect(await brought(c, 7)).toEqual({ type: "started", requestId: 7, session: expect.objectContaining({ workItemId, accountId: other }) });
  });

  it("brings a conversation in under the first account whose folder keeps it where System default's folder is not known yet, which keeps none for a bring-in (Scope item 5)", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    const staying = stayingShell();
    // The adapter names no default login's folder, as one that has found none yet.
    const { c } = await resuming(at, staying.shell, { roleAdapter: fakeAdapter({}) });
    const other = await secondAccount(c, handed, 1);
    const { workItemId } = await claudePane(c, at.made, 2);
    kept(handed, INTO, [{ cwd: at.made.repo }], minutesAgo(1));
    c.send({ type: "bringIn", requestId: 4, workItemId, conversation: INTO, cols: 80, rows: 24 });
    expect(await brought(c, 4)).toEqual({ type: "started", requestId: 4, session: expect.objectContaining({ workItemId, accountId: other }) });
  });

  it("reads an adapter that cannot say whether a folder keeps a conversation as keeping every one: it brings a conversation in under the work item's account, and resumes the pane on it (H6)", async () => {
    const at = place([]);
    const staying = stayingShell();
    // The adapter has no `keepsConversation`, as the adapter of another CLI may have none.
    const roleAdapter = fakeAdapter({ defaultLoginFolder: at.config });
    delete roleAdapter.keepsConversation;
    const { d, c } = await resuming(at, staying.shell, { roleAdapter });
    const { workItemId } = await claudePane(c, at.made, 1);
    c.send({ type: "bringIn", requestId: 3, workItemId, conversation: MAIN, cols: 80, rows: 24 });
    const first = await brought(c, 3);
    expect(first).toEqual({ type: "started", requestId: 3, session: expect.objectContaining({ kind: "claude", alive: true, workItemId, accountId: 0 }) });
    const id = first.type === "started" ? first.session.id : -1;
    await staying.launches(id, 1);
    d.agentEvent(id, "UserPromptSubmit", { session_id: MAIN });
    d.agentEvent(id, "Stop", { session_id: MAIN });
    process.kill(staying.pidOf(id), "SIGTERM");
    await until(c, id, (session) => session.resume?.can === true);
    c.send({ type: "resume", requestId: 4, id });
    expect(await answer(c, 4)).toEqual({ type: "done", requestId: 4 });
    expect((await staying.launches(id, 3))[2]).toContain(`--resume '${MAIN}'`);
  });

  it("refuses a bring-in whose account was removed while the live listing ran, and starts nothing under another account's folder", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    const staying = stayingShell();
    const gate = { asked: 0, release: () => {} };
    const { c } = await resuming(at, staying.shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: () => {
          gate.asked += 1;
          return new Promise((resolve) => (gate.release = () => resolve([])));
        },
      }),
    });
    const other = await secondAccount(c, handed, 1);
    const { workItemId } = await claudePane(c, at.made, 2);
    // Only the second account's folder keeps the conversation, so the bring-in takes that account.
    kept(handed, INTO, [{ cwd: at.made.repo }], minutesAgo(1));
    c.send({ type: "bringIn", requestId: 4, workItemId, conversation: INTO, cols: 80, rows: 24 });
    await c.until(() => (gate.asked > 0 ? true : undefined));
    c.send({ type: "removeAccount", requestId: 5, id: other });
    expect(await answer(c, 5)).toEqual({ type: "done", requestId: 5 });
    gate.release();
    expect(await brought(c, 4)).toEqual({ type: "error", requestId: 4, message: `No account ${String(other)} is kept, so the conversation is not brought in.` });
  });

  it("refuses, with a sentence and nothing started, a text that is no conversation's id, a conversation no kept account's folder keeps, one a live pane runs, one the live listing names, a listing that cannot be read, an archived work item and a work item whose branch is gone, and of two bring-ins of one conversation sent at once starts one (S12, S7, S8)", async () => {
    const at = place([]);
    const staying = stayingShell();
    let listingOf: (folder: string) => readonly RunningConversation[] | Promise<readonly RunningConversation[]> = () => [];
    // How many times the live listing was asked: a refusal of the bring-in's own checks asks it nothing.
    let asked = 0;
    const { d, c } = await resuming(at, staying.shell, {
      commitPollMs: 50,
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: (folder) => {
          asked += 1;
          return listingOf(folder);
        },
      }),
    });
    const { workItemId, pane } = await claudePane(c, at.made, 1);
    for (const id of [MAIN, WORK, SUB]) kept(at.config, id, [{ cwd: at.made.repo }], minutesAgo(1));
    const refused = async (requestId: number, conversation: string, says: string, into = workItemId): Promise<void> => {
      c.send({ type: "bringIn", requestId, workItemId: into, conversation, cols: 80, rows: 24 });
      expect(await brought(c, requestId)).toEqual({ type: "error", requestId, message: says });
    };
    await refused(3, `../${MAIN}`, "A conversation is named by its id.");
    await refused(4, OUTSIDE, "No kept account's folder keeps the conversation, so it is not brought in.");
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: MAIN });
    await refused(5, MAIN, `Pane ${String(pane.id)} runs the conversation already, so it is not brought in a second.`);
    expect(asked).toBe(0);
    listingOf = (folder) => (folder === at.config ? [{ conversation: WORK, pid: 4242 }] : []);
    await refused(6, WORK, `Another process (4242) runs the conversation under ${at.config}, so it is not brought in a second. End that session first.`);
    listingOf = () => Promise.reject(new Error("claude agents --json printed no JSON, so it cannot say which conversations run."));
    await refused(7, WORK, "Owlery cannot tell whether another process runs the conversation, so it does not start a second on it: claude agents --json printed no JSON, so it cannot say which conversations run.");
    // Two bring-ins at once: the second is refused while the first waits on the live listing, and one process starts.
    let release: () => void = () => {};
    listingOf = () => new Promise((resolve) => (release = () => resolve([])));
    c.send({ type: "bringIn", requestId: 8, workItemId, conversation: SUB, cols: 80, rows: 24 });
    await refused(9, SUB, "A bring-in of the conversation waits already.");
    release();
    const one = await brought(c, 8);
    expect(one.type).toBe("started");
    listingOf = () => [];
    await refused(10, SUB, `Pane ${String(one.type === "started" ? one.session.id : -1)} runs the conversation already, so it is not brought in a second.`);
    // The work item's own place refuses: an archive, and a branch gone.
    const archived = await claudePane(c, at.made, 11);
    c.send({ type: "archiveWorkItem", requestId: 13, id: archived.workItemId, running: { panes: [archived.pane.id, archived.shell], headless: [] } });
    expect(await answer(c, 13)).toEqual({ type: "done", requestId: 13 });
    asked = 0;
    await refused(14, WORK, `work item ${String(archived.workItemId)} is archived, restore it first`, archived.workItemId);
    expect(asked).toBe(0);
    // The work item names the branch its worktree took, once the daemon read it, and the branch is then deleted by hand.
    const branched = await claudePane(c, at.made, 15);
    git(branched.worktree, "checkout", "--quiet", "-b", "taken-by-hand");
    await c.until(() => (c.messages.findLast((m) => m.type === "inbox")?.workItems.find((w) => w.id === branched.workItemId)?.branch === "taken-by-hand" ? true : undefined));
    git(at.made.repo, "update-ref", "-d", "refs/heads/taken-by-hand");
    await refused(17, WORK, `The branch taken-by-hand of work item ${String(branched.workItemId)} is gone, so no conversation is brought into its worktree.`, branched.workItemId);
    const lists = c.messages.filter((m) => m.type === "inbox").at(-1);
    expect(lists?.type === "inbox" ? lists.sessions.filter((session) => session.alive && session.kind === "claude").map((session) => session.id).sort((a, b) => a - b) : lists).toEqual([pane.id, one.type === "started" ? one.session.id : -1, branched.pane.id].sort((a, b) => a - b));
    // What changes while the live listing runs refuses the bring-in after it: a pane that started on the conversation, and an archive of the work item.
    const held = (): { release: () => void } => {
      const gate = { release: () => {} };
      listingOf = () => new Promise((resolve) => (gate.release = () => resolve([])));
      return gate;
    };
    let gate = held();
    asked = 0;
    c.send({ type: "bringIn", requestId: 18, workItemId, conversation: WORK, cols: 80, rows: 24 });
    await c.until(() => (asked > 0 ? true : undefined));
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: WORK });
    gate.release();
    expect(await brought(c, 18)).toEqual({ type: "error", requestId: 18, message: `Pane ${String(pane.id)} runs the conversation already, so it is not brought in a second.` });
    const racing = await claudePane(c, at.made, 19);
    gate = held();
    asked = 0;
    c.send({ type: "bringIn", requestId: 21, workItemId: racing.workItemId, conversation: MAIN, cols: 80, rows: 24 });
    await c.until(() => (asked > 0 ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 22, id: racing.workItemId, running: { panes: [racing.pane.id, racing.shell], headless: [] } });
    expect(await answer(c, 22)).toEqual({ type: "done", requestId: 22 });
    gate.release();
    expect(await brought(c, 21)).toEqual({ type: "error", requestId: 21, message: `work item ${String(racing.workItemId)} is archived, restore it first` });
  });
});
