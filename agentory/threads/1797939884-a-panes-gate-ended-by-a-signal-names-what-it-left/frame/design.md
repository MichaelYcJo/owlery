# Design: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

The tree as read at `d64554f9e`. What stands on #1760's work item was read on its branch on 2026-12-22, while its phase 2 was being built.

## Scope

A person or a program can end a pane's `gate` by an interrupt, `SIGTERM` or `SIGHUP` while the check's command runs. The chain command then ends that command, removes the run's folder and ends by the same signal. It names none of the processes the run left, and leaves them running. The work holds that path with real signals (#1774), and then has the path end what the run left and say what became of each process (#1773).

In scope:

1. **Cases that send real signals to the built chain command**, in a new file of the layer `app`, `apps/desktop/test/chain-command-real-signals.test.ts` (H1). They run the `chain.js` of `runAppDist()` for `gate` and for `run`, and send each of the three signals (S1, S2) by the rules of S3. They hold the hand of the signals that `apps/desktop/src/daemon/chain-main.ts` makes to each of the two subcommands. They pin none of the words the command says.
2. **A signal's path ends what the run left**, in `apps/desktop/src/daemon/chain-command-stages.ts`: after the command has ended and before the run's folder is removed, by the rule of #1760's work item, which `apps/desktop/src/daemon/leftover-ends.ts` holds there. It names each process before its `SIGTERM`, and then says what became of each (H2, S4 to S6, S7c). One run's leftovers are read and ended once, whether the run's own end or the signal comes first (S7). An ending of what earlier runs left that has begun when the signal comes goes on to its end and is said too. The ending stands in a file of its own, `apps/desktop/src/daemon/chain-command-run-end.ts`, with the test file `apps/desktop/test/chain-command-run-end.test.ts`. A reading runs `/bin/ps` again, up to three further times, where a signal from outside ended it (`apps/desktop/src/daemon/gate-leftovers.ts`), since a terminal sends its signal to the whole process group.
3. **The path waits for nothing but that ending**: not for the daemon's answer at the end of the turn (S8), and not for a reader of the error output (S9). For the second, `apps/desktop/src/daemon/chain-main.ts` changes: a failed write ends nothing once a signal came, and the standard output is opened before any handler stands, since its first open can wait for ever once its terminal has closed.
4. **The line said at the signal** in `apps/desktop/src/daemon/chain-command-signals.ts` also says that the command ends what the run left, and that an interrupt or `SIGTERM` from then on ends it at once (S10). A `SIGHUP` that follows cuts nothing, whichever signal came first: a terminal that closes over zsh sends it twice, and a person can close the terminal after an interrupt they typed.
5. **The documents**, as `## Rule changes` states, and the comments and docstrings of the source files above that say what a signal does.

Out of scope:

- **What a heavy command left.** The runner reads no processes at any end, by a signal or by itself. #1762 holds that reading.
- **The runner while its command runs.** It keeps an interrupt, sends `SIGTERM` and `SIGHUP` on to the command, and exits with the command's code, so it does not end by the signal then. Its cases in `apps/desktop/test/heavy-run-command.test.ts` stay. S2 sends its signals while the runner waits for its turn, where it ends by the signal, as #1774 asks.
- **The daemon's close.** It sends no further signal and records nothing, as S10 of #1760's frame says. Only the pane's part of that row changes here.
- **What a second interrupt, a second `SIGTERM` or a `SIGKILL` leaves.** Each ends the command at once, as today. The processes and the folder then stay for a later run (#1760, #1759).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A real signal to `gate` | Given the built chain command whose `gate` runs a check's command, when it gets `SIGINT`, `SIGTERM` or `SIGHUP`, then it ends by that signal, the check's command has ended, and the run's folder stands no more. | a case for the three signals, red with the entry's hand to `gate` taken out |
| S2. A real signal to `run` | Given the built chain command whose `run` waits for its turn on the machine, when it gets one of the three, then it ends by that signal, the run's folder stands no more, and the heavy command never ran. | a case for the three signals, red with the entry's hand to `run` taken out |
| S3. A signal that harms nobody | Given a case of *Scope* item 1, then each signal goes through the handle of the child process the case itself started, and never to an id read from a file or a listing, nor to a group. It goes out only once the case has read that the folder stands and that the check's command runs, or that the turn's giver holds the ask. Where the program has ended before the signal, no signal goes out, and the case fails at once with the program's exit and what it printed. At its end, passed or failed, the case ends the program through the same handle where it still runs, the check's command ends by itself once the case's folder is gone, and the case removes the run's folder it named. | the review of the file |
| S4. A leftover at a signal | Given a check's command that left a process in the group of its shell which ignores `SIGTERM`, and a detached `node` that names the run's folder, when `gate` gets one of the signals, then both are ended by the rule of #1760's work item, H2 names each with what became of it before the command ends, and the command ends by the signal. A process that this rule does not let Owlery end keeps running, and H2 says why. | a case with real processes in the file of H1, and a case through the target that stands in for the process |
| S5. Nothing left | Given a run that left nothing, then the machine is read once, no line of H2 is said, and no wait is added. | a case through the same target |
| S6. Not read | Given a reading that fails, then H2 says that the processes were not read and why, and the command ends by the signal. | a case over a given reading |
| S7. A signal while a run's own leftovers are being ended | Given a run whose command ended by itself and whose leftovers Owlery is ending, when the signal comes, then that ending goes on to its end, no second one starts, H2 names each process, and the gate commits nothing. An ending of what earlier runs left that has begun goes on to its end and is said too; one that has not begun does not begin, and nothing is said of them. No second run starts. | cases with a process that ignores `SIGTERM`, for the run's own leftovers and for those of earlier runs, which replace the two *Removes* names |
| S7c. A second signal during the ending | Given an ending under way, when an interrupt or `SIGTERM` that follows the first signal ends the command, then each process Owlery had ended by then has been said: the pane names each one before its `SIGTERM` goes out, or at the first signal where it had gone out by then. When a `SIGHUP` follows instead, whichever signal came first, then nothing is cut: the ending goes on, the folder is removed and the command ends by the first signal. | a case with the built chain command, a process that ends at `SIGTERM` and one that ignores it, and a case with the built chain command that sends a `SIGHUP` after a hang-up and after an interrupt |
| S7b. A signal while the record of a pass is committed | Given a run that passed, left processes and had them ended, when the signal comes while the command commits the run's record, then H2 names each process before the command ends. The path waits for no commit, so they are named also where the commit that names them stands. | a case over the target that sends the signal at the commit |
| S8. A daemon that does not answer | Given a daemon that holds the turn's connection open and answers nothing at the turn's end, when the signal comes, then the path runs to its end all the same. | a case with a turn socket the case serves itself |
| S9. Nobody reads the error output | Given an error output whose reader is gone, when the signal comes, then the leftovers are ended, the folder is removed and the command ends by the signal, also where the command is the own program of a terminal that closed. Before the work it exited with 1 and could leave the folder. | two cases with the built chain command in the file of H1, one of them with a terminal of its own |
| S10. How long a person waits | Given an interrupt, then the first line comes at once and says what goes on and that an interrupt or `SIGTERM` from then on ends the command at once. The wait after the check's command has ended is one reading where nothing was left. Where something was left it is the readings and at most two waits of `GATE_KILL_AFTER_MS`, and it ends as soon as each process has gone. An interrupt or `SIGTERM`, at any point after the first signal, ends the command at once. | a case that pins the line's two facts, and a case with the built chain command that sends an interrupt during the wait |

## User flow

The work changes the flow of a person who interrupts a pane's gate. Today the command ends in a moment, and the person finds later, and by hand, what still runs. After the work they read that an interrupt or `SIGTERM` from then on ends it at once and which processes Owlery asks to end, wait up to about four seconds where a process stays, and read which processes Owlery ended and which still run and why. A person who closes the terminal, also after an interrupt, cuts nothing. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The file `apps/desktop/test/chain-command-real-signals.test.ts`, of the layer `app`. Its cases of S1 and S2 pin none of the words the command says. | Phase 2, which adds its own cases there and cites the file in the `check:` line of `docs/architecture.md` and its Korean edition |
| H2 | Up to three lines on the error output for one ending, after the line said at the signal and before the command ends. Where Owlery sends processes `SIGTERM`, a line before it goes out, or at the signal where it had gone out by then: `Owlery sends SIGTERM to <n> processes the run left: <items>.`, with `process` for one, and with `earlier runs left` for what earlier runs left. Then a line that says what became of each. Where the run left processes: `Once its command had ended, the run left <n> process running: <items>.`, with `processes` for more than one. Where they were not read: `Once its command had ended, the processes the run left were not read: <why>.` Count, items and `<why>` are those of the paragraph of `trail/gate.md`, whose items #1760's frame states in its H3. Where the run left nothing, no such line. Where an ending of what earlier runs left had begun and Owlery sent one of them a signal or the system refused one, a line then gives the words the gate says of earlier runs' leftovers, how many ran and which ended. The refusal that may follow, `The broad gate failed: the chain command got <signal>, which ended the command.`, stays as it is and names no process. | The person, and the session that ran the command |

## What the daemon could do beyond the issue

- **End what a pane's gate left where the chain command could not.** After a second interrupt or `SIGTERM`, or a `SIGKILL`, the daemon sees the turn's connection close with no end. Where the ask carried the run's folder and group, it could end and name what is left at once, and not at a later run. #1762 puts the folder into a heavy command's ask, and the gate's ask belongs with it.
- **Say in the window that a pane's gate was ended by a signal, and what it left.** Today only the pane's own output holds it. #1766's list of leftovers would show what still runs.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: first ends that command's process group, as a stop does, removes the folder, and then ends by the same signal.
  to: first ends that command's process group, as a stop does, then ends what the run left by the rule above and names each such process on its error output with what became of it, or says that they were not read, then removes the folder, and then ends by the same signal. It says at once that it does so and that an interrupt or `SIGTERM` from then on ends it at once, which leaves the folder and the processes not yet ended for a later run. A `SIGHUP` that follows cuts nothing, whichever signal came first: a terminal that closes can send it twice, by its shell and by the system, and a person can close the terminal after an interrupt they typed. It names each process on its error output before it sends it `SIGTERM`, or at the signal where it had sent one by then, so an interrupt or `SIGTERM` that cuts the wait leaves none that Owlery ended unnamed. Where the ending of what the run left, or of what earlier runs left, has begun when the signal comes, it goes on to its end and is said in the same way, and so is one that is over while the run's record is not committed yet. The chain command does all of it where nobody reads its error output any more, and waits for no answer of the daemon.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 먼저 멈춤이 하듯 그 명령의 프로세스 그룹을 끝내고 폴더를 지운 뒤 같은 신호로 끝납니다.
  to: 먼저 멈춤이 하듯 그 명령의 프로세스 그룹을 끝냅니다. 이어서 실행이 남긴 프로세스를 위의 규칙대로 끝내고, 그런 프로세스마다 어떻게 되었는지를 오류 출력에 밝히거나 읽지 못했다고 말합니다. 그런 뒤 폴더를 지우고 같은 신호로 끝납니다. 신호를 받으면 곧바로 그렇게 한다는 것과, 그때부터 인터럽트나 `SIGTERM`을 받으면 바로 끝난다는 것을 말합니다. 그렇게 끝나면 폴더와 아직 끝내지 못한 프로세스는 뒤의 실행에 남습니다. 뒤따라 온 `SIGHUP`은 첫 신호가 무엇이었든 이 일을 끊지 않습니다. 닫히는 터미널은 셸과 시스템이 각각 보내 `SIGHUP`을 두 번 보낼 수 있고, 사람이 인터럽트를 입력한 뒤 터미널을 닫을 수도 있기 때문입니다. 프로세스마다 `SIGTERM`을 보내기 전에 오류 출력에 밝히고, 신호를 받기 전에 이미 보냈으면 신호를 받는 때에 밝힙니다. 그래서 인터럽트나 `SIGTERM`이 기다림을 끊어도 Owlery가 끝낸 프로세스는 모두 밝혀져 있습니다. 신호가 올 때 실행이 남긴 프로세스나 앞선 실행들이 남긴 프로세스를 이미 끝내고 있었으면, 그 일을 마저 하고 같은 방법으로 말합니다. 그 일은 마쳤지만 실행의 기록을 아직 커밋하지 않았을 때도 같은 방법으로 말합니다. 체인 명령은 오류 출력을 읽는 쪽이 사라졌어도 이 일을 모두 하고, 데몬의 답은 기다리지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where Owlery has sent such a process a signal, a daemon that closes before the run is recorded says the same of each in its log, and a pane's chain command that an interrupt, `SIGTERM` or `SIGHUP` ends while it ends those processes or removes the run's folder says it on its error output before it ends, since neither then commits the run's record. Neither sends a process that a run left a further signal then.
  to: Where Owlery has sent such a process a signal, a daemon that closes before the run is recorded says the same of each in its log, since it then commits no record of the run. From then on the daemon sends no signal to a process that a run left.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 프로세스를 끝내거나 실행의 폴더를 지우는 동안 인터럽트, `SIGTERM`, `SIGHUP`으로 끝나는 칸의 체인 명령은 끝나기 전에 오류 출력에 말합니다. 그때는 둘 다 실행의 기록을 커밋하지 않기 때문입니다. 둘 다 그때부터는 실행이 남긴 프로세스에 신호를 더 보내지 않습니다.
  to: 그때는 실행의 기록을 커밋하지 않기 때문입니다. 데몬은 그때부터 실행이 남긴 프로세스에 신호를 더 보내지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: less the processes of a run that still runs and less what the run that just failed left
  to: less each process whose arguments name a path inside the folder of a run that still runs, each process that the maker of such a run started and what descends from either, and less what the run that just failed left
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 아직 도는 실행의 프로세스는 빼고, 방금 실패한 실행이 남긴 것도 빼며, 그것은 앞선 실행의 문장 아래 단락이 밝힙니다.
  to: 아직 도는 실행의 폴더 안 경로를 인자에 밝히는 프로세스, 그런 실행의 폴더를 만든 프로세스가 시작한 프로세스, 그리고 이 둘에서 이어진 프로세스는 뺍니다. 방금 실패한 실행이 남긴 것도 빼며, 그것은 앞선 실행의 문장 아래 단락이 밝힙니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-command-signals.test.ts
  to: apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-real-signals.test.ts apps/desktop/test/chain-command-run-end.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-command-signals.test.ts
  to: apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-real-signals.test.ts apps/desktop/test/chain-command-run-end.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case that a signal which comes while a pane's gate ends its leftovers lets no further signal go to them. #1760's work item adds it, so it stands in the tree once that has merged. | `apps/desktop/test/chain-command-gate-leftovers.test.ts`, the case whose title opens "get no further signal once a signal ends the command while it ends them" | The case of S7, which holds that the ending goes on to its end, and still that the gate commits nothing and refuses with the signal. The same rule for the daemon's close keeps its case in `apps/desktop/test/chain-gate-leftovers.test.ts`. |
| The case that names the processes of earlier runs that Owlery ended where a signal ends the command meanwhile, and that no `SIGKILL` follows for them. #1760's work item added it. | `apps/desktop/test/chain-command-gate-leftovers.test.ts`, the case whose title opens "of earlier runs that Owlery ended are named too where a signal ends the command" | The case of S7 for earlier runs' leftovers, in its place. It reverses the promise that no `SIGKILL` follows: an ending that has begun goes on to its end. It keeps that each is named before the signal is raised. |
| The words of that rule for a pane, in the docstring of `gate` and the comment in its run | `apps/desktop/src/daemon/chain-command-stages.ts#gate`, `apps/desktop/src/daemon/chain-command-stages.ts#gateRun` | *Scope* item 2 replaces the rule. |

Framed 2026-12-22 by framer, before the build.
