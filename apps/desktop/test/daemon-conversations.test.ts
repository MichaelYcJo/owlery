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
// person's shell, so no case starts an agent. Each case reads a pane: its
// start, its launch or the conversation it runs. The cases that start no pane
// stand in `daemon-conversations-no-pane.test.ts`. Each refusal of a bring-in
// before its place is read, the account it takes, and each arm of the checks
// the live listing stands between, is a call of
// `src/daemon/conversation-start.ts` in `conversation-start.test.ts`; the
// cases here read how the daemon hands those checks what it read and when,
// and what it does with their answer.
import { mkdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RunningConversation } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { logged } from "./daemon-run";
import { ARCHIVED, INTO, MAIN, OUTSIDE, ROLE, SUB, UNREAD, WORK, brought, kept, listing, minutesAgo, secondAccount } from "./daemon-conversations-cases";
import { answer, claudePane, place, recordsIn, resuming, stayingShell, until } from "./daemon-resume-cases";
import { git } from "./repositories";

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

  it("starts a pane, brings a conversation in and resumes a pane that ran under an account it no longer keeps, each under System default, where it cannot read `accounts.json` and the work item is set to that account (A16 of #281)", async () => {
    const at = place([]);
    const staying = stayingShell();
    // The adapter keeps every conversation under every folder, so the account each start names is the one its settings give.
    const roleAdapter = fakeAdapter({ defaultLoginFolder: at.config });
    delete roleAdapter.keepsConversation;
    const first = await resuming(at, staying.shell, { roleAdapter });
    const other = await secondAccount(first.c, join(at.made.base, "Handed"), 1);
    const { workItemId } = await claudePane(first.c, at.made, 2);
    first.c.send({ type: "setWorkItem", requestId: 4, id: workItemId, accountId: other });
    expect(await answer(first.c, 4)).toEqual({ type: "done", requestId: 4 });
    first.c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 5, workItemId });
    const under = await brought(first.c, 5);
    if (under.type !== "started") throw new Error(under.message);
    expect(under.session.accountId).toBe(other);
    await staying.launches(under.session.id, 1);
    first.d.agentEvent(under.session.id, "UserPromptSubmit", { session_id: WORK });
    first.d.agentEvent(under.session.id, "Stop", { session_id: WORK });
    await first.d.close();

    writeFileSync(join(at.runDir, "accounts.json"), "{ not json");
    logged();
    const { c } = await resuming(at, staying.shell, { roleAdapter });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId });
    expect(await brought(c, 1)).toMatchObject({ type: "started", session: { accountId: 0 } });
    c.send({ type: "bringIn", requestId: 2, workItemId, conversation: MAIN, cols: 80, rows: 24 });
    expect(await brought(c, 2)).toMatchObject({ type: "started", session: { accountId: 0 } });
    const ended = await c.until(() => c.messages.find((m) => m.type === "ready")?.sessions.find((session) => session.accountId === other));
    await until(c, ended.id, (session) => session.resume?.can === true);
    c.send({ type: "resume", requestId: 3, id: ended.id });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect((await until(c, ended.id, (session) => session.alive)).accountId).toBe(0);
  });

  it("refuses, with a sentence and nothing started, a conversation no kept account's folder keeps and one a live pane runs before it asks the live listing, one the live listing names, a listing that cannot be read, an archived work item and a work item whose branch is gone, and what changed while the listing ran, and of two bring-ins of one conversation sent at once starts one (S12, S7, S8)", async () => {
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
    // The sentences of these two refusals are calls (`conversation-start.test.ts`); the daemon refuses each before it asks the live listing.
    c.send({ type: "bringIn", requestId: 4, workItemId, conversation: OUTSIDE, cols: 80, rows: 24 });
    expect((await brought(c, 4)).type).toBe("error");
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: MAIN });
    c.send({ type: "bringIn", requestId: 5, workItemId, conversation: MAIN, cols: 80, rows: 24 });
    expect((await brought(c, 5)).type).toBe("error");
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
