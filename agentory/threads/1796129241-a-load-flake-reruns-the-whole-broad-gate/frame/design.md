# Design: a load flake reruns the whole broad gate (#535)

## Grounding

The tree as read at `977ea3ad`, the branch's routing commit on `origin/release/v0.3.2` at `5e71528b`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet on a case that fails under load | The rule in force: the gate's run again is the whole gate at the same commit, after the 1-minute load has fallen, and each case keeps its issue. This work replaces the first half (`## Rule changes`, `## Removes`) and keeps the second: *Scope* is the gate's own step, and fixing a case stays its issue's. |
| `docs/testing.md` *The runs of a work item* | The whole suite runs at the broad gate and in `check` alone; a file alone runs through the launcher, which takes the machine's turn for a `pty` or built-app file. The rerun of *Scope* item 3 is a file alone through that launcher, so it takes the turn as any run of one file does. The section holds the gate's rule, so the new rule is added there. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on the broad gate | Only the exit of a run Owlery's code made counts, a run that passes is committed as a run block, and a run that failed over the load runs once more, alone. *Scope* item 4 adds what the command may leave above the run block; the daemon's own rerun stays (`frame/plan.md` A20). |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own, and a file under `apps/desktop/src` or `apps/desktop/test` stays under 1,000 lines. *Scope* items 1 and 3 name the new modules. |
| The plugin's `skills/core/SKILL.md` *The first value: efficient development through the IADD process* | A script answers what it reads exactly, and judgment is spent where meaning is the question. The gate reads which files failed from a reporter's record and not from printed text (A10), and whether a failure in a file the work reaches through the product's code is the work's is left to the inspector (A18). |
| The plugin's `skills/core/SKILL.md` *The rule a mechanism is kept against* | A new step of the gate names what it takes out: the whole rerun of the rule in force (`## Removes`). |
| `CLAUDE.md` *Framing and research* | The part *What the daemon could do beyond the issue*. |

| # | Fact | Label, and what gave it |
|---|---|---|
| G1 | `scripts/gate.mjs` runs the suite as `pnpm -r run check` with the gate's own output and exits with its code. It reruns nothing. It already finds the work item's directory as the one `routing.md` under `agentory/threads/` whose one `Branch` row names HEAD's branch, and it computes the change since the nearest of `origin/main` and each `origin/release/*`, working-tree paths included. | read: `scripts/gate.mjs` |
| G2 | The plugin's `agentic gate` (AgenticSeal 0.45.0) compares a failure with the base only through a pytest recorder, so for this repository's vitest suite no failing file is placed and the comparison measures nothing. It appends its run block to `trail/gate.md` as the file stands on disk, below the text already there. Its reader refuses no prose line outside a fence. | read: the plugin's `skills/verify/scripts/broad_gate.py` (its module docstring and its writer of the gate file), `skills/verify/orchestration.md` *The broad gate*, `lib/fields.py` (its `read`) |
| G3 | The daemon's record of a passing gate is built on `trail/gate.md` as HEAD holds it, so a line the command wrote into the worktree's copy is not committed and is written over. The record already places one sentence above the run block, the earlier run's, where a second run passed. Two runners start the command: the daemon's chain and the chain command's `gate` in a pane. | read: `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/inspection-records.ts`, `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/chain-command-stages.ts` |
| G4 | The suite's launcher `apps/desktop/scripts/test-in-electron.mjs` passes its caller's environment to vitest and forwards an end signal to it. `apps/desktop/vitest.config.mts` names two reporters, vitest's own and `apps/desktop/scripts/test-times.mjs`, which writes JSON to the file the variable `OWLERY_TEST_TIMES` names. | read: the three files |
| G5 | Vitest 4.1.12's reporter hook at a run's end receives the run's test modules, its unhandled errors and a reason, one of `passed`, `interrupted` and `failed`. | read: the installed vitest's type declarations under `apps/desktop/node_modules/vitest/dist/chunks/` of the main checkout; executed: `ls` shows the worktree holds no `node_modules` at `977ea3ad` |
| G6 | Cases of the suite start the launcher themselves: `apps/desktop/test/suite-turn.test.ts`, `stand-ins.test.ts`, `suite-environment.test.ts`, `test-times.test.ts`, with `stand-ins.ts` and `repositories.ts` among the helpers that name it. A variable the gate gives the whole run reaches such a run unless something removes it. | executed: `git grep -l 'test-in-electron\|OWLERY_TEST_TIMES' -- apps/desktop/test` |
| G7 | `apps/desktop/scripts/tests-reading.mjs` exports the listing of the test files whose imports reach given paths. A built-app file reads the built app, which no import names, so the listing names it only where its imports reach a path. | read: the file |
| G8 | `scripts/suite-reads.mjs` maps each script a case runs by its path to its readers, and `scripts/gate.mjs` maps to `apps/desktop/test/repository-gate.test.ts`. A module the gate imports and no case runs by path is named by the listing only through that map or through a test file that imports it. | read: the file |
| G9 | `.github/workflows/check.yml` runs the typecheck, `test:unit` and `test:app` directly, and `scripts/gate.mjs` only as `--decide`. CI's runs are not this work's. | read: the workflow |
| G10 | Each case the issue names failed in a whole run and passed alone on the same tree: #305 and #411 (built-app files, `machine-dialog.test.ts` and `terminal-basics.test.ts`), #512 (built-app, `work-item-form.test.ts`, on the hosted runner), #441 (`daemon-restart.test.ts`), #510 (`chain-gate.test.ts` scenario F) and #527 (`chain-pull-request.test.ts`, `daemon-word.test.ts`). In the branches their comments name, the change touched product code under `apps/desktop/src` and not the failing file. | executed: `gh issue view <N> --json body,comments` for each, on 2026-12-01 |
| G11 | AgenticSeal#1716 was open on 2026-12-01. It asks the plugin's gate to tell a failure the change caused from one that does not hold from run to run, to run a file alone at HEAD, to give such a file a word, to keep it from counting toward *Three returns and stop*, and to record it in `trail/gate.md`. It holds that a file passing alone can still be the change's fault. | executed: `gh issue view 1716 --repo <the plugin's repository>` |
| G12 | The policy root holds no index `docs/README.md`, and the records root holds no `follow-up.md`. Each `file:` of `## Rule changes` is a document the tree holds, as the designs of release 0.3.1 named theirs. | executed: `ls docs agentory`; `git show 0a7ff062^:<a design of release 0.3.1>` |
| G13 | Each `from` of `## Rule changes` stands once in its document. | executed: `grep -c` of each `from` in `docs/roadmap.md`, `docs/architecture.md`, `docs/architecture.ko.md` and `docs/roadmap.ko.md` |
| G14 | The plugin's reader of `## Rule changes` reads this section as two `add` and four `change` operations and refuses no line of it. | executed: see `frame/plan.md` *Technical context* for the command |

## Scope

In scope:

1. **The failure record**, H1, written by a reporter of its own, `apps/desktop/scripts/test-failures.mjs`, named in `apps/desktop/vitest.config.mts` beside the two there. A run of the launcher that a case of the suite starts writes nothing to the gate's record (S7).
2. **The cases of the record**, a new test file `apps/desktop/test/test-failures.test.ts`.
3. **The gate's reruns and their judgment**, in a module of its own, `scripts/gate-reruns.mjs`, which `scripts/gate.mjs` calls once the suite has failed: S1 to S6, S10 and S13, and the note of H2. `scripts/gate.mjs` gives the suite the variable of H1, and its exit code where it fails stays the whole run's. Its cases stand in a new test file `apps/desktop/test/gate-reruns.test.ts`, with the wiring's cases in `apps/desktop/test/repository-gate.test.ts`. `scripts/suite-reads.mjs` names the readers of each script a case reaches only through the gate run by its path (G8): `scripts/gate-reruns.mjs`, and `apps/desktop/scripts/tests-reading.mjs`, which the reruns call for S3.
4. **The daemon's notes file**, H3, given by both runners of G3 and placed by the daemon's record of a passing gate: S8.
5. **The policy's text**, in `## Rule changes`, each in both editions.

Out of scope:

- **Fixing the cases the issue names.** Each has its issue, whose *Done when* asks for a cause read from a run, and #441 is another work item's of this release. The issue's third *Done when* item is met by naming them (S1): a gate that meets one of them again passes over it, where the work did not change it.
- **CI's runs** (G9). The rule in force already lets a rerun of the job merge, and `check` does not run `scripts/gate.mjs`'s suite.
- **The plugin's gate.** AgenticSeal#1716 is the plugin's. What Owlery takes from it is the evidence that passing alone is not enough (A3, A4), the word for such a file in the record where the inspector reads it, and that such a file does not send the work back. The base comparison and *Three returns and stop* are the plugin's and stay there.
- **The daemon's own rerun of a gate that failed over the load** (A20).
- **The role bundle's inspector text.** The issue asks for the record where the inspector reads it, and the inspector already reads `trail/gate.md`; the bundle's texts are #529/#541's this release.
- **Copying a note to its case's issue.** It stays the orchestrator's, as the rule in force has it, since the daemon writes nothing to an issue (`docs/architecture.md` *Code runs the order, the orchestrator judges*).

## User scenarios & acceptance *(mandatory)*

The change since the nearest base, below, is what G1 computes against the nearest of `origin/main` and each `origin/release/*`, whatever base decided whether the suite runs. The harness is `apps/desktop/vitest.config.mts`, each path under `apps/desktop/scripts/`, and each path the `install` entry of `Check inputs` in `agentory/config.json` selects.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 An unsteady file | Given a whole run that failed only on cases of test files, where each such file passes alone at the same tree, and the change since the nearest base holds neither the file, nor a path under `apps/desktop/test/` the file reads (G7), nor a path of the harness. When the gate runs. Then it runs each file alone once, prints the note of H2 for each, writes the note where H2 says, and exits 0. | `apps/desktop/test/gate-reruns.test.ts` with a stand-in `pnpm`; the run on the real path of phase 3 |
| S2 A file that fails alone | Given a failing file that fails again alone. Then the reruns stop at it, no later file runs alone, the gate names it as failing alone, writes no note, and exits with the whole run's code. | the same file; the run on the real path of phase 3 |
| S3 A file the work changed | Given a failing file that the change holds, or that reads a path under `apps/desktop/test/` the change holds, or any failing file where the change holds a harness path. Then the file does not run alone, the gate says which of the three holds, writes no note, and exits with the whole run's code. | the same file; the run on the real path of phase 3 |
| S4 A failure placed on no file | Given a whole run that failed where the record is absent or unreadable, its reason is `interrupted`, it holds an unhandled error, or it names no failing file, as after a type error. Then nothing runs alone, the gate says why in one line, and exits with the whole run's code. | the same file |
| S5 No base to read the work from | Given no `origin/main` and no `origin/release/*`. Then nothing runs alone, the gate says so, and exits with the whole run's code. | the same file |
| S6 Where the note goes | With `OWLERY_GATE_NOTES` set, the note goes to that file and nowhere else on disk. Without it, where one work item's `routing.md` names HEAD's branch (G1), the note is appended to that work item's `trail/gate.md` on disk, a file made where none stands, so the plugin's run block lands below it (G2). Otherwise it is printed only. In every case it is printed. | the same file |
| S7 A run a case starts | Given a whole run whose cases start the launcher themselves (G6). Then the record names only the files of the run the gate started. | `apps/desktop/test/test-failures.test.ts` |
| S8 The daemon's record | Given a `Broad gate` command that writes text to the file `OWLERY_GATE_NOTES` names and exits 0, run by the daemon's chain or by the chain command's `gate`. Then the committed `trail/gate.md` holds the text directly above the run block, below the earlier run's sentence where one stands. A run that fails commits nothing and drops the text. Text the record's reader would refuse fails the stage with the reader's sentence, as a refused record does now, and so does text that holds a run block, since a run is Owlery's alone to write. The file is gone after the run, whatever ended it. | `apps/desktop/test/chain-gate.test.ts` and `apps/desktop/test/chain-command-stages.test.ts`, each starting the daemon or the chain command with such a command |
| S9 Two gates at once | Two gates on the machine, in two worktrees, each read their own record and write their own note: each run's record and notes file are made for that run. Their files alone take the launcher's turn one after the other. | read by the proofer; the turn is `apps/desktop/test/suite-turn.test.ts`'s |
| S10 An interrupted gate | A gate ended by a signal or by the daemon's stop while a file runs alone ends the file's run with it, writes no note and leaves no record file of its own behind. | `apps/desktop/test/gate-reruns.test.ts` |
| S11 An older daemon | A daemon of a build before this work gives no `OWLERY_GATE_NOTES`, so the gate appends the note to the worktree's `trail/gate.md`, which that daemon writes over (G3). The note then stands only in the output the daemon keeps, and the record does not name the file. | read: G3; stated so a reader of such a record knows why |
| S12 What stays | `--decide` and CI's runs decide and print as before; a gate whose whole run passes prints and writes nothing new. | `apps/desktop/test/repository-gate.test.ts` as it stands |
| S13 The gate cannot read or do what a pass stands on | Given a failed whole run where the `install` entry of `Check inputs` is absent or cannot be read, the record names a file outside `apps/desktop/`, the listing of G7 fails, a file's run alone does not start, or the note cannot be written where S6 sends it. Then the gate passes over no file, says why in one line, and exits with the whole run's code (`frame/plan.md` A28). | `apps/desktop/test/gate-reruns.test.ts` for the first three of these and the note; the listing's failure and a run that does not start are read by the proofer |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The failure record.** Where the variable `OWLERY_TEST_FAILURES` names a file, the vitest run the launcher starts at the gate's call writes it once, whole, at the run's end, as JSON: `{"reason": "passed" \| "failed" \| "interrupted", "unhandled": <count of unhandled errors>, "files": [{"file": "<test file's path from the repository's top>", "cases": ["<full name of each failed case>"]}]}`, one entry for each test file whose module failed, with `cases` empty where it failed outside a case, as at collection. An absent file, one that does not parse, or one of another shape is no record. | `scripts/gate-reruns.mjs` (phase 3) |
| H2 | **The gate's note.** One line for each file the gate passed over, holding HEAD's commit as 12 hexadecimal characters, the file's path from the repository's top, the full name of each case that failed in the whole run, that the file passed alone, and the 1-minute load average when the whole run started and when the file's own run started. No line opens a fence or a `<!--` comment, so neither reader of G2 and G3 refuses it. Where it goes is S6. The wording is the build's. | the inspector; the orchestrator, which copies it to the case's issue; a person reading the record |
| H3 | **The daemon's notes file.** The daemon's chain and the chain command's `gate` give the `Broad gate` command the variable `OWLERY_GATE_NOTES`, naming a file that does not exist when the command starts, in a folder made for that run outside the worktree. After a run the daemon records as passed, the file's text, with its ending newlines cut, stands in `trail/gate.md` directly above the run block, below the earlier run's sentence where one stands; empty or absent text adds nothing. Text holding a line the record's reader refuses, or a run block, fails the stage with a sentence that names the notes and the line, and commits nothing. The file and its folder are removed once the run ends. | the `Broad gate` command of any repository, `scripts/gate.mjs` among them; the readers of `trail/gate.md` |

## Rule changes

- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A file that fails in the broad gate's whole run runs again alone, and the gate passes over it only where it passes alone and the work changed neither the file, nor a test file or helper under `apps/desktop/test/` that it reads, nor the suite's harness.** A case whose result depends on the machine's load fails a whole run for work that never touched it, and a whole run again costs about five minutes where the file alone answers (issue #535). `node scripts/gate.mjs` reads which files failed from the record the reporter `apps/desktop/scripts/test-failures.mjs` writes to the file `OWLERY_TEST_FAILURES` names, and runs each of them alone at the same tree through the launcher, which takes the machine's turn for a `pty` or built-app file. The harness is `apps/desktop/vitest.config.mts`, each path under `apps/desktop/scripts/`, and each path the `install` entry of `Check inputs` in `agentory/config.json` selects. A file that fails alone again ends the reruns, and the gate fails with the whole run's exit code. So does a failure the record places on no file, such as a type error, an unhandled error or an interrupted run, and a run with no nearest base to read the work's change from, and so does a gate that cannot read the harness, list the files that read the change, start a file's run alone or write the note. A file that passes alone is named with its failed cases, the commit, and the machine's 1-minute load at the whole run and at its own run: in the file `OWLERY_GATE_NOTES` names where the gate's runner gives one, and otherwise above the run block of the work item's `trail/gate.md`. Whether a file that passed alone failed because of what the work changed in the product's code is the inspector's to read from that line and the diff.
    check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/repository-gate.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **전체 검사의 전체 실행에서 실패한 파일은 혼자 다시 돌리고, 전체 검사는 그 파일이 혼자 돌려 통과하고 작업이 그 파일도, 그 파일이 읽는 `apps/desktop/test/` 아래의 테스트 파일이나 도우미도, 스위트의 하네스도 바꾸지 않았을 때만 그 파일을 넘어갑니다.** 결과가 컴퓨터의 부하에 달린 케이스는 그 케이스를 건드리지 않은 작업의 전체 실행도 실패시키고, 파일 하나만 돌려도 답이 나오는데 전체 실행을 다시 하면 5분쯤 듭니다(이슈 #535). `node scripts/gate.mjs`는 리포터 `apps/desktop/scripts/test-failures.mjs`가 `OWLERY_TEST_FAILURES`가 가리키는 파일에 쓴 기록에서 실패한 파일을 읽고, 그 파일 하나하나를 같은 트리에서 런처로 혼자 돌립니다. 런처는 `pty` 파일이나 빌드된 앱 파일이면 컴퓨터의 차례를 받습니다. 하네스는 `apps/desktop/vitest.config.mts`, `apps/desktop/scripts/` 아래의 모든 경로, `agentory/config.json`의 `Check inputs`에서 `install` 항목이 고르는 모든 경로입니다. 혼자 돌려도 다시 실패하는 파일이 나오면 다시 돌리기를 멈추고, 전체 검사는 전체 실행의 종료 코드로 실패합니다. 기록이 어느 파일에도 놓지 못한 실패, 곧 타입 오류, 처리되지 않은 오류, 중간에 끊긴 실행도 그렇고, 작업의 변경을 읽을 가장 가까운 기준이 없는 실행도 그렇고, 하네스를 읽지 못하거나, 변경을 읽는 파일을 나열하지 못하거나, 파일 하나의 단독 실행을 시작하지 못하거나, 남길 글을 쓰지 못한 전체 검사도 그렇습니다. 혼자 돌려 통과한 파일은 실패한 케이스, 커밋, 전체 실행과 그 파일만의 실행에서 잰 컴퓨터의 1분 부하와 함께 이름이 남습니다. 전체 검사를 돌리는 쪽이 `OWLERY_GATE_NOTES`로 파일을 주면 그 파일에, 아니면 작업의 `trail/gate.md`의 실행 블록 위에 남습니다. 혼자 돌려 통과한 파일이 작업이 바꾼 제품 코드 때문에 실패했는지는 검수자가 그 줄과 diff를 읽고 판단합니다.
    check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/repository-gate.test.ts
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: At the broad gate, the run again is the gate's own, at the same commit, started once the machine's 1-minute load has fallen; `trail/gate.md` records the run that passed, and each failed run goes to its case's issue.
  to: At the broad gate, the gate itself runs each file that failed in the whole run once more alone, at the same tree, and passes over a file that passes alone where the work did not change it ([docs/testing.md *The runs of a work item*](testing.md#the-runs-of-a-work-item)); `trail/gate.md` names each such file above the run block, and the orchestrator copies that line to its case's issue.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 전체 검사에서는 같은 커밋에서 전체 검사 자체를 다시 돌리되, 컴퓨터의 1분 부하가 내려간 뒤에 시작합니다. `trail/gate.md`에는 통과한 실행을 적고, 실패한 실행은 각 케이스의 이슈에 남깁니다.
  to: 전체 검사에서는 전체 검사가 스스로 전체 실행에서 실패한 파일 하나하나를 같은 트리에서 한 번 더 혼자 돌리고, 혼자 돌려 통과하면서 작업이 바꾸지 않은 파일은 넘어갑니다([docs/testing.ko.md *작업 하나가 거치는 실행*](testing.ko.md#작업-하나가-거치는-실행)). `trail/gate.md`는 그런 파일 하나하나를 실행 블록 위에 밝히고, orchestrator는 그 줄을 그 케이스의 이슈에 옮겨 남깁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A run that passes is committed as a run block of `trail/gate.md`.
  to: A run that passes is committed as a run block of `trail/gate.md`. Owlery gives the command the variable `OWLERY_GATE_NOTES`, naming a file made for that run outside the worktree, and the text a passing run wrote there stands above the run block, so a gate that passed over a case it ran again names the case where the inspector reads it. Text that holds a run block, or a line the record's reader refuses, fails the stage, since only a run Owlery's code made is a run.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 통과한 실행은 `trail/gate.md`의 실행 블록으로 커밋합니다.
  to: 통과한 실행은 `trail/gate.md`의 실행 블록으로 커밋합니다. Owlery는 명령에 변수 `OWLERY_GATE_NOTES`를 주고, 이 변수는 그 실행을 위해 워크트리 밖에 만든 파일을 가리킵니다. 통과한 실행이 그 파일에 쓴 글은 실행 블록 위에 놓이므로, 실패한 케이스를 다시 돌려 넘어간 전체 검사는 검수자가 읽는 곳에 그 케이스를 밝힙니다. 실행 블록이나 기록을 읽는 쪽이 거부하는 줄이 든 글은 단계를 실패시킵니다. Owlery의 코드가 돌린 실행만 실행이기 때문입니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that the broad gate's run again is the whole gate at the same commit, after the 1-minute load has fallen, in both editions | `docs/roadmap.md` *Releases and the tracker*; `docs/roadmap.ko.md` *릴리스와 트래커* | The `change` operations above, and the rule added to `docs/testing.md` *The runs of a work item*. What it caught: on 2026-11-30 about sixteen gates of one session, close to half failing on a case that then passed alone (issue #535), and in G10's cases each rerun passed on a change that did not touch the case. A whole rerun caught nothing a rerun of the failing file alone does not, and it cost about five minutes each time. |

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. With H3 it also sees every note of an unsteady file, in every work item.

1. **Keep the record of unsteady cases across work items.** A note names the case, the commit and the load. The daemon could keep each note with the gate's run in its runs' file and show, per case, how often and at what load it failed, which is what each case's issue asks the orchestrator to copy by hand. Not in scope: an issue to file.
2. **Show on the work item's line that the gate passed over a case.** The inbox shows a gate that passed; it could say that it passed over a named case, so a person sees it before the inspection. Not in scope: an issue to file.
3. **Skip its own whole rerun where the command already ran the failing files alone.** The daemon's rerun over the load (A20) runs the whole command again. A command that also wrote notes for a failing run, such as "failed alone", would let the daemon stop at once. Not in scope: it needs a notes form for a failed run, an issue to file.
4. **Answer the load itself.** The daemon samples the machine's load at each turn; it could hand the command the load it read, so the note and the turn agree. Not in scope: a cost of one variable, left for the issue of item 1.

Framed 2026-12-01 by framer, before the build.
