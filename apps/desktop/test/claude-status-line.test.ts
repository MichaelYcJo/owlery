// layer: process
// A Claude Code pane's status line (`src/daemon/adapters/claude-status-line.ts`):
// the person's own command read from their settings in Claude Code's order,
// the settings file that names Owlery's command, the settings and the
// environment a pane's command takes (`hooks.ts#paneCommands`), and Owlery's
// command run as Claude Code runs it, in `/bin/sh` with the JSON on its
// standard input, with the hook socket of this process answering it. Each
// case works under a temporary folder of its own.
import { spawn } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { personsStatusLine, SEND_WAIT_S, STATUS_LINE_FILE, STATUS_LINE_VARIABLE, statusLineCommand, statusLineOf, writeStatusLineSettings } from "../src/daemon/adapters/claude-status-line";
import { HookServer, hookSettings, inside, PANE_VARIABLES, paneCommands, writeHookSettings, type HookEvent } from "../src/daemon/hooks";
import { until } from "./waits";

const dirs: string[] = [];
function scratch(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-status-line-")));
  dirs.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) {
    chmodSync(dir, 0o700);
    rmSync(dir, { recursive: true, force: true });
  }
});

/** Writes `text` at `path` under `folder`, making the folders it stands in. */
function put(folder: string, path: string, text: string): string {
  const file = join(folder, path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
  return file;
}

/** A settings file's text that names `command` as its status line command, beside other keys. */
const naming = (command: string): string => `${JSON.stringify({ theme: "dark", statusLine: { type: "command", command, padding: 2 } }, null, 2)}\n`;

/** A config folder and a folder a pane opens in, each under a temporary folder of the case's own, holding no settings until the case writes them. */
function places(): { config: string; work: string } {
  const base = scratch();
  const config = join(base, "config");
  const work = join(base, "work");
  mkdirSync(config);
  mkdirSync(work);
  return { config, work };
}

/** The JSON a status line receives, with its last newline, as a run of Claude Code 2.1.341 handed it over (#1096, design G1). */
const JSON_GIVEN = `${JSON.stringify({ session_id: "s-1", cwd: "/w", model: { id: "claude" }, rate_limits: { five_hour: { used_percentage: 23.7, resets_at: 1_797_647_235 } } })}\n`;

/** Runs `command` as Claude Code runs a status line command, in `/bin/sh` with `input` on its standard input, in `cwd` with `env`, and gives what it printed on each stream and its status, and with `timed` the milliseconds it ran beside them. */
function runCommand(command: string, env: Record<string, string>, input: string, cwd: string): Promise<{ status: number | null; stdout: string; stderr: string }>;
function runCommand(command: string, env: Record<string, string>, input: string, cwd: string, timed: true): Promise<{ result: { status: number | null; stdout: string; stderr: string }; ms: number }>;
function runCommand(command: string, env: Record<string, string>, input: string, cwd: string, timed = false): Promise<unknown> {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn("/bin/sh", ["-c", command], { env: { PATH: "/usr/bin:/bin", ...env }, cwd });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += String(chunk)));
    child.stderr.on("data", (chunk) => (stderr += String(chunk)));
    child.on("close", (status) => resolve(timed ? { result: { status, stdout, stderr }, ms: Date.now() - started } : { status, stdout, stderr }));
    child.stdin.end(input);
  });
}

describe("the person's own status line command", () => {
  it("is the one the project local settings name before the shared project settings and the user settings of the config folder, as Claude Code orders them, and a level whose statusLine names no command passes to the next (#1096, S6)", () => {
    const { config, work } = places();
    put(config, "settings.json", naming("user-line"));
    expect(personsStatusLine(config, work, null)).toEqual({ command: "user-line" });
    put(work, ".claude/settings.json", naming("project-line"));
    expect(personsStatusLine(config, work, null)).toEqual({ command: "project-line" });
    put(work, ".claude/settings.local.json", naming("local-line"));
    expect(personsStatusLine(config, work, null)).toEqual({ command: "local-line" });
    put(work, ".claude/settings.local.json", `${JSON.stringify({ statusLine: { padding: 4 } })}\n`);
    expect(personsStatusLine(config, work, null)).toEqual({ command: "project-line" });
    put(work, ".claude/settings.json", `${JSON.stringify({ theme: "light" })}\n`);
    expect(personsStatusLine(config, work, null)).toEqual({ command: "user-line" });
  });

  it("is, for a pane opened in a worktree, the one the main checkout's project local settings name before the worktree's own project local and shared project settings and the user settings, and never the one the main checkout's shared project settings name, as Claude Code orders them there; and a pane opened in the main checkout reads its project local settings as its own (#1096, S6, the inspection)", () => {
    const { config, work } = places();
    const main = join(work, "..", "main");
    put(main, ".claude/settings.json", naming("main-project"));
    put(config, "settings.json", naming("user-line"));
    expect(personsStatusLine(config, work, main)).toEqual({ command: "user-line" });
    put(work, ".claude/settings.json", naming("project-line"));
    put(work, ".claude/settings.local.json", naming("local-line"));
    expect(personsStatusLine(config, work, main)).toEqual({ command: "local-line" });
    const mainLocal = put(main, ".claude/settings.local.json", naming("main-local"));
    expect(personsStatusLine(config, work, main)).toEqual({ command: "main-local" });
    expect(personsStatusLine(config, main, main)).toEqual({ command: "main-local" });
    // A main checkout's project local statusLine that names no command passes to the worktree's; one that is no JSON leaves the pane to Claude Code.
    writeFileSync(mainLocal, `${JSON.stringify({ statusLine: { padding: 4 } })}\n`);
    expect(personsStatusLine(config, work, main)).toEqual({ command: "local-line" });
    writeFileSync(mainLocal, "{ not json");
    expect(personsStatusLine(config, work, main)).toBeNull();
  });

  it("is none where no file names one, the files absent or holding no statusLine, and where a `.claude` of the folder is no folder (#1096, S3)", () => {
    const { config, work } = places();
    expect(personsStatusLine(config, work, null)).toEqual({ command: null });
    put(config, "settings.json", `${JSON.stringify({ theme: "dark", statusLine: null })}\n`);
    put(work, ".claude/settings.json", "{}\n");
    expect(personsStatusLine(config, work, null)).toEqual({ command: null });
    const { config: other, work: plain } = places();
    put(plain, ".claude", "a file\n");
    expect(personsStatusLine(other, plain, null)).toEqual({ command: null });
  });

  it("is not read where the config folder is not known yet, or where a file before the one that names it cannot be read or is no JSON object, and is read where only a file after it is so (#1096, S5)", () => {
    const { config, work } = places();
    put(config, "settings.json", naming("user-line"));
    expect(personsStatusLine(null, work, null)).toBeNull();
    const local = put(work, ".claude/settings.local.json", "{ not json");
    expect(personsStatusLine(config, work, null)).toBeNull();
    for (const text of ["[]\n", "3\n", "null\n"]) {
      writeFileSync(local, text);
      expect(personsStatusLine(config, work, null), text).toBeNull();
    }
    writeFileSync(local, naming("local-line"));
    chmodSync(local, 0o000);
    expect(personsStatusLine(config, work, null)).toBeNull();
    chmodSync(local, 0o600);
    // A file after the one that names the command is not read.
    writeFileSync(join(config, "settings.json"), "{ not json");
    expect(personsStatusLine(config, work, null)).toEqual({ command: "local-line" });
  });
});

describe("the settings of a pane whose person's status line the daemon read", () => {
  it("hold every key of the hook settings and statusLine with its type and Owlery's command alone, in a file of the run folder readable by the user alone (#1096, H1)", () => {
    const dir = scratch();
    const file = writeStatusLineSettings(dir, hookSettings());
    expect(file).toBe(join(dir, STATUS_LINE_FILE));
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({ ...hookSettings(), statusLine: { type: "command", command: statusLineCommand() } });
    expect(statSync(file).mode & 0o777).toBe(0o600);
  });

  it("are a Claude Code pane's, with the person's command in its environment, the main checkout's the start names among the folders it is read from, or none where they keep none and the account its start names or none where it names none, and a pane whose person's command is not read, a shell and a daemon that wrote no such file take what they took (#1096, S3, S5, S11)", () => {
    const run = scratch();
    const hooks = writeHookSettings(run);
    const lines = writeStatusLineSettings(run, hookSettings());
    const { config, work } = places();
    const user = put(config, "settings.json", naming("printf 'person'"));
    const commandFor = paneCommands({ SHELL: "/bin/zsh" }, hooks, "/x/hooks.sock", () => null, null, lines);
    const start = { continueLatest: false, folder: work, base: null, accountId: 4, accountDir: null, configDir: config };
    const read = commandFor("claude", 7, start);
    expect(read.args[3]).toBe(`exec claude --settings '${lines}'`);
    expect(read.env[STATUS_LINE_VARIABLE]).toBe("printf 'person'");
    // The project local settings of the main checkout the start names come first.
    const main = join(work, "..", "main");
    put(main, ".claude/settings.local.json", naming("printf 'main'"));
    expect(commandFor("claude", 15, { ...start, mainCheckout: main }).env[STATUS_LINE_VARIABLE]).toBe("printf 'main'");
    expect(read.env[PANE_VARIABLES.statusLineAccount]).toBe("4");
    const { accountId: _none, ...underNone } = start;
    expect(commandFor("claude", 13, underNone).env).not.toHaveProperty(PANE_VARIABLES.statusLineAccount);
    writeFileSync(user, "{}\n");
    const none = commandFor("claude", 8, start);
    expect(none.args[3]).toBe(`exec claude --settings '${lines}'`);
    expect(none.env).not.toHaveProperty(STATUS_LINE_VARIABLE);
    expect(none.env[PANE_VARIABLES.statusLineAccount]).toBe("4");
    // Not read: the config folder not known yet, or a file that cannot be parsed.
    const { configDir: _unknown, ...unknown } = start;
    expect(commandFor("claude", 9, unknown).args[3]).toBe(`exec claude --settings '${hooks}'`);
    writeFileSync(user, "{ not json");
    const unread = commandFor("claude", 10, start);
    expect(unread.args[3]).toBe(`exec claude --settings '${hooks}'`);
    expect(unread.env).not.toHaveProperty(STATUS_LINE_VARIABLE);
    expect(unread.env).not.toHaveProperty(PANE_VARIABLES.statusLineAccount);
    writeFileSync(user, naming("printf 'person'"));
    expect(commandFor("shell", 11, start).env).not.toHaveProperty(STATUS_LINE_VARIABLE);
    expect(commandFor("shell", 14, start).env).not.toHaveProperty(PANE_VARIABLES.statusLineAccount);
    const today = paneCommands({ SHELL: "/bin/zsh" }, hooks, "/x/hooks.sock")("claude", 12, start);
    expect(today.args[3]).toBe(`exec claude --settings '${hooks}'`);
    expect(today.env).not.toHaveProperty(STATUS_LINE_VARIABLE);
    expect(today.env).not.toHaveProperty(PANE_VARIABLES.statusLineAccount);
    // The person's file holds the bytes it held.
    expect(readFileSync(user, "utf8")).toBe(naming("printf 'person'"));
  });
});

describe("what Owlery's command sends the hook socket", () => {
  it("is read as the pane's id, the account its process was launched under or none, and the JSON, and a hook's event, a JSON cut short or one that is no object, and another first line are not (#1096, S4, round 1 finding 1)", () => {
    expect(statusLineOf(`status-line 7 3\n${JSON_GIVEN}`)).toEqual({ paneId: 7, accountId: 3, json: JSON.parse(JSON_GIVEN) });
    expect(statusLineOf(`status-line 7 0\n${JSON_GIVEN}`)).toEqual({ paneId: 7, accountId: 0, json: JSON.parse(JSON_GIVEN) });
    expect(statusLineOf(`status-line 7 \n${JSON_GIVEN}`)).toEqual({ paneId: 7, accountId: null, json: JSON.parse(JSON_GIVEN) });
    for (const text of [`7\n${JSON_GIVEN}`, `status-line 7 3\n${JSON_GIVEN.slice(0, 40)}`, "status-line 7 3\n[1]", "status-line 7 3\nnull", `status-line x 3\n${JSON_GIVEN}`, `status-line 7\n${JSON_GIVEN}`, `status-line 7 x\n${JSON_GIVEN}`, `status-line 7 3 8\n${JSON_GIVEN}`, "status-line 7 3", ""]) expect(statusLineOf(text), text).toBeUndefined();
  });
});

describe("Owlery's status line command, run as Claude Code runs it", () => {
  /** A hook socket in a temporary folder, with each status line and each event it received. */
  async function socket(): Promise<{ server: HookServer; lines: { paneId: number; accountId: number | null; json: Record<string, unknown> }[]; events: HookEvent[] }> {
    const server = await HookServer.listen(join(scratch(), "hooks.sock"));
    const lines: { paneId: number; accountId: number | null; json: Record<string, unknown> }[] = [];
    const events: HookEvent[] = [];
    server.onStatusLine((paneId, accountId, json) => lines.push({ paneId, accountId, json }));
    server.onEvent((event) => events.push(event));
    return { server, lines, events };
  }

  it("prints what the person's command prints and exits with its status, that command having read the same JSON in /bin/sh in the same folder and environment, and hands the JSON to the daemon with the pane's id and the account it was launched under (#1096, S2, S1, round 1 finding 1)", async () => {
    const { server, lines, events } = await socket();
    const work = scratch();
    const person = `cat > "$OUT/given.json"; printf '%s|%s|%s|%s|%s\\n' "$0" "$COLUMNS" "$LINES" "$PWD" "$CARRIED"; printf 'second line'; exit 3`;
    const env = { OWLERY_PANE_ID: "7", OWLERY_HOOK_SOCKET: server.socketPath, [PANE_VARIABLES.statusLineAccount]: "3", [STATUS_LINE_VARIABLE]: person, OUT: work, COLUMNS: "120", LINES: "40", CARRIED: "carried" };
    const result = await runCommand(statusLineCommand(), env, JSON_GIVEN, work);
    expect(result).toEqual({ status: 3, stdout: `/bin/sh|120|40|${work}|carried\nsecond line`, stderr: "" });
    expect(readFileSync(join(work, "given.json"), "utf8")).toBe(JSON_GIVEN);
    await until(() => (lines.length > 0 ? true : undefined), "the status line's JSON at the hook socket");
    expect(lines).toEqual([{ paneId: 7, accountId: 3, json: JSON.parse(JSON_GIVEN) }]);
    expect(events).toEqual([]);
    await server.close();
  });

  it("prints nothing and exits 0 where the pane's environment names no command of the person's, and still hands the JSON over, naming no account where the environment names none (#1096, S3)", async () => {
    const { server, lines } = await socket();
    for (const named of [{}, { [STATUS_LINE_VARIABLE]: "" }] as Record<string, string>[]) {
      const result = await runCommand(statusLineCommand(), { OWLERY_PANE_ID: "8", OWLERY_HOOK_SOCKET: server.socketPath, ...named }, JSON_GIVEN, scratch());
      expect(result).toEqual({ status: 0, stdout: "", stderr: "" });
    }
    await until(() => (lines.length === 2 ? true : undefined), "both status lines' JSON at the hook socket");
    expect(lines.map(({ paneId, accountId }) => [paneId, accountId])).toEqual([
      [8, null],
      [8, null],
    ]);
    await server.close();
  });

  it("draws the person's line and ends with their command where the socket's folder is gone, and where the daemon takes the JSON and never closes the connection (#1096, S4)", async () => {
    const person = "printf 'person line'; exit 2";
    const gone = await runCommand(statusLineCommand(), { OWLERY_PANE_ID: "7", OWLERY_HOOK_SOCKET: join(scratch(), "absent", "hooks.sock"), [STATUS_LINE_VARIABLE]: person }, JSON_GIVEN, scratch());
    expect(gone).toEqual({ status: 2, stdout: "person line", stderr: "" });

    // A socket that takes each connection, reads what it is sent and closes none: the command does not wait for it.
    const folder = scratch();
    const held: Socket[] = [];
    let sent = "";
    const silent = createServer({ allowHalfOpen: true }, (connection) => {
      held.push(connection);
      connection.on("data", (chunk) => (sent += String(chunk)));
    });
    await new Promise<void>((resolve) => inside(folder, () => silent.listen("hooks.sock", resolve)));
    const slow = await runCommand(statusLineCommand(), { OWLERY_PANE_ID: "7", OWLERY_HOOK_SOCKET: join(folder, "hooks.sock"), [STATUS_LINE_VARIABLE]: person }, JSON_GIVEN, scratch(), true);
    expect(slow.result).toEqual({ status: 2, stdout: "person line", stderr: "" });
    // The send waits for the close the whole of its wait, so a command that waited for the send would end after it.
    expect(slow.ms).toBeLessThan(SEND_WAIT_S * 1000);
    await until(() => (sent === `status-line 7 \n${JSON_GIVEN}` ? true : undefined), "the JSON at the socket that closes nothing", { read: () => sent });
    for (const connection of held) connection.destroy();
    await new Promise<void>((resolve) => inside(folder, () => silent.close(() => resolve())));
  });
});
