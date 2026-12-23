// layer: pty
// Whether the `claude` CLI on `PATH` runs a Claude Code pane's status line
// through Owlery's command and hands the daemon the usage limit values of its
// `rate_limits` (`src/daemon/adapters/claude-status-line.ts`; #1096, design
// H1). Claude Code takes a `statusLine` given with `--settings` over the
// person's own and passes it the field as a run of 2.1.341 against a stand-in
// for the model's API showed, so a release of the CLI can change either, and
// these cases are how a person or an agent sees that. The suite never runs
// them: `pnpm run pane:status-line` in `apps/desktop` sets
// `OWLERY_PANE_STATUS_LINE`, and without it the file runs nothing.
//
// The stand-in case needs the CLI and no login, and spends no usage: it
// points the real CLI at a stand-in for the model's API (`model-stand-in.ts`)
// that answers each streamed request with the usage limit headers, under a
// token that is no token, with a home and a config folder of its own whose
// state marks the first-start screens done and the folder the pane opens in
// trusted. It starts a pane with the command the daemon's builder gives a
// Claude Code pane under that config folder as an account, once with the
// person's status line command in the user settings alone and once with
// another in the shared project settings too, types one prompt, and passes
// where the line draws what the command of the level Claude Code would run
// prints, where the daemon's status lines keep the values the headers gave
// under the pane's account, and where the person's settings files hold the
// bytes they held.
//
// The real case runs only where `OWLERY_PANE_ACCOUNT` names a signed-in
// account folder, and it sends one prompt on the person's login, which spends
// a little of that account's usage. It starts a Claude Code pane under that
// folder in a temporary repository, with the command the daemon's builder
// gives, and passes where the daemon's status lines keep a value of
// `five_hour` or `seven_day` with a share from 0 to 1 and a reset time to
// come under the pane's account, and where the folder's `settings.json` holds
// the bytes it held. Claude Code keeps the session's conversation, and its
// answer to the question whether the folder is trusted, in its own files.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { AccountStore } from "../src/daemon/accounts";
import { STATUS_LINE_VARIABLE, writeStatusLineSettings } from "../src/daemon/adapters/claude-status-line";
import { StatusLinesSubject } from "../src/daemon/daemon-status-lines";
import { HookServer, hookSettings, paneCommands, withoutPaneVariables, writeHookSettings, type HookEvent } from "../src/daemon/hooks";
import { TerminalSession } from "../src/daemon/pty";
import { startModelStandIn } from "./model-stand-in";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { pause, until } from "./waits";

/** The run, started by `pnpm run pane:status-line`. */
const RUN = process.env.OWLERY_PANE_STATUS_LINE === "1";
/** The signed-in account folder the real case runs under; none where the run names none. */
const ACCOUNT = process.env.OWLERY_PANE_ACCOUNT ?? "";

/** What a terminal printed, without the sequences that set a title, move the cursor and set a colour, and without spaces, which the CLI draws by moving the cursor. */
function drawn(text: string): string {
  return text
    .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/gu, "")
    .replace(/\u001b\[[0-9;?<>=]*[a-zA-Z~]/gu, "")
    .replace(/[ \r\n]/gu, "");
}

/** A pane's process and what it printed, read as it comes. */
interface Pane {
  session: TerminalSession;
  printed: () => string;
  exited: () => boolean;
}

function startPane(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): Pane {
  let printed = "";
  let exited = false;
  const session = TerminalSession.spawn({ command, args, cwd, cols: 160, rows: 50, env });
  session.onData((data) => (printed += data));
  session.onExit(() => (exited = true));
  return { session, printed: () => printed, exited: () => exited };
}

/** Ends the pane's process and waits for it to be gone, so nothing of it writes in a folder after. */
async function endPane(pane: Pane): Promise<void> {
  if (!pane.exited()) pane.session.kill();
  await until(() => pane.exited() || undefined, "the pane's end after its kill");
}

/** Types a line into the pane, its text and then its Enter apart, as a person does. */
async function typed(pane: Pane, line: string): Promise<void> {
  pane.session.write(line);
  // A wait that measures time on purpose: the text and its Enter have to reach the CLI apart, and the CLI gives no sign a case can read that it took the text.
  await pause(500, "the CLI takes a text and its Enter written at once as a paste, and sends nothing");
  pane.session.write("\r");
}

/** A hook socket in `runDir` whose status lines reach the daemon's subject over an account store in memory, with pane 1 listed under the account the store keeps for the config folder `handed`, and each hook event it received. */
async function daemonPart(runDir: string, handed: string): Promise<{ server: HookServer; accounts: AccountStore; accountId: number; events: HookEvent[] }> {
  const server = await HookServer.listen(join(runDir, "hooks.sock"));
  const accounts = new AccountStore(undefined);
  const accountId = accounts.addHanded("Handed", handed, "claude").id;
  const lines = new StatusLinesSubject({ sessions: new Map([[1, { info: { accountId } }]]), accounts, broadcastAccounts: () => undefined, paneLimit: () => undefined });
  server.onStatusLine((paneId, accountId, json) => lines.take(paneId, accountId, json));
  const events: HookEvent[] = [];
  server.onEvent((event) => events.push(event));
  return { server, accounts, accountId, events };
}

describe.skipIf(!RUN)("a Claude Code pane's status line through Owlery's command (#1096)", () => {
  /** What each case started, to end after the cases. */
  const cleanups: (() => Promise<void> | void)[] = [];

  afterAll(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("runs the CLI on PATH against a stand-in model: the line draws what the person's command of the level Claude Code runs prints, the daemon keeps the values the headers gave under the pane's account, and the person's files hold their bytes (H1, S1, S2, S6, S11)", async () => {
    const cli = execFileSync("/bin/sh", ["-c", "command -v claude"], { encoding: "utf8" }).trim();
    console.log(`claude --version: ${execFileSync(cli, ["--version"], { encoding: "utf8" }).trim()}`);
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-status-line-")));
    const home = join(base, "home");
    const config = join(base, "config");
    const work = join(base, "work");
    const runDir = join(base, "run");
    for (const folder of [home, config, work, runDir]) mkdirSync(folder, { recursive: true });
    // The config folder's state: the first-start screens done and the folder the pane opens in trusted, so the CLI reaches the session.
    writeFileSync(join(config, ".claude.json"), JSON.stringify({ hasCompletedOnboarding: true, theme: "dark", projects: { [work]: { hasTrustDialogAccepted: true, hasCompletedProjectOnboarding: true } } }));
    // The person's own status line, in the user settings, beside a field of theirs Claude Code keeps.
    const userSettings = join(config, "settings.json");
    const userText = `${JSON.stringify({ statusLine: { type: "command", command: "printf 'USERLINE-%s' \"$COLUMNS\"", padding: 1 } }, null, 2)}\n`;
    writeFileSync(userSettings, userText);

    const now = Math.floor(Date.now() / 1000);
    const R5 = now + 3600;
    const R7 = now + 5 * 86_400;
    const model = await startModelStandIn(
      () => "true",
      () => [],
      () => ({ "anthropic-ratelimit-unified-status": "allowed", "anthropic-ratelimit-unified-5h-status": "allowed", "anthropic-ratelimit-unified-5h-utilization": "0.23", "anthropic-ratelimit-unified-5h-reset": String(R5), "anthropic-ratelimit-unified-7d-status": "allowed", "anthropic-ratelimit-unified-7d-utilization": "0.41", "anthropic-ratelimit-unified-7d-reset": String(R7), "anthropic-ratelimit-unified-representative-claim": "five_hour", "anthropic-ratelimit-unified-reset": String(R5) }),
    );
    // The panes' processes end before the folders go, the stand-in model last.
    cleanups.push(() => model.close());
    cleanups.push(() => removeFolder(base));
    const env = { PATH: process.env.PATH ?? "", HOME: home, USER: process.env.USER ?? "", LANG: "en_US.UTF-8", TERM: "xterm-256color", TMPDIR: process.env.TMPDIR ?? "/tmp", ANTHROPIC_BASE_URL: model.url, CLAUDE_CODE_OAUTH_TOKEN: `sk-ant-oat01-${"y".repeat(80)}`, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", DISABLE_AUTOUPDATER: "1" };

    const hooks = writeHookSettings(runDir);
    const statusLines = writeStatusLineSettings(runDir, hookSettings());
    const daemon = await daemonPart(runDir, config);
    cleanups.push(() => daemon.server.close());
    const commandFor = paneCommands({ SHELL: "/bin/sh" }, hooks, daemon.server.socketPath, () => null, null, statusLines);

    /** Starts a pane under the config folder as its account, types one prompt, and waits until the line drew `line` and the account keeps both windows' values; it gives what the pane drew. */
    const ran = async (line: RegExp): Promise<string> => {
      const { command, args, env: own } = commandFor("claude", 1, { continueLatest: false, folder: work, base: null, accountId: daemon.accountId, accountDir: config, configDir: config });
      expect(args[3]).toContain(`--settings '${statusLines}'`);
      const pane = startPane(command, args, work, { ...withoutPaneVariables(env), ...own });
      cleanups.push(() => endPane(pane));
      await until(() => (line.test(drawn(pane.printed())) ? true : undefined), "the person's line drawn", { ms: 60_000, fails: () => `no line within 60 s; the pane drew last: ${drawn(pane.printed()).slice(-600)}` });
      await typed(pane, "hi");
      const kept = await until(
        () => {
          const limits = daemon.accounts.listed().find(({ id }) => id === daemon.accountId)?.limits ?? [];
          return limits.length === 2 ? limits : undefined;
        },
        "both windows kept under the pane's account",
        { ms: 60_000, read: () => daemon.accounts.listed(), fails: () => `no values within 60 s; the stand-in received ${JSON.stringify(model.received.map(({ method, path }) => `${method} ${path}`))}; the pane drew last: ${drawn(pane.printed()).slice(-600)}` },
      );
      expect(kept.map(({ status, used, resetsAt, window }) => ({ status, used, resetsAt, window }))).toEqual([
        { status: null, used: 0.23, resetsAt: R5 * 1000, window: "five_hour" },
        { status: null, used: 0.41, resetsAt: R7 * 1000, window: "seven_day" },
      ]);
      await endPane(pane);
      return drawn(pane.printed());
    };
    await ran(/USERLINE-\d+/u);
    expect(readFileSync(userSettings, "utf8")).toBe(userText);

    // The shared project settings name another command, which Claude Code runs over the user settings' one.
    const projectSettings = join(work, ".claude", "settings.json");
    mkdirSync(join(work, ".claude"));
    const projectText = `${JSON.stringify({ statusLine: { type: "command", command: "printf 'PROJECTLINE'" } }, null, 2)}\n`;
    writeFileSync(projectSettings, projectText);
    const project = await ran(/PROJECTLINE/u);
    expect(project).not.toMatch(/USERLINE/u);
    expect(readFileSync(userSettings, "utf8")).toBe(userText);
    expect(readFileSync(projectSettings, "utf8")).toBe(projectText);
    expect(existsSync(join(work, ".claude", "settings.local.json"))).toBe(false);
  }, 300_000);

  it.skipIf(ACCOUNT === "")("starts a real Claude Code pane under the account folder OWLERY_PANE_ACCOUNT names and sends one prompt, and the daemon keeps the values its status line hands over under the pane's account, the folder's settings.json as it was (Q2, S15)", async () => {
    const settingsFile = join(ACCOUNT, "settings.json");
    const settingsBefore = existsSync(settingsFile) ? readFileSync(settingsFile, "utf8") : null;
    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    const runDir = join(repository.base, "run");
    mkdirSync(runDir);
    const hooks = writeHookSettings(runDir);
    const statusLines = writeStatusLineSettings(runDir, hookSettings());
    const daemon = await daemonPart(runDir, ACCOUNT);
    cleanups.push(() => daemon.server.close());
    const { command, args, env } = paneCommands(process.env, hooks, daemon.server.socketPath, () => null, null, statusLines)("claude", 1, { continueLatest: false, folder: repository.repo, base: null, accountId: daemon.accountId, accountDir: ACCOUNT, configDir: ACCOUNT });
    expect(args[3], "the account folder's settings were read").toContain(`--settings '${statusLines}'`);
    const pane = startPane(command, args, repository.repo, { ...withoutPaneVariables(process.env), ...env });
    cleanups.push(() => endPane(pane));
    // Longer than `STATE_MS`: the person's own CLI starts on their signed-in account. Only `pnpm run pane:status-line` with `OWLERY_PANE_ACCOUNT` set runs it, so no agent's run has timed the wait.
    await until(() => (daemon.events.some((event) => event.name === "SessionStart") || /trust/iu.test(drawn(pane.printed())) ? true : undefined), "the session's start or the question of trust", { ms: 90_000, fails: () => `the pane drew last: ${drawn(pane.printed()).slice(-600)}` });
    // The question whether the folder is trusted, where Claude Code asks it of the temporary repository, is answered yes.
    if (!daemon.events.some((event) => event.name === "SessionStart")) pane.session.write("\r");
    await until(() => (daemon.events.some((event) => event.name === "SessionStart") ? true : undefined), "the session's start", { ms: 90_000 });
    await typed(pane, "Reply with the single word: ok");
    const kept = await until(
      () => {
        const limits = daemon.accounts.listed().find(({ id }) => id === daemon.accountId)?.limits ?? [];
        return limits.length > 0 ? limits : undefined;
      },
      "a value kept under the pane's account",
      { ms: 120_000, fails: () => `no value within 120 s; the pane's environment named the person's command: ${String(env[STATUS_LINE_VARIABLE] !== undefined)}; the pane drew last: ${drawn(pane.printed()).slice(-600)}` },
    );
    for (const limit of kept) {
      expect(["five_hour", "seven_day"]).toContain(limit.window);
      expect(limit.status).toBeNull();
      expect(limit.used).toBeGreaterThanOrEqual(0);
      expect(limit.used).toBeLessThanOrEqual(1);
      expect(limit.resetsAt).toBeGreaterThan(Date.now());
    }
    console.log(`the values kept: ${JSON.stringify(kept)}`);
    await endPane(pane);
    expect(existsSync(settingsFile) ? readFileSync(settingsFile, "utf8") : null, "the folder's settings.json holds the bytes it held").toBe(settingsBefore);
  }, 300_000);
});
