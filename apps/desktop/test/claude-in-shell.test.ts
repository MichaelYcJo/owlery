// layer: process
// The lookup of `claude` in a login shell (`src/daemon/claude-in-shell.ts`),
// with the Mac's own zsh, bash, tcsh and csh under a home of the case's own,
// and stand-ins for a shell this Mac lacks and for one that refuses the line.
// No case reads the person's own shell files. What the lookup reads out of
// each shell's answer, given as text, is `claude-in-shell-reads.test.ts`'s.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type ClaudeInShell, findClaude, LOOKUP_SCRIPT, parseLookup } from "../src/daemon/claude-in-shell";
import { CREDENTIAL_NAMES } from "../src/daemon/credential-places";
import { loginPath, ShellPath, tryLine } from "../src/daemon/login-shell";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";
import { until } from "./waits";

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

  const MORE = "an alias that Owlery cannot read as the path of one file";

  it("names no file for a function and for an alias that is more than a path, also where a claude stands on PATH, and runs neither (S5 of #2099)", async () => {
    for (const [kind, line, says] of [
      ["zsh", 'claude() { echo ran > "$HOME/ran"; }', "a function"],
      ["bash", "alias claude='touch ~/ran; claude --foo'", MORE],
      ["tcsh", "alias claude 'touch ~/ran; claude --foo'", MORE],
    ] as const) {
      const { home, env } = homeOf(kind, line);
      const onPath = marking(join(home, "bin", "claude"));
      await expect(findClaude({ ...env, PATH: `${join(home, "bin")}:/usr/bin:/bin` }, LOOKUP_MS), kind).rejects.toThrow(`the login shell (/bin/${kind}) answers claude with ${says}, as \`${kind === "tcsh" ? "which" : "type"} claude\` in a terminal shows. Owlery starts the file of claude alone, and runs neither an alias nor a function.`);
      expect([join(home, "ran"), `${onPath}.ran`].filter((file) => existsSync(file))).toEqual([]);
    }
  });

  /** The sentence `findClaude` rejects with. */
  const says = (env: NodeJS.ProcessEnv, limitMs = LOOKUP_MS): Promise<string> => findClaude(env, limitMs).then((found) => `found ${found.cli}`, (error: Error) => error.message);

  it("shows no key a person's files hold, in an alias of this Mac's shells and in what a shell told to print each line it reads prints (H2 of #2099)", async () => {
    for (const [kind, line] of [
      ["zsh", "alias claude='ANTHROPIC_API_KEY=sk-SECRET claude'"],
      ["zsh", "alias claude=$'/bin/claude\\nsk-SECRET'"],
      ["bash", "alias claude='claude --api-key sk-SECRET'"],
      ["bash", "alias claude='/bin/claude\nsk-SECRET'"],
      ["tcsh", "alias claude 'setenv ANTHROPIC_API_KEY sk-SECRET; ~/bin/claude'"],
    ] as const) {
      const said = await says(homeOf(kind, line).env);
      expect(said, line).toContain(`answers claude with ${MORE}, as`);
      expect(said, line).not.toContain("sk-SECRET");
    }
    const traced = await says(homeOf("zsh", "set -x\nexport ANTHROPIC_API_KEY=sk-SECRET\nexit 3").env);
    expect(traced).toContain("the login shell (/bin/zsh) could not run what Owlery asked it to find claude with. It ended with the exit code 3. Run `echo | /bin/zsh -l -i -c 'echo ok' | cat` in a terminal:");
    expect(traced).not.toContain("sk-SECRET");
  });

  it("names a command that prints ok in the shells this Mac has, and shows the error of a shell that stops in its own files (S6 of #2099)", () => {
    const run = (line: string, env: NodeJS.ProcessEnv): string => {
      const { stdout, stderr } = spawnSync("/bin/sh", ["-c", line], { env, encoding: "utf8", input: "" });
      return `${stdout}${stderr}`;
    };
    for (const kind of Object.keys(STARTUP) as Kind[]) expect(run(tryLine(`/bin/${kind}`), homeOf(kind, "").env), kind).toMatch(/^ok$/m);
    expect(run(tryLine("/bin/tcsh"), homeOf("tcsh", "nosuch\nexit 3").env)).toMatch(/nosuch: Command not found/);
  });

  it("ends a shell that does not answer within the wait, also one that ignores the signal a program is asked to end with, as an interactive zsh does (S7 of #2099)", async () => {
    // A wait of the shell's own, so its end leaves no process behind. A lookup that waited for the shell would end only after those ten minutes, past the case's own bound.
    const { env } = homeOf("zsh", "zmodload zsh/zselect; zselect -t 60000");
    // On a machine under load the system may tell the shell's end later than the lookup waits for it, so the lookup is then asked again.
    const said = await until(async () => says(env, 1000).then((answer) => (answer.includes("could not be ended") ? undefined : answer)), "the sentence of a shell that was ended");
    expect(said).toBe("the login shell (/bin/zsh) did not answer where claude is");
  });

  /** The shells a stand-in was started as, by the numbers it writes beside itself. */
  const started = (shell: string): number[] => (existsSync(`${shell}.started`) ? readFileSync(`${shell}.started`, "utf8").split("\n").filter(Boolean).map(Number) : []);

  /** Ends the shells a stand-in was started as. One this process started stays its child until the system told its end, so no other process of that number is signalled. */
  const end = (shell: string): void => started(shell).filter((pid) => spawnSync("/bin/ps", ["-o", "ppid=", "-p", String(pid)], { encoding: "utf8" }).stdout.trim() === String(process.pid)).forEach((pid) => process.kill(pid, "SIGKILL"));

  /** A stand-in for a zsh that writes its number beside itself and then does `body`, ended with the case once signals reach a process again. */
  const numbered = (body: string): string => {
    const shell = script(temporaryFolder(), "zsh", `echo $$ >> "$0.started"\n${body}`);
    cleanups.push(() => {
      vi.restoreAllMocks();
      end(shell);
    });
    return shell;
  };

  /** Has the signals reach nothing until the spy is restored: the system holds a process past SIGKILL while a folder it reads does not answer. */
  const deaf = () => vi.spyOn(process, "kill").mockImplementation(() => true);

  /** The sentence of a shell that stands and answered no lookup whole. */
  const standsSays = (shell: string): string => `the login shell (${shell}) did not answer where claude is and could not be ended. A file of that shell may read a disk or a network folder that does not answer. Eject or disconnect that one. Owlery asks again only once that shell has ended, as it does once the folder answers or is gone`;

  /** The limit of an ask that starts no shell: one that started a shell would wait past the case's own limit. */
  const never = 600_000;

  it("gives up a shell that no signal ends, starts no other of the same login shell while it stands, for claude or for the PATH, and finds claude once it has ended (S42 and S43 of #2236)", async () => {
    const cli = marking(join(temporaryFolder(), "claude"));
    const shell = numbered(`[ -e "$0.answers" ] || exec sleep 600\nprintf '\\n__owlery_cli=${cli}\\n__owlery_path=/login/bin\\n'`);
    const env = { SHELL: shell, PATH: "/usr/bin:/bin" };
    const signals = deaf();
    const given = standsSays(shell);
    expect(await says(env, 1000)).toBe(given);
    expect(await says(env, never)).toBe(given);
    const path = new ShellPath(env, never);
    expect(await path.read()).toBeNull();
    expect(path.noGhSays("/login/bin", "read the pull request")).toContain("gave Owlery no PATH");
    // Another login shell is asked as before.
    expect(await loginPath({ ...env, SHELL: script(temporaryFolder(), "zsh", "echo __owlery_path=/other/bin") }, LOOKUP_MS)).toBe("/other/bin");
    await until(() => (started(shell).length > 0 ? true : undefined), "the start of the shell that was given up");
    writeFileSync(`${shell}.answers`, "");
    signals.mockRestore();
    end(shell);
    expect(await until(async () => says(env).then((said) => (said === given ? undefined : said)), "an answer after the shell's end")).toBe(`found ${cli}`);
    expect(started(shell)).toHaveLength(2);
  });

  it("answers from what a shell that stands had printed whole, for claude and for the PATH, and takes neither a line its limit cut nor a lookup that lacks its last lines (finding 1 of round 4 of #2236)", async () => {
    const signals = deaf();
    const home = temporaryFolder();
    const cli = marking(join(home, "claude"));
    /** What the lookup, the read of the `PATH` and the lookup again give in a shell that does `body` and then stands, and how many were started, asked of a new shell with a limit twice as long until `reached` finds that the shell came through `body` before its limit. */
    const asked = async (body: string, reached: (path: string | null, shell: string) => boolean): Promise<unknown[]> => {
      for (let limitMs = 1000; ; limitMs *= 2) {
        const shell = numbered(`${body}\nexec sleep 600`);
        const env = { SHELL: shell, PATH: "/usr/bin:/bin" };
        const first = await says(env, limitMs);
        const path = await loginPath(env, never);
        const again = await says(env, never);
        if (reached(path, shell) || limitMs > LOOKUP_MS) return [first, path, again].map((given) => (given === standsSays(shell) ? "stands" : given)).concat(String(started(shell).length));
      }
    };
    const cliLine = `printf '\\n__owlery_cli=${cli}\\n'`;
    const given = await Promise.all([
      // The lookup's own script, run whole.
      asked(`PATH='${home}:/usr/bin:/bin'; shift 3; eval "$1"`, (path) => path !== null),
      asked(`${cliLine}; echo __owlery_path=/login/bin`, (path) => path !== null),
      // The file says that the cut line was printed, which no answer does.
      asked(`${cliLine}; printf '__owlery_path=/login/bin:/cu'; : > "$0.cut"`, (_path, shell) => existsSync(`${shell}.cut`)),
    ]);
    signals.mockRestore();
    expect(given).toEqual([
      [`found ${cli}`, `${home}:/usr/bin:/bin`, `found ${cli}`, "1"],
      ["stands", "/login/bin", "stands", "1"],
      ["stands", null, "stands", "1"],
    ]);
  });

  it("says that a shell could not run what Owlery asked, with its exit code, where it printed no marked line (S6 of #2099)", async () => {
    const folder = temporaryFolder();
    const refusing = script(folder, "elvish", "echo 'no such option' >&2; exit 127");
    expect(await says({ SHELL: refusing })).toContain(`the login shell (${refusing}) could not run what Owlery asked it to find claude with. It ended with the exit code 127. Run \``);
    const killed = script(folder, "bash", "kill -KILL $$");
    expect(await says({ SHELL: killed })).toContain("It was ended by SIGKILL. Run `");
    expect(await says({ SHELL: join(folder, "gone") })).toMatch(/could not run what Owlery asked it to find claude with: spawn .*\/gone ENOENT$/);
    const silent = script(folder, "zsh", "exit 0");
    expect(await says({ SHELL: silent })).toContain(`the login shell (${silent}) could not run what Owlery asked it to find claude with. It ended with the exit code 0. Run \``);
  });
});
