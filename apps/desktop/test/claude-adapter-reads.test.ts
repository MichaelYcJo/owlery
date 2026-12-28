// layer: logic
// What the Claude adapter (`src/daemon/adapters/claude.ts`) reads and
// declares from values: the command that asks the login shell, the CLI found
// in what the shell printed, the adapter's name and features, and the notice
// of an old CLI from the version it printed. Each case calls the function with
// values and starts no process; the cases that run a login shell or a CLI are
// `claude-adapter.test.ts`'s.
import { describe, expect, it } from "vitest";
import { claudeAdapter, LOOKUP_SCRIPT, lookupCommand, MIN_CLAUDE_VERSION, parseLookup, versionNotice } from "../src/daemon/adapters/claude";

describe("finding the user's CLI", () => {
  it("asks the user's login shell, read as it is in a terminal", () => {
    expect(lookupCommand({ SHELL: "/bin/bash" })).toEqual({ command: "/bin/bash", args: ["-l", "-i", "-c", LOOKUP_SCRIPT] });
    expect(lookupCommand({}).command).toBe("/bin/zsh");
  });

  it("reads the CLI's path, the shell's PATH and the shell's config folder from between whatever else the shell printed, and no config folder where the shell holds none or printed no such line", () => {
    const printed = "Welcome back\n\n__owlery_cli=/Users/person/.local/bin/claude\n__owlery_path=/Users/person/.local/bin:/usr/bin\n__owlery_config=/Users/person/.claude-work\nbye\n";
    expect(parseLookup(printed)).toEqual({ cli: "/Users/person/.local/bin/claude", path: "/Users/person/.local/bin:/usr/bin", configDir: "/Users/person/.claude-work", names: {} });
    expect(parseLookup("\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n__owlery_config=\n")).toEqual({ cli: "/bin/claude", path: "/usr/bin", configDir: null, names: {} });
    expect(parseLookup("\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n")).toEqual({ cli: "/bin/claude", path: "/usr/bin", configDir: null, names: {} });
  });

  it("reads each name that moves a place of the person's credentials with its value, and leaves out one whose line is empty or missing and one it did not ask for (S6 and H3 of #2011)", () => {
    const printed = "\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n__owlery_config=\n__owlery_env_CODEX_HOME=/Users/person/a codex=1\n__owlery_env_GNUPGHOME=\n__owlery_env_npm_config_userconfig=/n\n__owlery_env_EDITOR=/vi\nbye\n";
    expect(parseLookup(printed)?.names).toEqual({ CODEX_HOME: "/Users/person/a codex=1", npm_config_userconfig: "/n" });
  });

  it("finds nothing where the shell names no file: an empty answer, an alias, or no answer at all", () => {
    expect(parseLookup("\n__owlery_cli=\n__owlery_path=/usr/bin\n")).toBeUndefined();
    expect(parseLookup("\n__owlery_cli=claude\n__owlery_path=/usr/bin\n")).toBeUndefined();
    expect(parseLookup("\n__owlery_cli=/bin/claude\n")).toBeUndefined();
    expect(parseLookup("")).toBeUndefined();
  });
});

describe("the Claude adapter's run", () => {
  it("declares its name and its features: it sets a session's tools by its role, it reports permission requests and takes their answers, it launches a session under an account's folder, it starts the refresh of an account's usage, and its sessions hand over limit values (H1)", () => {
    expect(claudeAdapter({}).name).toBe("claude");
    expect(claudeAdapter({}).features).toEqual(["role-tools", "permission-requests", "accounts", "limit-refresh", "limits"]);
  });

  describe("the notice of an old CLI", () => {
    const older = (found: string): string => `Claude Code ${found} is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`;

    it("names 2.1.329 as the oldest version checked, the oldest a run showed the sandbox on, and says of an older one which was found and what to run", () => {
      expect(MIN_CLAUDE_VERSION).toBe("2.1.329");
      for (const found of ["2.1.328", "2.1.326", "2.1.300", "2.1.99", "2.0.999", "1.99.999"]) expect(versionNotice(`${found} (Claude Code)`), found).toBe(older(found));
    });

    it("says nothing of the oldest version checked or a newer one, each number compared as a number", () => {
      for (const found of ["2.1.329", "2.1.332", "2.1.1000", "2.2.0", "2.10.0", "3.0.0", "10.0.0"]) expect(versionNotice(`${found} (Claude Code)`), found).toBeNull();
    });

    it("reads the first three numbers joined by dots out of what the CLI printed, and says nothing where it printed none", () => {
      expect(versionNotice("a warning of 1 line\nv2.1.300-beta.4 (Claude Code)\n")).toBe(older("2.1.300"));
      for (const printed of ["", "Claude Code", "2.1", "2.1.x"]) expect(versionNotice(printed), printed).toBeNull();
    });
  });
});
