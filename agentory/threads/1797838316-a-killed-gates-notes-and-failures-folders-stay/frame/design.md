# Design: #615 a killed gate's notes and failures folders stay

## Grounding

The tree as read at `0f12e4ff3`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Its paragraph on the broad gate states the run's folder: its place under `/tmp`, its name, the two variables, and that "A folder stays only where the process that made it ended before the removal did." This work changes the name and that sentence (*Rule changes*), so H1 and H2 are rules and not only code. |
| `docs/architecture.md` *Overall layout* | Each subject of the code stands in a module of its own, the daemon's root does no subject's work, and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines. This places the removal of earlier runs' folders and the chain command's end at a signal in modules of their own (*Scope* items 2 and 4). |
| `docs/testing.md` *The runs of a work item* | Names the runs a phase takes: the typecheck once, and the launcher's run of the test files it changed, with the readers of its change left to the broad gate. *Phases* cites it. |
| `CLAUDE.md` *Framing and research* | Asks for *What the daemon could do beyond the issue*, and asks that what produces the symptom is named before its fix is framed. The rows on #1628 and on what produces the symptom below answer it. |

There is no `docs/README.md`. The index of the policy documents is `CLAUDE.md` *Where the other rules stand*, which gives `docs/architecture.md` for the gate's run and `docs/testing.md` for the suite's runs. read.

**What #1628 left in the tree.** executed: `gh pr view 1628` printed `MERGED 2026-12-19T15:38:58Z`, and `git for-each-ref --contains 99dfb3b62`, the commit #1628 merged as, listed `origin/main` and `origin/release/next`. read: #1628 gives each run of a check's command a folder of its own, made by `apps/desktop/src/daemon/gate-folder.ts` under `/tmp` as `owlery-gate-` and the characters `mkdtemp` adds. The notes file is `notes.md` of that folder, and the command's `TMPDIR` is its folder `tmp`. `scripts/gate-course.mjs` makes the broad gate's failures folder with `mkdtemp` under Node's temporary folder, which is that `TMPDIR`. So under every gate Owlery's code starts, the notes folder and the failures folder no longer stand on their own in the person's temporary folder: both stand inside the run's folder. What a killed process leaves is now the run's folder itself. #1628's own frame says so: its *Scope* puts "Removing a run's folder that a killed daemon or a killed chain command left" out as this issue's, and its scenario S8 states that such a folder stays under `/private/tmp` (`git show 99dfb3b62:agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/frame/design.md`). So #1628 moved the symptom and did not remove it, and this work is a build.

**What produces the symptom.** read: a run's folder has one remover, the `finally` of the process that made it. The daemon's chain (`apps/desktop/src/daemon/daemon-gate.ts`, its gate's run) and the chain command's `gate` (`apps/desktop/src/daemon/chain-command-stages.ts`, its gate's run) each make the folder and remove it in a `finally` once the command has ended. Three ends skip that `finally`:

- A process ended by `SIGKILL` runs no code. The daemon is such a process where it is killed.
- The chain command's entry, `apps/desktop/src/daemon/chain-main.ts`, sets no handler for any signal, so an interrupt, `SIGTERM` or `SIGHUP` ends it by the system's default action, which runs no `finally`. `apps/desktop/src/daemon/main.ts` sets handlers for `SIGTERM` and `SIGINT` in the daemon; the chain command has none.
- The daemon's close starts the removal once the command has ended and does not wait for it (`daemon-gate.ts`, the comment of its gate's run), so a daemon whose process exits first leaves what the removal had not reached.

Nothing else removes such a folder. This stands in the repository, and the issue asks to change exactly it: a handler in the chain command, and a removal by the next gate or the daemon's start. So the frame frames that change as the issue asks.

**How many such folders stand now.** executed, on the owner's Mac on 2026-12-21: `ls -ld /tmp/owlery-gate-*` matched none. `ls -d "$TMPDIR"owlery-gate-*` listed three entries in the person's temporary folder: `owlery-gate-notes-NTFu6e`, an empty notes folder of a build before #1628, and `owlery-gate-case-P0jdLk` and `owlery-gate-case-wCWFye`, the cases' own folders of `apps/desktop/test/chain-gate.test.ts`. All three are dated 2026-12-16. No `owlery-gate-failures-*` stood there. So the work removes a leftover the code can make, of which none stands on this Mac today. The same listing counted 7,156 entries in the person's temporary folder, among them 694 `owlery-work-items-*`, 192 `owlery-suite-git-*` and 74 `owlery-world-*`, which the suite's own cases and runs made; *What the daemon could do beyond the issue* item 2 holds them.

**The failures folder outside Owlery's gates.** read: `scripts/gate-course.mjs` removes its failures folder in a `finally`. While it runs a command it keeps an interrupt, `SIGTERM` and `SIGHUP` and sends the last two on to the command, and `scripts/gate.mjs` ends by that signal once the `finally` has run. So outside a gate Owlery's code starts, as under the plugin's `agentic gate` or a person's own `node scripts/gate.mjs`, only `SIGKILL` leaves that folder, in that session's temporary folder. Inside a gate Owlery's code starts, a `SIGKILL` of `scripts/gate.mjs`, which the stop of `apps/desktop/src/daemon/gate.ts` sends to the group after its wait, leaves it inside the run's folder, which the run's maker removes. *Scope* puts the first case out.

**How the chain command is ended in a pane.** executed: in this framer's session, a Node script that set handlers for `SIGTERM`, `SIGINT` and `SIGHUP` and logged them, run by Claude Code's Bash tool with a timeout of 4 s, was moved to the background at the timeout and logged "ended by itself" after 30 s: the harness's timeout sent it no signal. Which signal Claude Code sends a command at a session's end, and which one a closed pane sends, no probe in this environment can trigger. The plan does not turn on it: the handler takes each of the three signals a process can catch, and the removal by the next run or the daemon's start takes the one it cannot.

**A process's id tells whether its maker runs.** executed: `node <scratch>/test_tmp_alive.mjs <scratch>` under Node 26.13.1, where `<scratch>` is this framer's scratch folder, printed `own runs; pid 1 EPERM; an ended child ESRCH`. So `process.kill(<pid>, 0)` returns for a process that runs, throws `ESRCH` for an id no process holds, and throws `EPERM` for another user's process. The same probe made a folder with `mkdtemp` under the prefix `owlery-gate-<its pid>-`, and the name came out as `owlery-gate-50163-kCpph4`.

**A run's folder may wait without a bound before its run starts.** read: the comment of the daemon's gate's run in `apps/desktop/src/daemon/daemon-gate.ts` states that the folder is made before the run asks for its turn on the machine, and that a second run for load waits until no other heavy command runs. The chain command makes its folder once its turn has come (`chain-command-stages.ts`, the comment of `gate`). So a folder's age does not tell a waiting run from a leftover.

**Folders that share the prefix and are no run's folder.** executed: `git grep -n -e "owlery-gate" -e "gate-folder" 0f12e4ff3 -- . ':(exclude)agentory/threads/'`, run from the repository's top, printed lines in `apps/desktop/test/chain-gate.test.ts`, `daemon-gate.test.ts`, `gate.test.ts` and `gate-folder.test.ts` that make folders named `owlery-gate-case-`, `owlery-gate-` and `owlery-gate-folder-case-` under Node's temporary folder, and the line of `scripts/gate-course.mjs` that makes `owlery-gate-failures-`. A build of releases 0.12.0 to 0.15.0 names its run's folder `owlery-gate-` and six characters. None of these names holds the id of the process that made the folder. H2 leaves each of them.

**The other places that state the run's folder.** executed: the same `git grep` printed, beside the lines above, the comments that cite `gate-folder.ts` in `chain-command-here.ts`, `chain-command-stages.ts`, `daemon-gate.ts`, `daemon.ts`, `gate-failure-stages.ts`, `gate.ts`, `inspection-records.ts` and `stage-records.ts` under `apps/desktop/src/daemon/`, and in `scripts/gate-record.mjs`. Of those, the comments of the two gates' runs in `chain-command-stages.ts` and `daemon-gate.ts`, and the two comments on `gateFolderParent` in `chain-command-here.ts` and `daemon.ts`, state what this work changes (*Scope* item 6). The others cite the notes file or the variable's name, which this work leaves as they stand. The search also printed the cases that match the folder's name: the pattern of a run's `TMPDIR` in `apps/desktop/test/left-child.ts`, the name and the error messages `gate-folder.test.ts` asserts, and the error messages `chain-command-stages.test.ts` and `chain-gate.test.ts` assert, each spelt `owlery-gate-XXXXXX` (*Scope* item 6). And it printed the paragraph of `docs/architecture.md` and of its Korean edition (*Rule changes*). The search found these present lines, so it can fail.

**The bound on a file's size.** read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1,000. executed: `wc -l` gave 76 lines for `apps/desktop/src/daemon/gate-folder.ts`, 636 for `chain-command-stages.ts`, 269 for `chain-command-here.ts`, 38 for `chain-main.ts`, 533 for `daemon.ts`, 543 for `daemon-gate.ts`, 92 for `apps/desktop/test/gate-folder.test.ts`, 775 for `apps/desktop/test/chain-gate.test.ts` and 976 for `apps/desktop/test/chain-command-stages.test.ts`. The last stands 24 lines under the limit, so the new cases of the chain command's gate do not fit there (`frame/plan.md` *Alternatives considered*, the row on the test files).

**macOS's limit on a socket's path.** read: #1628's frame measured that `nc` reaches a Unix socket by a full path of 103 bytes and fails at 104, and that the longest such path a case reaches under a run's `TMPDIR` comes to 62 bytes there (`git show 99dfb3b62:agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/frame/design.md` *Grounding*). The limit stands outside the repository, in macOS's `nc`. H1 adds the maker's id and a hyphen to the name, so at an id of five digits that path comes to 68 bytes, under the limit. The largest process id macOS gives was not read: `unverified`, and the builder answers it on the machine.

## Scope

In:

1. The run's folder is named for the process that made it, as H1 states. `apps/desktop/src/daemon/gate-folder.ts` makes it so for both makers, the daemon's chain and the chain command's `gate`.
2. A new module, `apps/desktop/src/daemon/gate-folders-left.ts`, answers for the folders earlier runs left: which entries of a parent are a run's folder whose maker no longer runs, and their removal, as H2 states (S1 to S7, S11).
3. The daemon's start, and each making of a run's folder by the daemon's chain and by the chain command's `gate`, begin that removal over the parent the run's folder is made in, as H2 states. The daemon's root only calls it, as *Overall layout* asks.
4. A new module, `apps/desktop/src/daemon/chain-command-signals.ts`, answers for the chain command's end at a signal: while a run of `gate` holds a folder, an interrupt, `SIGTERM` or `SIGHUP` sent to the chain command ends the command's process group, removes the folder, and then ends the chain command by the same signal (S8, S9). The entry `apps/desktop/src/daemon/chain-main.ts` sets the process's handlers, and `gate` hands what a signal ends through the command's context (`frame/plan.md` *Alternatives considered*, the row on where the handlers are set).
5. The two sentences of `docs/architecture.md`, and the two of its Korean edition, that *Rule changes* names.
6. The places *Grounding* names as stating what this work changes: the comments of the two gates' runs and on `gateFolderParent`, and the cases that match the folder's name, which now match H1's name.

Out:

- Ending or listing the processes a leftover folder's run left. #602 lists them, and #447 holds every stage's leftovers. The removal of H2 removes the folder and signals no process.
- A folder an older build made: a run's folder of releases 0.12.0 to 0.15.0, and the notes folders of builds before #1628 in the person's temporary folder. Neither names its maker, so no read tells a live run's folder from a leftover (S6; `frame/plan.md` *Alternatives considered*, the row on older builds' folders).
- The failures folder that `scripts/gate.mjs` leaves where a `SIGKILL` ends it outside a gate Owlery's code starts. Under Owlery's gates it stands inside the run's folder, which this work removes. Outside them only that signal leaves it, none stood on the owner's Mac, and Owlery's code starts no such run (*Grounding*).
- The folders the suite's cases and the launcher's runs leave in the person's temporary folder. #1620 gives each run of the launcher a folder of its own (*What the daemon could do beyond the issue* item 2).
- The daemon's close, which goes on not waiting for a removal: the next start removes what it left (S3).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A killed daemon's folder | Given a folder in the parent named as H1 states for a process id no process holds, holding a file in its `tmp`. When the daemon starts, then the folder no longer stands, and the daemon answers its clients without waiting for the removal | A case of the daemon's start with a parent of the case's own; the run on the real path of `frame/plan.md` *Phases* |
| S2 The next run's folder | Given the same folder. When the daemon's chain, or the chain command's `gate`, makes a run's folder in that parent, then the leftover no longer stands once the removal has ended, and the run's own folder stands and is handed to its command as before | A case of each maker with a parent of the case's own |
| S3 A daemon that closed first | Given a daemon whose close ended a gate and whose process exited before the removal ended. When the next daemon starts, then what was left of that run's folder no longer stands | Covered by S1, since the folder names the ended daemon's id |
| S4 A live maker's folder | Given a folder named for a process that runs: the daemon's own, a chain command's that runs a gate, or another user's process, whose check the system answers `EPERM`. When the removal runs, then the folder stands with all it holds | A case with a folder named for the case's own process, one named for a process the case started and keeps running, and one named for process 1 |
| S5 Runs at once | Two removals over one parent at once, such as the daemon's and a chain command's, or a removal beside a run's own removal of its folder: each folder that goes goes once, an entry another removal took first is no failure, and no run's start waits for or fails on a removal | A case that starts two removals over one parent together |
| S6 Older builds and other names | An entry of the parent whose name is not H1's stands after every removal: `owlery-gate-` and six characters from a build of 0.12.0 to 0.15.0, `owlery-gate-case-` and its characters, and `owlery-gate-failures-` and its characters. So does an entry named as H1 states that is a file or a link and not a folder | A case with one entry of each kind |
| S7 A removal that fails | Where the parent cannot be read, or a folder cannot be removed, the failure is logged with the path. The daemon's start, the run's start and the run's result stand as they would without it, and what the removal did not reach goes at a later removal | A case with a parent that is a file, and one with a folder the user cannot remove |
| S8 A chain command ended by a signal | Given a pane's chain command whose `gate` runs a check's command. When the chain command gets an interrupt, `SIGTERM` or `SIGHUP`, then it ends the command's process group as a stop does (`gate.ts`: `SIGTERM`, then `SIGKILL` after the wait), removes the run's folder, commits nothing, writes no record, and ends by that same signal | A case that drives the context's signal through the `gate` subcommand; the run on the real path of `frame/plan.md` *Phases* |
| S9 A signal outside a gate's run | Where the chain command gets one of those signals while no run of `gate` holds a folder, as while it waits for its turn, it ends by the system's default action as it does today | A case of the context's signal with no run holding a folder |
| S10 `SIGKILL` | A chain command or a daemon ended by `SIGKILL` leaves the run's folder, and S1 or S2 removes it at the daemon's next start or at the next run's folder in that parent | Covered by S1 and S2, since a `SIGKILL` runs no code a case can drive |
| S11 A removal is named | Each folder H2 removes gives one line, in the daemon's log where the daemon removed it and on the chain command's error output where the chain command did, naming the folder's path and the id of the process that made it. A folder H2 leaves gives no line | The cases of S1 and S2 read the line; the case of S4 reads that no line names the folder left |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The run's folder's name.** Each run of a check's command gets a folder made with `mkdtemp` in the parent, `/tmp` unless a caller names another, as `owlery-gate-<pid>-` followed by the characters `mkdtemp` adds. `<pid>` is the process id of the process that made the folder, the daemon or the chain command, in decimal digits with no leading zero. Its real path, which Owlery hands on, is `/private/tmp/owlery-gate-<pid>-<characters>` on macOS. A reader that tells a run's folder from other entries matches the prefix `owlery-gate-` as before. A reader that wants the maker reads the digits between that prefix and the next hyphen, and never a count of the characters after that hyphen. The folder's mode, what it holds, the two variables and the removal at the run's end stay as #1628 made them | The removal of H2; #602, #603 and #1620, which read the folder in a leftover's arguments; a person who reads the machine's processes; `apps/desktop/test/left-child.ts` |
| H2 | **The removal of folders earlier runs left.** It reads the entries directly in one parent, follows no link, and removes, with all it holds, each folder whose name is H1's and whose `<pid>` no process holds, which `process.kill(<pid>, 0)` answers with `ESRCH`. It leaves each folder whose `<pid>` a process holds or whose check gives anything else, each entry whose name is not H1's, and each entry that is not a folder. It runs at the daemon's start, and at each making of a run's folder by the daemon's chain or by the chain command's `gate`, over the parent that run's folder is made in. It logs one line for each folder it removed, naming the folder's path and the maker's id, where the maker logs a failed removal: the daemon's log for the daemon, the chain command's error output for the chain command (S11). It runs off the daemon's event loop, nothing waits for it, and a failure is logged and changes nothing else, as S5 and S7 state | The daemon's start and both makers; a person who reads the daemon's log or the chain command's output, and #602 and #603, which learn there that a killed run's folder was removed and may meet a leftover process whose arguments still name it |

## What the daemon could do beyond the issue

1. **Name each folder it removed.** One line for each folder H2 removes, with the maker's id, names a killed run the next time the daemon starts or a run's folder is made. It is cheap and inside this issue's scope, and *Scope* takes it as H2's line and S11. The folder's size stays out (`frame/plan.md` *Alternatives considered*, the row on the folder's size).
2. **The suite's own leftovers.** On 2026-12-21 the person's temporary folder held 7,156 entries, 694 of them `owlery-work-items-*`, 192 `owlery-suite-git-*` and 74 `owlery-world-*`, which the suite's cases and runs outside a gate made (*Grounding*). Once #1620 gives each run of the launcher a folder of its own, H1's name and H2's removal could carry over to those folders, so a killed launcher's run is removed by the next run as a killed gate's is. This falls outside this issue, which asks for the gate's folders, and fits #1620.
3. **A leftover's maker from its arguments.** With H1, the path in a leftover process's arguments names the process that made its run's folder. #602 and #603 could then tell from the arguments alone whether the run that left a process still runs, and name a process whose run's maker has ended as a leftover. This falls outside this issue and fits #602 and #603.
4. **The cases that leak their own folder.** Two `owlery-gate-case-*` folders of `apps/desktop/test/chain-gate.test.ts` stand in the person's temporary folder from 2026-12-16 (*Grounding*), so a case there does not always remove its folder. The daemon could name, at the end of each run of the suite it gives a turn to, the case folders that run left. This falls outside this issue.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: under `/tmp` as `owlery-gate-` followed by characters the system picks, readable by the person alone.
  to: under `/tmp` as `owlery-gate-`, the id of the process that made it, a hyphen and characters the system picks, readable by the person alone.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A folder stays only where the process that made it ended before the removal did.
  to: Where the process that made a folder ended before the removal did, the folder stays until the daemon starts or the next run's folder is made in the same place. Each of those removes every such folder whose maker no longer runs, and leaves a folder whose maker runs and each folder whose name names no maker. A chain command that an interrupt, `SIGTERM` or `SIGHUP` ends while its gate's command runs first ends that command's process group, as a stop does, removes the folder, and then ends by the same signal.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이름은 `owlery-gate-` 뒤에 시스템이 고른 글자가 붙고, 그 사람만 읽을 수 있습니다.
  to: 이름은 `owlery-gate-` 뒤에 폴더를 만든 프로세스의 id, 하이픈, 시스템이 고른 글자가 차례로 붙고, 그 사람만 읽을 수 있습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 폴더를 만든 프로세스가 지우기를 마치기 전에 끝났을 때만 폴더가 남습니다.
  to: 폴더를 만든 프로세스가 지우기를 마치기 전에 끝났으면, 그 폴더는 데몬이 시작하거나 같은 곳에 다음 실행의 폴더가 만들어질 때까지 남습니다. 그 둘은 각각 만든 프로세스가 더는 돌지 않는 그런 폴더를 모두 지우고, 만든 프로세스가 도는 폴더와 이름에 만든 프로세스가 없는 폴더는 남겨 둡니다. 체인 명령이 게이트의 명령을 돌리는 동안 인터럽트, `SIGTERM`, `SIGHUP`으로 끝나면, 먼저 멈춤이 하듯 그 명령의 프로세스 그룹을 끝내고 폴더를 지운 뒤 같은 신호로 끝납니다.

## Removes

- nothing
  why: the work adds a removal of earlier runs' folders and an end at a signal, and takes no code, rule, case or file out of the tree; the sentence of `docs/architecture.md` it rewrites is a `change` of *Rule changes*.

Framed 2026-12-21 by framer, before the build.
