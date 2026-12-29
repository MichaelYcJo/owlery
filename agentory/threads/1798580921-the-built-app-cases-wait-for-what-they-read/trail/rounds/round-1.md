# Review round 1: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 6a1703b20 against release/next
```

The round holds phase 1 alone, the first pull request. Phases 2 to 7 are not built, and that is no finding.

## Findings

### 1. No test fails where a running terminal is never told its new size

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-panes-sessions.test.ts:201`, `apps/desktop/src/daemon/pty.ts:130`, `apps/desktop/src/daemon/daemon-panes.ts:363`
evidence: executed `node scripts/test-in-electron.mjs test/pty.test.ts test/daemon-panes-sessions.test.ts test/daemon-panes-claude.test.ts test/daemon-resume.test.ts test/terminal-input.test.ts` with line 130 of `pty.ts` changed to `if (this.closed() || cols > 0) return;`, and `git grep -nE 'stty size|COLUMNS|WINCH' -- apps/desktop/test`
```

Why it matters: the change rewrites both conditions on the one way a size reaches a pane's program. `PanesSubject.resize` no longer asks whether the pane is alive, and `TerminalSession.resize` returns early where the terminal has closed. The new case and the older one on an exited session hold the early return for an ended pane. No case holds that a running pane gets past it. With every size dropped, the five test files that send a size or set one passed but for the two cases a second break in the same launch turned red. The search finds no other case that reads a size after the start: `daemon-panes-claude.test.ts:363` reads the size the next process starts with, which `session.size` gives, and `pty.test.ts:114` reads the size of the spawn. So a later edit of this condition can stop every resize with every check green. A person would then meet a program that goes on drawing for the old width after they drag the window, bring a pane to the front or lay panes side by side. The product is right today: the case below passes at the target.

The case goes after "takes a size sent for a session whose process exited". It was run at the target, where it passed, and with `TerminalSession.resize` doing nothing, where the pane printed "ready" and no size.

```ts
  it("gives a running session's program the size a client sends", async () => {
    // The program prints its terminal's size when the terminal tells it of a change, so nothing is read before the size came.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap 'stty size; exit 0' WINCH; echo ready; while :; do sleep 0.05; done"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const printed = (): string => c.messages.map((m) => (m.type === "output" && m.id === session.id ? m.data : "")).join("");
    await c.until(() => (printed().includes("ready") ? true : undefined));
    c.send({ type: "resize", id: session.id, cols: 100, rows: 30 });
    await c.until(() => (printed().includes("30 100") ? true : undefined));
  });
```

```aicd
verdict: fixed ba9813436
answer: The record's case stands in `apps/desktop/test/daemon-panes-sessions.test.ts` after "takes a size sent for a session whose process exited", as the record gives it. `agentic mutate src/daemon/pty.ts` broke `TerminalSession.resize` in two ways, by the guard returning early for every size and by its call of node-pty's `resize` taken out, and the case was red under each: 2 mutants, 2 red. The evidence's `git grep -nE 'stty size|COLUMNS|WINCH' -- apps/desktop/test` prints this case now beside the lines it printed before, and those stand, since none of them sends a size to a running pane. Cases that drive another program: `apps/desktop/test/daemon-panes-sessions.test.ts` "gives a running session's program the size": the resize at line 223 stands on the shell's WINCH trap being set, shown reached by the wait for "ready" at line 222, which the shell prints after it sets the trap; `apps/desktop/test/daemon-panes-sessions.test.ts` "answers a start whose process the system refuses": the input at line 238 stands on the shell of the first pane being alive with its terminal open, shown reached by the read of the lists at line 237, and the terminal keeps the input until the shell reads it; `apps/desktop/test/daemon-creation-panes.test.ts` "creates the work item whole where the system refuses": the attach at line 78 stands on the pane being listed, shown reached by the wait for the lists at line 76, and no process of the pane runs; none in `apps/desktop/test/daemon-run.ts`, which gained the refused command and the sentence the cases share.
```

## Confirmations

What matched: the change does what the issue asks. The cause is a size that reaches a terminal node-pty has closed, before its exit is told: `apps/desktop/src/daemon/pty.ts:131` then throws `ioctl(2) failed, EBADF`, nothing catches it, and the daemon ends with every pane. Scenario 14 opens panes of `/usr/bin/true` and the window sends a size as each takes its place (`apps/desktop/src/renderer/stage.ts:128`), so the case sends sizes at that moment. A client that was answered loses its connection by the daemon's side only at a socket's error or at the daemon's end (`apps/desktop/src/daemon/daemon-clients.ts:286`, `apps/desktop/src/daemon/daemon.ts:476`), and the close of a late hello ends with the hello, so that close does not explain a page that loads anew inside the case. The case waits on each tab and no wait was made longer. The cases read: a size before the pane is listed, on a pane listed again from its record, which holds no terminal, on a running pane, between the program's end and the terminal's close, between the close and the told exit, inside the exit's own listener, after the exit, while a change of account waits, and once the next process has taken the pane.

What matched: what worked before still works. Taking the `alive` test out changes nothing for a pane whose process exited: node-pty emits the exit only after its "close", which comes after the socket is destroyed, `info.alive` turns false in that exit's listener alone (`apps/desktop/src/daemon/daemon-panes.ts:741`) or where no terminal stands (`:564`), and so every pane the old test kept out has a closed terminal or none. `session.size` is written as before, and now also where the throw used to come before it, so a process that starts later takes the last size.

What matched: the tests protect the change for an ended pane. The new case sets the size inside node-pty's "close", whose listener stands from the spawn and before the listener that emits the exit, so the order holds on any machine, and it asserts both the closed terminal and the exit not yet told. Finding 1 holds the running pane.

What matched: the class is whole for the calls the daemon makes on a pane's terminal. The size, the input, the signal and the process id are all of them. In the time between the program's end and the told exit, with this thread held past the end and then at each turn, a size and a write threw nothing for a program that ends at once, one that prints, one that leaves a process holding its terminal and one ended by a signal. Without the guard, the size threw at each call after the close and at none before it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, so neither owes a judgment.

Cases that drive another program:

- `apps/desktop/test/pty.test.ts` "takes a size that comes once its terminal has closed and before the exit is told": the size at line 129 stands on the closed terminal of an ended program, shown reached by node-pty's "close" at line 126 and asserted at line 136; the read of the exit's code at line 137 stands on the told exit, shown reached by the promise awaited on the same line

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the second failure of 2026-12-18 that #305 records had this cause. Its message, as the issue quotes it, is "the window never showed 4 tabs" with no word of a page that loaded anew, and a daemon that ended would have had the page load anew within the wait. The quote may be shortened, and no record of that run stands in the tree | issue #305, the comment of 2026-12-18 | the orchestrator, as it closes #305: a later failure of scenario 14 without that clause is another cause and a new issue |
| Whether the hosted run of 2026-12-27 died of this fault. Its daemon's log was not kept, and the frame says it is inferred | `frame/grounding.md` F2 | the orchestrator, by the next hosted runs |
| The whole suite, `unverified` | `gaps.md` | the orchestrator, by the broad gate |

## Probes

Each command ran in `apps/desktop` of a clone at the target. A probe's file is named `test_tmp_*`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_resize.test.ts`, a size and a write on terminals of `/usr/bin/true`, a shell that prints, one that leaves `sleep 2` holding its terminal and one ended by SIGKILL: with the thread held past the end, at each turn until the exit was told, in the exit's listener and after it, once as built and once with the guard answering false | As built nothing threw. With the guard answering false, each size after the socket was destroyed threw `ioctl(2) failed, EBADF`, each size before it was taken, and no write threw |
| The same file, a daemon whose panes of `/usr/bin/true` were sent a size at each turn of the client until the exit was told, and one after | 12 panes, 47 sizes, and the daemon answered each attach |
| `node scripts/test-in-electron.mjs test/test_tmp_last.test.ts -t "base's"`, the same with the two units given the base's text, sizes sent from the start on, and what they threw counted | `at the base:` 37 of 522 sizes threw `ioctl(2) failed, EBADF`, each of which would have ended the daemon, `at the target:` none threw in the row above, whose sizes began at the pane's answer, nor in the first row, which reached the closed terminal at each try |
| Break: `pty.ts` line 130 drops every size, over `pty`, `daemon-panes-sessions`, `daemon-panes-claude`, `daemon-resume` and `terminal-input` | No case failed on it: finding 1 |
| Break, in the same launch: the input's queue is given `closed: () => false` in place of the session's own test | Red in `pty.test.ts`: "writes nothing when a session that has ended is killed, though another file has taken its descriptor's number" and "drops the keys that still wait for a full terminal when it closes" |
| `node scripts/test-in-electron.mjs test/test_tmp_last.test.ts`, finding 1's case at the target, and with `TerminalSession.resize` doing nothing | The pane printed `30 100` at the target, and "ready" alone without the resize |
| The same file, `PanesSubject.start` where `TerminalSession.spawn` throws | `posix_spawnp failed.` left the handler uncaught. It is outside this work item and of #2179's class |
