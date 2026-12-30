// layer: pty
// A pane's session in the daemon (`src/daemon/daemon-panes.ts`): its start, its
// output and its replay to the clients that opened or attached it, and its
// end. A hook carried as a neutral event, which needs no pane, stands in
// `daemon.test.ts`. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type ServerMessage } from "../src/shared/protocol";
import { NO_STATE, NO_MARKS, REFUSED_START, client, daemonWithWorkItem, paneWorkWorld, refusedCommand } from "./daemon-run";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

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
    // The pane prints its second line once the case lets it, by a file in the work item's folder, and writes another file once it has printed.
    const { url, workItem } = await daemonWithWorkItem(paneWork, {
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "echo first; while [ ! -e go ]; do sleep 0.05; done; echo second; : > printed; sleep 30"], env: {} }),
    });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await first.message("started");
    await first.until(() => (first.messages.some((m) => m.type === "output" && m.data.includes("first")) ? true : undefined));
    first.socket.close();
    await until(() => (first.socket.readyState === first.socket.CLOSED ? true : undefined), "the first client's socket closed");

    writeFileSync(join(workItem.worktree, "go"), "");
    await until(() => (existsSync(join(workItem.worktree, "printed")) ? true : undefined), "the pane to print while no client is connected");
    const second = await client(url);
    const ready = await second.message("ready");
    expect(ready.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE }]);
    second.send({ type: "attach", id: session.id });
    const replay = await second.message("replay");
    expect(replay.data).toContain("first");
    expect(replay.data).toContain("second");
  });

  it("sends a reconnecting client each line once: what it missed in the replay, the rest live", async () => {
    // Prints forty numbered lines in three parts. The second starts at a file the case writes after the second client's `ready`, and the third at one it writes after the `replay`, so the replay holds lines printed while no client was attached, and the last lines come live.
    const { daemon: d, url, workItem } = await daemonWithWorkItem(paneWork, {
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "i=0; upto() { while [ $i -lt $1 ]; do echo line-$i; i=$((i+1)); done; }; at() { while [ ! -e $1 ]; do sleep 0.05; done; }; upto 16; at second; upto 24; at third; upto 40; sleep 30"], env: {} }),
    });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await first.message("started");
    first.socket.close();

    const second = await client(url);
    await second.message("ready");
    writeFileSync(join(workItem.worktree, "second"), "");
    await until(() => (d["sessions"].get(session.id)?.output.text().includes("line-23\r") === true ? true : undefined), "the daemon to hold the second part");
    second.send({ type: "attach", id: session.id });
    expect((await second.message("replay")).data).toContain("line-23\r");
    writeFileSync(join(workItem.worktree, "third"), "");
    await second.until(() => (second.messages.some((m) => m.type === "output" && m.data.includes("line-39\r")) ? true : undefined));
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
    await pause(200, "a line sent to the client that detached");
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

  it("ends a session's output with the signal where one ended its process, and names no exit code", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "printf last; kill -KILL $$"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    c.send({ type: "attach", id: session.id });
    expect((await c.message("replay")).data).toBe("last\r\n[process ended by SIGKILL]\r\n");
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

  it("gives a running session's program the size a client sends", async () => {
    // The program prints its terminal's size when the terminal tells it of a change, so nothing is read before the size came.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap 'stty size; exit 0' WINCH; echo ready; while :; do sleep 0.05; done"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const printed = (): string => c.messages.map((m) => (m.type === "output" && m.id === session.id ? m.data : "")).join("");
    await c.until(() => (printed().includes("ready") ? true : undefined));
    c.send({ type: "resize", id: session.id, cols: 100, rows: 30 });
    await c.until(() => (printed().includes("30 100") ? true : undefined));
  });

  it("answers a start whose process the system refuses with why, lists no pane for it, and leaves the session that runs and the next start as they are", async () => {
    let refused = false;
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => (refused ? refusedCommand() : { command: "/bin/sh", args: ["-c", "read line; echo got $line; read more"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    refused = true;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: 1 });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(REFUSED_START);
    expect((await (await client(url)).message("ready")).sessions).toMatchObject([{ id: session.id, alive: true }]);
    c.send({ type: "input", id: session.id, data: "on\r" });
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("got on")) ? true : undefined));
    refused = false;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: 1 });
    expect((await c.message("started", (m) => m.requestId === 3)).session.alive).toBe(true);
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
