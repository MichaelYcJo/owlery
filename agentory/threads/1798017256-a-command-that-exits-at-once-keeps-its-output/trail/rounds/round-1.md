# Review round 1: 1798017256-a-command-that-exits-at-once-keeps-its-output

```aicd
target: 9d12b25cf against origin/release/next
```

## Findings

### 1. A kill's Control-Q is written after the ended process's descriptor may be closed, so it can land in another file of the daemon, and ordinary closes log a write error

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pty.ts:122`, `apps/desktop/test/pty.test.ts:119`
evidence: executed the probes "kill" and "fix" and the run "case" of `## Probes`; read `CustomWriteStream` of node-pty 1.1.0's `lib/unixTerminal.js` and `apps/desktop/src/main/daemon-client.ts:101`
```

Why it matters: `kill` signals the process and then calls `this.proc.write`, which hands the byte to `fs.write` on Node's thread pool with the bare descriptor number. The signal ends the process in a few milliseconds, and the daemon then closes the descriptor. Nothing cancels the pending write. Before this change a kill wrote nothing.

- **The byte reaches whatever takes the number next.** With the pool's four threads busy at the kill, a file opened on the freed number held a stray `0x11` in 20 of 20 kills. In the daemon that file can be a stored record, and one such byte makes a JSON file unreadable.
- **The window opens without a busy pool.** Kills of `/bin/cat` with nothing loading the pool gave `EBADF`, which says that the write ran after the close. It was 1 of 150 in one probe. The run of `pty.test.ts` at the target printed one too.
- **An ordinary close logs a failure.** Kills whose process had gone before the write gave `EIO`: 12 of 150 for `/bin/cat`, and 1 of 150 for each interactive zsh. node-pty prints each as "Unhandled pty write error" with a stack, and the daemon's error output is `daemon.log`. Of 50 kills of a process that had already ended, 49 logged one.
- **The resume waits for the pool.** While the pool is held, a stopped pane does not end at its kill.

The write cannot throw into the caller, and once the library has seen the close its `write` does nothing.

The fix below writes the byte within the call, while the descriptor is still the terminal's. It replaces a mechanism, so this is what the replaced call handled: the write to a live terminal (kept), an error of a process that has gone (kept, now silent), the queue behind keys not written yet (dropped: the resume need not wait for them), and the retry while the terminal's input is full (dropped: any key typed after Control-S already resumed the output, unless the program turned `ixany` off). It reads two members that node-pty's types do not name, `fd` and `_socket`, and assumes the version the repository pins. The descriptor does not block, since node-pty sets it so at the start.

The case fails at the target, waiting for the exit, and passes with the fix, as do the other cases of the file. The docstring of `kill` and the sentences of the rule stay true with it.

```ts
// apps/desktop/src/daemon/pty.ts: the import, and the method's body
import { writeSync } from "node:fs";

  kill(): void {
    this.proc.kill();
    // node-pty's own write runs later, on another thread, by when the ended process's descriptor may be closed and its number another file's.
    const { fd, _socket } = this.proc as unknown as { fd: number; _socket: { destroyed: boolean } };
    if (_socket.destroyed) return;
    try {
      writeSync(fd, "\x11");
    } catch {
      // The process is gone, or its input is full: nothing takes the key.
    }
  }

// apps/desktop/test/pty.test.ts: `closeSync`, `open` and `openSync` join the import of node:fs
  it("resumes a stopped session's output within kill() itself, so no write is left for a descriptor the end has closed", async () => {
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
    await until(() => (out.includes("ready") ? true : undefined), "the session's first line");
    session.write("\x13");
    writeFileSync(go, "");
    await until(() => (existsSync(printed) ? true : undefined), "the process's second print");
    // An open of a fifo that nobody writes to holds a thread of the pool until its writer comes, so a write handed to the pool waits.
    const size = Number(process.env.UV_THREADPOOL_SIZE ?? 4);
    const held = Array.from({ length: size }, () => new Promise<void>((resolve) => open(fifo, "r", (_error, fd) => (closeSync(fd), resolve()))));
    try {
      session.kill();
      await until(() => (exited ? true : undefined), "the stopped session's exit while the pool is held");
    } finally {
      const writer = openSync(fifo, "w");
      await Promise.all(held);
      closeSync(writer);
    }
    rmSync(folder, { recursive: true });
  });
```

```aicd
verdict: fixed fd64b4ec6
answer: The finding holds, and the paste-ready fix was taken in substance: `kill` signals, then writes the byte with `writeSync` in the same call, and writes nothing once the socket is destroyed. What holds the descriptor to the terminal at the write is that the library destroys the socket, which closes it, on the thread `kill` runs on. A probe on the installed library found the descriptor non-blocking: a process gone before the close answers `EIO`, full input in a raw terminal answers `EAGAIN` within 1 ms, and both are caught, so neither reaches the log or the caller. The order of the signal and the write does not matter, since the descriptor cannot close between them. The replaced call handled the write to a live terminal (kept, the stopped-process case), no write after the library closed the terminal (kept, the new ended-session case, green before the change and red with the guard removed), the error of a process that has gone (kept, silent), the queue behind keys not yet written (dropped, the resume need not wait for them) and the retry while the input is full (dropped: where the program turned `ixany` off and left its input full, a stopped process then waits until the daemon ends, which the rule now says, as it says of another start character, both probed). The race's case is the case of S4, extended rather than doubled: four opens of a fifo hold Node's pool across `kill()`, and it was red against `9d12b25cf` on the wait for the stopped session's exit. `agentic mutate` with the guard removed, the write removed and the write handed back to `this.proc.write` gave 3 mutants, 3 red, none survived. The phase record's mutation command names the replaced line, which `fd9af42dc` held.
```

### 2. The rule says that every closed pane's process ends, and that every command ending under Control-S keeps its pane open, and neither holds in every case

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:53`, `docs/architecture.ko.md:53`, `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/changelog.md:7`
evidence: executed the probe "stop" of `## Probes`; executed `git grep -n -F -e 'Control-S' -e 'Control-Q' -- .`; read `apps/desktop/src/daemon/daemon-panes.ts:433`
```

Why it matters: an agent that changes how panes end reads this rule as what holds.

- "the process of a closed pane ends": a process that ignores its hangup does not. One with the hangup ignored still ran 2 s after the signal and Control-Q. The daemon's own code provides for that at `daemon-panes.ts:433`, and the rule of the same document at line 82 limits itself to a process "that takes the hangup of its terminal".
- "A command that ends by itself while its output is stopped leaves the pane open": only where output is left unread. A command that printed nothing after Control-S ended by itself with its own code while the terminal stayed stopped. S5 of `frame/design.md` states the condition, and the rule and the changelog leave it out.

The search is a sample, since a statement in other words escapes it. It printed the three places above, the frame, the phase record, the code and the test, and those others hold.

```text
docs/architecture.md, in the rule:
  ... so a kill also writes Control-Q, which resumes the output, and the process of a closed pane ends where it takes the hangup. A command that ends by itself while its output is stopped, with some of it still unread, leaves the pane open until a key resumes the output.

docs/architecture.ko.md, at the same place:
  ... kill은 Control-Q도 써서 출력을 다시 흐르게 하고, 닫은 칸의 프로세스는 hangup을 무시하지 않는 한 끝납니다. 출력이 멈춘 채 명령이 스스로 끝났는데 아직 읽히지 않은 출력이 남아 있으면, 키를 눌러 출력이 다시 흐를 때까지 칸이 열려 있습니다.

changelog.md:
  - **A command that ends by itself while its output is stopped, with more to show, keeps its pane open** until you press a key, which shows the rest and the exit line.
```

```aicd
verdict: fixed da05b8bc8
answer: The finding holds. Both editions of the rule and the release note take the record's wording; the rule also names when the resume has no effect, and the release note says that a program that turned `ixany` off can leave it without effect (`fd64b4ec6`, `da05b8bc8`). The case of S4 now ends its session and removes its folder in its `finally`. `git grep -n -F -e 'Control-S' -e 'Control-Q' -- .` still prints, outside the rounds, the rule and the release note as repaired, the docstring of `kill` and the cases, which hold, the phase record, which states its own commit, and the frame: `frame/design.md` *Scope* item 2 and S4 say a stopped pane's process ends at a kill without the two exceptions the rule names (`ixany` off with another start character or with full input), and the other frame lines stand.
```

## Confirmations

What matched: whether the change does what the issue asks. The loss is named and counted, and a command's output and code arrived whole after the reader had held its thread for 100 s.

What matched: whether what worked before still works, apart from finding 1. Every start in `apps/desktop/src/daemon` goes through `TerminalSession.spawn`, from `daemon-panes.ts:645` and `ready-setup-run.ts:112`. Every end goes through `TerminalSession.kill` (`daemon-panes.ts:432` and `:534`, `daemon-work-items.ts:504`, `daemon.ts:381`), except a ready worktree's setup, whose groups `ready-setup-run.ts:103` ends with SIGKILL. No person types into that terminal, and node-pty reads it with no listener added, so its process does not wait. Nothing in the daemon pauses a terminal's reading. A background process that ignores the hangup and prints without end did not hold its leader's exit.

What matched: whether the packaged app takes the patched helper. The app is packaged for arm64 alone (`apps/desktop/src/package/package.ts:111` and `:124`), so there is no second architecture to check. The library loads `build/Release` before its prebuilt folder and takes the helper from the same folder. The patch's hash names the installed folder, so a new patch gets a new build, and the installed arm64 helper holds `/dev/tty` where the one of the earlier patch does not. The package workflow installs from the lockfile for each run.

What matched: whether the tests protect the change, apart from finding 1. The build's two breaks hold the two seams, the helper's open and the write of the kill. The case of S2 holds its thread for 2 s from the command's last print. A slower machine cannot make it fail falsely. Against the earlier library it could pass only where the shell took over 1.4 s to exit after that print.

The case of S4 writes Control-S and the file that lets the process print in one turn, and nothing makes the first land before the second. In 488 runs, 300 of them beside 36 busy loops, the order never turned. Where that case fails before its process has printed twice, its shell loops until the test's process ends, and a failing case leaves its folder in the run's temporary folder, as the older cases of the file do. A `session.kill()` after the Control-Q in its `finally` would end the shell at once.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there was none to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The package itself, built and checked with this patch | `apps/desktop/src/package/package.ts` | the release's package run |
| The whole suite, the lint and the typecheck, the snippet of finding 1 among them | `gaps.md` | the broad run |

## Probes

The probes ran node-pty as the worktree installs it, in the installed Electron run as Node, on macOS. The case ran in a clone at the target.

| Command | Result |
|---|---|
| "kill": `test_tmp_kill.cjs`, the kill's two calls on `/bin/cat`, on a process already gone, and on programs that ignore the hangup | 28 of 200 plain kills and 49 of 50 kills of a gone process logged `EIO` or `EBADF`. Under a raw terminal the program read `0x11` as a key; under a cooked one the terminal took it. A leader whose background process prints without end exited in 12 ms |
| "fix": `test_tmp_fix.cjs`, the target's kill against the one of finding 1, 150 kills each of `/bin/cat`, `/bin/zsh -f` and `/bin/zsh -l -i`, 20 stopped processes, and 20 kills with four `pbkdf2` calls in the pool and files opened up to the freed number | target: 13, 1 and 1 errors logged, 20 of 20 stopped ended, 20 of 20 files held `0x11`. Fix: no error, 20 of 20 ended, 0 of 20 files |
| "stop": `test_tmp_stop.cjs`, commands that end under Control-S or ignore the hangup, and the order of the case of S4 | nothing left to print: ended with its code 5. Output left and `ixany` off: `a` did not end it, Control-Q did. Hangup ignored: running after 2 s. S4's order: 0 of 188 and 0 of 300 turned |
| "late": `test_tmp_late.cjs`, a command that prints two lines and exits 7, with the thread held for 100 s | both lines and the code 7 |
| "case": `node scripts/test-in-electron.mjs test/pty.test.ts` with the case of finding 1 added | at the target 1 failed, 11 passed, on the wait for the stopped session's exit; with the fix 12 passed |
