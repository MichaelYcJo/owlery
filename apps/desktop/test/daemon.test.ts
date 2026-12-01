// layer: pty
// The daemon's own server and sessions: its local server, a pane's session, an
// agent's events, headless sessions, the agent's notice, the idle exit, its log
// of how it ended, the output buffer, discovery, the hold on the Mac and the
// caps on the machine. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent.
import { EventEmitter } from "node:events";
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeAsk, fakeAdapter } from "../src/daemon/adapters/fake";
import { agentEventFor } from "../src/daemon/agent-events";
import { OutputBuffer } from "../src/daemon/buffer";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { HEADLESS_KEPT, HEADLESS_LIMIT_MS } from "../src/daemon/daemon-role-sessions";
import { buildOf, readDiscovery, writeDiscovery } from "../src/daemon/discovery";
import type { HoldAwake } from "../src/daemon/keep-awake";
import { AgentMemoryStore, type MachineReader } from "../src/daemon/machine";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { type HeadlessInfo, type KeepAwake, type Machine, type MachineReading, MARKER, ROLE_STAGES, ROOT, type RoleStage, type ServerMessage, type Usage } from "../src/shared/protocol";
import { routingText } from "../src/daemon/chain";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { pairKey, verdictOn } from "../src/daemon/role-grants";
import { endedLine, recordErrors, stopLine, stopRecord } from "../src/daemon/stop-record";
import { runsNothing } from "../src/main/daemon-client";
import { removeFolder } from "./remove-folder";
import { branchedWorktree, git, temporaryRepository } from "./repositories";
import { client as chainClient, clean, roles, standing } from "./chain-run";
import { TOKEN, NO_STATE, NO_MARKS, cleanups, daemon, client, runFolderWithWorkItem, daemonWithWorkItem, NONE_RUNNING, PROOFER, proofersAnswer, withScratch, startedWith, paneWorkWorld, watchedGit, heldGit } from "./daemon-run";
import { world } from "./worlds";

/** The role bundle of the tree, whose workflow a daemon given it reads each stage's model from. */
const BUNDLE = join(__dirname, "..", "role-bundle");

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the daemon's local server", () => {
  it("listens on the loopback address only", async () => {
    const { daemon: d } = await daemon();
    expect(d.address()).toBe("127.0.0.1");
  });

  it("refuses a client whose first message has the wrong token", async () => {
    const { url } = await daemon();
    const c = await client(url, "wrong");
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
    expect(c.messages).toEqual([]);
  });

  it("refuses a client that sends anything before the token", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    const c = await client(url, null);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
  });

  it("refuses a client that never says hello", async () => {
    const { url } = await daemon({ helloTimeoutMs: 100 });
    const c = await client(url, null);
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
  });

  it("says in `ready` that it answers a request it does not know, answers one at once with an `error` that names its id and type and carries `unknown`, and answers nothing to such a message without a numeric `requestId`", async () => {
    const { url } = await daemon();
    const c = await client(url);
    expect((await c.message("ready")).answersUnknown).toBe(true);
    c.send({ type: "noSuchRequest", requestId: 7 });
    c.send({ type: "noSuchRequest" });
    c.send({ type: "noSuchRequest", requestId: "8" });
    // A message the daemon refuses: every message it sent for the three before has then arrived.
    c.send({ type: "stopHeadless", requestId: 9, id: 99 });
    await c.message("error", (m) => m.requestId === 9);
    expect(c.messages.filter((m) => m.type !== "ready" && !(m.type === "error" && m.requestId === 9))).toEqual([{ type: "error", requestId: 7, unknown: true, message: `This daemon does not know the request "noSuchRequest".` }]);
  });
});

describe("sessions", () => {
  it("starts a session and streams its output", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 7, workItemId: 1 });
    const started = await c.message("started", (m) => m.requestId === 7);
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === started.session.id && m.data.includes("first")) ? true : undefined));
  });

  it("keeps a session alive when its client leaves, and replays the output the client missed", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await first.message("started");
    await first.until(() => (first.messages.some((m) => m.type === "output" && m.data.includes("first")) ? true : undefined));
    first.socket.close();

    // A wait that measures time on purpose: "second" is printed within it, while no client is connected.
    await new Promise((r) => setTimeout(r, 500));
    const second = await client(url);
    const ready = await second.message("ready");
    expect(ready.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE }]);
    second.send({ type: "attach", id: session.id });
    const replay = await second.message("replay");
    expect(replay.data).toContain("first");
    expect(replay.data).toContain("second");
  });

  it("sends a reconnecting client each line once: what it missed in the replay, the rest live", async () => {
    // Prints forty numbered lines in five bursts of eight, 100 ms apart, so lines are printed between the client's ready and its attach. Each pause starts a `sleep` process, which takes about 45 ms on GitHub's macOS runner, so the lines come in bursts and not one pause each: forty starts there took the case past its five seconds.
    const { url } = await daemonWithWorkItem(paneWork, {
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "i=0; while [ $i -lt 40 ]; do echo line-$i; i=$((i+1)); [ $((i % 8)) -ne 0 ] || sleep 0.1; done; sleep 30"], env: {} }),
    });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await first.message("started");
    first.socket.close();

    const second = await client(url);
    await second.message("ready");
    // A wait that measures time on purpose: the pane prints more of its lines within it, between the second client's `ready` and its attach, so the replay and the live output each hold some.
    await new Promise((r) => setTimeout(r, 150));
    second.send({ type: "attach", id: session.id });
    await second.until(() => (second.messages.some((m) => m.type === "output" && m.data.includes("line-39")) || second.messages.some((m) => m.type === "replay" && m.data.includes("line-39")) ? true : undefined));
    const drawn = second.messages.flatMap((m) => (m.type === "replay" || m.type === "output") && m.id === session.id ? [m.data] : []).join("");
    for (let i = 0; i < 40; i++) expect(drawn.split(`line-${i}\r`).length - 1).toBe(1);
  });

  it("sends a session's output only to the clients that opened or attached it", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    const opener = await client(url);
    await opener.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    opener.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await opener.until(() => (opener.messages.some((m) => m.type === "output" && m.data.includes("first")) ? true : undefined));
    expect(bystander.messages.filter((m) => m.type === "output")).toEqual([]);
  });

  it("sends a client that detached no further output of the session while the other client still receives it, and after its next attach a replay of what was printed meanwhile and the output after it", async () => {
    // The pane answers each line it is sent, so the case decides when it prints.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'while read line; do echo "got-$line."; done'], env: {} }) });
    const stays = await client(url);
    await stays.message("ready");
    stays.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await stays.message("started");
    const leaves = await client(url);
    await leaves.message("ready");
    leaves.send({ type: "attach", id: session.id });
    await leaves.message("replay");
    const printed = (c: { messages: ServerMessage[] }, text: string) => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes(text)) ? true : undefined);
    leaves.send({ type: "input", id: session.id, data: "one\n" });
    for (const each of [stays, leaves]) await each.until(() => printed(each, "got-one."));

    // The daemon handles one client's messages in the order they arrive, so the line is sent after the detach.
    leaves.send({ type: "detach", id: session.id });
    leaves.send({ type: "input", id: session.id, data: "two\n" });
    await stays.until(() => printed(stays, "got-two."));
    // A wait that measures time on purpose: a line sent to the client that detached would have arrived within it.
    await new Promise((r) => setTimeout(r, 200));
    expect(leaves.messages.filter((m) => m.type === "output" && m.data.includes("two"))).toEqual([]);

    leaves.send({ type: "attach", id: session.id });
    const replay = await leaves.message("replay", (m) => m.data.includes("got-one."));
    expect(replay.data).toContain("got-two.");
    leaves.send({ type: "input", id: session.id, data: "three\n" });
    await leaves.until(() => printed(leaves, "got-three."));
  });

  it("forgets a session's kept output at a forget, so the next replay holds only what the session printed afterwards, and changes nothing for an id it does not list", async () => {
    // The pane answers each line it is sent, so the case decides when it prints.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'while read line; do echo "got-$line."; done'], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const printed = (text: string) => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes(text)) ? true : undefined);
    const replays = () => c.messages.filter((m): m is Extract<ServerMessage, { type: "replay" }> => m.type === "replay");
    c.send({ type: "input", id: session.id, data: "one\n" });
    await c.until(() => printed("got-one."));

    // No session has this id, and the one that printed keeps its output.
    c.send({ type: "forget", id: session.id + 1 });
    c.send({ type: "attach", id: session.id });
    expect((await c.until(() => replays()[0])).data).toContain("got-one.");

    c.send({ type: "forget", id: session.id });
    c.send({ type: "input", id: session.id, data: "two\n" });
    await c.until(() => printed("got-two."));
    c.send({ type: "attach", id: session.id });
    const later = await c.until(() => replays()[1]);
    expect(later.data).toContain("got-two.");
    expect(later.data).not.toContain("one");
  });

  it("keeps the modes a session's program set at a forget that asks for them, first in the next replay, and keeps nothing at a forget that does not ask", async () => {
    // The pane asks for pastes in brackets, and then answers each line it is sent.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'printf "\\033[?2004h"; while read line; do echo "got-$line."; done'], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const printed = (text: string) => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes(text)) ? true : undefined);
    const replays = () => c.messages.filter((m): m is Extract<ServerMessage, { type: "replay" }> => m.type === "replay");
    c.send({ type: "input", id: session.id, data: "one\n" });
    await c.until(() => printed("got-one."));

    c.send({ type: "forget", id: session.id, keepModes: true });
    c.send({ type: "input", id: session.id, data: "two\n" });
    await c.until(() => printed("got-two."));
    c.send({ type: "attach", id: session.id });
    const kept = await c.until(() => replays()[0]);
    expect(kept.data.startsWith("\u001b[?2004h")).toBe(true);
    expect(kept.data).toContain("got-two.");
    expect(kept.data).not.toContain("one");

    c.send({ type: "forget", id: session.id });
    c.send({ type: "attach", id: session.id });
    expect((await c.until(() => replays()[1])).data).toBe("");
  });

  it("ends a session's output with the exit line, on a line of its own: sent to the clients that receive the session, and last in a later replay", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "printf last; exit 3"], env: {} }) });
    const opener = await client(url);
    await opener.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    opener.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await opener.message("started");
    await opener.message("exit");
    const sent = opener.messages.flatMap((m) => (m.type === "output" && m.id === session.id ? [m.data] : [])).join("");
    expect(sent).toBe("last\r\n[process exited with code 3]\r\n");
    // The line is the session's output, so a client that does not receive the session is not sent it.
    expect(bystander.messages.filter((m) => m.type === "output")).toEqual([]);
    // It is sent before the `exit` it follows from, so a client draws it before it learns of the end.
    expect(opener.messages.findIndex((m) => m.type === "output" && m.data.includes("[process exited with code 3]"))).toBeLessThan(opener.messages.findIndex((m) => m.type === "exit"));

    const later = await client(url);
    await later.message("ready");
    later.send({ type: "attach", id: session.id });
    expect((await later.message("replay")).data).toBe("last\r\n[process exited with code 3]\r\n");
  });

  it("takes a size sent for a session whose process exited, changes nothing, and goes on answering", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 3"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    // A window that shows an exited pane fits its screen and tells the size, as it does for a live one. The pseudo-terminal is closed by then.
    c.send({ type: "resize", id: session.id, cols: 100, rows: 30 });
    c.send({ type: "attach", id: session.id });
    expect((await c.message("replay")).data).toBe("\r\n[process exited with code 3]\r\n");
  });

  it("tells every client when a session ends, and lists it as ended", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 3"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const exit = await c.message("exit");
    expect(exit).toEqual({ type: "exit", id: session.id, exitCode: 3 });
    const later = await client(url);
    expect((await later.message("ready")).sessions).toEqual([{ id: session.id, kind: "shell", alive: false, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE }]);
  });

  it("gives each session's process the pane's id and the hook socket", async () => {
    const seen: number[] = [];
    const { url } = await daemonWithWorkItem(paneWork, {
      commandFor: (_kind, id) => {
        seen.push(id);
        return { command: "/bin/sh", args: ["-c", 'echo "pane=$OWLERY_PANE_ID"; sleep 30'], env: { OWLERY_PANE_ID: String(id) } };
      },
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    expect(seen).toEqual([session.id]);
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.data.includes(`pane=${session.id}`)) ? true : undefined));
  });
});

describe("agent events", () => {
  it("carries a hook as a neutral event, with no field of the vendor's", async () => {
    const { daemon: d, url } = await daemon();
    const c = await client(url);
    await c.message("ready");
    d.agentEvent(4, "PreToolUse", { tool_name: "Bash", session_id: "s", tool_input: { command: "ls" } });
    const event = await c.message("agent");
    expect(Object.keys(event).sort()).toEqual(["at", "event", "id", "tool", "type"]);
    expect(event).toMatchObject({ type: "agent", id: 4, event: "tool-start", tool: "Bash" });
  });

  it("maps each Claude Code hook Owlery listens to, and drops any other", () => {
    expect(agentEventFor("SessionStart")).toBe("session-start");
    expect(agentEventFor("UserPromptSubmit")).toBe("prompt");
    expect(agentEventFor("PreToolUse")).toBe("tool-start");
    expect(agentEventFor("PostToolUse")).toBe("tool-end");
    expect(agentEventFor("PostToolUseFailure")).toBe("tool-failed");
    expect(agentEventFor("PermissionRequest")).toBe("permission");
    expect(agentEventFor("Notification")).toBe("notification");
    expect(agentEventFor("Stop")).toBe("turn-end");
    expect(agentEventFor("StopFailure")).toBe("turn-failed");
    expect(agentEventFor("StopFailure", { hook_event_name: "StopFailure", agent_id: "a1b2", error: "rate_limit", last_assistant_message: "API Error: Rate limit reached" })).toBeUndefined();
    expect(agentEventFor("SubagentStop")).toBeUndefined();
  });
});

describe("headless sessions", () => {
  type Headless = Extract<ServerMessage, { type: "headless" }>;
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const told = (c: { messages: ServerMessage[] }): HeadlessInfo[] => c.messages.flatMap((m) => (m.type === "headless" ? [m.headless] : []));

  /** A daemon that holds one work item, and the clients connected to it. Where `branch` is given, the work item checks out a branch of that name the repository makes first. */
  async function withWorkItem(options: Partial<DaemonOptions> = {}, clients = 1, branch?: string) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    if (branch !== undefined) git(made.repo, "branch", "--quiet", branch);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => 1234, ...options });
    const connected = [];
    for (let i = 0; i < clients; i++) {
      const c = await client(url);
      await c.message("ready");
      connected.push(c);
    }
    const c = connected[0]!;
    c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title: "Asked in", kind: "shell", cols: 80, rows: 24, ...(branch === undefined ? {} : { branch }) });
    const { workItem } = await c.message("workItemCreated");
    return { daemon: d, url, clients: connected, c, workItem, repo: made.repo };
  }

  /** The branch a case's work item checks out where a framer's session starts in it, and the name of the directory its worktree holds for it. */
  const FRAMED_BRANCH = "framed";
  const FRAMED = "1795922966-framed-work";

  /** Writes into a worktree a records root and the work item's directory, uncommitted, whose `routing.md` names `FRAMED_BRANCH`, so the daemon finds the `frame/` folder a framer's file tools write in, and gives the directory. */
  function framerDirectory(worktree: string): string {
    const directory = join(worktree, ROOT, "threads", FRAMED);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(worktree, ROOT, "README.md"), `${MARKER}\n`);
    writeFileSync(join(directory, "routing.md"), routingText(FRAMED, FRAMED_BRANCH, "2026-11-29"));
    return directory;
  }

  /** A daemon that holds one work item that checks out `FRAMED_BRANCH`, with its directory (`framerDirectory`), so a session of every pair, the framer's among them, starts in it. */
  async function withFramedWorkItem(options: Partial<DaemonOptions> = {}, clients = 1) {
    const held = await withWorkItem(options, clients, FRAMED_BRANCH);
    return { ...held, directory: framerDirectory(held.workItem.worktree) };
  }

  /** A fake adapter that also records what each session was started with, and how many runs were stopped. */
  function watched(inner: RoleAdapter = fakeAdapter()) {
    const seen = { started: [] as Parameters<RoleAdapter["start"]>[0][], stopped: 0 };
    const adapter: RoleAdapter = {
      name: inner.name,
      features: inner.features, notice: inner.notice,
      start: async (options, listener) => {
        seen.started.push(options);
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: () => {
            seen.stopped++;
            return run.stop();
          },
        };
      },
    };
    return { adapter, seen };
  }

  it("starts no session at a message of a client: a client that sends what a window of an earlier build sent to start one is refused as a request the daemon does not know, and the daemon lists no session", async () => {
    const { adapter, seen } = watched();
    const { c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    c.send({ type: "ask", requestId: 1, workItemId: workItem.id, prompt: "Q" });
    c.send({ type: "ask", requestId: 2, workItemId: workItem.id, prompt: "Q", role: PROOFER });
    // A message the daemon refuses: every message it sent for the two before has then arrived.
    c.send({ type: "stopHeadless", requestId: 3, id: 99 });
    await c.message("error", (m) => m.requestId === 3);
    // A wait that measures time on purpose: a message for the two requests before, or a headless session, would have arrived within it.
    await pause(100);
    expect(c.messages.filter((m) => "requestId" in m && (m.requestId === 1 || m.requestId === 2))).toEqual([1, 2].map((requestId) => ({ type: "error", requestId, unknown: true, message: `This daemon does not know the request "ask".` })));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect(seen.started).toEqual([]);
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
  });

  it("runs a session against the fake adapter: every client sees it working, its text as it grows, then finished with the whole answer", async () => {
    const { daemon: d, clients, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ pieces: () => ["A barn ", "owl."] }) }, 2);
    const working = { id: 1, workItemId: workItem.id, prompt: "Which owl?", state: "working", answer: "", error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role: PROOFER, accountId: 0 };
    expect(await d.startRoleSession(workItem.id, "Which owl?", PROOFER)).toEqual(working);
    for (const c of clients) {
      await c.message("headless", (m) => m.headless.state === "finished");
      expect(told(c)).toEqual([working, { ...working, answer: "A barn " }, { ...working, answer: "A barn owl." }, { ...working, state: "finished", answer: "A barn owl." }]);
    }
  });

  it("launches a stage on the person's default that `setStageModel` set, and on its workflow's model where none is set; `ready` and the `stageModels` sent to every client after each change carry the defaults, which `stage-models.json` keeps; a stage or a model the daemon does not take is refused with a sentence and changes nothing (scenario 4)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stage-models-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const adapter = fakeAdapter();
    const { daemon: d, url, clients, c, workItem } = await withWorkItem({ roleAdapter: adapter, runDir, bundleDir: BUNDLE }, 2);
    const shipped = { stages: ROLE_STAGES.map((pair) => ({ pair, personal: null, workflow: "opus" })) };
    expect((await c.message("ready")).stageModels).toEqual(shipped);
    const launched = async (count: number): Promise<unknown> => {
      await c.until(() => (adapter.starts.length >= count ? true : undefined));
      return adapter.starts[count - 1]?.model;
    };
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(1)).toBe("opus");

    c.send({ type: "setStageModel", requestId: 1, stage: "round", model: "sonnet" });
    await c.message("done", (m) => m.requestId === 1);
    const set = { stages: shipped.stages.map((each) => (each.pair.stage === "round" ? { ...each, personal: "sonnet" } : each)) };
    for (const each of clients) expect((await each.message("stageModels")).stageModels).toEqual(set);
    expect(readFileSync(join(runDir, "stage-models.json"), "utf8")).toBe('{"round":"sonnet"}');
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(2)).toBe("sonnet");
    // The default is the round's alone: a fix pass runs on the workflow's model.
    await d.startRoleSession(workItem.id, "Q", { role: "crafter", stage: "fix-pass" });
    expect(await launched(3)).toBe("opus");
    expect((await (await client(url)).message("ready")).stageModels).toEqual(set);

    c.send({ type: "setStageModel", requestId: 2, stage: "gate", model: "opus" });
    c.send({ type: "setStageModel", requestId: 3, stage: "round", model: "gpt" });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe('There is no stage "gate": the stages are frame, build, round, fix-pass, inspection and judgment.');
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe('A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.');
    c.send({ type: "setStageModel", requestId: 4, stage: "round", model: null });
    await c.message("done", (m) => m.requestId === 4);
    // One message for each change, and none for a refusal.
    expect(c.messages.filter((m) => m.type === "stageModels").map((m) => (m.type === "stageModels" ? m.stageModels : null))).toEqual([set, shipped]);
    expect(readFileSync(join(runDir, "stage-models.json"), "utf8")).toBe("{}");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(4)).toBe("opus");
    // Each session's entry of the ledger names the model it was launched on, in the order the sessions ended.
    const ledger = join(runDir, "ledger.jsonl");
    const models = await c.until(() => {
      const lines = existsSync(ledger) ? readFileSync(ledger, "utf8").trim().split("\n") : [];
      return lines.length === 4 ? lines.map((line) => (JSON.parse(line) as { stage: { stage: string }; model: unknown })).map(({ stage, model }) => [stage.stage, model]) : undefined;
    });
    expect(models).toEqual([["round", "opus"], ["round", "sonnet"], ["fix-pass", "opus"], ["round", "opus"]]);
  });

  it("reads no workflow where it is given no bundle: `ready` names no stage's workflow model, and a stage with no default is launched with no model, so the adapter reads its stage's", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    expect((await c.message("ready")).stageModels).toEqual({ stages: ROLE_STAGES.map((pair) => ({ pair, personal: null, workflow: null })) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (adapter.starts.length === 1 ? true : undefined));
    expect("model" in (adapter.starts[0] ?? {})).toBe(false);
    c.send({ type: "setStageModel", requestId: 1, stage: "round", model: "haiku" });
    await c.message("done", (m) => m.requestId === 1);
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (adapter.starts.length === 2 ? true : undefined));
    expect(adapter.starts[1]?.model).toBe("haiku");
  });

  /** Waits until `folder` is gone, five seconds at most, and says whether it is. */
  async function gone(folder: string): Promise<boolean> {
    const end = Date.now() + 5000;
    while (existsSync(folder) && Date.now() < end) await pause(20);
    return !existsSync(folder);
  }

  it("starts the session in the work item's worktree, with the prompt and the role it was given", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Where am I?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    expect(seen.started).toEqual([expect.objectContaining({ prompt: withScratch("Where am I?", seen.started[0]?.scratch ?? ""), cwd: workItem.worktree, role: PROOFER })]);
  });

  it("gives each role's session the places its commands write and are refused, as real paths: a crafter the worktree, the git folder less its hooks and config, and a new scratch folder of its own, a framer, a proofer and an inspector a new scratch folder of their own alone, each under the run folder, named by the session's id, empty and readable by the person alone, and refused the worktree and the repository's git folder, and the orchestrator no place, refused the same two, and every role no file of the run folder to read but its scratch folder (scenarios 1 to 4 of #127, scenario 4 of #310)", async () => {
    // The system's temporary folder is reached through a link on macOS, so the run folder's path is not its real one either.
    const runDir = mkdtempSync(join(tmpdir(), "owlery-scratch-run-"));
    cleanups.push(() => removeFolder(runDir));
    // An earlier daemon's session 1, whose ids counted from 1 as this daemon's do, left its folder, which a session that outlived that daemon may still write.
    mkdirSync(join(runDir, "scratch", "1-before"), { recursive: true });
    writeFileSync(join(runDir, "scratch", "1-before", "clone.txt"), "left");
    // The worktrees are made through a link, so the worktree's path is not its real one, and outside the run folder, as the daemon's are.
    const roots = mkdtempSync(join(tmpdir(), "owlery-scratch-roots-"));
    cleanups.push(() => removeFolder(roots));
    mkdirSync(join(roots, "roots"));
    symlinkSync(join(roots, "roots"), join(roots, "via"));
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    const { daemon: d, c, workItem, repo } = await withFramedWorkItem({ roleAdapter: adapter, runDir, worktreesRoot: join(roots, "via") });
    const worktree = realpathSync(workItem.worktree);
    expect(worktree).not.toBe(workItem.worktree);
    const common = realpathSync(join(repo, ".git"));
    const unread = [realpathSync(runDir)];
    for (const pair of ROLE_STAGES) await d.startRoleSession(workItem.id, "Q", pair);
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    // Keyed by the pair, since the crafter holds two: the build and the fix pass (scenario 5 of #54).
    const byPair = new Map(seen.started.map((started) => [started.role === undefined ? undefined : pairKey(started.role), started]));
    const scratches = join(realpathSync(runDir), "scratch");
    expect(scratches.startsWith(runDir)).toBe(false);
    const framers = byPair.get("framer at frame")?.scratch ?? "";
    const builders = byPair.get("crafter at build")?.scratch ?? "";
    const proofers = byPair.get("proofer at round")?.scratch ?? "";
    const crafters = byPair.get("crafter at fix-pass")?.scratch ?? "";
    const inspectors = byPair.get("inspector at inspection")?.scratch ?? "";
    expect([dirname(framers), dirname(builders), dirname(proofers), dirname(crafters), dirname(inspectors)]).toEqual([scratches, scratches, scratches, scratches, scratches]);
    expect(basename(framers)).toMatch(/^1-[A-Za-z0-9]{6}$/u);
    expect(basename(builders)).toMatch(/^2-[A-Za-z0-9]{6}$/u);
    expect(basename(proofers)).toMatch(/^3-[A-Za-z0-9]{6}$/u);
    expect(basename(crafters)).toMatch(/^4-[A-Za-z0-9]{6}$/u);
    expect(basename(inspectors)).toMatch(/^5-[A-Za-z0-9]{6}$/u);
    expect(byPair.get("framer at frame")).toEqual({ prompt: withScratch("Q", framers), cwd: workItem.worktree, role: { role: "framer", stage: "frame" }, commands: { write: [framers], refuse: [worktree, common], unread }, scratch: framers });
    expect(byPair.get("crafter at build")).toEqual({ prompt: withScratch("Q", builders, "worktree"), cwd: workItem.worktree, role: { role: "crafter", stage: "build" }, commands: { write: [worktree, common, builders], refuse: [join(common, "hooks"), join(common, "config")], unread }, scratch: builders });
    expect(byPair.get("proofer at round")).toEqual({ prompt: withScratch("Q", proofers), cwd: workItem.worktree, role: PROOFER, commands: { write: [proofers], refuse: [worktree, common], unread }, scratch: proofers });
    expect(byPair.get("crafter at fix-pass")).toEqual({ prompt: withScratch("Q", crafters, "worktree"), cwd: workItem.worktree, role: { role: "crafter", stage: "fix-pass" }, commands: { write: [worktree, common, crafters], refuse: [join(common, "hooks"), join(common, "config")], unread }, scratch: crafters });
    expect(byPair.get("inspector at inspection")).toEqual({ prompt: withScratch("Q", inspectors), cwd: workItem.worktree, role: { role: "inspector", stage: "inspection" }, commands: { write: [inspectors], refuse: [worktree, common], unread }, scratch: inspectors });
    expect(byPair.get("orchestrator at judgment")).toEqual({ prompt: "Q", cwd: workItem.worktree, role: { role: "orchestrator", stage: "judgment" }, commands: { write: [], refuse: [worktree, common], unread } });
    // A scratch folder for each session that writes in one, and for none other, each empty; the earlier daemon's is left as it was.
    expect(readdirSync(scratches).sort()).toEqual(["1-before", basename(framers), basename(builders), basename(proofers), basename(crafters), basename(inspectors)].sort());
    expect(readFileSync(join(scratches, "1-before", "clone.txt"), "utf8")).toBe("left");
    for (const folder of [framers, builders, proofers, crafters, inspectors]) {
      expect(readdirSync(folder)).toEqual([]);
      expect(statSync(folder).mode & 0o777).toBe(0o700);
    }
  });

  it("ends the prompt a framer's, a proofer's, a crafter's and an inspector's session give the adapter with one paragraph that names the session's scratch folder, says by the grant's place what goes there, that the system refuses a framer's, a proofer's and an inspector's write to the worktree, that a command binds a Unix socket in that folder alone and runs a test that binds one with `TMPDIR` quoted to it, and that the folder goes once the process has ended; the orchestrator's prompt holds none, and every session lists the prompt it was started with (scenario 7 of #127, scenarios 4 and 5 of #310)", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    // A run folder whose path holds a space, as the daemon's under `Application Support` does, so the `TMPDIR` form quotes the folder.
    const runDir = mkdtempSync(join(tmpdir(), "owlery scratch run-"));
    cleanups.push(() => removeFolder(runDir));
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter, runDir });
    const prompt = "Review it.\n\nThe paths:\n- `a.ts`\n";
    const listed: string[] = [];
    for (const pair of ROLE_STAGES) listed.push((await d.startRoleSession(workItem.id, prompt, pair)).prompt);
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    expect(listed).toEqual(ROLE_STAGES.map(() => prompt));
    const given = new Map(seen.started.map((started) => [started.role === undefined ? undefined : pairKey(started.role), started]));
    for (const role of ["framer at frame", "proofer at round", "inspector at inspection"] as const) {
      const scratch = given.get(role)?.scratch ?? "";
      expect(scratch, role).toContain(" ");
      expect(given.get(role)?.prompt, role).toBe(
        `Review it.\n\nThe paths:\n- \`a.ts\`\n\nYour scratch folder is \`${scratch}\`, made new for this session. Write with your commands only there: put a clone, a probe and what they print in it, since the system refuses a write to the worktree. A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR='${scratch}' <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`,
      );
    }
    // The crafter's two pairs, the build and the fix pass, are given the paragraph of a grant that writes the worktree (scenario 5 of #54).
    for (const role of ["crafter at build", "crafter at fix-pass"] as const) {
      const crafters = given.get(role)?.scratch ?? "";
      expect(given.get(role)?.prompt, role).toBe(
        `Review it.\n\nThe paths:\n- \`a.ts\`\n\nYour scratch folder is \`${crafters}\`, made new for this session. Your commands write there as well as in the worktree and its repository's git folder: put a probe and what it prints in it. A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR='${crafters}' <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`,
      );
    }
    expect(given.get("orchestrator at judgment")?.prompt).toBe(prompt);
  });

  it("removes a session's scratch folder once the session's process has ended: one that finished, one whose result failed, one that exited without a result, one whose start the adapter refused, and one stopped; and makes it under the system's temporary folder where it has no run folder (scenario 4 of #127)", async () => {
    const temporary = realpathSync(tmpdir());
    for (const fail of [undefined, "result", "exit", "start"] as const) {
      const held: boolean[] = [];
      const adapter = fakeAdapter({ ...(fail === undefined ? {} : { fail }), work: () => void held.push(existsSync(adapter.starts.at(-1)?.scratch ?? "")) });
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      await d.startRoleSession(workItem.id, "Q", PROOFER);
      await c.message("headless", (m) => m.headless.state !== "working");
      const scratch = adapter.starts[0]?.scratch ?? "";
      expect(scratch.startsWith(join(temporary, "owlery-scratch-")), String(fail)).toBe(true);
      expect(await gone(scratch), String(fail)).toBe(true);
      // The finished session's work saw its folder.
      if (fail === undefined) expect(held).toEqual([true]);
    }
    const adapter = fakeAdapter({ delayMs: 60_000 });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    const headless = await d.startRoleSession(workItem.id, "Q", { role: "inspector", stage: "inspection" });
    await c.until(() => (adapter.starts.length === 1 ? true : undefined));
    const scratch = adapter.starts[0]?.scratch ?? "";
    expect(existsSync(scratch)).toBe(true);
    c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
    await c.message("headless", (m) => m.headless.state === "failed");
    expect(await gone(scratch)).toBe(true);
  });

  it("starts no role's session where git names no repository's folder for its worktree, and says so: a crafter's commands then have no place to write, and another role's cannot be refused that folder (#127)", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter });
    rmSync(join(workItem.worktree, ".git"));
    for (const pair of ROLE_STAGES) {
      const started = await d.startRoleSession(workItem.id, "Q", pair);
      const { headless } = await c.message("headless", (m) => m.headless.id === started.id && m.headless.state !== "working");
      const bound = pair.role === "crafter" ? "have no place to write" : "cannot be refused the repository's git folder";
      expect([headless.state, headless.error?.startsWith(`git named no repository's folder for the worktree, so the ${pair.role}'s commands ${bound}: `)], pair.role).toEqual(["failed", true]);
    }
    expect(adapter.starts).toEqual([]);
  });

  it("launches a role: the session starts as the pair it is given, every `headless` and a later `ready` carry the pair, and the answer names it", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: adapter }, 2);
    const role = { role: "crafter", stage: "fix-pass" } as const;
    expect(await d.startRoleSession(workItem.id, "Which owl?", role)).toEqual({ id: 1, workItemId: workItem.id, prompt: "Which owl?", state: "working", answer: "", error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role, accountId: 0 });
    for (const c of clients) {
      const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
      expect(headless.answer).toBe(`As the crafter at the stage fix-pass, you asked: "${withScratch("Which owl?", seen.started[0]?.scratch ?? "", "worktree")}"`);
      expect(told(c).map((h) => h.role)).toEqual([role, role, role]);
    }
    expect(seen.started).toEqual([expect.objectContaining({ prompt: withScratch("Which owl?", seen.started[0]?.scratch ?? "", "worktree"), cwd: workItem.worktree, role })]);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.role)).toEqual([role]);
  });

  it("launches each pair the protocol lists", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter });
    expect(ROLE_STAGES).toEqual([
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "proofer", stage: "round" },
      { role: "crafter", stage: "fix-pass" },
      { role: "inspector", stage: "inspection" },
      { role: "orchestrator", stage: "judgment" },
    ]);
    for (const pair of ROLE_STAGES) expect((await d.startRoleSession(workItem.id, "Q", pair)).role).toEqual(pair);
    // Each run starts once git has named the repository's folder its commands write in or are refused, so the runs start in no set order.
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    expect(seen.started.map((started) => started.role)).toEqual(expect.arrayContaining([...ROLE_STAGES]));
  });

  it("holds a role session to its limit and to a client's stop as any other", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 150 });
    const role = { role: "inspector", stage: "inspection" } as const;
    await d.startRoleSession(workItem.id, "Q", role);
    const limited = (await c.message("headless", (m) => m.headless.id === 1 && m.headless.state === "failed")).headless;
    expect([limited.stopped, limited.error, limited.role]).toEqual(["limit", "the session reached its time limit and was stopped", role]);
    const headless = await d.startRoleSession(workItem.id, "Q", role);
    c.send({ type: "stopHeadless", requestId: 3, id: headless.id });
    const stopped = (await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless;
    expect([stopped.stopped, stopped.role]).toEqual(["request", role]);
    // The stop can arrive while git still names the repository's folder the inspector's commands are refused, before the run has started; the run is stopped once it starts.
    await vi.waitFor(() => expect(seen.stopped).toBe(2), { timeout: 5000, interval: 50 });
  });

  it("carries the usage the adapter reports, takes the result's text as the whole answer, and nothing after it", async () => {
    const usage: Usage = { costUsd: 0.25, converted: false, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: null, cacheWriteTokens: 0, costUsd: 0.25 }] };
    const roleAdapter: RoleAdapter = {
      name: "priced",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: (_options, listener) => {
        setTimeout(() => {
          listener({ type: "text", text: "Let me look. " });
          listener({ type: "text", text: "An owl." });
          listener({ type: "result", text: "An owl.", isError: false, usage });
          listener({ type: "text", text: " And more." });
          listener({ type: "exit", exitCode: 0, errorOutput: "" });
        }, 0);
        return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    expect(headless).toMatchObject({ answer: "An owl.", usage, error: null });
    // A wait that measures time on purpose: the result closes the answer, and the text that arrives after it, within this wait, changes nothing.
    await pause(100);
    expect(told(c).map((h) => h.answer)).toEqual(["", "Let me look. ", "Let me look. An owl.", "An owl."]);
  });

  it("keeps the id and the model a session's adapter reports on its own record of the session, sends the id in the ledger's entry of the session alone, and the model in no message: not with the session, not in the ledger, and not in the lists of a client that connects later", async () => {
    const { daemon: d, url, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ session: () => ({ id: "s-kept-7f3", model: "owl-judge-9" }) }) });
    await d.startRoleSession(workItem.id, "Q", { role: "inspector", stage: "inspection" });
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    // No message carries the model the adapter reported, so the case reads the daemon's own record: the inspection's stage writes both values into the verdict block.
    const kept = (d as unknown as { headless: Map<number, { named: { id: string; model: string | null } | null }> }).headless.get(headless.id)?.named;
    expect(kept).toEqual({ id: "s-kept-7f3", model: "owl-judge-9" });
    const late = await client(url);
    expect((await late.message("ready")).headless.map((each) => each.id)).toEqual([headless.id]);
    const sent = JSON.stringify([...c.messages, ...late.messages]);
    for (const word of ["s-kept-7f3", "owl-judge-9"]) expect(sent, word).not.toContain(word);
    c.send({ type: "readLedger", requestId: 2, workItemId: workItem.id });
    const ledger = await c.message("ledger");
    expect(ledger.entries.map(({ session }) => session)).toEqual(["s-kept-7f3"]);
    expect(JSON.stringify(ledger)).not.toContain("owl-judge-9");
  });

  it("says a session failed, with the adapter's message, where the adapter does not start", async () => {
    const { daemon: d, clients, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "start" }) }, 2);
    expect((await d.startRoleSession(workItem.id, "Q", PROOFER)).state).toBe("working");
    for (const c of clients) {
      const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
      expect(headless).toMatchObject({ id: 1, state: "failed", answer: "", error: "the fake adapter was told not to start", usage: null });
    }
  });

  it("says a session failed, with the result's text, where the result is an error", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "result" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect(headless).toMatchObject({ state: "failed", answer: "", error: "the fake adapter was told to fail" });
    // A wait that measures time on purpose: the exit that follows the result changes nothing, and a message that told it would have arrived within it.
    await pause(100);
    expect(told(c).map((h) => h.state)).toEqual(["working", "failed"]);
  });

  it("says a session failed, with the exit code, where the process exits without a result", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "exit" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect(headless).toMatchObject({ state: "failed", answer: "", error: "the session exited with code 1 and gave no result" });
  });

  it("tells nobody of the exit that follows a result", async () => {
    const { daemon: d, c, workItem } = await withWorkItem();
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    // A wait that measures time on purpose: a state told after `finished` would have arrived within it.
    await pause(100);
    expect(told(c).map((h) => h.state)).toEqual(["working", "working", "finished"]);
  });

  it("lists a finished session, with its answer, to a client that connects later", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Remembered?", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    c.socket.close();
    const later = await client(url);
    expect((await later.message("ready")).headless).toEqual([headless]);
    expect(headless).toEqual({ id: 1, workItemId: workItem.id, prompt: "Remembered?", state: "finished", answer: proofersAnswer(withScratch("Remembered?", adapter.starts[0]?.scratch ?? "")), error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role: PROOFER, accountId: 0 });
  });

  it("lists no headless session where none was started, and counts them apart from the panes", async () => {
    const { daemon: d, c, url, workItem } = await withWorkItem();
    // The work item's pane already holds the pane id 1.
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
    expect((await d.startRoleSession(workItem.id, "One", PROOFER)).id).toBe(1);
    expect((await d.startRoleSession(workItem.id, "Two", PROOFER)).id).toBe(2);
    await c.message("headless", (m) => m.headless.id === 2 && m.headless.state === "finished");
    expect((await (await client(url)).message("ready")).headless.map((h) => [h.id, h.prompt, h.state])).toEqual([[1, "One", "finished"], [2, "Two", "finished"]]);
  });

  it("carries only the fields the protocol names, the adapter's name not among them, and a usage only with its mark", async () => {
    const usage: Usage = { costUsd: 0.5, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: 0.5 }] };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ usage: () => usage }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const changed = await c.message("headless", (m) => m.headless.state === "finished");
    const ready = await (await client(url)).message("ready");
    const fields = ["accountId", "answer", "error", "errorOutput", "id", "prompt", "role", "startedAt", "state", "stopped", "usage", "workItemId"];
    expect(Object.keys(changed).sort()).toEqual(["headless", "type"]);
    for (const info of [...told(c), ready.headless[0]!]) expect(Object.keys(info).sort()).toEqual(fields);
    // The cost travels with whether it is a value converted at API prices, and nothing else of the agent's travels beside it.
    for (const info of [changed.headless, ready.headless[0]!]) {
      expect(info.usage).toEqual(usage);
      expect(Object.keys(info.usage!).sort()).toEqual(["converted", "costUsd", "models"]);
      expect(Object.keys(info.usage!.models[0]!).sort()).toEqual(["cacheReadTokens", "cacheWriteTokens", "costUsd", "inputTokens", "model", "outputTokens"]);
    }
    expect(JSON.stringify([changed, ...told(c), ready.headless])).not.toContain("fake");
  });

  it("refuses a session it cannot start with a sentence, and starts nothing", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    await expect(d.startRoleSession(42, "Q", PROOFER)).rejects.toThrow("no work item 42");
    await expect(d.startRoleSession(workItem.id, " \n", PROOFER)).rejects.toThrow("asking needs a work item and a prompt");
    await expect(d.startRoleSession(workItem.id, "Q", PROOFER, 9)).rejects.toThrow("No account 9 is kept.");
    rmSync(workItem.worktree, { recursive: true, force: true });
    await expect(d.startRoleSession(workItem.id, "Q", PROOFER)).rejects.toThrow(`the folder of work item ${workItem.id} is gone: ${workItem.worktree}`);
    expect(seen.started).toEqual([]);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
  });

  it("stops every run still going when the daemon closes, and none of them again at its limit", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 5000 }));
    const { daemon: d, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 300 });
    await d.startRoleSession(workItem.id, "One", PROOFER);
    await d.startRoleSession(workItem.id, "Two", PROOFER);
    // Each run starts once git has named the repository's folder the proofer's commands are refused.
    await vi.waitFor(() => expect(seen.started).toHaveLength(2), { timeout: 5000, interval: 50 });
    expect(seen.stopped).toBe(0);
    await d.close();
    expect(seen.stopped).toBe(2);
    // A wait that measures time on purpose: a stop after the close would have come within it.
    await pause(400);
    expect(seen.stopped).toBe(2);
  });

  it("waits at its close until each run it stopped has ended", async () => {
    const inner = fakeAdapter({ delayMs: 60_000 });
    let ended = 0;
    // The run's process takes a moment to end after its stop.
    const roleAdapter: RoleAdapter = {
      name: inner.name,
      features: inner.features, notice: inner.notice,
      start: async (options, listener) => {
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: async () => {
            await run.stop();
            await pause(300);
            ended++;
          },
        };
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and the close waits only for a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    await d.close();
    expect(ended).toBe(1);
  });

  it("stops a run whose adapter was asked to start before the daemon closed and starts only after it", async () => {
    const inner = fakeAdapter({ delayMs: 5000 });
    let asked = 0;
    let stopped = 0;
    const roleAdapter: RoleAdapter = {
      name: "slow",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        asked++;
        // A wait that measures time on purpose: the stand-in's run starts a moment after it is asked for, once the daemon has closed.
        await pause(150);
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: () => {
            stopped++;
            return run.stop();
          },
        };
      },
    };
    const { daemon: d, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    // The adapter is asked once git has named the repository's folder the proofer's commands are refused and the head the run starts on.
    await vi.waitFor(() => expect(asked).toBe(1), { timeout: 5000, interval: 20 });
    await d.close();
    expect(stopped).toBe(0);
    // The run starts once the adapter's own wait has passed.
    await vi.waitFor(() => expect(stopped).toBe(1), { timeout: 5000, interval: 50 });
  });

  /**
   * A daemon of a work item on its own branch, whose git runs through the
   * suite's stand-ins: `noted` gives each git run's arguments, and the git
   * that `when` names in the work item's worktree waits until `release`.
   */
  async function heldInWorktree(when: string, options: Partial<DaemonOptions> = {}) {
    const started = await withWorkItem(options, 1, "held");
    const base = mkdtempSync(join(tmpdir(), "owlery-held-"));
    cleanups.push(() => rmSync(base, { recursive: true, force: true }));
    const noted = watchedGit(base);
    const held = heldGit(base, `[ "$(pwd -P)" = '${realpathSync.native(started.workItem.worktree)}' ] && ${when}`);
    return { ...started, noted, held };
  }

  it("starts nothing more for a session whose commands git was still reading when the daemon closed: no git reads the head the run would start on, and the adapter is never asked (#513)", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, workItem, noted, held } = await heldInWorktree('[ "$1" = rev-parse ] && [ "$3" = --git-common-dir ]', { roleAdapter: adapter });
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await vi.waitFor(() => expect(held.waiting()).toBe(true), { timeout: 5000, interval: 20 });
    const closing = d.close();
    held.release();
    await closing;
    // A wait that measures time on purpose: a git or a start after the close would have come within it.
    await pause(400);
    expect(noted.noted().filter((line) => line.startsWith("rev-parse --verify HEAD^{commit}"))).toEqual([]);
    expect(seen.started).toEqual([]);
    // The close entered the session still working, and the start it ended changes no session's state after it.
    expect((d as unknown as { headless: Map<number, { info: HeadlessInfo }> }).headless.get(headless.id)?.info.state).toBe("working");
  });

  it("asks the adapter for no run where the daemon closed while git read the head the run would start on (#513)", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, workItem, held } = await heldInWorktree('[ "$1" = rev-parse ] && [ "$2" = --verify ] && [ "$3" = "HEAD^{commit}" ]', { roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await vi.waitFor(() => expect(held.waiting()).toBe(true), { timeout: 5000, interval: 20 });
    const closing = d.close();
    held.release();
    await closing;
    // A wait that measures time on purpose: a start after the close would have come within it.
    await pause(400);
    expect(seen.started).toEqual([]);
  });

  /** An adapter that answers the prompt "Quick?" at once and any other after a minute, and counts the runs it stopped. */
  function quickOrSlow() {
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    return watched({ name: "fake", features: ["role-tools", "permission-requests"], notice: quick.notice, start: (options, listener) => (startedWith(options) === "Quick?" ? quick : slow).start(options, listener) });
  }

  it("carries what the agent's process printed on its error stream: every client sees the failed session with it, and `ready` lists it so", async () => {
    const printed = "error: unknown option '--no-such-option'\n";
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "exit", errorOutput: printed }) }, 2);
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    const failed = { ...headless, state: "failed", error: "the session exited with code 1 and gave no result", errorOutput: printed };
    for (const c of clients) expect((await c.message("headless", (m) => m.headless.state === "failed")).headless).toEqual(failed);
    expect((await (await client(url)).message("ready")).headless).toEqual([failed]);
  });

  it("writes into a session that ended the error output its exit carries, and tells every client only where it changed", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "result", errorOutput: "a trace" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.errorOutput === "a trace");
    expect(told(c).map((h) => [h.state, h.error, h.errorOutput])).toEqual([
      ["working", null, ""],
      ["failed", "the fake adapter was told to fail", ""],
      ["failed", "the fake adapter was told to fail", "a trace"],
    ]);
  });

  it("stops a session still working at its limit: it fails with the limit's error and says the limit stopped it, its run is stopped, and the daemon may then go idle", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    let idle = 0;
    // The pane ends at once, so only the headless session can keep the daemon.
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 200, idleExitMs: 100, onIdle: () => idle++, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    const failed = (await c.message("headless", (m) => m.headless.state === "failed")).headless;
    expect(failed).toEqual({ ...headless, state: "failed", error: "the session reached its time limit and was stopped", stopped: "limit" });
    // The limit can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (seen.stopped === 1 ? true : undefined));
    c.socket.close();
    await c.until(() => (idle === 1 ? true : undefined));
    // Where the options name no limit, a session works an hour at most.
    expect(HEADLESS_LIMIT_MS).toBe(60 * 60_000);
  });

  it("stops at its limit a session whose adapter is still starting, once it has started, and leaves alone a session that ended before its limit", async () => {
    const inner = quickOrSlow();
    let stopped = 0;
    // The prompt "Slow to start?" waits for its adapter for 400 ms, past the limit.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) === "Slow to start?") await pause(400);
        const run = await inner.adapter.start(options, listener);
        return {
          ...run,
          stop: () => {
            stopped++;
            return run.stop();
          },
        };
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter, headlessLimitMs: 200 });
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const quick = (await c.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Slow to start?", PROOFER);
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toMatchObject({ stopped: "limit" });
    expect(stopped).toBe(0);
    await c.until(() => (stopped === 1 ? true : undefined));
    // A wait that measures time on purpose: a second stop would have come within it.
    await pause(300);
    expect(stopped).toBe(1);
    expect(told(c).filter((h) => h.id === quick.id).map((h) => h.state)).toEqual(["working", "working", "finished"]);
  });

  it("stops a working session at a client's request: it answers `done`, and every client sees the session failed with the request's error and saying a request stopped it; a session that ended is left as it is, and an id it does not list is refused", async () => {
    const { adapter, seen } = quickOrSlow();
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: adapter }, 2);
    const [one, two] = clients as [(typeof clients)[0], (typeof clients)[0]];
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const finished = (await one.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    one.send({ type: "stopHeadless", requestId: 3, id: headless.id });
    expect(await one.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    const failed = { ...headless, state: "failed", error: "the session was stopped at a request before it finished", stopped: "request" };
    for (const c of [one, two]) expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toEqual(failed);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await one.until(() => (seen.stopped === 1 ? true : undefined));
    const before = one.messages.length;
    one.send({ type: "stopHeadless", requestId: 4, id: finished.id });
    one.send({ type: "stopHeadless", requestId: 5, id: headless.id });
    await one.message("done", (m) => m.requestId === 5);
    one.send({ type: "stopHeadless", requestId: 6, id: 99 });
    expect(await one.message("error", (m) => m.requestId === 6)).toEqual({ type: "error", requestId: 6, message: "no headless session 99" });
    // A wait that measures time on purpose: a message for the requests before would have arrived within it, and a second stop would have come.
    await pause(100);
    expect(one.messages.slice(before).map((m) => m.type)).toEqual(["done", "done", "error"]);
    expect(seen.stopped).toBe(1);
    expect((await (await client(url)).message("ready")).headless).toEqual([finished, failed]);
  });

  it("keeps the sessions that ended last, as many as it is told, and every one still working: the one that ended first leaves the list, and every client is told", async () => {
    const quick = fakeAdapter();
    let finishSlow: (() => void) | undefined;
    // The prompt "Slow?" ends when the case says so, and any other at once.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) !== "Slow?") return quick.start(options, listener);
        finishSlow = () => {
          listener({ type: "result", text: "slow", isError: false, usage: null });
          listener({ type: "exit", exitCode: 0, errorOutput: "" });
        };
        return { stop: () => Promise.resolve(), answer: () => {} };
      },
    };
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 2 }, 2);
    const [one, two] = clients as [(typeof clients)[0], (typeof clients)[0]];
    const dropped = (c: { messages: ServerMessage[] }) => c.messages.flatMap((m) => (m.type === "headlessDropped" ? [m.id] : []));
    const start = async (prompt: string) => (await d.startRoleSession(workItem.id, prompt, PROOFER)).id;
    const finishedOne = (id: number) => one.message("headless", (m) => m.headless.id === id && m.headless.state === "finished");
    const slow = await start("Slow?");
    for (const prompt of ["A", "B"]) await finishedOne(await start(prompt));
    // A wait that measures time on purpose: a session dropped for the bound would have been told within it.
    await pause(50);
    expect(dropped(one)).toEqual([]);
    const fourth = await start("C");
    await finishedOne(fourth);
    for (const c of [one, two]) await c.until(() => (dropped(c).length === 1 ? true : undefined));
    // The session that started first ends last, so the second session ended first and leaves first, and the first is kept. Its run starts once git has named the repository's folder the proofer's commands are refused, which the sessions started after it do not wait for.
    (await one.until(() => finishSlow))();
    for (const c of [one, two]) await c.until(() => (dropped(c).length === 2 ? true : undefined));
    expect([dropped(one), dropped(two)]).toEqual([[2, 3], [2, 3]]);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.id)).toEqual([slow, fourth]);
    // Where the options name no number, the daemon keeps fifty.
    expect(HEADLESS_KEPT).toBe(50);
  });

  it("counts toward the bound no session that left the list with its work item", async () => {
    const { daemon: d, c, url, workItem } = await withWorkItem({ keptHeadless: 1, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    // The pane ends at once, so the removal names no running session.
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [workItem.id], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    const other = temporaryRepository();
    cleanups.push(other.remove);
    c.send({ type: "createWorkItem", requestId: 3, repo: other.repo, title: "Asked next", kind: "shell", cols: 80, rows: 24 });
    const next = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    const headless = await d.startRoleSession(next.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    // A wait that measures time on purpose: a `headlessDropped` would have arrived within it.
    await pause(100);
    expect(c.messages.some((m) => m.type === "headlessDropped")).toBe(false);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.id)).toEqual([headless.id]);
  });

  it("changes nothing at an exit that arrives for a session it no longer lists", async () => {
    const quick = fakeAdapter();
    let exitFirst = (): void => {};
    // The first session gives its result at once, and its process exits, printing on its error stream, only when the case says so.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) !== "First?") return quick.start(options, listener);
        setTimeout(() => listener({ type: "result", text: "first", isError: false, usage: null }), 0);
        exitFirst = () => listener({ type: "exit", exitCode: 0, errorOutput: "late" });
        return { stop: () => Promise.resolve(), answer: () => {} };
      },
    };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 1 });
    await d.startRoleSession(workItem.id, "First?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    await d.startRoleSession(workItem.id, "Second?", PROOFER);
    await c.message("headlessDropped");
    const before = c.messages.length;
    exitFirst();
    // A wait that measures time on purpose: a message for the dropped session's late exit would have arrived within it.
    await pause(100);
    expect(c.messages.slice(before)).toEqual([]);
    expect((await (await client(url)).message("ready")).headless.map((h) => [h.id, h.errorOutput])).toEqual([[2, ""]]);
  });

  it("changes nothing at a start that fails after its session ended: a session a stop ended keeps what ended it, and one that left the list is told to nobody and counts toward the bound no more", async () => {
    const quick = fakeAdapter();
    const rejects: (() => void)[] = [];
    // A start for the prompt "Slow?" fails only when the case says so, and any other prompt is answered at once.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: (options, listener) =>
        startedWith(options) !== "Slow?" ? quick.start(options, listener) : new Promise((_, reject) => rejects.push(() => reject(new Error("the login shell found no CLI")))),
    };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 1 });
    const start = async (prompt: string) => (await d.startRoleSession(workItem.id, prompt, PROOFER)).id;
    const stop = async (requestId: number, id: number) => {
      c.send({ type: "stopHeadless", requestId, id });
      await c.message("done", (m) => m.requestId === requestId);
    };
    const listed = async () => (await (await client(url)).message("ready")).headless.map((h) => [h.id, h.error, h.stopped]);
    // What the daemon told of headless sessions after the client's `before`th message. The work item's pane prints meanwhile.
    const toldSince = (before: number) => c.messages.slice(before).filter((m) => m.type === "headless" || m.type === "headlessDropped");
    // The adapter is called once git has named the repository's folder the proofer's commands are refused, after the session is listed, so the case waits for each call before its stop: the stop then falls while the adapter's start is under way.
    const called = (count: number) => c.until(() => (rejects.length === count ? true : undefined));
    // A session stopped while its adapter starts, and still listed.
    const first = await start("Slow?");
    await called(1);
    await stop(2, first);
    let before = c.messages.length;
    rejects[0]!();
    // A wait that measures time on purpose: a message for the run that started once its session was stopped would have arrived within it.
    await pause(100);
    expect(toldSince(before)).toEqual([]);
    expect(await listed()).toEqual([[first, "the session was stopped at a request before it finished", "request"]]);
    // A session stopped while its adapter starts, then dropped by the bound once a later session ended.
    const second = await start("Slow?");
    await called(2);
    await stop(4, second);
    const third = await start("Quick?");
    await c.message("headless", (m) => m.headless.id === third && m.headless.state === "finished");
    await c.message("headlessDropped", (m) => m.id === second);
    before = c.messages.length;
    rejects[1]!();
    // A wait that measures time on purpose: a message for the run that started once its session was dropped would have arrived within it.
    await pause(100);
    expect(toldSince(before)).toEqual([]);
    expect((await listed()).map(([id]) => id)).toEqual([third]);
  });

  describe("the ledger", () => {
    type Client = Awaited<ReturnType<typeof client>>;
    const USAGE: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 40, costUsd: 0.25 }] };
    const ENTRY_FIELDS = ["account", "branch", "chain", "endedAt", "given", "head", "model", "repo", "session", "stage", "startedAt", "state", "stopped", "usage", "workItemId"];
    const INSPECTOR = { role: "inspector", stage: "inspection" } as const;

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

    it("keeps one entry for each session that ends: its work item, its repository and branch, its stage, no chain's stage, since no chain started it, its two times, how it ended, the usage its result reported, the head its worktree named as its run started and its session's own id, and nothing given where the daemon loaded no workflow", async () => {
      let clock = 1000;
      // The clock moves on while each turn runs, so a session's end is read after its start.
      // A proofer's and an inspector's prompt reach the adapter with the paragraph that names the scratch folder after them.
      const usage = (prompt: string): Usage => {
        clock += 500;
        return prompt.startsWith("Which owl?\n") ? USAGE : { ...USAGE, costUsd: 0.5 };
      };
      const { daemon: d, c, workItem } = await withWorkItem({ now: () => clock, roleAdapter: fakeAdapter({ usage }) });
      clock = 1500;
      await ended(d, c, workItem.id, "Which owl?");
      clock = 3000;
      await ended(d, c, workItem.id, "And you?", INSPECTOR);
      const answer = await ledgerOf(c, workItem.id);
      const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
      const kept = { workItemId: workItem.id, repo: workItem.repo, branch: workItem.branch, state: "finished", stopped: null, account: { id: 0, name: "System default" }, model: null, head, given: null };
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

    it("names in each entry the agent's definition and the documents its stage of the bundle's workflow gave the launch, the session's own id as its agent named it, and the head of a worktree that moved on between two sessions (scenario 1)", async () => {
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
      const kept = { workItemId: 1, repo: workItem.repo, branch: workItem.branch, stage: PROOFER, chain: null, startedAt: 1234, endedAt: 1234, state: "finished", stopped: null, usage: USAGE, account: { id: 0, name: "System default" }, model: null, head: git(workItem.worktree, "rev-parse", "HEAD").trim(), session: "fake-1", given: null };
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

    it("enters a session its limit stopped with no usage", async () => {
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ delayMs: 60_000, usage: () => USAGE }), headlessLimitMs: 150 });
      expect((await ended(d, c, workItem.id, "Q")).stopped).toBe("limit");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, state: "failed", stopped: "limit", usage: null }], unread: 0 });
    });

    it("enters a session a request stopped with no usage", async () => {
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ delayMs: 60_000, usage: () => USAGE }) });
      const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      await c.message("headless", (m) => m.headless.state === "failed");
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ entries: [{ stage: PROOFER, state: "failed", stopped: "request", usage: null }], unread: 0 });
    });

    it("enters each session still working when the daemon closes, once, as stopped by the daemon with no usage, though its run's exit follows the stop", async () => {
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

    it("keeps a deleted work item's entries in its file, and answers a read of the deleted work item with an error", async () => {
      const runDir = runFolder();
      const { daemon: d, c, workItem } = await withWorkItem({ runDir });
      const { session } = await c.message("workItemCreated");
      await ended(d, c, workItem.id, "Q");
      const written = readFileSync(join(runDir, "ledger.jsonl"), "utf8");
      expect(written.split("\n").map((line) => (line === "" ? line : (JSON.parse(line) as { workItemId: number }).workItemId))).toEqual([workItem.id, ""]);
      c.send({ type: "readLoss", requestId: 2, id: workItem.id });
      const { loss } = await c.message("workItemLoss", (m) => m.requestId === 2);
      c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
      await c.message("done", (m) => m.requestId === 3);
      expect(readFileSync(join(runDir, "ledger.jsonl"), "utf8")).toBe(written);
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ type: "error", message: `no work item ${workItem.id}` });
    });

    it("answers a read of an archived work item as of any other, and a read of an id it lists no work item under with an error", async () => {
      const { daemon: d, c, workItem } = await withWorkItem();
      const { session } = await c.message("workItemCreated");
      await ended(d, c, workItem.id, "Q");
      const { entries } = (await ledgerOf(c, workItem.id)) as Extract<ServerMessage, { type: "ledger" }>;
      expect(entries).toHaveLength(1);
      c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes: [session.id], headless: [] } });
      await c.message("done", (m) => m.requestId === 2);
      expect(await ledgerOf(c, workItem.id)).toMatchObject({ type: "ledger", workItemId: workItem.id, entries, unread: 0 });
      expect(await ledgerOf(c, 42)).toMatchObject({ type: "error", message: "no work item 42" });
      expect(await ledgerOf(c, String(workItem.id))).toMatchObject({ type: "error", message: `no work item ${workItem.id}` });
    });
  });

  describe("the record a stage left", () => {
    let nextRequest = 2000;
    /** What a client is answered to a `readRecordFile` of the path in the work item's directory: the text and whether it is cut, or the error's sentence. */
    async function recordOf(c: Awaited<ReturnType<typeof client>>, workItemId: unknown, path: unknown): Promise<unknown> {
      const requestId = nextRequest++;
      c.send({ type: "readRecordFile", requestId, workItemId, path } as unknown as Parameters<typeof c.send>[0]);
      type Answer = Extract<ServerMessage, { type: "recordFile" | "error" }>;
      const answer = await c.until(() => c.messages.find((m): m is Answer => (m.type === "recordFile" || m.type === "error") && m.requestId === requestId));
      return answer.type === "recordFile" ? { workItemId: answer.workItemId, path: answer.path, text: answer.text, cut: answer.cut } : answer.message;
    }

    it("answers a `readRecordFile` with the text the branch's head commit holds at the path in the work item's directory, and not the worktree's, cut at the bound the gate's output is cut at with whether it was cut, and refuses a path outside the directory, one with a `..` part, one the head holds no file at, and a work item it lists none under or whose worktree holds no directory of its own (scenario 4)", async () => {
      const { c, workItem, directory } = await withFramedWorkItem({ gateOutputChars: 40 });
      const long = `${"A round record of more than forty characters.".padEnd(60, ".")}\n`;
      mkdirSync(join(directory, "frame"), { recursive: true });
      writeFileSync(join(directory, "frame", "design.md"), "The design.\n");
      mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
      writeFileSync(join(directory, "trail", "rounds", "round-1.md"), long);
      git(workItem.worktree, "add", "-A");
      git(workItem.worktree, "commit", "--quiet", "-m", "chore: record the frame and round 1");
      const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
      // What the worktree holds and no commit does says nothing.
      writeFileSync(join(directory, "frame", "design.md"), "The design, edited and not committed.\n");
      writeFileSync(join(directory, "frame", "plan.md"), "The plan, not committed.\n");
      expect(await recordOf(c, workItem.id, "frame/design.md")).toEqual({ workItemId: workItem.id, path: "frame/design.md", text: "The design.\n", cut: false });
      expect(await recordOf(c, workItem.id, "trail/rounds/round-1.md")).toEqual({ workItemId: workItem.id, path: "trail/rounds/round-1.md", text: long.slice(0, 40), cut: true });
      const noFile = (path: string) => `The head \`${head.slice(0, 7)}\` holds no file at \`${path}\` in the work item's directory.`;
      expect(await recordOf(c, workItem.id, "frame/plan.md")).toBe(noFile("frame/plan.md"));
      // A folder is no file.
      expect(await recordOf(c, workItem.id, "frame")).toBe(noFile("frame"));
      const outside = (path: string) => `Owlery reads a record only inside the work item's directory, and \`${path}\` is not inside it.`;
      for (const path of ["../../../README.md", "frame/../routing.md", "/etc/passwd", ""]) expect(await recordOf(c, workItem.id, path), path).toBe(outside(path));
      expect(await recordOf(c, workItem.id, 7)).toBe(outside("7"));
      expect(await recordOf(c, 42, "frame/design.md")).toBe("no work item 42");
      // A work item whose worktree holds no directory of its own.
      const bare = await withWorkItem();
      expect(await recordOf(bare.c, bare.workItem.id, "frame/design.md")).toBe(`The worktree of work item ${String(bare.workItem.id)} holds no directory of its own, so it holds no record.`);
    });

    it("reads no record's text for a `readRecordFile` whose head git was still reading when the daemon closed (#513)", async () => {
      const { daemon: d, c, workItem } = await withFramedWorkItem();
      const base = mkdtempSync(join(tmpdir(), "owlery-held-"));
      cleanups.push(() => rmSync(base, { recursive: true, force: true }));
      const noted = watchedGit(base);
      const held = heldGit(base, `[ "$1" = rev-parse ] && [ "$4" = refs/heads/${FRAMED_BRANCH} ]`);
      c.send({ type: "readRecordFile", requestId: nextRequest++, workItemId: workItem.id, path: "frame/design.md" });
      await vi.waitFor(() => expect(held.waiting()).toBe(true), { timeout: 5000, interval: 20 });
      const closing = d.close();
      held.release();
      await closing;
      // A wait that measures time on purpose: a git the read started after the close would have run within it.
      await pause(400);
      expect(noted.noted().filter((line) => line.startsWith("cat-file blob"))).toEqual([]);
    });
  });

  describe("permission requests", () => {
    type Client = Awaited<ReturnType<typeof client>>;
    const SHELL: FakeAsk = { tool: "Bash", action: "run", path: null, text: "printf x >> README.md" };
    const CRAFTER = { role: "crafter", stage: "fix-pass" } as const;
    /** A fake adapter whose sessions raise the requests the case sets afterwards, once it knows its work item's folder. */
    function asking(options: Parameters<typeof fakeAdapter>[0] = {}) {
      const held = { asks: [] as FakeAsk[] };
      return { held, adapter: fakeAdapter({ ...options, asks: () => held.asks }) };
    }
    /** Starts one session of `role` and gives the lines its answer holds once it finished: what the daemon answered each request with, then the fake's own text. */
    async function answersOf(d: Daemon, c: Client, workItemId: number, role: RoleStage): Promise<string[]> {
      const headless = await d.startRoleSession(workItemId, "Q", role);
      const finished = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
      // The fake's own text quotes the prompt, which runs over several lines where the daemon named a scratch folder in it.
      const { answer } = finished.headless;
      return answer.slice(0, answer.indexOf(`As the ${role.role} at the stage ${role.stage}, you asked: "`)).split("\n").slice(0, -1);
    }
    const OUTSIDE = (role: string, path: string) => `Owlery lets the ${role} write only inside the work item's worktree, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
    const NO_WRITE = (role: string) => `Owlery gives the ${role} no call that writes a file. Do not work around it: say in your report which step needed the write.`;
    const NO_COMMAND = (role: string) => `Owlery gives the ${role} no command that asks for permission. Do not work around it: say in your report which step needed the command.`;
    const NO_CALL = (role: string) => `Owlery's rule for the ${role} does not allow this call. Do not work around it: say in your report which step needed it.`;

    it("answers a crafter's request by its grant: a write inside the worktree and a command are allowed, and a write anywhere else and every other call are refused with the reason", async () => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
      const outside = join(worktree, "..", "..", "outside");
      mkdirSync(outside);
      mkdirSync(join(worktree, "src"));
      symlinkSync(outside, join(worktree, "link"));
      symlinkSync(join(outside, "not-there.txt"), join(worktree, "dangling"));
      symlinkSync(join(worktree, "src"), join(worktree, "inner"));
      symlinkSync(join(worktree, "src"), join(outside, "in"));
      mkdirSync(join(worktree, "~"));
      mkdirSync(join(worktree, "deep", "er"), { recursive: true });
      symlinkSync(outside, join(worktree, "deep", "out"));
      symlinkSync(join(worktree, "deep", "er"), join(worktree, "hop"));
      symlinkSync(outside, join(worktree, " out"));
      // A link out under five folders of 200-character names: the path to it is longer than the system reads, as the worktree's own and as the text read from the worktree. No call can make a path that long whole, so the lower three folders are made beside the worktree and moved under the upper two.
      const names = ["a", "b", "c", "d", "e"].map((letter) => letter.repeat(200));
      const lower = join(outside, "..", "lower");
      mkdirSync(join(lower, ...names.slice(2)), { recursive: true });
      symlinkSync(outside, join(lower, ...names.slice(2), "link"));
      mkdirSync(join(worktree, names[0]!, names[1]!), { recursive: true });
      renameSync(join(lower, names[2]!), join(worktree, names[0]!, names[1]!, names[2]!));
      const deep = `${names.join("/")}/link/a.txt`;
      // A link out in a folder that cannot be searched, so nothing reads the link.
      mkdirSync(join(worktree, "closed"));
      symlinkSync(outside, join(worktree, "closed", "link"));
      chmodSync(join(worktree, "closed"), 0o600);
      // The case's folders are removed by their whole paths, so the long path is made short and the closed folder opened first.
      cleanups.push(() => {
        renameSync(join(worktree, names[0]!, names[1]!, names[2]!), join(lower, names[2]!));
        chmodSync(join(worktree, "closed"), 0o700);
      });
      const write = (path: string | null): FakeAsk => ({ tool: "Write", action: "write", path, text: path ?? "{}" });
      held.asks = [
        // Inside: a path of the worktree, a relative one, a file and a folder that are not there yet, a link that stays inside, a `..` in the part that is there, a link outside that points in, a folder of the worktree named `~`, and a path with a space before it that is inside with the space and without.
        write(join(worktree, "README.md")),
        write("src/new.ts"),
        write(join(worktree, "new-folder", "deep", "new.ts")),
        write("inner/new.ts"),
        { tool: "Edit", action: "write", path: "src/../README.md", text: "src/../README.md" },
        write(`${outside}/in/new.ts`),
        write("./~/a.txt"),
        write(" src/new.ts"),
        // Outside: another folder, a way out through `..`, the folder above, through a link, through a link and back, through a link whose target is not there, a folder whose name opens with the worktree's, the bundle's, and a write that names no file.
        write(join(outside, "a.txt")),
        write("../outside.txt"),
        write(".."),
        write("link/a.txt"),
        write("link/../b.txt"),
        write("dangling"),
        write(`${worktree}-2/a.txt`),
        write("/app/dist/bundle/skills/core/SKILL.md"),
        // Outside by one reading of several, each path written as text because `join` would settle its `..`: a `..` in the part that is not there, which climbs back to a link that leads out, relative and whole; the same after a link that stays inside, where neither reading follows the link the `..` reaches once the missing folder is made; a `..` after a link outside that points in, which the text settles to the link's own folder; a home folder as `~` names it, the person's and another's, with a space before it too; a path a space hides the root of; a link whose name opens with a space; and a path cut at a null character, which names the link.
        write("missing/../link/a.txt"),
        write(`${worktree}/missing/../link/a.txt`),
        write("hop/missing/../../out/a.txt"),
        write(`${outside}/in/../c.txt`),
        write("~/a.txt"),
        write("~"),
        write("~other/a.txt"),
        write(" ~/a.txt"),
        write(` ${outside}/a.txt`),
        write(" out/a.txt"),
        write("link\u0000/a.txt"),
        // Outside because the system cannot read a part of the path, so no link past that part is read: a link out under folders deeper than the system reads a path, as text and whole; a link out in a folder that cannot be searched; a file named as a folder; and a path inside the worktree written longer than the system reads.
        write(deep),
        write(`${worktree}/${deep}`),
        write("closed/link/a.txt"),
        write("README.md/a.txt"),
        write(`${"./".repeat(600)}src/new.ts`),
        write(null),
        SHELL,
        { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" },
        { tool: "WebFetch", action: "other", path: null, text: "{}" },
      ];
      expect(await answersOf(d, c, workItem.id, CRAFTER)).toEqual([
        "allowed: Write",
        "allowed: Write",
        "allowed: Write",
        "allowed: Write",
        "allowed: Edit",
        "allowed: Write",
        "allowed: Write",
        "allowed: Write",
        `refused: Write: ${OUTSIDE("crafter", join(outside, "a.txt"))}`,
        `refused: Write: ${OUTSIDE("crafter", "../outside.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "..")}`,
        `refused: Write: ${OUTSIDE("crafter", "link/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "link/../b.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "dangling")}`,
        `refused: Write: ${OUTSIDE("crafter", `${worktree}-2/a.txt`)}`,
        `refused: Write: ${OUTSIDE("crafter", "/app/dist/bundle/skills/core/SKILL.md")}`,
        `refused: Write: ${OUTSIDE("crafter", "missing/../link/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", `${worktree}/missing/../link/a.txt`)}`,
        `refused: Write: ${OUTSIDE("crafter", "hop/missing/../../out/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", `${outside}/in/../c.txt`)}`,
        `refused: Write: ${OUTSIDE("crafter", "~/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "~")}`,
        `refused: Write: ${OUTSIDE("crafter", "~other/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", " ~/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", ` ${outside}/a.txt`)}`,
        `refused: Write: ${OUTSIDE("crafter", " out/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "link\u0000/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", deep)}`,
        `refused: Write: ${OUTSIDE("crafter", `${worktree}/${deep}`)}`,
        `refused: Write: ${OUTSIDE("crafter", "closed/link/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", "README.md/a.txt")}`,
        `refused: Write: ${OUTSIDE("crafter", `${"./".repeat(600)}src/new.ts`)}`,
        `refused: Write: ${NO_CALL("crafter")}`,
        "allowed: Bash",
        `refused: Read: ${NO_CALL("crafter")}`,
        `refused: WebFetch: ${NO_CALL("crafter")}`,
      ]);
    });

    it("refuses a crafter's write inside the worktree whose path holds a part named .git or .gitattributes, whatever its case, under the rule outside-worktree, and allows git's other files with no read of the frame (scenarios 1 and 2 of #460)", async () => {
      const GIT_IN_WORKTREE = (path: string) =>
        `Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${path} holds one. Do not work around it: say in your report which step needed the write.`;
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
      const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
      held.asks = [
        // Refused as a `.git`: the worktree's own `.git` file, which names the repository's git folder to every git run in the worktree, a nested repository's config, in capitals, and with a code point HFS+ ignores.
        write(join(worktree, ".git")),
        write("sub/.git/config"),
        write("sub/.GIT/config"),
        write(".g\u200cit/config"),
        // Refused as a `.gitattributes`, which chooses the driver git runs on a file: at the top, deeper in mixed case, with a code point HFS+ ignores, and with a long s (U+017F), which APFS reads as `s` and a lower case alone keeps.
        write(".gitattributes"),
        write("sub/.GitAttributes"),
        write(".gitattr\u200cibutes"),
        write(".gitattribute\u017f"),
        // Allowed: git's files that choose no program the daemon's git runs, and names that hold git but are neither of the two.
        write(".gitignore"),
        write(".gitmodules"),
        write(".github/workflows/check.yml"),
        write("test/.git-keep"),
        write("docs/gitattributes.md"),
      ];
      const answers = await answersOf(d, c, workItem.id, CRAFTER);
      expect(answers.slice(0, 4)).toEqual([
        `refused: Write: ${GIT_IN_WORKTREE(join(worktree, ".git"))}`,
        `refused: Write: ${GIT_IN_WORKTREE("sub/.git/config")}`,
        `refused: Write: ${GIT_IN_WORKTREE("sub/.GIT/config")}`,
        `refused: Write: ${GIT_IN_WORKTREE(".g\u200cit/config")}`,
      ]);
      expect(answers.slice(4, 8)).toEqual([`refused: Write: ${GIT_IN_WORKTREE(".gitattributes")}`, `refused: Write: ${GIT_IN_WORKTREE("sub/.GitAttributes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattr\u200cibutes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattribute\u017f")}`]);
      expect(answers.slice(8)).toEqual(["allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write"]);
      // The rule that refused is named `outside-worktree`, which a row of the work item's refusals carries.
      expect(verdictOn(CRAFTER, { action: "write", path: join(worktree, ".git") }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE(join(worktree, ".git")) });
      // A link inside the worktree to a `.git` folder there is followed: the write lands in git's folder, whatever its text names.
      mkdirSync(join(worktree, "nested", ".git", "hooks"), { recursive: true });
      symlinkSync(join(worktree, "nested", ".git"), join(worktree, "notes"));
      expect(verdictOn(CRAFTER, { action: "write", path: "notes/config" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("notes/config") });
      // A `.git` that is a link to another folder of the worktree is read by its text: git reads the folder it leads to as the repository's.
      mkdirSync(join(worktree, "plain"));
      mkdirSync(join(worktree, "deep"));
      symlinkSync(join(worktree, "plain"), join(worktree, "deep", ".git"));
      expect(verdictOn(CRAFTER, { action: "write", path: "deep/.git/config" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("deep/.git/config") });
      // A `..` after a link that leads into git's folder is taken from where the link points, as the system takes it.
      symlinkSync(join(worktree, "nested", ".git", "hooks"), join(worktree, "hooks"));
      expect(verdictOn(CRAFTER, { action: "write", path: "hooks/../x" }, worktree, worktree)).toEqual({ answer: "refuse", rule: "outside-worktree", reason: GIT_IN_WORKTREE("hooks/../x") });
    });

    it("answers a crafter's request at a build by the grant of a fix pass: a write inside the worktree and a command are allowed, and a write outside it and a part named .git or .gitattributes are refused under the rule outside-worktree, and every other call is refused (scenario 5 of #54)", async () => {
      const BUILDER = { role: "crafter", stage: "build" } as const;
      const GIT_IN_WORKTREE = (path: string) =>
        `Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${path} holds one. Do not work around it: say in your report which step needed the write.`;
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { worktree } = workItem;
      const outside = join(worktree, "..", "..", "outside");
      mkdirSync(outside);
      const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
      held.asks = [write(join(worktree, "src", "phase.ts")), write("test/phase.test.ts"), write(join(outside, "a.txt")), write("../outside.txt"), write("sub/.git/config"), write(".gitattributes"), SHELL, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      expect(await answersOf(d, c, workItem.id, BUILDER)).toEqual([
        "allowed: Write",
        "allowed: Write",
        `refused: Write: ${OUTSIDE("crafter", join(outside, "a.txt"))}`,
        `refused: Write: ${OUTSIDE("crafter", "../outside.txt")}`,
        `refused: Write: ${GIT_IN_WORKTREE("sub/.git/config")}`,
        `refused: Write: ${GIT_IN_WORKTREE(".gitattributes")}`,
        "allowed: Bash",
        `refused: WebFetch: ${NO_CALL("crafter")}`,
      ]);
      // Each refused write is named by the rule a row of the work item's refusals carries.
      for (const path of [join(outside, "a.txt"), "sub/.git/config"]) expect(verdictOn(BUILDER, { action: "write", path }, worktree, worktree), path).toMatchObject({ answer: "refuse", rule: "outside-worktree" });
    });

    it.each([
      ["proofer", { role: "proofer", stage: "round" }],
      ["inspector", { role: "inspector", stage: "inspection" }],
    ] as const)("allows a %s's command, which the sandbox bounds to its scratch folder, and refuses its write inside the worktree and every other call, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", async (name, role) => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      const answers = await answersOf(d, c, workItem.id, role);
      expect(answers).toEqual([`refused: Edit: ${NO_WRITE(name)}`, "allowed: Bash", `refused: Read: ${NO_CALL(name)}`, `refused: WebFetch: ${NO_CALL(name)}`]);
      for (const answer of answers.filter((line) => line.startsWith("refused: "))) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
    });

    describe("of a framer, whose file tools write in the frame/ folder of the work item's directory alone (scenario 3 of #52)", () => {
      const FRAMER = { role: "framer", stage: "frame" } as const;
      const NAME = FRAMED;
      /** A daemon whose one work item has its directory (`withFramedWorkItem`), and no `frame/` folder yet. */
      async function framed(adapter: RoleAdapter) {
        const held = await withFramedWorkItem({ roleAdapter: adapter });
        return { ...held, worktree: held.workItem.worktree, frame: join(held.directory, "frame") };
      }
      const write = (path: string | null): FakeAsk => ({ tool: "Write", action: "write", path, text: path ?? "{}" });
      const OUTSIDE_FRAME = (frame: string, path: string) => `Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;
      const GIT_IN_FRAME = (frame: string, path: string) => `Owlery lets the framer write no file of git's in the frame/ folder of the work item's directory, ${frame}: no part of the path there may be named .git or open with it, as .gitignore and .gitattributes do, and ${path} holds one. Do not work around it: say in your report which step needed the write.`;

      it("allows a write inside the folder, which need not stand yet, and a command; refuses a write anywhere else, a source file of the worktree and the work item's own routing among them, under the rule outside-frame, and every other call", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, directory, frame } = await framed(adapter);
        mkdirSync(join(worktree, "src"));
        held.asks = [
          // Inside: the design by its whole path, the plan by its path from the worktree, where the session works, and a file in a folder of the frame that is not there yet.
          write(join(frame, "design.md")),
          write(`${ROOT}/threads/${NAME}/frame/plan.md`),
          write(join(frame, "notes", "keep-1.txt")),
          // Outside: a `..` through the folder while it is not there, which no reading places, as for every grant;
          write(`${frame}/../frame/questions.md`),
          // a source file of the worktree, by its whole path and from the worktree, a name of the frame's read from the worktree, the routing, by its path and by a `..` out of the folder, a folder whose name opens with the folder's, the work item's directory itself, and a write that names no file.
          write(join(worktree, "src", "a.ts")),
          write("README.md"),
          write("design.md"),
          write(join(directory, "routing.md")),
          write(`${frame}/../routing.md`),
          write(`${frame}-2/design.md`),
          write(directory),
          write(null),
          SHELL,
          { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" },
          { tool: "WebFetch", action: "other", path: null, text: "{}" },
        ];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
          "allowed: Write",
          "allowed: Write",
          "allowed: Write",
          `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}/../frame/questions.md`)}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, join(worktree, "src", "a.ts"))}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, "README.md")}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, "design.md")}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, join(directory, "routing.md"))}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}/../routing.md`)}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, `${frame}-2/design.md`)}`,
          `refused: Write: ${OUTSIDE_FRAME(frame, directory)}`,
          `refused: Write: ${NO_CALL("framer")}`,
          "allowed: Bash",
          `refused: Read: ${NO_CALL("framer")}`,
          `refused: WebFetch: ${NO_CALL("framer")}`,
        ]);
        // The rule that refused a write outside the folder is named `outside-frame`, which a row of the work item's refusals carries.
        expect(verdictOn(FRAMER, { action: "write", path: "README.md" }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: OUTSIDE_FRAME(frame, "README.md") });
        // A crafter, whose grant writes the worktree, is allowed the same write, `README.md`.
        expect(verdictOn({ role: "crafter", stage: "fix-pass" }, { action: "write", path: "README.md" }, worktree, worktree)).toEqual({ answer: "allow" });
      });

      it("refuses a write inside the folder whose path holds a part named .git or opening with it, under the rule outside-frame, and allows a name that holds git elsewhere (round 1#3 of #52)", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, frame } = await framed(adapter);
        held.asks = [
          // Refused: a nested repository's config, whose `core.fsmonitor` runs for every git run in the folder, git's rules for the folder, a `.git` deeper in the frame read from the worktree and in capitals, and one with a code point HFS+ ignores.
          write(join(frame, ".git", "config")),
          write(join(frame, ".gitignore")),
          write(join(frame, ".gitattributes")),
          write(`${ROOT}/threads/${NAME}/frame/notes/.GIT/config`),
          write(join(frame, ".g\u200cit", "config")),
          // Allowed: names that hold git but do not open with `.git`.
          write(join(frame, "git-notes.md")),
          write(join(frame, "figures", "a.git.png")),
        ];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
          `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".git", "config"))}`,
          `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".gitignore"))}`,
          `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".gitattributes"))}`,
          `refused: Write: ${GIT_IN_FRAME(frame, `${ROOT}/threads/${NAME}/frame/notes/.GIT/config`)}`,
          `refused: Write: ${GIT_IN_FRAME(frame, join(frame, ".g\u200cit", "config"))}`,
          "allowed: Write",
          "allowed: Write",
        ]);
        expect(verdictOn(FRAMER, { action: "write", path: join(frame, ".git", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, ".git", "config")) });
        // A link inside the folder that a person made to a `.git` folder there is followed: the write lands in git's folder, whatever its text names.
        mkdirSync(join(frame, ".git"), { recursive: true });
        symlinkSync(join(frame, ".git"), join(frame, "notes"));
        expect(verdictOn(FRAMER, { action: "write", path: join(frame, "notes", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, "notes", "config")) });
        // A `.git` that is a link to another folder of the frame is read by its text: git reads the folder it leads to as the repository's.
        mkdirSync(join(frame, "sub"));
        mkdirSync(join(frame, "deep"));
        symlinkSync(join(frame, "sub"), join(frame, "deep", ".git"));
        expect(verdictOn(FRAMER, { action: "write", path: join(frame, "deep", ".git", "config") }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, join(frame, "deep", ".git", "config")) });
        // A `..` after a link that leads into git's folder is taken from where the link points, as the system takes it.
        mkdirSync(join(frame, ".git", "hooks"));
        symlinkSync(join(frame, ".git", "hooks"), join(frame, "hooks"));
        expect(verdictOn(FRAMER, { action: "write", path: `${join(frame, "hooks")}/../x` }, worktree, frame)).toEqual({ answer: "refuse", rule: "outside-frame", reason: GIT_IN_FRAME(frame, `${join(frame, "hooks")}/../x`) });
      });

      it("refuses every write where the folder is a link that leads elsewhere, into the worktree's sources among them", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, worktree, frame } = await framed(adapter);
        mkdirSync(join(worktree, "src"));
        symlinkSync(join(worktree, "src"), frame);
        held.asks = [write(join(frame, "design.md")), write(join(worktree, "src", "design.md"))];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([`refused: Write: ${OUTSIDE_FRAME(frame, join(frame, "design.md"))}`, `refused: Write: ${OUTSIDE_FRAME(frame, join(worktree, "src", "design.md"))}`]);
      });

      it("starts no framer where the worktree holds no directory whose routing names the branch, says why, and launches nothing", async () => {
        const { adapter, seen } = watched(fakeAdapter());
        const { daemon: d, workItem, worktree, directory } = await framed(adapter);
        writeFileSync(join(directory, "routing.md"), routingText(NAME, "another", "2026-11-29"));
        await expect(d.startRoleSession(workItem.id, "Q", FRAMER)).rejects.toThrow("the framer writes only in the frame/ folder of the work item's directory, and the worktree holds no directory whose routing.md names the work item's branch");
        expect(seen.started).toEqual([]);
        expect(existsSync(join(worktree, ROOT, "threads", NAME, "frame"))).toBe(false);
      });
    });

    it("refuses every request of the orchestrator, a write inside the worktree and a command among them, with a reason that names the role and says to name the step in the report (scenario 5 of #127)", async () => {
      const { held, adapter } = asking();
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      held.asks = [{ tool: "Edit", action: "write", path: join(workItem.worktree, "README.md"), text: "README.md" }, SHELL, { tool: "Read", action: "read", path: "/etc/hosts", text: "/etc/hosts" }, { tool: "WebFetch", action: "other", path: null, text: "{}" }];
      const answers = await answersOf(d, c, workItem.id, { role: "orchestrator", stage: "judgment" });
      expect(answers).toEqual([`refused: Edit: ${NO_WRITE("orchestrator")}`, `refused: Bash: ${NO_COMMAND("orchestrator")}`, `refused: Read: ${NO_CALL("orchestrator")}`, `refused: WebFetch: ${NO_CALL("orchestrator")}`]);
      for (const answer of answers) expect(answer).toMatch(/Do not work around it: say in your report which step needed /);
    });

    it("takes back nothing at a request its session withdrew: the grant answered the request as it arrived, and the session goes on to its answer", async () => {
      const { held, adapter } = asking({ delayMs: 50 });
      held.asks = [{ ...SHELL, withdraw: true }];
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const headless = await d.startRoleSession(workItem.id, "Q", CRAFTER);
      const finished = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working");
      expect([finished.headless.state, finished.headless.answer]).toEqual(["finished", `As the crafter at the stage fix-pass, you asked: "${withScratch("Q", adapter.starts[0]?.scratch ?? "", "worktree")}"`]);
    });

    it("starts a session only through an adapter that declares both features of a role: it refuses with a sentence that names the adapter and what it lacks, and starts nothing", async () => {
      for (const [features, lacks] of [
        [["role-tools"], "permission-requests"],
        [["permission-requests"], "role-tools"],
        [[], "role-tools and permission-requests"],
      ] as const) {
        const { adapter, seen } = watched(fakeAdapter({ features }));
        const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
        await expect(d.startRoleSession(workItem.id, "Q", PROOFER), lacks).rejects.toThrow(`the fake adapter cannot launch a role: it does not declare ${lacks}`);
        expect(seen.started).toEqual([]);
        expect(c.messages.some((m) => m.type === "headless")).toBe(false);
        expect((await (await client(url)).message("ready")).headless).toEqual([]);
      }
    });
  });
});

describe("the agent's notice", () => {
  const NOTICE = "The fake agent is old.";
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const told = (c: { messages: ServerMessage[] }): (string | null)[] => c.messages.flatMap((m) => (m.type === "agentNotice" ? [m.notice] : []));

  /** A fake adapter whose notices are answered by the case: each call waits for the answer the case gives it, by the call's place. */
  function asked() {
    const answers: ((notice: string | null) => void)[] = [];
    const adapter: RoleAdapter = { ...fakeAdapter(), notice: () => new Promise((resolve) => answers.push(resolve)) };
    return { adapter, asks: () => answers.length, answer: (call: number, notice: string | null) => answers[call]!(notice) };
  }

  it("is read from the adapter at the daemon's start, and `ready` carries it: the adapter's sentence, or null where it has none", async () => {
    const old = await daemon({ roleAdapter: fakeAdapter({ notice: NOTICE }) });
    expect((await (await client(old.url)).message("ready")).agentNotice).toBe(NOTICE);
    const current = await daemon();
    const c = await client(current.url);
    expect((await c.message("ready")).agentNotice).toBeNull();
    // A wait that measures time on purpose: a notice the daemon read would have been told within it.
    await pause(100);
    expect(told(c)).toEqual([]);
  });

  it("does not wait for the adapter: a client that connected before the answer has a `ready` with none, and every client is sent the notice once it arrives", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    expect(asks()).toBe(1);
    const first = await client(url);
    const second = await client(url);
    expect((await first.message("ready")).agentNotice).toBeNull();
    expect((await second.message("ready")).agentNotice).toBeNull();
    // No notice stands, so the two hellos asked nothing more.
    expect(asks()).toBe(1);
    answer(0, NOTICE);
    for (const c of [first, second]) expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: NOTICE });
    expect((await (await client(url)).message("ready")).agentNotice).toBe(NOTICE);
  });

  it("asks the adapter again at each hello while a notice stands, tells every client that it went, and asks no more once it has", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const first = await client(url);
    expect((await first.message("ready")).agentNotice).toBe(NOTICE);
    await first.until(() => (asks() === 2 ? true : undefined));
    // The person has not updated yet: the same answer changes nothing, and nobody is told again.
    answer(1, NOTICE);
    const second = await client(url);
    expect((await second.message("ready")).agentNotice).toBe(NOTICE);
    await second.until(() => (asks() === 3 ? true : undefined));
    // A wait that measures time on purpose: a client told of the same notice again would have been told within it.
    await pause(50);
    expect([told(first), told(second)]).toEqual([[], []]);
    answer(2, null);
    for (const c of [first, second]) expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: null });
    const third = await client(url);
    expect((await third.message("ready")).agentNotice).toBeNull();
    // A wait that measures time on purpose: a fourth ask of the adapter would have come within it.
    await pause(50);
    expect(asks()).toBe(3);
    expect([told(first), told(second), told(third)]).toEqual([[null], [null], []]);
  });

  it("asks the adapter again at a `readLists` while a notice stands, and not once none does, and answers without waiting for it", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const c = await client(url);
    await c.message("ready");
    await c.until(() => (asks() === 2 ? true : undefined));
    answer(1, NOTICE);
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    // The press asked, and its answer did not wait for the adapter's.
    expect(asks()).toBe(3);
    answer(2, null);
    expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: null });
    c.send({ type: "readLists", requestId: 2 });
    await c.message("done", (m) => m.requestId === 2);
    expect(asks()).toBe(3);
  });

  it("keeps the answer of the adapter's last read where an earlier read answers after it", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const first = await client(url);
    await first.message("ready");
    const second = await client(url);
    await second.message("ready");
    await second.until(() => (asks() === 3 ? true : undefined));
    // The second hello's read found the CLI updated. The first hello's read began before the update and answers last.
    answer(2, null);
    await first.message("agentNotice", (m) => m.notice === null);
    answer(1, NOTICE);
    // A wait that measures time on purpose: the first hello's late answer would have been told within it.
    await pause(50);
    expect(told(first)).toEqual([null]);
    expect((await (await client(url)).message("ready")).agentNotice).toBeNull();
  });

  it("launches a session all the same while a notice stands", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const roleAdapter = fakeAdapter({ notice: NOTICE });
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, roleAdapter });
    const c = await client(url);
    expect((await c.message("ready")).agentNotice).toBe(NOTICE);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked in", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await d.startRoleSession(workItem.id, "Which owl?", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect([headless.state, headless.answer]).toEqual(["finished", proofersAnswer(withScratch("Which owl?", roleAdapter.starts[0]?.scratch ?? ""))]);
  });
});

describe("idle exit", () => {
  it("asks to exit once no session is alive and no client is connected", async () => {
    let idle = 0;
    const { url } = await daemon({ idleExitMs: 100, onIdle: () => idle++ });
    const c = await client(url);
    await c.message("ready");
    c.socket.close();
    // A wait that measures time on purpose: the idle limit of 100 ms passes within it, and a second call of `onIdle` would have come in it too.
    await new Promise((r) => setTimeout(r, 400));
    expect(idle).toBe(1);
  });

  it("stays while a session is alive, though no client is connected", async () => {
    let idle = 0;
    const { url } = await daemonWithWorkItem(paneWork, { idleExitMs: 100, onIdle: () => idle++ });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("started");
    c.socket.close();
    // A wait that measures time on purpose: the idle limit of 100 ms passes within it, and the daemon, which runs a pane, calls `onIdle` in none of it.
    await new Promise((r) => setTimeout(r, 400));
    expect(idle).toBe(0);
  });

  it("stays while a headless session is working, though no client is connected, and asks to exit once it has ended", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    let idle = 0;
    // The pane ends at once, so only the headless session can keep the daemon.
    const { daemon: d, url } = await daemon({
      worktreesRoot: made.root,
      idleExitMs: 100,
      onIdle: () => idle++,
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }),
      roleAdapter: fakeAdapter({ delayMs: 300 }),
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Waited for", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    c.socket.close();
    // A wait that measures time on purpose: the text arrives 300 ms after the adapter's start and the result 300 ms after that, and the adapter starts only once git has named the repository's folder the proofer's commands are refused.
    await new Promise((r) => setTimeout(r, 450));
    expect(idle).toBe(0);
    await vi.waitFor(() => expect(idle).toBe(1), { timeout: 5000, interval: 50 });
  });

  // The judgment of a load (src/main/daemon-client.ts, `runsNothing`) mirrors this exit over the lists a `ready` carries, so its cases read the lists the daemon really sends.
  it("sends in `ready` lists that a load reads as a daemon that runs something while a pane is alive", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    expect(runsNothing(await (await client(url)).message("ready"))).toBe(true);
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("started");
    expect(runsNothing(await (await client(url)).message("ready"))).toBe(false);
  });

  it("sends in `ready` lists that a load reads as a daemon that runs something while a headless session works, and as one that runs nothing once it and the work item's pane have ended", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), roleAdapter: fakeAdapter({ delayMs: 1500 }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const working = await (await client(url)).message("ready");
    expect(working.headless.map((session) => session.state)).toEqual(["working"]);
    expect(runsNothing(working)).toBe(false);
    await c.message("headless", (m) => m.headless.state === "finished");
    const ended = await (await client(url)).message("ready");
    expect([ended.sessions.map((session) => session.alive), ended.headless.map((session) => session.state)]).toEqual([[false], ["finished"]]);
    expect(runsNothing(ended)).toBe(true);
  });

  it("sends in `ready` lists that a load reads as a daemon that runs something while a chain runs with no session of it working, and as one that runs nothing once the chain rests", async () => {
    const stood = await standing(cleanups, ["Chained work"], { gate: "sleep 2", roleAdapter: roles({ proofer: clean }) });
    expect(await stood.c.startChain(1)).toBe("done");
    // The broad gate is the stage, and the round's session before it has finished.
    await stood.c.until(() => {
      const stage = stood.c.workItem(1)?.chain?.stages.at(-1);
      return stage?.kind === "gate" && stage.state === "working" ? true : undefined;
    });
    const gating = await (await chainClient(stood.url, cleanups)).message("ready");
    expect([gating.workItems[0]?.chain?.state, gating.headless.filter((session) => session.state === "working" || session.state === "queued")]).toEqual(["running", []]);
    expect(runsNothing(gating)).toBe(false);
    await stood.c.until(() => (stood.c.workItem(1)?.chain?.state === "rested" ? true : undefined));
    expect(runsNothing(await (await chainClient(stood.url, cleanups)).message("ready"))).toBe(true);
  });
});

describe("the daemon's log of how a daemon ended", () => {
  const AT = new Date(Date.UTC(2026, 10, 26, 9, 30));

  it("gives the line of a stop with the daemon's process id, the time, what stopped it and the two counts", () => {
    expect(stopLine(4242, AT, "idle", { panesAlive: 0, agentsWorking: 0 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 0, agents working 0");
    expect(stopLine(4242, AT, "signal SIGTERM", { panesAlive: 3, agentsWorking: 2 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: signal SIGTERM, panes alive 3, agents working 2");
  });

  it("gives the line of a start on the daemon.json of a daemon that ended without stopping, with both process ids and the time", () => {
    expect(endedLine(4242, AT, 4100)).toBe("owlery daemon 4242 started at 2026-11-26T09:30:00.000Z after daemon 4100 ended without stopping");
  });

  it("writes the stop's line once, with the counts read at the first stop", () => {
    const lines: string[] = [];
    let counts = { panesAlive: 1, agentsWorking: 1 };
    const record = stopRecord((line) => lines.push(line), () => counts, 4242, () => AT);
    record("idle");
    counts = { panesAlive: 0, agentsWorking: 0 };
    record("signal SIGTERM");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 1, agents working 1"]);
  });

  it("writes the stop's line with `error` where the process says an error of the daemon's own code ends it, and listens to nothing that changes how it ends", () => {
    const lines: string[] = [];
    const record = stopRecord((line) => lines.push(line), () => ({ panesAlive: 2, agentsWorking: 1 }), 4242, () => AT);
    const stand = new EventEmitter();
    recordErrors(stand, record);
    stand.emit("uncaughtExceptionMonitor", new Error("broken"), "uncaughtException");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: error, panes alive 2, agents working 1"]);
    expect(stand.eventNames()).toEqual(["uncaughtExceptionMonitor"]);
  });

  it("writes nothing, and throws nothing, where the counts cannot be read, so a listener of the process's end never throws", () => {
    const lines: string[] = [];
    const record = stopRecord(
      (line) => lines.push(line),
      () => {
        throw new Error("the daemon is broken");
      },
      4242,
      () => AT,
    );
    expect(() => record("error")).not.toThrow();
    expect(lines).toEqual([]);
  });

  it("counts the panes that are alive, and the agents that work: a pane whose state is `working` and a headless session that works", async () => {
    // The first pane exits at once, and every other stays. The role session started on "Held" works to the case's end, its work in the worktree never ending, and every other finishes.
    // A proofer's adapter is given its prompt with the paragraph that names its scratch folder after it, so "Held" is matched with that paragraph. Matched alone, it never equals what the adapter is given, and the count then read a session that had finished or not by how long the daemon took to start it.
    const adapter: ReturnType<typeof fakeAdapter> = fakeAdapter({
      work: (_cwd, prompt) => (prompt === withScratch("Held", adapter.starts.at(-1)?.scratch ?? "") ? new Promise<void>(() => undefined) : undefined),
    });
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, {
      commandFor: (_kind, id) => ({ command: "/bin/sh", args: ["-c", id === 1 ? "exit 0" : "sleep 30"], env: {} }),
      roleAdapter: adapter,
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("exit");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => m.sessions.find((s) => s.id === session.id)?.state === "working");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: 1 });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 4, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 4);
    const quick = await d.startRoleSession(1, "Quick", PROOFER);
    await c.message("headless", (m) => m.headless.id === quick.id && m.headless.state === "finished");
    const held = await d.startRoleSession(1, "Held", PROOFER);
    await c.message("headless", (m) => m.headless.id === held.id && m.headless.state === "working");
    expect(d.stopCounts()).toEqual({ panesAlive: 3, agentsWorking: 2 });
  });
});

describe("OutputBuffer", () => {
  it("keeps all of the output while it is within its size", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ab\ncdef\n");
  });

  it("opens at the first character after a line break once it dropped old output, so at no escape sequence's middle", () => {
    const buffer = new OutputBuffer(16);
    buffer.append("one\r\n\u001b[31mtwo\u001b[0m\r\n");
    // The first piece is already over the size and loses its first line. The second puts the cut inside `\u001b[0m`, the colour sequence that closes the line `two`.
    buffer.append("three\r\nfour");
    expect(buffer.text()).toBe("three\r\nfour");
  });

  it("keeps a line whole where the cut falls at its start, between two pieces of output or inside one", () => {
    const between = new OutputBuffer(6);
    between.append("abc\n");
    between.append("def\ngh");
    expect(between.text()).toBe("def\ngh");
    const inside = new OutputBuffer(5);
    inside.append("abc\nde\nfg");
    expect(inside.text()).toBe("de\nfg");
  });

  it("counts what it keeps after it dropped a line's rest, so later output is cut at its size again", () => {
    const buffer = new OutputBuffer(8);
    buffer.append("abcdef\ngh\nij");
    buffer.append("klmnop");
    expect(buffer.text()).toBe("ijklmnop");
  });

  it("cuts at the count of characters where what it keeps holds no line break", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    expect(buffer.text()).toBe("cdefghijkl");
  });

  it("drops the rest of a line that had no line break yet at the first line break that follows it", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    buffer.append("\nmn");
    expect(buffer.text()).toBe("mn");
    // The pieces dropped before the line break's own are counted out as well.
    buffer.append("opqrstuv");
    expect(buffer.text()).toBe("mnopqrstuv");
  });

  it("keeps what the count of characters left where the first line break stands past the first 4,096 characters it keeps", () => {
    const buffer = new OutputBuffer(8000);
    buffer.append("a".repeat(8000));
    // 2,002 characters are over the size, so the line break is the 6,000th character kept, near the start of a long piece.
    buffer.append(`b\n${"c".repeat(2000)}`);
    expect(buffer.text()).toBe(`${"a".repeat(5998)}b\n${"c".repeat(2000)}`);
  });

  it("drops through a line break that is the 4,096th character it keeps, and nothing where it is the 4,097th", () => {
    const within = new OutputBuffer(5000);
    // One character is over the size in each buffer.
    within.append(`${"a".repeat(4096)}\n${"z".repeat(904)}`);
    expect(within.text()).toBe("z".repeat(904));
    const past = new OutputBuffer(5000);
    past.append(`${"a".repeat(4097)}\n${"z".repeat(903)}`);
    expect(past.text()).toBe(`${"a".repeat(4096)}\n${"z".repeat(903)}`);
  });

  it("holds nothing once it was emptied, and keeps what is printed afterwards under its size as before", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.clear();
    expect(buffer.text()).toBe("");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ef\n");
    // The count starts again: ten characters fit, and the eleventh drops the first line.
    buffer.append("ghijklm");
    expect(buffer.text()).toBe("ef\nghijklm");
    buffer.append("\nn");
    expect(buffer.text()).toBe("ghijklm\nn");
  });

  it("drops its older output at once, from a line's start, where its size is made smaller, and keeps more of what is printed afterwards where it is made larger (scenario B2)", () => {
    const buffer = new OutputBuffer(12);
    buffer.append("ab\ncd\nefgh\n");
    buffer.setLimit(6);
    // Six characters open at "\nefgh\n", inside the line "cd", whose rest is dropped through its line break.
    expect(buffer.text()).toBe("efgh\n");
    buffer.setLimit(20);
    buffer.append("ijklmnopqrst");
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
    // A limit that holds what is kept drops nothing.
    buffer.setLimit(17);
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
  });

  /** What a buffer keeps of a text once it was emptied with its modes kept. */
  const modesOf = (text: string): string => {
    const buffer = new OutputBuffer(1000);
    buffer.append(text);
    buffer.clear(true);
    return buffer.text();
  };

  it("keeps a private mode that was set, first in what it holds once it was emptied with its modes kept, and keeps it again at the next such emptying", () => {
    const buffer = new OutputBuffer(1000);
    // The sequence arrived in two pieces.
    buffer.append("a line\r\n\u001b[?20");
    buffer.append("04hanother\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    buffer.append("later\r\n");
    expect(buffer.text()).toBe("\u001b[?2004hlater\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    // What it kept counts toward its size, as what is printed does: the thirteenth character drops the first line, and the sequence is in it.
    const small = new OutputBuffer(12);
    small.append("\u001b[?25l");
    small.clear(true);
    small.append("abcdef\n");
    expect(small.text()).toBe("");
  });

  it("keeps none of the modes where it is emptied without them", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("\u001b[?2004ha line\r\n");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it("keeps a mode that was set and later reset as reset", () => {
    expect(modesOf("\u001b[?2004hone\r\n\u001b[?2004ltwo\r\n")).toBe("\u001b[?2004l");
  });

  it("reads a mode's number as a number, so one written with a zero before it names the same mode", () => {
    expect(modesOf("\u001b[?025l\u001b[?25h")).toBe("\u001b[?25h");
  });

  it("keeps the sequence its output stopped inside after the modes, so what the program prints next completes it", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("a line\r\n\u001b[?1000h\u001b[?20");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?20");
    buffer.append("04hrest\r\n");
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?2004hrest\r\n");
    // Emptied without its modes, it keeps no unfinished sequence either.
    buffer.append("\u001b[?20");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it.each([
    ["an escape with nothing after it", "\u001b"],
    ["an escape sequence that has only its intermediate character", "\u001b("],
    ["a CSI sequence that has its parameters and no final character", "\u001b[38;5;1"],
    ["an OSC string with no end", "\u001b]0;a ti"],
  ])("keeps %s where its output stopped there", (_kind, open) => {
    expect(modesOf(`one\r\n\u001b[1mtwo${open}`)).toBe(open);
  });

  it("keeps no sequence that ended before its output stopped: an OSC string ended by a bell, by its terminator, by a cancel or by a code from 80 to 9f, and a CSI sequence with its final character", () => {
    expect(modesOf("\u001b]0;a title\u0007")).toBe("");
    expect(modesOf("\u001b]0;a title\u0007one")).toBe("");
    expect(modesOf("\u001b]0;a title\u001b\\one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0018one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u001aone")).toBe("");
    expect(modesOf("\u001b]0;a title\u009cone\r\n")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0085one\r\n")).toBe("");
    expect(modesOf("\u001b[1m")).toBe("");
    expect(modesOf("\u001b(B")).toBe("");
  });

  it("keeps a mode that was only reset", () => {
    expect(modesOf("\u001b[?25lone\r\n")).toBe("\u001b[?25l");
  });

  it("keeps one sequence for each number of a sequence that names several modes", () => {
    expect(modesOf("\u001b[?1000;1006hone\r\n")).toBe("\u001b[?1000h\u001b[?1006h");
  });

  it("keeps the modes in the order of the last sequence that named each", () => {
    expect(modesOf("\u001b[?25l\u001b[?2004h\u001b[?1000h\u001b[?25h\u001b[?2004l")).toBe("\u001b[?1000h\u001b[?25h\u001b[?2004l");
  });

  it("keeps no mode set before the last full reset, and each set after it", () => {
    expect(modesOf("\u001b[?1000h\u001bc\u001b[?1004h\u001bcone\u001b[?2004h\u001b[?25l")).toBe("\u001b[?2004h\u001b[?25l");
  });

  it("keeps no sequence that is no private mode sequence: a mode that is not private, and a request for a mode's state", () => {
    expect(modesOf("\u001b[4h\u001b[?25$p\u001b[?2004h")).toBe("\u001b[?2004h");
  });

  it("holds nothing once it was emptied with its modes kept where it held no private mode sequence", () => {
    expect(modesOf("one\r\n\u001b[1mtwo\u001b[0m\r\n")).toBe("");
  });
});

describe("discovery", () => {
  it("writes the port and token to a file the user alone can read, and reads them back", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    const file = writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99 });
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
  });

  it("throws where the rename fails, and removes the partial file it wrote", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    // A folder stands where the file goes, so the partial file is written and its rename refused.
    mkdirSync(join(dir, "daemon.json"));
    expect(() => writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99 })).toThrow(/rename/);
    expect(readdirSync(dir)).toEqual(["daemon.json"]);
    expect(statSync(join(dir, "daemon.json")).isDirectory()).toBe(true);
  });

  it("reads nothing where no daemon has written", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    expect(readDiscovery(dir)).toBeUndefined();
  });

  it("reads back the build a daemon wrote, and reads a file that holds none, or no text there, as one without a build", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99, build: "0a1b" });
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99, build: "0a1b" });
    // What a daemon that could not read its own script writes.
    writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99, build: undefined });
    expect(JSON.parse(readFileSync(join(dir, "daemon.json"), "utf8"))).toEqual({ port: 4321, token: TOKEN, pid: 99 });
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
    writeFileSync(join(dir, "daemon.json"), JSON.stringify({ port: 4321, token: TOKEN, pid: 99, build: 7 }));
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
  });

  it("names a build by the SHA-256 of the bytes of the daemon's script, and gives nothing where the script cannot be read", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(join(dir, "daemon.js"), "abc");
    expect(buildOf(join(dir, "daemon.js"))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(buildOf(join(dir, "no-such.js"))).toBeUndefined();
    // A folder stands where the script would.
    expect(buildOf(dir)).toBeUndefined();
  });
});

describe("keeping the Mac awake", () => {
  const START = { type: "start", cols: 80, rows: 24 };
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const told = (c: { messages: ServerMessage[] }): KeepAwake[] => c.messages.flatMap((m) => (m.type === "keepAwake" ? [m.keepAwake] : []));
  const stateOf = (m: Extract<ServerMessage, { type: "inbox" }>, id: number) => m.sessions.find((s) => s.id === id)?.state;

  /** A holder that starts no process: it counts the holds asked of it and those released, keeps whether each held the display too, counts the wakes of the display, and `lose` ends the last hold as a child that ended by itself does. */
  function holder() {
    const seen = { held: 0, released: 0, displays: [] as boolean[], wakes: 0, lose: (): void => undefined };
    const holdAwake: HoldAwake = (lost, display) => {
      seen.held++;
      seen.displays.push(display);
      seen.lose = lost;
      return { release: () => void seen.released++ };
    };
    return { holdAwake, wakeDisplay: () => void seen.wakes++, seen };
  }

  /** A run folder of the case's own, removed after it. */
  function runFolder(): string {
    const dir = mkdtempSync(join(tmpdir(), "owlery-keep-awake-"));
    cleanups.push(() => removeFolder(dir));
    return dir;
  }

  /** A daemon given a counting holder, with two clients, and panes whose process ends when a line arrives. */
  async function held(options: Partial<DaemonOptions> = {}) {
    const { holdAwake, wakeDisplay, seen } = holder();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { holdAwake, wakeDisplay, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }), ...options });
    const c = await client(url);
    const ready = await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    let requestId = 1;
    /** Opens a pane of a kind that reports state. */
    const pane = async () => {
      const asked = requestId++;
      c.send({ ...START, kind: "claude", requestId: asked, workItemId: 1 });
      return (await c.message("started", (m) => m.requestId === asked)).session;
    };
    /** Opens a pane whose agent then sends a prompt, and waits until the inbox lists it as working. */
    const workingPane = async () => {
      const session = await pane();
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await c.message("inbox", (m) => stateOf(m, session.id) === "working");
      return session;
    };
    /** Sends a message that has no answer, and after it a start the daemon refuses: the refusal arrives once the daemon has handled both. */
    const sendAndWait = async (message: object) => {
      const asked = requestId++;
      c.send(message);
      c.send({ ...START, kind: "shell", requestId: asked, workItemId: 999 });
      await c.message("error", (m) => m.requestId === asked);
    };
    return { daemon: d, url, c, bystander, both: [c, bystander], ready, seen, pane, workingPane, sendAndWait };
  }

  it("says in `ready` that the choice is `working` and nothing is held where its run folder holds no choice, and holds nothing", async () => {
    const runDir = runFolder();
    const { ready, seen } = await held({ runDir });
    expect(ready.keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 0, released: 0 });
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
  });

  it("holds once when a pane's agent begins to work, tells every client, and holds no second time for a second working pane", async () => {
    const { daemon: d, c, both, seen, pane } = await held();
    const first = await pane();
    const second = await pane();
    expect(seen.held).toBe(0);
    d.agentEvent(first.id, "UserPromptSubmit", {});
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen.held).toBe(1);
    d.agentEvent(second.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, second.id) === "working");
    expect(seen).toMatchObject({ held: 1, released: 0 });
    for (const each of both) expect(told(each)).toEqual([{ choice: "working", held: true }]);
  });

  it.each(["asks a permission", "exits", "is closed", "is interrupted"] as const)("keeps the hold while one of two panes still works, and releases it once when the other %s, telling every client", async (end) => {
    const { daemon: d, url, c, both, seen, workingPane } = await held();
    const first = await workingPane();
    const second = await workingPane();
    d.agentEvent(first.id, "Stop", {});
    await c.message("inbox", (m) => stateOf(m, first.id) === "finished");
    expect(seen).toMatchObject({ held: 1, released: 0 });
    expect(told(c)).toEqual([{ choice: "working", held: true }]);
    if (end === "asks a permission") d.agentEvent(second.id, "PermissionRequest", {});
    if (end === "exits") c.send({ type: "input", id: second.id, data: "go\n" });
    if (end === "is closed") c.send({ type: "close", id: second.id });
    // The person presses Esc during the pane's Bash call, which its session log tells and no hook does.
    if (end === "is interrupted") await interruptToolCall(d, second.id, sessionLog(cleanups));
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
    // A pane that exited keeps `working` as its last state, and no longer counts.
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "working", held: false });
  });

  it.each([
    ["finishes", {}, "finished"],
    ["fails", { fail: "exit" }, "failed"],
  ] as const)("holds while a headless session works, with no pane working, and releases the hold when it %s", async (_, adapter, last) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { daemon: d, c, both, seen } = await held({ worktreesRoot: made.root, roleAdapter: fakeAdapter({ ...adapter, delayMs: 100 }) });
    c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title: "Asked in", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(seen.held).toBe(0);
    await d.startRoleSession(workItem.id, "Which owl?", PROOFER);
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await c.message("headless", (m) => m.headless.state === last);
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });

  it("holds under `always` with no session, tells every client the choice and the hold in one message, still asks to exit once it is idle, and releases the hold when it closes", async () => {
    let idle = 0;
    const { daemon: d, c, bystander, both, seen } = await held({ idleExitMs: 100, onIdle: () => idle++ });
    bystander.send({ type: "setKeepAwake", choice: "always" });
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "always", held: true });
    for (const each of both) expect(told(each)).toEqual([{ choice: "always", held: true }]);
    c.socket.close();
    bystander.socket.close();
    // A wait that measures time on purpose: the idle limit passes within it once both clients left, and a second call of `onIdle` would have come in it too.
    await pause(400);
    expect(idle).toBe(1);
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await d.close();
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });

  it("releases the hold of a working pane when a client chooses `never`, and holds for no pane that begins to work afterwards", async () => {
    const { c, both, seen, workingPane } = await held();
    await workingPane();
    expect(seen).toMatchObject({ held: 1, released: 0 });
    c.send({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect((await each.message("keepAwake", (m) => m.keepAwake.choice === "never")).keepAwake).toEqual({ choice: "never", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
    await workingPane();
    expect(seen).toMatchObject({ held: 1, released: 1 });
    for (const each of both) expect(told(each)).toEqual([{ choice: "working", held: true }, { choice: "never", held: false }]);
  });

  it("tells every client of a choice that leaves the hold as it was, and holds again for a working pane when the choice returns to `working`", async () => {
    const { c, both, seen, workingPane } = await held();
    c.send({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "never", held: false });
    await workingPane();
    expect(seen.held).toBe(0);
    c.send({ type: "setKeepAwake", choice: "working" });
    for (const each of both) expect((await each.message("keepAwake", (m) => m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen).toMatchObject({ held: 1, released: 0 });
  });

  it("holds from its start, and says so in `ready`, where the daemon before it on the same run folder was told `always`, from a file the user alone can read", async () => {
    const runDir = runFolder();
    const before = await held({ runDir });
    before.c.send({ type: "setKeepAwake", choice: "always" });
    await before.c.message("keepAwake");
    await before.daemon.close();
    expect(readFileSync(join(runDir, "keep-awake.json"), "utf8")).toBe('{"choice":"always"}');
    expect(statSync(join(runDir, "keep-awake.json")).mode & 0o777).toBe(0o600);

    const { holdAwake, seen } = holder();
    const { url } = await daemon({ runDir, holdAwake });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
  });

  it.each([
    ["a choice that is none of the three", '{"choice":"sometimes"}'],
    ["text that is no JSON", "always"],
    ["JSON that is no record", "null"],
  ])("reads a file that holds %s as the choice `working`", async (_, text) => {
    const runDir = runFolder();
    writeFileSync(join(runDir, "keep-awake.json"), text);
    const { ready, seen } = await held({ runDir });
    expect(ready.keepAwake).toEqual({ choice: "working", held: false });
    expect(seen.held).toBe(0);
  });

  it("tells no client and writes no file for a choice that is none of the three, and for the choice that already stands", async () => {
    const runDir = runFolder();
    const { both, seen, sendAndWait } = await held({ runDir });
    await sendAndWait({ type: "setKeepAwake", choice: "sometimes" });
    await sendAndWait({ type: "setKeepAwake" });
    await sendAndWait({ type: "setKeepAwake", choice: "working" });
    for (const each of both) expect(told(each)).toEqual([]);
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
    expect(seen.held).toBe(0);
    // The choice still stands, and the daemon still takes one of the three.
    await sendAndWait({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect(told(each)).toEqual([{ choice: "never", held: false }]);
    expect(readFileSync(join(runDir, "keep-awake.json"), "utf8")).toBe('{"choice":"never"}');
  });

  it("tells every client when the hold ends by itself, releases nothing, and holds again when another pane's agent begins to work", async () => {
    const { both, seen, workingPane } = await held();
    await workingPane();
    seen.lose();
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await workingPane();
    for (const each of both) await each.until(() => (told(each).length === 3 ? true : undefined));
    expect(seen).toMatchObject({ held: 2, released: 0 });
    for (const each of both) expect(told(each).map((k) => k.held)).toEqual([true, false, true]);
  });

  it("holds nothing, and tells no client of a hold, where the holder reports the hold lost before it returns", async () => {
    let asked = 0;
    const { both, workingPane, ready } = await held({
      holdAwake: (lost) => {
        asked++;
        lost();
        return { release: () => undefined };
      },
    });
    expect(ready.keepAwake).toEqual({ choice: "working", held: false });
    await workingPane();
    expect(asked).toBeGreaterThan(0);
    for (const each of both) expect(told(each)).toEqual([]);
  });

  it("takes no loss of a hold it released for the loss of the hold that stands", async () => {
    const { url, c, both, seen } = await held();
    c.send({ type: "setKeepAwake", choice: "always" });
    await c.message("keepAwake", (m) => m.keepAwake.held);
    const loseFirst = seen.lose;
    c.send({ type: "setKeepAwake", choice: "never" });
    await c.message("keepAwake", (m) => m.keepAwake.choice === "never");
    c.send({ type: "setKeepAwake", choice: "always" });
    for (const each of both) await each.until(() => (told(each).length === 3 ? true : undefined));
    loseFirst();
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
    for (const each of both) expect(told(each).map((k) => k.held)).toEqual([true, false, true]);
    expect(seen).toMatchObject({ held: 2, released: 1 });
  });

  it("holds the display too and wakes it once at each heavy command's start while one holds a turn, releases the display's hold with the last heavy command, keeps the hold from idle sleep a working pane wants, and asks nothing under `never` (scenario J)", async () => {
    const { daemon: d, c, seen, workingPane } = await held();
    const giver = d.turnGiver();
    const ask = (name: string) => giver.ask({ folder: `/elsewhere/${name}`, name, place: "build", alone: false });
    // Under `working`, with no session working, a heavy command alone holds the Mac and its display.
    const first = await ask("first").turn;
    expect((await c.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    const second = ask("second");
    first?.end();
    (await second.turn)?.end();
    expect((await c.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1, displays: [true], wakes: 2 });
    // A pane that works holds the Mac from idle sleep, and a heavy command adds the display to that hold until it ends.
    await workingPane();
    const third = await ask("third").turn;
    await c.until(() => (seen.held === 3 ? true : undefined));
    third?.end();
    await c.until(() => (seen.held === 4 ? true : undefined));
    expect(seen).toMatchObject({ held: 4, released: 3, displays: [true, false, true, false], wakes: 3 });
    // Under `never` nothing is held and no display is woken, whatever runs.
    c.send({ type: "setKeepAwake", choice: "never" });
    await c.message("keepAwake", (m) => m.keepAwake.choice === "never");
    const fourth = await ask("fourth").turn;
    // A wait that measures time on purpose: the heavy command holds its turn within it, and under `never` nothing is held.
    await pause(100);
    fourth?.end();
    // A wait that measures time on purpose: a hold or a wake at the turn's end would have come within it.
    await pause(100);
    expect(seen).toMatchObject({ held: 4, released: 4, displays: [true, false, true, false], wakes: 3 });
  });

  it("holds nothing once it closed, though its choice is `always` and a pane's process ends afterwards", async () => {
    const { daemon: d, c, seen, pane } = await held();
    await pane();
    c.send({ type: "setKeepAwake", choice: "always" });
    await c.message("keepAwake", (m) => m.keepAwake.held);
    await d.close();
    // A wait that measures time on purpose: a hold after the close, at the pane's end, would have come within it.
    await pause(300);
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });

  it("sends no `keepAwake` in `ready`, and takes no choice, where it is given no holder", async () => {
    const runDir = runFolder();
    const { url } = await daemon({ runDir });
    const c = await client(url);
    expect(Object.keys(await c.message("ready")).sort()).toEqual(["accounts", "agentNotice", "answersUnknown", "archived", "defaultAccountId", "headless", "lastLook", "paneKinds", "refreshesUsage", "repositories", "sessions", "stageModels", "type", "workItems"]);
    c.send({ type: "setKeepAwake", choice: "always" });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 999 });
    await c.message("error", (m) => m.requestId === 1);
    expect(told(c)).toEqual([]);
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
    expect("keepAwake" in (await (await client(url)).message("ready"))).toBe(false);
  });

  it("stays up and keeps the choice where its run folder cannot be written, and says so in its log", async () => {
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const { url, c, seen } = await held({ runDir: join(runFolder(), "removed") });
    c.send({ type: "setKeepAwake", choice: "always" });
    expect((await c.message("keepAwake")).keepAwake).toEqual({ choice: "always", held: true });
    expect(seen.held).toBe(1);
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the choice of when to keep the Mac awake was not written: /)]);
  });
});

describe("the caps on the machine", () => {
  const START = { type: "start", cols: 80, rows: 24 };
  /** The owner's Mac as the framer's probe read it: 36 GB, 12 cores of which 6 are performance cores, and 25.1 GB free. */
  const READING: MachineReading = { memoryBytes: 38_654_705_664, cores: 12, performanceCores: 6, load: 3.9, disk: { freeBytes: 25_088_950_272, totalBytes: 494_384_795_648 } };
  /** What the daemon proposes on that reading, with one work item standing and nothing measured. */
  const PROPOSED: Machine = {
    reading: READING,
    agents: { proposed: 6, byCores: 6, byMemory: 27, set: null, running: 0, perAgentBytes: 679 * 1024 ** 2, measured: 0, queue: [] },
    worktrees: { proposed: null, set: null, standing: 1, perWorktreeBytes: null, keepFreeBytes: 10_000_000_000 },
    panes: { proposed: 8, set: null },
    heavy: { proposed: 1, byCores: 1, byMemory: 2, set: null, queue: [] },
    scrollback: { proposed: 5000, set: null },
  };
  const told = (c: { messages: ServerMessage[] }): Machine[] => c.messages.flatMap((m) => (m.type === "machine" ? [m.machine] : []));

  /** A reader that gives `READING` and notes the folder of each read. */
  function reader() {
    const reads: string[] = [];
    const machine: MachineReader = {
      read: (folder) => {
        reads.push(folder);
        return READING;
      },
      // No process of an agent is read: the fake adapter starts none, and a pane's measure is the case's own.
      memoryOf: () => Promise.resolve(new Map()),
      // No worktree is measured: a measure is the case's own.
      sizeOf: () => Promise.resolve(null),
    };
    return { machine, reads };
  }

  /** A daemon given a reader, with a work item, a run folder of its own and two clients, and panes whose process ends when a line arrives. */
  async function machined(options: Partial<DaemonOptions> = {}) {
    const { machine, reads } = reader();
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }), ...options });
    const c = await client(url);
    const ready = await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    return { daemon: d, url, runDir, root: made.root, reads, c, bystander, both: [c, bystander], ready };
  }

  it("sends in `ready` what it read of the machine, the worktrees' folder's disk among it, and each cap's proposal with the numbers it came from, each cap following its proposal (scenario 1)", async () => {
    const { ready, reads, root } = await machined();
    expect(ready.machine).toEqual(PROPOSED);
    // Once at the daemon's start, and again at each of the two hellos.
    expect(reads).toEqual([root, root, root]);
  });

  it("takes a cap a person sets, tells every client after its `done`, keeps it in `limits.json` for the daemon started next on the run folder, and follows the proposal again once the cap is set to null (scenario 3)", async () => {
    const { daemon: d, runDir, c, both } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    for (const each of both) expect((await each.message("machine")).machine.agents).toEqual({ ...PROPOSED.agents, set: 3 });
    const done = c.messages.findIndex((m) => m.type === "done" && m.requestId === 1);
    expect(done).toBeGreaterThan(-1);
    expect(done).toBeLessThan(c.messages.findIndex((m) => m.type === "machine"));
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"agents":3}');
    expect(statSync(join(runDir, "limits.json")).mode & 0o777).toBe(0o600);
    // A field that is absent is left as it is.
    c.send({ type: "setCaps", requestId: 2, panes: 12 });
    expect((await c.message("machine", (m) => m.machine.panes.set === 12)).machine).toMatchObject({ agents: { set: 3 }, worktrees: { set: null }, panes: { proposed: 8, set: 12 } });
    await d.close();

    const { machine } = reader();
    const { url: again } = await daemon({ runDir, machine });
    expect((await (await client(again)).message("ready")).machine).toMatchObject({ agents: { proposed: 6, set: 3 }, panes: { proposed: 8, set: 12 } });
  });

  it("follows the proposal again where a person sets a cap to null, and writes the file without it", async () => {
    const { runDir, c, bystander } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3, worktrees: 40 });
    await bystander.message("machine");
    c.send({ type: "setCaps", requestId: 2, agents: null });
    expect((await bystander.message("machine", (m) => m.machine.agents.set === null)).machine).toMatchObject({ agents: { proposed: 6, set: null }, worktrees: { set: 40 } });
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"worktrees":40}');
  });

  it.each([
    ["no whole number", { agents: 2.5 }, "The cap on agents at once is a whole number from 1."],
    ["a number under 1", { worktrees: 0 }, "The cap on worktrees is a whole number from 1."],
    ["a number given as text", { agents: "3" }, "The cap on agents at once is a whole number from 1."],
    ["a cap on panes over 16, beside a value it would take", { agents: 3, panes: 17 }, "The cap on panes side by side is a whole number from 1 to 16."],
    ["a scrollback under 1,000 lines", { scrollback: 999 }, "The scrollback is a whole number from 1,000 to 50,000."],
    ["a scrollback over 50,000 lines", { scrollback: 50_001 }, "The scrollback is a whole number from 1,000 to 50,000."],
  ])("refuses %s with a sentence, and changes, writes and tells nothing", async (_, caps, sentence) => {
    const { runDir, c, both } = await machined();
    c.send({ type: "setCaps", requestId: 7, ...caps });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe(sentence);
    c.send({ type: "readMachine" });
    expect((await c.message("machine")).machine).toEqual(PROPOSED);
    for (const each of both) expect(told(each)).toHaveLength(each === c ? 1 : 0);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
  });

  it("answers `done`, and tells and writes nothing, where a cap is set to the value it holds", async () => {
    const { runDir, c, bystander } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    await bystander.message("machine");
    rmSync(join(runDir, "limits.json"));
    c.send({ type: "setCaps", requestId: 2, agents: 3, worktrees: null });
    await c.message("done", (m) => m.requestId === 2);
    bystander.send({ type: "readMachine" });
    expect((await bystander.message("machine", (m) => m.machine.agents.set === 3 && told(bystander).length === 2)).machine.agents.set).toBe(3);
    expect(told(c)).toHaveLength(1);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
  });

  it("keeps a cap in memory and stays up where its run folder cannot be written, and says so in its log", async () => {
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const unwritable = mkdtempSync(join(tmpdir(), "owlery-caps-"));
    cleanups.push(() => removeFolder(unwritable));
    const { url, c } = await machined({ runDir: join(unwritable, "removed") });
    c.send({ type: "setCaps", requestId: 1, panes: 2 });
    await c.message("done", (m) => m.requestId === 1);
    expect((await c.message("machine")).machine.panes.set).toBe(2);
    expect((await (await client(url)).message("ready")).machine?.panes.set).toBe(2);
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the caps on the machine were not written: /)]);
  });

  it("counts a headless session while it works, and tells every client when it starts and when it ends", async () => {
    const { daemon: d, c, both } = await machined({ roleAdapter: fakeAdapter({ delayMs: 200 }) });
    await d.startRoleSession(1, "Which file?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    for (const each of both) await each.message("machine", (m) => m.machine.agents.running === 0);
    for (const each of both) expect(told(each).map((m) => m.agents.running)).toEqual([1, 0]);
  });

  it("reads the machine again at a `readMachine`, and sends what it read to the client that asked alone", async () => {
    const { reads, c, bystander } = await machined();
    const before = reads.length;
    c.send({ type: "readMachine" });
    expect((await c.message("machine")).machine).toEqual(PROPOSED);
    expect(reads.length).toBe(before + 1);
    bystander.send({ type: "setCaps", requestId: 3, panes: 2 });
    await bystander.message("machine");
    expect(told(bystander)).toHaveLength(1);
    expect(told(c).map((m) => m.panes.set)).toEqual([null, 2]);
  });

  it("gives as many heavy commands a turn at once as the limit says, the default from the reading and then the value a person sets, which outlives the daemon, and tells every client the queue of heavy commands (scenario E)", async () => {
    const { daemon: d, runDir, c, both, ready } = await machined();
    const worktree = ready.workItems[0]?.worktree ?? "";
    const giver = d.turnGiver();
    const first = await giver.ask({ folder: worktree, name: "test", place: "build", alone: false }).turn;
    const second = giver.ask({ folder: "/elsewhere", name: "install", place: "outside", alone: false });
    expect(second.waits).toBe(true);
    for (const each of both) {
      const queue = (await each.message("machine", (m) => m.machine.heavy.queue.length === 2)).machine.heavy.queue;
      expect(queue.map(({ workItemId, folder, name, place, state }) => ({ workItemId, folder, name, place, state }))).toEqual([
        { workItemId: 1, folder: worktree, name: "test", place: "build", state: "running" },
        { workItemId: null, folder: "/elsewhere", name: "install", place: "outside", state: "waiting" },
      ]);
    }
    // A value over the machine's 12 cores is refused, and nothing changes.
    c.send({ type: "setCaps", requestId: 1, heavyCommands: 13 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("The limit on heavy commands at once is a whole number from 1 to 12.");
    c.send({ type: "setCaps", requestId: 2, heavyCommands: 2 });
    // The raised limit gives the command that waited its turn at once.
    expect(await second.turn).not.toBeNull();
    expect((await c.message("machine", (m) => m.machine.heavy.set === 2 && m.machine.heavy.queue.every(({ state }) => state === "running"))).machine.heavy.set).toBe(2);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"heavyCommands":2}');
    first?.end();
    (await second.turn)?.end();
    await d.close();

    // The daemon started next on the run folder gives two turns at once.
    const { machine } = reader();
    const { daemon: again, url } = await daemon({ runDir, machine });
    expect((await (await client(url)).message("ready")).machine?.heavy).toMatchObject({ proposed: 1, set: 2 });
    const next = again.turnGiver();
    const one = await next.ask({ folder: "/a", name: "test", place: "outside", alone: false }).turn;
    const two = next.ask({ folder: "/b", name: "test", place: "outside", alone: false });
    expect(two.waits).toBe(false);
    one?.end();
    (await two.turn)?.end();
    await again.close();

    // A value over the machine's cores, written by hand, is read as none, and the daemon follows the default of 1.
    writeFileSync(join(runDir, "limits.json"), '{"heavyCommands":13}');
    const { daemon: third, url: thirdUrl } = await daemon({ runDir, machine: reader().machine });
    expect((await (await client(thirdUrl)).message("ready")).machine?.heavy).toMatchObject({ proposed: 1, set: null });
    const held = await third.turnGiver().ask({ folder: "/a", name: "test", place: "outside", alone: false }).turn;
    expect(third.turnGiver().ask({ folder: "/b", name: "test", place: "outside", alone: false }).waits).toBe(true);
    held?.end();
  });

  /** A pane's process that prints, at each number it reads, as many `x` and then a `!`, with no line break, so the output a pane's buffer keeps is cut at its count of characters. */
  const PRINTS = { command: "/bin/sh", args: ["-c", "stty -echo; while read n; do head -c \"$n\" /dev/zero | tr '\\0' x; printf '!'; done"], env: {} };
  /** Has the pane print `count` characters and a `!`, and waits until the client has its `!` number `printed`. */
  const print = async (c: Awaited<ReturnType<typeof client>>, id: number, count: number, printed: number): Promise<void> => {
    c.send({ type: "input", id, data: `${String(count)}\r` });
    await c.until(() => (c.messages.reduce((marks, m) => marks + (m.type === "output" && m.id === id ? m.data.split("!").length - 1 : 0), 0) >= printed ? true : undefined), 20_000);
  };
  /** What the daemon replays of a pane to a client that attaches it now. */
  const replayOf = async (c: Awaited<ReturnType<typeof client>>, id: number): Promise<string> => {
    const replays = () => c.messages.filter((m): m is Extract<ServerMessage, { type: "replay" }> => m.type === "replay" && m.id === id);
    const before = replays().length;
    c.send({ type: "attach", id });
    return (await c.until(() => replays()[before], 20_000)).data;
  };

  it("keeps 256 characters of each pane's output for each line of the scrollback, 1,280,000 at its default of 5,000 lines (scenario B1)", async () => {
    const { c } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_500_000, 1);
    const replay = await replayOf(c, id);
    expect(replay.length).toBe(1_280_000);
    expect(replay.endsWith("x!")).toBe(true);
  });

  it("moves the limit of every live pane's buffer when a person sets the scrollback, drops the older output at once where it is smaller, gives a pane started later the same, and keeps the value for the daemon started next (scenario B2)", async () => {
    const { daemon: d, runDir, c, bystander } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_000_000, 1);
    // A smaller scrollback drops what its 256 characters a line do not hold, with nothing printed since.
    c.send({ type: "setCaps", requestId: 2, scrollback: 1000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 1000);
    expect((await replayOf(c, id)).length).toBe(256_000);
    // A larger one keeps more of what is printed afterwards.
    c.send({ type: "setCaps", requestId: 3, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"scrollback":20000}');
    await print(c, id, 2_000_000, 2);
    expect((await replayOf(c, id)).length).toBe(256_000 + 2_000_001);
    // "Use the default" returns it to 5,000 lines, and the buffer that held more drops its older output.
    c.send({ type: "setCaps", requestId: 4, scrollback: null });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === null && told(bystander).length === 3);
    expect((await replayOf(c, id)).length).toBe(1_280_000);
    c.send({ type: "setCaps", requestId: 5, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000 && told(bystander).length === 4);
    await d.close();

    // The daemon started next on the run folder reads it, and a pane it starts keeps 5,120,000 characters.
    const { url } = await daemon({ runDir, machine: reader().machine, commandFor: () => PRINTS });
    const again = await client(url);
    expect((await again.message("ready")).machine?.scrollback).toEqual({ proposed: 5000, set: 20_000 });
    again.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const pane = (await again.message("started", (m) => m.requestId === 1)).session.id;
    await print(again, pane, 5_500_000, 1);
    expect((await replayOf(again, pane)).length).toBe(5_120_000);
  });

  it("answers a `readHeavyRuns` with one row for each command of each repository the runs' file holds, to the client that asked alone (scenario I)", async () => {
    const { runDir, c, bystander, ready } = await machined();
    const item = ready.workItems[0];
    const run = { askedAt: 0, beside: false, alone: false, load: 2, exitCode: 0 };
    // The longest run comes first, the most memory and the highest load in different runs, and a folder no work item names is a row of its own for each folder.
    const lines = [
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 180_000, peakMemory: 1024 ** 3, highestLoad: 13.1 },
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 60_000, peakMemory: 2 * 1024 ** 3, highestLoad: 9.5 },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/scratch", name: "test", startedAt: 0, endedAt: 5_000, peakMemory: null, highestLoad: null, exitCode: null },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/other", name: "test", startedAt: 0, endedAt: 7_000, peakMemory: null, highestLoad: 4, exitCode: 1 },
    ];
    writeFileSync(join(runDir, "heavy-runs.jsonl"), lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
    c.send({ type: "readHeavyRuns" });
    expect((await c.message("heavyRuns")).runs).toEqual([
      { repo: item?.repo, repoName: item?.repoName, name: "Broad gate", runs: 2, longestMs: 180_000, mostMemory: 2 * 1024 ** 3, highestLoad: 13.1 },
      { repo: null, repoName: "scratch", name: "test", runs: 1, longestMs: 5_000, mostMemory: null, highestLoad: null },
      { repo: null, repoName: "other", name: "test", runs: 1, longestMs: 7_000, mostMemory: null, highestLoad: 4 },
    ]);
    expect(bystander.messages.some((m) => m.type === "heavyRuns")).toBe(false);
  });

  it("tells every client the count of the agents that run when a pane of a kind that reports its state opens and when its process ends, and nothing when a shell opens", async () => {
    const { c, both } = await machined();
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 1);
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 2)).session;
    for (const each of both) expect((await each.message("machine")).machine.agents.running).toBe(1);
    c.send({ type: "input", id: pane.id, data: "\n" });
    for (const each of both) await each.message("machine", (m) => m.machine.agents.running === 0);
    for (const each of both) expect(told(each).map((m) => m.agents.running)).toEqual([1, 0]);
  });

  it("sends no `machine` in `ready` nor a disk with a plan, takes no cap, reads nothing and writes no file where it is given no reader (scenario 10)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    expect("machine" in (await c.message("ready"))).toBe(false);
    c.send({ type: "readMachine" });
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("This daemon keeps no cap on the machine.");
    expect(told(c)).toEqual([]);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
    c.send({ type: "planWorkItem", requestId: 2, repo: made.repo, title: "Next" });
    expect("disk" in (await c.message("workItemPlan", (m) => m.requestId === 2))).toBe(false);
  });

  /** An adapter that answers as the fake does, each event `delayMs` after the one before, and notes the prompt of each run it starts. */
  function noting(delayMs = 0) {
    const fake = fakeAdapter({ delayMs });
    const starts: string[] = [];
    const roleAdapter: RoleAdapter = { ...fake, start: (options, listener) => (starts.push(startedWith(options)), fake.start(options, listener)) };
    return { roleAdapter, starts };
  }

  /** A daemon whose cap on agents a person set to 1, with a live Claude Code pane that takes that place and ends when a line is typed into it. */
  async function atCap(options: Partial<DaemonOptions> = {}) {
    const made = await machined(options);
    made.c.send({ type: "setCaps", requestId: 900, agents: 1 });
    await made.c.message("done", (m) => m.requestId === 900);
    made.c.send({ ...START, kind: "claude", requestId: 901, workItemId: 1 });
    const pane = (await made.c.message("started", (m) => m.requestId === 901)).session;
    await made.c.message("machine", (m) => m.machine.agents.running === 1);
    return { ...made, pane };
  }

  /** The newest a client was told of a headless session. */
  const newest = (c: { messages: ServerMessage[] }, id: number): HeadlessInfo | undefined => c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === id ? [m.headless] : [])).at(-1);
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  it("lists a headless session started while the agents are at the cap as queued, starts no process for it, and tells every client the queue (scenario 4)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, bystander } = await atCap({ roleAdapter, now: () => 1_000 });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    expect(headless).toMatchObject({ state: "queued", queuedAt: 1_000, startedAt: 1_000, stopped: null });
    expect((await bystander.message("machine", (m) => m.machine.agents.queue.length === 1)).machine.agents).toMatchObject({ running: 1, queue: [headless.id] });
    // A wait that measures time on purpose: a queued session that started would have started within it.
    await pause(100);
    expect(starts).toEqual([]);
    expect(newest(bystander, headless.id)?.state).toBe("queued");
  });

  it("opens a pane a person asks for at the cap, and counts it (scenario 8)", async () => {
    const { c, bystander } = await atCap();
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    expect((await c.message("started", (m) => m.requestId === 1)).session.alive).toBe(true);
    expect((await bystander.message("machine", (m) => m.machine.agents.running === 2)).machine.agents).toMatchObject({ running: 2, set: 1, queue: [] });
  });

  it("starts a queued session when a place frees, with its start's time, and runs its time limit and its entry in the ledger from there, the head its worktree names then among it (scenarios 5 and 7, and scenario 1 of #425)", async () => {
    let clock = 1_000;
    const { roleAdapter, starts } = noting(1_000);
    const { daemon: d, c, pane, ready } = await atCap({ roleAdapter, now: () => clock, headlessLimitMs: 400 });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    // A wait that measures time on purpose: it is longer than the time limit, and a session that waits runs no limit.
    await pause(600);
    expect(newest(c, headless.id)?.state).toBe("queued");
    // The worktree moves on while the session waits for the machine, so its entry names the head its run started on.
    const worktree = ready.workItems.find((each) => each.id === 1)?.worktree ?? "";
    writeFileSync(join(worktree, "moved.txt"), "Moved on\n");
    git(worktree, "add", "moved.txt");
    git(worktree, "commit", "--quiet", "-m", "chore: move on while the session waits");
    const moved = git(worktree, "rev-parse", "HEAD").trim();
    clock = 5_000;
    c.send({ type: "input", id: pane.id, data: "\n" });
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "working")).headless).toMatchObject({ startedAt: 5_000, queuedAt: 1_000 });
    // The run starts once git has named the repository's folder the proofer's commands are refused.
    await vi.waitFor(() => expect(starts).toEqual(["Which file?"]), { timeout: 5000, interval: 50 });
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless.stopped).toBe("limit");
    c.send({ type: "readLedger", requestId: 2, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 2)).entries.map(({ startedAt, stopped, head }) => ({ startedAt, stopped, head }))).toEqual([{ startedAt: 5_000, stopped: "limit", head: moved }]);
  });

  it("starts a queued session where a person raises the cap (scenario 5)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, c } = await atCap({ roleAdapter });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    c.send({ type: "setCaps", requestId: 2, agents: 2 });
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    expect(starts).toEqual(["Which file?"]);
    expect((await c.message("machine", (m) => m.machine.agents.set === 2)).machine.agents.queue).toEqual([]);
  });

  it("ends a queued session at a stop and at an archive, with no entry in the ledger, and starts none in its place while the agents stay at the cap (scenario 9)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, c, pane } = await atCap({ roleAdapter });
    const first = await d.startRoleSession(1, "First?", PROOFER);
    const second = await d.startRoleSession(1, "Second?", PROOFER);
    await c.message("machine", (m) => m.machine.agents.queue.length === 2);
    const before = c.messages.length;
    c.send({ type: "stopHeadless", requestId: 3, id: first.id });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("headless", (m) => m.headless.id === first.id && m.headless.state === "failed")).headless).toMatchObject({ stopped: "request", error: "the session was stopped at a request before it finished" });
    const left = await c.until(() => c.messages.slice(before).find((m): m is Extract<ServerMessage, { type: "machine" }> => m.type === "machine"));
    expect(left.machine.agents).toMatchObject({ running: 1, queue: [second.id] });
    // A wait that measures time on purpose: a queued session that started would have started within it.
    await pause(100);
    expect(starts).toEqual([]);
    expect(newest(c, second.id)?.state).toBe("queued");
    // An archive names the queued session among what runs, and ends it before the pane, whose end frees a place.
    c.send({ type: "archiveWorkItem", requestId: 4, id: 1, running: { panes: [], headless: [] } });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("A session started since you looked. Read it again.");
    c.send({ type: "archiveWorkItem", requestId: 5, id: 1, running: { panes: [pane.id], headless: [second.id] } });
    await c.message("done", (m) => m.requestId === 5);
    expect(newest(c, second.id)).toMatchObject({ state: "failed", stopped: "request" });
    expect(starts).toEqual([]);
    c.send({ type: "readLedger", requestId: 6, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 6)).entries).toEqual([]);
  });

  it("starts a session while one place under the cap is free, lists it as working with no `queuedAt`, and queues the next once the agents are at the cap (scenario 6)", async () => {
    const { roleAdapter, starts } = noting(1_000);
    const { daemon: d, c } = await machined({ roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 2 });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 2);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const first = await d.startRoleSession(1, "First?", PROOFER);
    expect(first.state).toBe("working");
    expect("queuedAt" in first).toBe(false);
    await c.message("headless", (m) => m.headless.id === first.id);
    expect(c.messages.some((m) => m.type === "headless" && m.headless.id === first.id && m.headless.state === "queued")).toBe(false);
    expect((await d.startRoleSession(1, "Second?", PROOFER)).state).toBe("queued");
    // The first run starts once git has named the repository's folder the proofer's commands are refused.
    await vi.waitFor(() => expect(starts).toEqual(["First?"]), { timeout: 5000, interval: 50 });
  });

  it("ends a work item's queued session before its working one at an archive, so the place the working one frees starts none of them, and writes the one entry of the run that ran (scenario 9)", async () => {
    const { roleAdapter, starts } = noting(1_000);
    const { daemon: d, c } = await machined({ roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    const first = await d.startRoleSession(1, "First?", PROOFER);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const second = await d.startRoleSession(1, "Second?", PROOFER);
    expect(second.state).toBe("queued");
    c.send({ type: "archiveWorkItem", requestId: 4, id: 1, running: { panes: [], headless: [first.id, second.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The first run starts once git has named the repository's folder the proofer's commands are refused, which can be after the archive ended the session.
    await vi.waitFor(() => expect(starts).toEqual(["First?"]), { timeout: 5000, interval: 50 });
    expect(c.messages.some((m) => m.type === "headless" && m.headless.id === second.id && m.headless.state === "working")).toBe(false);
    expect(newest(c, second.id)).toMatchObject({ state: "failed", stopped: "request" });
    c.send({ type: "readLedger", requestId: 5, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 5)).entries).toHaveLength(1);
  });

  it("refuses to remove an account a queued session would run under, naming the session (scenario 9)", async () => {
    const { roleAdapter } = noting();
    const { daemon: d, c } = await atCap({ roleAdapter });
    // The account is named by its folder's last name.
    const holder = mkdtempSync(join(tmpdir(), "owlery-account-"));
    cleanups.push(() => removeFolder(holder));
    const folder = join(holder, "Work");
    mkdirSync(folder);
    c.send({ type: "addAccount", requestId: 1, folder });
    await c.message("done", (m) => m.requestId === 1);
    expect(await d.startRoleSession(1, "Which file?", PROOFER, 1)).toMatchObject({ state: "queued", accountId: 1 });
    c.send({ type: "removeAccount", requestId: 3, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe(`"Work" is not removed while something runs under it: the proofer's session in "Pane work".`);
  });

  it("reads the memory of a working headless session's own process, as its adapter hands it over", async () => {
    const asked: number[][] = [];
    const fake = fakeAdapter({ delayMs: 400 });
    const roleAdapter: RoleAdapter = { ...fake, start: async (options, listener) => ({ ...(await fake.start(options, listener)), pid: 4242 }) };
    const machine: MachineReader = { read: () => READING, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => (asked.push([...pids]), new Map(pids.map((pid) => [pid, 700 * 1024]))) };
    const { daemon: d, c } = await machined({ roleAdapter, machine, measureMs: 50 });
    await d.startRoleSession(1, "Which file?", PROOFER);
    expect((await c.message("machine", (m) => m.machine.agents.measured === 1)).machine.agents.measured).toBe(1);
    expect(asked[0]).toEqual([4242]);
  });

  it("starts a queued session where a measure raises the proposal above the agents that run", async () => {
    // 2 GB of memory and 6 performance cores: 1,024 MB at 679 MB an agent proposes 1, and at 100 MB, once five are measured, 6.
    const small: MachineReading = { ...READING, memoryBytes: 2 * 1024 ** 3 };
    const machine: MachineReader = { read: () => small, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => new Map(pids.map((pid) => [pid, 100 * 1024])) };
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    writeFileSync(join(runDir, "agent-memory.json"), JSON.stringify([100 * 1024, 100 * 1024, 100 * 1024, 100 * 1024]));
    const { roleAdapter, starts } = noting();
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, measureMs: 200, roleAdapter });
    const c = await client(url);
    expect((await c.message("ready")).machine?.agents.proposed).toBe(1);
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 1);
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    expect(headless.state).toBe("queued");
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    expect(starts).toEqual(["Which file?"]);
  });

  it("queues nothing where it is given no reader of the machine", async () => {
    const { roleAdapter, starts } = noting();
    const { d, c } = await daemonWithWorkItem(paneWork, { roleAdapter }).then(async ({ daemon: d, url }) => ({ d, c: await client(url) }));
    await c.message("ready");
    for (const requestId of [1, 2, 3]) c.send({ ...START, kind: "claude", requestId, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 3);
    expect((await d.startRoleSession(1, "Which file?", PROOFER)).state).toBe("working");
    // The run starts once git has named the repository's folder the proofer's commands are refused.
    await vi.waitFor(() => expect(starts).toEqual(["Which file?"]), { timeout: 5000, interval: 50 });
  });

  it("reads once a minute the resident memory of each agent's own process while one lives, keeps each agent's highest in `agent-memory.json`, and proposes from it once five are measured (scenario 2, the store)", async () => {
    const asked: number[][] = [];
    const readings = [600, 700, 650];
    const machine: MachineReader = {
      read: () => READING,
      sizeOf: () => Promise.resolve(null),
      memoryOf: async (pids) => {
        asked.push([...pids]);
        const kilobytes = (readings.shift() ?? 650) * 1024;
        return new Map(pids.map((pid) => [pid, kilobytes]));
      },
    };
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    // Four agents a daemon before this one measured, kept in the run folder.
    writeFileSync(join(runDir, "agent-memory.json"), JSON.stringify([500 * 1024, 520 * 1024, 540 * 1024, 560 * 1024]));
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine, measureMs: 50, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const c = await client(url);
    expect((await c.message("ready")).machine?.agents).toMatchObject({ measured: 4, perAgentBytes: 679 * 1024 ** 2 });
    // A wait that measures time on purpose: a read of an agent's memory would have come within it.
    await pause(150);
    // No agent lives, so nothing is read.
    expect(asked).toEqual([]);
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 1)).session;
    const measured = await c.message("machine", (m) => m.machine.agents.measured === 5 && m.machine.agents.perAgentBytes === 700 * 1024 ** 2);
    // 18,432 MB, half of 36 GB, holds 26 agents at 700 MB, more than the 6 performance cores.
    expect(measured.machine.agents).toMatchObject({ proposed: 6, byMemory: 26 });
    expect(asked[0]).toHaveLength(1);
    c.send({ type: "input", id: pane.id, data: "\n" });
    await c.message("machine", (m) => m.machine.agents.running === 0);
    const after = asked.length;
    // A wait that measures time on purpose: a read after the last agent ended would have come within it.
    await pause(150);
    expect(asked.length).toBe(after);
    expect(JSON.parse(readFileSync(join(runDir, "agent-memory.json"), "utf8"))).toEqual([500 * 1024, 520 * 1024, 540 * 1024, 560 * 1024, 700 * 1024]);
    expect(statSync(join(runDir, "agent-memory.json")).mode & 0o777).toBe(0o600);
  });

  it("tells the store at each reading which agents live, so it forgets an agent that ended, the last one once none lives", async () => {
    const living = vi.spyOn(AgentMemoryStore.prototype, "keepLiving");
    cleanups.push(() => living.mockRestore());
    const machine: MachineReader = { read: () => READING, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => new Map(pids.map((pid) => [pid, 700 * 1024])) };
    const { c } = await machined({ machine, measureMs: 50 });
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 1)).session;
    await c.until(() => living.mock.calls.some(([names]) => names.has(`pane-${String(pane.id)}`)) || undefined);
    c.send({ type: "input", id: pane.id, data: "\n" });
    await c.message("machine", (m) => m.machine.agents.running === 0);
    const after = living.mock.calls.length;
    await c.until(() => living.mock.calls.length > after || undefined);
    expect([...(living.mock.calls.at(-1)?.[0] ?? ["none read"])]).toEqual([]);
  });

  /** The size of a worktree a daemon of the case stored: 440 MB, at 1,024 bytes a kilobyte. */
  const MEASURED_KB = 429_688;
  /** The stored work item of a place a case made, measured at `kilobytes` or not at all. */
  const storedAt = (id: number, title: string, place: Awaited<ReturnType<typeof branchedWorktree>>, kilobytes: number | null) => ({ id, title, branch: place.branch, worktree: place.worktree, createdAt: 1, baseCommit: place.baseCommit, baseBranch: place.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null, worktreeSize: kilobytes === null ? null : { kilobytes, measuredAt: 1 } });
  /** The stored repository of a folder a case made, holding the work items given. */
  const storedIn = (id: number, folder: string, workItems: unknown[]) => ({ id, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems });

  it("measures a new work item's worktree with one `sizeOf` when its setup's pane exits, keeps the size with the work item, proposes the worktree cap from it, and measures it no more when its setup runs again nor after a restart (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    writeFileSync(join(made.repo, ".worktreesetup"), "read line; exit 0");
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const sized: string[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => (sized.push(folder), Promise.resolve(MEASURED_KB)) };
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, setupCommandFor, now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Set up", kind: "claude", cols: 80, rows: 24, setupCommand: "read line; exit 0" });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    // A wait that measures time on purpose: a measure of the worktree would have begun within it.
    await pause(150);
    // The setup still runs, so nothing is measured yet.
    expect(sized).toEqual([]);
    c.send({ type: "input", id: workItem.setup!.paneId!, data: "\n" });
    const measured = await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes !== null);
    // The 15.1 GB free past the 10 GB kept free holds 34 more worktrees at 440 MB.
    expect(measured.machine.worktrees).toEqual({ proposed: 35, set: null, standing: 1, perWorktreeBytes: MEASURED_KB * 1024, keepFreeBytes: 10_000_000_000 });
    expect(sized).toEqual([workItem.worktree]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems[0].worktreeSize).toEqual({ kilobytes: MEASURED_KB, measuredAt: 1234 });
    // A client is not sent the size with the work item.
    const inbox = c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }>;
    expect(Object.keys(inbox.workItems[0]!)).not.toContain("worktreeSize");
    // The setup run again measures nothing.
    c.send({ type: "runSetup", requestId: 2, workItemId: workItem.id, cols: 80, rows: 24, setupCommand: "read line; exit 0" });
    const rerun = (await c.message("started", (m) => m.requestId === 2)).session;
    c.send({ type: "input", id: rerun.id, data: "\n" });
    await c.message("inbox", (m) => m.workItems.some((w) => w.setup?.paneId === rerun.id && w.setup.state !== "running"));
    // A wait that measures time on purpose: the measure begins once the setup ended, and a second one would have begun within it.
    await pause(150);
    expect(sized).toEqual([workItem.worktree]);
    await d.close();
    const again: string[] = [];
    const { url: next } = await daemon({ runDir, worktreesRoot: made.root, machine: { ...machine, sizeOf: (folder) => (again.push(folder), Promise.resolve(1)) } });
    expect((await (await client(next)).message("ready")).machine?.worktrees.perWorktreeBytes).toBe(MEASURED_KB * 1024);
    // A wait that measures time on purpose: a measure of a worktree whose size the store holds would have begun within it.
    await pause(150);
    expect(again).toEqual([]);
  });

  it("measures at its start each standing worktree that has no size, one at a time, keeps none where `sizeOf` gives none, and measures at once a new work item whose repository names no setup (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const first = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    const second = await branchedWorktree({ folder: made.repo, title: "Second", root: made.root });
    const kept = await branchedWorktree({ folder: made.repo, title: "Kept", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "First", first, null), storedAt(2, "Second", second, null), storedAt(3, "Kept", kept, 100)])] }));
    const asked: { folder: string; answer: (kilobytes: number | null) => void }[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => new Promise((answer) => asked.push({ folder, answer })) };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine });
    const c = await client(url);
    await c.message("ready");
    // A wait that measures time on purpose: the second measure would have begun within it, had it not waited for the first.
    await pause(100);
    // The second waits for the first, and the one measured before is measured no more.
    expect(asked.map((each) => each.folder)).toEqual([first.worktree]);
    asked[0]!.answer(1000);
    await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes === 1000 * 1024);
    // A wait that measures time on purpose: the second measure begins within it, and a third would have.
    await pause(50);
    expect(asked.map((each) => each.folder)).toEqual([first.worktree, second.worktree]);
    asked[1]!.answer(null);
    // A wait that measures time on purpose: the store is written within it once the second measure gave no size.
    await pause(50);
    const stored = () => JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize);
    expect(stored()).toEqual([{ kilobytes: 1000, measuredAt: expect.any(Number) }, null, { kilobytes: 100, measuredAt: 1 }]);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "No setup", kind: "claude", cols: 80, rows: 24, setupCommand: null });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(workItem.setup).toBeNull();
    // A wait that measures time on purpose: the new work item is measured at once, within it, and nothing else is.
    await pause(100);
    expect(asked.map((each) => each.folder)).toEqual([first.worktree, second.worktree, workItem.worktree]);
    asked[2]!.answer(3000);
    expect((await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes === 3000 * 1024)).machine.worktrees.standing).toBe(4);
  });

  it("waits at its close for the measure of a worktree under way, keeps no size it gives after the close, and starts no measure queued behind it (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const first = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    const second = await branchedWorktree({ folder: made.repo, title: "Second", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "First", first, null), storedAt(2, "Second", second, null)])] }));
    const asked: { folder: string; answer: (kilobytes: number | null) => void }[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => new Promise((answer) => asked.push({ folder, answer })) };
    const { daemon: d } = await daemon({ runDir, worktreesRoot: made.root, machine });
    await vi.waitFor(() => expect(asked).toHaveLength(1), { timeout: 5000, interval: 20 });
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that did not wait for the measure would resolve within it.
    await pause(300);
    expect(closed).toBe(false);
    asked[0]!.answer(1000);
    await closing;
    expect(asked.map((each) => each.folder)).toEqual([first.worktree]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize)).toEqual([null, null]);
  });

  it("ends at its close the measure of a worktree under way through the close's signal, which the measure's `du` takes, and keeps no size (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const only = await branchedWorktree({ folder: made.repo, title: "Only", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "Only", only, null)])] }));
    // A measure that ends only where its signal fires, as a `du` that the signal ends gives no size.
    const asked: { folder: string; ended: AbortSignal | undefined }[] = [];
    const machine: MachineReader = {
      ...reader().machine,
      sizeOf: (folder, ended) =>
        new Promise((answer) => {
          asked.push({ folder, ended });
          ended?.addEventListener("abort", () => answer(null), { once: true });
        }),
    };
    const { daemon: d } = await daemon({ runDir, worktreesRoot: made.root, machine });
    await vi.waitFor(() => expect(asked).toHaveLength(1), { timeout: 5000, interval: 20 });
    expect(asked[0]!.ended?.aborted).toBe(false);
    await d.close();
    expect(asked[0]!.ended?.aborted).toBe(true);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize)).toEqual([null]);
  });

  it("answers a plan with the free disk it reads then, the 10 GB kept free, the largest worktree measured in the plan's repository, the worktrees that stand and the cap (scenario 11)", async () => {
    const made = temporaryRepository();
    const other = temporaryRepository("other");
    const unmeasured = temporaryRepository("unmeasured");
    cleanups.push(made.remove, other.remove, unmeasured.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const one = await branchedWorktree({ folder: made.repo, title: "One", root: made.root });
    const two = await branchedWorktree({ folder: made.repo, title: "Two", root: made.root });
    const elsewhere = await branchedWorktree({ folder: other.repo, title: "Elsewhere", root: other.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 3, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "One", one, 300_000), storedAt(2, "Two", two, MEASURED_KB)]), storedIn(2, other.repo, [storedAt(3, "Elsewhere", elsewhere, 2_000_000)])] }));
    const { machine, reads } = reader();
    const low = { ...READING, disk: { freeBytes: 10_200_000_000, totalBytes: 494_384_795_648 } };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine: { ...machine, read: (folder) => (machine.read(folder), low) } });
    const c = await client(url);
    await c.message("ready");
    const before = reads.length;
    c.send({ type: "planWorkItem", requestId: 1, repo: made.repo, title: "Next" });
    // The 0.2 GB past the 10 GB kept free holds no more worktree at the 2 GB of the largest measured anywhere, so the cap is the 3 that stand.
    expect((await c.message("workItemPlan", (m) => m.requestId === 1)).disk).toEqual({ freeBytes: 10_200_000_000, keepFreeBytes: 10_000_000_000, needsBytes: MEASURED_KB * 1024, standing: 3, cap: 3 });
    expect(reads.length).toBe(before + 1);
    c.send({ type: "setCaps", requestId: 2, worktrees: 5 });
    await c.message("done", (m) => m.requestId === 2);
    c.send({ type: "planWorkItem", requestId: 3, repo: unmeasured.repo, title: "Next" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 3)).disk).toEqual({ freeBytes: 10_200_000_000, keepFreeBytes: 10_000_000_000, needsBytes: null, standing: 3, cap: 5 });
  });
});
