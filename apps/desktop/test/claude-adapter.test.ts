// layer: process
// The Claude adapter's run (`src/daemon/adapters/claude.ts`): how it finds
// the user's CLI through the login shell, a refresh's run and the account
// folder it runs under, the person's state file it reads the first-start
// mark from, the CLI's exit, its error output and its stop, and the notice
// of an old CLI. The adapter's name and features and the notice's text are
// `claude-adapter-reads.test.ts`'s, and what a login shell answers for
// `claude` is `claude-in-shell.test.ts`'s and `claude-in-shell-reads.test.ts`'s.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleEvent } from "../src/daemon/adapters/adapter";
import { claudeAdapter, claudeArgs, ERROR_OUTPUT_CHARS, INITIALIZE_LINE, KILL_AFTER_MS, promptLine } from "../src/daemon/adapters/claude";
import { FIRST_START_MARK, STATE_FILE } from "../src/daemon/adapters/claude-first-start";
import { recordReading } from "./recorded-times";
import { standInFrom } from "./stand-ins";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";
import { pause, STATE_MS, until } from "./waits";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** How long a stand-in CLI that hangs sleeps, which a case's bound reads: a stop or a notice that waited for the CLI's own end would take this long from before the CLI started. */
const HANG_MS = 30_000;

describe("the Claude adapter's run", () => {
  /**
   * A shell that stands for the user's login shell and names `cli` as the CLI
   * it found. It counts its own runs in a file beside it.
   */
  function fakeShell(folder: string, cli: string, configDir = ""): { env: NodeJS.ProcessEnv; lookups: () => number } {
    const count = join(folder, "lookups");
    writeFileSync(count, "");
    const shell = script(folder, "shell", `echo x >> '${count}'\nprintf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' '${configDir}'`);
    return { env: { SHELL: shell, HOME: folder, USER: "person", SECRET: "not-passed" }, lookups: () => readFileSync(count, "utf8").length / 2 };
  }

  /** Starts one run, as the launch that takes no role, a refresh, under the account's folder where one is given, and gives its events once it has exited. */
  async function run(env: NodeJS.ProcessEnv, prompt: string, cwd: string, accountDir?: string): Promise<RoleEvent[]> {
    const adapter = claudeAdapter(env);
    const events: RoleEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      adapter
        .start({ prompt, cwd, refresh: true, ...(accountDir === undefined ? {} : { accountDir }) }, (event) => {
          events.push(event);
          if (event.type === "exit") resolve();
        })
        .catch(reject);
    });
    return events;
  }

  it("launches a refresh with the arguments of a refresh under the account's folder, and reports the limit its stream hands over before its result (scenario 15)", async () => {
    const folder = temporaryFolder();
    const cwd = temporaryFolder();
    const account = temporaryFolder();
    const cli = script(
      folder,
      "cli",
      [
        `for a in "$@"; do printf '%s\\n' "$a"; done > '${folder}/args'`,
        `env | sort > '${folder}/env'`,
        `echo '{"type":"rate_limit_event","rate_limit_info":{"status":"allowed","resetsAt":1800000000,"rateLimitType":"five_hour","utilization":0.3}}'`,
        `echo '{"type":"result","is_error":false,"result":"OK","total_cost_usd":0.002}'`,
        "cat > /dev/null",
        "exit 0",
      ].join("\n"),
    );
    const adapter = claudeAdapter(fakeShell(folder, cli).env);
    const events: RoleEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      adapter
        .start({ prompt: "Reply with the single word OK.", cwd, accountDir: account, refresh: true }, (event) => {
          events.push(event);
          if (event.type === "exit") resolve();
        })
        .catch(reject);
    });
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(cwd, "refresh"));
    expect(readFileSync(join(folder, "env"), "utf8").split("\n")).toContain(`CLAUDE_CONFIG_DIR=${account}`);
    expect(events).toEqual([
      { type: "limit", status: "ok", used: 0.3, resetsAt: 1_800_000_000_000, window: "five_hour" },
      { type: "result", text: "OK", isError: false, usage: { costUsd: 0.002, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
  });

  it("launches the CLI with the account's folder as CLAUDE_CONFIG_DIR where it is given one, over the login shell's, with the login shell's where it is given none, and with no such name where the shell holds none either (the role session's half of scenario 3)", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", [`env | sort > '${folder}/env'`, `echo '{"type":"result","is_error":false,"result":"owl"}'`, "cat > /dev/null", "exit 0"].join("\n"));
    const configOf = (): string | undefined => readFileSync(join(folder, "env"), "utf8").split("\n").find((line) => line.startsWith("CLAUDE_CONFIG_DIR="))?.slice("CLAUDE_CONFIG_DIR=".length);
    const shellHolds = fakeShell(folder, cli, "/Users/person/.claude-of-the-shell").env;
    await run(shellHolds, "Q", folder, "/Users/person/accounts/work");
    expect(configOf()).toBe("/Users/person/accounts/work");
    await run(shellHolds, "Q", folder);
    expect(configOf()).toBe("/Users/person/.claude-of-the-shell");
    await run({ ...fakeShell(folder, cli).env, CLAUDE_CONFIG_DIR: "/Users/person/.claude-of-the-daemon" }, "Q", folder);
    expect(configOf()).toBeUndefined();
  });

  it("answers which folder the default login lives in from its lookup: none before the lookup answered and after one that failed, the folder the login shell names, and .claude of the home where the shell names none, whatever the daemon's own environment names", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exit 0");
    const named = claudeAdapter({ ...fakeShell(folder, cli, "/Users/person/.claude-of-the-shell").env, CLAUDE_CONFIG_DIR: "/Users/person/.claude-of-the-daemon" });
    expect(named.defaultLoginFolder?.()).toBeNull();
    // The notice asks the lookup, as the daemon does at its start.
    await named.notice();
    expect(named.defaultLoginFolder?.()).toBe("/Users/person/.claude-of-the-shell");
    const unnamed = claudeAdapter({ ...fakeShell(folder, cli).env, CLAUDE_CONFIG_DIR: "/Users/person/.claude-of-the-daemon" });
    await unnamed.notice();
    expect(unnamed.defaultLoginFolder?.()).toBe(join(folder, ".claude"));
    const lost = claudeAdapter({ SHELL: script(folder, "lost", "exit 1"), HOME: folder, CLAUDE_CONFIG_DIR: "/Users/person/.claude-of-the-daemon" });
    await lost.notice();
    expect(lost.defaultLoginFolder?.()).toBeNull();
  });

  it("carries the first-start mark into an account's state file from the person's own: .claude.json of the folder the login shell names, of the home where it names none, and from neither before the lookup answered (#641, H1 (a) and (b))", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exit 0");
    const named = join(folder, "named");
    mkdirSync(named);
    const marked = JSON.stringify({ [FIRST_START_MARK]: true });
    const unmarked = JSON.stringify({ [FIRST_START_MARK]: false });
    /** An account folder whose state file holds a login and no mark, and what its state file holds after `furnish` ran on it. */
    const furnished = (furnish: (account: string) => void): unknown => {
      const account = mkdtempSync(join(folder, "account-"));
      writeFileSync(join(account, STATE_FILE), JSON.stringify({ oauthAccount: { emailAddress: "account@example.com" } }));
      furnish(account);
      return (JSON.parse(readFileSync(join(account, STATE_FILE), "utf8")) as Record<string, unknown>)[FIRST_START_MARK];
    };
    // The shell names a folder: its state file is read, and not the home's, which holds no mark.
    writeFileSync(join(named, STATE_FILE), marked);
    writeFileSync(join(folder, STATE_FILE), unmarked);
    const ofNamed = claudeAdapter(fakeShell(folder, cli, named).env);
    expect(furnished((account) => ofNamed.logins?.furnish(account))).toBeUndefined();
    await ofNamed.notice();
    expect(furnished((account) => ofNamed.logins?.furnish(account))).toBe(true);
    // The shell names none: the home's state file is read, and not that of the home's .claude, which holds no mark.
    writeFileSync(join(named, STATE_FILE), unmarked);
    writeFileSync(join(folder, STATE_FILE), marked);
    mkdirSync(join(folder, ".claude"));
    writeFileSync(join(folder, ".claude", STATE_FILE), unmarked);
    const ofHome = claudeAdapter(fakeShell(folder, cli).env);
    await ofHome.notice();
    expect(furnished((account) => ofHome.logins?.furnish(account))).toBe(true);
    // Where the shell names a folder whose state file holds no mark, the home's mark is not read.
    expect(furnished((account) => ofNamed.logins?.furnish(account))).toBeUndefined();
    // The home is the one the adapter is given, and not the home of the process it runs in, whose state file holds a mark here.
    writeFileSync(join(folder, STATE_FILE), unmarked);
    const processHome = join(folder, "process-home");
    mkdirSync(processHome);
    writeFileSync(join(processHome, STATE_FILE), marked);
    const home = process.env.HOME;
    process.env.HOME = processHome;
    try {
      expect(furnished((account) => ofHome.logins?.furnish(account))).toBeUndefined();
    } finally {
      process.env.HOME = home;
    }
  });

  it("signs an account's folder in and out and reads its login through the CLI its lookup found, under a session's environment with the folder as CLAUDE_CONFIG_DIR, and links the person's names only once the lookup has answered", async () => {
    const folder = temporaryFolder();
    const own = join(folder, "own");
    mkdirSync(own);
    writeFileSync(join(own, "settings.json"), "{}\n");
    const account = join(folder, "account");
    mkdirSync(account);
    const cli = join(folder, "claude");
    standInFrom(cli, join(__dirname, "fixtures", "claude-auth-stand-in", "claude"));
    const adapter = claudeAdapter(fakeShell(folder, cli, own).env);
    adapter.logins?.furnish(account);
    expect(readdirSync(account)).toEqual([]);
    expect(await adapter.logins?.signIn(account)).toEqual({ command: cli, args: ["auth", "login"], env: { HOME: folder, USER: "person", PATH: "/usr/bin:/bin", LANG: "en_US.UTF-8", CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1", CLAUDE_CONFIG_DIR: account }, cwd: folder });
    adapter.logins?.furnish(account);
    expect(readdirSync(account)).toEqual(["settings.json"]);
    expect(await adapter.logins?.status(account)).toEqual({ signedIn: false, loginEndsAt: null, name: null });
    await adapter.logins?.signOut(account);
    expect(readFileSync(join(folder, "calls"), "utf8")).toBe(`auth status|${account}\nauth logout|${account}\n`);
  });

  it("asks the login shell, and runs each of the CLI's own commands, in the home folder, so no file of the folder the app was started in takes part (S6 of #2201)", async () => {
    const folder = temporaryFolder();
    const account = temporaryFolder();
    writeFileSync(join(account, ".claude.json"), "{}");
    const cli = script(folder, "cli", `printf '%s|%s\\n' "$*" "$(pwd -P)" >> '${folder}/ran'; [ "$1" != agents ] || echo '[]'; [ "$2" != status ] || echo '{"loggedIn":false}'`);
    const shell = script(folder, "shell", `printf 'the shell|%s\\n' "$(pwd -P)" >> '${folder}/ran'; printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const adapter = claudeAdapter({ SHELL: shell, HOME: folder, USER: "person" });
    await adapter.notice();
    await adapter.logins?.status(account);
    await adapter.logins?.signOut(account);
    await adapter.runningConversations?.(account);
    const ran = readFileSync(join(folder, "ran"), "utf8").trim().split("\n").map((line) => line.split("|"));
    expect(ran.map(([what]) => what)).toEqual(["the shell", "--version", "auth status", "auth logout", expect.stringMatching(/^agents/u)]);
    expect(new Set(ran.map(([, at]) => at))).toEqual(new Set([folder]));
    expect((await adapter.logins?.signIn(account))?.cwd).toBe(folder);
  });

  it("launches the CLI the shell found, in the folder, with the flags and the five names, writes the handshake and then the prompt on standard input, ends the input at the result, and maps what it prints", async () => {
    const folder = temporaryFolder();
    const cwd = temporaryFolder();
    // Stands for the CLI: records how it was launched, then prints two lines of the stream.
    const cli = script(
      folder,
      "cli",
      [
        `pwd -P > '${folder}/cwd'`,
        `for a in "$@"; do printf '%s\\n' "$a"; done > '${folder}/args'`,
        `env | sort > '${folder}/env'`,
        `echo '{"type":"assistant","message":{"content":[{"type":"text","text":"owl"}]}}'`,
        `echo '{"type":"result","is_error":false,"result":"owl","total_cost_usd":0.5}'`,
        // It exits only at the end of its input, as a session whose host answers its requests does.
        `cat > '${folder}/stdin'`,
        "exit 0",
      ].join("\n"),
    );
    const events = await run(fakeShell(folder, cli).env, "Which bird?", cwd);
    expect(events).toEqual([
      { type: "text", text: "owl" },
      { type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
    expect(readFileSync(join(folder, "cwd"), "utf8").trim()).toBe(cwd);
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(cwd, "refresh"));
    const names = readFileSync(join(folder, "env"), "utf8")
      .split("\n")
      .flatMap((line) => (line.includes("=") ? [line.slice(0, line.indexOf("="))] : []))
      // What `sh` sets for itself.
      .filter((name) => !["PWD", "SHLVL", "_", "OLDPWD"].includes(name));
    expect(names).toEqual(["CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD", "HOME", "LANG", "PATH", "USER"]);
    // The handshake on the first line, the prompt on the second, and then the end of the input, which the result brought.
    expect(readFileSync(join(folder, "stdin"), "utf8")).toBe(`${INITIALIZE_LINE}${promptLine("Which bird?")}`);
    expect(JSON.parse(INITIALIZE_LINE)).toEqual({ type: "control_request", request_id: "owlery-initialize", request: { subtype: "initialize" } });
    expect(INITIALIZE_LINE.endsWith("\n")).toBe(true);
  });

  it.each([
    ["names the key of the environment", "ANTHROPIC_API_KEY", false],
    ["names a key helper", "apiKeyHelper", false],
    ["names the key a login manages", "/login managed key", false],
    ["names no key, as a subscription login does", "none", true],
    ["names a login the adapter does not know", "a login of another kind", true],
    ["names the login by no string", 7, true],
    ["is not there", undefined, true],
  ])("marks the turn's cost as a charge only where the stream's init line names a key: an init line that %s (%s) gives converted %s", async (_, source, converted) => {
    const folder = temporaryFolder();
    const init = JSON.stringify({ type: "system", subtype: "init", ...(source === undefined ? {} : { apiKeySource: source }) });
    const result = JSON.stringify({ type: "result", is_error: false, result: "owl", total_cost_usd: 0.5, modelUsage: { "owl-1": { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4, costUSD: 0.5 } } });
    const cli = script(folder, "cli", [`echo '${init}'`, `echo '${result}'`, "cat > /dev/null", "exit 0"].join("\n"));
    const events = await run(fakeShell(folder, cli).env, "Q", folder);
    expect(events.at(-2)).toEqual({ type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: 0.5 }] } });
  });

  it("marks the cost as converted where the result came before any init line, and where a later init line names a key after the first named none", async () => {
    const folder = temporaryFolder();
    const keyed = '{"type":"system","subtype":"init","apiKeySource":"ANTHROPIC_API_KEY"}';
    const unkeyed = '{"type":"system","subtype":"init","apiKeySource":"none"}';
    const result = '{"type":"result","is_error":false,"result":"owl","total_cost_usd":0.5}';
    const early = script(folder, "early", [`echo '${result}'`, `echo '${keyed}'`, "cat > /dev/null", "exit 0"].join("\n"));
    expect((await run(fakeShell(folder, early).env, "Q", folder)).at(-2)).toMatchObject({ type: "result", usage: { converted: true } });
    const twice = script(folder, "twice", [`echo '${unkeyed}'`, `echo '${keyed}'`, `echo '${result}'`, "cat > /dev/null", "exit 0"].join("\n"));
    expect((await run(fakeShell(folder, twice).env, "Q", folder)).at(-2)).toMatchObject({ type: "result", usage: { converted: true } });
  });

  it("reports the session's own id and its model once, before the session's first text, from the first init line of a launch that names no role's agent: a later init line names nothing, and a first one with no id leaves the session unnamed", async () => {
    const folder = temporaryFolder();
    const init = (fields: object): string => JSON.stringify({ type: "system", subtype: "init", ...fields });
    const answer = '{"type":"assistant","message":{"content":[{"type":"text","text":"owl"}]}}';
    const result = '{"type":"result","is_error":false,"result":"owl"}';
    const printing = (name: string, lines: string[]): string => script(folder, name, [...lines.map((line) => `echo '${line}'`), "cat > /dev/null", "exit 0"].join("\n"));
    const answered: RoleEvent[] = [
      { type: "text", text: "owl" },
      { type: "result", text: "owl", isError: false, usage: null },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ];

    const named = printing("named", [init({ session_id: "s-1", model: "owl-large" }), init({ session_id: "s-2", model: "owl-small" }), answer, result]);
    expect(await run(fakeShell(folder, named).env, "Q", folder)).toEqual([{ type: "session", id: "s-1", model: "owl-large" }, ...answered]);
    const unnamed = printing("unnamed", [init({ model: "owl-large" }), init({ session_id: "s-2", model: "owl-small" }), answer, result]);
    expect(await run(fakeShell(folder, unnamed).env, "Q", folder)).toEqual(answered);
    const late = printing("late", [answer, init({ session_id: "s-1" }), result]);
    expect((await run(fakeShell(folder, late).env, "Q", folder)).map((event) => event.type)).toEqual(["text", "session", "result", "exit"]);
  });

  it("asks the login shell with a pane's environment: none of what a package script or Electron gave the app, and no node_modules folder in PATH", async () => {
    const folder = temporaryFolder();
    // Stands for the login shell: records the environment it was started with, then names no CLI.
    const shell = script(folder, "shell", `env | sort > '${folder}/shell-env'; printf '\\n__owlery_cli=\\n'`);
    const env = {
      SHELL: shell,
      HOME: folder,
      PATH: `${folder}/node_modules/.bin:/usr/bin:/bin`,
      npm_config_prefix: "/opt/prefix",
      npm_lifecycle_event: "start",
      ELECTRON_RUN_AS_NODE: "1",
      PNPM_HOME: "/opt/pnpm",
    };
    await expect(claudeAdapter(env).start({ prompt: "Q", cwd: folder, refresh: true }, () => {})).rejects.toThrow("claude was not found");
    const received = Object.fromEntries(
      readFileSync(join(folder, "shell-env"), "utf8")
        .split("\n")
        .flatMap((line) => (line.includes("=") ? [[line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]] : [])),
    );
    expect(received).toMatchObject({ HOME: folder, PATH: "/usr/bin:/bin", PNPM_HOME: "/opt/pnpm" });
    expect(Object.keys(received)).not.toContain("npm_config_prefix");
    expect(Object.keys(received)).not.toContain("npm_lifecycle_event");
    expect(Object.keys(received)).not.toContain("ELECTRON_RUN_AS_NODE");
  });

  it("reports the exit code of a CLI that ends without a result, and what it printed on its error stream", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "echo 'not json'\necho 'error: unknown option' >&2\nexit 3");
    expect(await run(fakeShell(folder, cli).env, "Q", folder)).toEqual([{ type: "exit", exitCode: 3, errorOutput: "error: unknown option\n" }]);
  });

  it("keeps the last ERROR_OUTPUT_CHARS characters of the error stream, and no half of a character at their start", async () => {
    const folder = temporaryFolder();
    const plain = script(folder, "plain", `printf '%s' '${"b".repeat(3000)}end' >&2\nexit 1`);
    expect(await run(fakeShell(folder, plain).env, "Q", folder)).toEqual([{ type: "exit", exitCode: 1, errorOutput: `${"b".repeat(1997)}end` }]);
    // An a, 1,501 owls and an x are 3,004 of a string's characters, so the last 2,000 would open with the second half of an owl.
    const owls = script(folder, "owls", `printf '%s' 'a${"\u{1F989}".repeat(1501)}x' >&2\nexit 1`);
    const [exit] = await run(fakeShell(folder, owls).env, "Q", folder);
    expect(exit).toEqual({ type: "exit", exitCode: 1, errorOutput: `${"\u{1F989}".repeat(999)}x` });
    expect(ERROR_OUTPUT_CHARS).toBe(2000);
  });

  it("fails to start, saying so, where the login shell finds no CLI", async () => {
    const folder = temporaryFolder();
    const { env } = fakeShell(folder, "");
    await expect(claudeAdapter(env).start({ prompt: "Q", cwd: folder, refresh: true }, () => {})).rejects.toThrow(`claude was not found by the login shell (${env.SHELL})`);
  });

  it("asks a login shell that refused the line again at the next session, and starts there once it answers (S6 of #2099)", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exit 0");
    const shell = script(folder, "zsh", `[ -e '${folder}/mended' ] || { echo 'syntax error' >&2; exit 127; }\nprintf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const adapter = claudeAdapter({ SHELL: shell, HOME: folder }, { lookupTimeoutMs: STATE_MS });
    await expect(adapter.start({ prompt: "Q", cwd: folder, refresh: true }, () => {})).rejects.toThrow(`the login shell (${shell}) could not run what Owlery asked it`);
    writeFileSync(join(folder, "mended"), "");
    await new Promise<void>((resolve, reject) => adapter.start({ prompt: "Q", cwd: folder, refresh: true }, (event) => event.type === "exit" && resolve()).catch(reject));
  });

  it("starts a session on the file an alias names, and names that file for a pane once the lookup answered, for as long as the person can run it; a CLI found on PATH, a lookup that failed and one not yet asked name none (S33 and S34 of #2099)", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", `echo ran >> '${folder}/ran'`);
    const answering = (name: string, answer: string): NodeJS.ProcessEnv => ({ SHELL: script(join(folder, name), "zsh", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${answer}' '/usr/bin:/bin'`), HOME: folder });
    for (const name of ["aliased", "found", "failed"]) mkdirSync(join(folder, name));
    const aliased = claudeAdapter(answering("aliased", `alias claude=${cli}`), { lookupTimeoutMs: STATE_MS });
    expect(aliased.aliasedCli?.()).toBeNull();
    await new Promise<void>((resolve, reject) => aliased.start({ prompt: "Q", cwd: folder, refresh: true }, (event) => event.type === "exit" && resolve()).catch(reject));
    expect(readFileSync(join(folder, "ran"), "utf8")).toBe("ran\n");
    expect(aliased.aliasedCli?.()).toBe(cli);
    const found = claudeAdapter(answering("found", cli), { lookupTimeoutMs: STATE_MS });
    await found.notice();
    expect([found.defaultLoginFolder?.(), found.aliasedCli?.()]).toEqual([join(folder, ".claude"), null]);
    const failed = claudeAdapter(answering("failed", "alias claude='claude --foo'"), { lookupTimeoutMs: STATE_MS });
    await failed.notice();
    expect(failed.aliasedCli?.()).toBeNull();
    rmSync(cli);
    expect(aliased.aliasedCli?.()).toBeNull();
  });

  it("fails to start, saying so, where the login shell does not answer in time", async () => {
    const folder = temporaryFolder();
    const shell = script(folder, "shell", "exec sleep 30");
    await expect(claudeAdapter({ SHELL: shell }, { lookupTimeoutMs: 100 }).start({ prompt: "Q", cwd: folder, refresh: true }, () => {})).rejects.toThrow(`the login shell (${shell}) did not answer where claude is`);
  });

  it("fails to start where the folder is gone", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exit 0");
    await expect(claudeAdapter(fakeShell(folder, cli).env).start({ prompt: "Q", cwd: join(folder, "gone"), refresh: true }, () => {})).rejects.toThrow();
  });

  it("asks the login shell once, however many sessions start", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exit 0");
    const shell = fakeShell(folder, cli);
    const adapter = claudeAdapter(shell.env);
    const ended = () => new Promise<void>((resolve, reject) => adapter.start({ prompt: "Q", cwd: folder, refresh: true }, (event) => event.type === "exit" && resolve()).catch(reject));
    await Promise.all([ended(), ended()]);
    await ended();
    expect(shell.lookups()).toBe(1);
  });

  it("stops a run: the stop settles once the CLI's process has ended, and a second stop gives the same promise", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", "exec sleep 30");
    const events: RoleEvent[] = [];
    const started = await claudeAdapter(fakeShell(folder, cli).env).start({ prompt: "Q", cwd: folder, refresh: true }, (event) => events.push(event));
    const stopping = started.stop();
    expect(started.stop()).toBe(stopping);
    const at = Date.now();
    await stopping;
    // The sleep ends at the signal, so no kill was needed.
    const took = Date.now() - at;
    recordReading("the milliseconds the stop took to settle once the CLI ended at the signal", took);
    expect(took).toBeLessThan(KILL_AFTER_MS);
    await until(() => (events.length === 0 ? undefined : true), "an event of the stopped run");
    expect(events.map((event) => event.type)).toEqual(["exit"]);
  });

  /** Whether a process of that id runs. */
  const alive = (pid: number): boolean => {
    try {
      process.kill(pid, 0);
      return true;
    } catch {
      return false;
    }
  };

  /** The pid a script wrote into a file, once it has; the process is killed after the case where it still runs then. */
  async function pidIn(file: string): Promise<number> {
    const pid = Number(await until(() => (existsSync(file) && readFileSync(file, "utf8").trim() !== "" ? readFileSync(file, "utf8").trim() : undefined), `a pid in ${file}`));
    cleanups.push(() => {
      if (alive(pid)) process.kill(pid, "SIGKILL");
    });
    return pid;
  }

  it("kills a CLI that ignores the signal KILL_AFTER_MS after it, and what the CLI started in its group with it", async () => {
    const folder = temporaryFolder();
    // An ignored signal stays ignored across `exec` and in a child started after the trap.
    const cli = script(folder, "cli", `trap '' TERM\nsleep 30 &\necho $! > '${folder}/child'\necho $$ > '${folder}/cli-pid'\nexec sleep ${String(HANG_MS / 1000)}`);
    const events: RoleEvent[] = [];
    // The CLI's sleep starts after this reading, so a stop that waited for the CLI's own end would settle HANG_MS after it at the soonest. Read from the stop's call, that end comes sooner by the time the start took.
    const began = Date.now();
    const started = await claudeAdapter(fakeShell(folder, cli).env).start({ prompt: "Q", cwd: folder, refresh: true }, (event) => events.push(event));
    const [cliPid, childPid] = [await pidIn(join(folder, "cli-pid")), await pidIn(join(folder, "child"))];
    const at = Date.now();
    await started.stop();
    const ended = Date.now();
    const took = ended - at;
    recordReading("the milliseconds the stop took, the kill KILL_AFTER_MS after the signal among them", took);
    expect(took).toBeGreaterThanOrEqual(KILL_AFTER_MS - 50);
    expect(ended - began).toBeLessThan(HANG_MS);
    // The kill comes KILL_AFTER_MS after the signal, and not later: a timer that ran its length twice would pass the bound under HANG_MS.
    expect(took).toBeLessThan(2 * KILL_AFTER_MS);
    expect(alive(cliPid)).toBe(false);
    // The child was the shell's, and is reaped by whoever took it when the shell's process ended.
    await until(() => (alive(childPid) ? undefined : true), "the end of the child the CLI started");
    expect(KILL_AFTER_MS).toBe(2000);
    await until(() => (events.length === 0 ? undefined : true), "an event of the killed run");
    expect(events).toEqual([{ type: "exit", exitCode: null, signal: "SIGKILL", errorOutput: "" }]);
  });

  it("reports the exit of a CLI whose child still holds its streams soon after the exit, and signals nothing once the CLI has exited", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", `sleep 30 &\necho $! > '${folder}/child'\necho 'gone' >&2\nexit 4`);
    const events: RoleEvent[] = [];
    const started = await claudeAdapter(fakeShell(folder, cli).env).start({ prompt: "Q", cwd: folder, refresh: true }, (event) => events.push(event));
    const childPid = await pidIn(join(folder, "child"));
    await until(() => (events.length === 0 ? undefined : true), "the CLI's exit");
    expect(events).toEqual([{ type: "exit", exitCode: 4, errorOutput: "gone\n" }]);
    // The child holds the streams until its sleep ends, so an exit reported while the child still runs, as the end of the case reads it, is one that did not wait for the streams.
    // The CLI's group may be gone or another's by now, so the stop signals it no more.
    await started.stop();
    // A wait that measures time on purpose: a signal the stop sent to the group would have ended the child within it.
    await pause(100, "a signal the stop sent to the group");
    expect(alive(childPid)).toBe(true);
  });

  it("reports the signal that ended a CLI, and no code, where a child it started still holds its streams", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", `sleep 30 &\necho $! > '${folder}/child'\necho 'gone' >&2\nkill -TERM $$`);
    const events = await run(fakeShell(folder, cli).env, "Q", folder);
    // The child is killed after the case.
    await pidIn(join(folder, "child"));
    expect(events).toEqual([{ type: "exit", exitCode: null, signal: "SIGTERM", errorOutput: "gone\n" }]);
  });

  it("reports nothing after the exit, and closes both streams to a child the CLI started, so what the child prints later fails to reach the run", async () => {
    const folder = temporaryFolder();
    // The child ignores SIGPIPE, so it goes on to write how each of its two writes ended, 0 where the stream was still open to it.
    const late = `{"type":"result","is_error":false,"result":"late","total_cost_usd":0}`;
    const cli = script(folder, "cli", `(trap '' PIPE; sleep 1; echo '${late}'; out=$?; echo 'late' >&2; err=$?; echo "$out $err" > '${folder}/printed') &\nexit 0`);
    const events: RoleEvent[] = [];
    await claudeAdapter(fakeShell(folder, cli).env).start({ prompt: "Q", cwd: folder, refresh: true }, (event) => events.push(event));
    const printed = join(folder, "printed");
    const [out, err] = (await until(() => (existsSync(printed) && readFileSync(printed, "utf8").trim() !== "" ? readFileSync(printed, "utf8").trim() : undefined), "how the child's two late writes ended")).split(" ");
    expect([out === "0", err === "0"]).toEqual([false, false]);
    // A wait that measures time on purpose: an event the late lines raised would have reached the run within it.
    await pause(100, "an event from the child's late lines");
    expect(events).toEqual([{ type: "exit", exitCode: 0, errorOutput: "" }]);
  });

  describe("the notice of an old CLI", () => {
    const older = (found: string): string => `Claude Code ${found} is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`;
    /** A CLI that prints `printed` where its one argument is `--version`, and records how it was run. */
    const versionCli = (folder: string, printed: string): string =>
      script(folder, "cli", [`for a in "$@"; do printf '%s\\n' "$a"; done > '${folder}/args'`, `env | sort > '${folder}/env'`, `[ "$*" = "--version" ] && printf '%s\\n' '${printed}'`, "exit 0"].join("\n"));

    it("runs the CLI the shell found with --version alone and a session's five names, and names an older version it printed", async () => {
      const folder = temporaryFolder();
      const cli = versionCli(folder, "2.1.300 (Claude Code)");
      expect(await claudeAdapter(fakeShell(folder, cli).env).notice()).toBe(older("2.1.300"));
      expect(readFileSync(join(folder, "args"), "utf8")).toBe("--version\n");
      const names = readFileSync(join(folder, "env"), "utf8")
        .split("\n")
        .flatMap((line) => (line.includes("=") ? [line.slice(0, line.indexOf("="))] : []))
        // What `sh` sets for itself.
        .filter((name) => !["PWD", "SHLVL", "_", "OLDPWD"].includes(name));
      expect(names).toEqual(["CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD", "HOME", "LANG", "PATH", "USER"]);
    });

    it("has no notice for a CLI that prints 2.1.329, 2.2.0 or 2.10.0", async () => {
      for (const found of ["2.1.329", "2.2.0", "2.10.0"]) {
        const folder = temporaryFolder();
        const adapter = claudeAdapter(fakeShell(folder, versionCli(folder, `${found} (Claude Code)`)).env);
        expect(await adapter.notice(), found).toBeNull();
        // The CLI was asked: the answer is its version's and not a failed run's.
        expect(readFileSync(join(folder, "args"), "utf8"), found).toBe("--version\n");
      }
    });

    it("reads the version a CLI printed though the CLI then exits with a failure", async () => {
      const folder = temporaryFolder();
      const cli = script(folder, "cli", "echo '2.1.300 (Claude Code)'\nexit 3");
      expect(await claudeAdapter(fakeShell(folder, cli).env).notice()).toBe(older("2.1.300"));
    });

    it("has no notice, and rejects nothing, where no CLI is found, where the login shell does not answer, where the CLI prints no version, and where the CLI does not answer in time", async () => {
      const folder = temporaryFolder();
      expect(await claudeAdapter(fakeShell(folder, "").env).notice()).toBeNull();
      const silent = script(folder, "silent-shell", "exec sleep 30");
      expect(await claudeAdapter({ SHELL: silent }, { lookupTimeoutMs: 100 }).notice()).toBeNull();
      expect(await claudeAdapter(fakeShell(folder, script(folder, "wordy", "echo 'Claude Code'")).env).notice()).toBeNull();
      expect(await claudeAdapter(fakeShell(folder, script(folder, "failing", "echo 'error: unknown option' >&2\nexit 1")).env).notice()).toBeNull();
      const LOOKUP_MS = 1000;
      const started = Date.now();
      expect(await claudeAdapter(fakeShell(folder, script(folder, "hanging", `exec sleep ${String(HANG_MS / 1000)}`)).env, { lookupTimeoutMs: LOOKUP_MS }).notice()).toBeNull();
      const took = Date.now() - started;
      recordReading("the milliseconds the notice took with a CLI that hangs, under a lookup limit of 1000 ms", took);
      // The notice gives up at the limit it was handed. A limit that ran its length twice would still pass a bound under HANG_MS, so the bound is the limit twice.
      expect(took).toBeLessThan(2 * LOOKUP_MS);
    });

    it("runs the CLI again at each call, so the notice goes once the person updated, and asks the login shell once for the notices and the sessions together", async () => {
      const folder = temporaryFolder();
      const version = join(folder, "version");
      writeFileSync(version, "2.1.300 (Claude Code)\n");
      const cli = script(folder, "cli", `if [ "$1" = "--version" ]; then cat '${version}'; exit 0; fi\nexit 0`);
      const shell = fakeShell(folder, cli);
      const adapter = claudeAdapter(shell.env);
      expect(await adapter.notice()).toBe(older("2.1.300"));
      writeFileSync(version, "2.1.329 (Claude Code)\n");
      expect(await adapter.notice()).toBeNull();
      await new Promise<void>((resolve, reject) => adapter.start({ prompt: "Q", cwd: folder, refresh: true }, (event) => event.type === "exit" && resolve()).catch(reject));
      expect(shell.lookups()).toBe(1);
    });

    it("asks the login shell again for a session after a notice whose lookup found no CLI", async () => {
      const folder = temporaryFolder();
      const shell = fakeShell(folder, "");
      const adapter = claudeAdapter(shell.env);
      expect(await adapter.notice()).toBeNull();
      await expect(adapter.start({ prompt: "Q", cwd: folder, refresh: true }, () => {})).rejects.toThrow(`claude was not found by the login shell (${shell.env.SHELL})`);
      expect(shell.lookups()).toBe(2);
    });
  });
});
