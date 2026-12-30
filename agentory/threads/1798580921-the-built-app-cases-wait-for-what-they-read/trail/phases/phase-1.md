# Phase 1: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**The class: every call the daemon makes on a pane's terminal, in the time between the program's end and the daemon's being told of it.** The list is every use of `apps/desktop/src/daemon/pty.ts#TerminalSession` and of node-pty under `apps/desktop/src/daemon`, from `git grep -nE "TerminalSession|terminal(!|\?)?\." -- apps/desktop/src/daemon` and the class's own members. A probe made the size, the signal, the read of the process id and a write at each turn of the event loop from the start of a program to its told exit, 40 times each for `/usr/bin/true`, the same with the thread held at its start, a shell that prints and a `cat` that is killed, and 5 times for a shell that leaves a process holding its terminal.

| Call | Where | What it does in that time |
|---|---|---|
| A size | `daemon-panes.ts#PanesSubject.resize` | Throws `ioctl(2) failed, EBADF` at each call once the terminal has closed, in the probe, and at none before that, also where the process has gone and the terminal still stands open. Taken here |
| Input | `daemon-panes.ts#PanesSubject.input` | Throws nothing. The queue of `terminal-input.ts` asks whether the terminal has closed, and drops what waits where a write fails, as with the `EIO` the probe met between the process's end and the terminal's close |
| A signal | `daemon-panes.ts`, the change of an account and the close of a pane; `daemon-work-items.ts`, an archive and a removal; `daemon.ts`, the daemon's close | Threw nothing in the probe. node-pty catches what the signal throws, and the Control-Q after it goes through the queue |
| The process id | `daemon-machine.ts`, the agents' memory; `ready-setup-run.ts`, the setup's memory and its end | Threw nothing in the probe: it is a number kept from the start. The readings of `ps` and the signals to a setup's groups that follow it catch their own failures (read) |
| A pause of the output, the name of the program in front | nowhere | The daemon makes neither call |

**A departure from the frame's R2.** The comment of `daemon-panes.ts` that R2 has rewritten went with the test it explained, whether the exit was told. A terminal has closed before its exit is told, so the session's own test covers that case too, and two tests of one fact would part again. The comment of the request says now what becomes of the size. Judged against the plugin's rule that a change takes out what stood on the old fact. The case of `apps/desktop/test/daemon-panes-sessions.test.ts` on a size for an exited session holds it, as the second run below shows.

**S1 on the real path.** A built-app case of the scratch folder opened panes of the shell `/usr/bin/true` one after another while it set the width of the page over and over between 1100 and 1440 px, through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`.

| Tree | The daemon's process at the start and at the end | What it showed |
|---|---|---|
| `7a33a18fe`, the base with the frame | 30026 and 33144 | The daemon ended at the 16th pane, with `Error: ioctl(2) failed, EBADF` under `PanesSubject.resize` in its log. The page loaded anew and showed no tab |
| `a4cb1f293` | 11067 and 11067 | 150 panes opened, 150 tabs stood at the end, the page had not loaded anew, and the log held the daemon's first line alone |

How many of the sizes of the second run came in that time is not counted. The case of `apps/desktop/test/pty.test.ts` sets one there on every run.

**The new case, seen red against the code before the change:**

```
agentic red --from 7a33a18fe --timeout 1500 --tests "node scripts/test-in-electron.mjs test/pty.test.ts -t #305" src/daemon/pty.ts src/daemon/daemon-panes.ts
agentic red: red (exit 1 with the paths as 7a33a18fe holds them, exit 0 at HEAD a4cb1f293; 0 of 2 paths did not stand at 7a33a18fe, and 0 files of HEAD's were taken out; 98.9s)
```

**The seam: `daemon-panes.ts#PanesSubject.resize` no longer asks whether the exit was told, and leaves it to the session.** With the session's test taken out, the case "takes a size sent for a session whose process exited" of `apps/desktop/test/daemon-panes-sessions.test.ts` fails on `ioctl(2) failed, EBADF`:

```
agentic mutate src/daemon/pty.ts --timeout 1500 --replace "    if (this.closed()) return;
" "" --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-panes-sessions.test.ts -t 'whose process exited'" --out "<scratch>/mutants-pty"
red: the cases failed against the mutation (exit 1) (122.0s)
```

**The suites run at `a4cb1f293`**, in `apps/desktop` through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`: `pty`, `machine-dialog`, `keyboard-place`, `daemon-panes-sessions`, `daemon-panes-claude`, `daemon-resume`, `terminal-input` and `ready-setup-run-pty`, with the probe, `Tests  110 passed (110)`. The first three again under `OWLERY_TEST_SLOW=1`, `Tests  50 passed (50)`. They are the files the plan names and those that send a size, relaunch a pane or start a terminal session. Every other file that reads the change is the row of `gaps.md`.

**The start the system refuses, taken after round 1.** The two cases, against the code before the change, with the two titles filtered by their words "the system refuses":

- `agentic red --from 6a1703b20 --tests "node scripts/test-in-electron.mjs test/daemon-panes-sessions.test.ts test/daemon-creation-panes.test.ts -t 'the system refuses'" src/daemon/pty.ts src/daemon/daemon-panes.ts src/daemon/daemon-creation.ts`: red with the paths as `6a1703b20` holds them, green at `937919663`. The start was never answered, and its throw was uncaught. The creation was answered with the error `posix_spawnp failed.`

On the real path, a built-app case of the scratch folder made node-pty's helper not executable while it pressed "+ Shell" and then Create, beside a shell that ran:

- The status line said "The system started no process (posix_spawnp failed). Too many processes or terminals may be open. Close some, and try again.", and the strip kept its one tab.
- Create opened the new work item's view with one ended tab, which showed the same sentence.
- With the helper executable again, "+ Shell" opened a second tab there. The daemon's process was the same at both ends, and the page had not loaded anew.

Cases that drive another program:

- `apps/desktop/test/pty.test.ts` "takes a size that comes once its terminal has closed and before the exit is told": the size at line 129 stands on the closed terminal of an ended program, shown reached by node-pty's own "close" at line 126, and the case asserts at line 136 that the terminal had closed and the exit was not yet told; the read of the exit's code at line 137 stands on the told exit, shown reached by the wait for it on the same line
