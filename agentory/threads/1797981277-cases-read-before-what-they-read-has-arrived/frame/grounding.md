# Grounding: cases that read before what they read has arrived

In the commands below, `<frame>` is the framer's scratch directory, which holds a clone of the branch at the commit read, and the probes there are not in the tree.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | A case waits on a state it can read, and a fixed wait is wrong for such a state: *Scope* items 1 and 2. A case that holds its own thread is the rule's gap, filled by *Rule changes* of `frame/design.md` |
| `docs/testing.md` *The layers* | A case that starts a pty stands in the layer `pty`, and a behaviour is tested once at the lightest layer that shows it. *Scope* item 3 needs a pty and no daemon, so it stands beside the terminal's other cases |
| `docs/testing.md` *The layers*, the rule on a class of the suite's cases | The class is listed by a search at the commit read: the rows on the replays and on `existsSync` below |
| `docs/roadmap.md` *Releases and the tracker*, the rule on a case that fails under load | The load is not the cause until a run shows it, so the rows below name what is late and not the load |
| `CLAUDE.md` *Work items across sessions and machines*, the rule on a unit that grows | #1479 is cut out |

## Facts

On #1155:

- **The case never waits for the line.** The first case of `apps/desktop/test/daemon-work-items-archive-panes.test.ts` starts a pane that prints and sleeps, works in git, and asks for the archive. The other cases of the file that need a printed line attach a client and wait for it.
- **The time between the pane's start and the archive is about 100 ms, and nothing else orders the two.** executed: a probe of the case's own steps on a real daemon and a real pane, `node scripts/test-in-electron.mjs test/test_tmp_archive.test.ts` in `<frame>/clone/apps/desktop`. In six runs the archive was asked for 100 to 116 ms after the pane's start, the line was printed 6 to 8 ms after it, and each replay held the line.
- **A pane that prints after that time gives the failure of the issue.** executed: the same probe with `sleep 1` before the print, which holds the window open. In three runs of three the replay was `\r\n[process exited with code 0]\r\n`, the text of every report on the issue, and the process had not printed: the mark it writes after its print did not stand.
- **The product loses no output of a process that has printed.** executed: `<frame>/clone/apps/desktop/test_tmp_pty2.cjs`, under Electron's Node, on node-pty as the repository patches it. Each process prints about 700 characters and then marks a file, so a pane with no output is told as one killed before it printed or one whose output was lost.

  | How the process ended | Processes | Output whole | Killed before it printed | Printed and lost |
  |---|---|---|---|---|
  | killed at a random moment under 100 ms, the event loop free | 200 | 180 | 20 | 0 |
  | killed, the event loop held at random for up to 350 ms | 96 | 96 | 0 | 0 |
  | by itself, the loop free | 200 | 200 | 0 | 0 |
  | by itself, the loop held at random for up to 350 ms | 96 | 96 | 0 | 0 |

- **Output nobody had read at the kill arrives before the exit.** executed: `<frame>/clone/apps/desktop/test_tmp_pty.cjs`, with the loop held for 150 ms before the kill and for 300 ms more after it. Ten of ten were whole, after a hangup and after a SIGKILL.
- **The one way found to lose it is a reader that stops reading for more than 200 ms after the process has ended.** node-pty closes the terminal 200 ms after the end where the terminal has not closed by itself. executed: the same script, with the reader paused for 500 ms, lost five of five. No file under `apps/desktop/src/daemon` pauses a terminal's reader: executed, `grep -rn "\.pause()" src/daemon/*.ts` printed nothing.
- **The daemon keeps output before it reports an end.** `apps/desktop/src/daemon/daemon-panes.ts` appends each piece to the kept output and then sends it, and prints the exit line from the terminal's exit, which node-pty reports after the terminal has closed. An archive only signals the process, and drops no kept output.
- **The case of *Scope* item 3 can fail.** executed: `<frame>/clone/apps/desktop/test_tmp_destroy.cjs` ended processes whose output was unread. With node-pty's `kill`, five of five were whole. With its `destroy`, five of five were empty.
- **What makes the pane late in a gate was not measured in a gate.** What produces the failure is the missing order, which the probe with the held print shows. The change does not stand on what delays the shell's start.
- **One other case has the cause.** A pane's kept output reaches a case only through the message `replay`. executed: `git grep -l '"replay"' -- apps/desktop/test` lists the files, and each case there that reads a line from a replay was read. Only the case of *Scope* item 2 reads a line it did not wait for: its pane prints `second` 0.3 s after `first`, and the case waits 500 ms.
- **The wait of 150 ms in that file's next case stays.** Its assertion, that each line comes once, holds wherever the wait falls. It is read with #1479.

On #1277:

- **Both stand-in editors write their note whole.** `apps/desktop/test/diff-view.test.ts` and `apps/desktop/test/files-view.test.ts` write aside and rename. executed: `git log -S` on the comment that says so prints `581a65dd1` of 2026-12-19, pull request #1599, which is later than the failures on the issue.
- **No other wait on a file's existence reads a file half written.** executed: `git grep -n existsSync -- apps/desktop/test`, kept to the lines that hold `until` or `within`, prints 88 lines, and a search of the waits written over several lines gave five more. Each falls in one of these kinds: the file is a mark the case does not read; its writer renames it into place, as the stand-ins' ports, the daemon's `daemon.json` and the theme's file are; the wait itself reads until the text is whole; or the case's own process writes it in one synchronous call, as the ledger's line is.

On #1757:

- **The child ended because the run's folder was removed before the child had opened its script there.** At `d82f36d48`, the commit of the failed job, the stand-in of `apps/desktop/test/left-child.ts` wrote the script into the run's folder, started the child and ended at once. The chain then removed that folder, as it does after each run, and `/bin/sh` found no script.
- **A probe with that order held gives the failure.** executed: `node test_tmp_left.cjs` in `<frame>/clone/apps/desktop`, with the stand-in's earlier script. Where the folder went after the child had started its script, the child lived. Where it went first, the child ended with code 127 and `No such file or directory`.
- **Pull request #1776 removed the cause.** Its commit `a53717871`, of 2026-12-21 and later than the failed job, has the stand-in wait until the child has read its script and said so.
- **The chain ended no child it should leave.** The stand-in starts its child in a process group of its own, so an end of the run's group does not reach it. The gate at the commit read names such a child in its record as not ended, and the case asserts that sentence.
- **The count on the hosted runner stands at two jobs in a row.** executed: `gh api` on the jobs and the logs of each attempt. The file passed its 39 tests in job 156812336136 of run 50811916012, which failed a case of `daemon-resume.test.ts` and so breaks the count. It then passed in job 156826482431 of that run's second attempt and in job 157540767798 of run 51026821812, both jobs that passed whole.

On #1479:

- **270 fixed waits stand in 95 files.** executed: `git grep -n "await pause(" -- apps/desktop/test`, counted by line and by file.

On what a check of the tree holds:

- **No file of the work comes near the limit of lines.** `scripts/file-sizes.mjs` holds a file to 1,000 lines. executed: `wc -l` gives 283 for `daemon-work-items-archive-panes.test.ts` and 222 for `daemon-panes-sessions.test.ts`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A change of the daemon: the archive waits for the pane's output to drain before it ends the process | A process that has not printed yet still prints nothing, so the case still fails | The product loses no printed output, so there is nothing to drain |
| A longer time before the archive, a retry of the case or a rerun of the file | A shell that starts later than the new time fails the case again | It answers the symptom. The missing order produces it |
| The archive's case drops its assertion on the replay | A daemon that loses the kept output at an archive passes | The case would no longer hold what its title says |
| The case of *Scope* item 2 waits longer than 500 ms | As above, and every run pays the longer time | The line's print is a state a case can be told of |
| The second client of that case attaches again until its replay holds `second` | A line printed after the client connected passes as one it missed | The case would no longer show that the output was missed |
| No case for unread output at the kill, since the probe answered it | A later node-pty or a changed kill loses output, and a loaded gate reports it as #1155 again | The probe is not in the tree and holds nothing after today |
| #1479 as later phases of this work | Its phases are judged again at each merge of a work item that touches a test file, and hold back the change #1155's gates wait for | The finished part should merge first |
| #1479's waits taken by their reasons' words, as the issue's sample does | An arrival whose reason reads as an absence stays | The issue asks that each wait be judged against what its case asserts |
