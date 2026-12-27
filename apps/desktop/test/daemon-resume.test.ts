// layer: pty
// The resume (`src/daemon/daemon-resume.ts`): a Claude Code pane's record
// that outlives its daemon, the pane listed again by the next daemon as one
// whose process has ended, the offer of a resume on every ended pane of a
// kind that resumes, the resume and each refusal of it, and the records'
// lifetime (#61, `frame/design.md` S1 to S9 and S15, *Done when* 1 and 7),
// across an archive that removes the work item's folder and its restore
// (#60), and an archive refused after it ended the pane (#1788), among them,
// and what the pane offers while its work item is deleted or its repository
// removed, and after such an act was refused (#1952).
// Each refusal of a resume, a bring-in and a change of account before its
// place is read, and each arm of the checks the live listing stands between,
// is a call of `src/daemon/conversation-start.ts` in
// `conversation-start.test.ts`; the cases here read how the daemon hands
// those checks what it read and when, and what it does with their answer.
// Every pane starts through a stand-in for the person's shell, and no case
// starts an agent.
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RunningConversation } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ARCHIVE_CHANGED } from "../src/daemon/archive-delete";
import type { Daemon } from "../src/daemon/daemon";
import { CUT_WORK_LINE } from "../src/daemon/daemon-resume";
import { HookServer } from "../src/daemon/hooks";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { PANES_FILE } from "../src/daemon/pane-records";
import { readLoss } from "../src/daemon/worktree-loss";
import type { ServerMessage } from "../src/shared/protocol";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import { cleanups, client, logged, settled } from "./daemon-run";
import { answer, type Client, claudePane, CONVERSATION, LATER, place, recordsIn, resuming, stayingShell, SUBAGENT, until } from "./daemon-resume-cases";
import { git } from "./repositories";
import { pause, STATE_MS } from "./waits";

/** What each lists sent from message `from` to before message `to` offer on the pane `id`, of those that list it ended. */
function offersOn(c: Client, id: number, from: number, to?: number): (SessionInfo["resume"])[] {
  return c.messages.slice(from, to).flatMap((m) => (m.type === "inbox" ? m.sessions.filter((session) => session.id === id && !session.alive).map((session) => session.resume) : []));
}

/** A command for `stayingShell` that keeps a pane's process past the signal that ends it while the case holds the pane, and `hold`, which holds one and gives its release. Each hold is let go at the case's end, before the stand-in shells are waited for. */
function heldEnds(at: { made: { base: string } }): { atEnd: string; hold: (pane: number) => () => void } {
  const file = (pane: string): string => join(at.made.base, `held-${pane}`);
  return {
    atEnd: `while [ -f "${file("$OWLERY_PANE_ID")}" ]; do sleep 0.05; done`,
    hold: (pane) => {
      writeFileSync(file(String(pane)), "");
      const release = (): void => rmSync(file(String(pane)), { force: true });
      cleanups.push(release);
      return release;
    },
  };
}

describe("a Claude Code pane after its daemon", () => {
  it("keeps the conversation a pane's own hook command named in the run folder past its daemon, and the next daemon on the run folder lists the pane with its name and colour as one whose process ended, offers its resume through the tree's pane kinds with no conversation's id over the protocol, and resumes it on that conversation in the same pane, the cut work's line first, and logs its first hook event (Done when 1 and 7; S1, S2, S4, S15; Scope item 10)", async () => {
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
    // The cut work's line comes before anything the agent printed.
    const printed = second.c.messages.filter((m): m is Extract<ServerMessage, { type: "output" }> => m.type === "output" && m.id === id).map((m) => m.data);
    expect(printed[0]).toBe(CUT_WORK_LINE);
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

  it("offers a resume on a pane whose process ended while its daemon ran, with no cut where its agent had finished, and resumes it in the same pane with no cut work's line (S3, S4)", async () => {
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
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.data === CUT_WORK_LINE)).toBe(false);
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ endedAt: null })]);
    // The place is read again at the pane's next end, once the account's folder no longer keeps the conversation.
    rmSync(join(at.config, "projects", "-a-project", `${CONVERSATION}.jsonl`));
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    expect((await until(c, pane.id, (session) => session.resume?.can === false)).resume).toEqual({ can: false, why: "conversation-gone" });
  });

  /** An agent the session of a pane left in the background, whose own turn has ended: the events a daemon is told of it. */
  function leavesAgent(d: Daemon, pane: number): void {
    d.agentEvent(pane, "UserPromptSubmit", { session_id: CONVERSATION });
    d.agentEvent(pane, "SubagentStart", { session_id: CONVERSATION, agent_id: "a1", agent_type: "general-purpose" });
    d.agentEvent(pane, "Stop", { session_id: CONVERSATION, background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
  }

  it("offers a pane whose process ended beside an agent its session started as one whose work was cut, though the session's own turn had ended, prints the cut work's line first at its resume, and offers it without a cut at an end where nothing worked (S12 of #2076)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    leavesAgent(d, pane.id);
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: true, endedAt: null })]);
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    const ended = await until(c, pane.id, (session) => !session.alive);
    expect(ended).toMatchObject({ state: "finished", resume: { can: true, cut: true } });
    expect(ended.agentWorks).toBeUndefined();
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: true, endedAt: expect.any(Number) })]);
    c.send({ type: "attach", id: pane.id });
    await c.message("replay", (m) => m.id === pane.id);
    const from = c.messages.length;
    c.send({ type: "resume", requestId: 3, id: pane.id });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect(c.messages.slice(from).find((m) => m.type === "output" && m.id === pane.id)).toMatchObject({ data: CUT_WORK_LINE });
    await staying.launches(pane.id, 3);
    d.agentEvent(pane.id, "Stop", { session_id: CONVERSATION, background_tasks: [] });
    await until(c, pane.id, (session) => session.alive && session.state === "finished");
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    expect((await until(c, pane.id, (session) => !session.alive && session.resume?.can === true)).resume).toEqual({ can: true, cut: false });
  });

  it("records the pane of an agent that ended with nothing under way once the session took no report in time, and offers it without a cut at its end (S2 and S12 of #2076)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell, { reportWaitMs: 50 });
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    leavesAgent(d, pane.id);
    d.agentEvent(pane.id, "SubagentStop", { session_id: CONVERSATION, agent_id: "a1" });
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: true })]);
    await until(c, pane.id, (session) => session.state === "finished" && session.agentWorks === undefined);
    // The record is written in the same turn of the event loop as the lists.
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: false, endedAt: null })]);
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    expect((await until(c, pane.id, (session) => !session.alive && session.resume?.can === true)).resume).toEqual({ can: true, cut: false });
  });

  it("ends the wait for an agent's report with the pane's process, so the wait ends no agent of the process a resume starts (S2 of #2076)", async () => {
    const at = place();
    const staying = stayingShell();
    const reportWaitMs = 1000;
    const { d, c } = await resuming(at, staying.shell, { reportWaitMs });
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    leavesAgent(d, pane.id);
    d.agentEvent(pane.id, "SubagentStop", { session_id: CONVERSATION, agent_id: "a1" });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    await until(c, pane.id, (session) => !session.alive && session.resume?.can === true);
    c.send({ type: "resume", requestId: 3, id: pane.id });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    // The agent goes on in the new process under its id, before any event of the session's own.
    d.agentEvent(pane.id, "PreToolUse", { session_id: CONVERSATION, agent_id: "a1", tool_name: "Read" });
    await pause(reportWaitMs, "a wait of the ended process's would have ended the agent of the new one");
    expect(d.stopCounts().agentsWorking).toBe(1);
  });

  it("ends the wait for an agent's report with the pane's close and with the daemon's, so it writes no record of a closed pane and leaves the record of a daemon that ended as it was, though the pane's process outlives the wait (S2 and S12 of #2076)", async () => {
    const at = place();
    const { atEnd, hold } = heldEnds(at);
    const staying = stayingShell(atEnd);
    const reportWaitMs = 500;
    const { d, c } = await resuming(at, staying.shell, { reportWaitMs });
    const closed = (await claudePane(c, at.made, 1)).pane.id;
    const left = (await claudePane(c, at.made, 3)).pane.id;
    for (const [n, pane] of [closed, left].entries()) {
      await staying.launches(pane, 1);
      hold(pane);
      leavesAgent(d, pane);
      expect(recordsIn(at.runDir).map(({ working }) => working), String(n)).toEqual([true, true].slice(0, n + 1));
    }
    const ends = (pane: number): void => void d.agentEvent(pane, "SubagentStop", { session_id: CONVERSATION, agent_id: "a1" });
    ends(closed);
    c.send({ type: "close", id: closed });
    await c.until(() => (c.messages.findLast((m) => m.type === "inbox")?.sessions.every((session) => session.id !== closed) ? true : undefined));
    await pause(reportWaitMs, "a wait of the closed pane's would have written its record again");
    const kept = recordsIn(at.runDir);
    expect(kept.map(({ working }) => working)).toEqual([true]);
    ends(left);
    const over = d.close();
    await pause(reportWaitMs, "a wait past the daemon's close would have recorded that nothing worked");
    expect(recordsIn(at.runDir)).toEqual(kept);
    await over;
  });

  it("offers after its daemon a pane beside whose finished session an agent worked as one whose work was cut, and still does once its tab was named (S12 of #2076)", async () => {
    const at = place();
    const staying = stayingShell();
    const first = await resuming(at, staying.shell);
    const { pane, workItemId } = await claudePane(first.c, at.made, 1);
    await staying.launches(pane.id, 1);
    leavesAgent(first.d, pane.id);
    await first.d.close();
    const { c } = await resuming(at, stayingShell().shell);
    const back = c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready")?.sessions.find((session) => session.workItemId === workItemId && session.kind === "claude");
    expect(back).toMatchObject({ alive: false, resume: { can: true, cut: true } });
    c.send({ type: "setPane", requestId: 3, id: back?.id ?? -1, name: "review" });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect((await until(c, back?.id ?? -1, (session) => session.name === "review")).resume).toEqual({ can: true, cut: true });
  });

  it("still offers a pane whose process ended in the middle of its session's turn as one whose work was cut, once a resume of it could not start and its tab was named (#2076)", async () => {
    const at = place();
    const staying = stayingShell();
    let starts = true;
    const { d, c } = await resuming(at, staying.shell, {
      commandFor: (kind, id) => {
        if (!starts) throw new Error("no program stands there");
        return { command: staying.shell, args: ["-l", "-i", "-c", kind], env: { OWLERY_PANE_ID: String(id) } };
      },
    });
    const { pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    expect((await until(c, pane.id, (session) => session.resume?.can === true)).resume).toEqual({ can: true, cut: true });
    starts = false;
    c.send({ type: "resume", requestId: 3, id: pane.id });
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: "no program stands there" });
    c.send({ type: "setPane", requestId: 4, id: pane.id, name: "review" });
    expect(await answer(c, 4)).toEqual({ type: "done", requestId: 4 });
    expect((await until(c, pane.id, (session) => session.name === "review")).resume).toEqual({ can: true, cut: true });
    expect(recordsIn(at.runDir)).toEqual([expect.objectContaining({ working: true })]);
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

  it("names in the pane, at the refusal of its resume, a place gone since the pane's end offered the resume: a removed worktree folder, a deleted branch, and a conversation the account's folder no longer keeps (S6; plan rows 43 and 44)", async () => {
    const at = place([CONVERSATION, LATER, SUBAGENT]);
    const staying = stayingShell();
    const first = await resuming(at, staying.shell, { commitPollMs: 50 });
    const folderGone = await claudePane(first.c, at.made, 1);
    const branchGone = await claudePane(first.c, at.made, 3);
    const conversationGone = await claudePane(first.c, at.made, 5);
    // The work item names the branch its worktree took, once the daemon read it.
    git(branchGone.worktree, "checkout", "--quiet", "-b", "taken-by-hand");
    await first.c.until(() => (first.c.messages.findLast((m) => m.type === "inbox")?.workItems.find((w) => w.id === branchGone.workItemId)?.branch === "taken-by-hand" ? true : undefined));
    for (const [made, id] of [[folderGone, CONVERSATION], [branchGone, LATER], [conversationGone, SUBAGENT]] as const) {
      await staying.launches(made.pane.id, 1);
      first.d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: id });
    }
    await first.d.close();
    // The next daemon reads no commit in the case's time, so only a refusal sends the lists that name a gone place.
    const { c } = await resuming(at, stayingShell().shell, { commitPollMs: 3_600_000 });
    const ready = c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready");
    const idOf = (workItemId: number): number => ready?.sessions.find((session) => session.workItemId === workItemId && session.kind === "claude")?.id ?? -1;
    for (const made of [folderGone, branchGone, conversationGone]) await until(c, idOf(made.workItemId), (session) => session.resume?.can === true);
    // Each place goes after the daemon's start read it, so each pane still offers the resume until a press of it.
    rmSync(folderGone.worktree, { recursive: true, force: true });
    git(at.made.repo, "update-ref", "-d", "refs/heads/taken-by-hand");
    rmSync(join(at.config, "projects", "-a-project", `${SUBAGENT}.jsonl`));
    const offered = (paneId: number) => c.messages.findLast((m) => m.type === "inbox" || m.type === "ready")?.sessions.find((session) => session.id === paneId)?.resume;
    for (const [made, requestId, why] of [[folderGone, 7, "folder-gone"], [branchGone, 8, "branch-gone"], [conversationGone, 9, "conversation-gone"]] as const) {
      const from = c.messages.length;
      c.send({ type: "resume", requestId, id: idOf(made.workItemId) });
      expect((await answer(c, requestId)).type).toBe("error");
      await c.until(() => (c.messages.slice(from).some((m) => m.type === "inbox" && m.sessions.find((session) => session.id === idOf(made.workItemId))?.resume?.can === false) ? true : undefined));
      expect(offered(idOf(made.workItemId))).toEqual({ can: false, why });
    }
  });

  it("refuses a resume where a pane of the daemon started on the conversation while the live listing ran (S7)", async () => {
    const at = place();
    const staying = stayingShell();
    let release: () => void = () => {};
    let asked = 0;
    const { d, c } = await resuming(at, staying.shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: () => {
          asked += 1;
          return new Promise((resolve) => (release = () => resolve([])));
        },
      }),
    });
    const ended = await claudePane(c, at.made, 1);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 3, workItemId: ended.workItemId });
    const { session: other } = await c.message("started", (m) => m.requestId === 3);
    await staying.launches(ended.pane.id, 1);
    await staying.launches(other.id, 1);
    d.agentEvent(ended.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    d.agentEvent(ended.pane.id, "Stop", { session_id: CONVERSATION });
    process.kill(staying.pidOf(ended.pane.id), "SIGTERM");
    await until(c, ended.pane.id, (session) => session.resume?.can === true);
    c.send({ type: "resume", requestId: 4, id: ended.pane.id });
    await c.until(() => (asked > 0 ? true : undefined));
    d.agentEvent(other.id, "UserPromptSubmit", { session_id: CONVERSATION });
    release();
    expect(await answer(c, 4)).toEqual({ type: "error", requestId: 4, message: `Pane ${String(other.id)} runs the conversation already, so it is not resumed in a second.` });
  });

  it("refuses a resume whose account was removed while the live listing ran, and starts the pane under no other account's folder", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    // Only the second account's folder keeps the pane's conversation.
    mkdirSync(join(handed, "projects", "-a-project"), { recursive: true });
    writeFileSync(join(handed, "projects", "-a-project", `${CONVERSATION}.jsonl`), "");
    const staying = stayingShell();
    const gate = { asked: 0, release: () => {} };
    const { d, c } = await resuming(at, staying.shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: () => {
          gate.asked += 1;
          return new Promise((resolve) => (gate.release = () => resolve([])));
        },
      }),
    });
    c.send({ type: "addAccount", requestId: 1, folder: handed });
    const { accounts } = await c.message("accounts", (m) => m.accounts.length === 2);
    const other = accounts.find((account) => account.folder === handed)?.id ?? -1;
    c.send({ type: "createWorkItem", requestId: 2, repo: at.made.repo, title: "Under the second account", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 2);
    c.send({ type: "setWorkItem", requestId: 3, id: workItem.id, accountId: other });
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    const { session: pane } = await c.message("started", (m) => m.requestId === 4);
    expect(pane.accountId).toBe(other);
    await staying.launches(pane.id, 1);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    d.agentEvent(pane.id, "Stop", { session_id: CONVERSATION });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    await until(c, pane.id, (session) => session.resume?.can === true);
    c.send({ type: "resume", requestId: 5, id: pane.id });
    await c.until(() => (gate.asked > 0 ? true : undefined));
    c.send({ type: "removeAccount", requestId: 6, id: other });
    expect(await answer(c, 6)).toEqual({ type: "done", requestId: 6 });
    gate.release();
    expect(await answer(c, 5)).toEqual({ type: "error", requestId: 5, message: `Owlery keeps no such account, so the pane's conversation is not resumed.` });
    expect(await staying.launches(pane.id, 2)).toEqual([expect.stringMatching(/claude --settings /u), "end"]);
  });

  it("starts one process on a conversation: it refuses a resume of one a live pane of the daemon runs, or that the live listing names under a folder that keeps the same conversations, naming the pane or the process, and of two resumes of one pane sent at once starts one (S7)", async () => {
    const at = place();
    const staying = stayingShell();
    let listing: (folder: string) => readonly RunningConversation[] | Promise<readonly RunningConversation[]> = () => [];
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
    // The first resume's listing is held while the second is sent, so the second meets the first one's wait and not its process: under load the first resume had ended before the daemon read the second (#951).
    const held = { asked: 0, release: () => {} };
    cleanups.push(() => held.release());
    listing = () => (held.asked++ === 0 ? new Promise((resolve) => (held.release = () => resolve([]))) : []);
    c.send({ type: "resume", requestId: 7, id: ended.pane.id });
    await c.until(() => (held.asked > 0 ? true : undefined));
    c.send({ type: "resume", requestId: 8, id: ended.pane.id });
    expect(await answer(c, 8)).toEqual({ type: "error", requestId: 8, message: "A resume of the pane waits already." });
    held.release();
    expect(await answer(c, 7)).toEqual({ type: "done", requestId: 7 });
    const lines = await staying.launches(ended.pane.id, 3);
    // A wait that measures time on purpose: a second process would have written its start within it.
    await pause(300, "a second process's start");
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

  it("refuses a resume of a pane the daemon does not list and of a shell, offers none on an ended pane whose agent named no conversation or on a shell, and gives a shell pane no record (S9)", async () => {
    const at = place();
    const staying = stayingShell();
    const { d, c } = await resuming(at, staying.shell);
    const { workItemId, pane } = await claudePane(c, at.made, 1);
    await staying.launches(pane.id, 1);
    c.send({ type: "resume", requestId: 3, id: 999 });
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: "No pane 999 is open." });
    process.kill(staying.pidOf(pane.id), "SIGTERM");
    const ended = await until(c, pane.id, (session) => !session.alive);
    expect(ended.resume).toBeUndefined();
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId });
    const { session: shell } = await c.message("started", (m) => m.requestId === 6);
    await staying.launches(shell.id, 1);
    d.agentEvent(shell.id, "UserPromptSubmit", { session_id: CONVERSATION });
    process.kill(staying.pidOf(shell.id), "SIGTERM");
    expect((await until(c, shell.id, (session) => !session.alive)).resume).toBeUndefined();
    // The one daemon read of the kinds the resume hands its check (`conversation-start.ts#resumeAsked`).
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

  it("keeps a pane's record at an archive that removes the work item's folder (#60), lists the pane as archived after the next daemon reads the archive's store, and offers its resume once the restore puts the folder back (S9)", async () => {
    const at = place();
    const staying = stayingShell();
    const first = await resuming(at, staying.shell);
    const made = await claudePane(first.c, at.made, 1);
    await staying.launches(made.pane.id, 1);
    first.d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    expect(recordsIn(at.runDir).map((record) => record.workItemId)).toEqual([made.workItemId]);
    first.c.send({ type: "planArchive", requestId: 3, id: made.workItemId });
    const plan = await first.c.message("archivePlan", (m) => m.requestId === 3);
    expect([plan.linked, plan.removable]).toEqual([true, null]);
    first.c.send({ type: "archiveWorkItem", requestId: 4, id: made.workItemId, running: { panes: [made.pane.id, made.shell], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    expect(await answer(first.c, 4)).toEqual({ type: "done", requestId: 4 });
    expect(existsSync(made.worktree)).toBe(false);
    expect((await until(first.c, made.pane.id, (session) => !session.alive && session.resume !== undefined)).resume).toEqual({ can: false, why: "archived" });
    expect(recordsIn(at.runDir).map((record) => record.workItemId)).toEqual([made.workItemId]);
    await first.d.close();

    // The next daemon reads the archive's store and the pane's record at its start.
    const second = await resuming(at, staying.shell);
    const ready = await (await client(second.url)).message("ready");
    expect(ready.archived.find((w) => w.id === made.workItemId)?.folderRemoved).toEqual(expect.any(Number));
    const relisted = ready.sessions.find((session) => session.workItemId === made.workItemId && session.kind === "claude");
    expect([relisted?.alive, relisted?.resume]).toEqual([false, { can: false, why: "archived" }]);
    second.c.send({ type: "planRestore", requestId: 5, id: made.workItemId });
    const restore = await second.c.message("restorePlan", (m) => m.requestId === 5);
    expect(restore.blocked).toBeNull();
    second.c.send({ type: "restoreWorkItem", requestId: 6, id: made.workItemId, stamp: restore.stamp, setupCommand: restore.setupCommand, cols: 80, rows: 24 });
    expect(await answer(second.c, 6)).toEqual({ type: "done", requestId: 6 });
    expect(existsSync(made.worktree)).toBe(true);
    expect((await until(second.c, relisted?.id ?? -1, (session) => session.resume?.can === true)).resume).toEqual({ can: true, cut: true });
    expect(recordsIn(at.runDir).map((record) => record.workItemId)).toEqual([made.workItemId]);
  });

  it("lists a pane an archive ended as archived while the archive is under way, and offers its resume again in lists sent after the refusal where the archive is then refused (#1788)", async () => {
    const at = place();
    // Each pane writes a file as it ends, so the archive reads another folder after the panes' end than the person read, and is refused.
    const staying = stayingShell("printf late > late.txt");
    const { d, c } = await resuming(at, staying.shell);
    const made = await claudePane(c, at.made, 1);
    await staying.launches(made.pane.id, 1);
    await staying.launches(made.shell, 1);
    d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    c.send({ type: "planArchive", requestId: 3, id: made.workItemId });
    const plan = await c.message("archivePlan", (m) => m.requestId === 3);
    c.send({ type: "archiveWorkItem", requestId: 4, id: made.workItemId, running: { panes: [made.pane.id, made.shell], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    expect(await answer(c, 4)).toEqual({ type: "error", requestId: 4, message: ARCHIVE_CHANGED });
    const refused = c.messages.findIndex((m) => m.type === "error" && m.requestId === 4);
    const before = offersOn(c, made.pane.id, 0, refused);
    expect(before.length).toBeGreaterThan(0);
    for (const offer of before) expect(offer).toEqual({ can: false, why: "archived" });
    // The daemon sends the refusal and its lists together, so they are the next message. Other lists can follow, as those of the read of the pane's branch, and the answer to what the client sends next comes after the refusal's.
    await settled(c);
    expect(offersOn(c, made.pane.id, refused, refused + 2)).toEqual([{ can: true, cut: true }]);
  });

  it("offers nothing on a pane a delete ended, in every list sent while the delete waits for another pane to end and until it is answered (#1952)", async () => {
    const at = place();
    const held = heldEnds(at);
    const staying = stayingShell(held.atEnd);
    // No pane outlives the wait: the case lets the held one end.
    const { d, c } = await resuming(at, staying.shell, { endWaitMs: STATE_MS });
    const made = await claudePane(c, at.made, 1);
    await staying.launches(made.pane.id, 1);
    await staying.launches(made.shell, 1);
    d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    const release = held.hold(made.shell);
    const loss = await readLoss(at.made.repo, made.branch, made.worktree);
    c.send({ type: "deleteWorkItem", requestId: 3, id: made.workItemId, stamp: loss.stamp, force: true, running: { panes: [made.pane.id, made.shell], headless: [] } });
    await until(c, made.pane.id, (session) => !session.alive);
    // A refused resume sends the lists again, so more than the lists of the pane's end are read.
    c.send({ type: "resume", requestId: 4, id: made.pane.id });
    expect(await answer(c, 4)).toEqual({ type: "error", requestId: 4, message: `work item ${String(made.workItemId)} is being deleted` });
    release();
    expect(await answer(c, 3)).toEqual({ type: "done", requestId: 3 });
    const offers = offersOn(c, made.pane.id, 0, c.messages.findIndex((m) => m.type === "done" && m.requestId === 3));
    expect(offers.length).toBeGreaterThan(1);
    for (const offer of offers) expect(offer).toBeUndefined();
  });

  it.each([
    { removes: "keeps the work items on disk", deletes: false },
    { removes: "deletes the work items", deletes: true },
  ])("offers nothing on the ended panes of every work item of a repository while a removal that $removes waits for a pane to end, says archived on an archived one's, resumes none of them, and is then carried out (#1952)", async ({ deletes }) => {
    const at = place();
    const held = heldEnds(at);
    const staying = stayingShell(held.atEnd);
    // No pane outlives the wait: the case lets the held one end.
    const { d, c } = await resuming(at, staying.shell, { endWaitMs: STATE_MS });
    const first = await claudePane(c, at.made, 1);
    const second = await claudePane(c, at.made, 3);
    const archived = await claudePane(c, at.made, 5);
    for (const [index, made] of [first, second, archived].entries()) {
      await staying.launches(made.pane.id, 1);
      await staying.launches(made.shell, 1);
      d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: [CONVERSATION, LATER, SUBAGENT][index] });
    }
    c.send({ type: "archiveWorkItem", requestId: 7, id: archived.workItemId, running: { panes: [archived.pane.id, archived.shell], headless: [] } });
    expect(await answer(c, 7)).toEqual({ type: "done", requestId: 7 });
    // The second work item's agent ends by itself, so its pane offers a resume before the removal, whose turn to end or delete that work item comes after the first's.
    process.kill(staying.pidOf(second.pane.id), "SIGTERM");
    await until(c, second.pane.id, (session) => session.resume?.can === true);
    const release = held.hold(first.shell);
    const stamps: Record<number, string> = {};
    for (const made of [first, second, archived]) stamps[made.workItemId] = (await readLoss(at.made.repo, made.branch, made.worktree)).stamp;
    const from = c.messages.length;
    c.send({ type: "removeRepository", requestId: 8, id: 1, workItems: [first.workItemId, second.workItemId, archived.workItemId], running: { panes: [first.pane.id, first.shell, second.shell], headless: [] }, ...(deletes ? { delete: { stamps, force: true } } : {}) });
    await until(c, first.pane.id, (session) => !session.alive);
    for (const [requestId, made] of [[9, first], [10, second]] as const) {
      c.send({ type: "resume", requestId, id: made.pane.id });
      expect(await answer(c, requestId)).toEqual({ type: "error", requestId, message: deletes ? `work item ${String(made.workItemId)} is being deleted` : `the repository of work item ${String(made.workItemId)} is being removed` });
    }
    release();
    expect(await answer(c, 8)).toEqual({ type: "done", requestId: 8 });
    // The first work item's lists count from its pane's end, which the removal made, and the second's from the refusals, by when the removal held it.
    const refused = c.messages.findIndex((m) => m.type === "error" && m.requestId === 9);
    const done = c.messages.findIndex((m) => m.type === "done" && m.requestId === 8);
    for (const offers of [offersOn(c, first.pane.id, from, done), offersOn(c, second.pane.id, refused - 1, done)]) {
      expect(offers.length).toBeGreaterThan(0);
      for (const offer of offers) expect(offer).toBeUndefined();
    }
    const said = offersOn(c, archived.pane.id, refused - 1, done);
    expect(said.length).toBeGreaterThan(0);
    for (const offer of said) expect(offer).toEqual({ can: false, why: "archived" });
  });

  it.each([
    { act: "delete", says: "A session did not end in time, so nothing was deleted. Try again." },
    { act: "removal that keeps the work items", says: "A session did not end in time, so nothing was removed. Try again." },
    { act: "removal that deletes the work items", says: "Resumed 1: A session did not end in time, so nothing was deleted. Try again." },
  ] as const)("offers the resume of an ended pane again, in lists sent after the refusal, where a $act that held its work item is refused, and resumes it then (#1952)", async ({ act, says }) => {
    const at = place();
    const held = heldEnds(at);
    const staying = stayingShell(held.atEnd);
    const { d, c } = await resuming(at, staying.shell, { endWaitMs: 400 });
    const made = await claudePane(c, at.made, 1);
    await staying.launches(made.pane.id, 1);
    await staying.launches(made.shell, 1);
    d.agentEvent(made.pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    // The agent ends before the act, so no wait of the case stands on how soon the act ends it.
    process.kill(staying.pidOf(made.pane.id), "SIGTERM");
    await until(c, made.pane.id, (session) => session.resume?.can === true);
    // The shell outlives the wait of the act, which is then refused.
    held.hold(made.shell);
    const { stamp } = await readLoss(at.made.repo, made.branch, made.worktree);
    const running = { panes: [made.shell], headless: [] };
    if (act === "delete") c.send({ type: "deleteWorkItem", requestId: 3, id: made.workItemId, stamp, force: true, running });
    else c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [made.workItemId], running, ...(act === "removal that deletes the work items" ? { delete: { stamps: { [made.workItemId]: stamp }, force: true } } : {}) });
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: says });
    const refused = c.messages.findIndex((m) => m.type === "error" && m.requestId === 3);
    await settled(c);
    expect(offersOn(c, made.pane.id, refused, refused + 2)).toEqual([{ can: true, cut: true }]);
    c.send({ type: "resume", requestId: 5, id: made.pane.id });
    expect(await answer(c, 5)).toEqual({ type: "done", requestId: 5 });
  });

  it("takes out, as a creation gives a work item's id, the records an earlier work item left under that id, where the run folder lost `repositories.json` and its ids began again, so the next daemon lists no pane of another work item in it (S9)", async () => {
    const at = place();
    // The record of a pane of work item 1, whose `repositories.json` is gone with every count it held.
    writeFileSync(join(at.runDir, PANES_FILE), `${JSON.stringify({ records: [{ id: 1, workItemId: 1, kind: "claude", conversation: CONVERSATION, accountId: 0, name: "review", colour: "pink", working: false, endedAt: 1 }], nextId: 2 })}\n`);
    const first = await resuming(at, stayingShell().shell);
    first.c.send({ type: "createWorkItem", requestId: 1, repo: at.made.repo, title: "Given the id again", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await first.c.message("workItemCreated", (m) => m.requestId === 1);
    expect(workItem.id).toBe(1);
    expect(recordsIn(at.runDir)).toEqual([]);
    await first.d.close();
    const second = await resuming(at, stayingShell().shell);
    expect(second.c.messages.find((m): m is Extract<ServerMessage, { type: "ready" }> => m.type === "ready")?.sessions.filter((session) => session.kind === "claude")).toEqual([]);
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
});
