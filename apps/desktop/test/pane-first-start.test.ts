// layer: pty
// Whether the `claude` CLI on `PATH` still skips its first-start screens, the
// theme and the security notes, under an account folder whose state file the
// furnishing gave the person's first-start mark
// (`src/daemon/adapters/claude-first-start.ts`; #641, design H2). Claude
// Code's documentation does not name the mark, so a release of the CLI can
// stop reading it, and these cases are how a person or an agent sees that.
// The suite never runs them: `pnpm run pane:first-start` in `apps/desktop`
// sets `OWLERY_PANE_FIRST_START`, and without it the file runs nothing.
//
// The stand-in case needs the CLI and no login, and spends no usage: it
// points the real CLI at a stand-in for the model's API (`model-stand-in.ts`),
// with a home of its own whose state file holds the mark and whose
// `settings.json` names a theme, and an account folder whose state file holds
// a login and no mark and whose `settings.json` links to the home's. It
// passes where the CLI draws the theme screen under that folder before the
// adapter's furnishing, and after it reaches the question whether the folder
// is trusted, or the session, with neither first-start screen drawn; where
// the account's state file then holds the mark and the login it held; and
// where the home's state file and `settings.json` hold the bytes they held.
//
// The real pane case runs only where `OWLERY_PANE_ACCOUNT` names a signed-in
// account folder Owlery made whose state file holds no mark, and it starts a
// session on the person's login and sends no prompt. It furnishes that folder
// through the adapter, with the person's own folder as their login shell
// names it, starts a Claude Code pane with the command the daemon's builder
// gives a pane under that account, and passes where the session starts or the
// question of trust draws with no first-start screen before it, where the
// folder's state file holds the mark, and where the person's `settings.json`
// holds the bytes it held. The mark stays in the folder, as the daemon's own
// furnishing would leave it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { claudeAdapter, lookupCommand, parseLookup } from "../src/daemon/adapters/claude";
import { FIRST_START_MARK, STATE_FILE, stateFileOf } from "../src/daemon/adapters/claude-first-start";
import { HookServer, paneCommands, withoutPaneVariables, writeHookSettings, type HookEvent } from "../src/daemon/hooks";
import { TerminalSession, terminalEnv } from "../src/daemon/pty";
import { startModelStandIn } from "./model-stand-in";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The run, started by `pnpm run pane:first-start`. */
const RUN = process.env.OWLERY_PANE_FIRST_START === "1";
/** The signed-in account folder the real pane case runs under; none where the run names none. */
const ACCOUNT = process.env.OWLERY_PANE_ACCOUNT ?? "";

/** What a terminal printed, without the sequences that set a title, move the cursor and set a colour, and without spaces, which the CLI draws by moving the cursor. */
function drawn(text: string): string {
  return text
    .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/gu, "")
    .replace(/\u001b\[[0-9;?<>=]*[a-zA-Z~]/gu, "")
    .replace(/[ \r\n]/gu, "");
}

/** The theme screen's heading, as Claude Code 2.1.330 and 2.1.334 draw it. */
const THEME_SCREEN = /Choosethetextstyle/u;
/** The security notes' heading. */
const SECURITY_NOTES = /Securitynotes/u;
/** The question whether a folder is trusted. */
const TRUST_QUESTION = /oneyoutrust|trustthisfolder/iu;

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

/** Waits until `holds` reads true of what the pane drew, and fails naming the last of it where the pane ends or `ms` passes first. */
async function drawnUntil(pane: Pane, what: string, holds: (screen: string) => boolean, ms: number): Promise<void> {
  await until(
    () => {
      if (holds(drawn(pane.printed()))) return true;
      if (pane.exited()) throw new Error(`the pane ended before ${what}; it drew last: ${drawn(pane.printed()).slice(-600)}`);
      return undefined;
    },
    what,
    { ms, fails: () => `no ${what} within ${String(ms)} ms; the pane drew last: ${drawn(pane.printed()).slice(-600)}` },
  );
}

/** Ends the pane's process and waits for it to be gone, so nothing of it writes in a folder after. */
async function endPane(pane: Pane): Promise<void> {
  if (!pane.exited()) pane.session.kill();
  await until(() => pane.exited() || undefined, "the pane's end after its kill");
}

/** The JSON object a state file holds. */
function stateOf(file: string): Record<string, unknown> {
  return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
}

describe.skipIf(!RUN)("a new account's first Claude Code pane with the person's first-start mark (#641)", () => {
  /** What each case started, to end after the cases. */
  const cleanups: (() => Promise<void> | void)[] = [];

  afterAll(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("runs the CLI on PATH against a stand-in model: under an account folder with a login and no mark it draws the theme screen, and after the adapter's furnishing it reaches the question of trust with neither first-start screen, the person's files as they were (H2, S1, S2, S7, S13)", async () => {
    const cli = execFileSync("/bin/sh", ["-c", "command -v claude"], { encoding: "utf8" }).trim();
    console.log(`claude --version: ${execFileSync(cli, ["--version"], { encoding: "utf8" }).trim()}`);
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-first-start-")));
    const home = join(base, "home");
    const own = join(home, ".claude");
    const account = join(base, "account");
    const work = join(base, "work");
    for (const folder of [own, account, work]) mkdirSync(folder, { recursive: true });
    // The person's own state file, at the home since no shell names a folder, with the mark and keys no account takes.
    const ownState = join(home, STATE_FILE);
    writeFileSync(ownState, JSON.stringify({ [FIRST_START_MARK]: true, lastOnboardingVersion: "2.1.334", userID: "person", oauthAccount: { emailAddress: "person@example.com" } }, null, 2));
    const ownSettings = join(own, "settings.json");
    writeFileSync(ownSettings, '{\n  "theme": "light"\n}\n');
    const login = { emailAddress: "account@example.com", accountUuid: "00000000-0000-0000-0000-00000000000a", organizationUuid: "00000000-0000-0000-0000-00000000000b" };
    const accountState = join(account, STATE_FILE);
    writeFileSync(accountState, JSON.stringify({ oauthAccount: login }, null, 2));
    symlinkSync(ownSettings, join(account, "settings.json"));
    const ownStateBefore = readFileSync(ownState, "utf8");

    const model = await startModelStandIn(() => "true");
    // The panes' processes end before the folders go, the stand-in model last.
    cleanups.push(() => model.close());
    cleanups.push(() => removeFolder(base));
    const env = { PATH: process.env.PATH ?? "", HOME: home, USER: process.env.USER ?? "", LANG: "en_US.UTF-8", TMPDIR: process.env.TMPDIR ?? "/tmp", ANTHROPIC_BASE_URL: model.url, ANTHROPIC_AUTH_TOKEN: "stand-in-token-not-a-secret", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", DISABLE_AUTOUPDATER: "1", CLAUDE_CONFIG_DIR: account };

    // Before the furnishing: the CLI stops at the theme screen, which is the hold of the issue.
    const before = startPane(cli, [], work, env);
    cleanups.push(() => endPane(before));
    await drawnUntil(before, "the theme screen", (screen) => THEME_SCREEN.test(screen) || TRUST_QUESTION.test(screen), 60_000);
    expect(drawn(before.printed()), "the CLI draws the theme screen under a folder with a login and no mark").toMatch(THEME_SCREEN);
    await endPane(before);
    expect(stateOf(accountState)[FIRST_START_MARK]).toBeUndefined();

    // The adapter's own furnishing, with a login shell that names no config folder, so the person's state file is the home's.
    const shell = standIn(join(base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${process.env.PATH ?? ""}' ''`);
    const adapter = claudeAdapter({ SHELL: shell, HOME: home, USER: process.env.USER ?? "", LANG: "en_US.UTF-8" });
    // The sign-in's command asks the lookup and runs nothing.
    await adapter.logins?.signIn(account);
    adapter.logins?.furnish(account);
    const marked = stateOf(accountState);
    expect(marked[FIRST_START_MARK]).toBe(true);
    expect(marked.oauthAccount).toEqual(login);

    const after = startPane(cli, [], work, env);
    cleanups.push(() => endPane(after));
    await drawnUntil(after, "the question of trust or the session", (screen) => TRUST_QUESTION.test(screen) || THEME_SCREEN.test(screen) || SECURITY_NOTES.test(screen) || /forshortcuts/u.test(screen), 60_000);
    const screen = drawn(after.printed());
    expect(screen, "the theme screen is not drawn").not.toMatch(THEME_SCREEN);
    expect(screen, "the security notes are not drawn").not.toMatch(SECURITY_NOTES);
    await endPane(after);

    const kept = stateOf(accountState);
    expect(kept[FIRST_START_MARK]).toBe(true);
    expect(kept.oauthAccount).toEqual(login);
    // The CLI writes an id of its own into the account's file; the person's is not carried.
    expect(kept.userID).not.toBe("person");
    expect(kept).not.toHaveProperty("lastOnboardingVersion");
    expect(readFileSync(ownState, "utf8")).toBe(ownStateBefore);
    expect(readFileSync(ownSettings, "utf8")).toBe('{\n  "theme": "light"\n}\n');
    // The case took 1.0 s alone and 0.8 s slowed with `OWLERY_TEST_SLOW=1` on the owner's Mac on 2026-12-07. The limit stands above each wait of 60 s for the CLI's screen with that time to spare, so a wait that runs out fails with its own message before the limit ends the case.
  }, 90_000);

  it.skipIf(ACCOUNT === "")("starts a real Claude Code pane under the account folder OWLERY_PANE_ACCOUNT names, after the adapter's furnishing, and reaches the session or the question of trust with no first-start screen, the person's settings.json as it was (H2, S1, S2)", async () => {
    const accountState = join(ACCOUNT, STATE_FILE);
    const held = stateOf(accountState);
    expect(held.oauthAccount, "OWLERY_PANE_ACCOUNT names a signed-in account folder, whose state file holds a login").toBeDefined();
    expect(held[FIRST_START_MARK], "OWLERY_PANE_ACCOUNT names a folder whose state file holds the first-start mark already, so this case would pass with or without the furnishing; take the key out of a copy first").not.toBe(true);

    // The person's own folder and state file, as the adapter reads them from the login shell (`claude.ts#claudeAdapter`).
    const lookup = lookupCommand(process.env);
    const found = parseLookup(execFileSync(lookup.command, lookup.args, { env: terminalEnv(process.env), encoding: "utf8", input: "", timeout: 20_000 }));
    const home = process.env.HOME || homedir();
    const ownFolder = found?.configDir ?? join(home, ".claude");
    const ownState = stateFileOf(found?.configDir ?? null, home);
    expect(stateOf(ownState)[FIRST_START_MARK], `the person's own state file, ${ownState}, holds the first-start mark, which is what the furnishing carries`).toBe(true);
    const ownSettings = join(ownFolder, "settings.json");
    const settingsBefore = existsSync(ownSettings) ? readFileSync(ownSettings, "utf8") : null;

    const adapter = claudeAdapter(process.env);
    // The notice asks the lookup, as the daemon does at its start.
    await adapter.notice();
    expect(adapter.defaultLoginFolder?.()).toBe(ownFolder);
    adapter.logins?.furnish(ACCOUNT);
    expect(stateOf(accountState)[FIRST_START_MARK], "the furnishing set the mark").toBe(true);

    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    const { repo, base } = repository;
    const runDir = join(base, "run");
    const settings = writeHookSettings(runDir);
    const server = await HookServer.listen(join(runDir, "hooks.sock"));
    cleanups.push(() => server.close());
    const events: HookEvent[] = [];
    server.onEvent((event) => events.push(event));
    const started = (): boolean => events.some((event) => event.name === "SessionStart");

    const { command, args, env } = paneCommands(process.env, settings, server.socketPath)("claude", 1, { continueLatest: false, folder: repo, base: null, accountDir: ACCOUNT, configDir: ACCOUNT });
    const pane = startPane(command, args, repo, { ...withoutPaneVariables(process.env), ...env });
    cleanups.push(() => endPane(pane));
    await drawnUntil(pane, "the session's start or the question of trust", (screen) => started() || TRUST_QUESTION.test(screen) || THEME_SCREEN.test(screen) || SECURITY_NOTES.test(screen), 90_000);
    const screen = drawn(pane.printed());
    expect(screen, "the theme screen is not drawn").not.toMatch(THEME_SCREEN);
    expect(screen, "the security notes are not drawn").not.toMatch(SECURITY_NOTES);
    // No prompt is sent: the pane ends at the session's start or at the question.
    await endPane(pane);

    expect(stateOf(accountState)[FIRST_START_MARK]).toBe(true);
    expect(existsSync(ownSettings) ? readFileSync(ownSettings, "utf8") : null, "the person's settings.json holds the bytes it held").toBe(settingsBefore);
    // A real pane's start under a signed-in account; no run of the suite times it. A person times it with `pnpm run pane:first-start` in `apps/desktop` and `OWLERY_PANE_ACCOUNT` set.
  }, 300_000);
});
