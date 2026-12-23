# Grounding: a command that exits at once keeps its output

In the commands below, `<frame>` is the framer's scratch directory, `<app>` is `apps/desktop` of the worktree with the repository's dependencies installed, and `<electron>` is the installed Electron run as Node. The probes are not in the tree. They ran on macOS on a machine of 12 cores that other work shared.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that a pane's ended process leaves no pseudo-terminal open in the daemon | The daemon's close of the terminal's other end stays, so the repair stands in the process's start: *Scope* item 1 |
| `docs/testing.md` *The layers* | A behaviour is tested once, at the lightest layer that shows it: *Scope* item 3 needs a terminal and no daemon |
| `docs/testing.md` *Waits*, the rule on a case whose fact needs its own thread to give the event loop no turn | The case of S2 holds its thread, in a wait of its own under a comment |
| `CLAUDE.md` *Framing and research*, the rule on what produces a symptom | The close in the repository's patch is what is repaired, and the wait or the retry of a late read is dropped |

## Facts

What produces the loss:

- **The defect stands at the commit read, and no delay has to be put in to see it.** executed: `<electron> test_tmp_quick.cjs <app> <runs> 0 <at once>`, which starts `/bin/echo` through node-pty as the repository patches it, reads it and counts the ends with nothing read. The load is 48 busy loops and 8 loops that start processes. In the third row it stood for about the first minute of the run, and in the fourth it had ended.

  | Load | At once | Runs | Ends with nothing read | Exit code |
  |---|---|---|---|---|
  | none of the probe's | 1 | 3,300 | 0 | 0 |
  | none of the probe's | 8 | 1,500 | 0 | 0 |
  | for part of the run | 1 | 1,500 | 1 | 0 |
  | ended before the run | 8 | 1,500 | 0 | 0 |
  | for the whole run | 1 | 100 | 1 | 0 |
  | for the whole run | 8 | 400 | 20 | 0 |

  An empty read with the code 0 is what the issue reports.
- **The repository's patch of node-pty makes the difference.** executed: the same count for three builds of the library, taking turns under one load, 8 at once. The builds differ in the native module and the spawn helper alone, and the published one comes from an install made before the patch.

  | Build | Runs | Ends with nothing read | Starts that held the thread over 500 ms |
  |---|---|---|---|
  | node-pty 1.1.0 as published | 600 | 0 | 0 |
  | as the repository patches it | 600 | 43 | 11 |
  | as the repository patches it, with the helper of *Scope* item 1 | 600 | 0 | 0 |

  Each of the 11 slow starts ended with nothing read. That the other empty ends are commands started beside a slow one, which ended while the thread was held, is an inference from the next two rows. A run before it, of 1,600 for each of the last two builds, gave 125 and 0.
- **The close in the daemon waits 0.6 s for a reader that is itself.** The patch closes the terminal's other end right after the start. Where the process has ended by then, that close is the terminal's last. executed: `test_tmp_close.py`, with no node-pty, in which the holder closes its copy 0.1 s or 0.3 s after the start. The close took 603 ms and nothing was left to read, 10 of 10. Closed at once, 5 of 5 were whole.
- **macOS discards what nobody read 0.6 s after a terminal's last close.** executed: `test_tmp_quick.cjs` with the thread held after the start. Up to 550 ms held, 0 of 50 were lost; at 600 ms, 6 of 10; from 650 ms to 2 s, 40 of 40. `test_tmp_system.py`, with no node-pty, gives the same: whole up to 0.5 s and empty from 0.65 s. The system's published source sets a limit of 60 clock ticks for that close (`bsd/kern/tty_dev.c` of xnu), and `sysctl kern.clockrate` gives 100 ticks a second. The limit is the system's, and no number of this frame is set from it but "longer than 0.6 s".
- **The patch came with pull request #308.** Its commit `7c6cba4a9` of 2026-11-27 stopped the daemon from keeping two descriptors for each pane. The failures of #642 and of this issue are later. As published, the library left the other end open in the daemon, so the process's close was never the last, and nothing was lost with the thread held for 1 s, 0 of 10.
- **The failed gate's own run was not observed.** Nothing it left says whether its start was held. What is shown is that this way gives its text, on a loaded machine, with no delay put in.

Whether a person's pane loses output:

- **It does.** executed: `test_tmp_pane.cjs`, the form a Claude Code pane and a worktree setup start in, `/bin/zsh -l -i -c`, with a command that does not exist and an empty profile. With the thread held for 1 s, the shell's message was lost in 10 of 10 as patched today and in 0 of 10 with the helper. Under the load with nothing held, 2 of 400 as patched today and 0 of 400 with the helper.
- **Which shell the pane runs decides it.** executed: `test_tmp_forms.cjs`, with the thread held for 2 s. As patched today, `/bin/zsh` and `/bin/ksh` lost the output in each form, and `/bin/bash`, `/bin/sh` and `/bin/dash` in none. With the helper none of the five lost any. `/bin/tcsh` refuses `-l` beside other options, so it runs no command in this form: its usage text was lost today and is shown with the helper. A shell or a profile that opens `/dev/tty` is not hit, so a case that starts `/bin/sh` cannot show the loss.
- **The daemon adds no second way.** `apps/desktop/src/daemon/daemon-panes.ts` listens in the same turn as the start, keeps each piece as it comes, and writes the exit line at the library's exit, which follows the terminal's close.

What the repair does:

- **An open of `/dev/tty` before the output makes the process wait in its exit until it is read.** executed: `test_tmp_system.py` and `test_tmp_close.py` with that one open added: 0 of 40 lost, with the holder reading up to 3 s late, and the holder's close took 1 ms at most. The published source agrees: a session that opened `/dev/tty` keeps a use of its terminal, and the exit of its leader drains the terminal with no limit (`bsd/kern/kern_exit.c`).
- **It costs no time and leaks no terminal.** executed: 3,000 starts in two processes of 1,500, on a machine that gives 511 pseudo-terminals. The median time to the exit was 6 ms and 7 ms, against 5 ms to 7 ms as patched today.
- **A signal to a process that waits in its exit loses nothing.** executed: `test_tmp_late.cjs`, 0 of 10 lost with the helper, after a hangup and after a SIGKILL; 10 of 10 as patched today.
- **A process that waits goes when its reader dies.** executed: `test_tmp_death.cjs`. The process stood in its exit 3 s after its holder stopped reading, and was gone once the holder was killed.
- **A terminal stopped with Control-S keeps its process in its exit.** executed: `test_tmp_stop.cjs`. Under `/bin/bash` a hangup did not end the pane in 3 s, today and with the helper. Under `/bin/zsh` it ends after 0.6 s today and not in 3 s with the helper. A key pressed later ends it and shows the rest. With Control-Q written in the same turn as the hangup, 40 of 40 ended within 20 ms, in either order.

What the plan assumes of the tree:

- **The daemon starts every terminal through one module.** executed: `git grep -l node-pty -- apps/desktop/src` names `apps/desktop/src/daemon/pty.ts` as the one that starts them; `apps/desktop/src/package/package.ts` starts one to check a package, and `apps/desktop/src/main/daemon-files.ts` copies the library.
- **A person's close, an archive and a change of account end a pane through that module's kill**, as `apps/desktop/src/daemon/daemon-panes.ts` and `apps/desktop/src/daemon/daemon-work-items.ts` call it. The setup of a ready worktree signals its process groups itself, and no person types into its terminal.
- **No other text states what a pane keeps at its end.** executed: `git grep -l 'patches/' -- . ':!agentory'` names the two editions of `docs/architecture.md`, `package.json`, `pnpm-lock.yaml`, `apps/desktop/test/pty.test.ts` and `apps/desktop/test/gate-course.test.ts`. The comments of the last two speak of the descriptors and of the path, and stay true. The documents are the rows of *Rule changes*.
- **The install builds the helper from the patched source.** `apps/desktop/package.json` rebuilds node-pty after the install, and the installed helper is the one the library starts.
- **On Linux what was printed stays for a later read.** Read in the kernel's `drivers/tty/n_tty.c`: a read gives what is buffered before it reports the closed end. No run was taken, and nothing of the work stands on it but its scope.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Drop the daemon's close of the other end from the patch, as the library is published | The daemon keeps descriptors for each pane it ever started, which #308 repaired | It brings back a defect a rule and a case hold |
| Keep the other end open in the daemon and close it once the process has ended | A second descriptor for each running pane, a change of the native module and of its thread that waits for the exit | It gives the same drain as the helper's open, with more of the library changed |
| Start each command through a shell that opens `/dev/tty` | The shell raises `SHLVL`, sets variables of its own, and reports a missing command in its own words | It changes every pane's environment, where the helper already runs in that place |
| Read each terminal in a thread of its own | The daemon's own close still waits for a reader, and a thread that starts late still loses the output | It answers the late read, and not the close that makes it |
| A retry of the case, or a longer wait in it | The output is gone, so no wait brings it | It answers the symptom |
| State the limit in `docs/architecture.md` and change nothing | A person's pane shows its exit and not why the command failed | The issue allows it, but the repair is small and the loss reaches the default shell |
| Leave the kill as it stands | A pane stopped with Control-S never ends at its close, and an archive waits out its limit | Under bash it is so today, and *Scope* item 1 would bring it to zsh |
