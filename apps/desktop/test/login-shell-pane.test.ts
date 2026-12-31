// layer: pty
// A pane's line in a login shell under a real pseudo-terminal
// (`src/daemon/login-shell.ts#inLoginShell`): the line of a Claude Code pane
// and of a setup's pane (`src/daemon/hooks.ts`) in the Mac's own tcsh and
// csh, the command the lookup's sentence has a person type (`tryLine`) in
// those two, zsh and bash, and in the last two a line of the shell's file that
// opens tmux, with a stand-in for it. Each home is the case's own, so no
// person's files are read. The line without a terminal, and in other shells, is
// `login-shell.test.ts`'s.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findClaude, refusedSays } from "../src/daemon/claude-in-shell";
import { claudePaneCommand, setupPaneCommand } from "../src/daemon/hooks";
import { tryLine } from "../src/daemon/login-shell";
import { TerminalSession } from "../src/daemon/pty";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The file of its own each shell reads for a pane's line, and the line of it that sets `PATH`. */
const FILES = {
  tcsh: [".login", (path: string) => `setenv PATH "${path}"`],
  csh: [".login", (path: string) => `setenv PATH "${path}"`],
  zsh: [".zshrc", (path: string) => `export PATH="${path}"`],
  bash: [".bash_profile", (path: string) => `export PATH="${path}"`],
} as const;

/** A home whose shell file names `<home>/bin` as the whole of the person's own `PATH` before the system's and then holds `line`, with a `claude` there that writes its process and its words, one a line, whole, and waits until the case ends it. */
function standing(kind: keyof typeof FILES, line = "") {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-shell-")));
  cleanups.push(() => removeFolder(home));
  const bin = join(home, "bin");
  mkdirSync(bin);
  const [file, sets] = FILES[kind];
  writeFileSync(join(home, file), `${sets(`${bin}:/usr/bin:/bin`)}\n${line}\n`);
  const wrote = join(home, "wrote");
  const claude = (folder: string): string => standIn(join(folder, "claude"), `{ echo "$0 $$"; printf '[%s]\\n' "$@"; } > '${wrote}.partial'; mv '${wrote}.partial' '${wrote}'; exec sleep 600`);
  const env = { SHELL: `/bin/${kind}`, HOME: home, PATH: "/usr/bin:/bin" };
  /** Starts a pane's command under a pseudo-terminal and gives its process, which the case's end kills, and what the command wrote. */
  const pane = async (start: { command: string; args: string[]; env?: Record<string, string> }): Promise<{ pid: number; wrote: string }> => {
    const session = TerminalSession.spawn({ command: start.command, args: start.args, cwd: home, cols: 80, rows: 24, env: { ...env, ...start.env } });
    cleanups.push(() => session.kill());
    return { pid: session.pid, wrote: await until(() => (existsSync(wrote) ? readFileSync(wrote, "utf8") : undefined), "what the pane's command wrote") };
  };
  return { home, bin, wrote, claude, env, pane };
}

describe("a pane under a login shell that is no POSIX shell", () => {
  it("starts claude from the PATH the shell's files set, in the pane's own process, with each word as Owlery gave it (S2 and S3 of #2099)", async () => {
    const told = "it's a \"paragraph\" of $HOME!\nand `two` lines";
    for (const kind of ["tcsh", "csh"] as const) {
      const at = standing(kind);
      const cli = at.claude(at.bin);
      const { pid, wrote } = await at.pane(claudePaneCommand(at.env, "/x/it's hooks.json", true, null, null, null, told));
      expect(wrote, kind).toBe(`${cli} ${String(pid)}\n[--settings]\n[/x/it's hooks.json]\n[--append-system-prompt]\n[${told}]\n[--continue]\n`);
    }
  });

  it("starts the file an alias names, where no claude stands on PATH, in the pane's own process (S34 of #2099)", async () => {
    const at = standing("tcsh");
    const local = join(at.home, ".claude", "local");
    mkdirSync(local, { recursive: true });
    const cli = at.claude(local);
    const { pid, wrote } = await at.pane(claudePaneCommand(at.env, "/x/hooks.json", false, null, null, null, null, null, cli));
    expect(wrote).toBe(`${cli} ${String(pid)}\n[--settings]\n[/x/hooks.json]\n`);
  });

  it("runs a setup's command of more than one line, with the person's PATH and the pane's own variables", async () => {
    const at = standing("tcsh");
    const { wrote } = await at.pane(setupPaneCommand(at.env, `{ echo "$PATH"\necho "$OWLERY_PANE_ID"; } > '${at.wrote}.partial'\nmv '${at.wrote}.partial' '${at.wrote}'\n`, 7));
    expect(wrote).toBe(`${at.bin}:/usr/bin:/bin\n7\n`);
  });

  it("prints ok for the command the lookup's sentence names where the shell runs a line, and none where the shell's files end it, or keep it from being replaced, only where no terminal is open or only as Owlery asks it (S6 of #2099)", async () => {
    for (const [kind, file, stops] of [["zsh", ".zshrc", "[[ -t 0 ]] || exit 0"], ["bash", ".bash_profile", "[ -t 1 ] || exit 0"], ["tcsh", ".tcshrc", "alias exec true"], ["csh", ".cshrc", "alias exec true"]] as const) {
      for (const lines of ["", stops]) {
        const home = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-shell-")));
        cleanups.push(() => removeFolder(home));
        writeFileSync(join(home, file), `${lines}\n`);
        let printed = "";
        const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", `${tryLine(`/bin/${kind}`)}; echo ended`], cwd: home, cols: 80, rows: 24, env: { HOME: home, PATH: "/usr/bin:/bin" } });
        cleanups.push(() => session.kill());
        session.onData((data) => (printed += data));
        await until(() => (/^ended\r?$/m.test(printed) ? true : undefined), "the end of the command", { read: () => printed });
        expect(/^ok\r?$/m.test(printed), `${kind} ${lines}`).toBe(lines === "");
      }
    }
  });
});

describe("a shell file that opens tmux", () => {
  it("keeps the lookup and a pane from claude by the line the lookup's sentence names, while the sentence's command prints ok in a terminal that sets the variable, and with the line it has the person write in its place gives both claude, in zsh and in bash (S44 of #2236)", async () => {
    for (const kind of ["zsh", "bash"] as const) {
      const [line, kept, ...more] = refusedSays(`/bin/${kind}`, { code: 1, signal: null, unstarted: null }).match(/\[ [^`]*exec tmux(?=`)/g)!;
      expect([line, more]).toEqual([`[ -z "$TMUX" ] && exec tmux`, []]);
      for (const held of [line, kept!]) {
        const at = standing(kind, held);
        const cli = at.claude(at.bin);
        // As tmux does, it refuses where no terminal is open.
        standIn(join(at.bin, "tmux"), `[ -t 0 ] && [ -t 1 ] || { echo 'open terminal failed: not a terminal' >&2; exit 1; }\necho tmux > '${at.wrote}.partial'; mv '${at.wrote}.partial' '${at.wrote}'; exec sleep 600`);
        expect(execFileSync("/bin/sh", ["-c", tryLine(`/bin/${kind}`)], { env: { ...at.env, TMUX: "/a/socket,1,0" }, encoding: "utf8", input: "", stdio: ["pipe", "pipe", "ignore"] }), held).toMatch(/^ok$/m);
        const said = await findClaude(at.env, 30_000).then((found) => found.cli, (error: Error) => error.message);
        const { pid, wrote } = await at.pane(claudePaneCommand(at.env, "/x/hooks.json"));
        if (held === line) {
          expect(said, held).toContain(`the login shell (/bin/${kind}) could not run what Owlery asked it to find claude with. It ended with the exit code 1. Run`);
          expect(wrote, held).toBe("tmux\n");
        } else expect([said, wrote], held).toEqual([cli, `${cli} ${String(pid)}\n[--settings]\n[/x/hooks.json]\n`]);
      }
    }
  });
});
