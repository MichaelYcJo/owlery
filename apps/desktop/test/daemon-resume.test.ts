// layer: pty
// The resume (`src/daemon/daemon-resume.ts`): a Claude Code pane's record
// that outlives its daemon, the pane listed again by the next daemon as one
// whose process has ended, the offer of a resume on every ended pane of a
// kind that resumes, the resume and each refusal of it, and the records'
// lifetime (#61, `frame/design.md` S1 to S9 and S15, *Done when* 1 and 7).
// Every pane starts through a stand-in for the person's shell, and no case
// starts an agent.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RunningConversation } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { Daemon, DaemonOptions } from "../src/daemon/daemon";
import { CUT_TURN_LINE } from "../src/daemon/daemon-resume";
import { HookServer, paneCommands, writeHookSettings } from "../src/daemon/hooks";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { PANES_FILE } from "../src/daemon/pane-records";
import { readLoss } from "../src/daemon/worktree-loss";
import type { ServerMessage } from "../src/shared/protocol";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import { untilGone } from "./built-app";
import { cleanups, client, daemon, logged } from "./daemon-run";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** Conversations' ids, as Claude Code names them. */
const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
const LATER = "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40";
const SUBAGENT = "5d1e7c3b-9a24-4f60-8b1d-2c3e4f5a6b7c";

type Client = Awaited<ReturnType<typeof client>>;
type Made = ReturnType<typeof temporaryRepository>;

/**
 * A stand-in for the person's shell that stays: it notes its process id, writes `start` and the command it was given
 * into a file named for the pane, sends the event `event.json` holds through the hook command `hook.sh` holds where
 * both stand, runs until it is ended, and then writes `end`. No `claude` runs. Its files stand in a folder of their
 * own, removed once each shell's process is gone, after the daemon closed: the close signals a pane's process and
 * does not wait for it (`Daemon#close`).
 */
function stayingShell(): { shell: string; base: string; launches: (pane: number, count: number) => Promise<string[]>; pidOf: (pane: number) => number } {
  const base = mkdtempSync(join(tmpdir(), "owlery-resume-shell-"));
  cleanups.push(async () => {
    const pids = readdirSync(base)
      .filter((name) => /^pid-\d+\.txt$/u.test(name))
      .flatMap((name) => readFileSync(join(base, name), "utf8").trim().split("\n").map(Number));
    // The 5 seconds is a give-up, not a wait: the poll returns once every shell is gone.
    const left = await untilGone(pids, 5000);
    if (left.length > 0) throw new Error(`the stand-in shells ${left.join(", ")} still run after the daemon closed`);
    removeFolder(base);
  });
  const shell = join(base, "staying-shell");
  standIn(shell, `log='${base}'/launches-$OWLERY_PANE_ID.txt\nprintf '%s\\n' $$ >> '${base}'/pid-$OWLERY_PANE_ID.txt\ntrap 'printf "end\\n" >> "$log"; exit 0' HUP TERM\nprintf 'start %s\\n' "$4" >> "$log"\n[ -f '${base}/hook.sh' ] && [ -f '${base}/event.json' ] && /bin/sh '${base}/hook.sh' < '${base}/event.json'\nwhile :; do sleep 0.05; done`);
  const read = (pane: number): string[] => {
    const file = join(base, `launches-${String(pane)}.txt`);
    try {
      return readFileSync(file, "utf8").split("\n").slice(0, -1);
    } catch {
      return [];
    }
  };
  // The 5 seconds is a give-up, not a wait: the poll returns once the pane's file holds the lines asked for.
  const launches = async (pane: number, count: number) => {
    const end = Date.now() + 5000;
    while (read(pane).length < count) {
      if (Date.now() > end) throw new Error(`pane ${String(pane)} wrote ${String(read(pane).length)} of ${String(count)} lines: ${read(pane).join(" | ")}`);
      await new Promise((r) => setTimeout(r, 20));
    }
    return read(pane);
  };
  const pidOf = (pane: number): number => Number(readFileSync(join(base, `pid-${String(pane)}.txt`), "utf8").trim().split("\n").at(-1));
  return { shell, base, launches, pidOf };
}

/** A repository of the case's own, and the default login's config folder in a home of its own, which keeps the conversations `kept` names as stand-in transcripts. */
function place(kept: readonly string[] = [CONVERSATION, LATER]): { made: Made; config: string; runDir: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const config = join(made.base, "home", ".claude");
  mkdirSync(join(config, "projects", "-a-project"), { recursive: true });
  for (const id of kept) writeFileSync(join(config, "projects", "-a-project", `${id}.jsonl`), "");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { made, config, runDir };
}

/** The pane as the client last read it in `ready` or an `inbox`. */
function listed(c: Client, id: number): SessionInfo | undefined {
  for (const m of [...c.messages].reverse()) if (m.type === "ready" || m.type === "inbox") return m.sessions.find((session) => session.id === id);
  return undefined;
}

/** Waits for the lists to carry the pane as `test` reads it, and gives it. */
function until(c: Client, id: number, test: (session: SessionInfo) => boolean): Promise<SessionInfo> {
  return c.until(() => {
    const session = listed(c, id);
    return session !== undefined && test(session) ? session : undefined;
  });
}

/** The answer of the request `requestId`. */
function answer(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "done" | "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));
}

/** A daemon on the case's run folder whose panes are launched as the app's daemon launches them, with the stand-in shell, and the adapter that answers the case's config folder as the default login's, and a client of it. */
async function resuming(at: { made: Made; config: string; runDir: string }, shell: string, options: Partial<DaemonOptions> = {}) {
  const settings = writeHookSettings(at.runDir);
  const { daemon: d, url } = await daemon({
    runDir: at.runDir,
    worktreesRoot: at.made.root,
    roleAdapter: fakeAdapter({ defaultLoginFolder: at.config }),
    commandFor: paneCommands({ SHELL: shell }, settings, join(at.runDir, "hooks.sock")),
    ...options,
  });
  const c = await client(url);
  await c.message("ready");
  return { d, c, url, settings };
}

/** Creates a work item, whose creation opens a shell pane, and starts a Claude Code pane in it, and gives the work item, the Claude Code pane and the shell's id. */
async function claudePane(c: Client, made: Made, requestId: number): Promise<{ workItemId: number; worktree: string; branch: string | null; pane: SessionInfo; shell: number }> {
  c.send({ type: "createWorkItem", requestId, repo: made.repo, title: `Resumed ${String(requestId)}`, kind: "shell", cols: 80, rows: 24 });
  const { workItem, session: shell } = await c.message("workItemCreated", (m) => m.requestId === requestId);
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: requestId + 1, workItemId: workItem.id });
  const { session } = await c.message("started", (m) => m.requestId === requestId + 1);
  return { workItemId: workItem.id, worktree: workItem.worktree, branch: workItem.branch, pane: session, shell: shell.id };
}

/** The records of the run folder's `panes.json`, or none where it stands not. */
function recordsIn(runDir: string): { id: number; workItemId: number; conversation: string; working: boolean; endedAt: number | null }[] {
  try {
    return (JSON.parse(readFileSync(join(runDir, PANES_FILE), "utf8")) as { records: [] }).records;
  } catch {
    return [];
  }
}

describe("a Claude Code pane after its daemon", () => {
  it("keeps the conversation a pane's own hook command named in the run folder past its daemon, and the next daemon on the run folder lists the pane with its name and colour as one whose process ended, offers its resume through the tree's pane kinds with no conversation's id over the protocol, and resumes it on that conversation in the same pane, the cut turn's line first, and logs its first hook event (Done when 1 and 7; S1, S2, S4, S15; Scope item 10)", async () => {
    const at = place();
    const staying = stayingShell();
    const hooks = await HookServer.listen(join(at.runDir, "hooks.sock"));
    cleanups.push(() => hooks.close());
    let current: Daemon | undefined;
    hooks.onEvent(({ paneId, name, payload }) => current?.agentEvent(paneId, name, payload));
    // The pane's shell runs the hook command of the settings the daemon writes, with an event of a prompt that names the conversation.
    const first = await resuming(at, staying.shell);
    current = first.d;
    const command = (JSON.parse(readFileSync(first.settings, "utf8")) as { hooks: Record<string, { hooks: { command: string }[] }[]> }).hooks.UserPromptSubmit?.[0]?.hooks[0]?.command;
    writeFileSync(join(staying.base, "hook.sh"), `${String(command)}\n`);
    writeFileSync(join(staying.base, "event.json"), JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: CONVERSATION, prompt: "go on" }));
    const { workItemId, worktree, pane } = await claudePane(first.c, at.made, 1);
    await until(first.c, pane.id, (session) => session.state === "working");
    first.c.send({ type: "setPane", requestId: 3, id: pane.id, name: "review", colour: "pink" });
    expect(await answer(first.c, 3)).toEqual({ type: "done", requestId: 3 });
    expect(recordsIn(at.runDir)).toEqual([{ id: 1, workItemId, kind: "claude", conversation: CONVERSATION, accountId: 0, name: "review", colour: "pink", working: true, endedAt: null }]);
    await first.d.close();
    expect(await staying.launches(pane.id, 2)).toEqual([expect.stringMatching(/claude --settings /u), "end"]);
    // The daemon's stop keeps the record, as a daemon that ended first leaves it.
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ conversation: CONVERSATION, working: true, endedAt: null })]);

    // The next daemon's panes are numbered from 1 again, so they start through a stand-in of their own, which sends the same event.
    const again = stayingShell();
    writeFileSync(join(again.base, "hook.sh"), `${String(command)}\n`);
    writeFileSync(join(again.base, "event.json"), JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: CONVERSATION, prompt: "go on" }));
    const said = logged();
    const second = await resuming(at, again.shell);
    current = second.d;
    const ready = second.c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready");
    expect(ready?.paneKinds).toEqual(PANE_KINDS);
    expect(ready?.paneKinds.find((kind) => kind.kind === "claude")?.resumes).toBe(true);
    const back = ready?.sessions.find((session) => session.workItemId === workItemId);
    expect(back).toEqual({ id: expect.any(Number), kind: "claude", alive: false, workItemId, accountId: 0, signsIn: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, name: "review", colour: "pink", resume: { can: true, cut: true } });
    // The pane's conversation stays in the daemon: no message names it.
    expect(JSON.stringify(second.c.messages)).not.toContain(CONVERSATION);
    const id = back?.id ?? -1;
    second.c.send({ type: "attach", id });
    second.c.send({ type: "resize", id, cols: 100, rows: 30 });
    second.c.send({ type: "resume", requestId: 4, id });
    expect(await answer(second.c, 4)).toEqual({ type: "done", requestId: 4 });
    expect((await again.launches(id, 1))[0]).toContain(`--resume '${CONVERSATION}'`);
    const alive = await until(second.c, id, (session) => session.alive && session.state === "working");
    expect(alive).toMatchObject({ name: "review", colour: "pink", accountId: 0 });
    expect(alive.resume).toBeUndefined();
    // The cut turn's line comes before anything the agent printed.
    const printed = second.c.messages.filter((m): m is Extract<ServerMessage, { type: "output" }> => m.type === "output" && m.id === id).map((m) => m.data);
    expect(printed[0]).toBe(CUT_TURN_LINE);
    expect(said.filter((line) => line.startsWith(`pane ${String(id)},`))).toEqual([expect.stringMatching(new RegExp(`^pane ${String(id)}, resumed from its pane record, sent its first hook event \\d+ ms after its start$`, "u"))]);
    expect(said.join("\n")).not.toContain(CONVERSATION);
    expect(said.join("\n")).not.toContain(worktree);
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ id: 1, conversation: CONVERSATION, endedAt: null })]);
  });

  it("takes a pane's conversation from its own events alone, so a subagent's event that names another moves nothing, and resumes the latest of its own (S5; Scope item 2)", async () => {
    const at = place([CONVERSATION, LATER, SUBAGENT]);
    const staying = stayingShell();
    const first = await resuming(at, staying.shell);
    const { pane } = await claudePane(first.c, at.made, 1);
    await staying.launches(pane.id, 1);
    first.d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    first.d.agentEvent(pane.id, "UserPromptSubmit", { session_id: LATER });
    first.d.agentEvent(pane.id, "PreToolUse", { session_id: SUBAGENT, agent_id: "a1b2c3", tool_name: "Read" });
    expect(recordsIn(at.runDir).map((record) => record.conversation)).toEqual([LATER]);
    await first.d.close();
    const again = stayingShell();
    const second = await resuming(at, again.shell);
    const id = second.c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready")?.sessions.find((session) => session.kind === "claude")?.id ?? -1;
    second.c.send({ type: "resume", requestId: 3, id });
    expect(await answer(second.c, 3)).toEqual({ type: "done", requestId: 3 });
    expect((await again.launches(id, 1))[0]).toContain(`--resume '${LATER}'`);
  });

  it("offers a resume on a pane whose process ended while its daemon ran, with no cut where its agent had finished, and resumes it in the same pane with no cut turn's line (S3, S4)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    d.agentEvent(pane.id, "Stop", { session_id: CONVERSATION });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    const ended = await until(c, pane.id, (session) => !session.alive);
    expect(ended.resume).toEqual({ can: true, cut: false });
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: false, endedAt: expect.any(Number) })]);
    c.send({ type: "attach", id: pane.id });
    const from = c.messages.length;
    c.send({ type: "resume", requestId: 3, id: pane.id });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect((await staying.launches(pane.id, 3))[2]).toContain(`--resume '${CONVERSATION}'`);
    await until(c, pane.id, (session) => session.alive);
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.data === CUT_TURN_LINE)).toBe(false);
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ endedAt: null })]);
    // The place is read again at the pane's next end, once the account's folder no longer keeps the conversation.
    rmSync(join(at.config, "projects", "-a-project", `${CONVERSATION}.jsonl`));
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    expect((await until(c, pane.id, (session) => session.resume?.can === false)).resume).toEqual({ can: false, why: "conversation-gone" });
  });

  it("names a gone place and offers no resume, and refuses a resume with the sentence: a removed worktree folder, a deleted branch, and a conversation the account's folder no longer keeps (S6; Done when 4)", async () => {
    const at = place();
    const staying = stayingShell();
    const first = await resuming(at, staying.shell, { commitPollMs: 50 });
    const folderGone = await claudePane(first.c, at.made, 1);
    const branchGone = await claudePane(first.c, at.made, 3);
    const conversationGone = await claudePane(first.c, at.made, 5);
    for (const [made, id] of [[folderGone, CONVERSATION], [branchGone, LATER], [conversationGone, SUBAGENT]] as const) {
      await staying.launches(made.pane.id, 1);
      first.d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: id });
    }
    // The work item names the branch its worktree took, once the daemon read it.
    git(branchGone.worktree, "checkout", "--quiet", "-b", "taken-by-hand");
    await first.c.until(() => (first.c.messages.findLast((m) => m.type === "inbox")?.workItems.find((w) => w.id === branchGone.workItemId)?.branch === "taken-by-hand" ? true : undefined));
    await first.d.close();
    await staying.launches(branchGone.pane.id, 2);
    rmSync(folderGone.worktree, { recursive: true, force: true });
    // The branch is gone while the worktree still names it, as a branch deleted by hand leaves it.
    git(at.made.repo, "update-ref", "-d", "refs/heads/taken-by-hand");
    const asked: string[] = [];
    const second = await resuming(at, stayingShell().shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: (folder) => {
          asked.push(folder);
          return [];
        },
      }),
    });
    const ready = second.c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready");
    const idOf = (workItemId: number): number => ready?.sessions.find((session) => session.workItemId === workItemId)?.id ?? -1;
    expect((await until(second.c, idOf(folderGone.workItemId), (session) => session.resume?.can === false)).resume).toEqual({ can: false, why: "folder-gone" });
    expect((await until(second.c, idOf(branchGone.workItemId), (session) => session.resume?.can === false)).resume).toEqual({ can: false, why: "branch-gone" });
    expect((await until(second.c, idOf(conversationGone.workItemId), (session) => session.resume?.can === false)).resume).toEqual({ can: false, why: "conversation-gone" });
    second.c.send({ type: "resume", requestId: 7, id: idOf(folderGone.workItemId) });
    expect(await answer(second.c, 7)).toEqual({ type: "error", requestId: 7, message: `the folder of work item ${String(folderGone.workItemId)} is gone: ${folderGone.worktree}` });
    second.c.send({ type: "resume", requestId: 8, id: idOf(branchGone.workItemId) });
    expect(await answer(second.c, 8)).toEqual({ type: "error", requestId: 8, message: `The branch taken-by-hand of work item ${String(branchGone.workItemId)} is gone, so the pane's conversation is not resumed in its worktree.` });
    second.c.send({ type: "resume", requestId: 9, id: idOf(conversationGone.workItemId) });
    expect(await answer(second.c, 9)).toEqual({ type: "error", requestId: 9, message: `"System default" no longer keeps the pane's conversation, so it cannot be resumed.` });
    expect(second.c.messages.filter((m) => m.type === "inbox").flatMap((m) => m.sessions).filter((session) => session.alive)).toEqual([]);
    // A refused place is refused before the live listing is asked.
    expect(asked).toEqual([]);
  });

  it("starts one process on a conversation: it refuses a resume of one a live pane of the daemon runs, or that the live listing names under a folder that keeps the same conversations, naming the pane or the process, and of two resumes of one pane sent at once starts one (S7)", async () => {
    const at = place();
    const staying = stayingShell();
    let listing: (folder: string) => readonly RunningConversation[] = () => [];
    const asked: string[] = [];
    const { d, c } = await resuming(at, staying.shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: (folder) => {
          asked.push(folder);
          return listing(folder);
        },
      }),
    });
    // A folder handed over as a second account, whose projects link to the default login's, keeps the same conversations.
    const handed = join(at.made.base, "Handed");
    mkdirSync(handed);
    symlinkSync(join(at.config, "projects"), join(handed, "projects"));
    c.send({ type: "addAccount", requestId: 20, folder: handed });
    await c.message("accounts", (m) => m.accounts.length === 2);
    const ended = await claudePane(c, at.made, 1);
    const live = await claudePane(c, at.made, 3);
    await staying.launches(ended.pane.id, 1);
    d.agentEvent(ended.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    process.kill(staying.pidOf(ended.pane.id), "SIGTERM");
    await until(c, ended.pane.id, (session) => session.resume?.can === true);
    d.agentEvent(live.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    c.send({ type: "resume", requestId: 5, id: ended.pane.id });
    expect(await answer(c, 5)).toEqual({ type: "error", requestId: 5, message: `Pane ${String(live.pane.id)} runs the conversation already, so it is not resumed in a second.` });
    d.agentEvent(live.pane.id, "UserPromptSubmit", { session_id: LATER });
    listing = (folder) => (folder === at.config ? [{ conversation: CONVERSATION, pid: 4242 }] : []);
    c.send({ type: "resume", requestId: 6, id: ended.pane.id });
    expect(await answer(c, 6)).toEqual({ type: "error", requestId: 6, message: `Another process (4242) runs the pane's conversation under ${at.config}, so it is not resumed in a second. End that session first.` });
    expect(asked).toEqual([at.config]);
    // The listing of the other account's folder, which keeps the same conversations, is read too, and names the conversation there.
    listing = (folder) => (folder === handed ? [{ conversation: CONVERSATION, pid: null }] : []);
    c.send({ type: "resume", requestId: 9, id: ended.pane.id });
    expect(await answer(c, 9)).toEqual({ type: "error", requestId: 9, message: `Another process runs the pane's conversation under ${handed}, so it is not resumed in a second. End that session first.` });
    expect(asked).toEqual([at.config, at.config, handed]);
    listing = () => [];
    c.send({ type: "resume", requestId: 7, id: ended.pane.id });
    c.send({ type: "resume", requestId: 8, id: ended.pane.id });
    expect(await answer(c, 7)).toEqual({ type: "done", requestId: 7 });
    expect(await answer(c, 8)).toEqual({ type: "error", requestId: 8, message: "A resume of the pane waits already." });
    const lines = await staying.launches(ended.pane.id, 3);
    // A wait that measures time on purpose: a second process would have written its start within it.
    await new Promise((r) => setTimeout(r, 300));
    expect(await staying.launches(ended.pane.id, 0)).toEqual(lines);
    expect(lines.filter((line) => line.startsWith("start "))).toHaveLength(2);
  });

  it("refuses a resume, saying it cannot tell whether another process runs the conversation, where the live listing fails, prints what the adapter cannot read, or the adapter has none (S8)", async () => {
    for (const [running, says] of [
      [() => Promise.reject(new Error("claude agents --json printed no JSON, so it cannot say which conversations run.")), "claude agents --json printed no JSON, so it cannot say which conversations run."],
      [null, "the agent offers no list of its running sessions."],
    ] as const) {
      const at = place();
      const staying = stayingShell();
      const { d, c } = await resuming(at, staying.shell, { roleAdapter: fakeAdapter({ defaultLoginFolder: at.config, running }) });
      const { pane } = await claudePane(c, at.made, 1);
      await staying.launches(pane.id, 1);
      d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
      process.kill(staying.pidOf(pane.id), "SIGTERM");
      await until(c, pane.id, (session) => session.resume?.can === true);
      c.send({ type: "resume", requestId: 3, id: pane.id });
      expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: `Owlery cannot tell whether another process runs the pane's conversation, so it does not start a second on it: ${says}` });
      expect(await staying.launches(pane.id, 2)).toHaveLength(2);
    }
  });

  it("refuses a resume of a pane the daemon does not list, one whose process runs, a shell, and one whose agent named no conversation, and gives a shell pane no record (S9)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const { workItemId, pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    c.send({ type: "resume", requestId: 3, id: 999 });
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: "No pane 999 is open." });
    c.send({ type: "resume", requestId: 4, id: pane.id });
    expect(await answer(c, 4)).toEqual({ type: "error", requestId: 4, message: "The pane's process runs, so it has nothing to resume." });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    const ended = await until(c, pane.id, (session) => !session.alive);
    expect(ended.resume).toBeUndefined();
    c.send({ type: "resume", requestId: 5, id: pane.id });
    expect(await answer(c, 5)).toEqual({ type: "error", requestId: 5, message: "The pane's agent named no conversation, so there is none to resume." });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId });
    const { session: shell } = await c.message("started", (m) => m.requestId === 6);
    await staying.launches(shell.id, 1);
    d.agentEvent(shell.id, "UserPromptSubmit", { session_id: CONVERSATION });
    process.kill(staying.pidOf(shell.id), "SIGTERM");
    expect((await until(c, shell.id, (session) => !session.alive)).resume).toBeUndefined();
    c.send({ type: "resume", requestId: 7, id: shell.id });
    expect(await answer(c, 7)).toEqual({ type: "error", requestId: 7, message: "A pane of this kind does not start again on its conversation. Open a new pane." });
    expect(recordsIn(at.runDir)).toEqual([]);
  });

  it("takes a pane's record out at its close, at a delete of its work item and at a removal of its repository, and keeps it at an archive, whose restored work item offers it again (S9)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const closed = await claudePane(c, at.made, 1);
    const deleted = await claudePane(c, at.made, 3);
    const archived = await claudePane(c, at.made, 5);
    for (const made of [closed, deleted, archived]) {
      await staying.launches(made.pane.id, 1);
      d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    }
    expect(recordsIn(at.runDir).map((record) => record.workItemId)).toEqual([closed.workItemId, deleted.workItemId, archived.workItemId]);
    c.send({ type: "close", id: closed.pane.id });
    await c.until(() => (recordsIn(at.runDir).length === 2 ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 7, id: archived.workItemId, running: { panes: [archived.pane.id, archived.shell], headless: [] } });
    expect(await answer(c, 7)).toEqual({ type: "done", requestId: 7 });
    expect((await until(c, archived.pane.id, (session) => !session.alive && session.resume !== undefined)).resume).toEqual({ can: false, why: "archived" });
    const loss = await readLoss(at.made.repo, deleted.branch, deleted.worktree);
    c.send({ type: "deleteWorkItem", requestId: 8, id: deleted.workItemId, stamp: loss.stamp, force: true, running: { panes: [deleted.pane.id, deleted.shell], headless: [] } });
    expect(await answer(c, 8)).toEqual({ type: "done", requestId: 8 });
    expect(recordsIn(at.runDir).map((record) => record.workItemId)).toEqual([archived.workItemId]);
    c.send({ type: "restoreWorkItem", requestId: 9, id: archived.workItemId });
    expect(await answer(c, 9)).toEqual({ type: "done", requestId: 9 });
    expect((await until(c, archived.pane.id, (session) => session.resume?.can === true)).resume).toEqual({ can: true, cut: true });
    // The pane the archive ended resumes as a pane that runs, so a change of its account is carried out and not read as its close.
    const handed = join(at.made.base, "Handed");
    mkdirSync(handed);
    symlinkSync(join(at.config, "projects"), join(handed, "projects"));
    c.send({ type: "addAccount", requestId: 20, folder: handed });
    const accounts = await c.message("accounts", (m) => m.accounts.length === 2);
    c.send({ type: "resume", requestId: 21, id: archived.pane.id });
    expect(await answer(c, 21)).toEqual({ type: "done", requestId: 21 });
    const other = accounts.accounts.find((account) => account.folder === handed)?.id ?? -1;
    c.send({ type: "changeAccount", requestId: 22, id: archived.pane.id, accountId: other });
    expect(await answer(c, 22)).toEqual({ type: "done", requestId: 22 });
    c.send({ type: "removeRepository", requestId: 10, id: 1, workItems: [closed.workItemId, archived.workItemId], running: { panes: [closed.shell, archived.pane.id], headless: [] } });
    expect(await answer(c, 10)).toEqual({ type: "done", requestId: 10 });
    expect(recordsIn(at.runDir)).toEqual([]);
  });

  it("lists no pane from a record of a kind the daemon's pane kinds do not declare `resumes` for, and keeps the record in the file (S10, S15)", async () => {
    const at = place();
    const first = await resuming(at, stayingShell().shell);
    const { pane } = await claudePane(first.c, at.made, 1);
    first.d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    await first.d.close();
    const second = await resuming(at, stayingShell().shell, { paneKinds: PANE_KINDS.map(({ resumes: _resumes, ...kind }) => kind) });
    expect(second.c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready")?.sessions).toEqual([]);
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ conversation: CONVERSATION })]);
  });

  it("refuses a change of a pane's account where its kind declares no resume, though it continues (Scope item 8)", async () => {
    const at = place();
    const staying = stayingShell();
    const kinds = PANE_KINDS.map(({ resumes: _resumes, ...kind }) => kind);
    const { c } = await resuming(at, staying.shell, { paneKinds: kinds });
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    c.send({ type: "changeAccount", requestId: 3, id: pane.id, accountId: 1 });
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: "A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account." });
  });
});
