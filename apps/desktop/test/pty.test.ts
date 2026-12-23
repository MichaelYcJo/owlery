// layer: pty
import { execFileSync } from "node:child_process";
import { closeSync, existsSync, mkdtempSync, open, openSync, rmSync, statSync, writeFileSync, writeSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TerminalSession } from "../src/daemon/pty";
import { STATE_MS, until } from "./waits";

/**
 * The descriptors of this process that name a pseudo-terminal, as `lsof` lists them, each as "<descriptor> <name>".
 * A terminal's other end that stays open after its master closed is one macOS has revoked, and `lsof` names it "(revoked)".
 */
function terminalDescriptors(): string[] {
  const listed = execFileSync("/usr/sbin/lsof", ["-nP", "-a", "-p", String(process.pid), "-F", "fn"], { encoding: "utf8" });
  const found: string[] = [];
  let descriptor: string | undefined;
  for (const line of listed.split("\n")) {
    if (line.startsWith("f")) descriptor = /^\d+$/.test(line.slice(1)) ? line.slice(1) : undefined;
    else if (line.startsWith("n") && descriptor !== undefined && /^(\/dev\/ptmx|\/dev\/ttys\d+|\(revoked\))$/.test(line.slice(1))) found.push(`${descriptor} ${line.slice(1)}`);
  }
  return found;
}

/**
 * Waits under the one bound for a state until what the session printed meets
 * `done`, and gives it. Where it never does, the failure names what the
 * session printed and whether its process had exited, and with which code: in
 * a gate under load the wait gave up after 5 s with nothing read, and the
 * failure could not tell a late output from none (#642).
 */
function collect(session: TerminalSession, done: (out: string) => boolean): Promise<string> {
  let out = "";
  let exited: number | undefined;
  session.onData((chunk) => (out += chunk));
  session.onExit((code) => (exited = code));
  return until(() => (done(out) ? out : undefined), "the session's output", {
    fails: () => `timed out after ${String(STATE_MS)} ms waiting for the session's output; it printed ${JSON.stringify(out)}, and its process ${exited === undefined ? "had not exited" : `had exited with code ${String(exited)}`}`,
  });
}

describe("TerminalSession", () => {
  it("shows a command's UTF-8 output, Korean included", async () => {
    const session = TerminalSession.spawn({ command: "/bin/echo", args: ["안녕하세요"], cwd: process.cwd(), cols: 80, rows: 24 });
    const out = await collect(session, (o) => o.includes("안녕하세요"));
    expect(out).toContain("안녕하세요");
  });

  it("delivers what the person types to the process", async () => {
    const session = TerminalSession.spawn({ command: "/bin/cat", args: [], cwd: process.cwd(), cols: 80, rows: 24 });
    const out = collect(session, (o) => (o.match(/한글 입력/g) ?? []).length >= 2);
    session.write("한글 입력\r");
    // The terminal echoes the line once and cat prints it once more.
    expect(await out).toMatch(/한글 입력[\s\S]*한글 입력/);
    session.kill();
  });

  it("gives the process the size of the pane", async () => {
    const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "stty size"], cwd: process.cwd(), cols: 100, rows: 40 });
    const out = await collect(session, (o) => /\d+ \d+/.test(o));
    expect(out).toContain("40 100");
  });

  it("reports the exit code when the process ends", async () => {
    const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "exit 3"], cwd: process.cwd(), cols: 80, rows: 24 });
    const code = await new Promise<number>((resolve) => session.onExit(resolve));
    expect(code).toBe(3);
  });

  it("reports the signal that ended the process, beside an exit code that reads 0", async () => {
    const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "kill -TERM $$"], cwd: process.cwd(), cols: 80, rows: 24 });
    const end = await new Promise<[number, number]>((resolve) => session.onExit((code, signal) => resolve([code, signal])));
    expect(end).toEqual([0, 15]);
  });

  it("gives the output nobody has read yet when the process is killed, before it reports the exit", async () => {
    // A daemon keeps a pane's last output at an archive only where a kill loses none of what the daemon has not read.
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const printed = join(folder, "printed");
    const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", 'echo unread; : > "$0"; exec sleep 30', printed], cwd: process.cwd(), cols: 80, rows: 24 });
    let out = "";
    session.onData((chunk) => (out += chunk));
    const atExit = new Promise<string>((resolve) => session.onExit(() => resolve(out)));
    try {
      // The process has printed once its file stands. This wait holds the thread, which a wait of `waits.ts` would give up, so nothing is read before the kill.
      try {
        execFileSync("/bin/sh", ["-c", 'while [ ! -e "$0" ]; do sleep 0.01; done', printed], { timeout: STATE_MS });
      } catch (cause) {
        throw new Error(`the process wrote no file within the timeout of ${String(STATE_MS)} ms`, { cause });
      }
      expect([existsSync(printed), out]).toEqual([true, ""]);
    } finally {
      session.kill();
    }
    expect(await atExit).toContain("unread");
    rmSync(folder, { recursive: true });
  });

  // The two cases below start `/bin/zsh`: a shell that opens `/dev/tty` itself, as `/bin/sh` and `/bin/bash` do, holds its terminal without the repository's patch of node-pty.
  it("gives the whole output of a command that has ended to a daemon that reads it late, and then the command's exit code", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const printed = join(folder, "printed");
    const session = TerminalSession.spawn({ command: "/bin/zsh", args: ["-f", "-c", 'print first; print last; : > "$0"; exit 7', printed], cwd: process.cwd(), cols: 80, rows: 24 });
    let out = "";
    session.onData((chunk) => (out += chunk));
    const atExit = new Promise<[number, string]>((resolve) => session.onExit((code) => resolve([code, out])));
    // macOS discards what nobody has read 0.6 s after a terminal's last close. This wait holds the thread past that, which a wait of `waits.ts` would give up, so nothing is read meanwhile.
    try {
      execFileSync("/bin/sh", ["-c", 'while [ ! -e "$0" ]; do sleep 0.01; done; sleep 2', printed], { timeout: STATE_MS });
    } catch (cause) {
      throw new Error(`the process wrote no file within the timeout of ${String(STATE_MS)} ms`, { cause });
    }
    expect([existsSync(printed), out]).toEqual([true, ""]);
    expect(await atExit).toEqual([7, "first\r\nlast\r\n"]);
    rmSync(folder, { recursive: true });
  });

  it("ends a process whose output a person stopped with Control-S when it is killed, with the resume written within kill() itself", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const go = join(folder, "go");
    const printed = join(folder, "printed");
    const fifo = join(folder, "fifo");
    execFileSync("/usr/bin/mkfifo", [fifo]);
    const script = 'print ready; while [[ ! -e "$1" ]]; do sleep 0.01; done; print more; : > "$2"; exec sleep 30';
    const session = TerminalSession.spawn({ command: "/bin/zsh", args: ["-f", "-c", script, "zsh", go, printed], cwd: process.cwd(), cols: 80, rows: 24 });
    let out = "";
    session.onData((chunk) => (out += chunk));
    let exited = false;
    session.onExit(() => (exited = true));
    try {
      await until(() => (out.includes("ready") ? true : undefined), "the session's first line");
      // node-pty's own write runs later, on another thread, and could land after the process has printed on. The terminal takes a write made here, and stops, before the call returns.
      writeSync((session["proc"] as unknown as { fd: number }).fd, "\x13");
      // What the process prints from here on waits in the stopped terminal, which no reader can take it from.
      writeFileSync(go, "");
      await until(() => (existsSync(printed) ? true : undefined), "the process's second print");
      expect(out).not.toContain("more");
      // An open of a fifo that nobody writes to holds a thread of Node's pool until a writer comes, so work handed to the pool waits. A resume left to the pool could run after the descriptor closed, when its number is another file's.
      const threads = Number(process.env.UV_THREADPOOL_SIZE ?? 4);
      const held = Array.from({ length: threads }, () => new Promise<void>((resolve) => open(fifo, "r", (_error, fd) => (closeSync(fd), resolve()))));
      try {
        session.kill();
        await until(() => (exited ? true : undefined), "the stopped session's exit while the pool is held");
      } finally {
        const writer = openSync(fifo, "w");
        await Promise.all(held);
        closeSync(writer);
      }
    } finally {
      // A case that failed midway leaves the process looping or stopped: Control-Q resumes it, and the kill ends it.
      if (!exited) {
        session.write("\x11");
        session.kill();
      }
      rmSync(folder, { recursive: true });
    }
  });

  it("writes nothing when a session that has ended is killed, though another file has taken its descriptor's number", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "exit 0"], cwd: process.cwd(), cols: 80, rows: 24 });
    const { fd } = session["proc"] as unknown as { fd: number };
    await new Promise<void>((resolve) => session.onExit(() => resolve()));
    // Each open takes the lowest free number, so the opens reach the number the terminal had.
    const files: { path: string; fd: number }[] = [];
    try {
      do {
        const path = join(folder, String(files.length));
        files.push({ path, fd: openSync(path, "w") });
      } while (files.every((file) => file.fd < fd));
      expect(files.map((file) => file.fd)).toContain(fd);
      session.kill();
      expect(files.filter((file) => statSync(file.path).size > 0)).toEqual([]);
    } finally {
      for (const file of files) closeSync(file.fd);
      rmSync(folder, { recursive: true });
    }
  });

  it("leaves no pseudo-terminal open in this process once its processes have ended, by themselves or by kill()", async () => {
    // macOS gives the whole machine 511 pseudo-terminals, and the daemon outlives every pane it starts.
    // node-pty 1.1.0 left a spare one and the pane's slave open for each start, until the repository's patch of it (`patches/`).
    const before = terminalDescriptors();
    const ending = Array.from({ length: 4 }, () => TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "exit 0"], cwd: process.cwd(), cols: 80, rows: 24 }));
    const killed = Array.from({ length: 4 }, () => TerminalSession.spawn({ command: "/bin/sh", args: ["-c", "echo started; exec /bin/cat"], cwd: process.cwd(), cols: 80, rows: 24 }));
    const ended = [...ending, ...killed].map((session) => new Promise<void>((resolve) => session.onExit(() => resolve())));
    await Promise.all(killed.map((session) => collect(session, (o) => o.includes("started"))));
    for (const session of killed) session.kill();
    await Promise.all(ended);
    // A terminal's own descriptor closes once its output is read to the end, which may follow the exit.
    const left = (): string[] => terminalDescriptors().filter((open) => !before.includes(open));
    // Each read runs `lsof`, another process, so the reads stand 100 ms apart.
    await until(() => (left().length > 0 ? undefined : true), "no pseudo-terminal left open", { poll: 100, read: left });
  });

  it("leaves no pseudo-terminal open in this process after a start whose spawn fails", () => {
    // A spawn helper that does not exist fails the spawn after the master is open, as the user's process limit does.
    // No process holds that master, and node-pty 1.1.0 left it open for each try, until the repository's patch of it (`patches/`).
    // The case takes the module through node-pty's own loader, so it reads the build node-pty runs.
    const { module: native } = createRequire(import.meta.url)("node-pty/lib/utils").loadNativeModule("pty") as {
      module: { fork: (...args: unknown[]) => unknown };
    };
    const before = terminalDescriptors();
    for (let i = 0; i < 3; i++) {
      const start = () => native.fork("/bin/sh", ["-c", "exit 0"], ["PATH=/usr/bin:/bin"], process.cwd(), 80, 24, -1, -1, true, "/nonexistent/spawn-helper", () => {});
      expect(start).toThrow("posix_spawnp failed.");
    }
    expect(terminalDescriptors().filter((open) => !before.includes(open))).toEqual([]);
  });
});

// The cases that call `terminalEnv` with an environment stand in `terminal-env.test.ts`.
describe("terminalEnv", () => {
  it("starts a pane's process without a package script's variables", async () => {
    const session = TerminalSession.spawn({
      command: "/bin/sh",
      args: ["-c", 'echo "prefix=${npm_config_prefix-none}"'],
      cwd: process.cwd(),
      cols: 80,
      rows: 24,
      env: { PATH: "/usr/bin:/bin", npm_config_prefix: "/Users/x/owlery/apps/desktop" },
    });
    expect(await collect(session, (o) => o.includes("prefix="))).toContain("prefix=none");
  });
});
