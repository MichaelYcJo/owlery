# Inspection: 1798136117-a-stages-questions-outlive-the-daemon

`<suite>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of the inspector's clone at the audited commit. Each break was made there and restored.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases the breaks below run are green with no break | `trail/phases/phase-3.md`, the table of mutants | `<suite> test/stage-questions.test.ts test/chain-stage-questions.test.ts test/chain-start-refusal.test.ts test/left-steps.test.ts` | holds: 106 passed |
| Without the step `ruling` of the order, the case of the daemon ended by `SIGKILL` fails | `trail/phases/phase-2.md`, the first mutant | `chain/step.ts`: `if (asked !== undefined) return` made `if (asked !== undefined && asked.id < 0) return`; `<suite> test/chain-stage-questions.test.ts -t SIGKILL` | holds: 1 failed |
| A question the record holds whole is not written twice, and its case fails without the comparison | `trail/rounds/round-1.md` finding 3 | `chain/stage-questions.ts`: `return held ? next` made `return false ? next`; `<suite> test/stage-questions.test.ts` | holds: 1 failed, 10 passed |
| The commit of a repeated question keeps its stop | `trail/rounds/round-2.md` finding 3 | `build-stages.ts`: `{ stops }` made `{}` at the commit of the questions alone; `<suite> test/chain-stage-questions.test.ts -t Q21` | holds: 1 failed, the case of the commit git refused |
| A start goes on over the draft of a build that asked | `trail/rounds/round-1.md` finding 1 | `chain-start-refusal.ts`: `&& !asked()` taken out; `<suite> test/chain-stage-questions.test.ts -t "its draft"` | holds: 1 failed |
| The run with a real agent: a crafter's question outlived the daemon's end, with one ruling and no second build session | `frame/plan.md` *Judgments of the run*, the last row | the run's guard log, ledger, daemon log, screenshots and records, read | holds: `2a08984` seen at 04:10:34.899Z, `SIGKILL` at 04:10:34.990Z, the next daemon at 04:10:36, the ruling's commit `7761704` at 04:11:00. The ledger lists one build and one ruling. The record holds `ask: 3` and one decision that opens `On question 3: ` |
| A question committed after a cleared inspection lapses it for the pull request check too | `changelog.md:15`; `trail/rounds/round-4.md` *Confirmations* | in a clone of the real run's branch, `chain_check.py --baseline origin/main` at the cleared head, and after a commit that adds an `ask:` block to `decisions.md` | holds: the first names no lapse, the second prints "the inspection lapsed: ... `decisions.md` changed after the cleared commit". `docs/aicd.md:171` says the opposite, the first reason below |
| The removals of `## Removes` stand nowhere | `frame/design.md` *Removes* | `git grep -n -E "CutActs.ruling\|MergePassUses.ruling\|keptThen\|read past the hold: the questions\|ruling reads no hold" -- apps/desktop/src docs` | holds: no line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: after such an end, the questions get their ruling at the next start, or a record says that they were asked and not ruled on, held by a case | `apps/desktop/src/daemon/chain/step.ts#stepOwed`, `apps/desktop/src/daemon/daemon-ruling.ts#runOwedRuling`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, and the `SIGKILL` case of `apps/desktop/test/chain-stage-questions.test.ts` | holds, by the first of the two results |
| Whether a question a stage's commit holds can be lost before its ruling | the order, the finishing and the take-back of `apps/desktop/src/daemon/cut-commit.ts`, the hold, and `apps/desktop/src/daemon/chain-start-refusal.ts` | holds: each end leaves the question at the head, and the order reads it there |
| Whether a question is ruled on twice | `apps/desktop/src/daemon/chain/stage-questions.ts`, `apps/desktop/src/daemon/daemon-ruling.ts` | holds: a ruling in the worktree is committed and not asked again, and a reversed or taken one still counts |
| Whether a person's work is overwritten | `apps/desktop/src/daemon/chain/prompts.ts#draftLines`, `apps/desktop/role-bundle/agents/crafter.md` step 4, `changelog.md:9` | holds: the crafter is told to undo only what is plainly a stage's draft, and the person is told to commit a change of their own first |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` *Not verified*, rows 1 to 3, `state: open` | the broad run they name as their answerer passed at the audited commit (`trail/gate.md`) |

Observations, none a reason:

- `apps/desktop/src/daemon/chain/prompts.ts#draftLines` ends "and the chain then stops on it for the person". A build that asks and writes no phase record has its questions committed over such a file, and the chain goes on to the ruling. The words "but for a build that only asks" after "is left" would cover it.
- `apps/desktop/src/daemon/settle.ts#rowsOf` keeps no directory for a stage's question with no ruling, while it keeps one for an open question. This is reached only where a branch merged over such a question, as from a pane's inspection. A row for each of `unruledQuestions(got)` would keep it.
- A fix pass that leaves a person's loose file, as its prompt now tells it, fails before its commit, and a question in that answer is not recorded. The pass runs again and can ask it again. `frame/design.md` *Scope* item 1 speaks of the commit of the stage's record alone.

## The reasons, each with the text that mends it

1. `docs/aicd.md:171` and the same paragraph of `docs/aicd.ko.md`. The sentence says that a stage's question with no ruling that lapses the inspection in the window leaves the check cleared. That is true only of one the inspected commit already held. One committed after it, the usual case and the one `changelog.md:15` describes, lapses the check too, as the re-run above and `apps/desktop/test/pr-check-records.test.ts:479` show, and as `docs/aicd.md:112` says of every other change of the file. The first sentence of each paragraph becomes:

   > The pull request check reads `decisions.md` only to know a step the inspector left and a step marked taken ([A work item's directory](#a-work-items-directory)), so where the inspected commit already held an open question, a stage's question with no ruling or a reversed decision, and that lapses the inspection in the window, the check stays cleared. One committed after the inspected commit lapses the inspection in the check too, as every other change of the file does.

   > PR 검사는 `decisions.md`에서 검수자가 남긴 단계와 끝냈다고 표시한 단계만 알아봅니다([작업의 디렉터리](#작업의-디렉터리)). 그래서 검수한 커밋에 이미 있던 열린 질문이나 판단 없는 단계의 질문, 뒤집힌 결정 때문에 창에서 검수가 효력을 잃어도 검사는 합격으로 남습니다. 검수한 커밋 뒤에 커밋된 것은 이 파일의 다른 변경과 마찬가지로 검사에서도 검수의 효력을 잃게 합니다.

2. `docs/architecture.md:544` and the same paragraph of `docs/architecture.ko.md`, in the sentence whose second half this work rewrote. It says that a build stage "that asked a question the person then answers, is built again at the next start". At HEAD the orchestrator rules on the question and the same run builds the phase again (`apps/desktop/src/daemon/chain/step.ts#stepOwed`, the Q2 case of `apps/desktop/test/chain-stage-questions.test.ts`), as `docs/architecture.md:502` and `crafter.md` step 10 say. The opening of the sentence becomes:

   > A build stage that failed is built again at the next start, and one that asked and left no phase record is built again once its questions have their ruling. The prompt then names what the phase's earlier stages committed, as a draft, and each path no commit holds.

   > 실패한 구현 단계는 다음 시작에서 다시 만들고, 질문을 남기고 페이즈 기록을 쓰지 않은 구현 단계는 그 질문이 판단을 받은 뒤에 다시 만듭니다. 이때 프롬프트는 그 페이즈의 앞 단계가 커밋한 것을 초안으로 밝히고, 커밋되지 않은 변경이 있는 경로도 하나하나 밝힙니다.

3. `changelog.md:16`. It says that the pane's chain command "says so and waits, until you start the work item's chain in Owlery". The command waits for nothing: it prints the step and ends, and the pane goes on only when `owed` is run again (`apps/desktop/src/daemon/chain-command-stages.ts#RULING_IN_A_PANE`). The bullet's second sentence becomes:

   > On a branch that holds an undecided question of Owlery's own chain, the pane's chain command says so and hands out no step. Start the work item's chain in Owlery, and run the command again in the pane once the question is decided.

The items of `frame/design.md` *Rule changes* that give the sentences of reasons 1 and 2 follow the new text.

```aicd
target: 633518405753ae6ce8318db878cde0d308db314f against 3b02cc64d87065c1999a4d1370f0df7c1629494c
Verdict: withheld reason: (1) docs/aicd.md:171 and its Korean edition say a stage's question with no ruling leaves the pull request check cleared, and one committed after the inspected commit lapses it there; (2) docs/architecture.md:544 and its Korean edition say a build's question is answered by the person and the phase built again at the next start, where the orchestrator rules and the same run builds it again; (3) changelog.md:16 says the pane's chain command waits, where it prints the step and ends
```

## Run 2: `6776a3610`

The whole audit again, since a round record was written after the first block. After the first inspected commit only documents and records changed: `git diff 633518405..6776a3610 -- apps pr-check` is empty.

### Claims re-run in run 2

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the change are green | `trail/phases/phase-3.md` | `<suite> test/stage-questions.test.ts test/chain-stage-questions.test.ts test/chain-start-refusal.test.ts test/chain-command-ruling.test.ts` | holds: 53 passed |
| The four breaks of the first run, each with its case | `trail/phases/phase-2.md`, `trail/rounds/round-1.md` findings 1 and 3, `trail/rounds/round-2.md` finding 3 | the four rows of the first run, at this commit | holds: 1 failed in each, on the line that names the break |
| A question the inspected commit held leaves the check cleared, and one committed after it lapses it there | `docs/aicd.md:171`, `docs/aicd.ko.md:171` | `chain_check.py --baseline origin/main` on two branches of a clone of the real run's: an `ask:` block before the commit the verdict names, and one after | holds: no lapse named for the first, "the inspection lapsed" for the second |
| The removals of `## Removes` stand nowhere | `frame/design.md` *Removes* | the search of the first run | holds: no line |

### The change against the issue in run 2

| Item | Read against | Result |
|---|---|---|
| *Done when*: the questions get their ruling at the next start, held by a case | `apps/desktop/src/daemon/chain/step.ts#stepOwed`, `apps/desktop/src/daemon/daemon-ruling.ts#runOwedRuling`, the `SIGKILL` case of `apps/desktop/test/chain-stage-questions.test.ts` | holds |
| Reason 1 of the first block | `docs/aicd.md:171`, `docs/aicd.ko.md:171` | mended, in both editions, by the run above |
| Reason 2 of the first block | `docs/architecture.md:544`, `docs/architecture.ko.md:544`, against `stepOwed` and `apps/desktop/src/daemon/build-stages.ts#recordBuild` | mended, in both editions |
| Reason 3 of the first block | `changelog.md:16`, against `apps/desktop/src/daemon/chain-command-stages.ts#RULING_IN_A_PANE` | mended |
| Each other sentence of `changelog.md` | HEAD and the issue | holds |

The gate's record holds a run that passed at this commit. The observations of the first run stay observations, and no new note was found.

```aicd
target: 6776a36104837ca76be6ca58d8fbb6077eb6c665 against 3b02cc64d87065c1999a4d1370f0df7c1629494c
Verdict: cleared
```
