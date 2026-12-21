# Design: a broad gate's record names the processes its run left (#602)

## Grounding

The tree as read at `0f12e4ff3`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Its paragraph on the gate's run states the run's folder, the notes above the run block, and that a process the run left is found by that folder in its arguments. This work adds what Owlery does with such a process once the command has ended (*Rule changes*), so H1 to H3 are rules and not only code. |
| `docs/aicd.md` *The inspection and its check* | States which text above a run block the inspector's prompt names and which of it gives a `withheld` reason. The paragraph of H2 is new text above the block, so the rule names it (*Rule changes*, *Scope* item 5). |
| `docs/architecture.md` *Overall layout* | A subject of the code stands in a module of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes the limit of `scripts/file-sizes.mjs`. This places the leftovers in a module of their own (*Scope* item 1). |
| `docs/testing.md` *The runs of a work item* | Names the runs a phase takes: the typecheck and the launcher's narrow run of the test files that read the change. A role session's sandbox reads no other process, so there the files of the layers `daemon`, `pty` and `app` that a phase owes go to the broad gate. *Phases* cites it. |
| `CLAUDE.md` *Framing and research* | Asks for *What the daemon could do beyond the issue*, and asks what produces a symptom before its fix is framed. The row **What produces the symptom** below answers it. |

**What produces the symptom.** read: the symptom #602 and #491 report is that processes a gate's run left spun for 16 and 19 hours before a person found them by hand. Two things produce it. The first is each case's own code that starts a process and does not end it: #491 fixed the stand-in for `gh`, and #1603 fixed the test filter (`gh issue view 491` and `gh issue view 1303`, read 2026-12-21). A case that leaks in the future is not known before it runs, so no change of the tree removes that producer whole. The second is that the gate's code reads nothing of the machine once the command has ended: `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts` go from the command's end to the record and the folder's removal, and no step between them reads a process. The issue asks to change exactly the second, so the frame changes it as the issue asks. Ending such a process is no part of the request (*Scope*, Out).

**How the command is started.** read: `apps/desktop/src/daemon/gate.ts` starts every check's command as `/bin/sh -c <command>` with `detached: true`, so the shell leads a process group of its own whose id is the shell's id, which the start hands back. The command's end settles once the shell has exited and its streams have closed, or 300 ms after the exit where a process the command started holds the streams. A stop signals the group, and signals nothing once the shell has exited. Both runners make the run's folder before the command starts and remove it in a `finally` after the command's end (`apps/desktop/src/daemon/gate-folder.ts`, made by #1628, read with `git show 99dfb3b62`).

**Which processes can be read, and how.** executed, in this framer's session on macOS, outside the sandbox: a `/bin/sleep` and a `/bin/sh` started with `TMPDIR` set showed no environment under `ps -E -ww -o command= -p <pid>`, and a Node 26.13.1 process started the same way showed its `TMPDIR`. So `ps` reads the environment of some processes and not of `/bin/sh` or `/bin/sleep`, and the leftovers #491 and release 0.11.0 named were `/bin/sh` scripts. executed: a probe, `<scratch>/test_tmp_leftovers.mjs`, started `/bin/sh -c` detached as `gate.ts` does, with a command that left `sleep 15` in the background and a `/bin/sh <folder>/tmp/left.sh` in a session of its own, and read `/bin/ps -axww -o pid=,ppid=,pgid=,stat=,etime=,time=,command=` 200 ms after the shell's exit. The `sleep` stood in the shell's group with parent 1 and named no folder. The script stood in a group of its own, and its arguments named the folder. Each of the two readings found the process the other missed. `<scratch>` is this framer's scratch folder. read: `apps/desktop/src/daemon/ready-setup-run.ts` and `apps/desktop/src/daemon/heavy-runs.ts` already read `/bin/ps -axo` for groups and parents.

**The daemon's own processes stand in neither reading.** read: the gate's shell is started detached, so no process the daemon starts outside the command joins its group. The daemon hands the run's folder to the command in its environment alone, and the command's line is the `config.json` key's, so no process names the folder in its arguments unless a program of the run wrote it there.

**What reads the gate's record.** read:

- `apps/desktop/src/daemon/inspection-records.ts` builds the record's new text, reads it back through `apps/desktop/src/daemon/record-blocks.ts`, and throws where the reader refuses a line. That reader refuses a prose line that opens with `<!--`, a fence left open, and a run of backticks whose fence it cannot place. So a process's arguments copied as they stand could fail a run that passed.
- The same file counts any text between the newest block of a check and the block above it, the file's heading aside, as that run's notes, and the inspection's prompt then names the inspector's paragraph that opens **A note above a run block of `trail/gate.md` is read against the diff.** (`apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/chain/prompts.ts`). Text below the newest block would be counted as the next run's notes once that run appends its block.
- `scripts/gate-record.mjs` reads as the gate's own line each line outside a fence that opens `The gate at ` and matches its form.
- `pr-check/skills/code-review/scripts/chain_check.py` reads fields only inside `aicd` blocks and reads every other line as prose. `pr-check/lib/fields.py` refuses a line of a block that is no field of its kind, and a connected repository's workflow fetches that folder from Owlery's repository.

**What the window draws of a failed gate.** read: the stage's `failure` string is drawn as a sentence by `apps/desktop/src/renderer/view/approval-line.ts` and `apps/desktop/src/renderer/view/facts.ts`. executed: `git grep -n -E "stage\.failure|\.failure ===|failure !== null &&|failure\.(slice|split|replace)" -- apps/desktop/src` at `0f12e4ff3` printed no comparison of a gate's failure by its words: the comparisons it printed are with `DAEMON_ENDED`. read: after a gate that passed, `apps/desktop/src/daemon/daemon-chain-run.ts` runs the next step, whose stage writes the chain's sentence.

**The bound on a file's size.** read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1,000. executed: `wc -l` gave 543 for `apps/desktop/src/daemon/daemon-gate.ts`, 636 for `apps/desktop/src/daemon/chain-command-stages.ts`, 775 for `apps/desktop/test/chain-gate.test.ts` and 976 for `apps/desktop/test/chain-command-stages.test.ts`.

**The cases that leave a child.** read: `apps/desktop/test/left-child.ts` (#1628) gives a check's command that leaves a detached `/bin/sh` script under the run's `TMPDIR`, which waits while the case's folder stands. The cases of `apps/desktop/test/chain-gate.test.ts` and `apps/desktop/test/chain-command-stages.test.ts` that run it pass with that child alive.

**No path the screenshots read changes.** read: the `screenshots` entry of `Check inputs` in `agentory/config.json` names `apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts` among its paths, and *Scope* changes none of the paths it names.

## Scope

In:

1. A new module, `apps/desktop/src/daemon/gate-leftovers.ts`, answers for the processes one run of a check's command left: it reads the machine's processes once, decides which of them are the run's leftovers as H1 states, and words them as H2 and H3 state.
2. The daemon's chain (`apps/desktop/src/daemon/daemon-gate.ts`) lists each run's leftovers once its command has ended and before the run's folder is removed. A run that passed writes H2 into its record, and a run that failed carries H3 in its failure (S1 to S8).
3. The chain command's `gate` in a pane (`apps/desktop/src/daemon/chain-command-stages.ts`) does the same for each run it starts (S9).
4. The gate record's writer, `apps/desktop/src/daemon/stage-records.ts` with `apps/desktop/src/daemon/inspection-records.ts`, places the paragraph of H2 where H2 states, and reads the record back as it does today.
5. The inspector reads the paragraph of H2 as a row and no reason. The paragraph that opens **A note above a run block of `trail/gate.md` is read against the diff.** of `apps/desktop/role-bundle/agents/inspector.md`, and the line of the inspection's prompt in `apps/desktop/src/daemon/chain/prompts.ts` that lists the kinds of text above a block, name it (S10).
6. The operations of *Rule changes*, on `docs/architecture.md`, `docs/aicd.md` and their Korean editions.
7. The comments that state what a run does at its end, or what stands above a run block, in the files of items 2 to 5.

Out:

- Ending a leftover. The issue asks the record and the sentence to name them, and a signal the daemon sends to a process it judged to be a run's is a new act on the person's machine (*What the daemon could do beyond the issue* item 1, and #447).
- Counting the files and bytes a run left in its folder, which the issue's comment of 2026-12-19 proposes. A clean run of this repository's gate may leave files there, and no run measured how many, so the paragraph could stand above every run block (*What the daemon could do beyond the issue* item 2).
- The load such leftovers make when the daemon holds or reruns a gate for load. That is #603, which reads this work's module.
- The processes of runs outside a gate, such as a crafter's narrow run, and of other stages: #1620 and #447.
- The failure record and the crafter's pass on a failure. The pass fixes the failure the run's output shows, and a process left after the command's end did not make that failure. The stage's failure names the leftovers (H3).
- The chain's sentence after a gate that passed. The next stage writes it at once (*Grounding*), so the record names the leftovers there.
- The command of `Tests reading paths`, which `gate.ts` also starts. It is a listing and no check, and it writes no record.
- A run the daemon's close ended. It writes no record and no sentence today, and it lists nothing.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A pass that left a process | Given a broad gate whose command leaves a detached `/bin/sh` script under its `TMPDIR` and exits with 0. When the daemon's chain runs the gate, then the committed `trail/gate.md` holds, directly above the run block, the paragraph of H2 naming that script's process by its id, with its command line, its age and its CPU time, and the stage passes | A case of the daemon's chain that runs the command `apps/desktop/test/left-child.ts` gives, reading the record committed at the head |
| S2 A process left in the group | A command that leaves a background process in its shell's group, which names no folder, has that process named as in S1 | A case of the daemon's chain whose command leaves a background `sleep`, or a case of the module given a listing of processes |
| S3 A failure that left a process | A command that leaves a process and exits with another code fails its stage with the run's failure followed by the clause of H3. Where the chain stops on that failure, the chain's sentence holds the clause too | A case of the daemon's chain reading the stage's failure and the stopped chain's sentence |
| S4 Nothing left | A run whose command leaves no process writes no paragraph and no clause: its record and its sentences read as they do today | The existing cases of `apps/desktop/test/chain-gate.test.ts` that compare a record whole |
| S5 Arguments no reader can refuse | A leftover whose arguments hold a backtick, a run of three backticks, a line break, a tab or `<!--` is named by a command text that holds none of the first four, and the record's reader reads the record with no refusal, so the run still passes | A case of the module, and a case of the daemon's chain whose leftover is started with such arguments |
| S6 Many leftovers | A run that left more than ten processes names the first ten and the count of the rest | A case of the module given a listing of processes |
| S7 Two runs at once, and a run again | Two work items' gates that run at once each name only the processes of their own group or folder, and a folder whose name begins with this run's folder's name is no folder of this run. Where a first run that failed under load runs again and passes, the record names the first run's leftovers in the earlier run's paragraph of H2, and the second run's in its own | A case of the module given a listing of processes; a case of the daemon's chain that reruns a gate for load |
| S8 Processes that cannot be read | Where `ps` does not start, exits with another code or prints nothing that reads, the record or the failure says that the processes the run left were not read and why, as H2 and H3 state, and the stage's result stands as it would have | A case of the module given a reading that fails |
| S9 A pane's chain command | The chain command's `gate` names its runs' leftovers as S1, S3, S7 and S8 state, in the record it commits and in the refusal it prints | A case that runs the chain command's `gate` subcommand in the case's own process |
| S10 The inspector's reading | Where the newest run's text above its block holds the paragraph of H2, the inspection's prompt names the inspector's paragraph on notes, and that paragraph says the processes' paragraph names no file the gate passed over and is a row and no reason | A case of the role bundle's texts reading `apps/desktop/role-bundle/agents/inspector.md`, and a case of the prompts |
| S11 An older build | A record this build wrote, read by a build before this work, reads the paragraph as prose: its reader refuses nothing, and `scripts/gate-record.mjs` reads no gate line in it. A record an older build wrote holds no such paragraph and reads as before | read: this work changes neither reader, and the case of S5 holds the record's reader |
| S12 A killed runner | Where the daemon or the chain command is killed after the command's end and before the record is committed, nothing of the listing is written | read: the listing reaches nothing but the record and the stage's failure, which a killed process does not write |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **What a run's leftovers are.** Once a run's command has ended, as `gate.ts` settles the command's end, and before the run's folder is removed, Owlery reads the machine's processes once with `/bin/ps`. A run's leftover is each process of that reading that has not exited, a process in the state `Z` having exited, and that either stands in the process group the command's shell led, or holds in its arguments the run's folder, by its real path or by that path with its leading `/private` taken off, followed by `/` or by the argument's end. A run whose command did not start lists nothing. Each leftover is named by its process id, its command line as `ps` prints it, and its age and its CPU time as `ps` prints `etime` and `time`, in the order of the reading | #603, which names the load of such processes; Phase 2, which calls the module for the pane's runs |
| H2 | **The paragraph in `trail/gate.md`.** A run that passed and left a process carries one paragraph, one line long, between the notes its command left and its run block, below every other text Owlery writes there. It reads `Once its command had ended, the run below left <n> process running: <items>.`, with `processes` where `<n>` is more than 1. `<items>` names at most ten leftovers in the order of H1, separated by `; `, each as `` `<command>` (pid <pid>, running for <etime>, <time> of CPU)``, followed by `; and <m> more` where more stand. `<command>` is the command line with the home folder of the process that writes the record, with any `/` at its end taken off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, then each backtick replaced by `'` and each control character replaced by a space, cut to its first 200 characters with `…` after a cut, so no record names a person's home folder. Where a first run that failed under load ran again and the second passed, the first run's leftovers stand in a paragraph of the same form that opens `Once its command had ended, the earlier run left`, directly below the earlier run's sentence. Where the reading failed, the paragraph reads `Once its command had ended, the processes the run below left were not read: <why>.`, with `the earlier run` in place of `the run below` for a first run. A run that read its processes and left none writes no paragraph. No line of the paragraph opens `The gate at ` or `The run at`, and the record's reader reads it as prose | The inspector, by its paragraph on notes; a person reading the record; the record's reader in `inspection-records.ts` and `scripts/gate-record.mjs`, which read it as no line of theirs; the pull request check, which reads it as prose |
| H3 | **The clause of a failure.** A run that failed and left a process has the failure of its stage followed by `, and once its command had ended it left <n> process running: <items>`, with `processes` where `<n>` is more than 1 and `<items>` as H2 gives them. Where the reading failed, the failure is followed by `, and the processes it left once its command had ended were not read: <why>`. The chain's sentence of a stop on that failure, the sentence of two runs that failed, and the chain command's refusal carry the failure with its clause | A person reading the work item's row, the stage and the pane's refusal; the daemon's orchestrator agent, which reads the chain's sentence as prose |

## What the daemon could do beyond the issue

1. **End what a run left.** The daemon knows the run's group and folder, so it could end each leftover once it has named it, and name it as ended. That would stop a spin at the run that made it, where this work only names it. It is outside the issue, which asks for the names, and it sends a signal on the person's machine to a process the daemon judged to be the run's. #447 holds the stop of a stage's processes, and #1303's title asks that nothing outlive a gate.
2. **What a run left in its folder.** Before the folder is removed, the daemon could count the files and bytes under the run's `TMPDIR` and name the case folder that holds the most, as the issue's comment of 2026-12-19 proposes. It is cheap at the same place in the code, but no run measured what a clean gate of this repository leaves there, so it could add a paragraph above every run block. A measurement of a clean run decides it.
3. **The leaks across runs.** The daemon sees every gate on the machine, so it could keep in its run folder which command lines each work item's runs left, and name the script that leaks most often across a release. That points at the case to fix rather than at each run. It is outside the issue.
4. **The load at a hold.** #603 names the load such processes make when the daemon holds or reruns a gate for load, and it stands in this release.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Once the run has ended, however it ended, Owlery removes the folder with all it holds.
  to: Once the run's command has ended, and before the folder is removed, Owlery reads the machine's processes once and lists each process the run left: one still in the process group the command's shell led, or one whose arguments name the run's folder. A run that passed names them in a paragraph of `trail/gate.md` directly above its run block, which opens `Once its command had ended`, and a run that failed names them in the sentence of its failure. So a process a gate left is named at the run that left it, and not hours later by a person who finds it spinning. Owlery ends none of them. Once the run has ended, however it ended, Owlery removes the folder with all it holds.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실행이 어떻게 끝나든 끝나면 Owlery는 그 폴더를 안에 든 것과 함께 지웁니다.
  to: 실행의 명령이 끝나면 Owlery는 폴더를 지우기 전에 컴퓨터의 프로세스를 한 번 읽고, 그 실행이 남긴 프로세스를 하나하나 적습니다. 명령의 셸이 이끈 프로세스 그룹에 아직 있는 프로세스와, 인자에 실행의 폴더가 든 프로세스가 그것입니다. 통과한 실행은 `trail/gate.md`에서 자기 실행 블록 바로 위의 단락에 그것을 밝히고, 그 단락은 `Once its command had ended`로 시작합니다. 실패한 실행은 실패의 문장에 그것을 밝힙니다. 그래서 게이트가 남긴 프로세스는 몇 시간 뒤 사람이 돌고 있는 것을 찾아내서가 아니라, 그것을 남긴 실행에서 밝혀집니다. Owlery는 그 가운데 어느 것도 끝내지 않습니다. 실행이 어떻게 끝나든 끝나면 Owlery는 그 폴더를 안에 든 것과 함께 지웁니다.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: Where the newest run of a check of the inspector module wrote text above its block in `trail/gate.md`, a case the gate passed over or an earlier run that failed under load, the prompt names the inspector's rule for it, and a note naming a file whose cases' code the diff changed is a `withheld` reason.
  to: Where the newest run of a check of the inspector module wrote text above its block in `trail/gate.md`, a case the gate passed over, an earlier run that failed under load or the processes a run left once its command had ended, the prompt names the inspector's rule for it, and a note naming a file whose cases' code the diff changed is a `withheld` reason. Owlery's paragraph of the processes a run left, which opens `Once its command had ended`, names no file the gate passed over and gives no `withheld` reason: the inspector gives it a row of its section's first table.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 검수자 모듈의 한 검사의 가장 새 실행이 `trail/gate.md`에서 자기 블록 위에 글을 남겼으면, 곧 게이트가 넘어간 케이스나 기계에 부하가 걸린 채 실패한 앞선 실행을 적었으면, 프롬프트는 그것을 읽는 검수자의 규칙을 밝힙니다.
  to: 검수자 모듈의 한 검사의 가장 새 실행이 `trail/gate.md`에서 자기 블록 위에 글을 남겼으면, 곧 게이트가 넘어간 케이스, 기계에 부하가 걸린 채 실패한 앞선 실행, 명령이 끝난 뒤 실행이 남긴 프로세스를 적었으면, 프롬프트는 그것을 읽는 검수자의 규칙을 밝힙니다. 실행이 남긴 프로세스를 밝히는 Owlery의 단락은 `Once its command had ended`로 시작하고, 게이트가 넘어간 파일을 밝히지 않으며 `withheld` 사유도 되지 않습니다. 검수자는 그 단락을 자기 절의 첫 표에 한 행으로 적습니다.

## Removes

- nothing
  why: the work adds a listing, a paragraph and a clause, and rewrites in place the sentences that list the kinds of text above a run block; it takes out no file, unit, rule or case.

Framed 2026-12-21 by framer, before the build.
