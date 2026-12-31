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
    for (const kind of ["zsh", "ksh"]) expect(failure(read(kind, ""))).toBe(`claude was not found by the login shell (/shells/${kind})`);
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
    // Another ksh may open the answer as the other shells do.
    expect(read("ksh", "alias claude='~/.claude/local/claude'")).toEqual(named);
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

  /** The sentence of an alias or a function no session starts from: what the shell answers claude with, and the command of that shell that shows it. */
  const answered = (kind: string, what: string): string => `the login shell (/shells/${kind}) answers claude with ${what}, as \`${["tcsh", "csh", "nu"].includes(kind) ? "which" : "type"} claude\` in a terminal shows. Owlery starts the file of claude alone, and runs neither an alias nor a function. Have an alias named claude hold the path of that file, with no space in it and nothing else, or give the ${what === "a function" ? "function" : "alias"} another name and have claude's folder on PATH`;
  const MORE = "an alias that Owlery cannot read as the path of one file";

  it("says of any other alias and of a function what the shell answers, where the person sees it, that Owlery runs neither, and what to do, also where the shell's PATH holds a claude (S5 of #2099)", () => {
    const lacks = (text: string): string => `the alias "${text}", which names no file you can run`;
    expect(failure(read("zsh", "alias claude=/gone/claude"))).toBe(answered("zsh", lacks("/gone/claude")));
    expect(failure(read("zsh", "alias claude='~/.claude/local/plain'"))).toBe(answered("zsh", lacks("~/.claude/local/plain")));
    expect(failure(read("zsh", `alias claude=${join(home, ".claude")}`))).toBe(answered("zsh", lacks(join(home, ".claude"))));
    expect(failure(read("zsh", "claude"))).toBe(answered("zsh", "a function"));
    expect(failure(read("zsh", "alias claude='/a b/claude'"))).toBe(answered("zsh", MORE));
    for (const onPath of ["", "/usr/bin/claude"]) {
      expect(failure(read("nu", onPath, "\n__owlery_alias=\n__owlery_functions=1\n"))).toBe(answered("nu", "a function"));
      expect(failure(read("fish", onPath, "\n__owlery_definition=\n# Defined in /f @ line 1\nfunction claude\n  command claude --x $argv\nend\n"))).toBe(answered("fish", "a function"));
      // An alias the person saved and then edited keeps its description, and its text is no longer what it runs.
      expect(failure(read("fish", onPath, fishAlias(cli).replace("\nend", "\n  echo done\nend")))).toBe(answered("fish", "a function"));
    }
  });

  it("shows no text of an alias that holds more than a path, in whichever way it gives claude a key, also where the shell's PATH holds a claude (H2 of #2099)", () => {
    const given = ["ANTHROPIC_API_KEY=sk-SECRET claude", "env ANTHROPIC_API_KEY=sk-SECRET claude", "export ANTHROPIC_API_KEY=sk-SECRET; claude", "setenv ANTHROPIC_API_KEY sk-SECRET; ~/bin/claude", "set -x ANTHROPIC_API_KEY sk-SECRET; command claude", "claude --api-key sk-SECRET", 'claude --settings {"env":{"ANTHROPIC_AUTH_TOKEN":"sk-SECRET"}}', 'claude --header "Authorization: Bearer sk-SECRET"', "~/bin/claude;K=sk-SECRET", "~/bin/claude\tsk-SECRET"];
    for (const text of given) {
      for (const kind of ["zsh", "bash", "ksh"]) expect(failure(read(kind, kind === "ksh" ? `'${text}'` : `alias claude='${text}'`)), `${kind} ${text}`).toBe(answered(kind, MORE));
      for (const onPath of ["", "/usr/bin/claude"]) {
        for (const kind of ["tcsh", "csh", "nu"]) expect(failure(read(kind, onPath, `\n__owlery_alias=${text}\n`)), `${kind} ${text}`).toBe(answered(kind, MORE));
        expect(failure(read("fish", onPath, fishAlias(text))), `fish ${text}`).toBe(answered("fish", MORE));
      }
    }
    // A value of two lines as a shell prints it, and a key inside the quoting each kind of shell writes around a quote.
    for (const word of ["'claude --api-key \nsk-SECRET'", "'/bin/claude\nsk-SECRET'", "$'/bin/claude\\nsk-SECRET'", "'claude --k '\\''sk-SECRET'\\'''", `'claude --k '"'"'sk-SECRET'"'"''`, "$'claude --k \\'sk-SECRET\\''"]) expect(failure(read("zsh", `alias claude=${word}`)), word).toBe(answered("zsh", MORE));
  });

  it("reads the file ksh names on PATH where its folder holds a space or an apostrophe, which ksh prints in its own quoting (S3 of #2099)", () => {
    for (const [name, quoted] of [["my tools", (path: string) => `'${path}'`], ["it's", (path: string) => `$'${path.replace("'", "\\'")}'`]] as const) {
      const folder = join(home, name);
      expect(read("ksh", quoted(join(folder, "claude")), "", `${folder}:/usr/bin`), name).toEqual({ cli: join(folder, "claude"), path: `${folder}:/usr/bin`, configDir: null, names: {}, aliased: false });
    }
  });

  it("finds a claude on PATH where the shell's own words name nothing", () => {
    const found = { cli: "/usr/bin/claude", path: "/usr/bin", configDir: null, names: {}, aliased: false };
    expect(read("fish", "/usr/bin/claude", "\n__owlery_definition=\n")).toEqual(found);
    expect(read("tcsh", "/usr/bin/claude", "\n__owlery_alias=")).toEqual(found);
    expect(read("nu", "/usr/bin/claude", "\n__owlery_alias=\n__owlery_functions=0\n")).toEqual(found);
  });

  it("says of a shell that refused the line how it ended, which command shows why and what to look for where that command prints ok, with nothing the shell printed, and does not say that claude is missing (S6 of #2099, S44 of #2236)", () => {
    const refused = (shell: string): string => `the login shell (${shell}) could not run what Owlery asked it to find claude with`;
    /** What follows the command, with the way a shell gives to keep a line that asks for a variable of the terminal's. */
    const then = (keep = ""): string => `in a terminal: it should print ok. Where it does not, mend the error it shows, or take out the line of the shell's files that ends the shell, if only where no terminal is open, or that starts another shell, such as \`exec fish\`. Where it prints ok all the same, look for such a line that asks for a variable your terminal sets, as \`[ -z "$TMUX" ] && exec tmux\` does, and take it out${keep}. To keep another shell that such a line starts, make that shell your login shell: add its path to /etc/shells where it is not listed, then run \`chsh -s\` with that path`;
    const ended = { code: 127, signal: null, unstarted: null };
    expect(refusedSays("/s/fish", ended)).toBe(`${refused("/s/fish")}. It ended with the exit code 127. Run \`echo | /s/fish -l -i -c 'exec /bin/echo ok' | cat\` ${then()}`);
    expect(refusedSays("/s/zsh", { ...ended, code: 0 })).toBe(`${refused("/s/zsh")}. It ended with the exit code 0. Run \`echo | /s/zsh -l -i -c 'echo ok' | cat\` ${then(', or have it ask for a command too, as `[ -z "$TMUX$ZSH_EXECUTION_STRING" ] && exec tmux` does')}`);
    expect(refusedSays("/s/bash", ended)).toContain(then(', or have it ask for a command too, as `[ -z "$TMUX$BASH_EXECUTION_STRING" ] && exec tmux` does'));
    expect(refusedSays("/s/zsh", { ...ended, code: null, signal: "SIGSEGV" })).toContain(`${refused("/s/zsh")}. It was ended by SIGSEGV. Run`);
    // tcsh and csh take no -l beside another option.
    for (const kind of ["tcsh", "csh"]) expect(refusedSays(`/bin/${kind}`, ended)).toContain(`Run \`echo | /bin/bash -c 'exec -a -${kind} /bin/${kind} -i -c "exec /bin/echo ok"' | cat\` in a terminal`);
    expect(refusedSays("/s/fish", { code: null, signal: null, unstarted: "spawn /s/fish ENOENT" })).toBe(`${refused("/s/fish")}: spawn /s/fish ENOENT`);
  });
});
