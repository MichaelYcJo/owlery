# Design: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

The tree as read at `0aeade92a`.

## Scope

When a run of a check's command ends, Owlery names the processes the run left and ends none of them. When a failed run runs once more because of the machine's load, Owlery also names what earlier runs left, and counts a detached process of a run that still runs among them. The work tells whether a run still runs from the process that made its folder, and ends each process that is shown to come from a run that has ended.

In scope:

1. **Whether the run of a folder still runs** is a new subject, in a module of its own, `apps/desktop/src/daemon/run-makers.ts`, with its cases in `apps/desktop/test/run-makers.test.ts`. It gives H1. The reading of a folder's maker and of whether that maker still runs moves there from `apps/desktop/src/daemon/gate-folders-left.ts`, and the test files that import them follow. `apps/desktop/src/daemon/gate-folder.ts` holds which of its own process's runs have not ended. The removal of left folders goes on taking a check's run's folder alone.
2. **The leftovers of earlier runs** in `apps/desktop/src/daemon/gate-leftovers.ts` leave out each process whose arguments name a path inside the folder of a run that H1 says still runs, each process that the maker of such a run started, and what descends from either (S1 to S3). The maker itself is counted where an ended run left it. Where the names of the runs' folders are not read, the leftovers of earlier runs count as not read.
3. **The documents name both folders** (#1781), as `## Rule changes` states.
4. **The suite's own programs that wait with no bound** end once their case's folder is gone, or at a bound of time where they have no folder: those in `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-handover-cut.test.ts`, `apps/desktop/test/gh-stand-in.test.ts`, `apps/desktop/test/settle-dialog.test.ts` and `apps/desktop/test/fixtures/checks-wait/gh.mjs`.
5. **Ending a leftover** is a new subject, in a module of its own, `apps/desktop/src/daemon/leftover-ends.ts`, with its cases in `apps/desktop/test/leftover-ends.test.ts`. It decides which leftover may be ended, reads the machine again, sends the signals and says what became of each (H2).
6. **At the end of each run of a check** the daemon's chain (`apps/desktop/src/daemon/daemon-gate.ts`) and a pane's `gate` (`apps/desktop/src/daemon/chain-command-stages.ts`) end what that run left, before the run's folder is removed, and the record or the failure says so by H3 (S4 to S8, S10, S11).
7. **Before a second run for the load asks for its turn** the same two end what earlier runs left, and the sentences of the run again say so by H4 (S9).
8. **The inspector's reading** of the paragraph, in `apps/desktop/role-bundle/agents/inspector.md`, says that the paragraph names what became of each process. The paragraph stays a row and no reason. The case of `apps/desktop/test/role-bundle-review.test.ts` that pins the sentence follows.
9. **Comments and docstrings** that say Owlery ends none of these processes, or that the parent alone tells an earlier run's leftover, in `gate-leftovers.ts`, `daemon-gate.ts`, `chain-command-stages.ts`, `gate-folders-left.ts` and `daemon.ts` of `apps/desktop/src/daemon/`, say what the code then does.

Out of scope:

- **An earlier or a detached leftover whose origin nothing shows.** It is named and keeps running, as the owner's answer on #1761 asks for a process whose run cannot be told. The macOS programs `/bin/sh`, `/usr/bin/perl` and the like are such where they stood outside the group of the run's shell, since macOS shows no environment of theirs (`frame/grounding.md` *Facts*).
- **Ending a heavy command's leftovers at that command's own end.** The runner reads no processes today. #1762 holds the reading at a turn's end. Such a leftover is met here by item 7.
- **The folder a `SIGKILL` leaves** (#1759), which is what keeps today's measured leftovers of this repository's suite alive. It builds on H1.
- **What a pane's gate ended by a signal says** (#1773) and the case that sends a real signal (#1774). The signal's path reads and says what it does today, and S10 states what it does to an ending under way.
- **The window.** No view changes. #1766 holds the list of leftovers in the Machine dialog.

#1801 costs nothing here and is fixed by item 6: the second reading leaves out a process that has gone, which is what the `(bash)` of that case was (`frame/grounding.md` *Facts*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A run beside | Given a run that still runs and a process it detached, whose parent is process 1 and whose arguments name a path inside its folder, when another run runs once more for the load, then no sentence counts that process or what descends from it, and nothing signals it. | a case with a real run and a real detached process |
| S2. A run that ended | Given such a process of a run whose maker has ended, or of an earlier run of the daemon that reads, which still runs itself, then the sentence counts it and what descends from it. | cases of both, with real processes |
| S3. A run that cannot be told | Given a folder whose name holds no maker, as an older build wrote it, or whose maker's id another process holds while the folder is gone, then a process with parent 1 that names a path in it is counted, as today, and is never signalled. | cases of the module |
| S4. A leftover of this run | Given a run whose command ended, however it ended, and left a process in the group of its shell, or one in a group of its own that names the run's folder and whose environment H2 reads as the run's, then Owlery ends it and what descends from it. The record of a passed run and the failure of a failed one name it as ended. A pane's `gate` that runs once more says what it ended after the first run before the second one asks for its turn. | cases with real processes, for a pass, a failure and a run at its time limit |
| S5. A person's process | Given a process that only names the run's folder in its arguments, such as an editor or a `tail` a person or a session opened on it, then it keeps running and is named with `not ended:` and why, whatever its parent and its terminal are. | a case with a real process started beside the run |
| S6. A process that stays | Given a leftover that ignores `SIGTERM`, then it gets `SIGKILL` after the wait, and the record says so. One that is there after a second wait is named as not ended. | a case with a process that ignores the signal, and one with a stand-in for the signals |
| S7. A process that changed | Given a leftover that ended, or whose id another process holds, or whose run's state is another one at the reading before a signal, then no signal is sent. One that has gone before Owlery signalled it is not named (#1801). The same holds before `SIGKILL`. | cases over given readings |
| S8. A failure of the ending | Given a second reading that fails, or a signal the system refuses, then the process is named as not ended with why. No failure of the ending changes whether the run passed. | cases over given readings and signals |
| S9. The load of earlier runs | Given leftovers of an ended run at a first run that failed under load, then those H2 shows to be that run's are ended before the second run asks for its turn. The three sentences of the run again carry one text that names them, with the count and the cores as they were read before. | a case in the daemon's chain and one in a pane, with a real spinning process |
| S10. A stop, a close and a signal | Given a stop at a request while Owlery ends what a run left, then the ending finishes, and the stage fails as a stop then does today, with what was ended. Given the daemon's close or a signal to a pane's `gate`, then no further signal goes to a leftover. What Owlery had ended by then is said all the same, of this run and of earlier ones: a daemon that closes writes it to its log, since it stores nothing more of the chain, and a pane's `gate` writes it to its error output before it ends by the signal. Where no signal had gone out by then, neither says anything of them. A signal that comes while a pane's `gate` commits the record of a pass is left to #1773. What was not ended stays for a later run to name. | cases of the stop and of the close |
| S11. Nothing left | Given a run that left nothing, then the machine is read once, as today, no wait is added and no paragraph is written. | a case that counts the readings |
| S12. Two at once | Given two runs that end the same leftover, then neither fails, and each names it as ended where its own signal went out. | a case over given signals |
| S14. A leftover that runs a check itself | Given a leftover of an ended run, shown by H2 to come from it, that is the maker of a run that still runs, or from which that maker or a process of that run descends, then it keeps running, at a run's end and before a second run alike. At a run's end it is named with why. Before a second run it is counted, and H4 gives no why. | cases over given readings, and one with a real process whose id a standing run's folder holds |
| S15. The reader is itself a leftover | Given a daemon or a pane's `gate` that a check's command of an earlier, ended run started, when it ends earlier runs' leftovers before a second run, then it signals neither itself, nor a process it descends from, nor what descends from it. | cases over given readings |
| S13. An older build and an older record | Given a record with a paragraph of an older build, or one of this build read by an older one, then each reads it as prose, as today. | a case of the record's reader over H3 |

## User flow

The work changes the flow of a person who reads that a run left processes. Today they find each by its id and end it by hand. After the work they read which Owlery ended and which still run and why, and act on those alone. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The state of a run, from its folder's path. The name is `owlery-gate-` or `owlery-heavy-`, the maker's id in decimal digits with no leading zero, a hyphen, and more. **Runs**: the id is this process's own and it holds the run as not ended, or another process holds the id and the folder stands. **Ended**: no process holds the id (a signal 0 answers `ESRCH`), or the id is this process's own and it holds no such run. **Untold**: the name holds no id, or another process holds the id and the folder is gone (`ENOENT`). Any other answer of the system reads as a maker that runs, or as a folder that stands. A run of this process has ended once its command has. | Phases 2 and 3, and the build of #1759 |
| H2 | What may be ended: a process that is named as a leftover and has not exited, whose run H1 reads as ended or is the run whose command has just ended, and that one of three things shows to come from that run. It stands in the group the command's shell led, and no process holds the group's id as its own. Or its environment, as `/bin/ps` prints it after the arguments, gives `TMPDIR` as the folder's `tmp` or a path inside it, or gives `OWLERY_GATE_NOTES` as the folder's `notes.md`. Or it descends from such a process, and is then named as a leftover with it. The group counts for the run that just ended alone. A process whose arguments or whose environment, by the same two variables, name a path in the folder of a run that runs is never ended, nor what descends from it. Nor is the maker of a run that runs, whose id that run's folder holds in its name, nor any process that this maker or a process of that run descends from, nor what descends from this maker. Where the reading of the makers fails, or holds a live run's folder and not its maker, nothing is signalled. Before a second run, a leftover that names the folders of several runs is ended only where each of them has ended or it descends from one that may be ended, and nothing is signalled that the first reading did not name. Nor, before a second run, the process that reads, nor what it descends from, nor what descends from it. A variable that stands twice in an environment, once with another value, shows no origin. No signal goes to an id below 2. The arguments, the parent, the terminal and the start show no origin. All of it is read again directly before each signal. `SIGTERM` goes to the process by its id, never to a group. `SIGKILL` goes after a wait of `GATE_KILL_AFTER_MS` to the same process, told by its id and its start, and only where it was sent `SIGTERM` and is not one of those never ended at that reading. Its origin is not asked again there, since a process shown by its descent loses its parent to the first signal. A second such wait follows. | Phase 3 |
| H3 | The item of a leftover in the paragraph and the clause: `` `<command>` (pid <id>, running for <age>, <cpu> of CPU, <end>) ``. `<end>` is `ended by Owlery`, `ended by Owlery with SIGKILL` or `not ended: <why>`. `<why>` is one of `nothing shows that the run started it`, `it belongs to a run that still runs`, `a run that still runs stands on it`, `the processes were not read again`, `the system refused the signal`, `it still ran after SIGKILL` and `it still ran after Owlery's signal, as Owlery itself ended`. After the ten that are named, the count of the rest is followed by ` (Owlery ended pid <id>)` or ` (Owlery ended pids <ids>)`, with every id it ended among the rest. The words around the items stay, so the paragraph opens `Once its command had ended`. | The person, the inspector, and the build of #1773 |
| H4 | The words on earlier runs' leftovers, after the parenthesis of the ids, inside the same sentence: `, which Owlery ended` where the one process was ended; `, of which Owlery ended <n> (<pid or pids> <ids>)` where one or more of several were, with every id; then `, and <pid or pids> <ids> did not end` for each one a signal was sent to or refused for. Where none was signalled, the words stay as they are today. | The person and the inspector |

## What the daemon could do beyond the issue

- **Show a process's origin where macOS hides its environment.** The daemon reads a run's processes every five seconds for its memory. A list of the descendants it saw, by id and start, would show the origin of a detached `/bin/sh` too. No issue holds it. It is worth building only where records of this work show leftovers named `nothing shows that the run started it`.
- **End a heavy command's leftovers at its turn's end**, with this module, once #1762 gives the daemon the folder there.
- **List the leftovers with a press that ends one.** #1766 holds it, and H2 is the answer it stands on.
- **Say which command leaves processes run after run.** The daemon sees every run's record, so it could name the command to the repository's owner. No issue holds it.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: each process whose parent is process 1 and whose arguments name a path inside a run's folder, and each process that descends from one, less what the run that just failed left, which the paragraph below the earlier run's sentence names.
  to: each process whose parent is process 1 and whose arguments name a path inside a run's folder, a check's run's folder `owlery-gate-` or the folder `owlery-heavy-` the runner makes for a heavy command, and each process that descends from one, less the processes of a run that still runs and less what the run that just failed left, which the paragraph below the earlier run's sentence names. Whether a run still runs is told by the id of its maker in the folder's name and not by the process's parent, since a process that a live run detached has process 1 for its parent too: a run has ended where no process holds that id, and a daemon or a chain command knows which of its own runs have ended. Where the name holds no id, or another process holds the id and the folder is gone, the run cannot be told, and its process is named.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 부모가 프로세스 1이고 인자가 어떤 실행의 폴더 안의 경로를 밝히는 프로세스, 그리고 그런 프로세스에서 이어진 프로세스가 그것입니다. 방금 실패한 실행이 남긴 것은 빼며, 그것은 앞선 실행의 문장 아래 단락이 밝힙니다.
  to: 부모가 프로세스 1이고 인자가 어떤 실행의 폴더, 곧 검사의 실행 폴더 `owlery-gate-`나 실행기가 무거운 명령마다 만드는 폴더 `owlery-heavy-` 안의 경로를 밝히는 프로세스, 그리고 그런 프로세스에서 이어진 프로세스가 그것입니다. 아직 도는 실행의 프로세스는 빼고, 방금 실패한 실행이 남긴 것도 빼며, 그것은 앞선 실행의 문장 아래 단락이 밝힙니다. 실행이 아직 도는지는 프로세스의 부모가 아니라 폴더 이름에 든, 폴더를 만든 프로세스의 id로 가립니다. 도는 실행이 떼어 낸 프로세스도 부모가 프로세스 1이기 때문입니다. 그 id를 가진 프로세스가 없으면 실행은 끝난 것이고, 데몬과 체인 명령은 자기 실행 가운데 무엇이 끝났는지 스스로 압니다. 이름에 id가 없거나, 다른 프로세스가 그 id를 가졌는데 폴더가 없으면 실행을 가릴 수 없고, 그 프로세스는 밝힙니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Owlery reads the machine's processes once and lists each process the run left:
  to: Owlery reads the machine's processes and lists each process the run left:
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: Owlery는 폴더를 지우기 전에 컴퓨터의 프로세스를 한 번 읽고, 그 실행이 남긴 프로세스를 하나하나 적습니다.
  to: Owlery는 폴더를 지우기 전에 컴퓨터의 프로세스를 읽고, 그 실행이 남긴 프로세스를 하나하나 적습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Owlery ends none of them.
  to: Owlery ends each of them that is shown to come from the run, and leaves every other running and says why. A process is shown to come from the run where it stands in the group the command's shell led, where its environment holds the folder Owlery gave the run in `TMPDIR` or `OWLERY_GATE_NOTES`, or where it descends from such a process. A path in its arguments shows nothing of who started it, since an editor or a `tail` that a person opened on the run's folder names the same path. macOS shows no environment of its own programs, such as `/bin/sh`, so one of those outside the group is named and left. Owlery reads the processes again directly before each signal, and sends one only to a process that this reading still shows to be the same: `SIGTERM` by its id, and `SIGKILL` two seconds later where it still runs. In any doubt it sends none. It ends no process that a run that still runs needs, whatever shows where the process comes from: a process of that run, the process that made that run's folder, a process that either of them descends from, or one that descends from either. A leftover can be one, as a daemon that a check's command started and that runs a check itself. Owlery reads which runs' folders stand for this, since a run has a folder before a process names it, and where it cannot read them it sends no signal. The paragraph or the sentence says of each process that Owlery ended it, or that it was not ended and why, and a process that ended by itself before a signal is not named. Where Owlery has sent such a process a signal, a daemon that closes before the run is recorded says the same of each in its log, and a pane's chain command that an interrupt, `SIGTERM` or `SIGHUP` ends while it ends those processes or removes the run's folder says it on its error output before it ends, since neither then commits the run's record. Neither sends a process that a run left a further signal then. In a pane, what a run that runs once more left is said before the second run asks for its turn. The owner set on 2026-12-22 that Owlery ends only a process of a run that has ended, never one of a run that still runs, one a person started or one whose run cannot be told, and that it records each one it ended (issue #1761).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: Owlery는 그 가운데 어느 것도 끝내지 않습니다.
  to: Owlery는 그 가운데 그 실행에서 나왔다고 드러난 프로세스를 끝내고, 나머지는 돌게 두고 그 까닭을 말합니다. 명령의 셸이 이끈 그룹에 있거나, Owlery가 실행에 준 폴더가 환경 변수 `TMPDIR`나 `OWLERY_GATE_NOTES`에 들어 있거나, 그런 프로세스에서 이어진 프로세스가 그 실행에서 나왔다고 드러난 것입니다. 인자에 든 경로로는 누가 시작했는지 알 수 없습니다. 사람이 실행의 폴더를 연 편집기나 `tail`도 같은 경로를 밝히기 때문입니다. macOS는 `/bin/sh` 같은 자기 프로그램의 환경 변수를 보여 주지 않으므로, 그룹 밖에 있는 그런 프로세스는 밝히기만 하고 둡니다. Owlery는 신호마다 바로 앞에서 프로세스를 다시 읽고, 그 읽기에서도 같은 프로세스로 드러난 것에만 신호를 보냅니다. 먼저 그 id로 `SIGTERM`을 보내고, 2초 뒤에도 돌면 `SIGKILL`을 보냅니다. 조금이라도 의심스러우면 보내지 않습니다. 아직 도는 실행에 필요한 프로세스는 어디서 나왔다고 드러나든 끝내지 않습니다. 그 실행의 프로세스, 그 실행의 폴더를 만든 프로세스, 이 둘 가운데 하나가 이어져 나온 프로세스, 이 둘 가운데 하나에서 이어진 프로세스가 그것입니다. 검사의 명령이 시작해 두고 스스로 검사를 돌리는 데몬처럼, 남은 프로세스가 그런 프로세스일 수 있습니다. 실행의 폴더는 그것을 밝히는 프로세스보다 먼저 생기므로 Owlery는 이를 위해 어떤 실행의 폴더가 있는지 읽고, 읽지 못하면 신호를 보내지 않습니다. 단락이나 문장은 프로세스마다 Owlery가 끝냈는지, 끝내지 않았으면 왜인지를 말하고, 신호 전에 스스로 끝난 프로세스는 밝히지 않습니다. Owlery가 그런 프로세스에 이미 신호를 보냈으면, 실행을 기록하기 전에 닫히는 데몬은 프로세스마다 같은 것을 로그에 말합니다. 그 프로세스를 끝내거나 실행의 폴더를 지우는 동안 인터럽트, `SIGTERM`, `SIGHUP`으로 끝나는 칸의 체인 명령은 끝나기 전에 오류 출력에 말합니다. 그때는 둘 다 실행의 기록을 커밋하지 않기 때문입니다. 둘 다 그때부터는 실행이 남긴 프로세스에 신호를 더 보내지 않습니다. 칸에서는 한 번 더 도는 실행이 남긴 것을 두 번째 실행이 차례를 청하기 전에 말합니다. 소유자는 2026-12-22에 Owlery가 끝난 실행의 프로세스만 끝내고, 아직 도는 실행의 것, 사람이 시작한 것, 실행을 가릴 수 없는 것은 끝내지 않으며, 끝낸 것을 하나하나 기록한다고 정했습니다(이슈 #1761).
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and the ids of the five that used the most, or says that none ran, or that they were not read.
  to: and the ids of the five that used the most, or says that none ran, or that they were not read. Before the second run asks for its turn, Owlery ends each of those processes whose run has ended and whose environment shows that it comes from that run, with what descends from it, as it ends what a run left, and the sentence names the id of each one it ended. It sends no signal to itself, to a process it descends from or to one that descends from it, since a check's command of an earlier run can have started the daemon or the chain command that reads.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 하나도 돌지 않았으면 그렇다고 말하고, 읽지 못했으면 읽지 못했다고 말합니다.
  to: 하나도 돌지 않았으면 그렇다고 말하고, 읽지 못했으면 읽지 못했다고 말합니다. 두 번째 실행이 차례를 청하기 전에, Owlery는 그 가운데 실행이 끝났고 환경 변수로 그 실행에서 나왔다고 드러난 프로세스와 거기서 이어진 프로세스를, 실행이 남긴 것을 끝낼 때와 같은 방법으로 끝내고, 문장은 끝낸 프로세스의 id를 하나하나 밝힙니다. 자기 자신과 자기가 이어져 나온 프로세스, 자기에게서 이어진 프로세스에는 신호를 보내지 않습니다. 앞선 실행에서 검사의 명령이, 지금 읽고 있는 데몬이나 체인 명령을 시작했을 수 있기 때문입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts
  to: apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/run-makers.test.ts apps/desktop/test/gate-leftovers.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts
  to: apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/run-makers.test.ts apps/desktop/test/gate-leftovers.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
  to: apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts apps/desktop/test/leftover-ends.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
  to: apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts apps/desktop/test/leftover-ends.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that Owlery ends no process a run left | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and its Korean twin | The owner's answer on #1761 replaces it, as `## Rule changes` states. |
| The reading of a folder's maker, at its old place | `apps/desktop/src/daemon/gate-folders-left.ts#makerOf` | `apps/desktop/src/daemon/run-makers.ts` |
| The test of whether a maker has gone, at its old place | `apps/desktop/src/daemon/gate-folders-left.ts#makerGone` | `apps/desktop/src/daemon/run-makers.ts` |

Framed 2026-12-22 by framer, before the build.
