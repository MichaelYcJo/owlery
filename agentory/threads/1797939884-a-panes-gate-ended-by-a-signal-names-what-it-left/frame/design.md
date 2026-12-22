# Design: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

The tree as read at `d64554f9e`. What stands on #1760's work item was read on its branch on 2026-12-22, while its phase 2 was being built.

## Scope

A person or a program can end a pane's `gate` by an interrupt, `SIGTERM` or `SIGHUP` while the check's command runs. The chain command then ends that command, removes the run's folder and ends by the same signal. It names none of the processes the run left, and leaves them running. The work holds that path with real signals (#1774), and then has the path end what the run left and say what became of each process (#1773).

In scope:

1. **Cases that send real signals to the built chain command**, in a new file of the layer `app`, `apps/desktop/test/chain-command-real-signals.test.ts` (H1). They run the `chain.js` of `runAppDist()` for `gate` and for `run`, and send each of the three signals (S1, S2) by the rules of S3. They hold the hand of the signals that `apps/desktop/src/daemon/chain-main.ts` makes to each of the two subcommands. They pin none of the words the command says.
2. **A signal's path ends what the run left**, in `apps/desktop/src/daemon/chain-command-stages.ts`: after the command has ended and before the run's folder is removed, by the rule of #1760's work item, which `apps/desktop/src/daemon/leftover-ends.ts` holds there. It then says H2 (S4 to S6). One run's leftovers are read and ended once, whether the run's own end or the signal comes first (S7).
3. **The path waits for nothing but that ending**: not for the daemon's answer at the end of the turn (S8), and not for a reader of the error output (S9). For the second, `apps/desktop/src/daemon/chain-main.ts` changes.
4. **The line said at the signal** in `apps/desktop/src/daemon/chain-command-signals.ts` also says that the command ends what the run left, and that a second signal ends it at once (S10).
5. **The documents**, as `## Rule changes` states, and the comments and docstrings of the three source files above that say what a signal does.

Out of scope:

- **What a heavy command left.** The runner reads no processes at any end, by a signal or by itself. #1762 holds that reading.
- **The runner while its command runs.** It keeps an interrupt, sends `SIGTERM` and `SIGHUP` on to the command, and exits with the command's code, so it does not end by the signal then. Its cases in `apps/desktop/test/heavy-run-command.test.ts` stay. S2 sends its signals while the runner waits for its turn, where it ends by the signal, as #1774 asks.
- **The daemon's close.** It sends no further signal and records nothing, as S10 of #1760's frame says. Only the pane's part of that row changes here.
- **A second signal and `SIGKILL`.** Either ends the command at once, as today. The processes and the folder then stay for a later run (#1760, #1759).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A real signal to `gate` | Given the built chain command whose `gate` runs a check's command, when it gets `SIGINT`, `SIGTERM` or `SIGHUP`, then it ends by that signal, the check's command has ended, and the run's folder stands no more. | a case for the three signals, red with the entry's hand to `gate` taken out |
| S2. A real signal to `run` | Given the built chain command whose `run` waits for its turn on the machine, when it gets one of the three, then it ends by that signal, the run's folder stands no more, and the heavy command never ran. | a case for the three signals, red with the entry's hand to `run` taken out |
| S3. A signal that harms nobody | Given a case of *Scope* item 1, then each signal goes through the handle of the child process the case itself started, and never to an id read from a file or a listing, nor to a group. It goes out only once the case has read that the folder stands and that the check's command runs, or that the turn's giver holds the ask. Where the program has ended before the signal, no signal goes out, and the case fails at once with the program's exit and what it printed. At its end, passed or failed, the case ends the program through the same handle where it still runs, the check's command ends by itself once the case's folder is gone, and the case removes the run's folder it named. | the review of the file |
| S4. A leftover at a signal | Given a check's command that left a process in the group of its shell which ignores `SIGTERM`, and a detached `node` that names the run's folder, when `gate` gets one of the signals, then both are ended by the rule of #1760's work item, H2 names each with what became of it before the command ends, and the command ends by the signal. A process that this rule does not let Owlery end keeps running, and H2 says why. | a case with real processes in the file of H1, and a case through the target that stands in for the process |
| S5. Nothing left | Given a run that left nothing, then the machine is read once, no line of H2 is said, and no wait is added. | a case through the same target |
| S6. Not read | Given a reading that fails, then H2 says that the processes were not read and why, and the command ends by the signal. | a case over a given reading |
| S7. A signal while a run's own leftovers are being ended | Given a run whose command ended by itself and whose leftovers Owlery is ending, when the signal comes, then that ending goes on to its end, no second one starts, H2 names each process, and the gate commits nothing. | a case with a process that ignores `SIGTERM`, which replaces the one *Removes* names |
| S7c. A second signal during the ending | Given an ending under way that has already ended a process, when a second signal ends the command, then each process Owlery had ended by then has been said: the pane says each one as it is ended, or at the first signal, before the wait and not only after it. | a case with the built chain command, a process that ends at `SIGTERM` and one that ignores it |
| S7b. A signal while the record of a pass is committed | Given a run that passed, left processes and had them ended, when the signal comes while the command commits the run's record, then H2 names each process before the command ends, unless the commit that names them stands. | a case over the target that sends the signal at the commit |
| S8. A daemon that does not answer | Given a daemon that holds the turn's connection open and answers nothing at the turn's end, when the signal comes, then the path runs to its end all the same. | a case with a turn socket the case serves itself |
| S9. Nobody reads the error output | Given an error output whose reader is gone, when the signal comes, then the leftovers are ended, the folder is removed and the command ends by the signal. Today it exits with 1 and can leave the folder. | a case with the built chain command in the file of H1 |
| S10. How long a person waits | Given an interrupt, then the first line comes at once and says what goes on and that a second signal ends the command at once. The wait after the check's command has ended is one reading where nothing was left. Where something was left it is the readings and at most two waits of `GATE_KILL_AFTER_MS`, and it ends as soon as each process has gone. A second signal, at any point after the first, ends the command at once. | a case that pins the line's two facts, and a case with the built chain command that sends a second signal during the wait |

## User flow

The work changes the flow of a person who interrupts a pane's gate. Today the command ends in a moment, and the person finds later, and by hand, what still runs. After the work they read that a second signal ends it at once, wait up to about four seconds where a process stays, and read which processes Owlery ended and which still run and why. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The file `apps/desktop/test/chain-command-real-signals.test.ts`, of the layer `app`. Its cases of S1 and S2 pin none of the words the command says. | Phase 2, which adds its own cases there and cites the file in the `check:` line of `docs/architecture.md` and its Korean edition |
| H2 | One line on the error output, after the line said at the signal and before the command ends. Where the run left processes: `Once its command had ended, the run left <n> process running: <items>.`, with `processes` for more than one. Where they were not read: `Once its command had ended, the processes the run left were not read: <why>.` Count, items and `<why>` are those of the paragraph of `trail/gate.md`, whose items #1760's frame states in its H3. Where the run left nothing, no such line. The refusal that may follow, `The broad gate failed: the chain command got <signal>, which ended the command.`, stays as it is and names no process. | The person, and the session that ran the command |

## What the daemon could do beyond the issue

- **End what a pane's gate left where the chain command could not.** After a second signal or a `SIGKILL`, the daemon sees the turn's connection close with no end. Where the ask carried the run's folder and group, it could end and name what is left at once, and not at a later run. #1762 puts the folder into a heavy command's ask, and the gate's ask belongs with it.
- **Say in the window that a pane's gate was ended by a signal, and what it left.** Today only the pane's own output holds it. #1766's list of leftovers would show what still runs.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: first ends that command's process group, as a stop does, removes the folder, and then ends by the same signal.
  to: first ends that command's process group, as a stop does, then ends what the run left by the rule above and names each such process on its error output with what became of it, or says that they were not read, then removes the folder, and then ends by the same signal. It says at once that it does so and that a second signal ends it at once, which leaves the folder and the processes not yet ended for a later run. It does all of it where nobody reads its error output any more, and waits for no answer of the daemon.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 먼저 멈춤이 하듯 그 명령의 프로세스 그룹을 끝내고 폴더를 지운 뒤 같은 신호로 끝납니다.
  to: 먼저 멈춤이 하듯 그 명령의 프로세스 그룹을 끝냅니다. 이어서 실행이 남긴 프로세스를 위의 규칙대로 끝내고, 그런 프로세스마다 어떻게 되었는지를 오류 출력에 밝히거나 읽지 못했다고 말합니다. 그런 뒤 폴더를 지우고 같은 신호로 끝납니다. 신호를 받으면 곧바로 그렇게 한다는 것과, 신호를 한 번 더 받으면 바로 끝난다는 것을 말합니다. 두 번째 신호로 끝나면 폴더와 아직 끝내지 못한 프로세스는 뒤의 실행에 남습니다. 오류 출력을 읽는 쪽이 사라졌어도 이 일을 모두 하고, 데몬의 답은 기다리지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-command-signals.test.ts
  to: apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-real-signals.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-command-signals.test.ts
  to: apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-real-signals.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case that a signal which comes while a pane's gate ends its leftovers lets no further signal go to them. #1760's work item adds it, so it stands in the tree once that has merged. | `apps/desktop/test/chain-command-gate-leftovers.test.ts`, the case whose title opens "get no further signal once a signal ends the command while it ends them" | The case of S7, which holds that the ending goes on to its end, and still that the gate commits nothing and refuses with the signal. The same rule for the daemon's close keeps its case in `apps/desktop/test/chain-gate-leftovers.test.ts`. |
| The words of that rule for a pane, in the docstring of `gate` and the comment in its run | `apps/desktop/src/daemon/chain-command-stages.ts#gate`, `apps/desktop/src/daemon/chain-command-stages.ts#gateRun` | *Scope* item 2 replaces the rule. |

Framed 2026-12-22 by framer, before the build.
