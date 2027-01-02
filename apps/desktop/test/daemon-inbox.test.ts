// layer: pty
// What the daemon sends its clients of their lists where a case reads a pane
// (`src/daemon/daemon-clients.ts`): the inbox every client is told of a pane
// and of a state that changes, the answer before it, a pane's end, name and
// colour, the last look that keeps a pane, and the state of each work item's
// line as its pane gives it (`src/shared/line-state.ts`). Each case reads a
// pane's output, its input, its exit or what the daemon keeps of it while it
// runs, so it needs this layer. The counts read at a hello, the lists a
// client asks for again and the look with no pane stand in
// `daemon-inbox-reads.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent. The other cases of the
// group "the inbox" stand in `daemon-panes-agent-state.test.ts` and
// `daemon-reads-branches.test.ts`.
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { HookServer, hookSettings, shellQuote } from "../src/daemon/hooks";
import type { PaneCommand } from "../src/daemon/daemon-panes";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { temporaryRepository } from "./repositories";
import { ASLEEP, TOKEN, NO_MARKS, cleanups, daemon, client, daemonWithWorkItem, paneWorkWorld } from "./daemon-run";
import { stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { type Inbox, START, repository, inboxes, stateOf, looked, lookNow } from "./daemon-inbox-cases";
import { pause } from "./waits";


/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the inbox", () => {
  it("tells every client of a work item one of them creates, of a pane one starts, and of a state that changes", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root });
    const one = await client(url);
    await one.message("ready");
    const two = await client(url);
    await two.message("ready");
    one.send({ type: "createWorkItem", requestId: 1, repo, title: "Heard by both", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await one.message("workItemCreated");
    for (const c of [one, two]) {
      const inbox = await c.message("inbox");
      expect(inbox.workItems).toEqual([{ ...workItem, state: ASLEEP }]);
      expect(inbox.sessions).toEqual([session]);
    }
    two.send({ ...START, kind: "shell", requestId: 2, workItemId: workItem.id });
    const second = (await two.message("started")).session;
    for (const c of [one, two]) await c.message("inbox", (m) => m.sessions.some((s) => s.id === second.id));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    for (const c of [one, two]) await c.message("inbox", (m) => stateOf(m, session.id) === "working");
  });

  it("answers the client that asked before it sends the inbox that holds what was asked", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Answered first", kind: "shell", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    await c.message("inbox", (m) => m.sessions.length === 2);
    const order = c.messages.flatMap((m) => (m.type === "workItemCreated" || m.type === "started" || m.type === "inbox" ? [m.type] : []));
    expect(order).toEqual(["workItemCreated", "inbox", "started", "inbox"]);
  });

  it("lists a session that has exited as not alive, with the state it last had, and tells every client", async () => {
    // The pane ends when its input closes or a line arrives, so the case decides when.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "PermissionRequest", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    c.send({ type: "input", id: session.id, data: "go\n" });
    const ended = { id: session.id, kind: "claude", alive: false, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: expect.any(Number), stateText: null, stateTool: null, stateQuestions: null };
    for (const each of [c, bystander]) expect((await each.message("inbox", (m) => m.sessions[0]?.alive === false)).sessions).toEqual([ended]);
  });

  it("closes a pane: its process ends, and the session is in no later list", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'echo "pid=$$."; sleep 30'], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const kept = (await c.message("started", (m) => m.requestId === 1)).session;
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    const closed = (await c.message("started", (m) => m.requestId === 2)).session;
    const pid = await c.until(() => {
      const printed = c.messages.flatMap((m) => (m.type === "output" && m.id === closed.id ? [m.data] : [])).join("");
      const found = /pid=(\d+)\./.exec(printed);
      return found ? Number(found[1]) : undefined;
    });
    expect(() => process.kill(pid, 0)).not.toThrow();

    bystander.send({ type: "close", id: closed.id });
    for (const each of [c, bystander]) {
      const inbox = await each.message("inbox", (m) => !m.sessions.some((s) => s.id === closed.id));
      expect(inbox.sessions).toEqual([kept]);
    }
    await c.until(() => {
      try {
        process.kill(pid, 0);
        return undefined;
      } catch {
        return true;
      }
    });
    expect((await (await client(url)).message("ready")).sessions).toEqual([kept]);
    // A wait that measures time on purpose: the pane is gone from the lists, so nothing says later that it ended: no `exit` within it, and no exit line in its output.
    await pause(200, "no exit of a pane gone from the lists");
    expect(c.messages.filter((m) => m.type === "exit")).toEqual([]);
    expect(c.messages.filter((m) => m.type === "output" && m.data.includes("process exited"))).toEqual([]);
    expect(inboxes(c).at(-1)?.sessions).toEqual([kept]);
  });

  it("closes a pane whose process has already ended, taking it off the lists", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    c.send({ type: "close", id: session.id });
    await c.until(() => (inboxes(c).at(-1)?.sessions.length === 0 ? true : undefined));
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  /** The daemon's answer to the request `requestId`, `done` or `error`. */
  const answerTo = (c: { messages: ServerMessage[]; until: <T>(found: () => T | undefined) => Promise<T> }, requestId: number) => c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));

  it("names and colours a pane's tab at `setPane`, answering `done` before the inbox that carries both to every client, leaves a field the message does not hold as it is, and keeps both through the end of the pane's process and in a later client's `ready`", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    expect(session).toMatchObject(NO_MARKS);
    const marked = (m: Inbox) => m.sessions.find((s) => s.id === session.id);

    c.send({ type: "setPane", requestId: 2, id: session.id, name: "build", colour: "blue" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const carried = await c.message("inbox", (m) => marked(m)?.name === "build");
    expect(c.messages.indexOf(carried)).toBeGreaterThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2));
    expect(marked(carried)).toEqual({ ...session, name: "build", colour: "blue" });
    expect(marked(await bystander.message("inbox", (m) => marked(m)?.name === "build"))).toEqual({ ...session, name: "build", colour: "blue" });

    // A message that holds the colour alone leaves the name, and one that holds the name alone leaves the colour.
    c.send({ type: "setPane", requestId: 3, id: session.id, colour: "pink" });
    expect(await answerTo(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.colour === "pink"))).toMatchObject({ name: "build", colour: "pink" });
    c.send({ type: "setPane", requestId: 4, id: session.id, name: "deploy" });
    expect(await answerTo(c, 4)).toEqual({ type: "done", requestId: 4 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.name === "deploy"))).toMatchObject({ name: "deploy", colour: "pink" });

    // The pane's process ends, and its tab keeps what the person gave it until the pane is closed.
    c.send({ type: "input", id: session.id, data: "\n" });
    expect(marked(await c.message("inbox", (m) => marked(m)?.alive === false))).toMatchObject({ alive: false, name: "deploy", colour: "pink" });
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, alive: false, name: "deploy", colour: "pink" }]);
  });

  it("keeps a name at `setPane` without the white space at its ends, takes it off where it is empty, white space alone or null, and takes the colour off where it is null", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    const listed = async () => (await (await client(url)).message("ready")).sessions.find((s) => s.id === session.id);
    const set = async (requestId: number, fields: { name?: string | null; colour?: string | null }) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      expect(await answerTo(c, requestId)).toEqual({ type: "done", requestId });
      return listed();
    };
    expect(await set(2, { name: "  review  ", colour: "green" })).toMatchObject({ name: "review", colour: "green" });
    expect(await set(3, { name: "" })).toMatchObject({ name: null, colour: "green" });
    expect(await set(4, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(5, { name: " \t " })).toMatchObject({ name: null });
    expect(await set(6, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(7, { name: null, colour: null })).toMatchObject(NO_MARKS);
    // A name of the longest length is kept whole once its ends are trimmed.
    expect(await set(8, { name: ` ${"a".repeat(60)} ` })).toMatchObject({ name: "a".repeat(60) });
  });

  it("refuses at `setPane`, with its reason and setting nothing of the message, a colour that is none of the tabs' colours beside a name that is right", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    c.send({ type: "setPane", requestId: 2, id: session.id, name: "kept", colour: "green" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const before = (await (await client(url)).message("ready")).sessions;
    const refused = async (requestId: number, fields: Record<string, unknown>) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      return ((await answerTo(c, requestId)) as { type: string; message?: string }).message;
    };
    // Each refusal and its sentence is a call (`pane-tab.test.ts`). This one names a name that is right and a colour that is not, so a name set before the colour's check stands in the panes read after it.
    expect(await refused(5, { name: "lost", colour: "orange" })).toBe("A tab's colour is green, blue or pink, or null for none.");
    expect((await (await client(url)).message("ready")).sessions).toEqual(before);
    expect(before.find((s) => s.id === session.id)).toMatchObject({ name: "kept", colour: "green" });
  });
});

describe("the last look", () => {
  const stateOf = (m: Extract<ServerMessage, { type: "inbox" }>, id: number) => m.sessions.find((s) => s.id === id)?.state;

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  /** The state of the line of a work item whose one pane works since 1234, as the lists carried it at the look, which the look keeps. */
  const PANE_WORKS = { is: "working", why: "pane", since: 1234 } as const;
  /** A work item as the look keeps it: without what its records say of the chain, of the issue it was picked from or of the steps left for the person, without the wait of a heavy command, without what a word of the person's waits for, without whether Owlery made its branch or why it did not, without what became of a branch that is gone, without the stage a pane's session runs, without the work its branch took from another work item's branch, without the head its inspection was read at, without who plans and who builds it, without the workflow it runs, without how many commits of its own change a path outside its records, without whether it holds a build, without its hotfix reading, without when an archive removed its folder, without the ports it holds, without where the repository's push hook ran and without the path of its unsaved edit, which the look does not keep, and with its inspection reading. */
  const asLooked = ({ recorded: _recorded, issue: _issue, steps: _steps, accountId: _accountId, machineWait: _machineWait, wordOwed: _wordOwed, routeOwed: _routeOwed, branchOwed: _branchOwed, branchUnfinished: _branchUnfinished, branchGone: _branchGone, ownsBranch: _ownsBranch, paneStage: _paneStage, handHeld: _handHeld, lineComments: _lineComments, unsavedEdit: _unsavedEdit, took: _took, branchHead: _branchHead, cameBack: _cameBack, roles: _roles, skeleton: _skeleton, workflow: _workflow, buildCommits: _buildCommits, buildTaken: _buildTaken, built: _built, buildOwed: _buildOwed, noRecords: _noRecords, hotfix: _hotfix, folderRemoved: _folderRemoved, ports: _ports, pushHooks: _pushHooks, ...kept }: WorkItem): WorkItem => kept;

  it("keeps the time and both lists of the moment a client sends `looked`, and gives them to a client that connects afterwards", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root, now: () => 1234 });
    const c = await client(url);
    expect((await c.message("ready")).lastLook).toBeNull();
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Looked at", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    // The agent goes on after the look, and the look stays as it was taken.
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash" });
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const ready = await (await client(url)).message("ready");
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [{ ...asLooked(workItem), state: PANE_WORKS }] });
    expect(ready.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: 1234, stateText: null, stateTool: "Bash", stateQuestions: null }]);
  });

  it("replaces the look with the one of a later `looked`, from whichever client", async () => {
    let clock = 100;
    const { url } = await daemonWithWorkItem(paneWork, { now: () => clock });
    const one = await client(url);
    await one.message("ready");
    await looked(one);
    expect(await lookNow(url)).toEqual({ at: 100, sessions: [], workItems: [expect.objectContaining({ id: 1 })] });
    const two = await client(url);
    await two.message("ready");
    two.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await two.message("started");
    clock = 200;
    await looked(two);
    // The look keeps no account a pane was launched under, no account whose sign-in it runs, and no name or colour of the pane's tab.
    const { accountId: _, signsIn: __, name: ___, colour: ____, ...lookedSession } = session;
    expect(await lookNow(url)).toEqual({ at: 200, sessions: [lookedSession], workItems: [expect.objectContaining({ id: 1 })] });
  });

  it("gives after a restart the look taken before it, from a file the user alone can read", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const first = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: fakeAdapter(), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir, worktreesRoot: root, now: () => 1234 });
    const c = await client(`ws://127.0.0.1:${await first.listen(0)}`);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Outlives the daemon", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    first.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    await first.close();
    expect(statSync(join(runDir, "last-look.json")).mode & 0o777).toBe(0o600);

    const { url } = await daemon({ runDir, worktreesRoot: root, now: () => 5678 });
    const ready = await (await client(url)).message("ready");
    // The look keeps the session it was taken with, which the daemon that starts no longer holds.
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [{ ...asLooked(workItem), state: PANE_WORKS }] });
    expect(ready.sessions).toEqual([]);
  });
});


/** The world of a work item whose branch is built and whose chain has not run (`chain-run.ts#stageWorld`), built once for this file. */
const builtWork = world(() => stageWorld("built"));

describe("a work item's line state", () => {
  /**
   * A pane's command that reports its agent's events to the daemon through
   * the hook command Claude Code runs (`hooks.ts#hookSettings`), at a hook
   * server the case wires to the daemon as the daemon's process does: a
   * permission request, then, once a line arrives, a prompt, then nothing.
   */
  async function hookedPanes(): Promise<{ hooks: HookServer; commandFor: (kind: unknown, id: number) => PaneCommand }> {
    const folder = mkdtempSync(join(tmpdir(), "owlery-hooks-"));
    const hooks = await HookServer.listen(join(folder, "hooks.sock"));
    cleanups.push(async () => {
      await hooks.close();
      rmSync(folder, { recursive: true, force: true });
    });
    const settings = hookSettings();
    const told = (event: string, payload: object): string => `printf '%s' ${shellQuote(JSON.stringify({ hook_event_name: event, ...payload }))} | ${settings.hooks[event]?.[0]?.hooks[0]?.command ?? "false"}`;
    const script = `${told("PermissionRequest", { tool_name: "Bash" })}; read line; ${told("UserPromptSubmit", {})}; sleep 30`;
    return { hooks, commandFor: (_kind, id) => ({ command: "/bin/sh", args: ["-c", script], env: { OWLERY_PANE_ID: String(id), OWLERY_HOOK_SOCKET: hooks.socketPath } }) };
  }

  it("sends every work item of `ready` and of each `inbox` with its line's state, as its pane's hook events give it: waiting from the pane's time, then working once the pane works, and an archived work item with its state too", async () => {
    const { hooks, commandFor } = await hookedPanes();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor });
    hooks.onEvent(({ paneId, name, payload }) => d.agentEvent(paneId, name, payload));
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const asked = await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const askedSince = asked.sessions.find((s) => s.id === session.id)?.stateSince ?? null;
    expect(askedSince).toEqual(expect.any(Number));
    expect(asked.workItems.map((w) => w.state)).toEqual([{ is: "waiting", why: "pane", since: askedSince }]);
    const later = await client(url);
    expect((await later.message("ready")).workItems.map((w) => w.state)).toEqual([{ is: "waiting", why: "pane", since: askedSince }]);
    c.send({ type: "input", id: session.id, data: "go\n" });
    const prompted = await later.message("inbox", (m) => stateOf(m, session.id) === "working");
    expect(prompted.workItems.map((w) => w.state)).toEqual([{ is: "working", why: "pane", since: prompted.sessions.find((s) => s.id === session.id)?.stateSince }]);
    c.send({ type: "archiveWorkItem", requestId: 2, id: 1, running: { panes: [session.id], headless: [] } });
    const archived = await c.message("inbox", (m) => m.archived.length === 1);
    expect(archived.workItems).toEqual([]);
    expect(archived.archived.map((w) => w.state)).toEqual([{ is: null, why: null, since: null }]);
  });

  it("gives a work item whose chain runs a stage and whose pane waits the pane's wait, and once the pane works, the stage, from the stage's start", async () => {
    const { hooks, commandFor } = await hookedPanes();
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { d, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: fakeAdapter({ work: () => held }), commandFor });
    // Pushed after the daemon's close, so it runs before it: the stage's session ends before the daemon does.
    cleanups.push(() => release());
    hooks.onEvent(({ paneId, name, payload }) => d.agentEvent(paneId, name, payload));
    const id = workItems[0]!.id;
    expect(await c.startChain(id)).toBe("done");
    const stage = await c.until(() => {
      const newest = c.workItem(id)?.chain?.stages.at(-1);
      return newest?.state === "working" ? newest : undefined;
    });
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: id });
    const { session } = await c.message("started");
    const asked = await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    expect(asked.workItems.find((w) => w.id === id)?.state).toEqual({ is: "waiting", why: "pane", since: asked.sessions.find((s) => s.id === session.id)?.stateSince });
    c.send({ type: "input", id: session.id, data: "go\n" });
    const prompted = await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    expect(prompted.workItems.find((w) => w.id === id)?.chain?.state).toBe("running");
    expect(prompted.workItems.find((w) => w.id === id)?.state).toEqual({ is: "working", why: "stage", since: stage.startedAt });
  });
});
