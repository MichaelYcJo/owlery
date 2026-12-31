// layer: pty
// A pane's line in a login shell that is no POSIX shell, under a real
// pseudo-terminal (`src/daemon/login-shell.ts#inLoginShell`): the line of a
// Claude Code pane and of a setup's pane (`src/daemon/hooks.ts`) in the Mac's
// own tcsh and csh, and the command the lookup's sentence has a person type
// (`tryLine`) in those two, zsh and bash. Each home is the case's own, so no
// person's files are read. The line without a terminal, and in other shells, is
// `login-shell.test.ts`'s.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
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

/** A home whose `.login` names `<home>/bin` as the whole of the person's own `PATH` before the system's, with a `claude` there that writes its process and its words, one a line, whole, and waits until the case ends it. */
function standing(kind: "tcsh" | "csh") {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-shell-")));
  cleanups.push(() => removeFolder(home));
  const bin = join(home, "bin");
  mkdirSync(bin);
  writeFileSync(join(home, ".login"), `setenv PATH "${bin}:/usr/bin:/bin"\n`);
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
