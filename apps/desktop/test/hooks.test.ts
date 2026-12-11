// layer: process
// The hook server (`src/daemon/hooks.ts`) as a session's hook reaches it: each
// case runs the hook's command in a child process, as Claude Code does, and
// the server answers it in this process. The settings file, the socket's
// place and the panes' commands, which start no process, are
// `hooks-files.test.ts`'s and `hooks-commands.test.ts`'s.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HOOK_WAIT_MS, HookServer, hookSettings, type HookEvent } from "../src/daemon/hooks";
import { recordReading } from "./recorded-times";
import { pause } from "./waits";

const dirs: string[] = [];
function scratch(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-hooks-")));
  dirs.push(dir);
  return dir;
}
// macOS refuses a Unix socket whose path, as given to the system, is over 104 bytes.
const SOCKET_PATH_CAP = 104;
/** A folder whose `hooks.sock` has a path over the cap. */
function longDir(): string {
  const dir = join(scratch(), "x".repeat(120));
  mkdirSync(dir);
  expect(Buffer.byteLength(join(dir, "hooks.sock"))).toBeGreaterThan(SOCKET_PATH_CAP);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/**
 * Runs the hook command of the settings as Claude Code would, with the event JSON on stdin,
 * in a child process, so the server in this process can answer while it runs.
 */
function runCommand(
  command: string,
  env: Record<string, string>,
  input: string,
  cwd?: string,
): Promise<{ status: number | null; ms: number; output: string }> {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn("/bin/sh", ["-c", command], { env: { PATH: "/usr/bin:/bin", ...env }, cwd });
    // What the command writes is what the session would see, on either stream.
    let output = "";
    child.stdout.on("data", (chunk) => (output += String(chunk)));
    child.stderr.on("data", (chunk) => (output += String(chunk)));
    child.on("close", (status) => resolve({ status, ms: Date.now() - started, output }));
    child.stdin.end(input);
  });
}
function runHook(settings: ReturnType<typeof hookSettings>, env: Record<string, string>, payload: object, cwd?: string) {
  const command = settings.hooks.Stop?.[0]?.hooks[0]?.command;
  if (!command) throw new Error("no Stop hook");
  return runCommand(command, env, JSON.stringify(payload), cwd);
}

describe("HookServer", () => {
  it("receives an event through the hook command, with the pane it came from", async () => {
    const dir = scratch();
    const server = await HookServer.listen(join(dir, "hooks.sock"));
    const received = new Promise<HookEvent>((resolve) => server.onEvent(resolve));
    const result = await runHook(hookSettings(), { OWLERY_HOOK_SOCKET: server.socketPath, OWLERY_PANE_ID: "7" }, {
      hook_event_name: "Stop",
      session_id: "s-1",
      last_assistant_message: "끝났습니다",
    });
    expect(result.status).toBe(0);
    recordReading("the milliseconds the hook's command held the session", result.ms);
    // A hook whose listener gives no promise holds the session for nothing; only the prompt's waits, for its turn's start snapshot. A connection the server held would end at the relay's wait.
    expect(result.ms).toBeLessThan(HOOK_WAIT_MS);
    const event = await received;
    expect(event.paneId).toBe(7);
    expect(event.name).toBe("Stop");
    expect(event.payload.last_assistant_message).toBe("끝났습니다");
    await server.close();
  });

  it("receives an event in a run folder whose socket path is over the system's cap", async () => {
    const server = await HookServer.listen(join(longDir(), "hooks.sock"));
    const received = new Promise<HookEvent>((resolve) => server.onEvent(resolve));
    const result = await runHook(hookSettings(), { OWLERY_HOOK_SOCKET: server.socketPath, OWLERY_PANE_ID: "7" }, { hook_event_name: "Stop" });
    expect(result.status).toBe(0);
    const event = await received;
    expect(event.paneId).toBe(7);
    expect(event.name).toBe("Stop");
    // Readable by the user alone, as in a short folder.
    expect(statSync(server.socketPath).mode & 0o777).toBe(0o600);
    await server.close();
  });

  it("lets the session go on when Owlery is not listening", async () => {
    const dir = scratch();
    const result = await runHook(hookSettings(), { OWLERY_HOOK_SOCKET: join(dir, "absent.sock"), OWLERY_PANE_ID: "1" }, { hook_event_name: "Stop" });
    expect(result.status).toBe(0);
    expect(result.output).toBe("");
  });

  it("sends nothing, says nothing and lets the session go on when the socket's folder is gone", async () => {
    // A hook that went on after a failed `cd` would reach a socket of the same name in the session's own folder.
    const sessionDir = scratch();
    const other = await HookServer.listen(join(sessionDir, "hooks.sock"));
    const events: HookEvent[] = [];
    other.onEvent((e) => events.push(e));
    const env = { OWLERY_HOOK_SOCKET: join(sessionDir, "absent", "hooks.sock"), OWLERY_PANE_ID: "1" };
    const result = await runHook(hookSettings(), env, { hook_event_name: "Stop" }, sessionDir);
    expect(result.status).toBe(0);
    expect(result.output).toBe("");
    await other.close();
    expect(events).toEqual([]);
  });

  it("holds the connection of an event until what its listener gives has settled, so the hook's command ends after it, and lets an event whose listener gives nothing go at once", async () => {
    const dir = scratch();
    const server = await HookServer.listen(join(dir, "hooks.sock"));
    let settle = (): void => {};
    const held = new Promise<void>((resolve) => (settle = resolve));
    server.onEvent((event) => (event.name === "UserPromptSubmit" ? held : undefined));
    const env = { OWLERY_HOOK_SOCKET: server.socketPath, OWLERY_PANE_ID: "7" };
    let ended = false;
    const prompt = runCommand(hookSettings().hooks.UserPromptSubmit?.[0]?.hooks[0]?.command ?? "false", env, JSON.stringify({ hook_event_name: "UserPromptSubmit" })).then((result) => {
      ended = true;
      return result;
    });
    // The Stop event's listener gives nothing, so its command ends while the prompt's is held.
    const stop = await runHook(hookSettings(), env, { hook_event_name: "Stop" });
    expect(stop.status).toBe(0);
    recordReading("the milliseconds the Stop hook's command took", stop.ms);
    // As above: a connection the server held would end at the relay's wait.
    expect(stop.ms).toBeLessThan(HOOK_WAIT_MS);
    // A wait that measures time on purpose: the fact is that the prompt's command does not end while its listener's promise is unsettled.
    await pause(300, "the prompt's command held by its listener");
    expect(ended).toBe(false);
    settle();
    expect((await prompt).status).toBe(0);
    await server.close();
  });

  it("holds the hook's command for the hook's wait at most, HOOK_WAIT_MS, where what the listener gives never settles, and lets the session go on", async () => {
    const dir = scratch();
    const server = await HookServer.listen(join(dir, "hooks.sock"));
    server.onEvent(() => new Promise<void>(() => {}));
    const result = await runHook(hookSettings(), { OWLERY_HOOK_SOCKET: server.socketPath, OWLERY_PANE_ID: "7" }, { hook_event_name: "Stop" });
    expect(result.status).toBe(0);
    expect(result.output).toBe("");
    // `nc` counts its wait in whole seconds, which each hook's command takes from the constant, so only that wait ends the command here.
    expect(HOOK_WAIT_MS % 1000).toBe(0);
    for (const [event, entries] of Object.entries(hookSettings().hooks)) expect(entries[0]?.hooks[0]?.command, event).toContain(` -w ${String(HOOK_WAIT_MS / 1000)} `);
    expect(result.ms).toBeGreaterThanOrEqual(HOOK_WAIT_MS - 100);
    await server.close();
  });

  it("ignores a payload that is not JSON rather than crashing", async () => {
    const dir = scratch();
    const server = await HookServer.listen(join(dir, "hooks.sock"));
    const events: HookEvent[] = [];
    server.onEvent((e) => events.push(e));
    // A bad payload must not hold the hook either. The command names no wait, so it ends only where the server closes the connection, and a server that held it would leave the case to its limit.
    await runCommand(`printf '3\\nnot json' | /usr/bin/nc -U "${server.socketPath}"`, {}, "");
    expect(events).toEqual([]);
    await server.close();
  });
});
