# Inspection: 1798017256-a-command-that-exits-at-once-keeps-its-output

The re-runs below ran in a clone at the audited commit, in the installed Electron run as Node, on macOS, at a 1-minute load of about 20 to 30 on 12 cores where no other load is named. "The earlier library" is the install of node-pty under this repository's patch as the base holds it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of S2 is red against the install made before the patch changed: exit code 7 and an empty output | `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/trail/phases/phase-1.md:15` | `node scripts/test-in-electron.mjs` on a copy of `apps/desktop/test/pty.test.ts` whose `TerminalSession` loads the earlier library | holds: 1 failed, 11 passed, `expected [ 7, '' ] to deeply equal [ 7, 'first\r\nlast\r\n' ]` |
| The case of S4 is red with the write of Control-Q removed from `TerminalSession.kill` | `trail/phases/phase-1.md`, and the close of `trail/rounds/round-1.md` finding 1 | the same command on a copy with that write removed | does not hold on every machine: red here, on the wait for the stopped session's exit, but the case acts before its state. `apps/desktop/test/pty.test.ts:133` hands Control-S to node-pty, whose write runs later on another thread, and line 135 lets the process print on, with nothing that shows the terminal stopped. With that write 15 ms or 50 ms late, two copies failed at `expect(out).not.toContain("more")`, before the kill was reached, so on no fault of it; a copy with that write 50 ms late and the kill as it is passed under load, though nothing had stopped the terminal when the process printed on |
| The case of S4 is red with the write handed back to `this.proc.write` | `trail/rounds/round-1.md`, the close of finding 1 | the same command on a copy with that break | red on the wait for the exit while the pool is held, with the same reservation as the row above |
| In the case of S4, Control-S lands before the process prints on | `trail/rounds/round-1.md`, *Confirmations* | a probe of the case's steps through `TerminalSession`, reading the output 200 ms later where the write was made late | not shown by the case: 0 of 300 turned with the write as it is, 2 of 20 with it 5 ms late, 12 of 20 at 20 ms, 20 of 20 at 50 ms. With Control-S written by `writeSync` on the session's descriptor, 0 of 100 turned, since the write returns with the terminal stopped |
| The case of an ended session is red with the guard on `destroyed` removed | `trail/rounds/round-1.md`, the close of finding 1 | the same command on a copy with the guard removed | holds: 1 failed, on the file that took the descriptor's number and was no longer empty |
| S1: starts of `/bin/echo`, 8 at once, lose no output under load, where the earlier library lost some | `trail/phases/phase-1.md` | a probe of 400 starts through `TerminalSession`, on each library | holds: 0 of 400 lost, and 11 of 400 with the earlier library |
| S3: the shell's message for a command that does not exist arrives though the thread is held after the start | `trail/phases/phase-1.md` | a probe of `/bin/zsh -l -i -c` with an empty `ZDOTDIR`, the thread held 2.5 s, through `TerminalSession` and not through a `Daemon` | holds: the message and the code 127, and an empty output with the earlier library |
| `/bin/sh` and `/bin/bash` hold their terminal without the patch, and `/bin/zsh` does not | `apps/desktop/test/pty.test.ts:100` | the same probe with each shell on the earlier library | holds: `sh` and `bash` kept their output, `zsh` and `echo` lost it |
| A command that ends by itself under Control-S with output left stays until a key; a program that set `raw -ixany` is not resumed by a kill; one that set nothing is | `docs/architecture.md:53`, `changelog.md` | a probe of the three through `TerminalSession` | holds in all three |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A probe that starts and ends many short commands under load shows how often the output is lost, and names where | the issue's comment of 2026-12-23, `docs/architecture.md:53`, and the probe of S1 above | holds: the loss is counted, and it is named in the daemon's own close of the terminal's other end |
| The pane shows what such a command printed, or `docs/architecture.md` states the limit with its grounds | `patches/node-pty@1.1.0.patch`, the open of `/dev/tty` in `src/unix/spawn-helper.cc`; `docs/architecture.md:53` and `docs/architecture.ko.md:53` | holds: the output arrives, and the rule states where it can still be lost |
| The case reads what the change promises | `apps/desktop/test/pty.test.ts:101` | holds: the case reads the whole output and then the exit code after the thread was held past the 0.6 s |

## Notes

No note.

```aicd
target: 216ca4947 against 8d525a3ee
Verdict: withheld reason: (1) ground (b), the crafter's claim that the case "ends a process whose output a person stopped with Control-S when it is killed" is red without the kill's resume does not hold for a case that acts before its state: `apps/desktop/test/pty.test.ts:133` leaves Control-S to a later write on another thread and `:135` lets the process print on with nothing showing the terminal stopped, so with that write a few milliseconds late the case fails with the code right or passes with nothing stopped; Control-S written within the call, as `writeSync` on the session's descriptor does, closes it. (2) ground (c), `changelog.md:6` speaks of "archiving a pane", and HEAD archives a work item alone (`archiveWorkItem` in `apps/desktop/src/shared/protocol.ts:172`), which ends its panes.
```
