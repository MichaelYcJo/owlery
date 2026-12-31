// layer: process
// What a launch of Claude Code is given (`src/daemon/adapters/claude.ts`):
// the flags of a refresh and of each role, the environment, and the line
// that carries the prompt.
import { describe, expect, it } from "vitest";
import { claudeArgs, claudeEnv, promptLine } from "../src/daemon/adapters/claude";
import { agentOf, toolsOf } from "../src/daemon/adapters/claude-roles";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { stageOf } from "./claude-adapter-cases";

describe("the Claude adapter's launch", () => {
  it("passes exactly the flags that detach the session, keep the permission checks and bring each request to the session's own streams, and gives a refresh of an account's usage no tool at all, one turn and no transcript (scenario 15)", () => {
    expect(claudeArgs("/work/tree", "refresh")).toEqual([
      "-p",
      "--input-format",
      "stream-json",
      "--output-format",
      "stream-json",
      "--verbose",
      "--setting-sources",
      "",
      "--settings",
      '{"disableAllHooks":true,"autoMemoryEnabled":false}',
      "--strict-mcp-config",
      "--permission-mode",
      "default",
      "--permission-prompt-tool",
      "stdio",
      "--tools",
      "",
      "--max-turns",
      "1",
      "--no-session-persistence",
      "--add-dir",
      "/work/tree",
    ]);
  });

  it("gives a role launch the role's tools as one value, then the bundle, the role's agent, its stage's model where the stage names one, and the rules file, and the bundle's folder after the worktree, and nothing else", () => {
    const role = { bundleDir: "/app/dist/bundle", agent: "owlery:proofer", model: null, rulesFile: "/run/roles/proofer-round.md", tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [], denyWrite: ["/work/tree", "/app/dist/bundle"], denyRead: ["/run"], allowRead: [] }, scratch: null };
    expect(claudeArgs("/work/tree", role)).toEqual([
      "-p",
      "--input-format",
      "stream-json",
      "--output-format",
      "stream-json",
      "--verbose",
      "--setting-sources",
      "",
      "--settings",
      '{"disableAllHooks":true,"autoMemoryEnabled":false,"includeGitInstructions":false,"sandbox":{"enabled":true,"failIfUnavailable":true,"allowUnsandboxedCommands":false,"autoAllowBashIfSandboxed":false,"filesystem":{"allowWrite":[],"denyWrite":["/work/tree","/app/dist/bundle"],"denyRead":["/run"],"allowRead":[]},"network":{"strictAllowlist":true,"allowedDomains":[],"allowLocalBinding":true}}}',
      "--strict-mcp-config",
      "--permission-mode",
      "default",
      "--permission-prompt-tool",
      "stdio",
      "--tools",
      "Read,Glob,Grep,Bash",
      "--plugin-dir",
      "/app/dist/bundle",
      "--agent",
      "owlery:proofer",
      "--append-system-prompt-file",
      "/run/roles/proofer-round.md",
      "--include-partial-messages",
      "--add-dir",
      "/work/tree",
      "/app/dist/bundle",
    ]);
    // A stage that names a model is launched on it, by the one option after the agent's.
    const named = claudeArgs("/work/tree", { ...role, agent: "owlery:inspector", model: "opus" });
    expect(named.slice(named.indexOf("--agent"), named.indexOf("--append-system-prompt-file"))).toEqual(["--agent", "owlery:inspector", "--model", "opus"]);
    expect(named.filter((arg) => arg === "--model")).toHaveLength(1);
    expect(claudeArgs("/work/tree", role)).not.toContain("--model");
  });

  it("gives a role launch the dollar cap as `--max-budget-usd` and its amount, once, before the folders, where the launch holds one, and gives no launch without one the option, a refresh of an account's usage never", () => {
    const role = { bundleDir: "/app/dist/bundle", agent: "owlery:proofer", model: null, rulesFile: "/run/roles/proofer-round.md", tools: ["Read"], sandbox: { allowWrite: [], denyWrite: [], denyRead: [], allowRead: [] }, scratch: null };
    const capped = claudeArgs("/work/tree", { ...role, budgetUsd: 2.5 });
    expect(capped.slice(capped.indexOf("--include-partial-messages"), capped.indexOf("--add-dir"))).toEqual(["--include-partial-messages", "--max-budget-usd", "2.5"]);
    expect(capped.filter((arg) => arg === "--max-budget-usd")).toHaveLength(1);
    expect(claudeArgs("/work/tree", role)).not.toContain("--max-budget-usd");
    expect(claudeArgs("/work/tree", "refresh")).not.toContain("--max-budget-usd");
    // An amount `String` prints in exponent form is given in fixed decimals.
    const cap = (budgetUsd: number): string => {
      const args = claudeArgs("/work/tree", { ...role, budgetUsd });
      return args[args.indexOf("--max-budget-usd") + 1] ?? "";
    };
    for (const budgetUsd of [3.5e-15, 2.5e-7]) expect(cap(budgetUsd)).toMatch(/^\d+(\.\d+)?$/);
    expect(cap(12.345678901)).toBe("12.345679");
    expect(claudeArgs("/work/tree", "refresh")).not.toContain("--include-partial-messages");
  });

  it("turns no permission check off, for a refresh and for each role: the mode is default, and no other mode and no option that skips a check is named", () => {
    const launches = [claudeArgs("/work/tree", "refresh"), ...ROLE_STAGES.map((pair) => claudeArgs("/work/tree", { bundleDir: "/bundle", agent: agentOf(stageOf(pair)), model: stageOf(pair).model, rulesFile: "/rules.md", tools: toolsOf(pair), sandbox: { allowWrite: [], denyWrite: ["/bundle"], denyRead: [], allowRead: [] }, scratch: null }))];
    expect(launches).toHaveLength(8);
    for (const args of launches) {
      expect(args.filter((arg) => arg === "--permission-mode")).toHaveLength(1);
      expect(args[args.indexOf("--permission-mode") + 1]).toBe("default");
      for (const off of ["bypassPermissions", "acceptEdits", "auto", "dontAsk", "--dangerously-skip-permissions", "--allow-dangerously-skip-permissions", "--bare", "--permission-prompts"]) expect(args, off).not.toContain(off);
    }
  });

  it("gives a session under System default, where the login shell holds no config folder, five names of the environment and nothing else of the daemon's, the daemon's own config folder neither", () => {
    const daemonEnv = {
      HOME: "/Users/person",
      USER: "person",
      PATH: "/usr/bin:/bin",
      LANG: "ko_KR.UTF-8",
      SHELL: "/bin/zsh",
      CLAUDE_CODE_PLUGIN_DIRS: "/somewhere/plugins",
      CLAUDECODE: "1",
      ANTHROPIC_API_KEY: "not-passed",
      OWLERY_RUN_DIR: "/run",
      CLAUDE_CONFIG_DIR: "/Users/person/.claude-of-the-daemon",
    };
    const five = {
      HOME: "/Users/person",
      USER: "person",
      PATH: "/Users/person/.local/bin:/usr/bin",
      LANG: "ko_KR.UTF-8",
      CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1",
    };
    expect(claudeEnv(daemonEnv, "/Users/person/.local/bin:/usr/bin")).toEqual(five);
    expect(claudeEnv(daemonEnv, "/Users/person/.local/bin:/usr/bin", null)).toEqual(five);
    expect(claudeEnv(daemonEnv, "/Users/person/.local/bin:/usr/bin", "")).toEqual(five);
  });

  it("gives a session the config folder it is given, an account's or the login shell's, as CLAUDE_CONFIG_DIR beside the five names", () => {
    expect(claudeEnv({ HOME: "/Users/person", USER: "person", LANG: "ko_KR.UTF-8", CLAUDE_CONFIG_DIR: "/elsewhere" }, "/usr/bin", "/Users/person/accounts/work")).toEqual({
      HOME: "/Users/person",
      USER: "person",
      PATH: "/usr/bin",
      LANG: "ko_KR.UTF-8",
      CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1",
      CLAUDE_CONFIG_DIR: "/Users/person/accounts/work",
    });
  });

  it("gives a UTF-8 locale where the daemon inherited none", () => {
    expect(claudeEnv({ HOME: "/Users/person", USER: "person" }, "/usr/bin")).toEqual({
      HOME: "/Users/person",
      USER: "person",
      PATH: "/usr/bin",
      LANG: "en_US.UTF-8",
      CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1",
    });
  });

  it("writes the prompt as one user message on one line", () => {
    const line = promptLine('Say "owl"\nand stop');
    expect(line.endsWith("\n")).toBe(true);
    expect(line.slice(0, -1)).not.toContain("\n");
    expect(JSON.parse(line)).toEqual({ type: "user", message: { role: "user", content: [{ type: "text", text: 'Say "owl"\nand stop' }] } });
  });
});
