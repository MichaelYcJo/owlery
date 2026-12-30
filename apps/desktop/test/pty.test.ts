// layer: pty
import { execFileSync } from "node:child_process";
import { closeSync, existsSync, mkdtempSync, open, openSync, readFileSync, rmSync, statSync, writeFileSync, writeSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TerminalSession } from "../src/daemon/pty";
import { STATE_MS, pause, until } from "./waits";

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

/**
 * Holds every thread of Node's pool, so work handed to the pool waits, until
 * the function it gives is called and has settled. An open of a fifo that
 * nobody writes to holds its thread until a writer comes.
 */
function heldPool(folder: string): () => Promise<void> {
  const fifo = join(folder, "fifo");
  execFileSync("/usr/bin/mkfifo", [fifo]);
  const threads = Number(process.env.UV_THREADPOOL_SIZE ?? 4);
  const held = Array.from({ length: threads }, () => new Promise<void>((resolve) => open(fifo, "r", (_error, fd) => (closeSync(fd), resolve()))));
  return async () => {
    const writer = openSync(fifo, "w");
    await Promise.all(held);
    closeSync(writer);
  };
}

/** The descriptor of a session's terminal. */
const descriptorOf = (session: TerminalSession): number => (session["proc"] as unknown as { fd: number }).fd;

/** How many bytes a session's queue holds that its terminal has not taken. */
const waitingBytes = (session: TerminalSession): number => session["input"]["waiting"].reduce((sum, bytes) => sum + bytes.length, 0);

/** More bytes than a terminal takes while its program reads none, as the cases that read `waitingBytes` after writing them show. */
const MORE_THAN_FULL = "x".repeat(10_000);

/**
 * Opens empty files in `folder` until one has the number `fd`, which a closed
 * terminal had: each open takes the lowest free number. Gives the files that
 * hold bytes at a call of `written`, and closes them all at `close`.
 */
function filesUpTo(folder: string, fd: number): { written: () => string[]; close: () => void } {
  const files: { path: string; fd: number }[] = [];
  do {
    const path = join(folder, `file-${String(files.length)}`);
    files.push({ path, fd: openSync(path, "w") });
  } while (files.every((file) => file.fd < fd));
  expect(files.map((file) => file.fd)).toContain(fd);
  return {
    written: () => files.filter((file) => statSync(file.path).size > 0).map((file) => `${file.path}: ${JSON.stringify(readFileSync(file.path, "latin1"))}`),
    close: () => files.forEach((file) => closeSync(file.fd)),
  };
}

/** A session of `/bin/sh` that runs `script` with `args` as `$1` onward, once the script has printed "ready". */
async function readySession(script: string, ...args: string[]): Promise<TerminalSession> {
  const session = TerminalSession.spawn({ command: "/bin/sh", args: ["-c", script, "sh", ...args], cwd: process.cwd(), cols: 80, rows: 24 });
  await collect(session, (out) => out.includes("ready"));
  return session;
}

/** A promise of a session's exit, whose listener stands from the call. */
const exitOf = (session: TerminalSession): Promise<void> => new Promise((resolve) => session.onExit(() => resolve()));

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

  it("takes a size that comes once its terminal has closed and before the exit is told, and throws nothing (#305)", async () => {
    const session = TerminalSession.spawn({ command: "/usr/bin/true", args: [], cwd: process.cwd(), cols: 80, rows: 24 });
    let told = false;
    const exit = new Promise<number>((resolve) => session.onExit((code) => ((told = true), resolve(code))));
    const proc = session["proc"] as unknown as { on: (event: "close", listener: () => void) => void; _socket: { destroyed: boolean } };
    // node-pty emits "close" once it has closed the terminal, and the exit after it, so the size is set between the two however slow the machine is.
    const set = await new Promise<{ told: boolean; closed: boolean; threw: string | null }>((resolve) => {
      proc.on("close", () => {
        const at = { told, closed: proc._socket.destroyed };
        try {
          session.resize(100, 40);
          resolve({ ...at, threw: null });
        } catch (error) {
          resolve({ ...at, threw: String(error) });
        }
      });
    });
    expect(set).toEqual({ told: false, closed: true, threw: null });
    expect(await exit).toBe(0);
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
    const script = 'print ready; while [[ ! -e "$1" ]]; do sleep 0.01; done; print more; : > "$2"; exec sleep 30';
    const session = TerminalSession.spawn({ command: "/bin/zsh", args: ["-f", "-c", script, "zsh", go, printed], cwd: process.cwd(), cols: 80, rows: 24 });
    let out = "";
    session.onData((chunk) => (out += chunk));
    let exited = false;
    session.onExit(() => (exited = true));
    try {
      await until(() => (out.includes("ready") ? true : undefined), "the session's first line");
      // The stop is written past the session's queue, so the case reads what the kill writes alone. The terminal takes it, and stops, before the call returns.
      writeSync(descriptorOf(session), "\x13");
      // What the process prints from here on waits in the stopped terminal, which no reader can take it from.
      writeFileSync(go, "");
      await until(() => (existsSync(printed) ? true : undefined), "the process's second print");
      expect(out).not.toContain("more");
      // A resume left to the pool could run after the descriptor closed, when its number is another file's.
      const release = heldPool(folder);
      try {
        session.kill();
        await until(() => (exited ? true : undefined), "the stopped session's exit while the pool is held");
      } finally {
        await release();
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
    const fd = descriptorOf(session);
    await exitOf(session);
    const files = filesUpTo(folder, fd);
    try {
      session.kill();
      expect(files.written()).toEqual([]);
    } finally {
      files.close();
      rmSync(folder, { recursive: true });
    }
  });

  it("writes a key typed as the pane ends into no file that takes its descriptor's number, though Node's pool was busy at the key", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const session = await readySession("echo ready; read line");
    const fd = descriptorOf(session);
    const exit = exitOf(session);
    const release = heldPool(folder);
    let files: ReturnType<typeof filesUpTo> | undefined;
    try {
      session.write("k");
      session.kill();
      await exit;
      files = filesUpTo(folder, fd);
    } finally {
      await release();
    }
    try {
      await pause(200, "a write left to the pool would land once its threads are free");
      expect(files.written()).toEqual([]);
    } finally {
      files.close();
      rmSync(folder, { recursive: true });
    }
  });

  it("drops the keys that still wait for a full terminal when it closes, and writes none of them, nor a key typed after, into a file that takes its number", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const session = await readySession("stty raw -echo; echo ready; exec sleep 30");
    const fd = descriptorOf(session);
    const exit = exitOf(session);
    session.write(MORE_THAN_FULL);
    expect(waitingBytes(session)).toBeGreaterThan(0);
    session.kill();
    await exit;
    const files = filesUpTo(folder, fd);
    try {
      session.write("late");
      await pause(300, "the queue's longest wait for a full terminal passes several times");
      expect(files.written()).toEqual([]);
      expect(waitingBytes(session)).toBe(0);
    } finally {
      files.close();
      rmSync(folder, { recursive: true });
    }
  });

  it("gives the program a key typed just before a kill, and then the kill's Control-Q, though Node's pool is busy", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const got = join(folder, "got");
    const session = await readySession(`trap '' HUP; stty raw -echo; echo ready; exec dd bs=1 count=2 of="$1" 2>/dev/null`, got);
    const exit = exitOf(session);
    const release = heldPool(folder);
    try {
      session.write("\x13");
      session.kill();
    } finally {
      await release();
    }
    await exit;
    expect(readFileSync(got, "latin1")).toBe("\x13\x11");
    rmSync(folder, { recursive: true });
  });

  it("gives a program that outlives its kill every key that waited for its full terminal, and then the kill's Control-Q", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const [go, got] = [join(folder, "go"), join(folder, "got")];
    const session = await readySession(`trap '' HUP; stty raw -echo; echo ready; while [ ! -e "$1" ]; do sleep 0.01; done; exec head -c ${String(MORE_THAN_FULL.length + 1)} > "$2"`, go, got);
    let exited = false;
    session.onExit(() => (exited = true));
    try {
      session.write(MORE_THAN_FULL);
      expect(waitingBytes(session)).toBeGreaterThan(0);
      session.kill();
      writeFileSync(go, "");
      await until(() => (exited ? true : undefined), "the program to read the keys and Control-Q", { read: () => statSync(got).size });
      expect(readFileSync(got, "latin1")).toBe(`${MORE_THAN_FULL}\x11`);
    } finally {
      if (!exited) process.kill(session.pid, "SIGKILL");
      rmSync(folder, { recursive: true });
    }
  });

  it("gives a program that starts to read late the whole of a paste longer than its terminal takes, in order and once, and then a key typed after it", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-pty-"));
    const [go, got] = [join(folder, "go"), join(folder, "got")];
    // Characters of three bytes, so what the terminal takes at once can end inside one.
    const paste = Array.from({ length: 5_000 }, (_, i) => `${String(i)}한글입력`).join("");
    const typed = `${paste}k`;
    const session = await readySession(`stty raw -echo; echo ready; while [ ! -e "$1" ]; do sleep 0.01; done; exec head -c ${String(Buffer.byteLength(typed))} > "$2"`, go, got);
    let exited = false;
    session.onExit(() => (exited = true));
    try {
      session.write(paste);
      session.write("k");
      expect(waitingBytes(session)).toBeGreaterThan(0);
      writeFileSync(go, "");
      await until(() => (exited ? true : undefined), "the program to read the paste and the key", { read: () => statSync(got).size });
      expect(readFileSync(got, "utf8") === typed).toBe(true);
    } finally {
      if (!exited) process.kill(session.pid, "SIGKILL");
      rmSync(folder, { recursive: true });
    }
  });

  it("spends little processor time while keys wait for a program that reads nothing", async () => {
    const session = await readySession("stty raw -echo; echo ready; exec sleep 30");
    const exit = exitOf(session);
    session.write(MORE_THAN_FULL);
    // A person types on, and no key adds a try of its own.
    for (let i = 0; i < 5000; i++) session.write("k");
    const before = process.cpuUsage();
    const began = performance.now();
    await pause(1000, "the processor time this process spends while the keys wait");
    const spent = process.cpuUsage(before);
    const stretch = performance.now() - began;
    // A try at each turn of the event loop spent about four tenths of the stretch, and node-pty's own write the whole of it.
    expect((spent.user + spent.system) / 1000).toBeLessThan(stretch / 10);
    session.kill();
    await exit;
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
