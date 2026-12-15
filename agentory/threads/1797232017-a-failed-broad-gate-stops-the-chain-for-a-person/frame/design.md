# Design: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

## Grounding

The tree as read at `1100d16fad6ac4fd27373df68475d9b9f4093c6d`.

These terms are used with one meaning each in the files of this frame.

- **A failure alone** is a run of a check that the gate's stage reads last and that failed by the command's own exit: the command started, no stop ended it, no signal ended it, and it exited with a code other than 0. The run read last is the first run where the machine was not over its load during it, and otherwise the second run, which runs alone.
- **A check** is a check of the work item's inspector module, the broad gate among them, as `docs/iadd.md` *A workflow as data* names one.
- **A failure record** is the file of H1.
- **The pass on a failure** is the crafter's session that answers one failure record.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *What holds for every workflow*, item 5 | The inspection is owed only where each declared check passed at the inspected commit by Owlery's own run. *Scope* item 3 changes no reading of whether a check holds, so a close of a failure record never stands in for a passed run. |
| `docs/iadd.md` *A workflow as data*, the rule that opens "The gate's step runs the checks of the work item's inspector module one at a time" | A check runs once more alone where its first run failed while the machine was over its load, and each check runs as the broad gate runs. The work keeps that rule as how load is told from a failure alone, and hands over each check's failure the same way (`frame/plan.md` *Alternatives considered*, rows A6 and A9). |
| `docs/iadd.md` *A work item's route* | The route's rows take parts of the order away and add none. A route with no review round has no round to read a fix, so *Scope* item 4 hands over no failure there. |
| `docs/iadd.md` *A work item's directory*, the paragraph on `trail/comments/batch-N.md` | A record that a crafter's pass closes, that the order owes a verifying round after, that a skeleton with no fix pass stops on, and that the pull request check does not read, already stands. The failure record follows it (rows A1 and A2). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The daemon keeps no position of a chain and reads each step from the committed records. A failed check therefore leaves a committed record, or a chain started again cannot owe its fix (row A1). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A file under `apps/desktop/src` and `apps/desktop/test` stands around 800 lines and none passes 1000. *Scope* items 1, 2 and 5 place each new subject in a module of its own. `wc -l` at the commit above, **executed**: `apps/desktop/src/daemon/daemon-chain-run.ts` holds 858 lines and `apps/desktop/test/chain.test.ts` 820, so the build adds to neither what a module of its own can hold. |
| `docs/testing.md` *The runs of a work item* | A phase and a fix pass that the daemon runs as a role session run the files of the layers `logic` and `process`, and leave the layers `daemon`, `pty` and `app` to the broad gate. The phases' *Verified by* cells name the commands that section gives. |

What produces the symptom the issue reports, a failed broad gate that stops the chain for a person:

- **read.** `apps/desktop/src/daemon/daemon-gate.ts`: the gate's stage ends every failed run by stopping the chain with a sentence, after at most one more run alone, and commits nothing for a failed run.
- **read.** `apps/desktop/src/daemon/daemon-chain-run.ts`: the chain's run reads the step from the records before each stage, and whatever stops a stage leaves the chain `stopped`.
- **read.** `apps/desktop/src/daemon/chain/step.ts`: the order is a function of the committed records and git alone. It reads no record of a failed run, because none is written, so after a failure it can owe the same check again and nothing else.

The producer stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks.

How a failure alone is told from a failure by load, in the places that tell it:

- **read.** `apps/desktop/src/daemon/gate-outcome.ts` and `apps/desktop/src/daemon/machine-turns.ts`: the daemon reads the machine as over its load during a run where another heavy command held a turn during any part of it, or the load read at the run's start was above the cores. A first run that ended with a code or a signal in that state runs once more, alone, whatever the load. The work adds no reading of the load.
- **read.** `scripts/gate.mjs` and `scripts/gate-course.mjs`: this repository's own `Broad gate` command runs the test files that failed once more at the same tree, and exits with 0 where they pass and the work item's change holds none of them. It exits with another code where a file failed in both runs, where a file the work item's change holds failed in either, where the typecheck failed, and where a failure stands on no file. It reads no load and makes no third run.
- **read.** `scripts/gate-record.mjs`: that command writes one line for each run, which names each failing file after `failed in`, to the file `OWLERY_GATE_NOTES` names where the daemon runs it. `apps/desktop/src/daemon/daemon-gate.ts` reads that file only for a run that passed. A repository's gate is any command, so the daemon reads no line of that form (row A5), and *Scope* item 5 hands the notes of the failed run to the pass as text.

The structural assumptions of the plan:

- **read.** `apps/desktop/src/daemon/chain/step.ts`: the order already owes a verifying round, whatever the count of the commits, where the head holds a batch of line comments that the last round record's target does not. *Scope* item 3 adds the same reading for a failure record's close.
- **read.** `apps/desktop/src/daemon/chain/step.ts` and `apps/desktop/src/daemon/chain-turn.ts`: what the daemon's chain does at a step beyond the order is decided from values by functions that take whether the run settles, which is true for the daemon's chain and false for the chain command a pane's session runs. *Scope* item 2 decides the hand-over the same way, so the pane's chain command is unchanged.
- **read.** `apps/desktop/src/daemon/comment-stages.ts` and `apps/desktop/src/daemon/chain/answers.ts`: a crafter's pass on a record that is no round record already runs as a stage of the kind `fix-pass` under the newest round's number, and its answer's closes are placed in the record by a reader the caller gives.
- **read.** `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/gate.ts`: the daemon keeps what a work item's newest run of a check printed, the last 262144 characters, in its run folder on the machine, and removes it before the work item's next run starts. No commit holds it.
- **read.** `pr-check/skills/code-review/scripts/chain_check.py`, its opening account of the arms: the records arm reads `trail/rounds/`, and passes a last round record whose target is the head or is followed by commits that touch the work item's directory alone. The broad gate's arm reads the run blocks of `trail/gate.md`. No arm reads another folder of `trail/`. The work changes no file under `pr-check/`.
- **read.** `apps/desktop/src/daemon/chain/step.ts`: the ceiling of rounds is 6 where the daemon's options name no other. The daemon's chain settles the open findings of the round at the ceiling and of each later round, so no round past it starts a further fix of every finding.
- **executed.** `grep -rn -i 'budget' apps/desktop/src --include=*.ts -l` at the commit above printed nothing: no code holds a budget for a stage or a work item. `gh issue view 141` and `gh issue view 1098`, read on 2026-12-14: the issue's *Done when* names "#141's budget", and #141 moved that line to #1098 on 2026-12-09, which is open.
- **executed.** `grep -n 'exited with code' apps/desktop/test/chain-gate.test.ts` at the commit above printed the cases that hold a failed gate's stop in the daemon's chain, which `## Removes` names.

The frame sets no number from runs. The one bound it uses is the ceiling of rounds, which stands in the tree. No limit outside the repository bounds the work: it calls no service, and each run of a check waits for its turn on the machine as it does at the commit above.

## Scope

In scope, for the daemon's chain under the skeleton `rounds-then-inspection`:

1. **The failure record.** A new subject, the text of a failure record as H1 and H2 state it, written and read from text alone, in the module `apps/desktop/src/daemon/gate-failure-record.ts`.
2. **What the chain does at the gate's step and after a failure alone.** A new subject, a judgment from values alone, in the module `apps/desktop/src/daemon/chain/failed-gate.ts`: whether the pass on a failure is owed in place of a run, whether a failure alone is handed over or stops the chain, and with which reason. The rows S1, S3, S4, S5, S7 and S9 of *User scenarios & acceptance* are its results.
3. **The order reads failure records.** The standing reads the work item's failure records as the head holds them, and the order owes a verifying round, whatever the count of the commits after the last round record's target, where the head holds a failure record whose close reads `fixed` and that target does not hold that close (row S2). Whether a check holds is read as before (row S10).
4. **The gate's stage hands a failure over.** Where item 2 says so, the gate's stage commits a failure record in place of stopping the chain. It hands over only where the route takes review rounds, the skeleton holds a fix pass, and the last round is below the ceiling of rounds. Every other failed run stops the chain as it does at the commit above.
5. **The pass on a failure.** A new subject, the pass's prompt and the commit of its close, in the module `apps/desktop/src/daemon/gate-failure-stages.ts`. The pass runs as a stage of the kind `fix-pass` (H3), is handed what the failed run printed and the notes it left, and its answer's close is committed into the failure record (rows S1, S6 and S11).
6. **The round reads the fix.** The prompt of the verifying round that item 3 owes names each failure record whose close the last round record's target does not hold, and the proofer reads each close against its failure.
7. **The stop on a repeat.** A check that fails alone again after the pass on its last failure stops the chain where item 2 says so, with a sentence that names the check, the failure record and what repeats (rows S3 and S5).
8. **A passed run after a rejected failure is noted.** Where a check passes at a head that a failure record closed `rejected` still holds at, the run's record carries a note above its run block (H4, row S8).
9. **The role bundle's texts.** `apps/desktop/role-bundle/agents/crafter.md`, the rule that opens "The broad gate is not yours, and its label is.", states what the daemon hands a crafter with a failure and what the pass hands back. `apps/desktop/role-bundle/agents/proofer.md` states what a round reads a failure's close for: whether the fix answers the cases it names, and whether it took a case out or weakened the check.
10. **The policy documents**, as `## Rule changes` states.

Out of scope:

- **The chain command a pane's session runs.** Its `gate` stops with what the command printed, in front of a session that reads the output itself and can fix it. Handing the pass to that session needs a subcommand of its own, as the pass of line comments has, which is a second pull request's size. The follow-up issue's text is named in the framer's hand-back. A branch that the daemon's chain left a failure record on is read by the pane's order through item 3 alone, so a fixed failure still owes its round there.
- **A budget.** No code holds one (*Grounding*). The pass is a stage like every other, so a budget that #1098 adds for a stage bounds it with no change here.
- **A route with no review round, and the skeleton `inspection-alone`.** No round would read the fix (*Grounding*, the clause on a work item's route).
- **A failed run that is no failure alone**: a stop at a request, at the time limit or at the daemon's close, a command that did not start, a signal, a head that moved and a record that was not committed. None of these names a case of the work for a crafter to fix.
- **A check that fails on an open pull request.** It is #70's event, and its fix is a later issue's.
- **Part (b) of the issue**, which #348 took.

## What the daemon could do beyond the issue

The daemon holds each run's output, the ledger, the runs' file of the heavy commands and every work item's records on the machine. Past the issue's request it could do the following.

- **Name the repeating cases in the inbox's line.** Item 7's sentence already carries them, so this is inside the scope.
- **Read the failing cases from the check itself.** A repository could declare a file its check writes the failing cases to, as this repository's gate already writes its line of each run. The daemon would then compare two failures by an exact list, and the crafter's `case:` lines of H2 would no longer be the source. This is a follow-up issue.
- **Tell a case that fails across work items from the work's own.** The daemon sees each work item's failure records and passed runs. A case that failed in the checks of other work items at commits that did not touch it is likely the machine's or the base's, and the pass could be told so, or skipped. This is a follow-up issue.
- **Show what a failure cost.** The ledger holds the pass, the round and each run of the check. The work item's view could add them up as what one failure cost. This belongs with #1098's budgets.
- **Hand a failed check of an open pull request to the same pass.** #70 makes the failure an event of the work item, and the pass of item 5 could take that event's output as it takes a check's. This is the later issue that follows #70.

## User scenarios & acceptance *(mandatory)*

Each row holds for the daemon's chain, on a work item whose route takes review rounds under the skeleton `rounds-then-inspection`, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A failure alone is handed to a pass | Given the rounds settled below the ceiling and no failure record of the check stands, when the check fails alone, then the daemon commits a failure record (H1), the chain does not stop, and its next stage is the pass on that failure, a stage of the kind `fix-pass` whose prompt holds what the failed run printed and the notes it left. The chain's sentence while the pass runs names the check. | a case of the layer `daemon` that runs a chain to a check whose command fails |
| S2. A round reads the fix and the check runs again | Given the pass closed the failure `fixed`, then the order owes a verifying round, whatever the count of the commits, whose prompt names the failure record. Once that round's findings are closed the check runs again at the head, and a passed run commits its run block as at the commit above. | a case of the order from values, and the daemon case of S1 carried to the inspection |
| S3. The same cases fail again | Given the newest failure record of the check is closed `fixed` and no passed run of the check is newer than it, when the check fails alone and what it printed holds the text of one of that close's `case:` lines, then the chain stops, writes no failure record, and its sentence names the check, the failure record, and each repeated case. A chain started again at the same head runs the check and stops the same way. | a daemon case whose command fails on one case before and after the pass |
| S4. Other cases fail after a fix | Given S3's state, when what the check printed holds none of those texts and the last round is below the ceiling, then the daemon commits the next failure record and the pass on it is owed. | a case of item 2's judgment from values |
| S5. The loop's other stops | When the check fails alone and the last round is at the ceiling of rounds or past it, the chain stops and its sentence names the ceiling. When the newest failure record of the check is closed `rejected`, or holds no close and no longer holds at the head, and no passed run of the check is newer than it, the chain stops and its sentence says which. No failure record is written in either case. | cases of item 2's judgment from values |
| S6. The pass's answer | The pass hands back one close for its failure: `fixed <commit>` with one `case:` line or more, or `rejected` with an `answer:`. The daemon refuses a `case:` text that neither what the failed run printed nor its notes hold, a `fixed` close with no `case:` line, and a `deferred` close. A refused answer fails the pass's stage with a sentence that names the line, and commits no close. | cases of the pass's record |
| S7. The output is gone | Given an open failure record that holds at the head, when the daemon keeps no output of the run that record names, as after a move to another machine, then the check runs again at that head in place of the pass. A run that fails alone there writes no second record and is no failure after a fix, and the pass is owed next. A run that passes commits its run block, and the open record then decides nothing. | a daemon case that removes the kept output between the failure and the next turn |
| S8. A rejected failure, then a passed run | Given the pass closed the failure `rejected`, then no round is owed for that close and the check runs again at the head. Where it fails alone, S5 stops the chain. Where it passes, the run's record carries the note of H4 above its run block, and the inspection's prompt names the inspector's rule for a note as at the commit above. | a daemon case, and a case of the gate record's text |
| S9. No hand-over | Under a route with no review round, under the skeleton `inspection-alone`, in the chain command of a pane, and for a failed run that is no failure alone, a failed check stops as at the commit above: no failure record, the same sentence. | the cases that hold these stops at the commit above, kept |
| S10. A close does not pass a check | With a failure record closed `fixed` or `rejected` and no passed run at the head, the order still owes the gate and owes no inspection. | a case of the order from values |
| S11. An interrupted pass | When the daemon closes during the pass, the next daemon starts the chain again and the pass is owed again from the records. When the pass's session fails or hands back no close, the chain stops as for a fix pass that fails, and a start owes the pass again. | the cases of a cut stage, extended to the pass |
| S12. An older build | A build before this work that reads a branch holding failure records reads none of them, and its own rules still owe the round or the inspector's read for the commits a pass left. A stored chain holds no stage kind that such a build does not know. | read at review: H3, and *Grounding* on the order |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A failure record** is `trail/gate-failures/failure-<N>.md` in the work item's directory, `<N>` counted from 1 in the order the records are written. It holds one `iadd` block opened by `failure: <N>`, with, in this order, `check: <name>`, the check's name as the inspector module spells it and `broad gate` for the broad gate, `head: <commit>`, the whole commit the run ran on, and `exit: <code>`, the code the command exited with. It holds no text the command printed. A failure record **holds at a commit** where no path of its check's input differs between its `head:` and that commit and no commit of the branch's own between them changed one, as a passed run holds. The pull request check does not read the folder. | phases 2 and 3; the proofer and the inspector; the order in a pane |
| H2 | **The close of a failure record** is one close block after the `failure:` block, opened by `verdict:`, which reads `fixed <commit>` or `rejected`. A `fixed` close holds one `case: <text>` line or more, each the name of a failing case in the spelling of what the failed run printed. A `rejected` close holds `answer:` and no `case:` line. A failure record with no close block is open. | phases 2 and 3; the proofer |
| H3 | **The pass on a failure is a stage of the kind `fix-pass`**, stored with the chain and entered in the ledger under the last round's number, as the pass of a batch of line comments is. The work adds no stage kind and no message to the protocol between the daemon and the window. | the window; the ledger's readers; a build before this work |
| H4 | **The note of a rejected failure** is prose that the daemon writes above the run block of the passed run in `trail/gate.md`, outside every `iadd` block. It names the failure record by its path from the work item's directory and says that its pass rejected the failure. | the inspector, through the inspection's prompt; the reader of the gate record |

## Rule changes

- add
  file: docs/iadd.md
  section: A work item's directory
  to: **`trail/gate-failures/failure-N.md` holds one failure of a check that a crafter's pass answers.** The daemon's chain writes it where a check failed alone, and the order owes a verifying round after a close that reads `fixed`. The pull request check does not read the folder.
    
    check: apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/gate-failure-record.test.ts
- add
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  to: **`trail/gate-failures/failure-N.md`는 crafter의 패스가 답하는 검사의 실패 하나를 담습니다.** 데몬의 체인은 검사가 혼자 돌고도 실패했을 때 이 기록을 쓰고, 순서는 `fixed`로 닫힌 뒤에 검증 회차를 빚집니다. PR 검사는 이 폴더를 읽지 않습니다.
    
    check: apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/gate-failure-record.test.ts
- add
  file: docs/iadd.md
  section: The record blocks
  to: - **A failure of a check** holds one block opened by `failure: <N>`, with `check:`, `head:` and `exit:`, and nothing the command printed. Its close block opens with `verdict:`, `fixed <commit>` or `rejected`. A `fixed` close holds one `case:` line or more, each a failing case as the run printed it, and a `rejected` close holds the crafter's `answer:`.
    
    check: apps/desktop/test/gate-failure-record.test.ts apps/desktop/test/gate-failure-pass.test.ts
- add
  file: docs/iadd.ko.md
  section: 기록의 블록
  to: - **검사의 실패**는 `failure: <N>`으로 여는 블록 하나에 `check:`, `head:`, `exit:`를 담고, 명령이 출력한 글은 담지 않습니다. 닫는 블록은 `verdict:`로 열고 `fixed <commit>`이나 `rejected`를 적습니다. `fixed`로 닫는 블록은 실행이 출력한 철자 그대로의 실패한 케이스를 `case:` 줄로 하나 이상 담고, `rejected`로 닫는 블록은 crafter의 `answer:`를 담습니다.
    
    check: apps/desktop/test/gate-failure-record.test.ts apps/desktop/test/gate-failure-pass.test.ts
- change
  file: docs/iadd.md
  section: A workflow as data
  from: A passed run is committed as its block before the next check starts, and a failed run commits nothing.
  to: A passed run is committed as its block before the next check starts, and a failed run commits no run block.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 통과한 실행은 다음 검사가 시작되기 전에 블록으로 커밋되고, 실패한 실행은 아무것도 커밋하지 않습니다.
  to: 통과한 실행은 다음 검사가 시작되기 전에 블록으로 커밋되고, 실패한 실행은 실행 블록을 커밋하지 않습니다.
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **Where a check fails alone in the daemon's chain, a crafter's pass answers the failure, a round reads the fix, and the check runs again; a check that fails again on the cases the pass named stops the chain.** A failure alone is a run that the command ended by its own exit with a code other than 0, with the machine not over its load or in the second run, which runs alone. The daemon commits it as a failure record, hands the pass what the run printed, which no commit holds, and the pass closes the record `fixed`, naming each failing case as the run printed it, or `rejected`. A close passes no check: only a passed run of the gate's step holds. The chain stops, and says why, where the check fails alone again and what it printed holds a case the last pass named, where the last pass rejected the failure, and where the last round is at the ceiling of rounds, so the loop ends by the rounds. A route with no review round, a skeleton with no fix pass and the chain command of a pane hand no failure over, and a failed check stops there for the person.
    
    check: apps/desktop/test/chain-gate-failures.test.ts apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-gate.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **데몬의 체인에서 검사가 혼자 돌고도 실패하면 crafter의 패스가 그 실패에 답하고, 회차가 수정을 읽고, 검사가 다시 돕니다. 패스가 밝힌 케이스에서 검사가 다시 실패하면 체인이 멈춥니다.** 혼자 돌고도 실패했다는 것은 기기가 부하를 넘기지 않은 실행이나 혼자 도는 두 번째 실행에서 명령이 스스로 0이 아닌 코드로 끝났다는 뜻입니다. 데몬은 그것을 실패 기록으로 커밋하고, 어떤 커밋에도 담기지 않는 실행의 출력을 패스에 넘깁니다. 패스는 실행이 출력한 철자 그대로 실패한 케이스를 밝히며 기록을 `fixed`로 닫거나 `rejected`로 닫습니다. 닫는 블록은 어떤 검사도 통과시키지 않고, 전체 검사의 단계가 돌려 통과한 실행만 성립합니다. 검사가 혼자 돌고 다시 실패했는데 그 출력에 지난 패스가 밝힌 케이스가 있으면, 지난 패스가 실패를 `rejected`로 닫았으면, 또는 마지막 회차가 회차의 상한에 닿았으면 체인은 이유를 말하며 멈춥니다. 그래서 이 반복은 회차로 끝납니다. 리뷰 회차가 없는 경로, 수정 패스가 없는 뼈대, 패널의 체인 명령은 실패를 넘기지 않고, 실패한 검사는 거기서 사람을 위해 멈춥니다.
    
    check: apps/desktop/test/chain-gate-failures.test.ts apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-gate.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A run that fails stops the chain and commits nothing, and what the command printed stays in the daemon's run folder, where the work item's view reads it. A run whose command exited with a code other than 0, or was ended by a signal Owlery did not send, while the machine was over its load is first run once more, alone, and only the second run's failure stops the chain.
  to: A run that fails commits no run block, and what the command printed stays in the daemon's run folder, where the work item's view reads it. A run whose command exited with a code other than 0, or was ended by a signal Owlery did not send, while the machine was over its load is first run once more, alone. Where a run fails alone, the chain hands it to a crafter's pass as [A workflow as data](iadd.md#a-workflow-as-data) states, and stops where that rule stops it; under a route with no review round, under the skeleton `inspection-alone` and in a pane's chain command, a failure stops the chain.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실패한 실행은 체인을 멈추고 아무것도 커밋하지 않으며, 명령이 출력한 내용은 데몬의 실행 폴더에 남아 작업 화면이 거기서 읽습니다. 컴퓨터의 부하가 넘친 동안, 명령이 0이 아닌 코드로 끝났거나 Owlery가 보내지 않은 신호로 끝난 실행은 먼저 혼자서 한 번 더 돌리고, 두 번째 실행이 실패해야 체인이 멈춥니다.
  to: 실패한 실행은 실행 블록을 커밋하지 않으며, 명령이 출력한 내용은 데몬의 실행 폴더에 남아 작업 화면이 거기서 읽습니다. 컴퓨터의 부하가 넘친 동안, 명령이 0이 아닌 코드로 끝났거나 Owlery가 보내지 않은 신호로 끝난 실행은 먼저 혼자서 한 번 더 돌립니다. 혼자 돌고도 실패한 실행은 [데이터로서의 워크플로](iadd.ko.md#데이터로서의-워크플로)가 말하는 대로 체인이 crafter의 패스에 넘기고, 그 규칙이 멈추는 곳에서 멈춥니다. 리뷰 회차가 없는 경로, `inspection-alone` 골격, pane의 체인 명령에서는 실패가 체인을 멈춥니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The test pin that the daemon's chain stops, with nothing committed, where a check's command exits with another code after the rounds settle | `apps/desktop/test/chain-gate.test.ts#stops the chain where the command exits with another code` | It held that a failed run commits no run block, that the gate's stage fails with the code and that the output is kept. The case of S1 holds each of them for a failure that is handed over, and the case of S9 holds the stop with its sentence where no hand-over is made. |
| The test pin that the chain stops as before where the gate failed with the machine calm, and names both runs where the second run, alone, failed too | `apps/desktop/test/chain-gate.test.ts#stops the chain as before where the gate failed with the machine calm` | It held that a failure with the machine calm runs no second time and that the sentence of two failed runs names both. The cases of S1 and S9 hold the first, and the sentence of both runs stays held where the second run is no failure alone, as one that ends by its own signal (`kill -TERM $$`). |
| The test pin, inside the case of a module that names `lint` before the broad gate, that a failed `lint` stops the chain with a sentence naming it | `apps/desktop/test/chain-gate.test.ts#runs lint and then the broad gate as two stages of the kind gate` | It held that the sentence and the stage name the check. The failure record's `check:` line (S1) and the stop's sentence (S3, S9) name it. |
| The world of the case of the kept output, whose command fails in two runs in a row with no pass between | `apps/desktop/test/chain-gate.test.ts#keeps what the newest run printed in place of the run before` | It held that the newest run's output replaces the one before and that a run that printed nothing keeps none. The case keeps both in a world where no hand-over is made (S9), or between a failure and the run after its pass. |
| The rule sentence that a failed run commits nothing | `docs/iadd.md` *A workflow as data* | `## Rule changes` rewrites it: a failed run commits no run block. |

Framed 2026-12-14 by framer, before the build.
