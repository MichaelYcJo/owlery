// layer: logic
// What the lookup of `claude` reads out of what a login shell printed
// (`src/daemon/claude-in-shell.ts`), given as text: the file, by `PATH` or by
// an alias that names it, the shell's `PATH`, its config folder and its
// names, and the sentence of each answer no session starts from. The cases
// that run a shell are `claude-in-shell.test.ts`'s.
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { aliasPath, type ClaudeInShell, LOOKUP_SCRIPT, lookupStart, parseLookup, refusedSays } from "../src/daemon/claude-in-shell";

/** A home that holds a file the person may run at `.claude/local/claude`, where an earlier local install of Claude Code put it, and one they may not beside it. */
let home: string;
let cli: string;
beforeAll(() => {
  home = realpathSync(mkdtempSync(join(tmpdir(), "owlery-lookup-")));
  cli = join(home, ".claude", "local", "claude");
  mkdirSync(join(home, ".claude", "local"), { recursive: true });
  writeFileSync(cli, "");
  chmodSync(cli, 0o755);
  writeFileSync(join(home, ".claude", "local", "plain"), "", { mode: 0o644 });
});
afterAll(() => rmSync(home, { recursive: true, force: true }));

/** What a shell of the kind named printed for the lookup, with `first` before the marked lines, as the shell's own words print it. */
const read = (kind: string, answer: string, first = "", path = "/usr/bin"): ReturnType<typeof parseLookup> => parseLookup(`hello\n${first}\n__owlery_cli=${answer}\n__owlery_path=${path}\n__owlery_config=\n`, { SHELL: `/shells/${kind}`, HOME: home });
/** The sentence of a lookup that found no file to start. */
const failure = (answered: ReturnType<typeof parseLookup>): string => (answered !== undefined && "failure" in answered ? answered.failure : `no failure: ${JSON.stringify(answered)}`);

/** What fish prints of the function an alias is, as fish 4.10.0 printed it for `alias claude="<text>"` (run 2026-12-31). */
const fishAlias = (text: string): string => `\n__owlery_definition=\n# Defined in embedded:functions/alias.fish @ line 1\nfunction claude --wraps='${text}' --description 'alias claude=${text}'\n    ${text} $argv\nend\n`;

describe("reading the login shell's answer for claude", () => {
  it("asks a shell known as POSIX with the script alone, and fish, tcsh, csh and nushell first in their own words for what they hold; a shell of any other name is asked for no alias", () => {
    expect(lookupStart({ SHELL: "/bin/bash" })).toEqual({ command: "/bin/bash", args: ["-l", "-i", "-c", LOOKUP_SCRIPT], env: {} });
    const words = (shell: string): string | undefined => lookupStart({ SHELL: shell }).args.at(-1);
    expect(words("/opt/bin/fish")).toMatch(/^printf .*; functions claude; exec \/bin\/sh -c '/);
    expect(words("/bin/tcsh")).toMatch(/^\/usr\/bin\/printf .*; alias claude; exec \/bin\/sh -c '/);
    expect(words("/bin/csh")).toBe(words("/bin/tcsh"));
    expect(words("/opt/bin/nu")).toMatch(/scope aliases .*; exec \/bin\/sh -c '/);
    expect(words("/opt/bin/elvish")).toMatch(/^exec \/bin\/sh -c '/);
  });

  it("reads the CLI's path, the shell's PATH and the shell's config folder from between whatever else the shell printed, and no config folder where the shell holds none or printed no such line", () => {
    const printed = "Welcome back\n\n__owlery_cli=/Users/person/.local/bin/claude\n__owlery_path=/Users/person/.local/bin:/usr/bin\n__owlery_config=/Users/person/.claude-work\nbye\n";
    expect(parseLookup(printed, {})).toEqual({ cli: "/Users/person/.local/bin/claude", path: "/Users/person/.local/bin:/usr/bin", configDir: "/Users/person/.claude-work", names: {}, aliased: false });
    const none = { cli: "/bin/claude", path: "/usr/bin", configDir: null, names: {}, aliased: false };
    expect(parseLookup("\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n__owlery_config=\n", {})).toEqual(none);
    expect(parseLookup("\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n", {})).toEqual(none);
  });

  it("reads each name that moves a place of the person's credentials with its value, and leaves out one whose line is empty or missing and one it did not ask for (S6 and H3 of #2011)", () => {
    const printed = "\n__owlery_cli=/bin/claude\n__owlery_path=/usr/bin\n__owlery_config=\n__owlery_env_CODEX_HOME=/Users/person/a codex=1\n__owlery_env_GNUPGHOME=\n__owlery_env_npm_config_userconfig=/n\n__owlery_env_EDITOR=/vi\nbye\n";
    expect((parseLookup(printed, {}) as ClaudeInShell).names).toEqual({ CODEX_HOME: "/Users/person/a codex=1", npm_config_userconfig: "/n" });
  });

  it("says that claude was not found where the shell answered and named no file (S4 of #2099), that the shell gave no PATH where it named one and gave none, and reads no answer where it printed no marked line", () => {
    expect(failure(read("zsh", ""))).toBe("claude was not found by the login shell (/shells/zsh)");
    // The shell the daemon asks where the environment names none.
    expect(failure(parseLookup("\n__owlery_cli=\n", {}))).toBe("claude was not found by the login shell (/bin/zsh)");
    for (const path of ["", "$PATH"]) expect(failure(read("zsh", "/bin/claude", "", path)), path).toBe("the login shell (/shells/zsh) gave Owlery no PATH to start claude with");
    expect(parseLookup("fish: Unsupported use of '='\n", { SHELL: "/shells/fish" })).toBeUndefined();
  });

  it("takes the path an alias's text holds alone, opening with /, ~/ or $HOME/ for the daemon's home, and no text that a shell would read further (H2 of #2099)", () => {
    expect(["/a/claude", "~/b/claude", "$HOME/c-1/claude.old", "/a/한글/claude", "/a/b=c/claude,1%+@:~"].map((text) => aliasPath(text, "/home"))).toEqual(["/a/claude", "/home/b/claude", "/home/c-1/claude.old", "/a/한글/claude", "/a/b=c/claude,1%+@:~"]);
    for (const text of ["claude", "./claude", "~", "~person/claude", "$HOMES/claude", "${HOME}/claude", "/a/claude --foo", "/a b/claude", "/a/claude\t", "A=1 /a/claude", ...[..."'\"$`\\;&|<>()[]{}*?"].map((mark) => `/a/${mark}claude`), "~/$X/claude"]) expect(aliasPath(text, "/home"), text).toBeUndefined();
  });

  it("reads an alias as each kind of shell prints it, as the file it names where the person may run it, also where the shell's PATH holds a claude (S33 of #2099)", () => {
    const named = { cli, path: "/usr/bin", configDir: null, names: {}, aliased: true };
    for (const [text, quoted] of [[cli, cli], [cli, `'${cli}'`], ["~", "'~/.claude/local/claude'"], ["$HOME", "'$HOME/.claude/local/claude'"]]) expect(read("zsh", `alias claude=${quoted}`), text).toEqual(named);
    // ksh answers with the alias's text alone, which is no alias where its folder stands on PATH.
    expect(read("ksh", "'~/.claude/local/claude'")).toEqual(named);
    expect(read("ksh", cli)).toEqual(named);
    expect(read("ksh", cli, "", join(home, ".claude", "local"))).toEqual({ ...named, path: join(home, ".claude", "local"), aliased: false });
    for (const text of [cli, "~/.claude/local/claude", "$HOME/.claude/local/claude"]) {
      for (const onPath of ["", "/usr/bin/claude"]) {
        expect(read("fish", onPath, fishAlias(text)), text).toEqual(named);
        for (const kind of ["tcsh", "csh", "nu"]) expect(read(kind, onPath, `\n__owlery_alias=${text}\n`), `${kind} ${text}`).toEqual(named);
      }
    }
    for (const text of [`^${cli}`, `^"${cli}"`, `^'${cli}'`]) expect(read("nu", "", `\n__owlery_alias=${text}\n__owlery_functions=0\n`), text).toEqual(named);
    // An older fish names the alias with a space and ends the command with a semicolon.
    expect(read("fish", "", `\n__owlery_definition=\nfunction claude --description 'alias claude ${cli}'\n\t${cli}  $argv;\nend\n`)).toEqual(named);
  });

  it("says of any other alias and of a function what the shell answers, that Owlery runs neither, and what to do, also where the shell's PATH holds a claude (S5 of #2099)", () => {
    const alias = (kind: string, text: string, why = ""): string => `the login shell (/shells/${kind}) answers claude with the alias "${text}"${why}. Owlery starts the file of claude alone, and runs neither an alias nor a function. Have an alias named claude hold the path of that file and nothing else, or give the alias another name and have claude's folder on PATH`;
    const func = (kind: string): string => `the login shell (/shells/${kind}) answers claude with a function. Owlery starts the file of claude alone, and runs neither an alias nor a function. Have an alias named claude hold the path of that file and nothing else, or give the function another name and have claude's folder on PATH`;
    const lacks = ", which names no file you can run";
    expect(failure(read("bash", "alias claude='claude --foo'"))).toBe(alias("bash", "claude --foo"));
    expect(failure(read("zsh", "alias claude=/gone/claude"))).toBe(alias("zsh", "/gone/claude", lacks));
    expect(failure(read("zsh", "alias claude='~/.claude/local/plain'"))).toBe(alias("zsh", "~/.claude/local/plain", lacks));
    expect(failure(read("zsh", `alias claude=${join(home, ".claude")}`))).toBe(alias("zsh", join(home, ".claude"), lacks));
    expect(failure(read("zsh", "claude"))).toBe(func("zsh"));
    for (const onPath of ["", "/usr/bin/claude"]) {
      expect(failure(read("tcsh", onPath, "\n__owlery_alias=claude --foo\n"))).toBe(alias("tcsh", "claude --foo"));
      expect(failure(read("nu", onPath, "\n__owlery_alias=^claude --foo\n"))).toBe(alias("nu", "claude --foo"));
      expect(failure(read("nu", onPath, "\n__owlery_alias=\n__owlery_functions=1\n"))).toBe(func("nu"));
      expect(failure(read("fish", onPath, fishAlias("command claude --foo")))).toBe(alias("fish", "command claude --foo"));
      expect(failure(read("fish", onPath, "\n__owlery_definition=\n# Defined in /f @ line 1\nfunction claude\n  command claude --x $argv\nend\n"))).toBe(func("fish"));
      // An alias the person saved and then edited keeps its description, and its text is no longer what it runs.
      expect(failure(read("fish", onPath, fishAlias(cli).replace("\nend", "\n  echo done\nend")))).toBe(func("fish"));
    }
  });

  it("finds a claude on PATH where the shell's own words name nothing", () => {
    const found = { cli: "/usr/bin/claude", path: "/usr/bin", configDir: null, names: {}, aliased: false };
    expect(read("fish", "/usr/bin/claude", "\n__owlery_definition=\n")).toEqual(found);
    expect(read("tcsh", "/usr/bin/claude", "\n__owlery_alias=")).toEqual(found);
    expect(read("nu", "/usr/bin/claude", "\n__owlery_alias=\n__owlery_functions=0\n")).toEqual(found);
  });

  it("leaves the value of each variable an alias sets out of the sentence, since it may be a key, and cuts a long text", () => {
    expect(failure(read("zsh", "alias claude='API_KEY=sk-1 B=\"two words\" claude --foo'"))).toContain('the alias "API_KEY=… B=… claude --foo".');
    // The same text as bash, dash, zsh and ksh each quote it, and a value a space is escaped in.
    for (const word of [`'K='\\''s 1'\\'' claude'`, `'K='"'"'s 1'"'"' claude'`, `$'K=\\'s 1\\' claude'`, "'K=s\\ 1 claude'"]) expect(failure(read("bash", `alias claude=${word}`)), word).toContain('the alias "K=… claude".');
    expect(failure(read("zsh", `alias claude='claude ${"x".repeat(300)}'`))).toContain(`the alias "claude ${"x".repeat(193)}…".`);
  });

  it("says of a shell that refused the line how it ended and the end of what it printed as an error, and does not say that claude is missing (S6 of #2099)", () => {
    const refused = "the login shell (/s/fish) could not run what Owlery asked it to find claude with";
    const error = (given: object): Parameters<typeof refusedSays>[1] => Object.assign(new Error("Command failed"), given) as Parameters<typeof refusedSays>[1];
    expect(refusedSays("/s/fish", error({ code: 127 }), "\u001b[31mfish: Unsupported\u001b[0m\n")).toBe(`${refused}. It ended with the exit code 127 and printed this as an error: fish: Unsupported`);
    expect(refusedSays("/s/fish", null, " \n")).toBe(`${refused}. It ended with the exit code 0 and printed no error`);
    expect(refusedSays("/s/fish", error({ code: null, signal: "SIGSEGV" }), "")).toBe(`${refused}. It was ended by SIGSEGV and printed no error`);
    expect(refusedSays("/s/fish", error({ code: 1 }), `${"a".repeat(500)}end`)).toBe(`${refused}. It ended with the exit code 1 and printed this as an error: …${"a".repeat(397)}end`);
    expect(refusedSays("/s/fish", error({ code: "ENOENT", message: "spawn /s/fish ENOENT" }), "")).toBe(`${refused}: spawn /s/fish ENOENT`);
  });
});
