// layer: logic
// The files of the hooks (`src/daemon/hooks.ts`): the settings every pane's
// session reads, and the socket the hook server listens on, which it takes
// and leaves without moving this process's working directory. Each case
// writes under a temporary folder or listens in this process, and starts no
// process; the cases that run the hook's command are `hooks.test.ts`'s.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HOOK_EVENTS, HookServer, hookSettings, writeHookSettings } from "../src/daemon/hooks";

const dirs: string[] = [];
function scratch(): string {
  // The real path, so a case can compare it with `process.cwd()`.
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
// Some cases move the working directory of this process, which vitest forks for this file alone.
const startedIn = process.cwd();
afterEach(() => {
  process.chdir(startedIn);
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("hookSettings", () => {
  it("adds one command hook for every event the inbox, the phone and the pane's agents are read from", () => {
    const settings = hookSettings();
    for (const event of ["SessionStart", "UserPromptSubmit", "PreToolUse", "PostToolUse", "PostToolUseFailure", "PermissionRequest", "Notification", "Stop", "StopFailure", "SubagentStart", "SubagentStop"]) {
      expect(HOOK_EVENTS).toContain(event);
      expect(settings.hooks[event]?.[0]?.hooks[0]?.type).toBe("command");
      expect(settings.hooks[event]?.[0]?.matcher).toBe("*");
    }
  });

  it("names no pane and no socket in the file, so one file serves every pane", () => {
    const text = JSON.stringify(hookSettings());
    // The socket's folder and its name are both taken from the one variable.
    expect(text).toContain("${OWLERY_HOOK_SOCKET%/*}");
    expect(text).toContain("${OWLERY_HOOK_SOCKET##*/}");
    expect(text).toContain("$OWLERY_PANE_ID");
  });
});

describe("writeHookSettings", () => {
  it("writes the hook settings into the directory it is given", () => {
    const dir = scratch();
    const file = writeHookSettings(dir);
    expect(file.startsWith(dir)).toBe(true);
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(hookSettings());
  });
});

describe("HookServer", () => {
  it("leaves the working directory where it was when the listen and the close resolve", async () => {
    const dir = longDir();
    const server = await HookServer.listen(join(dir, "hooks.sock"));
    expect(process.cwd()).toBe(startedIn);
    const closed = server.close();
    expect(process.cwd()).toBe(startedIn);
    await closed;
    expect(process.cwd()).toBe(startedIn);
  });

  it.each([
    ["the socket's folder does not exist", (dir: string) => join(dir, "absent", "hooks.sock")],
    ["the socket's own name is over the cap", (dir: string) => join(dir, `${"s".repeat(SOCKET_PATH_CAP)}.sock`)],
  ])("leaves the working directory where it was when the listen is refused because %s", async (_why, socketPath) => {
    await expect(HookServer.listen(socketPath(longDir()))).rejects.toThrow();
    expect(process.cwd()).toBe(startedIn);
  });

  it("removes the socket from its folder when it closes, and spares a file of the same name in the working directory", async () => {
    const bystander = join(scratch(), "hooks.sock");
    writeFileSync(bystander, "not Owlery's");
    process.chdir(dirname(bystander));
    const server = await HookServer.listen(join(longDir(), "hooks.sock"));
    expect(existsSync(server.socketPath)).toBe(true);
    await server.close();
    // The bystander is read first: a close made from outside the folder fails both lines, and this one names the loss.
    expect(existsSync(bystander)).toBe(true);
    expect(existsSync(server.socketPath)).toBe(false);
  });
});
