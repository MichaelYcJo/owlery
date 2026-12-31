// layer: process
// The lookup of `claude` in a login shell (`src/daemon/claude-in-shell.ts`),
// with the Mac's own zsh, bash, tcsh and csh under a home of the case's own,
// and stand-ins for a shell this Mac lacks and for one that refuses the line.
// No case reads the person's own shell files. What the lookup reads out of
// each shell's answer, given as text, is `claude-in-shell-reads.test.ts`'s.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type ClaudeInShell, findClaude, LOOKUP_SCRIPT, parseLookup } from "../src/daemon/claude-in-shell";
import { CREDENTIAL_NAMES } from "../src/daemon/credential-places";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** How long a case's lookup may take, over what the shells took on a loaded machine. */
const LOOKUP_MS = 30_000;

/** The file a shell of each kind reads as a login shell. */
const STARTUP = { zsh: ".zshrc", bash: ".bash_profile", tcsh: ".tcshrc", csh: ".cshrc" } as const;
type Kind = keyof typeof STARTUP;

/** A home of its own whose startup file for a shell of this Mac holds `lines`, and that shell's environment. */
function homeOf(kind: Kind, lines: string): { home: string; env: NodeJS.ProcessEnv } {
  const home = temporaryFolder();
  writeFileSync(join(home, STARTUP[kind]), `${lines}\n`);
  return { home, env: { SHELL: `/bin/${kind}`, HOME: home, PATH: "/usr/bin:/bin" } };
}

/** A script that marks beside itself that something ran it, which no lookup does. */
function marking(file: string): string {
  mkdirSync(dirname(file), { recursive: true });
  return script(dirname(file), "claude", 'echo ran > "$0.ran"');
}

describe("finding the user's CLI", () => {
  it("the script it runs prints the three and each name that moves a place of the person's credentials, in a real shell, and an empty config folder and no name where the shell holds none (H3 of #2011)", () => {
    const folder = temporaryFolder();
    script(folder, "claude", "exit 0");
    const printed = (args: string[], env: Record<string, string>): ClaudeInShell => parseLookup(execFileSync("/bin/sh", args, { env: { PATH: `${folder}:/usr/bin:/bin`, ...env }, encoding: "utf8" }), {}) as ClaudeInShell;
    expect(printed(["-c", LOOKUP_SCRIPT], {})).toEqual({ cli: join(folder, "claude"), path: `${folder}:/usr/bin:/bin`, configDir: null, names: {}, aliased: false });
    expect(printed(["-u", "-c", LOOKUP_SCRIPT], { CLAUDE_CONFIG_DIR: "/Users/person/.claude-work" }).configDir).toBe("/Users/person/.claude-work");
    // A name the shell keeps and does not export is printed as one it exports is.
    const held = Object.fromEntries(Object.keys(CREDENTIAL_NAMES).map((name) => [name, `/of ${name}`]));
    const { HISTFILE: kept, ...exported } = held;
    expect(printed(["-u", "-c", `HISTFILE='${String(kept)}'; ${LOOKUP_SCRIPT}`], exported).names).toEqual(held);
    // A shell that refuses an unset name still prints the lines.
    expect(printed(["-u", "-c", LOOKUP_SCRIPT], {}).configDir).toBeNull();
  });

  it("answers in tcsh and csh with what .login and the shell's own file set (S2 of #2099)", async () => {
    for (const kind of ["tcsh", "csh"] as const) {
      const { home, env } = homeOf(kind, "setenv CODEX_HOME /of/tcshrc");
      const cli = marking(join(home, "bin", "claude"));
      writeFileSync(join(home, ".login"), `echo hello\nsetenv CLAUDE_CONFIG_DIR /of/login\nsetenv PATH "${join(home, "bin")}:/usr/bin:/bin"\n`);
      expect(await findClaude(env, LOOKUP_MS), kind).toEqual({ cli, path: `${join(home, "bin")}:/usr/bin:/bin`, configDir: "/of/login", names: { CODEX_HOME: "/of/tcshrc" }, aliased: false });
    }
  });

  it("answers in a shell that refuses POSIX words, with the PATH and the names it exports (S1 of #2099)", async () => {
    const home = temporaryFolder();
    const cli = marking(join(home, "bin", "claude"));
    const shell = script(home, "fish", `case "$4" in *'\${'*) echo "fish: \\\${ is not a valid variable in fish." >&2; exit 127 ;; esac\nexport PATH='${join(home, "bin")}:/usr/bin:/bin' CLAUDE_CONFIG_DIR=/of/config CODEX_HOME=/of/fish\necho hello\nprintf '\\n__owlery_definition=\\n'\neval "exec /bin/sh\${4#*exec /bin/sh}"`);
    expect(await findClaude({ SHELL: shell, HOME: home, PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toEqual({ cli, path: `${join(home, "bin")}:/usr/bin:/bin`, configDir: "/of/config", names: { CODEX_HOME: "/of/fish" }, aliased: false });
  });

  it("takes the file an alias names, in each of this Mac's shells and each spelling of the home, before a claude on PATH, and runs nothing (S33 of #2099)", async () => {
    for (const kind of ["zsh", "bash", "tcsh"] as const) {
      const quoted = (text: string): string => (kind === "tcsh" ? `alias claude '${text}'` : `alias claude='${text}'`);
      for (const spelled of [undefined, "~", "$HOME"]) {
        const { home, env } = homeOf(kind, "");
        const cli = marking(join(home, ".claude", "local", "claude"));
        const onPath = marking(join(home, "bin", "claude"));
        writeFileSync(join(home, STARTUP[kind]), `${kind === "tcsh" ? "setenv PATH " : "export PATH="}"${join(home, "bin")}:/usr/bin:/bin"\n${quoted(`${spelled ?? home}/.claude/local/claude`)}\n`);
        expect(await findClaude(env, LOOKUP_MS), `${kind} ${spelled ?? "the whole path"}`).toMatchObject({ cli, path: `${join(home, "bin")}:/usr/bin:/bin`, aliased: true });
        expect([cli, onPath].filter((file) => existsSync(`${file}.ran`))).toEqual([]);
      }
    }
  });

  it("names no file for a function and for an alias that is more than a path, also where a claude stands on PATH, and runs neither (S5 of #2099)", async () => {
    for (const [kind, line, says] of [
      ["zsh", 'claude() { echo ran > "$HOME/ran"; }', "a function"],
      ["bash", "alias claude='touch ~/ran; claude --foo'", 'the alias "touch ~/ran; claude --foo"'],
      ["tcsh", "alias claude 'touch ~/ran; claude --foo'", 'the alias "touch ~/ran; claude --foo"'],
    ] as const) {
      const { home, env } = homeOf(kind, line);
      const onPath = marking(join(home, "bin", "claude"));
      await expect(findClaude({ ...env, PATH: `${join(home, "bin")}:/usr/bin:/bin` }, LOOKUP_MS), kind).rejects.toThrow(`the login shell (/bin/${kind}) answers claude with ${says}. Owlery starts the file of claude alone, and runs neither an alias nor a function.`);
      expect([join(home, "ran"), `${onPath}.ran`].filter((file) => existsSync(file))).toEqual([]);
    }
  });

  it("says that a shell could not run what Owlery asked, with what it printed as an error and its exit code, where it printed no marked line (S6 of #2099)", async () => {
    const folder = temporaryFolder();
    const refusing = script(folder, "elvish", "echo 'no such option' >&2; exit 127");
    await expect(findClaude({ SHELL: refusing }, LOOKUP_MS)).rejects.toThrow(`the login shell (${refusing}) could not run what Owlery asked it to find claude with. It ended with the exit code 127 and printed this as an error: no such option`);
    const silent = script(folder, "zsh", "exit 0");
    await expect(findClaude({ SHELL: silent }, LOOKUP_MS)).rejects.toThrow(`the login shell (${silent}) could not run what Owlery asked it to find claude with. It ended with the exit code 0 and printed no error`);
  });
});
